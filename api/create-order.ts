import { HttpError, body, env, priceOf, razorpayAuth, route, sb } from "./_lib.js";

export default route(async (req) => {
  const { ids, paise } = priceOf(body(req).items);
  const r = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: razorpayAuth(), "Content-Type": "application/json" },
    body: JSON.stringify({ amount: paise, currency: "INR", receipt: "blanc-" + Date.now(), notes: { items: ids.join(",").slice(0, 250) } }),
  });
  const order = (await r.json().catch(() => ({}))) as { id?: string };
  if (!r.ok || !order.id) throw new HttpError(502, "Could not start the payment. Please try again.");
  const saved = await sb("blanc_orders", { method: "POST", body: { rzp_order_id: order.id, items: ids, amount_inr: paise / 100 } });
  if (saved.status >= 300) throw new HttpError(502, "Could not save the order. Please try again.");
  return { orderId: order.id, amount: paise, keyId: env("RAZORPAY_KEY_ID") };
});
