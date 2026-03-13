export default function Home() {
  const LINE_GREEN = "#06C755";
  const LIGHT_BG = "#f7f8fa";
  const LIGHT_CARD = "#ffffff";
  const TEXT_PRIMARY = "#1a1a1a";
  const TEXT_SECONDARY = "#666666";
  const LINE_ADD_URL = "https://line.me/R/ti/p/@350skezb";

  const notifications = [
    { date: "12月20日", text: "そろそろ、お正月の準備をしませんか？\n年賀状、大掃除、おせちの手配。年末はあっという間に来ます。" },
    { date: "1月14日", text: "そろそろ、バレンタインデーの準備をしませんか？\nあと1ヶ月。本命チョコは早めに決めておきましょう。" },
    { date: "3月1日", text: "そろそろ、お花見の計画を立てませんか？\n桜の開花まであと少し。場所取りはお早めに。" },
    { date: "5月1日", text: "そろそろ、夏休みの計画を立てませんか？\n海外旅行や人気のホテルは、今から動いた方がいい時期です。" },
    { date: "10月25日", text: "そろそろ、年末の旅行・帰省を考えませんか？\n12月は早い者勝ち。交通と宿はなるべく早めに。" },
  ];

  return (
    <div style={{ background: LIGHT_BG, color: TEXT_PRIMARY, minHeight: "100vh", fontFamily: "'Noto Sans JP', sans-serif" }}>

      {/* Hero */}
      <section style={{
        textAlign: "center",
        padding: "80px 20px 60px",
        background: `linear-gradient(180deg, #ffffff 0%, ${LIGHT_BG} 100%)`,
      }}>
        <div style={{ fontSize: "64px", marginBottom: "16px" }}>⏰</div>
        <h1 style={{ fontSize: "40px", fontWeight: 900, marginBottom: "16px", letterSpacing: "0.05em", color: TEXT_PRIMARY }}>
          そろそろbot
        </h1>
        <p style={{ fontSize: "18px", color: TEXT_SECONDARY, marginBottom: "40px", lineHeight: 1.8 }}>
          「そろそろ準備しなきゃ」を、<br />ちょうどいいタイミングで届けるLINE Bot
        </p>
        <a
          href={LINE_ADD_URL}
          style={{
            display: "inline-block",
            background: LINE_GREEN,
            color: "#fff",
            fontWeight: 700,
            fontSize: "18px",
            padding: "16px 48px",
            borderRadius: "50px",
            textDecoration: "none",
            boxShadow: `0 4px 24px ${LINE_GREEN}44`,
          }}
        >
          友だち追加する
        </a>
      </section>

      {/* しくみ */}
      <section style={{ padding: "60px 20px", maxWidth: "800px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "28px", fontWeight: 700, marginBottom: "40px", color: TEXT_PRIMARY }}>
          しくみ
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "24px" }}>
          {[
            { icon: "📅", title: "季節のイベント", desc: "27の季節イベントを内蔵。お正月、バレンタイン、GW、お盆、クリスマス…" },
            { icon: "🔔", title: "ちょうどいい通知", desc: "「準備するならこのタイミング」を逆算して、毎朝9時にLINEでお届け。" },
            { icon: "✏️", title: "カスタム登録", desc: "自分だけのイベントも追加OK。誕生日、記念日、推しのライブ…何でも。" },
          ].map((item) => (
            <div key={item.title} style={{
              background: LIGHT_CARD,
              borderRadius: "16px",
              padding: "32px 24px",
              textAlign: "center",
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>{item.icon}</div>
              <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "8px", color: TEXT_PRIMARY }}>{item.title}</h3>
              <p style={{ fontSize: "14px", color: TEXT_SECONDARY, lineHeight: 1.8 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 通知サンプル */}
      <section style={{ padding: "60px 20px", background: "#eef2f5" }}>
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontSize: "28px", fontWeight: 700, marginBottom: "40px", color: TEXT_PRIMARY }}>
            こんな通知が届きます
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {notifications.map((n, i) => (
              <div key={i} style={{
                background: LIGHT_CARD,
                borderRadius: "16px",
                padding: "20px 24px",
                borderLeft: `4px solid ${LINE_GREEN}`,
                boxShadow: "0 1px 8px rgba(0,0,0,0.05)",
              }}>
                <div style={{
                  fontSize: "12px",
                  color: LINE_GREEN,
                  fontWeight: 700,
                  marginBottom: "8px",
                  letterSpacing: "0.05em",
                }}>
                  {n.date}
                </div>
                <p style={{ fontSize: "15px", lineHeight: 1.8, whiteSpace: "pre-line", color: TEXT_PRIMARY }}>
                  {n.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* コマンド */}
      <section style={{ padding: "60px 20px", maxWidth: "600px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "28px", fontWeight: 700, marginBottom: "40px", color: TEXT_PRIMARY }}>
          使い方
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {[
            { cmd: "登録", desc: "自分だけのイベントを追加します。\n「MM-DD イベント名 X日前」の形式で入力。" },
            { cmd: "確認", desc: "登録済みのイベント一覧を表示します。" },
            { cmd: "削除", desc: "登録したイベントを削除します。\n番号を選んで削除。" },
            { cmd: "ヘルプ", desc: "使い方を表示します。" },
          ].map((item) => (
            <div key={item.cmd} style={{
              background: LIGHT_CARD,
              borderRadius: "12px",
              padding: "20px 24px",
              display: "flex",
              gap: "16px",
              alignItems: "flex-start",
              boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
            }}>
              <span style={{
                background: LINE_GREEN,
                color: "#fff",
                fontWeight: 700,
                fontSize: "14px",
                padding: "4px 12px",
                borderRadius: "6px",
                whiteSpace: "nowrap",
              }}>
                {item.cmd}
              </span>
              <p style={{ fontSize: "14px", lineHeight: 1.8, color: TEXT_SECONDARY, whiteSpace: "pre-line" }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{
        textAlign: "center",
        padding: "60px 20px 80px",
        background: `linear-gradient(180deg, ${LIGHT_BG} 0%, #eef2f5 100%)`,
      }}>
        <p style={{ fontSize: "20px", fontWeight: 700, marginBottom: "24px", lineHeight: 1.8, color: TEXT_PRIMARY }}>
          「あ、もう遅い…」をなくそう。
        </p>
        <a
          href={LINE_ADD_URL}
          style={{
            display: "inline-block",
            background: LINE_GREEN,
            color: "#fff",
            fontWeight: 700,
            fontSize: "18px",
            padding: "16px 48px",
            borderRadius: "50px",
            textDecoration: "none",
            boxShadow: `0 4px 24px ${LINE_GREEN}44`,
          }}
        >
          友だち追加する
        </a>
      </section>

      {/* Footer */}
      <footer style={{
        textAlign: "center",
        padding: "24px",
        fontSize: "12px",
        color: "#aaaaaa",
        background: "#eef2f5",
      }}>
        そろそろbot
      </footer>
    </div>
  );
}
