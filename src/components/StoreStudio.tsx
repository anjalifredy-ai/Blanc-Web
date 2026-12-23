import { useRef, useState } from "react";
import Avatar from "./Avatar";
import { ProductCard } from "../pages/StorePages";
import { CATS, ITEMS, SLOT_OF, byCat, findItem, type Cat, type Item, type Loadout, type SlotKey } from "../store/catalog";
import { priceInr } from "../store/prices";
import type { Page } from "../data";

const BASE: Loadout = { skin: "classic" };
type Sort = "featured" | "low" | "high";
const RANK = { common: 0, rare: 1, epic: 2, legendary: 3 } as const;

export default function StoreStudio({ go }: { go: (p: Page, param?: string) => void }) {
  const [cat, setCat] = useState<Cat | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [L, setL] = useState<Loadout>({ skin: "ronin", cape: "aurora", back: true });
  const stageRef = useRef<HTMLDivElement>(null);
  const tryOn = (i: Item) => { equip(i); if (window.innerWidth < 900) stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const equip = (i: Item) => {
    setL((cur) => {
      if (i.cat === "skins") return { ...cur, skin: i.id, back: false };
      const key: SlotKey = SLOT_OF[i.cat];
      const back = i.cat === "capes" || i.cat === "wings" || i.cat === "pack";
      return { ...cur, [key]: cur[key] === i.id ? undefined : i.id, back };
    });
  };
  const surprise = () => {
    const pick = (c: Cat): string => { const a = byCat(c); return a[Math.floor(Math.random() * a.length)].id; };
    setL({ skin: pick("skins"), cape: pick("capes"), wings: Math.random() > 0.5 ? pick("wings") : undefined, head: pick("head"), chest: pick("chest"), hand: pick("hand"), pet: pick("pets"), emote: pick("emotes"), back: false });
  };
  const name = (id?: string) => findItem(id ?? "")?.name;
  const slots: { label: string; id?: string }[] = [
    { label: "Skin", id: L.skin }, { label: "Cape", id: L.cape }, { label: "Wings", id: L.wings }, { label: "Hat", id: L.head }, { label: "Chest", id: L.chest },
    { label: "Hand", id: L.hand }, { label: "Back", id: L.pack }, { label: "Pet", id: L.pet }, { label: "Emote", id: L.emote },
  ];

  let list = ITEMS.filter((i) => (cat === "all" || i.cat === cat) && (!q.trim() || (i.name + " " + i.desc + " " + i.rarity).toLowerCase().includes(q.trim().toLowerCase())));
  if (sort === "low") list = [...list].sort((a, b) => priceInr(a) - priceInr(b));
  if (sort === "high") list = [...list].sort((a, b) => priceInr(b) - priceInr(a));
  if (sort === "featured") list = [...list].sort((a, b) => RANK[b.rarity] - RANK[a.rarity]);

  return (
    <div className="studio">
      <div className="stage" ref={stageRef}>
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
        <div className="shop-bar">
          <input className="search" placeholder="Search cosmetics…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="sortsel" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
            <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
        </div>
        <div className="cats">
          <button className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>All</button>
          {CATS.map((c) => <button key={c.id} className={c.id === cat ? "on" : ""} onClick={() => setCat(c.id)}><span>{c.icon}</span>{c.label}</button>)}
        </div>
        <p className="muted small">{list.length} item{list.length === 1 ? "" : "s"}</p>
        <div className="items">
          {list.map((i) => <ProductCard key={i.id} item={i} go={go} onTry={() => tryOn(i)} />)}
        </div>
      </div>
    </div>
  );
}
