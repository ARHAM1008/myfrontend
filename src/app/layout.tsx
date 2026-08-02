import type { Metadata } from "next";
import "./globals.css";
import { GamificationProvider } from "@/context/GamificationContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { MouseGlow } from "@/components/MouseGlow";

export const metadata: Metadata = {
  title: "CodeMentor – AI System Design Interview Platform",
  description: "Practice system design interviews with an AI mentor. Real-time feedback, Groq-powered assistance, gamified progress.",
  keywords: ["system design","interview prep","AI mentor","software engineering","architecture","coding interview"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" data-theme="dark" data-scroll-behavior="smooth">
      <body className="font-sans antialiased">
        {/* Background layers */}
        <div className="aurora-bg"          aria-hidden="true" />
        <div className="animated-grid"      aria-hidden="true" />
        <div className="noise-overlay"      aria-hidden="true" />

        {/* Particles */}
        <div className="particles-container" aria-hidden="true">
          {Array.from({length:10}).map((_,i)=><div key={i} className="particle" />)}
        </div>

        {/* Legacy mouse glow (CSS-based) */}
        <MouseGlow />

        {/* Cyberpunk scanlines */}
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