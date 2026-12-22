export function isNewsBrief(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "news brief",
    "news:",
    "today news",
    "latest news",
    "breaking news",
    "news update",
    "what happened today",
    "aaj ki khabar",
    "aj ki khabar",
    "aaj ki khabren",
    "aj ki khabren",
    "khabren bata",
    "khabrein bata",
    "khabar bata",
    "taza khabar",
    "taza khabren",
    "news batao",
    "news bataw",
    "آج کی خبر",
    "خبریں",
    "تازہ خبر",
  ];
  return keys.some((k) => t.includes(k));
}

export function newsBriefPrompt(topic: string) {
  return `You are Aether News Brief.

Request: ${topic}

Rules:
- Use only the web facts provided to you. Do not guess
- Output: Headline, What Happened, Why It Matters, Confirmed, Not Confirmed
- Short, direct, adult tone
- End with Sources and list only links provided to you`;
}
