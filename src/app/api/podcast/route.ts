// src/app/api/podcast/route.ts - Topic -> 2-min story script
import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export async function POST(req: Request) {
  try {
    const { topic, studentClass } = await req.json();
    if (!topic) return NextResponse.json({ ok: false, error: "topic needed" }, { status: 400 });
    const prompt = `Write a 2-minute study podcast script for ${studentClass || "Class 7"} Pakistani student on "${topic}". Roman Urdu + simple English, story style, like a friendly teacher talking. Start with "Assalam-o-Alaikum, aaj hum seekhenge..." End with 1 question. Max 250 words. No markdown, only spoken words.`;
    const { text } = await callAI(prompt, 1200);
    return NextResponse.json({ ok: true, script: text });
  } catch (e: any) { return NextResponse.json({ ok: false, error: e.message }, { status: 500 }); }
}
