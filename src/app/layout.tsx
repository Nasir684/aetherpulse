import "./globals.css";
import type { Metadata } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  metadataBase: new URL("https://aetherpulse.wanalab.org"),
  title: {
    default: "AetherPulse - AI Tutor for Students in Pakistan",
    template: "%s | AetherPulse AI Tutor",
  },
  description:
    "Free AI tutor for students in Pakistan. Ask questions, send a photo of your textbook page, and learn step by step in English, Urdu, Roman Urdu or Pashto. Socratic homework help that guides instead of just giving answers. For parents too.",
  keywords: [
    "AI tutor Pakistan",
    "free AI tutor",
    "homework help Pakistan",
    "Roman Urdu tutor",
    "Urdu AI teacher",
    "Pashto AI tutor",
    "textbook photo help",
    "class 1 to 10 tutor",
    "AetherPulse",
    "WanaLab",
  ],
  authors: [{ name: "Nasir Khan, WanaLab" }],
  creator: "WanaLab",
  publisher: "WanaLab",
  verification: {
    other: {
      "msvalidate.01": "07F81F2C951067606098A70B51A10701",
    },
  },
  alternates: {
    canonical: "https://aetherpulse.wanalab.org",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  manifest: "/manifest.json",
  themeColor: "#080b12",
  icons: {
    icon: "/icon-512.png",
    apple: "/icon-512.png",
  },
  openGraph: {
    title: "AetherPulse - AI Tutor for Students in Pakistan",
    description:
      "Ask, send a textbook photo, and learn step by step in English, Urdu, Roman Urdu or Pashto. Free homework help for parents.",
    url: "https://aetherpulse.wanalab.org",
    siteName: "AetherPulse AI Tutor",
    type: "website",
    locale: "en_PK",
  },
  twitter: {
    card: "summary_large_image",
    title: "AetherPulse - AI Tutor for Students in Pakistan",
    description:
      "Free AI tutor in English, Urdu, Roman Urdu and Pashto. Send a textbook photo and learn step by step.",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://aetherpulse.wanalab.org/#app",
      name: "AetherPulse",
      alternateName: "AetherPulse AI Tutor",
      url: "https://aetherpulse.wanalab.org",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      description:
        "AetherPulse is a free AI tutor for school students in Pakistan, built by Nasir Khan at WanaLab. It teaches step by step with guiding questions instead of giving direct answers, accepts photos of textbook pages, and works in English, Urdu, Roman Urdu and Pashto.",
      inLanguage: ["en", "ur", "ps"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
      audience: {
        "@type": "EducationalAudience",
        educationalRole: "student",
      },
      creator: { "@id": "https://aetherpulse.wanalab.org/#wanalab" },
      featureList: [
        "Socratic learning mode with guiding questions",
        "Textbook photo homework help",
        "English, Urdu, Roman Urdu and Pashto",
        "MCQ tests and flashcards",
        "Parent view",
        "No account needed to start",
      ],
    },
    {
      "@type": "Organization",
      "@id": "https://aetherpulse.wanalab.org/#wanalab",
      name: "WanaLab",
      url: "https://wanalab.org",
      founder: { "@type": "Person", name: "Nasir Khan" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Wana, South Waziristan",
        addressCountry: "PK",
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://aetherpulse.wanalab.org/#website",
      name: "AetherPulse AI Tutor",
      url: "https://aetherpulse.wanalab.org",
      publisher: { "@id": "https://aetherpulse.wanalab.org/#wanalab" },
      inLanguage: ["en", "ur", "ps"],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#080b12]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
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
