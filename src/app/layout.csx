import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AetherPulse – Living Knowledge Physics",
  description:
    "Ideas become particles. Forces act on them. Collisions birth entirely new concepts.",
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
