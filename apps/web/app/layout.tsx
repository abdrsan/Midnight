import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AgentLock 🔒 | Private Policies. Verifiable AI Actions.",
  description:
    "AgentLock introduces a privacy-preserving permission layer for autonomous AI agents powered by Midnight Network zero-knowledge smart contracts.",
  keywords: ["Midnight Network", "Zero Knowledge", "Compact Smart Contracts", "AI Agents", "Privacy", "Agent Permissions"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
