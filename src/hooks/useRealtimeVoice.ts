import { useRef, useState, useCallback } from "react";
export function useRealtimeVoice(onText: (text: string, role: "user" | "assistant") => void) {
  const [connected, setConnected] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const connect = useCallback(async () => {
    const sess = await fetch("/api/realtime", { method: "POST" }).then(r => r.json());
    if (sess.error) { alert(sess.error); return; }
    const EPHEMERAL_KEY = sess.client_secret?.value;
    if (!EPHEMERAL_KEY) { alert("No session key. Check OPENAI_API_KEY."); return; }
    const pc = new RTCPeerConnection();
    pcRef.current = pc;
    const audioEl = document.createElement("audio");
    audioEl.autoplay = true;
    pc.ontrack = (e) => { audioEl.srcObject = e.streams[0]; };
    const ms = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = ms;
    pc.addTrack(ms.getTracks()[0]);
    const dc = pc.createDataChannel("oai-events");
    dcRef.current = dc;
    dc.onmessage = (e) => {
      try {
        const evt = JSON.parse(e.data);
        if (evt.type === "response.audio_transcript.done") onText(evt.transcript, "assistant");
        if (evt.type === "conversation.item.input_audio_transcription.completed") onText(evt.transcript, "user");
        if (evt.type === "output_audio_buffer.started") setSpeaking(true);
        if (evt.type === "output_audio_buffer.stopped") setSpeaking(false);
      } catch {}
    };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    const sdpRes = await fetch(`https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview`, {
      method: "POST", body: offer.sdp,
      headers: { Authorization: `Bearer ${EPHEMERAL_KEY}`, "Content-Type": "application/sdp" },
    });
    await pc.setRemoteDescription({ type: "answer", sdp: await sdpRes.text() } as any);
    setConnected(true);
  }, [onText]);
  const disconnect = useCallback(() => {
    try { dcRef.current?.close(); } catch {}
    try { pcRef.current?.close(); } catch {}
    try { streamRef.current?.getTracks().forEach(t => t.stop()); } catch {}
    setConnected(false); setSpeaking(false);
  }, []);
  const interrupt = useCallback(() => {
    try { dcRef.current?.send(JSON.stringify({ type: "response.cancel" })); } catch {}
    setSpeaking(false);
  }, []);
  return { connected, speaking, connect, disconnect, interrupt };
}
