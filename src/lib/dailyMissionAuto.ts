// src/lib/dailyMissionAuto.ts
import { loadScores, weakTopics } from "@/lib/scoreStore";

export function missionDoneToday() {
  try {
    return localStorage.getItem("aether_mission_date") === new Date().toDateString();
  } catch {
    return false;
  }
}

export function markMissionDone() {
  try {
    localStorage.setItem("aether_mission_date", new Date().toDateString());
  } catch {}
}

export function buildDailyMission() {
  const weak = weakTopics();
  const scores = loadScores();
  const last = scores[0];

  if (weak.length) {
    return {
      title: "Aaj ka Mission",
      line: "Kal ye kamzor tha, aaj is ko pakka karte hain.",
      prompt:
        "Mera aaj ka mission shuru karo. Mere kamzor sawal ye hain: " +
        weak.join(" ; ") +
        ". Pehle ek asan misaal se samjhao, phir inhi par 5 MCQ test do",
    };
  }
  if (last) {
    return {
      title: "Aaj ka Mission",
      line: "Pichla test " + last.score + "/" + last.total + " tha. Aaj us se behtar karte hain.",
      prompt: "Mera aaj ka mission shuru karo. Pichla test " + last.title + " tha. Usi topic par thoda mushkil 5 MCQ test do",
    };
  }
  return {
    title: "Aaj ka Mission",
    line: "Pehla mission: apna pasandeeda topic chuno.",
    prompt: "Mera aaj ka mission shuru karo. Mujh se poocho konsa subject pasand hai, phir us par 5 MCQ test do",
  };
}
