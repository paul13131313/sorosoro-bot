import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  title: "そろそろbot - 季節のイベントをちょうどいいタイミングで通知",
  description: "「そろそろ準備しなきゃ」を、ちょうどいいタイミングで届けるLINE Bot。27の季節イベント + カスタム登録。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={notoSansJP.variable}>
        {children}
      </body>
    </html>
  );
}
