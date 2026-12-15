import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "メール設定診断",
  description:
    "ドメインのSPF・DMARC・MXレコードなどを確認できるメール設定診断ツールです。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
