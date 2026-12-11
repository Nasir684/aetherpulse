import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AetherPulse",
  description: "Private thinking space. Quick Chat, Galaxies as Stars, Daily Pulse, Memory & Missions. Local-first.",
  manifest: "/manifest.json",
  themeColor: "#080b12",
  icons: {
    icon: "/icon-512.png",
    apple: "/icon-512.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#080b12]">{children}</body>
    </html>
  );
}
