import { NextRequest, NextResponse } from "next/server";
import { FIXED_EVENTS } from "@/lib/events";

const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN!;

async function broadcastMessage(text: string) {
  const res = await fetch("https://api.line.me/v2/bot/message/broadcast", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CHANNEL_ACCESS_TOKEN}`,
    },
    body: JSON.stringify({
      messages: [{ type: "text", text }],
    }),
  });
  if (!res.ok) {
    console.error("broadcastMessage error:", await res.text());
  }
}

function getTodayMMDD(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const mm = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(jst.getUTCDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = getTodayMMDD();

  const todayMessages: string[] = [];
  for (const event of FIXED_EVENTS) {
    if (event.date === today) {
      todayMessages.push(event.message);
    }
  }

  if (todayMessages.length === 0) {
    return NextResponse.json({ ok: true, date: today, sent: 0 });
  }

  const text = todayMessages.join("\n\n");
  await broadcastMessage(text);

  return NextResponse.json({
    ok: true,
    date: today,
    sent: todayMessages.length,
  });
}
