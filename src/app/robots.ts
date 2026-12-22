import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/synthesize?"],
      },
    ],
    sitemap: "https://aetherpulse.wanalab.org/sitemap.xml",
    host: "https://aetherpulse.wanalab.org",
  };
}
