import { NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export async function GET() {
  const ids = await redis.smembers("galaxies:all");
  const galaxies = [];
  for (const id of ids) {
    const g = await redis.get(`galaxy:${id}`);
    if (g) galaxies.push(typeof g === "string" ? JSON.parse(g) : g);
  }
  // Sort by category then name
  galaxies.sort((a: any, b: any) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  return NextResponse.json({ galaxies, count: galaxies.length });
}
