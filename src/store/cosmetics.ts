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
  rainbow: { base: "#222", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, `hsl(${(i * 20 + j * 14 + t * 120) % 360},90%,55%)`); } },
  matrix: { base: "#020a04", fn: (x, t) => { for (let i = 0; i < 10; i++) { const hd = (t * (5 + (i % 3) * 2) + rnd(i) * 16) % 16; for (let j = 0; j < 16; j++) { const d = (hd - j + 16) % 16; if (d < 6) px(x, i, j, d === 0 ? "#d8ffd8" : `rgba(40,255,90,${1 - d / 6})`); else if (rnd(i * 9 + j) > 0.85) px(x, i, j, "#073a14"); } } } },
  lightning: { base: "#10163a", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, (i + j * 2) % 5 === 0 ? "#1a2460" : "#10163a"); if (Math.sin(t * 7) > 0.55) { let i = 4; for (let j = 0; j < 16; j++) { px(x, i, j, "#fffbd0"); i = Math.max(0, Math.min(9, i + (rnd(j + Math.floor(t * 7)) > 0.5 ? 1 : -1))); px(x, i, j, "#8ec8ff"); } } } },
  sunset: { base: "#ff7a3a", fn: (x) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, `hsl(${22 + j * 17},90%,${58 - j * 1.8}%)`); for (let j = 3; j < 8; j++) for (let i = 3; i < 7; i++) if ((i - 4.5) ** 2 + (j - 5.5) ** 2 < 5) px(x, i, j, "#ffe27a"); } },
  bloodmoon: { base: "#2a0508", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, (i * 3 + j) % 6 === 0 ? "#3d070c" : "#2a0508"); for (let j = 2; j < 9; j++) for (let i = 2; i < 8; i++) if ((i - 4.5) ** 2 + (j - 5) ** 2 < 6) px(x, i, j, (i + j) % 3 ? "#e9d8c8" : "#cdb8a8"); px(x, 1, 13, `rgba(255,60,60,${0.5 + 0.5 * Math.sin(t * 3)})`); } },
  holo: { base: "#06202a", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, j % 2 ? "#0a3a4a" : "#0c4a5c"); const y = Math.floor((t * 7) % 18) - 1; for (let i = 0; i < 10; i++) { px(x, i, y, "#bfffff"); px(x, i, y + 1, "#37f2ff"); } } },
  ice: { base: "#a8d8f0", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, (i + j) % 4 === 0 ? "#cfeeff" : "#9fd0ea"); for (let k = 0; k < 8; k++) if (Math.sin(t * 4 + k * 2) > 0) px(x, Math.floor(rnd(k + 3) * 10), Math.floor(rnd(k + 20) * 16), "#ffffff"); } },
  gold: { base: "#b88a14", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) { const w = Math.sin(i * 0.6 + j * 0.5 - t * 3); px(x, i, j, `hsl(44,${85 + w * 10}%,${42 + w * 14}%)`); } } },
  checker: { base: "#fff", fn: (x, t) => { const o = Math.floor(t * 6); for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, ((i >> 1) + ((j + o) >> 1)) % 2 ? "#f2f2f2" : "#15151c"); } },
  neonwave: { base: "#0b0620", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, "#0b0620"); for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) { const j = Math.round(5 + k * 4 + Math.sin(i * 0.7 + t * 3 + k) * 1.6); px(x, i, Math.max(0, Math.min(15, j)), k % 2 ? "#3be9ff" : "#ff2bd6"); } } },
  blanc: { base: "#5b2fd0", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) px(x, i, j, (i + j) % 6 === 0 ? "#6a3fe0" : "#5b2fd0"); const B = ["XXX.", "X..X", "XXX.", "X..X", "XXX."]; B.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === "X") px(x, 3 + i, 4 + j, "#ffffff"); })); for (let i = 0; i < 10; i++) { px(x, i, 0, "#ffffff"); px(x, i, 15, "#ffffff"); } px(x, 1, 2 + Math.floor((t * 4) % 12), "#d8c8ff"); } },
  dragonscale: { base: "#14502a", fn: (x, t) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 10; i++) { const o = j % 2 ? 1 : 0, e = (i + o) % 2 === 0; const sh = 0.5 + 0.5 * Math.sin(t * 2 + i * 0.5 + j * 0.4); px(x, i, j, e ? `hsl(${140 + sh * 20},65%,${26 + sh * 14}%)` : `hsl(145,60%,${14 + sh * 6}%)`); } } },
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
  bat: { fill: () => "#1a0f28", edge: "#8a4aff", glow: "#8a4aff", n: 5, len: 19 },
  butterfly: { fill: (k) => `hsl(${300 + k * 22},85%,72%)`, edge: "#ffffff", n: 6, len: 15 },
  w_gold: { fill: (k) => (k % 2 ? "#f2c13c" : "#ffd84a"), edge: "#fff3a0", glow: "#ffd84a", n: 8, len: 18 },
  w_shadow: { fill: () => "rgba(30,12,52,.85)", edge: "#a259ff", glow: "#a259ff", n: 7, len: 18 },
  cosmic: { fill: (k) => `hsl(${255 + k * 12},80%,${26 + k * 2}%)`, edge: "#ffffff", glow: "#8a5aff", n: 8, len: 19 },
  plasma: { fill: (k) => `hsl(${300 + k * 10},100%,${55 + k}%)`, edge: "#ffffff", glow: "#ff2bd6", n: 7, len: 17 },
  emerald: { fill: (k) => `hsl(${140 + k * 4},70%,${34 + k * 3}%)`, edge: "#c8ffd8", glow: "#2fdc6a", n: 7, len: 17 },
  spirit: { fill: () => "rgba(220,235,255,.45)", edge: "#ffffff", glow: "#ffffff", n: 7, len: 18 },
  prism: { fill: (k) => `hsl(${k * 48},90%,60%)`, edge: "#ffffff", glow: "#ffffff", n: 8, len: 18 },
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
    case "cap": B(s, h, [-4.4, 8, -4.4, 4.4, 10, 4.4], "#d63a3a"); B(s, h, [-3.5, 8, -7.4, 3.5, 8.7, -4.4], "#a82828"); B(s, h, [-0.4, 10, -0.4, 0.4, 10.6, 0.4], "#f2f2f2"); break;
    case "tophat": B(s, h, [-6, 8, -6, 6, 8.8, 6], "#15151c"); B(s, h, [-4, 8.8, -4, 4, 15, 4], "#1b1b24"); B(s, h, [-4.1, 9.2, -4.1, 4.1, 10.6, 4.1], "#c8281e"); break;
    case "h_pirate": B(s, h, [-6.6, 8, -3.2, 6.6, 9.2, 3.2], "#15151c"); B(s, h, [-4.4, 9.2, -4.4, 4.4, 12, 4.4], "#1b1b24"); B(s, h, [-6.6, 8, -3.4, 6.6, 8.3, 3.4], "#d8b04a"); E(s, h, [-1, 10, 4.5, 1, 11.4, 4.7], "#f2f2f2"); B(s, h, [0.8, 4, 4, 3.8, 6.2, 4.4], "#0c0c10"); B(s, h, [-4.4, 6, 4.1, 4.4, 6.5, 4.3], "#0c0c10"); break;
    case "viking": B(s, h, [-4.5, 8, -4.5, 4.5, 11, 4.5], "#8c929e", {}, 0.14); B(s, h, [-4.6, 8, -4.6, 4.6, 9, 4.6], "#e6b422"); for (const sd of [-1, 1]) { let m = chain(h, T(sd * 4.5, 8.5, 0), RZ(-sd * 0.5)); [1.6, 1.4, 1.1, 0.8].forEach((w) => { B(s, m, [-w / 2, 0, -w / 2, w / 2, 1.8, w / 2], "#f2eedd"); m = chain(m, T(0, 1.7, 0), RZ(sd * 0.28)); }); } break;
    case "bunny": for (const sd of [-1, 1]) { const m = chain(h, T(sd * 2, 8, 0), RZ(-sd * 0.12 + Math.sin(t * 3 + sd) * 0.06), RX(Math.sin(t * 2.4 + sd) * 0.08)); B(s, m, [-0.9, 0, -0.5, 0.9, 7, 0.5], "#f4f4f8"); B(s, m, [-0.4, 0.4, 0.5, 0.4, 6.2, 0.62], "#f6a3c0"); B(s, m, [-0.9, 7, -0.5, 0.9, 8, 0.5], "#f4f4f8"); } break;
    case "catears": for (const sd of [-1, 1]) { const m = chain(h, T(sd * 2.6, 8, 0), RZ(-sd * 0.22)); B(s, m, [-1.4, 0, -0.5, 1.4, 1.8, 0.5], "#2a2a34"); B(s, m, [-0.9, 1.8, -0.5, 0.9, 3, 0.5], "#2a2a34"); B(s, m, [-0.7, 0.3, 0.5, 0.7, 1.6, 0.6], "#f6a3c0"); } break;
    case "santa": B(s, h, [-4.5, 8, -4.5, 4.5, 10, 4.5], "#c8281e"); B(s, h, [-4.7, 8, -4.7, 4.7, 9.2, 4.7], "#f4f4f8"); { let m = chain(h, T(0, 10, 0)); [7, 5.6, 4.2, 2.8].forEach((w, i) => { B(s, m, [-w / 2, 0, -w / 2, w / 2, 1.6, w / 2], "#c8281e"); m = chain(m, T(0, 1.5, -0.3 * (i + 1)), RX(-0.12)); }); B(s, m, [-1, 0, -1, 1, 2, 1], "#f4f4f8"); s.glow(ap(m, [0, 1, 0]), 3, "rgba(255,255,255,.6)", 0.4 + 0.3 * Math.sin(t * 3)); } break;
    case "partyhat": { let m = chain(h, T(0, 8, 0)); [6, 4.8, 3.6, 2.4, 1.2].forEach((w, i) => { B(s, m, [-w / 2, 0, -w / 2, w / 2, 1.8, w / 2], `hsl(${i * 70},85%,${i % 2 ? 60 : 52}%)`); m = chain(m, T(0, 1.8, 0)); }); E(s, m, [-0.7, 0, -0.7, 0.7, 1.4, 0.7], `hsl(${(t * 200) % 360},90%,60%)`); } break;
    case "pumpkin": B(s, h, [-4.9, -0.5, -4.9, 4.9, 8.7, 4.9], "#e8761a", {}, 0.14); B(s, h, [-0.8, 8.7, -0.8, 0.8, 10.4, 0.8], "#3a7a2a"); { const f = 0.75 + 0.25 * Math.sin(t * 9); E(s, h, [-3.2, 4.6, 4.9, -1.2, 6.6, 5.1], "#ffcf3a", f); E(s, h, [1.2, 4.6, 4.9, 3.2, 6.6, 5.1], "#ffcf3a", f); E(s, h, [-2.4, 1.4, 4.9, 2.4, 2.8, 5.1], "#ffcf3a", f); s.glow(ap(h, [0, 4, 5]), 7, "rgba(255,160,40,.6)", 0.5 * f); } break;
    case "knighthelm": B(s, h, [-4.7, -0.3, -4.7, 4.7, 9, 4.7], "#9aa3b2", {}, 0.12); B(s, h, [-4.8, 4, 4.5, 4.8, 5.4, 4.9], "#101018"); B(s, h, [-0.4, 0, 4.7, 0.4, 4, 4.9], "#101018"); B(s, h, [-0.7, 9, -4, 0.7, 12.4, 4], "#c8281e"); break;
    case "h_cowboy": B(s, h, [-6.6, 8, -6.6, 6.6, 8.8, 6.6], "#7a4a24", {}, 0.14); B(s, h, [-4, 8.8, -4, 4, 12, 4], "#8a5a30"); B(s, h, [-4.1, 9, -4.1, 4.1, 10, 4.1], "#d8b04a"); B(s, h, [-1.5, 11.8, -4, 1.5, 12.6, 4], "#8a5a30"); break;
    case "antlers": for (const sd of [-1, 1]) { let m = chain(h, T(sd * 3, 8, 0), RZ(-sd * 0.3)); for (let i = 0; i < 4; i++) { B(s, m, [-0.5, 0, -0.5, 0.5, 2.2, 0.5], "#a87a4a"); if (i % 2) B(s, chain(m, T(0, 1, 0), RZ(-sd * 0.9)), [-0.4, 0, -0.4, 0.4, 2.4, 0.4], "#a87a4a"); m = chain(m, T(0, 2.1, 0), RZ(sd * 0.1)); } } break;
    case "straw": B(s, h, [-7, 8, -7, 7, 8.6, 7], "#e6c46a", {}, 0.18); B(s, h, [-3.8, 8.6, -3.8, 3.8, 11.4, 3.8], "#edd078", {}, 0.18); B(s, h, [-3.9, 8.8, -3.9, 3.9, 9.8, 3.9], "#c8281e"); break;
    case "mushroom": B(s, h, [-6.4, 8, -6.4, 6.4, 10, 6.4], "#d62a2a"); B(s, h, [-4.4, 10, -4.4, 4.4, 12, 4.4], "#d62a2a"); B(s, h, [-2.4, 12, -2.4, 2.4, 12.8, 2.4], "#d62a2a"); for (const [x, z, y] of [[-3, 2, 10], [3, -2, 10], [0, 0, 12.8], [-5.5, -3, 8.6], [5.2, 2.5, 8.6]] as const) B(s, h, [x - 0.9, y, z - 0.9, x + 0.9, y + 0.6, z + 0.9], "#fff6e6"); break;
    case "icecrown": for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, hh = 3 + (i % 3) * 1.6; E(s, chain(h, T(Math.cos(a) * 3.6, 8, Math.sin(a) * 3.6), RZ(Math.cos(a) * 0.15), RX(-Math.sin(a) * 0.15)), [-0.7, 0, -0.7, 0.7, hh, 0.7], "#aee8ff", 0.85); } B(s, h, [-4.3, 8, -4.3, 4.3, 9, 4.3], "#7fc8ee", { alpha: 0.9 }); s.glow(ap(h, [0, 11, 0]), 9, "rgba(150,230,255,.6)", 0.5 + 0.2 * Math.sin(t * 3)); break;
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
    case "x_knight": B(s, m, [-4.6, 12.6, -2.6, 4.6, 24, 2.6], "#9aa3b2", {}, 0.12); B(s, m, [-0.7, 14, 2.6, 0.7, 23, 2.9], "#c8281e"); B(s, m, [-3.2, 19, 2.6, 3.2, 20.4, 2.9], "#c8281e"); for (const sd of [-1, 1]) B(s, m, [sd > 0 ? 4 : -7, 22, -2.8, sd > 0 ? 7 : -4, 24.8, 2.8], "#aab2c0", {}, 0.12); break;
    case "bandolier": { const q = chain(m, T(0, 18.5, 0), RZ(0.75)); B(s, q, [-0.9, -8, -2.5, 0.9, 8, 2.5], "#5a3a1c", {}, 0.14); for (let i = -3; i <= 3; i++) B(s, q, [-0.5, i * 2 - 0.5, 2.5, 0.5, i * 2 + 0.7, 2.9], "#f2c13c"); B(s, m, [-4.3, 12, -2.3, 4.3, 13.4, 2.3], "#5a3a1c"); break; }
    case "scarf": { B(s, m, [-4.5, 22.2, -2.5, 4.5, 24.2, 2.5], "#c8281e"); B(s, m, [-4.5, 21.4, -2.5, -2, 22.2, 2.5], "#a01c18"); const w = Math.sin(t * 3) * 0.2; const a = chain(m, T(3, 23, -2.6), RX(0.25 + w)); B(s, a, [-1, -10, -0.5, 1, 0, 0.5], "#c8281e"); B(s, chain(m, T(-2.5, 22.3, 2.6), RX(0.05 + w * 0.4)), [-1, -6, -0.5, 1, 0, 0.5], "#a01c18"); break; }
    case "holoring": for (const [tilt, ph, col] of [[0.5, 0, "#37f2ff"], [-0.5, 2, "#ff2bd6"]] as const) { const pts: V3[] = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2 + t * 2 + ph; pts.push(ap(chain(m, T(0, 18, 0), RX(tilt), RY(t)), [Math.cos(a) * 7, 0, Math.sin(a) * 7])); } s.poly(pts, { stroke: col, width: 1.3, glow: col, alpha: 0.9 }); } break;
    case "x_crystal": { const cm = chain(m, T(0, 18 + Math.sin(t * 2.4) * 0.8, 5), RY(t * 2)); E(s, cm, [-1.1, -0.2, -1.1, 1.1, 1.6, 1.1], "#8ef0ff", 0.95); E(s, cm, [-0.6, 1.6, -0.6, 0.6, 2.8, 0.6], "#c8ffff", 0.95); E(s, cm, [-0.6, -1.4, -0.6, 0.6, -0.2, 0.6], "#37c8ff", 0.95); s.glow(ap(cm, [0, 1, 0]), 6, "rgba(90,230,255,.8)", 0.6); break; }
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
    case "sword": B(s, m, [-0.55, -2.4, -0.55, 0.55, 2, 0.55], "#6b4a2a"); B(s, m, [-2, 2, -0.7, 2, 3, 0.7], "#8a6a2a"); B(s, m, [-0.8, 3, -0.3, 0.8, 16, 0.3], "#cfd6e4", {}, 0.06); E(s, m, [-0.1, 3, 0.3, 0.1, 15, 0.4], "#ffffff", 0.7); break;
    case "axe": B(s, m, [-0.6, -3, -0.6, 0.6, 14, 0.6], "#6b4a2a"); B(s, m, [0.4, 10, -0.5, 4.2, 15.5, 0.5], "#aab2c0", {}, 0.1); B(s, m, [-1.4, 11, -0.5, -0.4, 14, 0.5], "#8a929e"); break;
    case "wand": B(s, m, [-0.35, -3, -0.35, 0.35, 10, 0.35], "#2a2030"); E(s, m, [-1.1, 10, -0.5, 1.1, 12.2, 0.5], "#ffe27a"); E(s, m, [-0.5, 10.6, -0.5, 0.5, 11.6, 0.5], "#fff7c0"); s.glow(ap(m, [0, 11, 0]), 6, "rgba(255,226,122,.7)", 0.6); for (let k = 0; k < 4; k++) { const a = t * 3 + k * 1.57; s.glow(ap(m, [Math.cos(a) * 2.4, 11 + Math.sin(a * 1.3), Math.sin(a) * 2.4]), 1, "rgba(255,240,170,1)", 0.9); } break;
    case "trident": B(s, m, [-0.5, -4, -0.5, 0.5, 15, 0.5], "#1f8f8f"); B(s, m, [-2.6, 15, -0.5, 2.6, 16, 0.5], "#e6b422"); for (const x of [-2.1, 0, 2.1]) E(s, m, [x - 0.35, 16, -0.35, x + 0.35, 20, 0.35], "#5df2ff"); s.glow(ap(m, [0, 17, 0]), 8, "rgba(60,230,230,.55)", 0.5 + 0.2 * Math.sin(t * 5)); break;
    case "balloon": { const sw = Math.sin(t * 2) * 0.12; const bm = chain(m, T(0, 2, 0), RZ(sw)); B(s, bm, [-0.12, 0, -0.12, 0.12, 12, 0.12], "#e8e8f0"); B(s, bm, [-2.6, 12, -2.6, 2.6, 17.4, 2.6], "#e62a3a", {}, 0.06); B(s, bm, [-0.6, 11.4, -0.6, 0.6, 12, 0.6], "#e62a3a"); E(s, bm, [-1.6, 15, 2.6, -0.6, 16.4, 2.7], "#ffd0d0", 0.7); break; }
    case "pickaxe": B(s, m, [-0.6, -3, -0.6, 0.6, 14, 0.6], "#6b4a2a"); B(s, m, [-4.6, 13.4, -0.6, 4.6, 14.8, 0.6], "#aab2c0", {}, 0.1); B(s, m, [-5.4, 12.6, -0.5, -4.4, 13.8, 0.5], "#8a929e"); B(s, m, [4.4, 12.6, -0.5, 5.4, 13.8, 0.5], "#8a929e"); break;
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
    case "surfboard": { const q = chain(m, T(1, 0, -3.4), RZ(0.08)); B(s, q, [-1.8, 7, -0.5, 1.8, 30, 0.5], "#2fd3e6", {}, 0.1); B(s, q, [-0.4, 7, 0.5, 0.4, 30, 0.7], "#ffffff"); B(s, q, [-1.8, 12, 0.5, 1.8, 13, 0.7], "#ff4a8a"); break; }
    case "guitar": { const q = chain(m, T(0, 15, -3.2), RZ(-0.5)); B(s, q, [-3, -3.4, -0.7, 3, 3, 0.7], "#a8541c", {}, 0.14); B(s, q, [-1, 3, -0.45, 1, 4.4, 0.45], "#e6d8b0"); B(s, q, [-0.6, 4, -0.4, 0.6, 14, 0.4], "#3a2412"); B(s, q, [-1, 14, -0.5, 1, 17, 0.5], "#2a1a0c"); E(s, q, [-0.3, -1.4, 0.7, 0.3, 1.4, 0.8], "#101018", 0.9); B(s, m, [-4.2, 12, -2.3, 4.2, 13, 2.3], "#2a1a0c"); break; }
    case "shell": B(s, m, [-4.8, 12.5, -6.4, 4.8, 22.5, -2], "#2f8a46", {}, 0.2); B(s, m, [-3.4, 14, -7, 3.4, 21, -6.2], "#3fa85a", {}, 0.2); for (const [x, y] of [[-2, 16], [2, 16], [0, 19], [0, 14]] as const) B(s, m, [x - 1, y, -7.3, x + 1, y + 1.6, -6.9], "#8a6a2a"); B(s, m, [-4.2, 12.4, -2.4, 4.2, 14, 2.4], "#8a6a2a"); break;
    case "scythe": { B(s, m, [-0.4, 3, -3.4, 0.4, 34, -2.6], "#2a1f33"); const sw = chain(m, T(0, 34, -3), RZ(0.0)); B(s, sw, [0, 0, -0.5, 7, 1.2, 0.5], "#b8c0d8"); B(s, sw, [5, -2, -0.5, 7, 0, 0.5], "#b8c0d8"); B(s, sw, [6.4, -3.6, -0.4, 7.6, -1.6, 0.4], "#b8c0d8"); E(s, sw, [0.5, 0.2, 0.5, 6.5, 0.6, 0.6], "#cfa0ff", 0.8); s.glow(ap(sw, [4, 0, 0]), 9, "rgba(170,100,255,.6)", 0.5 + 0.2 * Math.sin(t * 4)); break; }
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
    case "fox": return quadPet(r, base, { col: "#e8741c", dk: "#7a3a10", eye: "#ffd23f", ear: "point", tail: "bush", belly: "#fff4e0", tip: "#fff4e0" });
    case "panda": return quadPet(r, base, { col: "#f4f4f4", dk: "#17171c", eye: "#101010", ear: "round", tail: "short", belly: "#f4f4f4", patch: true });
    case "p_bunny": return quadPet(r, base, { col: "#f6f6fa", dk: "#dcdce6", eye: "#e0245a", ear: "long", tail: "short", belly: "#ffffff", tip: "#ffffff" });
    case "wolf": return quadPet(r, base, { col: "#8a93a2", dk: "#4a5260", eye: "#ffd23f", ear: "point", tail: "bush", belly: "#cfd6e0" });
    case "bee": {
      const m = chain(base, T(0, 4 + bob * 1.2, 0));
      B(s, m, [-1.8, 0, -2.6, 1.8, 3.4, 2.6], "#f2c13c"); for (const z of [-1.4, 0.4]) B(s, m, [-1.9, 0, z, 1.9, 3.5, z + 0.8], "#15151c");
      head(chain(m, T(0, 0.4, 2.5)), [-1.4, 0, 0, 1.4, 2.8, 1.8], "#f2c13c", ff("bee", () => faceTex("#f2c13c", "#101010")));
      const fl = Math.sin(t * 40) * 0.6; for (const sd of [-1, 1]) s.box(chain(m, T(sd * 1.6, 3.4, 0), RZ(-sd * (0.7 + fl))), 0, 0, -1.4, sd * 3, 0.2, 1.4, { all: { color: "rgba(220,240,255,1)" } }, { alpha: 0.6 });
      B(s, m, [-0.3, -1.2, -3.4, 0.3, 0.6, -2.6], "#15151c"); break;
    }
    case "p_bat": {
      const m = chain(base, T(0, 5 + bob * 1.4, 0));
      B(s, m, [-1.2, 0, -1, 1.2, 2.4, 1], "#2a1f33"); head(chain(m, T(0, 2.4, 0)), [-1.3, 0, -1, 1.3, 2.2, 1], "#2a1f33", ff("bat", () => faceTex("#2a1f33", "#ff4a6a")));
      B(s, chain(m, T(-1, 3.8, 0)), [-0.5, 0, -0.3, 0, 1.2, 0.3], "#2a1f33"); B(s, chain(m, T(1, 3.8, 0)), [0, 0, -0.3, 0.5, 1.2, 0.3], "#2a1f33");
      const fl = Math.sin(t * 14) * 0.8; for (const sd of [-1, 1]) { const wm = chain(m, T(sd * 1, 2, 0), RZ(-sd * (0.3 + fl))); B(s, wm, [0, 0, -1.4, sd * 4.4, 0.25, 1.4], "#3a2a52"); } break;
    }
    case "penguin": {
      const m = chain(base, T(Math.sin(t * 4) * 0.2, Math.abs(Math.sin(t * 4)) * 0.4, 0));
      B(s, m, [-2, 0, -1.6, 2, 5, 1.6], "#1a1f2e"); B(s, m, [-1.4, 0.4, 1.6, 1.4, 4.4, 1.8], "#f4f4f8");
      head(chain(m, T(0, 5, 0)), [-2, 0, -1.7, 2, 3.4, 1.7], "#1a1f2e", ff("peng", () => faceTex("#1a1f2e", "#101010", (x) => { x.fillStyle = "#ffffff"; x.fillRect(1, 3, 2, 2); x.fillRect(5, 3, 2, 2); x.fillStyle = "#101010"; x.fillRect(2, 3, 1, 1); x.fillRect(5, 3, 1, 1); x.fillStyle = "#f2a31c"; x.fillRect(3, 5, 2, 1); })));
      B(s, m, [-1.4, -0.4, 0.4, -0.2, 0.4, 2.4], "#f2a31c"); B(s, m, [0.2, -0.4, 0.4, 1.4, 0.4, 2.4], "#f2a31c");
      for (const sd of [-1, 1]) B(s, chain(m, T(sd * 2, 4.6, 0), RZ(sd * (0.25 + Math.sin(t * 4) * 0.12))), [-0.3, -3, -0.9, 0.3, 0, 0.9], "#1a1f2e"); break;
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

interface QP { col: string; dk: string; eye: string; ear: "point" | "round" | "long"; tail: "bush" | "short"; belly: string; tip?: string; patch?: boolean }
function quadPet(r: Rig, base: M, o: QP) {
  const { s, t } = r;
  const m = base;
  for (const [x, z] of [[-1.2, 2.2], [1.2, 2.2], [-1.2, -2.2], [1.2, -2.2]] as const) B(s, m, [x - 0.6, 0, z - 0.6, x + 0.6, 2.4, z + 0.6], o.patch ? "#17171c" : o.dk);
  B(s, m, [-1.8, 2.4, -3.2, 1.8, 5.8, 3.2], o.col, {}, 0.14); B(s, m, [-1.2, 2.3, -2, 1.2, 2.5, 2.4], o.belly);
  const hm = chain(m, T(0, 4.6, 3.1), RX(Math.sin(t * 2) * 0.05));
  const fx = faceTex(o.col, o.eye, (x) => { x.fillStyle = "#1a0e0a"; x.fillRect(3, 5, 2, 1); if (o.patch) { x.fillStyle = "#17171c"; x.fillRect(0, 2, 3, 3); x.fillRect(5, 2, 3, 3); x.fillStyle = "#fff"; x.fillRect(1, 3, 1, 1); x.fillRect(6, 3, 1, 1); x.fillStyle = "#101010"; x.fillRect(1, 4, 1, 1); x.fillRect(6, 4, 1, 1); } });
  s.box(hm, -1.9, 0, -0.4, 1.9, 3.4, 3.2, { all: solid(o.col, 0.12), front: { img: fx.img, r: fx.r } });
  if (o.ear === "point") for (const sd of [-1, 1]) B(s, hm, [sd * 1.4 - 0.6, 3.4, 0.4, sd * 1.4 + 0.6, 5, 1.4], o.dk);
  if (o.ear === "round") for (const sd of [-1, 1]) B(s, hm, [sd * 1.5 - 0.7, 3.2, 0.4, sd * 1.5 + 0.7, 4.4, 1.6], "#17171c");
  if (o.ear === "long") for (const sd of [-1, 1]) { const em = chain(hm, T(sd * 1, 3.4, 1), RZ(-sd * 0.12 + Math.sin(t * 3 + sd) * 0.05)); B(s, em, [-0.5, 0, -0.3, 0.5, 5, 0.3], o.col); B(s, em, [-0.2, 0.4, 0.3, 0.2, 4.4, 0.4], "#f6a3c0"); }
  const len = o.tail === "bush" ? 3 : 1;
  let tm = chain(m, T(0, 4.6, -3.2), RX(0.7));
  for (let i = 0; i < len; i++) { const w = o.tail === "bush" ? 1.4 + i * 0.3 : 1.6; B(s, tm, [-w / 2, 0, -w / 2, w / 2, 1.5, w / 2], i === len - 1 && o.tip ? o.tip : o.col); tm = chain(tm, T(0, 1.4, 0), RZ(Math.sin(t * 3 - i * 0.7) * 0.3)); }
}
