import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sorosoro-bot.vercel.app"),
  title: "そろそろbot - 季節のイベントをちょうどいいタイミングで通知",
  description: "「そろそろ準備しなきゃ」を、ちょうどいいタイミングで届けるLINE Bot。27の季節イベントを毎朝9時にお届け。",
  openGraph: {
    title: "そろそろbot",
    description: "「そろそろ準備しなきゃ」を、ちょうどいいタイミングで届けるLINE Bot",
    images: [
      {
        url: "https://og-api-self.vercel.app/api/og?title=そろそろbot&category=Tools %26 Utility",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={notoSansJP.variable}>
        {children}
      </body>
    </html>
  );
}
