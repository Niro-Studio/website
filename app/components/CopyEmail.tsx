"use client";

import { useRef, useState } from "react";

const EMAIL = "hello@nirostudio.dev";

/** Click-to-copy email with a quiet inline confirmation. */
export default function CopyEmail() {
  const btnRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [note, setNote] = useState("");

  const say = (msg: string) => {
    setNote(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(""), 2200);
  };

  const fallback = () => {
    const el = btnRef.current;
    if (!el) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    say("Selected, press copy");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      say("Copied");
    } catch {
      fallback();
    }
  };

  return (
    <div className="mt-[clamp(34px,6vw,64px)] flex flex-wrap items-baseline gap-x-[22px] gap-y-2.5">
      <button
        ref={btnRef}
        type="button"
        onClick={copy}
        aria-label={`Copy email address ${EMAIL}`}
        className="relative cursor-pointer border-0 bg-transparent p-0 pb-1.5 text-left text-[clamp(19px,2.4vw,30px)] font-light tracking-[-0.01em] text-bone after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:bg-bone after:opacity-30 after:transition-opacity after:duration-700 hover:after:opacity-90"
      >
        {EMAIL}
      </button>
      <span
        role="status"
        aria-live="polite"
        className={`text-sm text-muted transition-opacity duration-700 ${note ? "opacity-100" : "opacity-0"}`}
      >
        {note}
      </span>
    </div>
  );
}
