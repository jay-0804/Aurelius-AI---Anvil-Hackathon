import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "Aurelius AI — The Autonomous Intelligence Studio",
  description:
    "Two royal AI agent systems under one roof. Scriptorium researches and synthesizes; Atelier turns ideas into execution-ready startups.",
  keywords: ["AI", "agents", "research", "startup", "automation", "Aurelius"],
  openGraph: {
    title: "Aurelius AI — The Autonomous Intelligence Studio",
    description: "Research with Scriptorium. Build with Atelier. One studio.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
