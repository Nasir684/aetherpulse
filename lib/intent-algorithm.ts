// lib/intent-algorithm.ts
// Generic Question Algorithm — Any question works
// "What is Photosynthesis?" / "Shoes" / "How to start business?"
// -> Intent + Stars + Export + Offers

export type Intent = "student" | "fashion" | "business" | "learn" | "general";

export function detectIntent(q: string): Intent {
  const t = q.toLowerCase();
  if (/(shoe|kurti|dress|abaya|hijab|shirt|watch|bag|perfume|makeup|jewellery|fashion|clothes|chappal|sneaker)/.test(t)) return "fashion";
  if (/(business|shop|earn|money|sell|profit|marketing|daraz|dukan)/.test(t)) return "business";
  if (/(exam|homework|study|school|matric|fsc|university|learn|what is|explain|define)/.test(t)) return "student";
  if (/(how to|guide|learn|tips|tarika|kaise)/.test(t)) return "learn";
  return "general";
}

export function suggestForGenericQuestion(question: string) {
  const q = question.trim();
  const intent = detectIntent(q);
  const showOffers = intent === "fashion";

  // Find offer keyword for Fashion
  const lower = q.toLowerCase().replace(/[^a-z ]/g, "");
  const fashionWords = ["shoes","kurti","dress","abaya","hijab","shirt","watch","bag","perfume","chappal","sneaker","makeup","jewellery"];
  const offerKeyword = lower.split(" ").find(w => fashionWords.includes(w)) || lower.split(" ")[0] || q;

  const baseStars = [
    { slug: "what-is", name: `What is ${q}?`, reason: "Start here - Simple definition" },
    { slug: "why-matters", name: `Why ${q} Matters`, reason: "Why you should care" },
    { slug: "types", name: `Types of ${q}`, reason: "All types explained" },
    { slug: "how-to", name: `How to Choose Best ${q}`, reason: "Practical guide" },
    { slug: "mistakes", name: `Mistakes in ${q}`, reason: "Avoid these" },
    { slug: "pakistan", name: `${q} in Pakistan`, reason: "Local example - DI Khan" },
  ];

  if (intent === "fashion") {
    baseStars.push({ slug: "offers", name: `Best Offers for ${q}`, reason: "Live offers in DI Khan" });
    baseStars.push({ slug: "business", name: `${q} Business Idea`, reason: "Start selling" });
  }
  if (intent === "student") {
    baseStars.push({ slug: "quiz", name: `${q} Quiz`, reason: "Test yourself" });
    baseStars.push({ slug: "exam", name: `${q} for Exam`, reason: "Exam ready" });
  }
  if (intent === "business") {
    baseStars.push({ slug: "business-plan", name: `${q} Business Plan`, reason: "Step by step plan" });
    baseStars.push({ slug: "profit", name: `Profit in ${q}`, reason: "How much you earn" });
  }

  return {
    originalQuestion: q,
    intent,
    headline: `🌌 ${q} — Explore in Universe`,
    subHeadline: intent === "fashion"
      ? "Guide + Live Offers + Export"
      : intent === "student"
      ? "Learn + Quiz + Export for Exam"
      : intent === "business"
      ? "Plan + Profit + Export"
      : "Guide + Ideas + Export",
    advancedStars: baseStars.slice(0, 8),
    exportSuggestions: [
      { format: "doc", label: "📄 Export Doc" },
      { format: "ppt", label: "📊 Export PPT" },
      { format: "sheet", label: "📗 Export Sheet" },
      { format: "quiz", label: "📝 Export Quiz" },
    ],
    showOffers,
    offerKeyword,
  };
}
