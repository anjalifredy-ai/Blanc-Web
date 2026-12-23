import { HttpError, body, env, newCode, razorpayAuth, route, sb, validSignature } from "./_lib.js";

export default route(async (req) => {
  const b = body(req);
  const orderId = String(b.orderId ?? ""), paymentId = String(b.paymentId ?? ""), signature = String(b.signature ?? "");
  if (!orderId || !paymentId || !signature) throw new HttpError(400, "Missing payment details.");
  if (!validSignature(orderId, paymentId, signature, env("RAZORPAY_KEY_SECRET"))) throw new HttpError(400, "Payment signature is not valid.");

  const found = await sb(`blanc_orders?rzp_order_id=eq.${encodeURIComponent(orderId)}&select=*`);
  const row = found.rows[0];
  if (!row) throw new HttpError(404, "Order not found.");
  if (row.code) return { code: row.code, items: row.items, amount: row.amount_inr };

  // Make sure Razorpay really captured this payment for this order and amount.
  const p = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: razorpayAuth() } });
  const pay = (await p.json().catch(() => ({}))) as { status?: string; order_id?: string; amount?: number };
  if (!p.ok || pay.order_id !== orderId || pay.amount !== row.amount_inr * 100) throw new HttpError(400, "Payment does not match this order.");
  if (pay.status !== "captured") throw new HttpError(402, "Payment is not completed yet. Try again in a minute.");

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    const upd = await sb(`blanc_orders?rzp_order_id=eq.${encodeURIComponent(orderId)}&code=is.null`, {
      method: "PATCH", body: { code, status: "paid", rzp_payment_id: paymentId },
    });
    if (upd.status === 409) continue; // code collision: pick another
    if (upd.rows[0]?.code) return { code: upd.rows[0].code, items: row.items, amount: row.amount_inr };
    const again = await sb(`blanc_orders?rzp_order_id=eq.${encodeURIComponent(orderId)}&select=*`); // another request won the race
    if (again.rows[0]?.code) return { code: again.rows[0].code, items: row.items, amount: row.amount_inr };
  }
  throw new HttpError(500, "Could not create your code. Contact support with payment id " + paymentId);
});
