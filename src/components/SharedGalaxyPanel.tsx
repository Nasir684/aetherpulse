"use client";

import { useEffect, useState } from "react";
import { canEdit, getRole, inviteLink, joinShared, type GalaxyRole } from "@/lib/sharedGalaxy";

export default function SharedGalaxyPanel({ galaxyId }: { galaxyId: string }) {
  const [role, setRole] = useState<GalaxyRole>("owner");
  const [link, setLink] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setRole(getRole(galaxyId));
    try {
      const invite = new URLSearchParams(window.location.search).get("invite");
      if (invite) {
        const joined = joinShared(invite);
        if (joined) {
          setRole(joined.role);
          setMsg(`Joined as ${joined.role}.`);
        }
      }
    } catch {}
  }, [galaxyId]);

  const makeLink = (r: GalaxyRole) => {
    const url = inviteLink(galaxyId, r);
    setLink(url);
    navigator.clipboard?.writeText(url).catch(() => {});
    setMsg(`${r} invite link copied.`);
  };

  const join = () => {
    const joined = joinShared(code);
    if (!joined) {
      setMsg("Invalid invite code.");
      return;
    }
    setRole(joined.role);
    setMsg(`Joined Galaxy ${joined.galaxyId} as ${joined.role}. Open that Galaxy to continue.`);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-3 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold">Shared Galaxy</p>
        <span className="text-[11px] bg-violet-600 px-2 py-1 rounded-full">{role}</span>
      </div>

      <p className="text-xs text-white/60">
        {canEdit(galaxyId)
          ? "You can chat and edit in this Galaxy."
          : "Parent view: you can read progress, chat editing is locked."}
      </p>

      {role === "owner" && (
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => makeLink("parent")} className="text-[11px] bg-white text-black px-3 py-1.5 rounded-full font-bold">
            Invite Parent
          </button>
          <button onClick={() => makeLink("student")} className="text-[11px] bg-white/10 px-3 py-1.5 rounded-full">
            Invite Student
          </button>
        </div>
      )}

      {link && (
        <textarea readOnly value={link} rows={3} className="w-full bg-black/30 rounded-xl p-2 text-[11px] outline-none" />
      )}

      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste invite code"
          className="flex-1 min-w-0 bg-white/10 rounded-full px-3 py-2 text-xs outline-none"
        />
        <button onClick={join} className="text-xs bg-emerald-600 px-4 py-2 rounded-full font-bold">
          Join
        </button>
      </div>

      {msg && <p className="text-xs text-emerald-300">{msg}</p>}
    </div>
  );
}
