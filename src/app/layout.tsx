import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Air Doudou — Vol SE-15052026",
  description: "Livre d'or de Salomé-Arletty & Edouard",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#FFFEF0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="bg-blanc-casse min-h-screen">{children}</body>
    </html>
  );
}
