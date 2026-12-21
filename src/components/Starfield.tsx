import { useEffect, useRef } from "react";

/** Animated drifting star field with soft parallax from the pointer. */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0, raf = 0, mx = 0, my = 0;
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random(), y: Math.random(), z: Math.random() * 0.9 + 0.1, s: Math.random() * 1.6 + 0.3,
    }));
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; my = e.clientY / window.innerHeight - 0.5; };
    const frame = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.y += 0.00012 * s.z; if (s.y > 1) s.y = 0;
        const x = s.x * w - mx * 40 * s.z, y = s.y * h - my * 40 * s.z;
        const tw = 0.5 + 0.5 * Math.sin(t / 700 + s.x * 40);
        ctx.globalAlpha = (0.25 + 0.6 * tw) * s.z;
        ctx.fillStyle = s.z > 0.7 ? "#a5b4fc" : "#ffffff";
        ctx.fillRect(x, y, s.s, s.s);
      }
      raf = requestAnimationFrame(frame);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", move); };
  }, []);
  return <canvas ref={ref} className="starfield" aria-hidden="true" />;
}
