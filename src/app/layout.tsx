import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { FluidCursor } from "@/components/FluidCursor";
import { IntroLoader } from "@/components/IntroLoader";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { ThemeProvider } from "@/components/ThemeProvider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Rahul Sharma — GenAI Software Engineer",
  description:
    "Portfolio of Rahul Sharma, a GenAI-focused Software Engineer building AI-powered developer tools, multi-agent systems, and cloud-deployed applications in Python.",
  keywords: [
    "Rahul Sharma",
    "GenAI",
    "Software Engineer",
    "AI Engineer",
    "Python",
    "FastAPI",
    "LangGraph",
    "RAG",
    "Portfolio",
  ],
  openGraph: {
    title: "Rahul Sharma — GenAI Software Engineer",
    description:
      "Building GenAI-powered software tools, multi-agent workflows, and fun creative builds.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080414",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[var(--prism-void)] text-[var(--ink-primary)] antialiased">
        <ThemeProvider>
          <IntroLoader />
          <FluidCursor />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
