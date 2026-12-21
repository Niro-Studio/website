"use client";

import { useState } from "react";
import { Check } from "./Icons";
import { useLang } from "./i18n";

type Status = "idle" | "denied" | "paid";

/** Playable 2-of-3 approval rule: the same logic samehere enforces in its contract, as a toy. */
export default function VaultDemo() {
  const { ui } = useLang();
  const d = ui.demo;
  const [keys, setKeys] = useState<boolean[]>([false, false, false]);
  const [status, setStatus] = useState<Status>("idle");
  const count = keys.filter(Boolean).length;
  const open = status === "paid";

  const toggle = (i: number) => {
    if (open) return;
    setStatus("idle");
    setKeys((k) => k.map((v, j) => (j === i ? !v : v)));
  };
  const release = () => {
    if (open) return;
    setStatus(count >= 2 ? "paid" : "denied");
  };
  const reset = () => {
    setKeys([false, false, false]);
    setStatus("idle");
  };

  const message = status === "paid" ? d.paid : status === "denied" ? d.denied : count === 0 ? d.status0 : count === 1 ? d.status1 : d.status2;

  return (
    <section aria-labelledby="vault-demo-title" className="rounded-2xl border border-[#EAE6DF]/20 bg-[#EAE6DF]/[0.03] p-5 sm:p-6">
      <h3 className="m-0 text-[11px] font-normal uppercase tracking-[0.16em] text-muted">{d.eyebrow}</h3>
      <p id="vault-demo-title" className="m-0 mt-2 text-[20px] font-light leading-[1.2] tracking-[-0.01em] text-bone">
        {d.title}
      </p>
      <p className="m-0 mt-2 max-w-[56ch] text-[14.5px] leading-[1.6] text-muted">{d.intro}</p>

      <div className="mt-5 grid items-center gap-6 sm:grid-cols-[150px_1fr]">
        <div className="mx-auto" role="img" aria-label={open ? d.open : d.locked}>
          <svg viewBox="0 0 120 112" width="150" height="140" shapeRendering="crispEdges" className="block overflow-visible">
            <rect x="8" y="8" width="104" height="92" fill="#0B0B0C" stroke="#EAE6DF" strokeOpacity=".5" strokeWidth="2" />
            <rect x="16" y="16" width="88" height="76" fill="#143A5C" fillOpacity=".55" />
            {/* inner treasure: shows once the door opens */}
            <g opacity={open ? 1 : 0} style={{ transition: "opacity 300ms steps(4,end)" }}>
              {[0, 1, 2, 3].map((i) => (
                <rect key={i} x={30 + i * 14} y={70 - i * 4} width="12" height={14 + i * 4} fill="#E8B96F" />
              ))}
              <rect x="30" y="64" width="56" height="4" fill="#EAE6DF" />
            </g>
            {/* door */}
            <g style={{ transformBox: "fill-box", transformOrigin: "left center", transform: open ? "scaleX(0.14)" : "scaleX(1)", transition: "transform 500ms steps(6,end)" }}>
              <rect x="16" y="16" width="88" height="76" fill="#1B1B1E" stroke="#EAE6DF" strokeOpacity=".7" strokeWidth="2" />
              <circle cx="60" cy="54" r="14" fill="none" stroke="#EAE6DF" strokeWidth="3" />
              <rect x="58" y="42" width="4" height="24" fill="#EAE6DF" />
              <rect x="48" y="52" width="24" height="4" fill="#EAE6DF" />
            </g>
            {/* key slots */}
            {keys.map((on, i) => (
              <rect key={i} x={26 + i * 28} y="104" width="20" height="8" fill={on ? "#E8B96F" : "transparent"} stroke="#EAE6DF" strokeOpacity={on ? 1 : 0.5} strokeWidth="2" style={{ transition: "fill 200ms steps(3,end)" }} />
            ))}
          </svg>
        </div>

        <div className="flex flex-col gap-3.5">
          <p className="m-0 text-[14px] text-bone">{d.request}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
            {d.signers.map((name, i) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => toggle(i)}
                  aria-pressed={keys[i]}
                  disabled={open}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[14px] transition-[transform,box-shadow,background-color,color,border-color] duration-200 [transition-timing-function:steps(4,end)] disabled:cursor-default motion-reduce:transition-none ${keys[i] ? "border-[#E8B96F] bg-[#E8B96F] text-[#0B0B0C]" : "border-[#EAE6DF]/30 text-bone hover:-translate-y-0.5 hover:border-[#EAE6DF]/70 hover:[box-shadow:3px_3px_0_rgba(234,230,223,0.35)]"}`}
                >
                  {keys[i] && <Check size={13} />}
                  {name} · {keys[i] ? d.approved : d.approve}
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={release}
              disabled={open}
              className={`rounded-full border px-5 py-2.5 text-[14px] transition-colors duration-300 disabled:cursor-default ${count >= 2 && !open ? "border-[#EAE6DF] bg-[#EAE6DF] text-[#0B0B0C] hover:bg-transparent hover:text-bone" : "border-[#EAE6DF]/30 text-bone/70 hover:border-[#EAE6DF]/60"}`}
            >
              {d.release}
            </button>
            {(open || count > 0) && (
              <button type="button" onClick={reset} className="cursor-pointer border-0 bg-transparent p-0 text-[13px] text-muted underline decoration-[#EAE6DF]/30 underline-offset-4 hover:text-bone">
                {d.reset}
              </button>
            )}
          </div>
          <p role="status" aria-live="polite" className={`m-0 min-h-[3em] text-[14px] leading-[1.5] ${status === "denied" ? "text-[#E8B96F]" : "text-bone"}`}>
            {message}
          </p>
        </div>
      </div>
      <p className="m-0 mt-4 text-[12px] text-muted">{d.sim}</p>
    </section>
  );
}
