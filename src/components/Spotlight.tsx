import type { ReactNode, MouseEvent } from "react";

/** A card with a soft light that follows the pointer. */
export default function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const move = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return <div className={`spot ${className}`} onMouseMove={move}>{children}</div>;
}
