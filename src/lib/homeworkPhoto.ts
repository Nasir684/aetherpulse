// src/lib/homeworkPhoto.ts
export function isHomeworkPhoto(text: string) {
  return /homework|ye sawal|is sawal|solve|hal karo|jawab|question/i.test(text) || text.trim() === "";
}

export const HOMEWORK_PHOTO_PROMPT =
  "HOMEWORK PHOTO. Student sent a photo of homework or a book page. " +
  "First read the question in one short line so student knows you saw it. " +
  "Do NOT give the final answer. Give ONE small hint, then ask ONE guiding question. Stop. " +
  "If photo has many questions, pick the first one only and say we will do one by one. " +
  "If photo is blurry or no question visible, say photo saaf nahi, dobara qareeb se bhejo. " +
  "Mirror student's language. Keep under 6 lines. Do not use markdown bold with **.";
