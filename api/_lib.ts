import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { ITEMS } from "../src/store/catalog.js";
import { priceInr } from "../src/store/prices.js";
import { WORDS } from "./_words.js";

export interface Req { method?: string; body?: unknown }
export interface Res { status(code: number): Res; json(body: unknown): void; setHeader(name: string, value: string): void }

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new HttpError(503, "Payments are not set up yet.");
  return v;
}

export function body(req: Req): Record<string, unknown> {
  let b: unknown = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
}

/** Wraps a handler: POST only, JSON errors. */
export function route(fn: (req: Req) => Promise<unknown>) {
  return async (req: Req, res: Res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") { res.status(405).json({ error: "Use POST." }); return; }
    try { res.status(200).json(await fn(req)); }
    catch (e) {
      if (e instanceof HttpError) res.status(e.status).json({ error: e.message });
      else res.status(500).json({ error: "Server error." });
    }
  };
}

/** Looks up ids on the server and sums the price in paise. Never trusts a price from the browser. */
export function priceOf(ids: unknown): { ids: string[]; paise: number } {
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 40) throw new HttpError(400, "Pick 1 to 40 items.");
  const unique = [...new Set(ids.map(String))];
  let rupees = 0;
  for (const id of unique) {
    const item = ITEMS.find((i) => i.id === id);
    if (!item) throw new HttpError(400, "Unknown item: " + id);
    rupees += priceInr(item);
  }
  return { ids: unique, paise: rupees * 100 };
}

export function newCode(): string {
  return Array.from({ length: 10 }, () => WORDS[randomInt(WORDS.length)]).join("-");
}
export const normCode = (s: string) => s.toLowerCase().split(/[^a-z]+/).filter(Boolean).join("-");

export function validSignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(orderId + "|" + paymentId).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export interface OrderRow {
  id: string; rzp_order_id: string; rzp_payment_id: string | null; items: string[]; amount_inr: number;
  status: string; code: string | null; redeemed_by: string | null;
}

export async function sb(path: string, init: { method?: string; body?: unknown } = {}): Promise<{ status: number; rows: OrderRow[] }> {
  const url = env("SUPABASE_URL").replace(/\/$/, ""), key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(`${url}/rest/v1/${path}`, {
    method: init.method ?? "GET",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const text = await r.text();
  let rows: OrderRow[] = [];
  try { const j = JSON.parse(text); rows = Array.isArray(j) ? j : []; } catch { rows = []; }
  return { status: r.status, rows };
}

export function razorpayAuth(): string {
  return "Basic " + Buffer.from(env("RAZORPAY_KEY_ID") + ":" + env("RAZORPAY_KEY_SECRET")).toString("base64");
}
