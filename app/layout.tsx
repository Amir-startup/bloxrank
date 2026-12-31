import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BloxRank — Матчмейкинг для BloxStrike (Roblox)",
  description:
    "Соревновательная платформа 5v5 и 2v2 для BloxStrike в Roblox: верификация через аккаунт Roblox, бан карт, рейтинг ELO и таблицы лидеров.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0B0F17] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
