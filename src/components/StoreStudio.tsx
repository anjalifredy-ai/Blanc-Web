import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import { CATS, ITEMS, byCat, type Cat, type Item, type Loadout } from "../store/catalog";

const BASE: Loadout = { skin: "classic" };
const WISH_KEY = "blanc-wish";

function loadWish(): string[] {
  try { const v = JSON.parse(localStorage.getItem(WISH_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}

function previewFor(i: Item): Loadout {
  switch (i.cat) {
    case "skins": return { skin: i.id };
    case "capes": return { skin: "classic", cape: i.id, back: true };
    case "wings": return { skin: "classic", wings: i.id, back: true };
    case "head": return { skin: "classic", head: i.id };
    case "chest": return { skin: "classic", chest: i.id };
    default: return { skin: "classic", emote: i.id };
  }
}

export default function StoreStudio() {
  const [cat, setCat] = useState<Cat>("capes");
  const [L, setL] = useState<Loadout>({ skin: "ronin", cape: "aurora", back: true });
  const [wish, setWish] = useState<string[]>([]);
  useEffect(() => { setWish(loadWish()); }, []);

  const toggleWish = (id: string) => {
    const next = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id];
    setWish(next);
    try { localStorage.setItem(WISH_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  };

  const equip = (i: Item) => {
    setL((cur) => {
      switch (i.cat) {
        case "skins": return { ...cur, skin: i.id, back: false };
        case "capes": return { ...cur, cape: cur.cape === i.id ? undefined : i.id, back: true };
        case "wings": return { ...cur, wings: cur.wings === i.id ? undefined : i.id, back: true };
        case "head": return { ...cur, head: cur.head === i.id ? undefined : i.id, back: false };
        case "chest": return { ...cur, chest: cur.chest === i.id ? undefined : i.id, back: false };
        default: return { ...cur, emote: cur.emote === i.id ? undefined : i.id, back: false };
      }
    });
  };

  const surprise = () => {
    const pick = (c: Cat): string => { const a = byCat(c); return a[Math.floor(Math.random() * a.length)].id; };
    setL({ skin: pick("skins"), cape: pick("capes"), wings: Math.random() > 0.5 ? pick("wings") : undefined, head: pick("head"), chest: pick("chest"), emote: pick("emotes"), back: false });
  };

  const isOn = (i: Item) => (i.cat === "skins" ? L.skin === i.id : L[i.cat === "emotes" ? "emote" : (i.cat as "cape" | "wings" | "head" | "chest")] === i.id);
  const name = (id?: string) => ITEMS.find((x) => x.id === id)?.name;
  const slots: { label: string; id?: string }[] = [
    { label: "Skin", id: L.skin }, { label: "Cape", id: L.cape }, { label: "Wings", id: L.wings },
    { label: "Head", id: L.head }, { label: "Chest", id: L.chest }, { label: "Emote", id: L.emote },
  ];

  return (
    <div className="studio">
      <div className="stage">
        <div className="stage-view"><Avatar L={L} live className="stage-canvas" /></div>
        <div className="stage-tools">
          <button className="chip" onClick={() => setL({ ...L, back: !L.back })}>{L.back ? "Back view" : "Front view"} ⟲</button>
          <button className="chip" onClick={surprise}>🎲 Surprise me</button>
          <button className="chip" onClick={() => setL(BASE)}>Reset</button>
        </div>
        <div className="slots">
          {slots.map((s) => (
            <div key={s.label} className={`slot${s.id && s.label !== "Skin" ? " on" : ""}`}>
              <small>{s.label}</small><b>{name(s.id) ?? "None"}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="shop">
        <div className="cats">
          {CATS.map((c) => <button key={c.id} className={c.id === cat ? "on" : ""} onClick={() => setCat(c.id)}><span>{c.icon}</span>{c.label}</button>)}
        </div>
        <div className="items">
          {byCat(cat).map((i) => (
            <div key={i.id} className={`item r-${i.rarity}${isOn(i) ? " eq" : ""}`}>
              <button className="item-hit" onClick={() => equip(i)} aria-label={`Try ${i.name}`}>
                <Avatar L={previewFor(i)} className="item-canvas" />
                <div className="item-info">
                  <span className="rar">{i.rarity}</span>
                  <b>{i.name}</b>
                  <small>{i.desc}</small>
                </div>
              </button>
              <button className={`heart${wish.includes(i.id) ? " on" : ""}`} aria-label="Wishlist" onClick={() => toggleWish(i.id)}>♥</button>
              {isOn(i) && <span className="eq-tag">Equipped</span>}
              <span className="soon">Soon</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
