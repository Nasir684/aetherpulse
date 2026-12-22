import "./globals.css";
import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://aetherpulse.wanalab.org"),
  title: {
    default: "AetherPulse - AI Tutor for Students in Pakistan",
    template: "%s | AetherPulse",
  },
  description:
    "Free AI tutor for students in Pakistan. Ask questions, send a photo of your textbook page, and learn step by step in English, Urdu or Pashto. Homework help for parents too.",
  manifest: "/manifest.json",
  themeColor: "#080b12",
  icons: {
    icon: "/icon-512.png",
    apple: "/icon-512.png",
  },
  openGraph: {
    title: "AetherPulse - AI Tutor for Students in Pakistan",
    description:
      "Ask, send a textbook photo, and learn step by step in English, Urdu or Pashto. Free homework help for parents.",
    url: "https://aetherpulse.wanalab.org",
    siteName: "AetherPulse",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#080b12]">
        {children}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7630774731221187"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
