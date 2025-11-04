import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "N8N Book Generator - AI-Powered Book Creation",
  description: "Generate complete books with Google Gemini AI and export to Google Docs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
