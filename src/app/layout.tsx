import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: "DeskPilot: AI support dashboard", template: "%s · DeskPilot" },
    description: "Triage support tickets, spot urgent work and draft replies with an AI copilot.",
    openGraph: { type: "website", siteName: "DeskPilot" },
  };
}

export const viewport: Viewport = { themeColor: "#4540d6" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  await connection(); // dynamic rendering, so each response carries its own CSP nonce
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
