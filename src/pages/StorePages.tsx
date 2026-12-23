import { useState } from "react";
import Avatar from "../components/Avatar";
import AdSlot from "../components/AdSlot";
import { CATS, byCat, findItem, type Item, type Loadout } from "../store/catalog";
import { priceInr, rupees } from "../store/prices";
import { useCart } from "../store/cart";
import type { Page } from "../data";

type Go = (p: Page, param?: string) => void;

export function previewFor(i: Item): Loadout {
  switch (i.cat) {
    case "skins": return { skin: i.id };
    case "capes": return { skin: "classic", cape: i.id, back: true };
    case "wings": return { skin: "classic", wings: i.id, back: true };
    case "head": return { skin: "classic", head: i.id };
    case "chest": return { skin: "classic", chest: i.id };
    case "hand": return { skin: "classic", hand: i.id };
    case "pack": return { skin: "classic", pack: i.id, back: true };
    case "pets": return { skin: "classic", pet: i.id };
    default: return { skin: "classic", emote: i.id };
  }
}

const ABOUT: Record<Item["cat"], string[]> = {
  skins: ["A full character look with its own colours and glow.", "Animated detail: a scanning light or pulsing outline.", "Mix it with any cape, wings, hat or pet."],
  capes: ["An animated cape that flows as you move.", "Looks best from behind.", "Works together with wings, packs and hats."],
  wings: ["Large animated wings that flap.", "Sit on your back, so they replace a back item.", "Look great with a plain skin."],
  head: ["Headwear that sits on top of any skin.", "Animated glow, flames or sparkle.", "Can be worn with every other slot."],
  chest: ["A chest piece worn over your skin.", "Animated core, light or shimmer.", "Shows from the front."],
  hand: ["Held in your right hand.", "Glows, flickers or swings as you move.", "Works with every emote."],
  pack: ["Worn on your back.", "Some pieces have real animated flames or waving cloth.", "Shows best from behind."],
  pets: ["A companion that walks beside you.", "Has its own idle animation.", "Mix it with any look."],
  emotes: ["An animated emote you can play any time.", "Moves your whole character.", "Pairs with every cosmetic."],
};

function Price({ n }: { n: number }) { return <span className="price"><sup>₹</sup>{n.toLocaleString("en-IN")}</span>; }

export function ItemPage({ id, go }: { id: string; go: Go }) {
  const item = findItem(id);
  const { add, cart, owned, setCheckout } = useCart();
  const [view, setView] = useState<"front" | "back" | "emote">(item && ["capes", "wings", "pack"].includes(item.cat) ? "back" : "front");
  if (!item) return <section className="wrap section page"><h1 className="h1">Item not found</h1><button className="btn ghost" onClick={() => go("store")}>Back to store</button></section>;
  const base = previewFor(item);
  const L: Loadout = view === "emote" ? { ...base, back: false, emote: "dance" } : { ...base, back: view === "back" };
  const price = priceInr(item);
  const inCart = cart.includes(item.id);
  const own = owned.has(item.id);
  const cat = CATS.find((c) => c.id === item.cat);
  const more = byCat(item.cat).filter((x) => x.id !== item.id).slice(0, 6);
  const buyNow = () => { setCheckout([item.id]); go("checkout"); };
  const views: ["front" | "back" | "emote", string][] = item.cat === "emotes" ? [["front", "Preview"], ["back", "Back"]] : [["front", "Front"], ["back", "Back"], ["emote", "Dancing"]];
  return (
    <section className="wrap section page">
      <div className="crumbs"><a href="#/store" onClick={() => go("store")}>Store</a> › <span>{cat?.label}</span> › <b>{item.name}</b></div>
      <div className="pdp">
        <div className="pdp-gallery">
          <div className="pdp-thumbs">
            {views.map(([v, label]) => (
              <button key={v} className={view === v ? "on" : ""} onClick={() => setView(v)} aria-label={label}>
                <Avatar L={v === "emote" ? { ...base, back: false, emote: "dance" } : { ...base, back: v === "back" }} className="thumb" />
                <small>{label}</small>
              </button>
            ))}
          </div>
          <div className={`pdp-stage r-${item.rarity}`}><Avatar L={L} live className="pdp-canvas" /></div>
        </div>

        <div className="pdp-info">
          <span className={`rar-pill r-${item.rarity}`}>{item.rarity}</span>
          <h1>{item.name}</h1>
          <p className="muted">{item.desc}</p>
          <hr />
          <div className="pdp-price"><Price n={price} /><small>Digital item · one-time purchase</small></div>
          <h3>About this item</h3>
          <ul className="ticks">{ABOUT[item.cat].map((t) => <li key={t}>{t}</li>)}</ul>
          <table className="spec">
            <tbody>
              <tr><th>Type</th><td>{cat?.label}</td></tr>
              <tr><th>Rarity</th><td style={{ textTransform: "capitalize" }}>{item.rarity}</td></tr>
              <tr><th>Animated</th><td>Yes</td></tr>
              <tr><th>Delivery</th><td>Instant 10-word redeem code</td></tr>
              <tr><th>Works in</th><td>Blanc Launcher (redeem option arriving next)</td></tr>
            </tbody>
          </table>
        </div>

        <aside className="buybox bar">
          <Price n={price} />
          <p className="deliv">⚡ <b>Instant delivery.</b> After payment you get a 10-word code. Enter it in Blanc Launcher to unlock this item.</p>
          {own ? <div className="owned">✓ You own this item</div> : (
            <>
              <button className="btn atc" onClick={() => add(item.id)} disabled={inCart}>{inCart ? "✓ In cart" : "Add to cart"}</button>
              {inCart && <button className="btn ghost wide" onClick={() => go("cart")}>Go to cart</button>}
              <button className="btn buy" onClick={buyNow}>Buy now</button>
            </>
          )}
          <ul className="secure"><li>🔒 Secure payment</li><li>🎮 Works with your Blanc account</li><li>♻️ Code works on your device after redeem</li></ul>
        </aside>
      </div>

      {more.length > 0 && (
        <>
          <h2 className="h2">More {cat?.label.toLowerCase()}</h2>
          <div className="items rowscroll">
            {more.map((i) => <ProductCard key={i.id} item={i} go={go} />)}
          </div>
        </>
      )}
      <AdSlot />
    </section>
  );
}

export function ProductCard({ item, go, onTry }: { item: Item; go: Go; onTry?: () => void }) {
  const { add, cart, owned } = useCart();
  const inCart = cart.includes(item.id);
  return (
    <div className={`item pcard r-${item.rarity}`}>
      <button className="item-hit" onClick={() => go("item", item.id)}>
        <Avatar L={previewFor(item)} className="item-canvas" />
        <div className="item-info">
          <span className="rar">{item.rarity}</span>
          <b>{item.name}</b>
          <small>{item.desc}</small>
          <Price n={priceInr(item)} />
        </div>
      </button>
      <div className="pcard-actions">
        {owned.has(item.id) ? <span className="own-tag">Owned</span> : (
          <button className="btn atc sm" onClick={() => add(item.id)} disabled={inCart}>{inCart ? "In cart" : "Add to cart"}</button>
        )}
        {onTry && <button className="chip" onClick={onTry}>Try on</button>}
      </div>
    </div>
  );
}

export function CartPage({ go }: { go: Go }) {
  const { cart, remove, clear, setCheckout } = useCart();
  const items = cart.map(findItem).filter((x): x is Item => !!x);
  const total = items.reduce((s, i) => s + priceInr(i), 0);
  return (
    <section className="wrap section page">
      <h1 className="h1">Your cart</h1>
      {items.length === 0 ? (
        <div className="card empty"><h3>Your cart is empty</h3><p>Find something you like in the store.</p><button className="btn primary" onClick={() => go("store")}>Browse the store</button></div>
      ) : (
        <div className="cartgrid">
          <div className="cartlist">
            {items.map((i) => (
              <div key={i.id} className="cartrow">
                <button className="cart-ico" onClick={() => go("item", i.id)}><Avatar L={previewFor(i)} className="thumb" /></button>
                <div className="cart-t"><b>{i.name}</b><small className={`rar-pill r-${i.rarity}`}>{i.rarity}</small><button className="link" onClick={() => remove(i.id)}>Remove</button></div>
                <Price n={priceInr(i)} />
              </div>
            ))}
            <button className="link" onClick={clear}>Clear cart</button>
          </div>
          <aside className="buybox">
            <p>Subtotal ({items.length} item{items.length > 1 ? "s" : ""})</p>
            <Price n={total} />
            <button className="btn buy" onClick={() => { setCheckout(items.map((i) => i.id)); go("checkout"); }}>Proceed to checkout</button>
            <button className="btn ghost wide" onClick={() => go("store")}>Continue shopping</button>
          </aside>
        </div>
      )}
    </section>
  );
}

declare global { interface Window { Razorpay?: new (o: Record<string, unknown>) => { open: () => void } } }

function loadRazorpay(): Promise<void> {
  return new Promise((res, rej) => {
    if (window.Razorpay) return res();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => res(); s.onerror = () => rej(new Error("Could not load the payment window."));
    document.head.appendChild(s);
  });
}

export function CheckoutPage({ go }: { go: Go }) {
  const { cart, checkout, clear, addOrder } = useCart();
  const ids = checkout.length ? checkout : cart;
  const items = ids.map(findItem).filter((x): x is Item => !!x);
  const total = items.reduce((s, i) => s + priceInr(i), 0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [agree, setAgree] = useState(false);

  const pay = async () => {
    setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: items.map((i) => i.id) }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Payments are not available yet. Please try again soon.");
      await loadRazorpay();
      if (!window.Razorpay) throw new Error("Payment window not available.");
      const rz = new window.Razorpay({
        key: d.keyId, amount: d.amount, currency: "INR", name: "Blanc Studios", description: `${items.length} cosmetic item${items.length > 1 ? "s" : ""}`,
        order_id: d.orderId, theme: { color: "#7c3aed" },
        handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const v = await fetch("/api/verify-payment", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId: resp.razorpay_order_id, paymentId: resp.razorpay_payment_id, signature: resp.razorpay_signature }) });
            const vd = await v.json().catch(() => ({}));
            if (!v.ok) throw new Error(vd.error || "Payment received but we could not confirm it. Contact us with your payment id: " + resp.razorpay_payment_id);
            addOrder({ id: resp.razorpay_order_id, items: vd.items, amount: vd.amount, code: vd.code, date: new Date().toISOString() });
            if (!checkout.length || checkout.length === cart.length) clear();
            go("success", resp.razorpay_order_id);
          } catch (e) { setErr(e instanceof Error ? e.message : "Verification failed."); setBusy(false); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.open();
    } catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong."); setBusy(false); }
  };

  if (!items.length) return <section className="wrap section page"><h1 className="h1">Checkout</h1><div className="card empty"><p>Nothing to check out.</p><button className="btn primary" onClick={() => go("store")}>Browse the store</button></div></section>;
  return (
    <section className="wrap section page">
      <h1 className="h1">Checkout</h1>
      <div className="cartgrid">
        <div className="cartlist">
          <h3>Review items</h3>
          {items.map((i) => (
            <div key={i.id} className="cartrow">
              <div className="cart-ico"><Avatar L={previewFor(i)} className="thumb" /></div>
              <div className="cart-t"><b>{i.name}</b><small>{CATS.find((c) => c.id === i.cat)?.label}</small></div>
              <Price n={priceInr(i)} />
            </div>
          ))}
          <div className="notice"><b>How you get it:</b> after payment a 10-word code appears here. Enter it in Blanc Launcher to unlock your items. Save the code. It is also kept in "My orders" on this device.</div>
        </div>
        <aside className="buybox">
          <p>Order total</p><Price n={total} />
          <label className="agree"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I understand this is a digital item delivered as a code.</label>
          <button className="btn buy" disabled={!agree || busy} onClick={pay}>{busy ? "Opening payment…" : `Pay ${rupees(total)}`}</button>
          {err && <p className="err">{err}</p>}
          <p className="muted small">Payments are handled by Razorpay (UPI, cards, netbanking, wallets).</p>
        </aside>
      </div>
    </section>
  );
}

export function CodeBox({ code }: { code: string }) {
  const [done, setDone] = useState(false);
  const words = code.split(/[\s-]+/);
  const copy = async () => { try { await navigator.clipboard.writeText(words.join(" ")); setDone(true); window.setTimeout(() => setDone(false), 1800); } catch { /* clipboard blocked */ } };
  return (
    <div className="codebox">
      <div className="words">{words.map((w, i) => <span key={i}><em>{i + 1}</em>{w}</span>)}</div>
      <button className="btn primary" onClick={copy}>{done ? "Copied ✓" : "Copy code"}</button>
    </div>
  );
}

export function SuccessPage({ id, go }: { id: string; go: Go }) {
  const { orders } = useCart();
  const o = orders.find((x) => x.id === id);
  if (!o) return <section className="wrap section page"><h1 className="h1">Order not found</h1><button className="btn ghost" onClick={() => go("orders")}>My orders</button></section>;
  return (
    <section className="wrap section page narrow">
      <div className="success">✓</div>
      <h1 className="h1 center-t">Payment successful</h1>
      <p className="lead center-t">Here is your 10-word code. Keep it safe.</p>
      <CodeBox code={o.code} />
      <div className="card prose">
        <h3>How to redeem</h3>
        <p>Open Blanc Launcher and use the Redeem option to enter these 10 words. Your items will then show up in the launcher. The Redeem option is being added to the launcher next.</p>
        <p>Items: {o.items.map((i) => findItem(i)?.name ?? i).join(", ")}</p>
      </div>
      <div className="cta"><button className="btn ghost" onClick={() => go("orders")}>My orders</button><button className="btn primary" onClick={() => go("store")}>Keep shopping</button></div>
    </section>
  );
}

export function OrdersPage({ go }: { go: Go }) {
  const { orders } = useCart();
  return (
    <section className="wrap section page narrow">
      <h1 className="h1">My orders</h1>
      <p className="lead">Saved on this device only.</p>
      {orders.length === 0 ? (
        <div className="card empty"><p>No orders yet.</p><button className="btn primary" onClick={() => go("store")}>Browse the store</button></div>
      ) : orders.map((o) => (
        <div key={o.id} className="card order">
          <small className="muted">{new Date(o.date).toLocaleString()} · {rupees(o.amount)}</small>
          <h3>{o.items.map((i) => findItem(i)?.name ?? i).join(", ")}</h3>
          <CodeBox code={o.code} />
        </div>
      ))}
    </section>
  );
}

