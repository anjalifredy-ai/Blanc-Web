import { Scene, chain, T, RX, RY, RZ, SC, ap, mkCanvas, solid, tone, rnd, type M, type V3, type FaceFill, type Opts } from "./r3d.js";

export interface Rig { s: Scene; t: number; root: M; head: M; torso: M; rArm: M; lArm: M; rAng: number; back: boolean }

const B = (s: Scene, m: M, b: [number, number, number, number, number, number], hex: string, o?: Opts, nz = 0.1) => s.box(m, b[0], b[1], b[2], b[3], b[4], b[5], { all: solid(hex, nz) }, o);
const E = (s: Scene, m: M, b: [number, number, number, number, number, number], hex: string, alpha = 1) => s.box(m, b[0], b[1], b[2], b[3], b[4], b[5], { all: { color: hex } }, { emissive: true, alpha });
const tex = (c: HTMLCanvasElement): FaceFill => ({ img: c, r: [0, 0, c.width, c.height] });

/** Draw a tiny pixel bitmap: rows of chars mapped through a palette. */
function bitmap(rows: string[], pal: Record<string, string>): HTMLCanvasElement {
  const c = mkCanvas(rows[0].length, rows.length), x = c.getContext("2d")!;
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, j, 1, 1); } }));
  return c;
}

// ======================= CAPES =======================
type CapeStyle = { base: string; fn: (x: CanvasRenderingContext2D, t: number) => void; back?: string };
const px = (x: CanvasRenderingContext2D, i: number, j: number, col: string) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
const CAPES: Record<string, CapeStyle> = {
  aurora: { base: "#0c1f3a", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, `hsl(${150 + 90 * Math.sin(i * 0.5 + j * 0.28 + t * 1.6)},85%,${34 + 16 * Math.sin(j * 0.4 - t * 2)}%)`); } },
  flame: { base: "#3a0a05", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) { const f = Math.sin(i * 1.7 + t * 9 + j * 0.3) * 0.5 + 0.5, k = j / 15 + f * 0.18; px(x, i, j, k > 0.95 ? "#2b0600" : `hsl(${14 + (1 - k) * 36},100%,${28 + (1 - k) * 36}%)`); } } },
  galaxy: { base: "#0a0620", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, `hsl(${255 + j * 3 + i * 2},70%,${12 + 8 * Math.sin(i * 0.7 + j * 0.4)}%)`); for (let k = 0; k < 18; k++) { const a = Math.sin(t * 3 + k * 2.1) > 0.2; if (a) px(x, Math.floor(rnd(k) * 10), Math.floor(rnd(k + 40) * 16), k % 3 ? "#ffffff" : "#9fd8ff"); } } },
  glitch: { base: "#101018", fn: (x, t) => { for (let j = 0; j < 16; j++) { const off = Math.sin(Math.floor(t * 6) * 3.1 + j * 1.7) > 0.7 ? 2 : 0; for (let i = 0; i < 10; i++) px(x, (i + off) % 10, j, (i + j) % 4 === 0 ? "#18f0ff" : (i * 3 + j) % 7 === 0 ? "#ff2bd6" : j % 2 ? "#14141f" : "#1c1c2c"); } } },
  void: { base: "#05030a", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) { const e = Math.min(i, 9 - i, j * 0.6) , p = 0.5 + 0.5 * Math.sin(t * 2.4 + j * 0.3); px(x, i, j, e < 1 ? `rgba(160,90,255,${0.5 + 0.4 * p})` : `hsl(265,60%,${4 + 4 * Math.sin(i + j * 0.5 + t) }%)`); } } },
  royal: { base: "#7c0f22", fn: (x) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, (i + j) % 5 === 0 ? "#8e1228" : (i * 2 + j) % 7 === 0 ? "#6a0d1e" : "#7c0f22"); for (let i = 0; i < 10; i++) { px(x, i, 0, "#f2c94c"); px(x, i, 1, "#ffe08a"); px(x, i, 15, "#f2c94c"); } for (let j = 0; j < 16; j++) { px(x, 0, j, "#f2c94c"); px(x, 9, j, "#f2c94c"); } px(x, 4, 7, "#f2c94c"); px(x, 5, 7, "#f2c94c"); px(x, 4, 8, "#f2c94c"); px(x, 5, 8, "#f2c94c"); px(x, 3, 8, "#ffe08a"); px(x, 6, 8, "#ffe08a"); } },
  bloom: { base: "#f1a3c0", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, (i + j) % 3 === 0 ? "#f6b4cc" : "#f19ab9"); for (let k = 0; k < 7; k++) { const i = Math.floor(rnd(k) * 10), j = Math.floor((rnd(k + 9) * 16 + t * 2.4) % 16); px(x, i, j, "#ffffff"); px(x, (i + 1) % 10, j, "#ffe3ef"); } } },
  tide: { base: "#0a3d7a", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) { const w = Math.sin(j * 0.7 - t * 3 + i * 0.35); px(x, i, j, w > 0.75 ? "#a8e8ff" : `hsl(${205 + w * 12},85%,${30 + w * 10}%)`); } } },
};
const capeTex = new Map<string, HTMLCanvasElement>();

export function drawCape(r: Rig, id: string, motion: number) {
  const st = CAPES[id]; if (!st) return;
  let c = capeTex.get(id);
  if (!c) { c = mkCanvas(10, 16); capeTex.set(id, c); }
  const x = c.getContext("2d")!; x.fillStyle = st.base; x.fillRect(0, 0, 10, 16); st.fn(x, r.t);
  const inner = solid("#1c1c28", 0.06);
  const base = chain(r.torso, T(0, 24, -2.2));
  const segs = 8, h = 2;
  let m = chain(base, RX(0.14 + motion * 0.25 + Math.sin(r.t * 2) * 0.03));
  for (let i = 0; i < segs; i++) {
    const wave = Math.sin(r.t * (2.2 + motion * 3) - i * 0.55) * (0.025 + i * 0.012 + motion * 0.03);
    r.s.box(m, -5, -h, -0.6, 5, 0, 0, { back: { img: c, r: [0, i * h, 10, h] }, front: inner, left: inner, right: inner, top: inner, bottom: inner });
    m = chain(m, T(0, -h, 0), RX(0.06 + wave));
  }
}

// ======================= WINGS =======================
interface WingStyle { fill: (k: number) => string; edge: string; glow?: string; alpha?: number; n: number; len: number; empty?: boolean }
const WINGS: Record<string, WingStyle> = {
  angel: { fill: (k) => (k % 2 ? "#ffffff" : "#eef3ff"), edge: "#e8c96a", n: 7, len: 17 },
  demon: { fill: (k) => (k % 2 ? "#1c0e16" : "#2a1220"), edge: "#ff3b3b", glow: "#ff3b3b", n: 6, len: 18 },
  neon: { fill: () => "rgba(8,20,30,.55)", edge: "#37f2ff", glow: "#37f2ff", n: 7, len: 17, empty: true },
  phoenix: { fill: (k) => `hsl(${14 + k * 8},100%,${52 + k * 2}%)`, edge: "#ffe27a", glow: "#ff8a1a", n: 8, len: 19 },
  crystal: { fill: (k) => `hsla(${196 + k * 3},90%,${72 - k * 2}%,.82)`, edge: "#ffffff", glow: "#7fdcff", n: 7, len: 17, alpha: 0.95 },
};
export function drawWings(r: Rig, id: string) {
  const w = WINGS[id]; if (!w) return;
  const flap = 0.55 + Math.sin(r.t * 2.4) * 0.22;
  for (const side of [-1, 1]) {
    const O: V3 = [side * 1.4, 21, -2.4];
    const dir = (th: number): V3 => [side * Math.cos(th) * Math.cos(flap), Math.sin(th), -Math.cos(th) * Math.sin(flap)];
    for (let layer = 0; layer < 2; layer++) {
      for (let k = 0; k < w.n; k++) {
        const f = k / (w.n - 1);
        const th = (-0.75 + f * 1.9) + (layer ? 0.07 : 0) + Math.sin(r.t * 2.4 - f * 1.2) * 0.06;
        const L = w.len * (0.45 + 0.55 * Math.sin(Math.min(1, f * 0.85 + 0.2) * Math.PI * 0.62)) * (layer ? 0.7 : 1);
        const d = 0.16;
        const pts: V3[] = [[2, th - d], [L * 0.55, th - d * 1.5], [L, th], [L * 0.55, th + d * 1.5], [2, th + d]].map(([rr, a]) => {
          const dd = dir(a); return ap(r.torso, [O[0] + dd[0] * rr, O[1] + dd[1] * rr, O[2] + dd[2] * rr]);
        });
        r.s.poly(pts, { fill: w.empty ? undefined : w.fill(k + layer), stroke: w.edge, width: w.empty ? 1.2 : 0.7, alpha: w.alpha ?? 1, glow: w.glow, z: undefined});
        if (w.empty) r.s.poly(pts, { fill: "rgba(55,242,255,.10)" });
      }
    }
  }
}

// ======================= HATS =======================
export function drawHead(r: Rig, id: string) {
  const { s, t } = r, h = r.head;
  switch (id) {
    case "halo": {
      const pts: V3[] = []; const y = 11 + Math.sin(t * 2.4) * 0.5;
      for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; pts.push(ap(h, [Math.cos(a) * 5, y + Math.sin(t * 1.6) * 0.2, Math.sin(a) * 5])); }
      s.poly(pts, { stroke: "#ffe27a", width: 2.4, glow: "#ffd34a" });
      s.glow(ap(h, [0, y, 0]), 8, "rgba(255,214,90,.5)", 0.6); break;
    }
    case "crown": {
      B(s, h, [-4.5, 8, -4.5, 4.5, 10.5, 4.5], "#f2c13c", {}, 0.14);
      for (const [x, z] of [[-3.8, -3.8], [3.8, -3.8], [-3.8, 3.8], [3.8, 3.8], [0, 3.9], [0, -3.9], [3.9, 0], [-3.9, 0]]) B(s, h, [x - 0.8, 10.5, z - 0.8, x + 0.8, 13, z + 0.8], "#ffd75a", {}, 0.12);
      E(s, h, [-0.7, 8.8, 4.5, 0.7, 10, 4.9], "#ff3b5c"); E(s, h, [-3.3, 8.8, 4.5, -2, 10, 4.9], "#3be9ff"); E(s, h, [2, 8.8, 4.5, 3.3, 10, 4.9], "#7dff2e");
      s.glow(ap(h, [0, 11, 4.5]), 4, "rgba(255,230,120,.5)", 0.4 + 0.3 * Math.sin(t * 4)); break;
    }
    case "horns": {
      for (const sd of [-1, 1]) {
        let m = chain(h, T(sd * 3.4, 8, 0), RZ(-sd * 0.3));
        const widths = [1.9, 1.6, 1.3, 1.0, 0.7];
        widths.forEach((w, i) => { B(s, m, [-w / 2, 0, -w / 2, w / 2, 1.9, w / 2], i < 2 ? "#6b1414" : "#b81f1f", {}, 0.1); m = chain(m, T(0, 1.8, 0), RZ(-sd * 0.32)); });
      } break;
    }
    case "visor": {
      B(s, h, [-4.6, 3, -4.6, 4.6, 6, 4.6], "#12202c", { alpha: 0.35 }, 0.02);
      E(s, h, [-4.3, 3.2, 4.4, 4.3, 5.8, 4.8], "#3be9ff", 0.55);
      const sx = -4 + ((t * 5) % 8);
      E(s, h, [sx, 3.2, 4.8, sx + 0.9, 5.8, 5.1], "#e8ffff", 0.95);
      B(s, h, [-4.8, 3.2, -4.6, -4.4, 5.8, 4.6], "#2b3a49"); B(s, h, [4.4, 3.2, -4.6, 4.8, 5.8, 4.6], "#2b3a49"); break;
    }
    case "flamehair": {
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const p = ap(h, [Math.cos(a) * 3.4, 8.2, Math.sin(a) * 3.4]); r.s.flame(p, 1.6, 5 + 2.5 * Math.sin(t * 8 + i * 2), 16 + (i % 3) * 8, i * 1.7, t); }
      s.glow(ap(h, [0, 10, 0]), 10, "rgba(255,120,30,.55)", 0.7); break;
    }
    case "wizard": {
      B(s, h, [-7, 8, -7, 7, 8.8, 7], "#2b1f6a", {}, 0.12);
      const ws = [9, 7.4, 5.8, 4.2, 2.8, 1.4];
      let m = chain(h, T(0, 8.8, 0));
      ws.forEach((w, i) => { B(s, m, [-w / 2, 0, -w / 2, w / 2, 2.4, w / 2], i === 0 ? "#f2c13c" : "#3a2a8a", {}, 0.12); m = chain(m, T(0.15 * i * 0.3, 2.3, -0.2 * i * 0.2), RX(-0.07 * (i > 2 ? 1 : 0))); });
      E(s, h, [-1, 14, 4.2, 1, 15, 4.6], "#fff3a0");
      for (let k = 0; k < 3; k++) s.glow(ap(h, [Math.sin(k * 2.4) * 2, 11 + k * 1.8, 3 + k * 0.3]), 1.4, "rgba(255,244,160,.9)", 0.5 + 0.5 * Math.sin(t * 5 + k * 2)); break;
    }
    case "phones": {
      const pl = 0.5 + 0.5 * Math.sin(t * 6);
      B(s, h, [-4.4, 8, -0.8, 4.4, 9, 0.8], "#20202c"); B(s, h, [-5.4, 4, -0.8, -4.4, 9, 0.8], "#20202c"); B(s, h, [4.4, 4, -0.8, 5.4, 9, 0.8], "#20202c");
      for (const sd of [-1, 1]) { B(s, h, [sd > 0 ? 4.4 : -6.6, 2, -2.4, sd > 0 ? 6.6 : -4.4, 6.2, 2.4], "#2d2d3f"); E(s, h, [sd > 0 ? 6.6 : -7, 2.6, -1.6, sd > 0 ? 7 : -6.6, 5.6, 1.6], "#3be9ff", 0.5 + 0.5 * pl); s.glow(ap(h, [sd * 7, 4, 0]), 4, "rgba(59,233,255,.6)", 0.4 + 0.5 * pl); } break;
    }
  }
}

// ======================= CHEST =======================
const HEART = bitmap(["..RR.RR..", ".RHRRRRR.", "RRRRRRRRR", "RRRRRRRRR", ".RRRRRRR.", "..RRRRR..", "...RRR...", "....R...."], { R: "#e0243d", H: "#ff8fa0" });
export function drawChest(r: Rig, id: string) {
  const { s, t } = r, m = r.torso, p = 0.5 + 0.5 * Math.sin(t * 4);
  switch (id) {
    case "reactor":
      B(s, m, [-2.2, 14.4, 2, 2.2, 19, 2.5], "#46505e"); E(s, m, [-1.5, 15.1, 2.5, 1.5, 18.3, 2.9], "#bff8ff", 0.7 + 0.3 * p); s.glow(ap(m, [0, 16.7, 2.9]), 6, "rgba(55,242,255,.8)", 0.5 + 0.4 * p); break;
    case "heart": { const k = 1 + 0.18 * Math.max(0, Math.sin(t * 7)); const w = 4.2 * k, hh = 3.8 * k; s.quad(ap(m, [-w, 18 + hh, 2.2]), ap(m, [w, 18 + hh, 2.2]), ap(m, [-w, 18 - hh, 2.2]), tex(HEART), { emissive: true }); s.glow(ap(m, [0, 18, 2.4]), 5, "rgba(255,40,70,.6)", 0.3 + 0.3 * p); break; }
    case "titan":
      B(s, m, [-4.5, 13, -2.5, 4.5, 24, 2.5], "#7d8696", {}, 0.14); B(s, m, [-4.6, 12.6, -2.6, 4.6, 14, 2.6], "#e6b422"); B(s, m, [-4.6, 21.6, -2.6, 4.6, 22.6, 2.6], "#e6b422"); B(s, m, [-0.6, 14, 2.5, 0.6, 22, 2.8], "#e6b422");
      for (const sd of [-1, 1]) B(s, m, [sd > 0 ? 4 : -7, 22, -2.8, sd > 0 ? 7 : -4, 24.6, 2.8], "#909aab", {}, 0.14); break;
    case "vest": {
      B(s, m, [-4.3, 12.6, -2.3, 4.3, 24, 2.3], "#121722", {}, 0.1);
      E(s, m, [-3, 13, 2.3, -2.4, 23.4, 2.6], "#3be9ff"); E(s, m, [2.4, 13, 2.3, 3, 23.4, 2.6], "#3be9ff");
      const y = 13 + ((t * 6) % 10); E(s, m, [-4.3, y, 2.3, 4.3, y + 0.8, 2.7], "#9ff7ff", 0.7); break;
    }
    case "scales": {
      B(s, m, [-4.5, 12.5, -2.5, 4.5, 24, 2.5], "#2e9b52", {}, 0.2);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const sh = 0.5 + 0.5 * Math.sin(t * 3 + i * 0.9 + j * 0.8); E(s, m, [-4 + i * 2 + (j % 2), 13.5 + j * 2, 2.5, -2.4 + i * 2 + (j % 2), 15 + j * 2, 2.7], `hsl(${135 + sh * 25},80%,${40 + sh * 18}%)`, 0.55); } break;
    }
  }
}

// ======================= HAND =======================
export function drawHand(r: Rig, id: string) {
  const { s, t } = r;
  const m = chain(r.rArm, T(0, -10.5, 0.4), RX(-r.rAng), RX(-0.2));
  switch (id) {
    case "blade":
      B(s, m, [-0.6, -2, -0.6, 0.6, 2, 0.6], "#2a2f3a"); B(s, m, [-1.8, 2, -0.6, 1.8, 2.8, 0.6], "#59606e");
      E(s, m, [-0.55, 2.8, -0.35, 0.55, 17, 0.35], "#aef6ff"); E(s, m, [-0.95, 2.8, -0.7, 0.95, 17, 0.7], "#37f2ff", 0.35);
      s.glow(ap(m, [0, 10, 0]), 9, "rgba(55,242,255,.55)", 0.5 + 0.2 * Math.sin(t * 9)); break;
    case "staff": {
      B(s, m, [-0.6, -4, -0.6, 0.6, 18, 0.6], "#6b4a2a"); B(s, m, [-1.4, 17, -1.4, 1.4, 18, 1.4], "#e6b422");
      const p = 0.5 + 0.5 * Math.sin(t * 3); E(s, m, [-1.5, 18.2, -1.5, 1.5, 21.2, 1.5], `hsl(${270 + p * 30},90%,${60 + p * 15}%)`); s.glow(ap(m, [0, 19.7, 0]), 7, "rgba(190,110,255,.7)", 0.4 + 0.4 * p); break;
    }
    case "lantern": {
      const sw = Math.sin(t * 2.4) * 0.25; const lm = chain(m, T(0, 5, 0), RZ(sw));
      B(s, m, [-0.25, -3, -0.25, 0.25, 5, 0.25], "#4a4a52"); B(s, lm, [-1.7, -0.6, -1.7, 1.7, 0, 1.7], "#3a3a44"); B(s, lm, [-1.5, 3.6, -1.5, 1.5, 4.2, 1.5], "#3a3a44");
      E(s, lm, [-1.3, 0, -1.3, 1.3, 3.6, 1.3], "#ffcf5a", 0.9); s.glow(ap(lm, [0, 1.8, 0]), 10, "rgba(255,190,80,.7)", 0.55 + 0.2 * Math.sin(t * 7)); break;
    }
    case "torch":
      B(s, m, [-0.7, -3, -0.7, 0.7, 8, 0.7], "#6b4a2a"); B(s, m, [-1.1, 7, -1.1, 1.1, 9, 1.1], "#2a2a30");
      s.flame(ap(m, [0, 9, 0]), 1.6, 6 + Math.sin(t * 12), 20, 1, t); s.glow(ap(m, [0, 11, 0]), 9, "rgba(255,140,40,.6)", 0.6); break;
    case "katana": {
      B(s, m, [-0.55, -3, -0.55, 0.55, 2.4, 0.55], "#a01626"); B(s, m, [-1.6, 2.4, -0.9, 1.6, 3.1, 0.9], "#e6b422");
      B(s, chain(m, RZ(0)), [-0.35, 3.1, -0.2, 0.35, 19, 0.2], "#e9eef6", {}, 0.05); E(s, m, [-0.1, 3.1, 0.2, 0.1, 19, 0.3], "#ffffff", 0.9); s.glow(ap(m, [0, 12, 0]), 7, "rgba(210,220,255,.35)", 0.35); break;
    }
  }
}

// ======================= BACK =======================
const FLAG = (() => { const c = mkCanvas(12, 8), x = c.getContext("2d")!; x.fillStyle = "#b3122b"; x.fillRect(0, 0, 12, 8); x.fillStyle = "#f2c13c"; x.fillRect(0, 0, 12, 1); x.fillRect(0, 7, 12, 1); x.fillRect(5, 2, 2, 4); x.fillRect(3, 3, 6, 2); return c; })();
export function drawPack(r: Rig, id: string) {
  const { s, t } = r, m = r.torso;
  switch (id) {
    case "backpack":
      B(s, m, [-3.4, 13.5, -6, 3.4, 22.5, -2], "#8a5a2c", {}, 0.18); B(s, m, [-3.6, 19, -6.3, 3.6, 22.8, -1.8], "#a56d34", {}, 0.14); B(s, m, [-1, 17.5, -6.5, 1, 19, -6], "#e6b422"); B(s, m, [-3.7, 14, -5.2, -3.3, 22, -2], "#5a3a1c"); B(s, m, [3.3, 14, -5.2, 3.7, 22, -2], "#5a3a1c");
      B(s, m, [-3, 11.4, -5.4, -1.8, 14.4, -2], "#d8c7a0"); break;
    case "jetpack":
      for (const sd of [-1, 1]) { B(s, m, [sd * 2.4 - 1.3, 13, -5.2, sd * 2.4 + 1.3, 22, -2.2], "#8f97a6", {}, 0.12); B(s, m, [sd * 2.4 - 1.4, 21, -5.3, sd * 2.4 + 1.4, 22.6, -2.1], "#c8281e"); B(s, m, [sd * 2.4 - 1, 11.8, -4.9, sd * 2.4 + 1, 13, -2.5], "#3a3f4a");
        const fl = 4 + Math.sin(t * 25 + sd) * 1.2; s.flame(ap(m, [sd * 2.4, 11.8, -3.7]), 0.9, fl, 28, sd, t); s.glow(ap(m, [sd * 2.4, 10, -3.7]), 4, "rgba(255,170,60,.55)", 0.5); }
      B(s, m, [-1.5, 17, -5.6, 1.5, 18.2, -2.2], "#c8281e"); break;
    case "quiver": {
      const q = chain(m, T(1.5, 14, -3.6), RZ(-0.32));
      B(s, q, [-1.6, 0, -1.6, 1.6, 9, 1.6], "#6b4a2a", {}, 0.16); B(s, q, [-1.7, 8, -1.7, 1.7, 9, 1.7], "#3a2a1a");
      for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.6, z = (i % 2 ? 0.5 : -0.5); B(s, q, [x - 0.15, 9, z - 0.15, x + 0.15, 12.5, z + 0.15], "#d8c7a0"); B(s, q, [x - 0.4, 12.5, z - 0.2, x + 0.4, 13.8, z + 0.2], i % 2 ? "#e0e0e8" : "#c8281e"); } break;
    }
    case "banner": {
      B(s, m, [-0.4, 8, -3.4, 0.4, 36, -2.6], "#6b4a2a"); B(s, m, [-0.7, 35.4, -3.7, 0.7, 36.8, -2.3], "#e6b422");
      for (let i = 0; i < 6; i++) { const z = -3 - i * 1.8; const w = Math.sin(t * 4 - i * 0.7) * (0.3 + i * 0.25); const sm = chain(m, T(0, 0, 0)); r.s.quad(ap(sm, [0.3 + w * 0, 34, z]), ap(sm, [0.3, 34, z - 1.9 + 0]), ap(sm, [0.3, 26, z + w * 0.5]), { img: FLAG, r: [i * 2, 0, 2, 8] }, {}); }
      break;
    }
  }
}

// ======================= PETS =======================
function faceTex(base: string, eye: string, extra?: (x: CanvasRenderingContext2D) => void): FaceFill {
  const c = mkCanvas(8, 8), x = c.getContext("2d")!; x.fillStyle = base; x.fillRect(0, 0, 8, 8);
  for (let k = 0; k < 14; k++) { x.fillStyle = tone(base, 0.88 + rnd(k) * 0.2); x.fillRect(Math.floor(rnd(k + 1) * 8), Math.floor(rnd(k + 5) * 8), 1, 1); }
  x.fillStyle = "#ffffff"; x.fillRect(1, 3, 2, 2); x.fillRect(5, 3, 2, 2); x.fillStyle = eye; x.fillRect(2, 3, 1, 2); x.fillRect(5, 3, 1, 2);
  extra?.(x); return { img: c, r: [0, 0, 8, 8] };
}
const faces: Record<string, FaceFill> = {};
const ff = (k: string, f: () => FaceFill) => (faces[k] ??= f());

export function drawPet(r: Rig, id: string, base: M) {
  const { s, t } = r;
  const bob = Math.sin(t * 3);
  const face = (k: string, bc: string, ec: string, ex?: (x: CanvasRenderingContext2D) => void) => ff(k, () => faceTex(bc, ec, ex));
  const head = (m: M, b: [number, number, number, number, number, number], col: string, f: FaceFill) => s.box(m, b[0], b[1], b[2], b[3], b[4], b[5], { all: solid(col, 0.12), front: f });
  switch (id) {
    case "cat": case "dog": {
      const cat = id === "cat", col = cat ? "#e8741c" : "#b9803f", dk = cat ? "#a84a10" : "#6b4220";
      const m = chain(base, T(0, 0, 0));
      for (const [x, z] of [[-1.2, 2.2], [1.2, 2.2], [-1.2, -2.2], [1.2, -2.2]] as const) B(s, m, [x - 0.6, 0, z - 0.6, x + 0.6, 2.4, z + 0.6], dk);
      B(s, m, [-1.7, 2.4, -3.2, 1.7, 5.6, 3.2], col, {}, 0.14);
      const hm = chain(m, T(0, 4.6, 3.1), RX(Math.sin(t * 2) * 0.05));
      head(hm, [-1.8, 0, -0.4, 1.8, 3.4, 3.2], col, face(id, col, cat ? "#1b8a3c" : "#3b2310", (x) => { x.fillStyle = "#3a1d12"; x.fillRect(3, 5, 2, 1); if (!cat) { x.fillStyle = "#ff7a9a"; x.fillRect(3, 6, 2, 1); } }));
      if (cat) { B(s, hm, [-1.7, 3.4, 0.6, -0.5, 4.6, 1.4], col); B(s, hm, [0.5, 3.4, 0.6, 1.7, 4.6, 1.4], col); }
      else { B(s, hm, [-2.4, 0.2, 0.4, -1.8, 3.2, 1.6], dk); B(s, hm, [1.8, 0.2, 0.4, 2.4, 3.2, 1.6], dk); }
      let tm = chain(m, T(0, 4.6, -3.2), RX(cat ? 0.6 : 0.9));
      for (let i = 0; i < 4; i++) { B(s, tm, [-0.45, 0, -0.45, 0.45, 1.4, 0.45], i === 3 && cat ? "#fff0cf" : dk); tm = chain(tm, T(0, 1.3, 0), RZ(Math.sin(t * (cat ? 3 : 10) - i * 0.6) * (cat ? 0.35 : 0.5))); }
      break;
    }
    case "slime": {
      const sq = 1 + Math.abs(Math.sin(t * 3)) * -0.2 + 0.1, jump = Math.abs(Math.sin(t * 3)) * 2;
      const m = chain(base, T(0, jump, 0), SC(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6));
      s.box(m, -3, 0, -3, 3, 6, 3, { all: { color: "rgba(96,230,96,1)" }, front: ff("slime", () => faceTex("#4fdc5a", "#0b2a10", (x) => { x.fillStyle = "#0b2a10"; x.fillRect(2, 6, 4, 1); })) }, { alpha: 0.82 });
      B(s, m, [-1, 1, -1, 1, 3, 1], "#2fa83c", { alpha: 0.9 }); break;
    }
    case "owl": {
      const m = chain(base, T(0, 3 + bob * 0.8, 0));
      B(s, m, [-2, 0, -1.6, 2, 5, 1.6], "#8a6a45", {}, 0.18); B(s, m, [-1.2, 0.6, 1.5, 1.2, 4, 1.8], "#d8c39a");
      head(chain(m, T(0, 5, 0)), [-2.6, 0, -1.8, 2.6, 4, 1.8], "#8a6a45", ff("owl", () => faceTex("#8a6a45", "#2a1a08", (x) => { x.fillStyle = "#f2c13c"; x.fillRect(1, 2, 2, 3); x.fillRect(5, 2, 2, 3); x.fillStyle = "#0a0a0a"; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = "#e6862a"; x.fillRect(3, 5, 2, 1); })));
      const fl = Math.sin(t * 9) * 0.7;
      B(s, chain(m, T(-2, 4.5, 0), RZ(0.3 + fl)), [-0.6, -4, -1.4, 0, 0, 1.4], "#6b4f30"); B(s, chain(m, T(2, 4.5, 0), RZ(-0.3 - fl)), [0, -4, -1.4, 0.6, 0, 1.4], "#6b4f30"); break;
    }
    case "dragon": {
      const m = chain(base, T(0, 1 + bob * 0.4, 0));
      B(s, m, [-1.8, 0, -3, 1.8, 3.6, 2.4], "#2fae4e", {}, 0.16); B(s, m, [-1.2, 0.2, 2.3, 1.2, 3, 2.6], "#d8f0a0");
      for (const [x, z] of [[-1, 1.6], [1, 1.6], [-1, -1.8], [1, -1.8]] as const) B(s, m, [x - 0.6, -1, z - 0.6, x + 0.6, 0.2, z + 0.6], "#1f8038");
      const hm = chain(m, T(0, 3, 2.2));
      head(hm, [-1.5, 0, -0.5, 1.5, 3, 2.6], "#2fae4e", ff("dragon", () => faceTex("#2fae4e", "#7a1a10", (x) => { x.fillStyle = "#ffd23f"; x.fillRect(1, 3, 2, 2); x.fillRect(5, 3, 2, 2); x.fillStyle = "#0a0a0a"; x.fillRect(2, 3, 1, 2); x.fillRect(5, 3, 1, 2); x.fillStyle = "#1f8038"; x.fillRect(2, 6, 1, 1); x.fillRect(5, 6, 1, 1); })));
      B(s, hm, [-1.2, 3, 0, -0.6, 4.4, 0.6], "#f2e6b0"); B(s, hm, [0.6, 3, 0, 1.2, 4.4, 0.6], "#f2e6b0");
      let tm = chain(m, T(0, 1.8, -3), RX(0.3)); for (let i = 0; i < 4; i++) { const w = 1.4 - i * 0.28; B(s, tm, [-w / 2, -w / 2, -1.6, w / 2, w / 2, 0], "#2fae4e"); tm = chain(tm, T(0, 0, -1.5), RY(Math.sin(t * 3 - i) * 0.3)); }
      const wf = Math.sin(t * 8) * 0.8;
      for (const sd of [-1, 1]) { const wm = chain(m, T(sd * 1.6, 3.3, -0.4), RZ(-sd * (0.5 + wf))); B(s, wm, [0, 0, -1.8, sd * 4, 0.3, 1.2], "#1f8038"); }
      if (t % 3 < 0.7) { s.flame(ap(hm, [0, 1.5, 3.3]), 0.9, 2.4, 18, 3, t); s.glow(ap(hm, [0, 1.5, 3.8]), 3, "rgba(255,140,40,.6)", 0.6); } break;
    }
    case "ghost": {
      const m = chain(base, T(Math.sin(t * 1.5) * 0.5, 3 + bob * 0.9, 0));
      s.box(m, -2.4, 1.4, -2, 2.4, 6.4, 2, { all: { color: "rgba(236,242,255,1)" }, front: ff("ghost", () => faceTex("#eef3ff", "#10142a", (x) => { x.fillStyle = "#10142a"; x.fillRect(3, 5, 2, 2); })) }, { alpha: 0.85 });
      for (let i = 0; i < 4; i++) { const h = 1.4 + Math.sin(t * 5 + i * 1.6) * 0.5; s.box(m, -2.4 + i * 1.2, 1.4 - h, -2, -1.2 + i * 1.2, 1.4, 2, { all: { color: "rgb(236,242,255)" } }, { alpha: 0.8 }); } break;
    }
    case "robot": {
      const m = chain(base, T(0, 3.6 + bob * 0.5, 0));
      B(s, m, [-2, 0, -1.6, 2, 3.6, 1.6], "#9aa3b8", {}, 0.12); E(s, m, [-0.8, 1.2, 1.6, 0.8, 2.4, 1.8], "#37f2ff");
      B(s, m, [-1.6, 3.8, -1.3, 1.6, 6.2, 1.3], "#c3cadb"); E(s, m, [-1.2, 4.6, 1.3, 1.2, 5.4, 1.5], "#5df2ff"); B(s, m, [-0.15, 6.2, -0.15, 0.15, 7.6, 0.15], "#9aa3b8");
      E(s, m, [-0.5, 7.6, -0.5, 0.5, 8.4, 0.5], "#ff4b6b", 0.4 + 0.6 * Math.abs(Math.sin(t * 6)));
      s.flame(ap(m, [0, 0, 0]), 0.8, 2 + Math.sin(t * 20) * 0.5, 190, 5, t); break;
    }
  }
}
