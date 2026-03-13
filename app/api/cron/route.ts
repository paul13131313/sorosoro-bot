import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import { FIXED_EVENTS } from "@/lib/events";

const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN!;

async function pushMessage(userId: string, text: string) {
  await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CHANNEL_ACCESS_TOKEN}`,
    },
    body: JSON.stringify({
      to: userId,
      messages: [{ type: "text", text }],
    }),
  });
}

function getTodayMMDD(): string {
  const now = new Date();
  // JST = UTC + 9
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const mm = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(jst.getUTCDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

function addDays(mmdd: string, days: number): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const year = jst.getUTCFullYear();
  const [mm, dd] = mmdd.split("-").map(Number);
  const target = new Date(Date.UTC(year, mm - 1, dd));
  target.setUTCDate(target.getUTCDate() - days);
  const rMM = String(target.getUTCMonth() + 1).padStart(2, "0");
  const rDD = String(target.getUTCDate()).padStart(2, "0");
  return `${rMM}-${rDD}`;
}

export async function GET(req: NextRequest) {
  // Vercel Cronからの呼び出しを検証
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = getTodayMMDD();

  // 固定イベントのチェック
  const fixedMessages: string[] = [];
  for (const event of FIXED_EVENTS) {
    if (event.date === today) {
      fixedMessages.push(event.message);
    }
  }

  // 全ユーザーを取得
  const userIds = await kv.smembers("users");

  let sentCount = 0;

  for (const userId of userIds) {
    const messages: string[] = [...fixedMessages];

    // ユーザー固有イベントのチェック
    type UserEvent = { date: string; name: string; daysBefore: number };
    const userEvents = await kv.get<UserEvent[]>(`user:${userId}:events`);

    if (userEvents && userEvents.length > 0) {
      for (const event of userEvents) {
        const notifyDate = addDays(event.date, event.daysBefore);
        if (notifyDate === today) {
          messages.push(
            `そろそろ、${event.name}の準備をしませんか？\nあと${event.daysBefore}日です。`
          );
        }
      }
    }

    // メッセージがあれば送信
    if (messages.length > 0) {
      for (const msg of messages) {
        await pushMessage(userId as string, msg);
        sentCount++;
      }
    }
  }

  return NextResponse.json({
    ok: true,
    date: today,
    users: userIds.length,
    sent: sentCount,
  });
}
