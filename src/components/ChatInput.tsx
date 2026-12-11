"use client";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder?: string;
  buttonText?: string;
};

export default function ChatInput({ value, onChange, onSend, placeholder = "Ask anything...", buttonText = "Send" }: Props) {
  return (
    <div className="flex gap-2 w-full">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onSend(); }}
        placeholder={placeholder}
        className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-full px-4 py-3 outline-none text-sm sm:text-base placeholder:text-white/30"
      />
      <button onClick={onSend} className="bg-violet-600 px-5 rounded-full text-sm shrink-0 font-medium">
        {buttonText}
      </button>
    </div>
  );
}
