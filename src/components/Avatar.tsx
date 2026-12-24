import { useEffect, useRef, useState } from "react";
import { drawAvatar } from "../store/avatar";
import type { Loadout } from "../store/catalog";

/** Canvas avatar. Cards animate on hover; the studio animates all the time. */
export default function Avatar({ L, live = false, className = "" }: { L: Loadout; live?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const yawRef = useRef({ off: 0, drag: false, x: 0 });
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
    const Y = yawRef.current;
    const still = () => drawAvatar(ctx, w, h, 0.9, loadout, Y.off);
    const frame = (ms: number) => { drawAvatar(ctx, w, h, ms / 1000, loadout, Y.off + (live && !Y.drag ? Math.sin(ms / 1800) * 0.35 : 0)); raf = requestAnimationFrame(frame); };
    size();
    if (run) raf = requestAnimationFrame(frame); else still();
    const ro = new ResizeObserver(() => { size(); if (!run) still(); });
    ro.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [run, key]);
  return <canvas ref={ref} className={`avatar ${className}`} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}
    onPointerDown={(e) => { if (!live) return; yawRef.current.drag = true; yawRef.current.x = e.clientX; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
    onPointerMove={(e) => { const Y = yawRef.current; if (!Y.drag) return; Y.off += (e.clientX - Y.x) * 0.012; Y.x = e.clientX; }}
    onPointerUp={() => { yawRef.current.drag = false; }} style={live ? { touchAction: "pan-y", cursor: "grab" } : undefined} />;
}
