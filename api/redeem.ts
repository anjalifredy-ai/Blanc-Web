import { HttpError, body, normCode, route, sb } from "./_lib.js";

/** Used by Blanc Launcher: POST { code, player } -> { items }. A code binds to the first player that redeems it. */
export default route(async (req) => {
  const b = body(req);
  const code = normCode(String(b.code ?? "")), player = String(b.player ?? "").trim().slice(0, 64);
  if (code.split("-").length !== 10) throw new HttpError(400, "A code has 10 words.");
  if (!player) throw new HttpError(400, "Missing player.");
  const found = await sb(`blanc_orders?code=eq.${encodeURIComponent(code)}&select=*`);
  const row = found.rows[0];
  if (!row || row.status !== "paid") throw new HttpError(404, "That code is not valid.");
  if (row.redeemed_by && row.redeemed_by !== player) throw new HttpError(409, "That code was already used by another account.");
  if (!row.redeemed_by) {
    await sb(`blanc_orders?code=eq.${encodeURIComponent(code)}&redeemed_by=is.null`, { method: "PATCH", body: { redeemed_by: player, redeemed_at: new Date().toISOString() } });
  }
  return { items: row.items };
});
