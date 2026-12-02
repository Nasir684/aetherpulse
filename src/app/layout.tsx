import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aetherpulse.wanalab.org"),
  title: {
    default: "AetherPulse – Private Idea Workspace by WanaLab",
    template: "%s | AetherPulse by WanaLab",
  },
  description:
    "Private by default. Your ideas stay offline. KEEP, NEXT, DO IT, PUBLISH only when you choose. AetherPulse by WanaLab – 100% offline, private by default.",
  keywords: ["AetherPulse", "WanaLab", "private idea workspace", "offline ideas", "idea synthesizer", "private by default"],
  authors: [{ name: "WanaLab", url: "https://aetherpulse.wanalab.org" }],
  creator: "WanaLab",
  publisher: "WanaLab",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://aetherpulse.wanalab.org",
    siteName: "AetherPulse by WanaLab",
    title: "AetherPulse – Private Idea Workspace",
    description:
      "Private by default. Your ideas stay offline. KEEP, NEXT, DO IT, PUBLISH only when you choose.",
  },
  twitter: {
    card: "summary_large_image",
    title: "AetherPulse – Private Idea Workspace",
    description: "Private by default. Your ideas stay offline.",
  },
  alternates: {
    canonical: "https://aetherpulse.wanalab.org",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AetherPulse",
  },
  // TODO: After Google Search Console verification, paste your code here:
  // verification: { google: "YOUR_GOOGLE_VERIFICATION_CODE" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
