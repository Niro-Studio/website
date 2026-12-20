import Reveal from "./Reveal";

type Project = {
  name: string;
  text: string;
  kind: string;
  href?: string;
};

const PROJECTS: Project[] = [
  {
    name: "samehere",
    text: "Transparent multisig treasury for communities.",
    kind: "Decentralized",
    href: "https://samehereapp.vercel.app",
  },
  {
    // No link yet: Waytern gets one once its custom domain is ready.
    name: "Waytern",
    text: "Campaign sponsorship marketplace on Stellar.",
    kind: "Decentralized",
  },
];

const ROW =
  "group relative grid grid-cols-1 items-baseline gap-x-12 gap-y-3 py-[clamp(30px,5vw,56px)] after:absolute after:bottom-[-1px] after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-[1200ms] after:ease-slow hover:after:scale-x-100 active:after:scale-x-100 min-[861px]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_150px]";

function Row({ p }: { p: Project }) {
  const inner = (
    <>
      <h3 className="m-0 text-[clamp(38px,6.4vw,96px)] font-light leading-none tracking-[-0.04em] transition-transform duration-[1100ms] ease-slow group-hover:translate-x-[clamp(8px,1.4vw,20px)] group-active:translate-x-[clamp(8px,1.4vw,20px)]">
        {p.name}
        {p.href && (
          <>
            <span
              aria-hidden="true"
              className="ml-[0.16em] inline-block align-[0.95em] text-[0.3em] text-stone transition-[color,transform] duration-700 ease-slow group-hover:-translate-y-[2px] group-hover:translate-x-[2px] group-hover:text-accent"
            >
              ↗
            </span>
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        )}
      </h3>
      <p className="m-0 max-w-[30ch] text-[17px] text-muted transition-colors duration-700 group-hover:text-bone group-active:text-bone">
        {p.text}
      </p>
      <span className="text-[15px] text-muted transition-colors duration-700 group-hover:text-bone group-active:text-bone min-[861px]:justify-self-end">
        {p.kind}
      </span>
    </>
  );
  return p.href ? (
    <a href={p.href} target="_blank" rel="noopener noreferrer" className={ROW}>
      {inner}
    </a>
  ) : (
    <div className={ROW}>{inner}</div>
  );
}

export default function Work() {
  return (
    <section
      id="work"
      aria-label="Selected work"
      className="border-t border-hair px-[var(--pad)] pt-[clamp(80px,14vh,160px)] pb-[clamp(100px,18vh,200px)]"
    >
      <Reveal>
        <p className="m-0 mb-[clamp(36px,6vw,72px)] text-sm font-normal uppercase tracking-[0.14em] text-muted">
          Selected work
        </p>
      </Reveal>
      {PROJECTS.map((p, i) => (
        <Reveal
          key={p.name}
          delay={i * 0.12}
          className={`border-t border-hair ${i === PROJECTS.length - 1 ? "border-b" : ""}`}
        >
          <Row p={p} />
        </Reveal>
      ))}
    </section>
  );
}
