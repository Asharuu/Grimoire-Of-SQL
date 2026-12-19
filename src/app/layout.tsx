import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Grimoire of SQL — Fantasy RPG Database Explorer',
  description: 'Belajar dan kuasai SQL (MySQL & PostgreSQL) dalam petualangan seru menembus dungeon fantasi!',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className="antialiased bg-slate-950 text-slate-100 min-h-screen"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
