import type { Metadata } from "next";
import "./globals.css";
import { GamificationProvider } from "@/context/GamificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { MouseGlow } from "@/components/MouseGlow";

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
        {/* Aurora Background */}
        <div className="aurora-bg" aria-hidden="true" />
        
        {/* Animated Grid */}
        <div className="animated-grid" aria-hidden="true" />
        
        {/* Floating Particles */}
        <div className="particles-container" aria-hidden="true">
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
          <div className="particle" />
        </div>
        
        {/* Mouse Glow Effect */}
        <MouseGlow />
        
        {/* Scanlines Effect */}
        <div className="scanlines" aria-hidden="true" />
        
        <ThemeProvider>
          <ToastProvider>
            <GamificationProvider>
              {children}
            </GamificationProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}