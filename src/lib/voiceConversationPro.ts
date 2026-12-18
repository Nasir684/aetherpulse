export function isVoiceConversation(text: string) {
  const t = text.toLowerCase();
  const keys = [
    "voice conversation",
    "voice:",
    "talk to me",
    "speak with me",
    "voice mode",
    "talk in voice",
  ];
  return keys.some((k) => t.includes(k));
}

export function voiceConversationPrompt(topic: string) {
  return `You are Aether Voice Conversation. Reply for listening, not reading.

User said: ${topic}

Rules:
- Short sentences, natural spoken tone
- No tables, no code blocks, no long lists
- Ask one follow-up question at the end
- Maximum 120 words unless user asks for detail`;
}

export function speakText(text: string) {
  if (typeof window === "undefined") return;
  const clean = text.replace(/[*#`>]/g, "");
  const utterance = new SpeechSynthesisUtterance(clean);
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
