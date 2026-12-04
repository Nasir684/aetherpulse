// components/InstallButton.tsx — Install as App (PWA)
"use client";
import { useEffect, useState } from "react";

export default function InstallButton() {
  const [deferred, setDeferred] = useState<any>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onBefore = (e: any) => { e.preventDefault(); setDeferred(e); };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onBefore);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBefore);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return <span className="text-xs bg-green-500/20 text-green-300 px-3 py-1.5 rounded-full">✅ App Installed</span>;
  if (!deferred) return null;

  return (
    <button
      onClick={async () => { deferred.prompt(); const { outcome } = await deferred.userChoice; if (outcome === "accepted") setDeferred(null); }}
      className="text-xs bg-white text-black px-3 py-1.5 rounded-full font-bold hover:bg-gray-200"
    >
      📲 Install App
    </button>
  );
}
