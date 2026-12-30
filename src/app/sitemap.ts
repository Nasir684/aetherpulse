import type { MetadataRoute } from "next";
import { FEATURES } from "@/lib/features";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://aetherpulse.wanalab.org";
  const lastModified = new Date();

  const core = [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/features`, priority: 0.9 },
    { url: `${base}/synthesize`, priority: 0.9 },
    { url: `${base}/about`, priority: 0.7 },
    { url: `${base}/contact`, priority: 0.6 },
    { url: `${base}/privacy`, priority: 0.5 },
    { url: `${base}/terms`, priority: 0.5 },
  ].map((p) => ({ ...p, lastModified, changeFrequency: "weekly" as const }));

  const features = FEATURES.map((f) => ({
    url: `${base}/features/${f.slug}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...core, ...features];
}
