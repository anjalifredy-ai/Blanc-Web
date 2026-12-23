import type { Item } from "./catalog";

// Prices in Indian rupees. Edit the numbers here: the website and the payment server both read this file.
const BASE: Record<Item["rarity"], number> = { common: 49, rare: 99, epic: 199, legendary: 349 };
const MULT: Partial<Record<Item["cat"], number>> = { pets: 1.4, emotes: 0.8, hand: 1.1, pack: 1.1 };

export function priceInr(item: Item): number {
  const raw = BASE[item.rarity] * (MULT[item.cat] ?? 1);
  return Math.max(9, Math.round(raw / 10) * 10 - 1);
}
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
