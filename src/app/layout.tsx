import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArenaMinsok | Sistem Pengelolaan & Booking Lapangan Mini Soccer",
  description:
    "Platform booking dan manajemen sewa lapangan Mini Soccer berstandar FIFA dengan rumput sintetis premium, lampu stadion malam, dan manajemen jadwal real-time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-50 selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
