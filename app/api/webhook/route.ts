import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { FIXED_EVENTS } from "@/lib/events";

const CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN!;

function verifySignature(body: string, signature: string): boolean {
  const secret = process.env.LINE_CHANNEL_SECRET!
  const hash = crypto
    .createHmac('SHA256', secret)
    .update(body)
    .digest('base64')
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
  if (!res.ok) {
    console.error("replyMessage error:", await res.text());
  }
}

function getUpcomingEvents(): string[] {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const mm = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(jst.getUTCDate()).padStart(2, "0");
  const today = `${mm}-${dd}`;

  // 今日から2週間以内のイベントを取得
  const upcoming: { date: string; message: string }[] = [];
  for (const event of FIXED_EVENTS) {
    const [eMM, eDD] = event.date.split("-").map(Number);
    const eventDate = new Date(Date.UTC(jst.getUTCFullYear(), eMM - 1, eDD));
    const todayDate = new Date(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate()));
    const diff = (eventDate.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24);
    if (diff >= 0 && diff <= 14) {
      upcoming.push(event);
    }
  }
  return upcoming.map(e => e.message);
}

async function handleMessage(replyToken: string, text: string) {
  if (text === "ヘルプ" || text === "help") {
    await replyMessage(
      replyToken,
      "そろそろbot の使い方\n\n" +
        "友だち追加するだけでOK！\n" +
        "季節のイベントを「そろそろ」のタイミングで毎朝9時にお届けします。\n\n" +
        "「次のイベント」… 直近のお知らせを確認"
    );
    return;
  }

  if (text === "次のイベント" || text === "次") {
    const upcoming = getUpcomingEvents();
    if (upcoming.length === 0) {
      await replyMessage(replyToken, "直近2週間のお知らせはありません。\nまた時期が来たらお届けしますね。");
    } else {
      await replyMessage(replyToken, upcoming.join("\n\n"));
    }
    return;
  }

  // デフォルト応答
  await replyMessage(
    replyToken,
    "そろそろbot です。\n\n季節のイベントを「そろそろ」のタイミングでお知らせします。\n友だち追加するだけでOK！毎朝9時にお届け。\n\n「次のイベント」… 直近のお知らせを確認\n「ヘルプ」… 使い方"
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

    if (!verifySignature(body, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const data = JSON.parse(body);
    const events = data.events || [];

    for (const event of events) {
      if (event.type === "follow") {
        await replyMessage(
          event.replyToken,
          "友だち追加ありがとうございます！\n\n" +
            "そろそろbot は、季節のイベントを「そろそろ準備しなきゃ」のタイミングでお届けするbotです。\n\n" +
            "毎朝9時に、お正月・バレンタイン・GW・お盆・クリスマスなど27のイベントを自動でお知らせします。\n\n" +
            "設定も登録も不要。届くのを待つだけでOKです！\n\n" +
            "「次のイベント」と送ると、直近のお知らせを確認できます。"
        );
      }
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
