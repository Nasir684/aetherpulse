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
        ". Is reply me sirf pehle kamzor sawal par ek asan misaal do aur ek guiding sawal poocho. Abhi imtihan mat banao, wo me baad me khud kahun ga",
    };
  }
  if (last) {
    return {
      title: "Aaj ka Mission",
      line: "Pichla test " + last.score + "/" + last.total + " tha. Aaj us se behtar karte hain.",
      prompt:
        "Mera aaj ka mission shuru karo. Pichla imtihan " + last.title + " par tha. Is reply me mujh se poocho ke us topic me sab se mushkil kya laga, sirf ek sawal poocho. Abhi naya imtihan mat banao",
    };
  }
  return {
    title: "Aaj ka Mission",
    line: "Pehla mission: apna pasandeeda topic chuno.",
    prompt:
      "Mera aaj ka mission shuru karo. Is reply me sirf mujh se poocho konsa subject pasand hai aur kyun. Sirf ek sawal poocho. Abhi imtihan ya sawalon ki list mat banao, wo me baad me khud kahun ga",
  };
}
