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
  authors: [{ name: "Nasir Khan", url: "https://aetherpulse.wanalab.org" }],
  creator: "Nasir Khan",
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
  themeColor: "#080b12",
  width: "device-width",
  initialScale: 1,
  // FIX: Old code had maximumScale: 1 + userScalable: false.
  // That blocks pinch-zoom, fails accessibility checks, and Google flags it.
  // Now zoom is allowed.
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "AetherPulse",
    url: "https://aetherpulse.wanalab.org",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    author: {
      "@type": "Person",
      name: "Nasir Khan",
      email: "Nasir@wanalab.org",
    },
    publisher: {
      "@type": "Organization",
      name: "WanaLab",
      url: "https://aetherpulse.wanalab.org",
    },
    description:
      "Private by default. Your ideas stay offline. KEEP, NEXT, DO IT, PUBLISH only when you choose.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <html lang="en">
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
