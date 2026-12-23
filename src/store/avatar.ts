import type { Loadout } from "./catalog";

interface SkinStyle { skin: string; hair: string; shirt: string; pants: string; shoes: string; accent: string; fx?: "scan" | "pulse" }
const SKINS: Record<string, SkinStyle> = {
  classic: { skin: "#e0b08a", hair: "#3a2a20", shirt: "#4f46e5", pants: "#2b2f4a", shoes: "#16182a", accent: "#a5b4fc" },
  ronin: { skin: "#d9a67e", hair: "#101018", shirt: "#161a2c", pants: "#0f1220", shoes: "#0a0c16", accent: "#37f2ff", fx: "scan" },
  shadow: { skin: "#c9a083", hair: "#2a1146", shirt: "#241238", pants: "#150a24", shoes: "#0c0616", accent: "#b46bff", fx: "pulse" },
  solar: { skin: "#e6b794", hair: "#7a4b12", shirt: "#d9a21b", pants: "#8a5a10", shoes: "#4a2f08", accent: "#fff2a8", fx: "scan" },
  frost: { skin: "#dcc2b0", hair: "#dff3ff", shirt: "#3f7fc2", pants: "#1f3f78", shoes: "#14264a", accent: "#9be4ff", fx: "pulse" },
  toxic: { skin: "#cfae8c", hair: "#1cff7a", shirt: "#12301f", pants: "#0b1f14", shoes: "#06120c", accent: "#39ff88", fx: "scan" },
  sakura: { skin: "#e8b9a0", hair: "#f4a6c0", shirt: "#e56b94", pants: "#6b2a46", shoes: "#2a1020", accent: "#ffd1e3", fx: "pulse" },
  cyber: { skin: "#d4a384", hair: "#ff2fd0", shirt: "#1b1840", pants: "#0f0c2a", shoes: "#080618", accent: "#36f0ff", fx: "scan" },
  lava: { skin: "#4a3228", hair: "#1a1010", shirt: "#2a1812", pants: "#1a0f0a", shoes: "#0c0605", accent: "#ff7a1a", fx: "pulse" },
  diver: { skin: "#d9ae8c", hair: "#2a2a2a", shirt: "#1f8f96", pants: "#14565c", shoes: "#0b2f33", accent: "#7ff0ff" },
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
    case "bloom": return `hsl(335,70%,${62 - 14 * v}%)`;
    case "tide": return `hsl(${205 + 10 * Math.sin(t * 2 + v * 9)},80%,${30 + 14 * Math.sin(t * 3 + v * 8) ** 2 + 8 * (1 - v)}%)`;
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
  if (style === "bloom") {
    for (let i = 0; i < 10; i++) {
      const y = top + (((t * 2 + hash(i) * 10) % 10) / 10) * capeH;
      rect(c, cx - 5 * u + hash(i + 3) * 10 * u + Math.sin(t * 3 + i) * 0.6 * u, y, 0.8 * u, 0.5 * u, "#ffd1e3");
    }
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
    case "crystal": return { fill: "rgba(190,235,255,0.55)", stroke: "#e8fbff", glow: "#8fe0ff" };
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
    case "wizard": {
      rect(c, cx - 5.2 * u, headTop - 0.4 * u, 10.4 * u, 1.1 * u, "#2a2a7a");
      c.fillStyle = "#34349a"; c.beginPath(); c.moveTo(cx - 3.6 * u, headTop - 0.3 * u);
      c.lineTo(cx + Math.sin(t * 2) * 0.6 * u, headTop - 8.5 * u); c.lineTo(cx + 3.6 * u, headTop - 0.3 * u); c.closePath(); c.fill();
      c.fillStyle = "#ffe27a"; c.font = `${Math.round(1.8 * u)}px sans-serif`; c.textAlign = "center";
      for (let i = 0; i < 3; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i * 2)); c.fillText("✦", cx + (i - 1) * 1.3 * u, headTop - (1.8 + i * 2) * u); }
      c.globalAlpha = 1; break;
    }
    case "phones": {
      c.strokeStyle = "#222634"; c.lineWidth = 0.8 * u; c.beginPath(); c.arc(cx, headTop + 2.4 * u, 4.6 * u, Math.PI, 0); c.stroke();
      c.save(); const col = `hsl(${(t * 80) % 360},90%,60%)`; c.shadowColor = col; c.shadowBlur = 8;
      rect(c, cx - 5.4 * u, headTop + 2.4 * u, 1.9 * u, 3.4 * u, col); rect(c, cx + 3.5 * u, headTop + 2.4 * u, 1.9 * u, 3.4 * u, col); c.restore(); break;
    }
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
    case "scales":
      rect(c, cx - 4 * u, top, 8 * u, 12 * u, "#154a28");
      for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) {
        c.fillStyle = `hsl(${140 + 10 * Math.sin(t * 2 + r + k)},60%,${30 + 10 * Math.sin(t * 3 + r * 0.8 + k)}%)`;
        c.beginPath(); c.arc(cx - 3 * u + k * 2 * u + (r % 2) * u, top + 0.8 * u + r * 1.9 * u, 1.15 * u, 0, Math.PI); c.fill();
      } break;
    case "vest":
      rect(c, cx - 4 * u, top, 1.6 * u, 12 * u, "#1a1330"); rect(c, cx + 2.4 * u, top, 1.6 * u, 12 * u, "#1a1330");
      for (let i = 0; i < 4; i++) { c.globalAlpha = 0.85; rect(c, cx - 4 * u, top + ((t * 3 + i * 3) % 12) * u, 8 * u, 0.5 * u, "#ff4fd8"); }
      c.globalAlpha = 1; break;
  }
}

function drawHand(c: Ctx, kind: string, px: number, py: number, ang: number, u: number, t: number) {
  c.save(); c.translate(px, py); c.rotate(ang); c.translate(0, 10.5 * u);
  if (kind === "lantern") {
    c.rotate(-ang);
    rect(c, -0.12 * u, 0, 0.24 * u, 1.6 * u, "#8a93a8");
    const fl = 0.75 + 0.25 * Math.sin(t * 8);
    const g = c.createRadialGradient(0, 3.6 * u, 0, 0, 3.6 * u, 5 * u);
    g.addColorStop(0, `rgba(255,200,90,${0.6 * fl})`); g.addColorStop(1, "rgba(255,200,90,0)");
    c.fillStyle = g; c.beginPath(); c.arc(0, 3.6 * u, 5 * u, 0, Math.PI * 2); c.fill();
    rect(c, -1.3 * u, 1.6 * u, 2.6 * u, 3.6 * u, "#3a2a18"); rect(c, -0.8 * u, 2.2 * u, 1.6 * u, 2.4 * u, `rgba(255,214,120,${fl})`);
  } else {
    c.rotate(-ang + 0.35);
    switch (kind) {
      case "blade":
        rect(c, -0.45 * u, -1 * u, 0.9 * u, 2.4 * u, "#2b2f4a"); rect(c, -1.3 * u, -1.5 * u, 2.6 * u, 0.6 * u, "#8a93a8");
        c.save(); c.shadowColor = "#37f2ff"; c.shadowBlur = 12; c.globalAlpha = 0.8 + 0.2 * Math.sin(t * 10);
        rect(c, -0.5 * u, -12.5 * u, 1 * u, 11 * u, "#a6f7ff"); c.restore(); break;
      case "staff": {
        rect(c, -0.35 * u, -12 * u, 0.7 * u, 17 * u, "#6b4a2a");
        const pr = (1.6 + 0.25 * Math.sin(t * 4)) * u, g = c.createRadialGradient(0, -13 * u, 0, 0, -13 * u, pr * 2);
        g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(170,110,255,.85)"); g.addColorStop(1, "rgba(170,110,255,0)");
        c.fillStyle = g; c.beginPath(); c.arc(0, -13 * u, pr * 2, 0, Math.PI * 2); c.fill(); break;
      }
      case "torch":
        rect(c, -0.4 * u, -4 * u, 0.8 * u, 7 * u, "#6b4a2a");
        for (let i = 0; i < 3; i++) {
          const fl = Math.sin(t * 9 + i * 2); c.fillStyle = `hsl(${18 + i * 14},100%,${52 + 6 * fl}%)`;
          c.beginPath(); c.ellipse((i - 1) * 0.5 * u, -5.4 * u - i * 0.2 * u, (1.1 - i * 0.2) * u, (1.8 + fl * 0.5) * u, 0, 0, Math.PI * 2); c.fill();
        } break;
      case "katana": {
        rect(c, -0.4 * u, -1 * u, 0.8 * u, 3 * u, "#9b1c2c"); rect(c, -1.1 * u, -1.4 * u, 2.2 * u, 0.5 * u, "#d9b45a");
        rect(c, -0.35 * u, -13 * u, 0.7 * u, 11.6 * u, "#e8eef9"); rect(c, 0.15 * u, -13 * u, 0.2 * u, 11.6 * u, "#ffffff");
        c.globalAlpha = 0.8; rect(c, -0.35 * u, -2 * u - ((t * 0.8) % 1) * 10.5 * u, 0.7 * u, 1.2 * u, "#9fd8ff"); c.globalAlpha = 1; break;
      }
    }
  }
  c.restore();
}

function drawPack(c: Ctx, kind: string, cx: number, bodyTop: number, u: number, t: number, front: boolean) {
  switch (kind) {
    case "backpack": {
      const wd = front ? 7.2 : 9.6;
      rect(c, cx - (wd / 2) * u, bodyTop + (front ? 1 : -0.8) * u, wd * u, 9 * u, "#7a4a26");
      rect(c, cx - (wd / 2) * u, bodyTop + (front ? 1 : -0.8) * u, wd * u, 3 * u, "#8d5a2f");
      rect(c, cx - 0.6 * u, bodyTop + (front ? 3.6 : 1.8) * u, 1.2 * u, 1 * u, "#d9b45a"); break;
    }
    case "jetpack":
      for (const s of [-1, 1]) {
        const x = cx + s * (front ? 2.2 : 3.8) * u - 1.3 * u;
        rect(c, x, bodyTop + 0.4 * u, 2.6 * u, 8 * u, "#8c93a6"); rect(c, x, bodyTop + 3 * u, 2.6 * u, 0.7 * u, "#e24b4b");
        rect(c, x + 0.3 * u, bodyTop + 8.4 * u, 2 * u, 0.8 * u, "#3a3f52");
        for (let i = 0; i < 3; i++) {
          const fl = Math.sin(t * 22 + i * 2 + s), len = (3.2 + fl * 1.2 - Math.abs(i - 1) * 0.8) * u;
          c.fillStyle = `hsl(${22 + i * 14},100%,${56 + 6 * fl}%)`; c.beginPath();
          c.moveTo(x + (0.3 + i * 0.7) * u, bodyTop + 9.2 * u); c.lineTo(x + (0.65 + i * 0.7) * u, bodyTop + 9.2 * u + len); c.lineTo(x + (1.0 + i * 0.7) * u, bodyTop + 9.2 * u); c.closePath(); c.fill();
        }
      } break;
    case "quiver":
      c.save(); c.translate(cx + 1.6 * u, bodyTop + 5 * u); c.rotate(-0.5);
      rect(c, -1.2 * u, -6 * u, 2.4 * u, 11 * u, "#6b4a2a");
      for (let i = 0; i < 3; i++) { rect(c, (-0.8 + i * 0.7) * u, -8.4 * u, 0.3 * u, 2.4 * u, "#d9dff0"); rect(c, (-0.9 + i * 0.7) * u, -6.6 * u, 0.5 * u, 0.9 * u, "#e24b4b"); }
      c.restore(); break;
    case "banner": {
      const top = bodyTop - 14 * u;
      rect(c, cx - 0.3 * u, top, 0.6 * u, 24 * u, "#6b4a2a");
      for (let k = 0; k < 13; k++) {
        const y = top + Math.sin(t * 5 + k * 0.6) * 0.7 * u * (k / 13);
        rect(c, cx + 0.3 * u + k * 0.5 * u, y, 0.56 * u, 6.5 * u, "#7c3aed");
        rect(c, cx + 0.3 * u + k * 0.5 * u, y + 2.6 * u, 0.56 * u, 1.2 * u, "#f2c14e");
      } break;
    }
  }
}

function drawPet(c: Ctx, kind: string, x: number, gy: number, u: number, t: number) {
  const eye = (ex: number, ey: number, r = 0.35) => { c.fillStyle = "#0b0d14"; c.beginPath(); c.arc(ex, ey, r * u, 0, Math.PI * 2); c.fill(); };
  switch (kind) {
    case "cat": {
      rect(c, x - 2.4 * u, gy - 3 * u, 4.8 * u, 2.4 * u, "#e8913a"); rect(c, x - 2 * u, gy - 0.7 * u, 0.9 * u, 0.9 * u, "#b86a22"); rect(c, x + 1.2 * u, gy - 0.7 * u, 0.9 * u, 0.9 * u, "#b86a22");
      rect(c, x + 0.6 * u, gy - 5.4 * u, 2.8 * u, 2.6 * u, "#f0a04c");
      c.fillStyle = "#f0a04c"; for (const dx of [0.6, 2.4]) { c.beginPath(); c.moveTo(x + dx * u, gy - 5.4 * u); c.lineTo(x + (dx + 0.5) * u, gy - 6.5 * u); c.lineTo(x + (dx + 1) * u, gy - 5.4 * u); c.fill(); }
      eye(x + 1.4 * u, gy - 4.3 * u); eye(x + 2.6 * u, gy - 4.3 * u);
      c.strokeStyle = "#e8913a"; c.lineWidth = 0.9 * u; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 2.4 * u, gy - 2.6 * u);
      c.quadraticCurveTo(x - 4.6 * u, gy - 4 * u + Math.sin(t * 4) * 1.2 * u, x - 3.6 * u, gy - 6 * u); c.stroke(); break;
    }
    case "dog": {
      rect(c, x - 2.4 * u, gy - 3 * u, 4.8 * u, 2.4 * u, "#9a6a3a"); rect(c, x - 2 * u, gy - 0.8 * u, 1 * u, 1 * u, "#6b4a2a"); rect(c, x + 1.1 * u, gy - 0.8 * u, 1 * u, 1 * u, "#6b4a2a");
      rect(c, x + 0.7 * u, gy - 5.2 * u, 2.8 * u, 2.6 * u, "#b17f4a"); rect(c, x + 0.4 * u, gy - 5 * u, 0.8 * u, 2 * u, "#6b4a2a"); rect(c, x + 3 * u, gy - 5 * u, 0.8 * u, 2 * u, "#6b4a2a");
      eye(x + 1.5 * u, gy - 4.2 * u); eye(x + 2.7 * u, gy - 4.2 * u); rect(c, x + 1.7 * u, gy - 3.4 * u, 0.9 * u, 0.6 * u, "#2a1a10");
      c.save(); c.translate(x - 2.4 * u, gy - 2.7 * u); c.rotate(-0.9 + Math.sin(t * 13) * 0.5); rect(c, -0.4 * u, -2.2 * u, 0.8 * u, 2.4 * u, "#9a6a3a"); c.restore(); break;
    }
    case "slime": {
      const hop = Math.abs(Math.sin(t * 3)) * 1.5 * u, sy = 1 + 0.15 * Math.sin(t * 6);
      c.fillStyle = "rgba(70,230,120,.88)"; c.beginPath(); c.ellipse(x, gy - 2.1 * u * sy - hop, 2.8 * u, 2.2 * u * sy, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(x - 1.1 * u, gy - 3.2 * u * sy - hop, 0.7 * u, 0.4 * u, -0.5, 0, Math.PI * 2); c.fill();
      eye(x - 0.9 * u, gy - 2.3 * u * sy - hop); eye(x + 0.9 * u, gy - 2.3 * u * sy - hop); break;
    }
    case "owl": {
      const hy = -2.2 * u - Math.sin(t * 3) * 0.5 * u;
      c.fillStyle = "#6b4a2a"; c.beginPath(); c.ellipse(x, gy - 3 * u + hy, 2.4 * u, 3 * u, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#d9c3a0"; c.beginPath(); c.ellipse(x, gy - 2.4 * u + hy, 1.4 * u, 1.9 * u, 0, 0, Math.PI * 2); c.fill();
      for (const dx of [-0.9, 0.9]) { c.fillStyle = "#fff"; c.beginPath(); c.arc(x + dx * u, gy - 4.6 * u + hy, 0.9 * u, 0, Math.PI * 2); c.fill(); eye(x + dx * u, gy - 4.6 * u + hy, 0.4); }
      c.fillStyle = "#f2c14e"; c.beginPath(); c.moveTo(x - 0.4 * u, gy - 3.8 * u + hy); c.lineTo(x, gy - 3.1 * u + hy); c.lineTo(x + 0.4 * u, gy - 3.8 * u + hy); c.fill();
      for (const s of [-1, 1]) { c.save(); c.translate(x + s * 2.2 * u, gy - 3.6 * u + hy); c.rotate(s * Math.sin(t * 8) * 0.5); c.fillStyle = "#523a20"; c.beginPath(); c.ellipse(s * 0.8 * u, 0, 1 * u, 2.2 * u, 0, 0, Math.PI * 2); c.fill(); c.restore(); } break;
    }
    case "dragon": {
      const hy = -1.8 * u - Math.sin(t * 3) * 0.6 * u;
      for (const s of [-1, 1]) { c.save(); c.translate(x, gy - 3.6 * u + hy); c.rotate(s * (0.5 + Math.sin(t * 7) * 0.5)); c.fillStyle = "#ff7ab8";
        c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 3.6 * u, -2.6 * u); c.lineTo(s * 2.4 * u, 0.6 * u); c.closePath(); c.fill(); c.restore(); }
      c.fillStyle = "#7b4bd6"; c.beginPath(); c.ellipse(x, gy - 2.6 * u + hy, 2 * u, 2.4 * u, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + 1.2 * u, gy - 5 * u + hy, 1.5 * u, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#7b4bd6"; c.lineWidth = 0.9 * u; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 1.6 * u, gy - 1.4 * u + hy); c.quadraticCurveTo(x - 4 * u, gy - 1 * u + hy + Math.sin(t * 4) * u, x - 3.4 * u, gy - 3.6 * u + hy); c.stroke();
      eye(x + 1.7 * u, gy - 5.2 * u + hy);
      if (t % 3 < 0.5) { c.fillStyle = `hsl(${20 + Math.sin(t * 30) * 12},100%,58%)`; c.beginPath(); c.ellipse(x + 3.1 * u, gy - 4.7 * u + hy, 1.2 * u, 0.6 * u, 0, 0, Math.PI * 2); c.fill(); } break;
    }
    case "ghost": {
      const hy = -2.4 * u - Math.sin(t * 2.4) * 0.8 * u, gx = x + Math.sin(t * 1.5) * 0.5 * u;
      c.fillStyle = "rgba(240,245,255,.88)"; c.beginPath(); c.arc(gx, gy - 4.6 * u + hy, 2.4 * u, Math.PI, 0);
      c.lineTo(gx + 2.4 * u, gy - 1.4 * u + hy);
      for (let i = 0; i < 4; i++) c.quadraticCurveTo(gx + (1.8 - i * 1.2) * u, gy - (0.4 + Math.sin(t * 5 + i) * 0.4) * u + hy, gx + (1.2 - i * 1.2) * u, gy - 1.4 * u + hy);
      c.closePath(); c.fill(); eye(gx - 0.9 * u, gy - 4.5 * u + hy, 0.4); eye(gx + 0.9 * u, gy - 4.5 * u + hy, 0.4); break;
    }
    case "robot": {
      const hy = -2 * u - Math.sin(t * 3) * 0.5 * u;
      rect(c, x - 2 * u, gy - 3.8 * u + hy, 4 * u, 3.2 * u, "#9aa3b8"); rect(c, x - 1.6 * u, gy - 6.4 * u + hy, 3.2 * u, 2.4 * u, "#c3cadb");
      c.save(); c.shadowColor = "#5df2ff"; c.shadowBlur = 8; rect(c, x - 1.1 * u, gy - 5.6 * u + hy, 2.2 * u, 0.8 * u, "#5df2ff"); c.restore();
      rect(c, x - 0.15 * u, gy - 7.8 * u + hy, 0.3 * u, 1.4 * u, "#9aa3b8");
      c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 6)); rect(c, x - 0.5 * u, gy - 8.4 * u + hy, 1 * u, 0.8 * u, "#ff4b6b"); c.globalAlpha = 1;
      c.fillStyle = `hsl(${30 + Math.sin(t * 20) * 10},100%,60%)`; c.beginPath(); c.moveTo(x - 1 * u, gy - 0.6 * u + hy); c.lineTo(x, gy + 0.6 * u + hy + Math.sin(t * 20) * 0.4 * u); c.lineTo(x + 1 * u, gy - 0.6 * u + hy); c.fill(); break;
    }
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
  if (L.pack && !back) drawPack(c, L.pack, cx, bodyTop, u, t, false);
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
  if (L.pack && back) drawPack(c, L.pack, cx, bodyTop, u, t, true);

  const arm: [number, number, string][] = [[0, 6, sk.shirt], [6, 5, sk.skin]];
  limb(c, cx - 6 * u, shoulderY, em.lArm, arm, u, 4);
  limb(c, cx + 6 * u, shoulderY, em.rArm, arm, u, 4);
  if (L.hand) drawHand(c, L.hand, cx + 6 * u, shoulderY, em.rArm, u, t);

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

  if (L.pet) drawPet(c, L.pet, cx - 9 * u, gy, u, t);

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
