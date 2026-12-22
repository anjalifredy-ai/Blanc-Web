import { useEffect, useRef, useState } from "react";
import { drawAvatar } from "../store/avatar";
import type { Loadout } from "../store/catalog";

/** Canvas avatar. Cards animate on hover; the studio animates all the time. */
export default function Avatar({ L, live = false, className = "" }: { L: Loadout; live?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState(false);
  const run = live || hover;
  const key = JSON.stringify(L);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const loadout: Loadout = JSON.parse(key);
    let raf = 0, w = 0, h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const still = () => drawAvatar(ctx, w, h, 0.9, loadout);
    const frame = (ms: number) => { drawAvatar(ctx, w, h, ms / 1000, loadout); raf = requestAnimationFrame(frame); };
    size();
    if (run) raf = requestAnimationFrame(frame); else still();
    const ro = new ResizeObserver(() => { size(); if (!run) still(); });
    ro.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [run, key]);
  return <canvas ref={ref} className={`avatar ${className}`} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} />;
}
