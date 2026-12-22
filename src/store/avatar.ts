import type { Loadout } from "./catalog";

interface SkinStyle { skin: string; hair: string; shirt: string; pants: string; shoes: string; accent: string; fx?: "scan" | "pulse" }
const SKINS: Record<string, SkinStyle> = {
  classic: { skin: "#e0b08a", hair: "#3a2a20", shirt: "#4f46e5", pants: "#2b2f4a", shoes: "#16182a", accent: "#a5b4fc" },
  ronin: { skin: "#d9a67e", hair: "#101018", shirt: "#161a2c", pants: "#0f1220", shoes: "#0a0c16", accent: "#37f2ff", fx: "scan" },
  shadow: { skin: "#c9a083", hair: "#2a1146", shirt: "#241238", pants: "#150a24", shoes: "#0c0616", accent: "#b46bff", fx: "pulse" },
  solar: { skin: "#e6b794", hair: "#7a4b12", shirt: "#d9a21b", pants: "#8a5a10", shoes: "#4a2f08", accent: "#fff2a8", fx: "scan" },
  frost: { skin: "#dcc2b0", hair: "#dff3ff", shirt: "#3f7fc2", pants: "#1f3f78", shoes: "#14264a", accent: "#9be4ff", fx: "pulse" },
  toxic: { skin: "#cfae8c", hair: "#1cff7a", shirt: "#12301f", pants: "#0b1f14", shoes: "#06120c", accent: "#39ff88", fx: "scan" },
};

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

interface Pose { lArm: number; rArm: number; lLeg: number; rLeg: number; lift: number; sway: number; spin: number }
function poseFor(e: string | undefined, t: number): Pose {
  const s = Math.sin;
  switch (e) {
    case "wave": return { lArm: 0.08 * s(t * 2), rArm: -(2.5 + 0.45 * s(t * 9)), lLeg: 0, rLeg: 0, lift: 0, sway: 0, spin: 1 };
    case "dance": { const k = t * 6; return { lArm: 1.9 + 0.8 * s(k), rArm: -(1.9 + 0.8 * s(k + Math.PI)), lLeg: 0.4 * s(k), rLeg: -0.4 * s(k), lift: Math.abs(s(k)) * 1.4, sway: s(k / 2) * 0.8, spin: 1 }; }
    case "spin": return { lArm: 1.3, rArm: -1.3, lLeg: 0.15, rLeg: -0.15, lift: Math.abs(s(t * 4)) * 0.6, sway: 0, spin: Math.cos(t * 4) };
    case "flex": { const p = 0.5 + 0.5 * s(t * 5); return { lArm: 2.1 + 0.2 * p, rArm: -(2.1 + 0.2 * p), lLeg: 0.12, rLeg: -0.12, lift: p * 0.5, sway: 0, spin: 1 }; }
    case "float": return { lArm: 0.9 + 0.1 * s(t * 2), rArm: -(0.9 + 0.1 * s(t * 2 + 1)), lLeg: 0.05, rLeg: -0.05, lift: 3 + s(t * 2) * 0.8, sway: s(t) * 0.3, spin: 1 };
    case "victory": { const j = Math.abs(s(t * 4)); return { lArm: 2.7, rArm: -2.7, lLeg: 0.3 * j, rLeg: -0.3 * j, lift: j * 4, sway: 0, spin: 1 }; }
    default: return { lArm: 0.05 * s(t * 2), rArm: -0.05 * s(t * 2), lLeg: 0, rLeg: 0, lift: 0.15 * s(t * 2), sway: 0, spin: 1 };
  }
}

type Ctx = CanvasRenderingContext2D;
const rect = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
function limb(c: Ctx, px: number, py: number, ang: number, segs: [number, number, string][], u: number, wd: number) {
  c.save(); c.translate(px, py); c.rotate(ang);
  for (const [y0, len, col] of segs) { c.fillStyle = col; c.fillRect(-(wd * u) / 2, y0 * u, wd * u, len * u + 0.5); }
  c.restore();
}

function capeFill(style: string, v: number, t: number): string {
  switch (style) {
    case "aurora": return `hsl(${(170 + 130 * v + t * 50) % 360},85%,${52 + 8 * Math.sin(t * 2 + v * 6)}%)`;
    case "flame": return `hsl(${8 + 42 * (1 - v) + 6 * Math.sin(t * 9 + v * 12)},100%,${50 + 14 * (1 - v)}%)`;
    case "galaxy": return `hsl(${255 + 20 * v},60%,${10 + 8 * v}%)`;
    case "glitch": return v % 0.16 < 0.08 ? "#0c1424" : "#142038";
    case "void": return `hsl(270,70%,${3 + 4 * (1 - v) + 2 * Math.sin(t * 2 + v * 5)}%)`;
    default: return `hsl(350,70%,${28 + 10 * (1 - v)}%)`;
  }
}

function drawCape(c: Ctx, style: string, cx: number, top: number, u: number, t: number, moving: number) {
  const n = 26, capeH = 19 * u, sh = capeH / n;
  for (let k = 0; k < n; k++) {
    const v = k / n;
    let off = Math.sin(t * 3 + v * 5) * v * 1.1 * u * (1 + moving);
    let wd = (11 + v * 2) * u;
    if (style === "glitch" && Math.floor(t * 10 + k) % 7 === 0) off += (hash(Math.floor(t * 10) + k) - 0.5) * 3 * u;
    if (style === "flame" && k > n - 5) wd -= (1 + Math.sin(t * 8 + k * 3)) * 0.9 * u;
    const x = cx - wd / 2 + off;
    const y = top + k * sh;
    rect(c, x, y, wd, sh + 0.6, style === "royal" && k >= n - 2 ? "#f2c14e" : capeFill(style, v, t));
    if (style === "glitch") { rect(c, x - 0.35 * u, y, 0.35 * u, sh, "rgba(255,0,200,.6)"); rect(c, x + wd, y, 0.35 * u, sh, "rgba(0,255,255,.6)"); }
    if (style === "void") { c.globalAlpha = 0.35 + 0.3 * Math.sin(t * 2 + k); rect(c, x - 0.3 * u, y, 0.5 * u, sh, "#b46bff"); rect(c, x + wd - 0.2 * u, y, 0.5 * u, sh, "#b46bff"); c.globalAlpha = 1; }
  }
  if (style === "galaxy") {
    for (let i = 0; i < 18; i++) {
      c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i * 1.7));
      rect(c, cx - 5 * u + hash(i) * 10 * u, top + hash(i + 40) * capeH, 0.45 * u, 0.45 * u, "#ffffff");
    }
    c.globalAlpha = 1;
  }
}

interface WingCol { fill: string | null; stroke: string; glow: string }
function wingCol(style: string, i: number, t: number): WingCol {
  switch (style) {
    case "demon": return { fill: i % 2 ? "#4a0f16" : "#2a0a10", stroke: "#e0303c", glow: "#ff3040" };
    case "neon": return { fill: null, stroke: `hsl(${180 + i * 18},100%,65%)`, glow: "#37f2ff" };
    case "phoenix": return { fill: `hsl(${12 + i * 9 + 6 * Math.sin(t * 8 + i)},100%,${52 + 6 * Math.sin(t * 6 + i * 2)}%)`, stroke: "#ffd27a", glow: "#ff7a1a" };
    default: return { fill: "#f6f8ff", stroke: "#bfccff", glow: "#a9b8ff" };
  }
}

function drawWings(c: Ctx, style: string, cx: number, py: number, u: number, t: number) {
  const flap = 0.3 + 0.3 * Math.sin(t * 4.5);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const L = (14 - i * 1.5) * u, fw = (1.6 + (5 - i) * 0.18) * u;
      const col = wingCol(style, i, t);
      c.save(); c.translate(cx + s * 3 * u, py); c.rotate(s * (0.45 + flap + i * 0.27));
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-fw, -L * 0.45); c.lineTo(0, -L); c.lineTo(fw, -L * 0.45); c.closePath();
      c.shadowColor = col.glow; c.shadowBlur = style === "angel" ? 6 : 12;
      if (col.fill) { c.fillStyle = col.fill; c.fill(); }
      c.lineWidth = Math.max(1, 0.35 * u); c.strokeStyle = col.stroke; c.stroke();
      c.restore();
    }
  }
  c.shadowBlur = 0;
}

function drawHead(c: Ctx, kind: string, cx: number, headTop: number, u: number, t: number, back: boolean) {
  switch (kind) {
    case "halo":
      c.save(); c.strokeStyle = "#ffd84d"; c.lineWidth = 0.7 * u; c.shadowColor = "#ffd84d"; c.shadowBlur = 12;
      c.beginPath(); c.ellipse(cx, headTop - 2.4 * u + Math.sin(t * 2) * 0.4 * u, 3.8 * u, 1.1 * u, 0, 0, Math.PI * 2); c.stroke(); c.restore(); break;
    case "crown": {
      c.fillStyle = "#f2c14e"; c.beginPath();
      c.moveTo(cx - 4 * u, headTop + 0.5 * u); c.lineTo(cx - 4 * u, headTop - 3 * u); c.lineTo(cx - 2 * u, headTop - 1.2 * u);
      c.lineTo(cx, headTop - 3.6 * u); c.lineTo(cx + 2 * u, headTop - 1.2 * u); c.lineTo(cx + 4 * u, headTop - 3 * u);
      c.lineTo(cx + 4 * u, headTop + 0.5 * u); c.closePath(); c.fill();
      rect(c, cx - 0.6 * u, headTop - 0.6 * u, 1.2 * u, 1.2 * u, `hsl(${(t * 60) % 360},90%,60%)`); break;
    }
    case "horns":
      for (const s of [-1, 1]) {
        c.fillStyle = "#c0262d"; c.beginPath();
        c.moveTo(cx + s * 3.6 * u, headTop + 0.6 * u); c.quadraticCurveTo(cx + s * 6.2 * u, headTop - 1 * u, cx + s * 5 * u, headTop - 4 * u);
        c.quadraticCurveTo(cx + s * 3.6 * u, headTop - 1.5 * u, cx + s * 2.2 * u, headTop); c.closePath(); c.fill();
      } break;
    case "visor":
      if (back) break;
      rect(c, cx - 4.4 * u, headTop + 3.1 * u, 8.8 * u, 2.4 * u, "#0b1a2a");
      c.save(); c.shadowColor = "#5df2ff"; c.shadowBlur = 10;
      rect(c, cx - 4 * u + ((t * 0.9) % 1) * 7 * u, headTop + 3.3 * u, 1.2 * u, 2 * u, "#5df2ff"); c.restore(); break;
    case "flamehair":
      for (let i = 0; i < 7; i++) {
        const fl = Math.sin(t * 9 + i * 2), x = cx - 3.5 * u + i * 1.17 * u, hgt = (2.6 + fl) * u;
        c.fillStyle = `hsl(${15 + i * 6},100%,${52 + 6 * fl}%)`; c.beginPath();
        c.moveTo(x - 0.7 * u, headTop + 0.3 * u); c.lineTo(x, headTop - hgt); c.lineTo(x + 0.7 * u, headTop + 0.3 * u); c.closePath(); c.fill();
      } break;
  }
}

function drawChest(c: Ctx, kind: string, cx: number, top: number, u: number, t: number) {
  switch (kind) {
    case "reactor": {
      const r = (1.7 + 0.3 * Math.sin(t * 4)) * u, y = top + 4.5 * u;
      const g = c.createRadialGradient(cx, y, 0, cx, y, r * 2);
      g.addColorStop(0, "rgba(160,255,255,1)"); g.addColorStop(0.45, "rgba(55,242,255,.6)"); g.addColorStop(1, "rgba(55,242,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(cx, y, r * 2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#cfefff"; c.lineWidth = 0.4 * u; c.beginPath(); c.arc(cx, y, r * 1.1, 0, Math.PI * 2); c.stroke(); break;
    }
    case "heart": {
      const sc = 1 + 0.12 * Math.max(0, Math.sin(t * 6));
      c.save(); c.fillStyle = "#ff3b5c"; c.shadowColor = "#ff3b5c"; c.shadowBlur = 10;
      c.font = `${Math.round(5 * u * sc)}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("♥", cx, top + 4.5 * u); c.restore(); break;
    }
    case "titan": {
      rect(c, cx - 4 * u, top, 8 * u, 7.5 * u, "#7b8499");
      c.strokeStyle = "#f2c14e"; c.lineWidth = 0.5 * u; c.strokeRect(cx - 3.7 * u, top + 0.3 * u, 7.4 * u, 6.9 * u);
      rect(c, cx - 1 * u, top + 2.5 * u, 2 * u, 2.5 * u, "#f2c14e");
      for (const [dx, dy] of [[-3, 0.9], [3, 0.9], [-3, 6.4], [3, 6.4]]) rect(c, cx + dx * u - 0.3 * u, top + dy * u, 0.6 * u, 0.6 * u, "#d9dff0");
      break;
    }
    case "vest":
      rect(c, cx - 4 * u, top, 1.6 * u, 12 * u, "#1a1330"); rect(c, cx + 2.4 * u, top, 1.6 * u, 12 * u, "#1a1330");
      for (let i = 0; i < 4; i++) { c.globalAlpha = 0.85; rect(c, cx - 4 * u, top + ((t * 3 + i * 3) % 12) * u, 8 * u, 0.5 * u, "#ff4fd8"); }
      c.globalAlpha = 1; break;
  }
}

export function drawAvatar(c: Ctx, w: number, h: number, t: number, L: Loadout) {
  c.clearRect(0, 0, w, h);
  const u = Math.min(h / 36, w / 24);
  const cx = w / 2, gy = h * 0.93;
  const sk = SKINS[L.skin] ?? SKINS.classic;
  const em = poseFor(L.emote, t);
  const sx = Math.max(0.06, Math.abs(em.spin));
  const back = !!L.back !== (em.spin < 0);
  const lift = em.lift * u;

  // ground glow + shadow
  const sg = c.createRadialGradient(cx, gy + 0.5 * u, 0, cx, gy + 0.5 * u, 8 * u);
  sg.addColorStop(0, `rgba(124,58,237,${0.35 - Math.min(lift / (u * 14), 0.2)})`); sg.addColorStop(1, "rgba(124,58,237,0)");
  c.fillStyle = sg; c.beginPath(); c.ellipse(cx, gy + 0.5 * u, 8 * u, 1.8 * u, 0, 0, Math.PI * 2); c.fill();
  if (L.emote === "float") { c.strokeStyle = "rgba(55,242,255,.6)"; c.lineWidth = 0.3 * u; c.beginPath(); c.ellipse(cx, gy + 0.5 * u, (5 + Math.sin(t * 3)) * u, 1.2 * u, 0, 0, Math.PI * 2); c.stroke(); }

  c.save();
  c.translate(cx + em.sway * u, 0); c.scale(sx, 1); c.translate(-cx, 0);
  const legTop = gy - 12 * u - lift, bodyTop = legTop - 12 * u, headTop = bodyTop - 8 * u;
  const shoulderY = bodyTop + 1.8 * u;
  const moving = L.emote ? 0.8 : 0;

  if (L.cape && !back) drawCape(c, L.cape, cx, bodyTop + 0.5 * u, u, t, moving);
  if (L.wings && !back) drawWings(c, L.wings, cx, bodyTop + 2.5 * u, u, t);

  limb(c, cx - 2 * u, legTop, em.lLeg, [[0, 9, sk.pants], [9, 3, sk.shoes]], u, 4);
  limb(c, cx + 2 * u, legTop, em.rLeg, [[0, 9, sk.pants], [9, 3, sk.shoes]], u, 4);
  rect(c, cx - 4 * u, bodyTop, 8 * u, 12 * u, sk.shirt);
  rect(c, cx - 4 * u, bodyTop + 10.4 * u, 8 * u, 1.6 * u, sk.pants);
  if (sk.fx === "scan") {
    c.save(); c.beginPath(); c.rect(cx - 4 * u, bodyTop, 8 * u, 12 * u); c.clip();
    const y = bodyTop + (((t * 0.8) % 1.4) - 0.2) * 12 * u;
    const g = c.createLinearGradient(0, y - 2 * u, 0, y + 2 * u);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, sk.accent); g.addColorStop(1, "rgba(255,255,255,0)");
    c.globalAlpha = 0.6; c.fillStyle = g; c.fillRect(cx - 4 * u, y - 2 * u, 8 * u, 4 * u); c.restore();
  }
  if (sk.fx === "pulse") {
    c.save(); c.strokeStyle = sk.accent; c.lineWidth = 0.5 * u; c.shadowColor = sk.accent; c.shadowBlur = 8 + 6 * Math.sin(t * 3);
    c.strokeRect(cx - 4 * u, bodyTop, 8 * u, 12 * u); c.restore();
  }
  if (!back && L.chest) drawChest(c, L.chest, cx, bodyTop, u, t);
  if (L.wings && back) drawWings(c, L.wings, cx, bodyTop + 2.5 * u, u, t);
  if (L.cape && back) drawCape(c, L.cape, cx, bodyTop + 0.5 * u, u, t, moving);

  const arm: [number, number, string][] = [[0, 6, sk.shirt], [6, 5, sk.skin]];
  limb(c, cx - 6 * u, shoulderY, em.lArm, arm, u, 4);
  limb(c, cx + 6 * u, shoulderY, em.rArm, arm, u, 4);

  rect(c, cx - 4 * u, headTop, 8 * u, 8 * u, back ? sk.hair : sk.skin);
  if (!back) {
    rect(c, cx - 4 * u, headTop, 8 * u, 2.6 * u, sk.hair);
    rect(c, cx - 4 * u, headTop, 1 * u, 4.2 * u, sk.hair); rect(c, cx + 3 * u, headTop, 1 * u, 4.2 * u, sk.hair);
    const eye = sk.fx ? sk.accent : "#0b0d14";
    c.save(); if (sk.fx) { c.shadowColor = sk.accent; c.shadowBlur = 6; }
    rect(c, cx - 2.6 * u, headTop + 3.6 * u, 1.8 * u, 1.6 * u, eye); rect(c, cx + 0.8 * u, headTop + 3.6 * u, 1.8 * u, 1.6 * u, eye); c.restore();
    rect(c, cx - 1 * u, headTop + 6.2 * u, 2 * u, 0.6 * u, "#8a4b3a");
  }
  if (L.head) drawHead(c, L.head, cx, headTop, u, t, back);
  c.restore();

  if (L.emote === "flex") {
    c.fillStyle = "#fff2a8"; c.font = `${Math.round(2.4 * u)}px sans-serif`; c.textAlign = "center";
    for (let i = 0; i < 5; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i * 1.3)); c.fillText("✦", cx + (hash(i) * 2 - 1) * 9 * u, gy - 30 * u + hash(i + 7) * 26 * u); }
    c.globalAlpha = 1;
  }
  if (L.emote === "victory") {
    for (let i = 0; i < 16; i++) {
      const x = cx + (hash(i) * 2 - 1) * 9 * u, y = gy - 36 * u + ((t * 5 + hash(i + 9) * 10) % 10) * 3.8 * u;
      rect(c, x, y, 0.9 * u, 0.9 * u, `hsl(${(i * 47) % 360},90%,60%)`);
    }
  }
}
