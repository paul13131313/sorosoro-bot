import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN!;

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
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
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
  console.log("replyMessage status:", res.status);
  if (!res.ok) {
    const err = await res.text();
    console.error("replyMessage error:", err);
  }
}

async function handleMessage(replyToken: string, text: string) {
  // まずはKV無しで基本応答のみ
  if (text === "ヘルプ" || text === "help") {
    await replyMessage(
      replyToken,
      "そろそろbot の使い方\n\n" +
        "季節のイベントを自動でお知らせします。\n\n" +
        "【コマンド】\n" +
        "「登録」… 自分だけのイベントを追加（準備中）\n" +
        "「確認」… 登録済みイベントの一覧（準備中）\n" +
        "「削除」… イベントを削除（準備中）\n" +
        "「ヘルプ」… この説明を表示"
    );
    return;
  }

  if (text === "登録" || text === "確認" || text === "削除") {
    await replyMessage(
      replyToken,
      "この機能は現在準備中です。\nもう少しお待ちください！"
    );
    return;
  }

  // デフォルト応答
  await replyMessage(
    replyToken,
    "そろそろbot です。\n\n季節のイベントを「そろそろ」のタイミングでお知らせします。\n\n「ヘルプ」と送ると使い方を確認できます。"
  );
}

export const config = {
  api: {
    bodyParser: false,
  },
}

export async function POST(req: NextRequest) {
  try {
    const buf = await req.arrayBuffer()
    const body = Buffer.from(buf).toString('utf-8')
    const signature = req.headers.get('x-line-signature') || ''

    console.log("Webhook received, body length:", body.length);

    if (!verifySignature(body, signature)) {
      console.error("Signature verification failed");
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    console.log("Signature verified OK");

    const data = JSON.parse(body);
    const events = data.events || [];

    console.log("Events count:", events.length);

    for (const event of events) {
      console.log("Event type:", event.type);
      const userId = event.source?.userId;
      if (!userId) continue;

      if (event.type === "message" && event.message?.type === "text") {
        await handleMessage(event.replyToken, event.message.text.trim());
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
