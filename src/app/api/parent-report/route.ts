import { NextResponse } from "next/server";
import { callAI } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { student, studentClass, activity } = await req.json().catch(() => ({}));
    const name = student || "Student";
    const cls = studentClass || "Class 7";
    const items = Array.isArray(activity) ? activity.slice(0, 50) : [];

    if (!items.length) {
      return NextResponse.json({
        ok: true,
        report: [
          "Summary:",
          `- No activity recorded this week yet for ${name}.`,
          "Next Week Plan:",
          "- Ask 1 question daily in AI Tutor.",
          "- Try Oral Exam or MCQ Exam on 1 topic.",
          "- Activity will appear in this report automatically.",
        ].join("\n"),
      });
    }

    const lines = items.map((a: any) => {
      const day = new Date(a.date).toLocaleDateString("en-PK", { weekday: "short", day: "numeric", month: "short" });
      const score = a.score !== undefined ? ` Score: ${a.score}/${a.total || 10}.` : "";
      return `- ${day}: ${a.type}${a.topic ? ` on ${a.topic}` : ""}.${score} ${a.detail || ""}`;
    }).join("\n");

    const scored = items.filter((a: any) => typeof a.score === "number" && a.total);
    const avg = scored.length
      ? Math.round(scored.reduce((s: number, a: any) => s + (a.score / a.total) * 100, 0) / scored.length)
      : null;

    const count = (t: string) => items.filter((a: any) => a.type === t).length;
    const safety = count("safety"), distraction = count("distraction"),
      pressure = count("pressure"), struggle = count("struggle"), language = count("language");

    const prompt = `Write a weekly parent report for ${name}, ${cls}, for a Pakistan school parent.
Use ONLY this real activity. Do not invent scores, topics, or activities:
${lines}
Facts: ${items.length} activities.${avg !== null ? ` Average score ${avg}%.` : " No scored test this week."}
Behaviour counts: safety flags ${safety}, distraction/feelings ${distraction}, answer pressure ${pressure}, math struggle/practice ${struggle}, Roman Urdu preference ${language}.

Reply in EXACTLY this format. No introduction, no closing, no markdown bold, no emojis:

Summary:
- 1 honest bullet about effort and score if any
- 1 bullet naming topics covered

Strengths:
- bullet from highest scores or completed activity, maximum 3

Needs Improvement:
- bullet from lowest scores or struggle topics first, maximum 3
- if none, write: - No major weak area this week. Keep revising.

Learning Behaviour:
- Mention only behaviour counts above 0. Example focus, distraction, asking for direct answer, language preference.
- If all zero, write: - Focused learning this week.
- Never shame child. Give parent one gentle action.

${safety > 0 ? `Parent Attention:
- Safety flag was recorded. Talk gently with child about not sharing address, phone, school, or secrets online. Do not punish.
` : ""}
Next Week Plan:
- Day 1-2: one small task on weakest topic
- Day 3-4: one small task
- Day 5-7: one small test or revision task

Rules:
- Every line after a heading must start with "- "
- Simple English a parent can understand. Warm, honest tone.
- Under 180 words total.`;

    const { text } = await callAI(prompt, 1000);
    if (!text?.trim()) {
      return NextResponse.json({ error: "Could not generate report. Please try again." }, { status: 502 });
    }

    const clean = text.trim().replace(/\*\*/g, "").replace(/^#+\s*/gm, "");
    return NextResponse.json({ ok: true, report: clean });
  } catch {
    return NextResponse.json({ error: "Could not generate report. Please try again." }, { status: 500 });
  }
}
