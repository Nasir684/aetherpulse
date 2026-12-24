type Recognition = any;

let recognition: Recognition | null = null;
let speaking = false;

export function voiceSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {}
  speaking = false;
}

export function speakInterruptible(text: string, onEnd?: () => void) {
  stopSpeaking();
  const clean = text.replace(/^(Aether|You):\s*/, "").replace(/\*\*/g, "").slice(0, 1200);
  if (!clean) return;

  const utter = new SpeechSynthesisUtterance(clean);
  utter.rate = 0.95;
  utter.onend = () => {
    speaking = false;
    onEnd?.();
  };
  utter.onerror = () => {
    speaking = false;
    onEnd?.();
  };
  speaking = true;
  window.speechSynthesis.speak(utter);
}

export function isSpeaking() {
  return speaking || Boolean(window.speechSynthesis?.speaking);
}

export function startListening(onText: (text: string) => void, onState?: (state: string) => void) {
  if (!voiceSupported()) {
    onState?.("Voice not supported in this browser. Use Chrome.");
    return;
  }

  stopSpeaking();
  stopListening();

  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  recognition = new SR();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;

  recognition.onstart = () => onState?.("Listening... speak now");
  recognition.onerror = () => onState?.("Mic error. Allow microphone permission.");
  recognition.onend = () => onState?.("Stopped listening");

  recognition.onresult = (event: any) => {
    let finalText = "";
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) finalText += transcript;
      else interim += transcript;
    }
    if (interim) onState?.("Hearing: " + interim);
    if (finalText.trim()) onText(finalText.trim());
  };

  recognition.start();
}

export function stopListening() {
  try {
    recognition?.stop();
  } catch {}
  recognition = null;
}
