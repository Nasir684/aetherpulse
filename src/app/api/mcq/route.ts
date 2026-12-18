// src/app/api/mcq/route.ts
import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

function extractQuestions(text: string) {
  const clean = text.replace(/```json|```/g, "").trim();
  const start = clean.indexOf("[");
  const end = clean.lastIndexOf("]");
  if (start === -1 || end === -1) return [];
  try {
    const arr = JSON.parse(clean.slice(start, end + 1));
    if (!Array.isArray(arr)) return [];
    return arr
      .map((x: any) => {
        const options = (x.options || x.choices || []).map(String).slice(0, 4);
        let answer = x.answer ?? x.correctIndex ?? x.correct ?? 0;
        if (typeof answer === "string") {
          const letter = answer.trim().toUpperCase();
          if (["A", "B", "C", "D"].includes(letter)) answer = "ABCD".indexOf(letter);
          else answer = options.findIndex((o: string) => o.toLowerCase() === answer.toLowerCase());
        }
        if (answer < 0 || answer >= options.length) answer = 0;
        return {
          q: String(x.q || x.question || "").trim(),
          options,
          answer,
          explain: String(x.explain || x.explanation || "").trim(),
        };
      })
      .filter((x: any) => x.q && x.options.length === 4);
  } catch {
    return [];
  }
}

export async function POST(req: NextRequest) {
  try {
    const { topic, studentClass, count } = await req.json();
    const t = String(topic || "Photosynthesis").trim();
    const n = Math.min(Math.max(Number(count) || 5, 3), 10);

    const prompt = `Create ${n} MCQs about "${t}" for ${studentClass || "Class 7"} student in Pakistan.
Rules:
- Each question has exactly 4 options, only 1 correct
- Correct answer position must vary, not always first
- explain: 1 short line why correct
- Reply ONLY with JSON array, no other text, no markdown
Format: [{"q":"...","options":["...","...","...","..."],"answer":0,"explain":"..."}]
answer is index number 0 to 3 of correct option.`;

    let questions: any[] = [];
    for (let attempt = 0; attempt < 2 && !questions.length; attempt++) {
      const { text } = await callAI(prompt, 2500);
      questions = extractQuestions(text || "");
    }

    if (!questions.length) {
      return NextResponse.json(
        { questions: [], error: "Could not create questions. Please try again." },
        { status: 502 }
      );
    }
    return NextResponse.json({ questions });
  } catch {
    return NextResponse.json(
      { questions: [], error: "Could not create questions. Please try again." },
      { status: 500 }
    );
  }
}
