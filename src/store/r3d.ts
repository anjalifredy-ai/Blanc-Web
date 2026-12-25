// A tiny orthographic 3D box renderer for Canvas 2D. Boxes use real pixel textures (Minecraft skin layout).
export type V3 = [number, number, number];
export type M = number[]; // 3x4 row-major

export const I: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export function mul(a: M, b: M): M {
  const r: M = new Array(12).fill(0);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j];
    r[i * 4 + 3] = a[i * 4] * b[3] + a[i * 4 + 1] * b[7] + a[i * 4 + 2] * b[11] + a[i * 4 + 3];
  }
  return r;
}
export const chain = (...ms: M[]): M => ms.reduce((a, b) => mul(a, b));
export const T = (x: number, y: number, z: number): M => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
export const RX = (a: number): M => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
export const RY = (a: number): M => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; };
export const RZ = (a: number): M => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
export const SC = (x: number, y: number, z: number): M => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0];
export const ap = (m: M, p: V3): V3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
export const rot = (m: M, p: V3): V3 => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[4] * p[0] + m[5] * p[1] + m[6] * p[2], m[8] * p[0] + m[9] * p[1] + m[10] * p[2]];

export interface FaceFill { img?: CanvasImageSource; r?: [number, number, number, number]; color?: string }
export interface BoxFaces { top?: FaceFill; bottom?: FaceFill; right?: FaceFill; front?: FaceFill; left?: FaceFill; back?: FaceFill; all?: FaceFill }
export interface Opts { alpha?: number; emissive?: boolean; outline?: boolean }

type Ctx = CanvasRenderingContext2D;
const LIGHT: V3 = (() => { const l: V3 = [-0.35, 0.85, 0.6]; const n = Math.hypot(...l); return [l[0] / n, l[1] / n, l[2] / n]; })();

export class Scene {
  items: { z: number; draw: () => void }[] = [];
  constructor(public ctx: Ctx, public Rc: M, public s: number, public cx: number, public cy: number) {}

  scr(p: V3): V3 { const c = ap(this.Rc, p); return [this.cx + this.s * c[0], this.cy - this.s * c[1], c[2]]; }
  add(z: number, draw: () => void) { this.items.push({ z, draw }); }

  /** Box from (x0,y0,z0) to (x1,y1,z1) in local space. +x = character's left, +y up, +z front. */
  box(m: M, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, faces: BoxFaces, o: Opts = {}) {
    const defs: { k: keyof BoxFaces; n: V3; tl: V3; tr: V3; bl: V3 }[] = [
      { k: "front", n: [0, 0, 1], tl: [x0, y1, z1], tr: [x1, y1, z1], bl: [x0, y0, z1] },
      { k: "back", n: [0, 0, -1], tl: [x1, y1, z0], tr: [x0, y1, z0], bl: [x1, y0, z0] },
      { k: "right", n: [-1, 0, 0], tl: [x0, y1, z0], tr: [x0, y1, z1], bl: [x0, y0, z0] },
      { k: "left", n: [1, 0, 0], tl: [x1, y1, z1], tr: [x1, y1, z0], bl: [x1, y0, z1] },
      { k: "top", n: [0, 1, 0], tl: [x0, y1, z0], tr: [x1, y1, z0], bl: [x0, y1, z1] },
      { k: "bottom", n: [0, -1, 0], tl: [x0, y0, z1], tr: [x1, y0, z1], bl: [x0, y0, z0] },
    ];
    for (const d of defs) {
      const nc = rot(this.Rc, rot(m, d.n));
      if (nc[2] <= 0.001) continue;
      const fill = faces[d.k] ?? faces.all;
      if (!fill) continue;
      const tl = this.scr(ap(m, d.tl)), tr = this.scr(ap(m, d.tr)), bl = this.scr(ap(m, d.bl));
      const br: V3 = [tr[0] + bl[0] - tl[0], tr[1] + bl[1] - tl[1], tr[2] + bl[2] - tl[2]];
      const z = (tl[2] + tr[2] + bl[2] + br[2]) / 4;
      const shade = o.emissive ? 1 : 0.6 + 0.4 * Math.max(0, nc[0] * LIGHT[0] + nc[1] * LIGHT[1] + nc[2] * LIGHT[2]);
      this.add(z, () => this.face(tl, tr, bl, br, fill, shade, o));
    }
  }

  /** A flat double-sided quad given by three world points: p00 (TL), p10 (TR), p01 (BL). */
  quad(p00: V3, p10: V3, p01: V3, fill: FaceFill, o: Opts = {}) {
    const tl = this.scr(p00), tr = this.scr(p10), bl = this.scr(p01);
    const br: V3 = [tr[0] + bl[0] - tl[0], tr[1] + bl[1] - tl[1], tr[2] + bl[2] - tl[2]];
    const e1: V3 = [p10[0] - p00[0], p10[1] - p00[1], p10[2] - p00[2]], e2: V3 = [p01[0] - p00[0], p01[1] - p00[1], p01[2] - p00[2]];
    let n: V3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const len = Math.hypot(...n) || 1; n = [n[0] / len, n[1] / len, n[2] / len];
    const nc = rot(this.Rc, n);
    const facing = Math.abs(nc[0] * LIGHT[0] + nc[1] * LIGHT[1] + nc[2] * LIGHT[2]);
    const shade = o.emissive ? 1 : 0.55 + 0.45 * facing;
    const z = (tl[2] + tr[2] + bl[2] + br[2]) / 4;
    this.add(z, () => this.face(tl, tr, bl, br, fill, shade, o));
  }

  poly(pts: V3[], o: { fill?: string; stroke?: string; width?: number; alpha?: number; glow?: string; closed?: boolean; z?: number }) {
    const sp = pts.map((p) => this.scr(p));
    const z = o.z ?? sp.reduce((a, p) => a + p[2], 0) / sp.length;
    this.add(z, () => {
      const c = this.ctx; c.save(); c.globalAlpha = o.alpha ?? 1;
      c.beginPath(); sp.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (o.closed !== false) c.closePath();
      if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = 10; }
      if (o.fill) { c.fillStyle = o.fill; c.fill(); }
      if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = (o.width ?? 1) * this.s * 0.3; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); }
      c.restore();
    });
  }

  glow(p: V3, radius: number, color: string, alpha = 1) {
    const sp = this.scr(p), r = radius * this.s;
    this.add(sp[2] + 0.01, () => {
      const c = this.ctx; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = alpha;
      const g = c.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], r);
      g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.beginPath(); c.arc(sp[0], sp[1], r, 0, Math.PI * 2); c.fill(); c.restore();
    });
  }

  /** A teardrop flame drawn facing the camera. */
  flame(p: V3, w: number, h: number, hue: number, seed: number, t: number) {
    const sp = this.scr(p), ww = w * this.s, hh = h * this.s;
    this.add(sp[2] + 0.02, () => {
      const c = this.ctx; c.save();
      for (let i = 0; i < 3; i++) {
        const k = 1 - i * 0.27, fl = Math.sin(t * 12 + seed + i * 2);
        c.fillStyle = `hsl(${hue + i * 14},100%,${50 + i * 9 + fl * 4}%)`;
        c.beginPath(); c.moveTo(sp[0] - ww * k, sp[1]);
        c.quadraticCurveTo(sp[0] - ww * 0.4 * k, sp[1] - hh * 0.5 * k, sp[0] + fl * ww * 0.3, sp[1] - hh * k * (1 + fl * 0.12));
        c.quadraticCurveTo(sp[0] + ww * 0.4 * k, sp[1] - hh * 0.5 * k, sp[0] + ww * k, sp[1]);
        c.quadraticCurveTo(sp[0], sp[1] + ww * 0.5 * k, sp[0] - ww * k, sp[1]); c.fill();
      }
      c.restore();
    });
  }

  private face(tl: V3, tr: V3, bl: V3, br: V3, fill: FaceFill, shade: number, o: Opts) {
    const c = this.ctx; c.save();
    c.globalAlpha = o.alpha ?? 1;
    const cx = (tl[0] + tr[0] + bl[0] + br[0]) / 4, cy = (tl[1] + tr[1] + bl[1] + br[1]) / 4;
    const grow = (p: V3): [number, number] => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * 0.6, p[1] + (dy / l) * 0.6]; };
    const a = grow(tl), b = grow(tr), d = grow(br), e = grow(bl);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
    if (fill.img && fill.r) {
      const [u, v, w, h] = fill.r;
      c.fillStyle = "#222"; c.fill();
      c.save(); c.clip();
      const base = c.getTransform();
      c.setTransform(base.multiply(new DOMMatrix([(tr[0] - tl[0]) / w, (tr[1] - tl[1]) / w, (bl[0] - tl[0]) / h, (bl[1] - tl[1]) / h, tl[0], tl[1]])));
      c.imageSmoothingEnabled = false;
      c.drawImage(fill.img, u, v, w, h, 0, 0, w, h);
      c.restore();
    } else { c.fillStyle = fill.color ?? "#888"; c.fill(); }
    if (shade < 1) { c.fillStyle = `rgba(0,0,0,${Math.min(0.5, 1 - shade)})`; c.fill(); }
    if (o.outline) { c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 0.7; c.stroke(); }
    c.restore();
  }

  flush() {
    this.items.sort((p, q) => p.z - q.z);
    for (const it of this.items) it.draw();
    this.items = [];
  }
}

// ---------- textures ----------
const cache = new Map<string, HTMLCanvasElement>();
export function mkCanvas(w: number, h: number): HTMLCanvasElement { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

let pc: CanvasRenderingContext2D | null = null;
export function parse(hex: string): [number, number, number] {
  if (!hex.startsWith("#")) {
    pc ??= mkCanvas(1, 1).getContext("2d", { willReadFrequently: true })!;
    pc.clearRect(0, 0, 1, 1); pc.fillStyle = hex; pc.fillRect(0, 0, 1, 1);
    const d = pc.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]];
  }
  const h = hex.replace("#", ""); const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}
export function tone(hex: string, k: number): string { const [r, g, b] = parse(hex); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(r)},${f(g)},${f(b)})`; }

/** A small pixel-noise texture of one colour: gives boxes a hand-painted pixel look. */
export function solid(hex: string, amount = 0.1): FaceFill {
  const key = "s" + hex + amount;
  let c = cache.get(key);
  if (!c) {
    c = mkCanvas(16, 16); const x = c.getContext("2d")!;
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { x.fillStyle = tone(hex, 1 - amount / 2 + rnd(i * 31 + j * 7 + hex.length) * amount); x.fillRect(i, j, 1, 1); }
    cache.set(key, c);
  }
  return { img: c, r: [0, 0, 16, 16] };
}
