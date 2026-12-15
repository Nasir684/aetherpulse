// src/lib/automation.ts - Aether Smart Automation - Student chats, Aether does rest

// 1. AUTO-MEMORY - Save without tap
export function autoMemory(text: string) {
  const lower = text.toLowerCase();
  if (lower.includes("remember") || lower.includes("i like") || lower.includes("my name is") || lower.includes("i am weak in") || lower.includes("i love")) {
    return { shouldSave: true, fact: text };
  }
  return { shouldSave: false, fact: "" };
}

// 2. AUTO-WEAK - 2 wrong = weak
export function autoWeakTopic(quizResults: { topic: string, correct: boolean }[]) {
  const wrongByTopic: Record<string, number> = {};
  for (const r of quizResults) {
    if (!r.correct) wrongByTopic[r.topic] = (wrongByTopic[r.topic] || 0) + 1;
  }
  return Object.keys(wrongByTopic).filter(t => wrongByTopic[t] >= 2);
}

// 3. AUTO-QUIZ - 5 questions = quiz ready
export function shouldAutoQuiz(messageCountOnTopic: number) {
  return messageCountOnTopic >= 5;
}

// 4. AUTO-MISSION - AI says practice = mission
export function autoMission(aiText: string) {
  const lower = aiText.toLowerCase();
  if (lower.includes("practice") || lower.includes("revise") || lower.includes("do 5") || lower.includes("homework")) {
    return { shouldCreate: true, title: aiText.slice(0, 60) };
  }
  return { shouldCreate: false, title: "" };
}

// 5. AUTO-CLEAN TUTOR - Show only what matters
export function tutorLayout(hasQuiz: boolean, hasWeak: boolean, hasMission: boolean) {
  return {
    showQuiz: hasQuiz, // Only if quiz ready
    showWeak: hasWeak, // Only if weak exists
    showMission: hasMission, // Only if mission exists
    showControls: false, // Hidden by default, tap More to see
  };
}
