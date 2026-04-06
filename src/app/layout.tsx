import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Template Modular Next + Vercel Postgres",
  description: "Base reutilizavel para consumo de API publica e persistencia em JSONB."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
