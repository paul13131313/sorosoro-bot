import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { kv } from "@vercel/kv";
import { FIXED_EVENTS } from "@/lib/events";

const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN!;
const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET!;

type UserEvent = {
  date: string; // MM-DD
  name: string;
  daysBefore: number;
};

function verifySignature(body: string, signature: string): boolean {
  const secret = process.env.LINE_CHANNEL_SECRET!
  const hash = crypto
    .createHmac('SHA256', secret)
    .update(body)
    .digest('base64')
  console.log('Expected:', hash)
  console.log('Received:', signature)
  return hash === signature
}

async function replyMessage(replyToken: string, text: string) {
  await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CHANNEL_ACCESS_TOKEN}`,
    },
    body: JSON.stringify({
      replyToken,
      messages: [{ type: "text", text }],
    }),
  });
}

async function handleFollow(userId: string) {
  await kv.sadd("users", userId);
}

async function handleUnfollow(userId: string) {
  await kv.srem("users", userId);
  await kv.del(`user:${userId}:events`);
  await kv.del(`user:${userId}:state`);
}

async function handleMessage(userId: string, replyToken: string, text: string) {
  const state = await kv.get<string>(`user:${userId}:state`);

  // 登録コマンド
  if (text === "登録") {
    await kv.set(`user:${userId}:state`, "waiting_input");
    await replyMessage(
      replyToken,
      "イベントを登録します。\n\n以下の形式で送ってください：\n\nMM-DD イベント名 X日前\n\n例：03-14 ホワイトデー 7日前\n例：12-25 クリスマス 14日前"
    );
    return;
  }

  // 確認コマンド
  if (text === "確認") {
    const events = await kv.get<UserEvent[]>(`user:${userId}:events`);
    if (!events || events.length === 0) {
      await replyMessage(replyToken, "登録されているイベントはありません。\n\n「登録」と送ると、自分だけのイベントを追加できます。");
      return;
    }
    const list = events
      .map((e) => `${e.date} ${e.name}（${e.daysBefore}日前に通知）`)
      .join("\n");
    await replyMessage(replyToken, `あなたの登録イベント：\n\n${list}`);
    return;
  }

  // 削除コマンド
  if (text === "削除") {
    const events = await kv.get<UserEvent[]>(`user:${userId}:events`);
    if (!events || events.length === 0) {
      await replyMessage(replyToken, "登録されているイベントはありません。");
      return;
    }
    const list = events
      .map((e, i) => `${i + 1}. ${e.date} ${e.name}`)
      .join("\n");
    await kv.set(`user:${userId}:state`, "waiting_delete");
    await replyMessage(
      replyToken,
      `削除するイベントの番号を送ってください：\n\n${list}`
    );
    return;
  }

  // ヘルプ
  if (text === "ヘルプ" || text === "help") {
    await replyMessage(
      replyToken,
      "そろそろbot の使い方\n\n" +
        "季節のイベントを自動でお知らせします。\n\n" +
        "【コマンド】\n" +
        "「登録」… 自分だけのイベントを追加\n" +
        "「確認」… 登録済みイベントの一覧\n" +
        "「削除」… イベントを削除\n" +
        "「ヘルプ」… この説明を表示"
    );
    return;
  }

  // 入力待ち（登録）
  if (state === "waiting_input") {
    const match = text.match(/^(\d{2}-\d{2})\s+(.+?)\s+(\d+)日前$/);
    if (!match) {
      await replyMessage(
        replyToken,
        "形式が違います。\n\nMM-DD イベント名 X日前\n\n例：03-14 ホワイトデー 7日前\n\n「ヘルプ」で使い方を確認できます。"
      );
      return;
    }
    const [, date, name, daysStr] = match;
    const daysBefore = parseInt(daysStr, 10);

    const events = (await kv.get<UserEvent[]>(`user:${userId}:events`)) || [];
    events.push({ date, name, daysBefore });
    await kv.set(`user:${userId}:events`, events);
    await kv.del(`user:${userId}:state`);

    await replyMessage(
      replyToken,
      `「${name}」を登録しました。\n${date}の${daysBefore}日前にお知らせします。`
    );
    return;
  }

  // 入力待ち（削除）
  if (state === "waiting_delete") {
    const num = parseInt(text, 10);
    const events = (await kv.get<UserEvent[]>(`user:${userId}:events`)) || [];
    if (isNaN(num) || num < 1 || num > events.length) {
      await replyMessage(replyToken, "正しい番号を送ってください。");
      return;
    }
    const removed = events.splice(num - 1, 1)[0];
    await kv.set(`user:${userId}:events`, events);
    await kv.del(`user:${userId}:state`);
    await replyMessage(replyToken, `「${removed.name}」を削除しました。`);
    return;
  }

  // デフォルト応答
  await replyMessage(
    replyToken,
    "そろそろbot です。\n\n季節のイベントを「そろそろ」のタイミングでお知らせします。\n\n「登録」… 自分だけのイベントを追加\n「確認」… 登録済みイベント一覧\n「削除」… イベントを削除\n「ヘルプ」… 使い方"
  );
}

export const config = {
  api: {
    bodyParser: false,
  },
}

export async function POST(req: NextRequest) {
  const buf = await req.arrayBuffer()
  const body = Buffer.from(buf).toString('utf-8')
  const signature = req.headers.get('x-line-signature') || ''

  if (!verifySignature(body, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const data = JSON.parse(body);
  const events = data.events || [];

  for (const event of events) {
    const userId = event.source?.userId;
    if (!userId) continue;

    if (event.type === "follow") {
      await handleFollow(userId);
    } else if (event.type === "unfollow") {
      await handleUnfollow(userId);
    } else if (event.type === "message" && event.message?.type === "text") {
      await handleMessage(userId, event.replyToken, event.message.text.trim());
    }
  }

  return NextResponse.json({ ok: true });
}
