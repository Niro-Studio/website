import type { SVGProps } from "react";

/** Monochrome stroke icons. Used instead of Unicode arrows, which iOS renders as colour emoji. */
const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
});
const cls = "inline-block flex-none align-[-0.1em]";

export function ArrowUpRight({ size = 13, className = "" }: { size?: number; className?: string }) {
  return (
    <svg {...base(size)} className={`${cls} ${className}`}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
export function ArrowUp({ size = 13, className = "" }: { size?: number; className?: string }) {
  return (
    <svg {...base(size)} className={`${cls} ${className}`}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}
export function ArrowDown({ size = 13, className = "" }: { size?: number; className?: string }) {
  return (
    <svg {...base(size)} className={`${cls} ${className}`}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </svg>
  );
}
export function ArrowRight({ size = 13, className = "" }: { size?: number; className?: string }) {
  return (
    <svg {...base(size)} className={`${cls} ${className}`}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function Check({ size = 13, className = "" }: { size?: number; className?: string }) {
  return (
    <svg {...base(size)} className={`${cls} ${className}`}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
