// src/lib/cloudinary.ts - Auto Galaxy Covers, no broken purple icon
const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";

export function galaxyCover(title: string, subject: string = "") {
  if (!cloud) return "";
  // Pick image by subject, fallback to title
  const key = (subject + " " + title).toLowerCase();
  let img = "space/galaxy";
  if (key.includes("math") || key.includes("hisab")) img = "math/geometry";
  else if (key.includes("science") || key.includes("physics") || key.includes("chemistry")) img = "science/lab";
  else if (key.includes("urdu") || key.includes("english") || key.includes("story")) img = "books/library";
  else if (key.includes("quran") || key.includes("islam")) img = "islam/mosque";
  else if (key.includes("history") || key.includes("pakistan")) img = "history/map";
  else if (key.includes("computer") || key.includes("coding")) img = "tech/code";
  else if (key.includes("bio") || key.includes("animal") || key.includes("goat")) img = "nature/animals";
  
  // Cloudinary auto-optimize, 600x400, auto format
  return `https://res.cloudinary.com/${cloud}/image/upload/w_600,h_400,c_fill,f_auto,q_auto/${img}.jpg`;
}

export function coverBySeed(seed: string) {
  // If no Cloudinary image exists, use picsum fallback - never broken
  return `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/400`;
}
