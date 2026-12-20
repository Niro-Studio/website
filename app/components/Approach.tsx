import Reveal from "./Reveal";
import Statement from "./Statement";

const SERVICES = [
  {
    name: "Centralized Systems",
    text: "Web platforms, APIs and the infrastructure beneath them.",
  },
  {
    name: "Decentralized Systems",
    text: "Protocols, smart contracts and onchain products.",
  },
  {
    name: "Technical & Product Advisory",
    text: "Architecture, product direction and technical strategy.",
  },
];

export default function Approach() {
  return (
    <section aria-label="Approach" className="relative">
      <Statement />
      <div className="px-[var(--pad)] pb-[clamp(100px,18vh,200px)]">
        {SERVICES.map((s, i) => (
          <Reveal
            key={s.name}
            delay={i * 0.12}
            className={`grid grid-cols-1 items-baseline gap-x-12 gap-y-3 border-t border-hair py-[clamp(26px,4vw,44px)] min-[721px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] ${i === SERVICES.length - 1 ? "border-b" : ""}`}
          >
            <h3 className="m-0 text-[clamp(24px,3vw,40px)] font-light leading-[1.1] tracking-[-0.02em]">
              {s.name}
            </h3>
            <p className="m-0 max-w-[34ch] text-base text-muted">{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
