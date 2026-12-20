import CopyEmail from "./CopyEmail";
import Reveal from "./Reveal";
import { WORDMARK_PATHS, WORDMARK_VIEWBOX } from "./wordmark";

export default function Footer() {
  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-hair pt-[clamp(90px,16vh,180px)]"
    >
      <div className="px-[var(--pad)]">
        <Reveal>
          <h2 className="m-0 max-w-[14em] text-[clamp(30px,5vw,76px)] font-light leading-[1.08] tracking-[-0.03em] text-balance">
            Have something <em className="text-[1.06em]">worth building?</em>
          </h2>
        </Reveal>
        <Reveal>
          <CopyEmail />
        </Reveal>
      </div>
      <svg
        viewBox={WORDMARK_VIEWBOX}
        aria-hidden="true"
        focusable="false"
        className="mx-[var(--pad)] mt-[clamp(70px,12vh,140px)] -mb-[4%] block h-auto w-[calc(100%-2*var(--pad))] select-none"
      >
        <g
          fillRule="evenodd"
          fill="#0f0f10"
          stroke="rgb(234 230 223 / 0.1)"
          strokeWidth={1}
        >
          {WORDMARK_PATHS.map((d) => (
            <path key={d} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>
    </footer>
  );
}
