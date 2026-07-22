import type { Metadata } from "next";
import "./globals.css";
import { GamificationProvider } from "@/context/GamificationContext";

export const metadata: Metadata = {
  title: "CodeMentor – AI System Design Interview Platform",
  description:
    "Practice system design interviews with an AI mentor that simulates Senior Staff Engineers from Google, Amazon, and Meta. Get real-time feedback, scoring, and follow-up questions.",
  keywords: [
    "system design",
    "interview prep",
    "AI mentor",
    "software engineering",
    "architecture",
    "coding interview",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">
        <div className="animated-bg" aria-hidden="true" />
        <GamificationProvider>
          {children}
        </GamificationProvider>
      </body>
    </html>
  );
}
