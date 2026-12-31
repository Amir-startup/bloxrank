import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BloxRank — Матчмейкинг для BloxStrike (Roblox)",
  description:
    "Соревновательная платформа 5v5 и 2v2 для BloxStrike в Roblox: верификация через аккаунт Roblox, бан карт, рейтинг ELO и таблицы лидеров.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#08060D] text-[#F5F3FF] selection:bg-[#F43F5E]/30 selection:text-[#FDA4AF]">
        {children}
      </body>
    </html>
  );
}
