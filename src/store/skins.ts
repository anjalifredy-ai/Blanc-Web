import { mkCanvas, rnd, tone, parse } from "./r3d.js";

export interface Spec {
  skin: string; hair: string; hairStyle: "short" | "long" | "spiky" | "hood" | "helm" | "bald";
  shirt: string; trim: string; pants: string; shoes: string; eye: string; accent: string;
  deco: "tee" | "stripes" | "plate" | "cracks" | "kimono" | "robe" | "jacket" | "wet";
  sleeve: number; fx?: "scan" | "pulse"; band?: string; glowEyes?: boolean;
}

export const SPECS: Record<string, Spec> = {
  classic: { skin: "#e0ac82", hair: "#4a2f1b", hairStyle: "short", shirt: "#2fa6bb", trim: "#1d7c8c", pants: "#39408f", shoes: "#55575e", eye: "#2a6fd6", accent: "#2fa6bb", deco: "tee", sleeve: 4 },
  ronin: { skin: "#d9a67e", hair: "#14141c", hairStyle: "long", shirt: "#1b1e2e", trim: "#37f2ff", pants: "#14161f", shoes: "#0d0e14", eye: "#37f2ff", accent: "#37f2ff", deco: "kimono", sleeve: 12, fx: "scan", band: "#37f2ff", glowEyes: true },
  shadow: { skin: "#2a1b46", hair: "#1c1233", hairStyle: "hood", shirt: "#24173f", trim: "#a259ff", pants: "#1a1030", shoes: "#0f0a1c", eye: "#c9a0ff", accent: "#a259ff", deco: "jacket", sleeve: 12, fx: "pulse", glowEyes: true },
  solar: { skin: "#e0ac82", hair: "#e6b422", hairStyle: "helm", shirt: "#e6b422", trim: "#ff8a1a", pants: "#9a6516", shoes: "#d79b1c", eye: "#ffefb0", accent: "#ffd84a", deco: "plate", sleeve: 12, fx: "scan" },
  frost: { skin: "#e8c9b0", hair: "#eaf6ff", hairStyle: "long", shirt: "#67bfec", trim: "#d9f3ff", pants: "#4a8fc4", shoes: "#cfeaff", eye: "#37c8ff", accent: "#aee8ff", deco: "robe", sleeve: 12, fx: "pulse", glowEyes: true },
  toxic: { skin: "#d9a67e", hair: "#7dff2e", hairStyle: "spiky", shirt: "#101510", trim: "#7dff2e", pants: "#1b1f1b", shoes: "#7dff2e", eye: "#7dff2e", accent: "#7dff2e", deco: "stripes", sleeve: 6, fx: "scan", glowEyes: true },
  sakura: { skin: "#f0c8aa", hair: "#f7a8c6", hairStyle: "long", shirt: "#f4a6c0", trim: "#ffffff", pants: "#d96b94", shoes: "#8a3b5a", eye: "#8a2b55", accent: "#ff9ec4", deco: "plate", sleeve: 12, fx: "pulse" },
  cyber: { skin: "#d9a67e", hair: "#ff2bd6", hairStyle: "spiky", shirt: "#14102a", trim: "#3be9ff", pants: "#1b1b3a", shoes: "#ff2bd6", eye: "#3be9ff", accent: "#ff2bd6", deco: "jacket", sleeve: 12, fx: "scan", glowEyes: true },
  lava: { skin: "#3d2c28", hair: "#2a1d1a", hairStyle: "bald", shirt: "#3a2a26", trim: "#ff7a1a", pants: "#2e211e", shoes: "#1f1513", eye: "#ffb020", accent: "#ff7a1a", deco: "cracks", sleeve: 12, fx: "pulse", glowEyes: true },
  diver: { skin: "#e0ac82", hair: "#5a3a22", hairStyle: "short", shirt: "#1b8a9a", trim: "#ffd23f", pants: "#176b78", shoes: "#101820", eye: "#1f4f8a", accent: "#2fd3e6", deco: "wet", sleeve: 12, band: "#ffd23f" },
  ninja: { skin: "#d9a67e", hair: "#15151c", hairStyle: "hood", shirt: "#15151c", trim: "#c8281e", pants: "#101018", shoes: "#0a0a0f", eye: "#ffffff", accent: "#c8281e", deco: "jacket", sleeve: 12 },
  pirate: { skin: "#d9a67e", hair: "#2a1a10", hairStyle: "short", shirt: "#d8d2b8", trim: "#8a2020", pants: "#3a2a1c", shoes: "#1a1208", eye: "#2a5fa0", accent: "#d8b04a", deco: "stripes", sleeve: 4 },
  vampire: { skin: "#d9d2e0", hair: "#101018", hairStyle: "short", shirt: "#2a0a14", trim: "#c8102e", pants: "#16060c", shoes: "#0a0306", eye: "#ff2040", accent: "#ff2040", deco: "jacket", sleeve: 12, fx: "pulse", glowEyes: true },
  astronaut: { skin: "#e0ac82", hair: "#e8ecf2", hairStyle: "helm", shirt: "#e8ecf2", trim: "#2f6fe0", pants: "#d4d8e0", shoes: "#8a929e", eye: "#2f6fe0", accent: "#2f6fe0", deco: "plate", sleeve: 12 },
  knight: { skin: "#e0ac82", hair: "#8a92a0", hairStyle: "helm", shirt: "#8a92a0", trim: "#c8281e", pants: "#6a7280", shoes: "#4a505c", eye: "#2a2a2a", accent: "#c8281e", deco: "plate", sleeve: 12 },
  mecha: { skin: "#e0ac82", hair: "#4a5568", hairStyle: "helm", shirt: "#4a5568", trim: "#37f2ff", pants: "#2d3748", shoes: "#1a202c", eye: "#37f2ff", accent: "#37f2ff", deco: "plate", sleeve: 12, fx: "scan" },
  mage: { skin: "#e0ac82", hair: "#cfd6ff", hairStyle: "long", shirt: "#3a2a8a", trim: "#f2c13c", pants: "#2a1f6a", shoes: "#14103a", eye: "#8a6aff", accent: "#8a6aff", deco: "robe", sleeve: 12, fx: "pulse", glowEyes: true },
  crimson: { skin: "#d9a67e", hair: "#14141c", hairStyle: "long", shirt: "#8a1020", trim: "#f2c13c", pants: "#2a0a10", shoes: "#14080a", eye: "#ffcf5a", accent: "#ff3050", deco: "kimono", sleeve: 12, fx: "scan" },
  seraph: { skin: "#f0d0b0", hair: "#fff0b0", hairStyle: "long", shirt: "#f6f6ff", trim: "#f2c13c", pants: "#e8e8f6", shoes: "#f2c13c", eye: "#7fdcff", accent: "#ffe27a", deco: "robe", sleeve: 12, fx: "pulse", glowEyes: true },
  hellforged: { skin: "#8a2a1c", hair: "#3a0a0a", hairStyle: "spiky", shirt: "#2a0a0a", trim: "#ff5a1a", pants: "#1a0606", shoes: "#120404", eye: "#ffd23f", accent: "#ff5a1a", deco: "cracks", sleeve: 12, fx: "pulse", glowEyes: true },
  glacier: { skin: "#cfe8f6", hair: "#ffffff", hairStyle: "long", shirt: "#9fd8f6", trim: "#ffffff", pants: "#6aaed8", shoes: "#e8f6ff", eye: "#37c8ff", accent: "#bff0ff", deco: "robe", sleeve: 12, fx: "pulse", glowEyes: true },
  pharaoh: { skin: "#c8905a", hair: "#1a1a22", hairStyle: "long", shirt: "#f0e6c8", trim: "#2f6fe0", pants: "#f0e6c8", shoes: "#d8b04a", eye: "#2f6fe0", accent: "#d8b04a", deco: "plate", sleeve: 12, band: "#e6b422" },
  cowboy: { skin: "#d9a67e", hair: "#6a4020", hairStyle: "short", shirt: "#a8452a", trim: "#f0e6c8", pants: "#3a4a7a", shoes: "#4a2a14", eye: "#2a5fa0", accent: "#d8b04a", deco: "stripes", sleeve: 4 },
  spectre: { skin: "#cfe8ff", hair: "#9fb8ff", hairStyle: "long", shirt: "#dfe8ff", trim: "#9fb8ff", pants: "#c8d8ff", shoes: "#b0c4ff", eye: "#4a6aff", accent: "#9fb8ff", deco: "robe", sleeve: 12, fx: "pulse", glowEyes: true },
  undead: { skin: "#6a8a5a", hair: "#2a2a1a", hairStyle: "short", shirt: "#3a5a7a", trim: "#2a3a4a", pants: "#2a2a5a", shoes: "#2a2a2a", eye: "#1a1a1a", accent: "#6a8a5a", deco: "tee", sleeve: 4 },
  candy: { skin: "#f0c8aa", hair: "#ff7ac8", hairStyle: "spiky", shirt: "#ffffff", trim: "#ff4a8a", pants: "#7ae0ff", shoes: "#ff4a8a", eye: "#ff4a8a", accent: "#ff7ac8", deco: "stripes", sleeve: 6 },
  pilot: { skin: "#d9a67e", hair: "#3a2a1a", hairStyle: "short", shirt: "#8a6a3a", trim: "#d8b04a", pants: "#4a3a2a", shoes: "#2a1a10", eye: "#2a5fa0", accent: "#d8b04a", deco: "jacket", sleeve: 12, band: "#cfd6e4" },
  ranger: { skin: "#d9a67e", hair: "#3a2a14", hairStyle: "short", shirt: "#2e6a3a", trim: "#7ad070", pants: "#4a3a24", shoes: "#2a1a10", eye: "#2a5fa0", accent: "#7ad070", deco: "jacket", sleeve: 12 },
  gladiator: { skin: "#c8905a", hair: "#a0a8b6", hairStyle: "helm", shirt: "#c07a3a", trim: "#e6b422", pants: "#8a5a2a", shoes: "#5a3a1a", eye: "#2a2a2a", accent: "#e6b422", deco: "plate", sleeve: 4 },
  emperor: { skin: "#e0ac82", hair: "#f2d36b", hairStyle: "short", shirt: "#f2c13c", trim: "#7a1020", pants: "#7a1020", shoes: "#f2c13c", eye: "#7a1020", accent: "#ffd84a", deco: "robe", sleeve: 12, fx: "scan" },
};

const cache = new Map<string, HTMLCanvasElement>();
export function skinCanvas(id: string): HTMLCanvasElement {
  const hit = cache.get(id);
  if (hit) return hit;
  const c = paint(SPECS[id] ?? SPECS.classic, id);
  cache.set(id, c);
  return c;
}

function paint(s: Spec, id: string): HTMLCanvasElement {
  const cv = mkCanvas(64, 64), x = cv.getContext("2d")!;
  const seed = id.length * 17 + id.charCodeAt(0);
  const nz = (u: number, v: number, k = 1) => 0.92 + rnd(u * 13.7 + v * 7.3 + seed * k) * 0.16;
  const px = (u: number, v: number, col: string, n = true) => { x.fillStyle = n ? tone(col, nz(u, v)) : col; x.fillRect(u, v, 1, 1); };
  const nf = (u: number, v: number, w: number, h: number, col: string) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(u + i, v + j, col); };
  const flat = (u: number, v: number, w: number, h: number, col: string) => { x.fillStyle = col; x.fillRect(u, v, w, h); };

  // ---- HEAD (0,0) 8x8x8
  nf(0, 0, 32, 16, s.skin);
  const F = { x: 8, y: 8 }, R = { x: 0, y: 8 }, Lf = { x: 16, y: 8 }, B = { x: 24, y: 8 }, TOP = { x: 8, y: 0 };
  const hairFace = (o: { x: number; y: number }, rows: number) => nf(o.x, o.y, 8, rows, s.hair);
  if (s.hairStyle === "short") { nf(TOP.x, TOP.y, 8, 8, s.hair); hairFace(B, 6); hairFace(R, 3); hairFace(Lf, 3); hairFace(F, 2); nf(F.x, F.y + 2, 1, 2, s.hair); nf(F.x + 7, F.y + 2, 1, 2, s.hair); nf(R.x + 6, R.y + 3, 2, 1, s.hair); nf(Lf.x, Lf.y + 3, 2, 1, s.hair); }
  if (s.hairStyle === "long") { nf(TOP.x, TOP.y, 8, 8, s.hair); hairFace(B, 8); hairFace(R, 8); hairFace(Lf, 8); hairFace(F, 2); nf(F.x, F.y + 2, 1, 6, s.hair); nf(F.x + 7, F.y + 2, 1, 6, s.hair); nf(F.x + 1, F.y + 2, 1, 1, s.hair); nf(F.x + 6, F.y + 2, 1, 1, s.hair); nf(R.x, R.y + 3, 5, 5, s.skin); nf(Lf.x + 3, Lf.y + 3, 5, 5, s.skin); }
  if (s.hairStyle === "spiky") { nf(TOP.x, TOP.y, 8, 8, s.hair); hairFace(B, 5); hairFace(R, 3); hairFace(Lf, 3); hairFace(F, 2); for (let i = 0; i < 8; i += 2) nf(F.x + i, F.y + 2, 1, 1, s.hair); for (let i = 0; i < 8; i++) px(TOP.x + i, TOP.y + (i % 2), tone(s.hair, 1.25), false); }
  if (s.hairStyle === "bald") { nf(TOP.x, TOP.y, 8, 8, s.skin); for (let k = 0; k < 14; k++) px(Math.floor(rnd(k + seed) * 32), Math.floor(rnd(k * 3 + seed) * 16), tone(s.skin, 0.7), false); }
  if (s.hairStyle === "hood") { nf(0, 0, 32, 16, s.hair); nf(F.x + 1, F.y + 2, 6, 6, tone(s.skin, 0.85)); nf(F.x + 1, F.y + 2, 6, 1, tone(s.skin, 0.5)); }
  if (s.hairStyle === "helm") {
    nf(0, 0, 32, 16, s.hair);
    flat(F.x, F.y + 3, 8, 2, "#16110a"); flat(F.x + 3, F.y + 5, 2, 3, "#16110a"); flat(F.x + 3, F.y, 2, 3, s.trim);
    for (let i = 0; i < 8; i++) { px(F.x + i, F.y + 7, tone(s.hair, 0.8)); }
    flat(F.x + 1, F.y + 3, 2, 1, "#ffcf6a"); flat(F.x + 5, F.y + 3, 2, 1, "#ffcf6a");
    for (const o of [R, Lf, B]) { flat(o.x, o.y + 3, 8, 1, tone(s.trim, 0.9)); }
  }
  if (s.hairStyle !== "helm") {
    // eyes + nose + mouth
    const ey = F.y + 4, gl = s.glowEyes;
    px(F.x + 1, ey, gl ? s.eye : "#ffffff", false); px(F.x + 2, ey, s.eye, false); px(F.x + 5, ey, s.eye, false); px(F.x + 6, ey, gl ? s.eye : "#ffffff", false);
    if (gl) { px(F.x + 1, ey - 1, tone(s.eye, 0.35), false); px(F.x + 6, ey - 1, tone(s.eye, 0.35), false); }
    else { px(F.x + 1, ey - 1, tone(s.hair, 0.9), false); px(F.x + 2, ey - 1, tone(s.hair, 0.9), false); px(F.x + 5, ey - 1, tone(s.hair, 0.9), false); px(F.x + 6, ey - 1, tone(s.hair, 0.9), false); }
    nf(F.x + 3, F.y + 5, 2, 1, tone(s.skin, 0.84));
    nf(F.x + 3, F.y + 6, 2, 1, s.hairStyle === "hood" ? tone(s.skin, 0.55) : "#a35f4d");
    if (s.band) { flat(F.x, F.y + 2, 8, 1, s.band); flat(R.x, R.y + 2, 8, 1, s.band); flat(Lf.x, Lf.y + 2, 8, 1, s.band); flat(B.x, B.y + 2, 8, 1, s.band); }
    if (s.deco === "wet") { flat(F.x + 0, F.y + 3, 8, 3, "rgba(255,210,63,0)"); flat(F.x, F.y + 3, 1, 2, s.band!); flat(F.x + 7, F.y + 3, 1, 2, s.band!); px(F.x + 1, F.y + 3, "#bff3ff", false); px(F.x + 2, F.y + 3, "#bff3ff", false); }
  }

  // ---- body regions
  const BODY = { f: [20, 20], b: [32, 20], r: [16, 20], l: [28, 20] };
  const body = (fn: (bx: number, by: number, w: number, tag: string) => void) => {
    fn(BODY.f[0], BODY.f[1], 8, "f"); fn(BODY.b[0], BODY.b[1], 8, "b"); fn(BODY.r[0], BODY.r[1], 4, "r"); fn(BODY.l[0], BODY.l[1], 4, "l");
  };
  nf(20, 16, 8, 4, s.shirt); nf(28, 16, 8, 4, s.pants);
  body((bx, by, w) => { nf(bx, by, w, 10, s.shirt); nf(bx, by + 10, w, 2, s.pants); });
  body((bx, by, w, tag) => { flat(bx, by + 10, w, 1, tone(s.trim, 0.9)); if (tag === "f") flat(bx + 3, by + 10, 2, 1, "#f2d36b"); });
  // collar
  const collar = (col: string) => { flat(20 + 2, 20, 4, 1, col); flat(20 + 3, 21, 2, 1, col); };
  switch (s.deco) {
    case "tee": collar(s.skin); break;
    case "wet": collar(s.skin); body((bx, by, w, tag) => { if (tag !== "f") return; flat(bx, by + 6, w, 1, s.trim); flat(bx, by + 8, w, 1, s.trim); }); body((bx, by, w) => flat(bx, by + 4, w, 1, tone(s.shirt, 0.7))); break;
    case "stripes":
      body((bx, by, w) => { flat(bx, by + 4, w, 1, s.trim); flat(bx, by + 7, w, 1, s.trim); flat(bx, by + 5, w, 2, tone(s.shirt, 1.5)); }); collar(s.skin);
      px(20 + 3, 20 + 3, s.accent, false); px(20 + 4, 20 + 3, s.accent, false); break;
    case "plate":
      body((bx, by, w) => { flat(bx, by, w, 1, s.trim); flat(bx, by + 9, w, 1, s.trim); flat(bx, by, 1, 10, s.trim); flat(bx + w - 1, by, 1, 10, s.trim); });
      flat(20 + 3, 20 + 3, 2, 3, s.trim); px(20 + 3, 20 + 4, s.accent, false); px(20 + 4, 20 + 4, s.accent, false); flat(20, 20 + 7, 8, 1, tone(s.shirt, 0.75)); flat(20 + 3, 20, 2, 2, tone(s.shirt, 1.12)); break;
    case "kimono":
      for (let k = 0; k < 6; k++) { px(20 + 1 + k, 20 + k, s.trim, false); px(20 + 6 - k, 20 + k, s.trim, false); }
      flat(20 + 3, 20 + 6, 2, 4, tone(s.shirt, 0.7)); body((bx, by, w) => { flat(bx, by + 6, w, 2, tone(s.trim, 0.65)); }); flat(20, 20 + 6, 8, 1, s.trim); break;
    case "robe":
      body((bx, by, w) => { flat(bx, by + 7, w, 1, s.trim); flat(bx, by + 8, w, 2, tone(s.shirt, 1.15)); });
      for (let k = 0; k < 10; k++) px(20 + Math.floor(rnd(k + seed) * 8), 20 + Math.floor(rnd(k * 2 + seed) * 7), s.trim, false);
      flat(20 + 3, 20, 2, 10, tone(s.trim, 0.9)); break;
    case "jacket":
      body((bx, by, w, tag) => { if (tag === "f") { flat(bx + 1, by, 1, 10, s.trim); flat(bx + 6, by, 1, 10, s.trim); flat(bx, by + 5, 2, 1, s.trim); flat(bx + 6, by + 5, 2, 1, s.trim); } else if (tag === "b") { flat(bx + 3, by + 1, 2, 8, s.trim); flat(bx + 1, by + 3, 6, 1, s.trim); } });
      flat(20 + 3, 20, 2, 10, tone(s.shirt, 0.6)); break;
    case "cracks":
      body((bx, by, w) => { for (let j = 0; j < 12; j++) for (let i = 0; i < w; i++) { const v = rnd((bx + i) * 3.1 + (by + j) * 5.7 + seed); if (v > 0.9) px(bx + i, by + j, s.accent, false); else if (v < 0.12) px(bx + i, by + j, tone(s.shirt, 1.5)); } });
      for (let k = 0; k < 5; k++) px(20 + 3 + (k % 2), 20 + 2 + k, tone(s.accent, 1.1), false); break;
  }

  // ---- arms
  const arm = (ox: number, oy: number) => {
    nf(ox + 4, oy, 4, 4, s.shirt); nf(ox + 8, oy, 4, 4, s.skin);
    const regs: [number, number, number][] = [[ox, oy + 4, 4], [ox + 4, oy + 4, 4], [ox + 8, oy + 4, 4], [ox + 12, oy + 4, 4]];
    for (const [rx, ry, w] of regs) {
      nf(rx, ry, w, s.sleeve, s.shirt); nf(rx, ry + s.sleeve, w, 12 - s.sleeve, s.skin);
      if (s.sleeve < 12) flat(rx, ry + s.sleeve - 1, w, 1, tone(s.trim, 0.9));
      if (s.sleeve === 12) { nf(rx, ry + 9, w, 3, tone(s.trim, 0.85)); flat(rx, ry + 9, w, 1, s.trim); if (s.deco === "plate") { nf(rx, ry, w, 3, tone(s.shirt, 1.1)); flat(rx, ry + 3, w, 1, s.trim); } }
      if (s.deco === "cracks") for (let j = 0; j < 12; j++) for (let i = 0; i < w; i++) if (rnd((rx + i) * 4.1 + (ry + j) * 2.3 + seed) > 0.88) px(rx + i, ry + j, s.accent, false);
      if (s.deco === "jacket") flat(rx + w - 1, ry + 1, 1, 8, s.trim);
      if (s.deco === "kimono") flat(rx, ry + 5, w, 1, s.trim);
    }
    if (s.deco === "stripes") for (const [rx, ry, w] of regs) { flat(rx, ry + 2, w, 1, s.trim); }
  };
  arm(40, 16); arm(32, 48);

  // ---- legs
  const leg = (ox: number, oy: number) => {
    nf(ox + 4, oy, 4, 4, s.pants); nf(ox + 8, oy, 4, 4, s.shoes);
    for (const [rx, w] of [[ox, 4], [ox + 4, 4], [ox + 8, 4], [ox + 12, 4]] as [number, number][]) {
      const ry = oy + 4;
      nf(rx, ry, w, 9, s.pants); nf(rx, ry + 9, w, 3, s.shoes); flat(rx, ry + 9, w, 1, tone(s.shoes, 1.3));
      if (s.deco === "plate" || s.deco === "kimono") { flat(rx, ry + 4, w, 1, s.trim); }
      if (s.deco === "robe") { nf(rx, ry, w, 5, s.shirt); flat(rx, ry + 4, w, 1, s.trim); }
      if (s.deco === "jacket" || s.deco === "stripes") flat(rx + (w > 3 ? 0 : 0), ry + 2, 1, 7, tone(s.trim, 0.7));
      if (s.deco === "cracks") for (let j = 0; j < 12; j++) for (let i = 0; i < w; i++) if (rnd((rx + i) * 5.3 + (ry + j) * 1.9 + seed) > 0.9) px(rx + i, ry + j, s.accent, false);
      if (s.deco === "wet") flat(rx, ry + 5, w, 1, s.trim);
    }
  };
  leg(0, 16); leg(16, 48);
  return cv;
}

export const skinAccent = (id: string) => (SPECS[id] ?? SPECS.classic).accent;
export const skinFx = (id: string) => (SPECS[id] ?? SPECS.classic).fx;
export const skinRgb = (id: string) => parse((SPECS[id] ?? SPECS.classic).accent);
