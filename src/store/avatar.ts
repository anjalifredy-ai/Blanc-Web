import type { Loadout } from "./catalog";
import { Scene, chain, T, RX, RY, RZ, SC, mkCanvas, type M, type BoxFaces, type V3, ap } from "./r3d.js";
import { skinCanvas, skinAccent, skinFx } from "./skins.js";
import { drawCape, drawWings, drawHead, drawChest, drawHand, drawPack, drawPet, type Rig } from "./cosmetics.js";

type Ctx = CanvasRenderingContext2D;
const hash = (n: number) => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };

interface Pose { lArmX: number; rArmX: number; lArmZ: number; rArmZ: number; lLeg: number; rLeg: number; lift: number; spin: number; sway: number; headX: number; headY: number; scale: number; flip: number }

function poseFor(e: string | undefined, t: number): Pose {
  const p: Pose = { lArmX: Math.sin(t * 1.5) * 0.05, rArmX: -Math.sin(t * 1.5) * 0.05, lArmZ: 0.06, rArmZ: -0.06, lLeg: 0, rLeg: 0, lift: 0, spin: 0, sway: 0, headX: Math.sin(t * 1.2) * 0.03, headY: Math.sin(t * 0.8) * 0.08, scale: 1, flip: 0 };
  switch (e) {
    case "wave": p.rArmZ = -2.7; p.rArmX = Math.sin(t * 9) * 0.45; p.headY = 0.2; break;
    case "dance": { const b = Math.sin(t * 6); p.lift = Math.abs(b) * 1.6; p.lArmZ = 2.4 + Math.sin(t * 6) * 0.4; p.rArmZ = -2.4 + Math.sin(t * 6 + Math.PI) * 0.4; p.lArmX = Math.sin(t * 3) * 0.6; p.rArmX = -Math.sin(t * 3) * 0.6; p.lLeg = b * 0.5; p.rLeg = -b * 0.5; p.sway = b * 0.1; p.headY = b * 0.3; p.spin = Math.sin(t * 1.5) * 0.6; break; }
    case "spin": p.spin = t * 5; p.lArmZ = 1.45; p.rArmZ = -1.45; p.lift = 0.6; break;
    case "flex": { const f = 1 + Math.sin(t * 5) * 0.04; p.lArmZ = 1.9; p.rArmZ = -1.9; p.lArmX = -0.2; p.rArmX = -0.2; p.lLeg = -0.12; p.rLeg = 0.12; p.scale = f; p.headX = -0.1; break; }
    case "float": p.lift = 6 + Math.sin(t * 2) * 1.2; p.lArmZ = 0.7; p.rArmZ = -0.7; p.lLeg = 0.15; p.rLeg = -0.1; p.spin = Math.sin(t * 0.9) * 0.9; p.headX = 0.1; break;
    case "headbang": { const b = Math.sin(t * 10); p.headX = b * 0.6; p.lift = Math.abs(b) * 0.5; p.lArmZ = 0.5; p.rArmZ = -0.5; p.lArmX = -0.4 + b * 0.3; p.rArmX = -0.4 - b * 0.3; p.lLeg = 0.1; p.rLeg = -0.1; break; }
    case "backflip": { const ph = (t % 1.3) / 1.3; p.flip = -ph * Math.PI * 2; p.lift = Math.sin(ph * Math.PI) * 11; p.lArmZ = 2.6; p.rArmZ = -2.6; p.lLeg = -0.3; p.rLeg = 0.3; p.headY = 0; break; }
    case "e_robot": { const st = (a: number) => Math.round(Math.sin(a) * 2) / 2; p.lArmX = st(t * 3) * 1.1; p.rArmX = -st(t * 3) * 1.1; p.lArmZ = 0.1; p.rArmZ = -0.1; p.lLeg = st(t * 3) * 0.5; p.rLeg = -st(t * 3) * 0.5; p.headY = st(t * 1.5) * 0.8; p.spin = Math.round(t * 1.2) * 0.8; break; }
    case "superman": p.flip = -1.35; p.lift = 5 + Math.sin(t * 2) * 1.2; p.lArmX = -3.1; p.rArmX = -3.1; p.lArmZ = 0.12; p.rArmZ = -0.12; p.lLeg = 0.15; p.rLeg = -0.1; p.headX = 1.2; p.spin = Math.sin(t * 0.8) * 0.5; break;
    case "bow": { const k = 0.5 - 0.5 * Math.cos(t * 1.6); p.flip = 0.95 * k; p.headX = 0.2 * k; p.lArmX = 0.3 * k; p.rArmX = 0.3 * k; break; }
    case "kick": { const k = Math.max(0, Math.sin(t * 5)); p.rLeg = -1.5 * k; p.lift = k * 1.2; p.lArmZ = 1.1; p.rArmZ = -1.1; p.lArmX = 0.3; p.rArmX = -0.8 * k; p.sway = 0; break; }
    case "moonwalk": { p.sway = Math.sin(t * 2) * 3; p.lLeg = Math.sin(t * 8) * 0.6; p.rLeg = -Math.sin(t * 8) * 0.6; p.lArmX = -0.6; p.rArmX = 0.6; p.lArmZ = 0.3; p.rArmZ = -0.3; p.headY = -0.3; break; }
    case "floss": { const b = Math.sin(t * 7); p.sway = b * 2; p.lArmX = -1.1 * b; p.rArmX = -1.1 * b; p.lArmZ = 0.2; p.rArmZ = -0.2; p.lLeg = b * 0.2; p.rLeg = b * 0.2; p.lift = 0.3; break; }
    case "victory": { const j = Math.abs(Math.sin(t * 4)); p.lift = j * 7; p.lArmZ = 2.9; p.rArmZ = -2.9; p.lLeg = -j * 0.5; p.rLeg = j * 0.5; p.headX = -0.2; break; }
  }
  return p;
}

const uv = (cv: HTMLCanvasElement, ox: number, oy: number, w: number, h: number, d: number): BoxFaces => ({
  front: { img: cv, r: [ox + d, oy + d, w, h] }, back: { img: cv, r: [ox + d + w + d, oy + d, w, h] },
  right: { img: cv, r: [ox, oy + d, d, h] }, left: { img: cv, r: [ox + d + w, oy + d, d, h] },
  top: { img: cv, r: [ox + d, oy, w, d] }, bottom: { img: cv, r: [ox + d + w, oy, w, d] },
});

let scratch: HTMLCanvasElement | null = null;
void mkCanvas; void SC; void ap;

/** yaw: extra turntable rotation (radians). */
export function drawAvatar(c: Ctx, w: number, h: number, t: number, L: Loadout, yawExtra = 0) {
  c.clearRect(0, 0, w, h);
  void scratch;
  const pose = poseFor(L.emote, t);
  const yawBase = L.back ? Math.PI : 0.5;
  const yaw = yawBase + yawExtra + pose.spin;
  const sc = Math.min(h / 46, w / 40);
  const Rc = chain(RX(0.16), RY(yaw));
  const s = new Scene(c, Rc, sc, w / 2, h * 0.88 - (pose.lift * 0) * sc);
  const cv = skinCanvas(L.skin);
  const acc = skinAccent(L.skin), fx = skinFx(L.skin);

  // ground
  const g0 = s.scr([0, 0, 0]);
  const gg = c.createRadialGradient(g0[0], g0[1], 0, g0[0], g0[1], 11 * sc);
  gg.addColorStop(0, `rgba(124,58,237,${0.4 - Math.min(pose.lift / 30, 0.2)})`); gg.addColorStop(1, "rgba(124,58,237,0)");
  c.fillStyle = gg; c.beginPath(); c.ellipse(g0[0], g0[1], 11 * sc, 11 * sc * Math.sin(0.16 + 0.05), 0, 0, Math.PI * 2); c.fill();
  if (L.emote === "float") { const ring: V3[] = []; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; ring.push([Math.cos(a) * (6 + Math.sin(t * 3)), 0, Math.sin(a) * (6 + Math.sin(t * 3))]); } s.poly(ring, { stroke: "#37f2ff", width: 1.1, glow: "#37f2ff", alpha: 0.7, z: -50 }); }

  const root: M = chain(T(pose.sway, pose.lift, 0), T(0, 16, 0), RX(pose.flip), T(0, -16, 0), SC(pose.scale, pose.scale, pose.scale));
  const torso = root;
  const headM = chain(root, T(0, 24, 0), RY(pose.headY), RX(pose.headX));
  const armP = (sd: number, ax: number, az: number): M => chain(root, T(sd * 6, 22, 0), RZ(az), RX(ax));
  const lArm = armP(1, pose.lArmX, pose.lArmZ);
  let rx = pose.rArmX;
  if (L.hand && !L.emote) rx = -0.9 + Math.sin(t * 2) * 0.1;
  const rArm = armP(-1, rx, pose.rArmZ);
  const rig: Rig = { s, t, root, head: headM, torso, rArm, lArm, rAng: rx, back: !!L.back };
  const moving = L.emote ? 0.8 : 0;

  // body parts
  s.box(chain(root, T(-2, 12, 0), RX(pose.rLeg)), -2, -12, -2, 2, 0, 2, uv(cv, 0, 16, 4, 12, 4));
  s.box(chain(root, T(2, 12, 0), RX(pose.lLeg)), -2, -12, -2, 2, 0, 2, uv(cv, 16, 48, 4, 12, 4));
  s.box(torso, -4, 12, -2, 4, 24, 2, uv(cv, 16, 16, 8, 12, 4));
  s.box(lArm, -2, -10, -2, 2, 2, 2, uv(cv, 32, 48, 4, 12, 4));
  s.box(rArm, -2, -10, -2, 2, 2, 2, uv(cv, 40, 16, 4, 12, 4));
  s.box(headM, -4, 0, -4, 4, 8, 4, uv(cv, 0, 0, 8, 8, 8));

  // skin effects
  if (fx === "scan") { const y = 12 + ((t * 7) % 16); s.box(torso, -4.05, y, -2.05, 4.05, y + 1.2, 2.05, { all: { color: acc } }, { emissive: true, alpha: 0.45 }); }
  if (fx === "pulse") s.glow([0, 16 + pose.lift, 0], 15, acc, 0.14 + 0.1 * Math.sin(t * 3));

  if (L.cape) drawCape(rig, L.cape, moving);
  if (L.pack) drawPack(rig, L.pack);
  if (L.wings) drawWings(rig, L.wings);
  if (L.chest) drawChest(rig, L.chest);
  if (L.head) drawHead(rig, L.head);
  if (L.hand) drawHand(rig, L.hand);
  if (L.pet) drawPet(rig, L.pet, chain(T(-11, 0, 4), RY(0.5), SC(1.5, 1.5, 1.5)));

  s.flush();

  if (L.emote === "flex") {
    c.fillStyle = "#fff2a8"; c.font = `${Math.round(sc * 3)}px sans-serif`; c.textAlign = "center";
    for (let i = 0; i < 5; i++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i * 1.3)); c.fillText("✦", w / 2 + (hash(i) * 2 - 1) * 13 * sc, h * 0.88 - (6 + hash(i + 7) * 28) * sc); }
    c.globalAlpha = 1;
  }
  if (L.emote === "victory") {
    for (let i = 0; i < 18; i++) {
      const x = w / 2 + (hash(i) * 2 - 1) * 14 * sc, y = h * 0.88 - 44 * sc + ((t * 5 + hash(i + 9) * 10) % 10) * 4.6 * sc;
      c.fillStyle = `hsl(${(i * 47) % 360},90%,60%)`; c.fillRect(x, y, sc * 1.1, sc * 1.1);
    }
  }
}
