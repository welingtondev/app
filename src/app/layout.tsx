import type { Metadata } from "next";
import { Inter, Lexend } from "next/font/google";
import { PageTransition } from "@/components/page-transition";
import { Toaster } from "@/components/toaster";
import { AICopilot } from "@/components/AICopilot";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Atennav - Seu Navegador de Atenção",
  description: "O primeiro navegador de atenção que transforma arquivos e vídeos em micro-missões de estudo sem distrações.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${lexend.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-bg-primary text-text-primary antialiased">
        <PageTransition>{children}</PageTransition>
        <AICopilot />
        <Toaster />
      </body>
    </html>
  );
}
