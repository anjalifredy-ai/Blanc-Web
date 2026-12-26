import { useEffect, useMemo, useState } from "react";
import Starfield from "./components/Starfield";
import AdSlot from "./components/AdSlot";
import Reveal from "./components/Reveal";
import Spotlight from "./components/Spotlight";
import ScrollProgress from "./components/ScrollProgress";
import LauncherMock from "./components/LauncherMock";
import BotDemo from "./components/BotDemo";
import ModMock from "./components/ModMock";
import StoreStudio from "./components/StoreStudio";
import { CartPage, CheckoutPage, ItemPage, OrdersPage, SuccessPage } from "./pages/StorePages";
import Panel from "./pages/Panel";
import { CartProvider, useCart } from "./store/cart";
import { BENTO, DEVS, FAQ, FEATURES, GITHUB_URL, PAGES, RELEASES_URL, REPO, RENDERERS, ROADMAP, type Page } from "./data";

type Release = { tag: string; date: string; apk?: string; notes: string };

const EXTRA: Page[] = ["item", "cart", "checkout", "success", "orders", "hosting", "panel"];
const pageFromHash = (): { page: Page; param?: string } => {
  const [h, ...rest] = window.location.hash.replace("#/", "").replace("#", "").split("/");
  const param = rest.join("/") || undefined;
  if (EXTRA.includes(h as Page)) return { page: h as Page, param };
  return { page: (PAGES.find((p) => p.id === h)?.id ?? "home") as Page };
};

function useLatestRelease() {
  const [rel, setRel] = useState<Release | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "none">("loading");
  useEffect(() => {
    let dead = false;
    fetch(`https://api.github.com/repos/${REPO}/releases`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list: any[]) => {
        const r = list.find((x) => !x.draft && x.tag_name !== "blanc-mod") ?? null;
        if (dead) return;
        if (!r) return setState("none");
        const apk = (r.assets || []).find((a: any) => String(a.name).endsWith(".apk"));
        setRel({ tag: r.tag_name, date: String(r.published_at || "").slice(0, 10), apk: apk?.browser_download_url, notes: String(r.body || "").slice(0, 400) });
        setState("ok");
      })
      .catch(() => !dead && setState("none"));
    return () => { dead = true; };
  }, []);
  return { rel, state };
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min((t - t0) / 1400, 1);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v}{suffix}</>;
}

function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark">B</span>
      <span className="logo-text">blanc<b>studios</b></span>
    </span>
  );
}

function Nav({ page, go }: { page: Page; go: (p: Page, param?: string) => void }) {
  const { cart } = useCart();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 10);
    f(); window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`nav${solid ? " solid" : ""}`}>
      <div className="wrap nav-in">
        <a href="#/home" onClick={() => { go("home"); setOpen(false); }}><Logo /></a>
        <nav className={`links${open ? " open" : ""}`}>
          {PAGES.map((p) => (
            <a key={p.id} href={`#/${p.id}`} className={page === p.id || (p.id === "store" && ["item", "cart", "checkout", "success", "orders"].includes(page)) ? "on" : ""}
               onClick={() => { go(p.id); setOpen(false); }}>{p.label}</a>
          ))}
        </nav>
        <a className="cartbtn" href="#/cart" onClick={() => { go("cart"); setOpen(false); }} aria-label="Cart">🛒{cart.length > 0 && <b>{cart.length}</b>}</a>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? "✕" : "☰"}</button>
      </div>
    </header>
  );
}

const MARQUEE = ["Fabric", "Vanilla", "Forge", "OptiFine", "Rust Edition", "AI bots", "Voice chat", "Mod manager", "Shaders", "Resource packs", "MobileGlues", "LTW", "Zink", "120 Hz", "Always free"];

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{row.map((m, i) => <span key={i}>{m}<i>✦</i></span>)}</div>
    </div>
  );
}

function Bento() {
  return (
    <div className="bento">
      {BENTO.map((f, i) => (
        <Reveal key={f.id} delay={(i % 3) * 70}>
          <Spotlight className={`bento-card ${f.size}`}>
            <div className="ico">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </Spotlight>
        </Reveal>
      ))}
    </div>
  );
}

function Roadmap() {
  const label = { done: "Shipped", now: "In progress", next: "Up next" } as const;
  return (
    <div className="roadmap">
      {ROADMAP.map((r, i) => (
        <Reveal key={r.title} delay={i * 60}>
          <div className={`rm rm-${r.stage}`}>
            <span className="rm-tag">{label[r.stage]}</span>
            <h3>{r.title}</h3>
            <p>{r.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

function Home({ go }: { go: (p: Page) => void }) {
  return (
    <>
      <section className="hero2 wrap">
        <div className="hero2-text">
          <div className="pill"><i /> Blanc Launcher is live</div>
          <h1>Minecraft, <span className="grad">built different.</span></h1>
          <p className="lead">A premium launcher for Android with AI bots that talk, build and fight like real players. Always free.</p>
          <div className="cta left">
            <button className="btn primary big" onClick={() => go("download")}>Download launcher</button>
            <button className="btn ghost big" onClick={() => go("features")}>Explore features</button>
          </div>
          <div className="trust"><span>✓ Free forever</span><span>✓ Open source</span><span>✓ Fabric 1.21.11 bots</span></div>
        </div>
        <LauncherMock />
      </section>

      <Marquee />

      <section className="wrap">
        <div className="stats">
          <div><b><Counter to={8} /></b><span>AI bots per world</span></div>
          <div><b>1.<Counter to={21} />.<Counter to={11} /></b><span>Bot-ready version</span></div>
          <div><b><Counter to={7} /></b><span>Fight styles</span></div>
          <div><b>0₹</b><span>Always free</span></div>
        </div>
      </section>

      <section className="wrap section">
        <Reveal><div className="eyebrow">Features</div><h2>Everything you need, nothing you don't</h2></Reveal>
        <Bento />
        <div className="center"><button className="btn ghost" onClick={() => go("features")}>All features →</button></div>
      </section>

      <div className="wrap"><AdSlot /></div>

      <section className="wrap section split">
        <Reveal>
          <div>
            <div className="eyebrow">AI bots</div>
            <h2>Bots that feel human</h2>
            <p className="sub">They chop wood, craft tools, build a house and duel with human-like aim, strafing and crits. Say a bot's name in chat and it answers in Hindi, Hinglish or English.</p>
            <ul className="ticks">
              <li>Up to 8 bots, each with its own voice</li>
              <li>Emotion in speech: happy, angry, in pain, smug</li>
              <li>Mic button to talk to them in-game</li>
              <li>Works on Fabric 1.21.11 today</li>
            </ul>
          </div>
        </Reveal>
        <Reveal delay={120}><BotDemo /></Reveal>
      </section>

      <section className="wrap section split rev">
        <Reveal delay={120}><ModMock /></Reveal>
        <Reveal>
          <div>
            <div className="eyebrow">Mod manager</div>
            <h2>Your mods, under control</h2>
            <p className="sub">See every mod, resource pack and shader of your instance. Switch them on or off with one tap, delete what you don't need, or browse for more. Try the toggles.</p>
            <ul className="ticks">
              <li>Enable or disable without deleting</li>
              <li>Reads real mod names and versions</li>
              <li>Browse and INSTALL from inside the launcher</li>
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="wrap section">
        <Reveal><div className="eyebrow">Performance</div><h2>Pick the renderer your phone loves</h2>
          <p className="sub center-t">Every GPU is different. Blanc lets you switch renderers in a tap.</p></Reveal>
        <div className="rend">
          {RENDERERS.map((r, i) => (
            <Reveal key={r.name} delay={i * 70}><Spotlight className="rend-card"><b>{r.name}</b><span>{r.note}</span></Spotlight></Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <Reveal><div className="eyebrow">Roadmap</div><h2>What we've shipped and what's next</h2></Reveal>
        <Roadmap />
      </section>

      <section className="wrap section">
        <Reveal>
          <div className="band">
            <h2>Ready to play different?</h2>
            <p>Download Blanc Launcher and drop bots into your world in minutes.</p>
            <div className="cta"><button className="btn primary big" onClick={() => go("download")}>Download now</button></div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

function Download() {
  const { rel, state } = useLatestRelease();
  return (
    <section className="wrap section page">
      <h1 className="h1">Download</h1>
      <p className="lead">Get Blanc Launcher for Android.</p>
      <div className="dl card">
        <div>
          <h3>Blanc Launcher {rel ? <span className="tag">{rel.tag}</span> : null}</h3>
          <p>{state === "loading" ? "Checking the latest build…" : rel ? `Released ${rel.date}` : "Builds are published on GitHub."}</p>
        </div>
        <div className="cta">
          {rel?.apk && <a className="btn primary" href={rel.apk}>Download APK</a>}
          <a className="btn ghost" href={RELEASES_URL} target="_blank" rel="noreferrer">All releases</a>
        </div>
      </div>
      <AdSlot />
      <div className="grid3">
        <div className="card"><h3>1. Install</h3><p>Open the APK and allow installs from your browser when Android asks.</p></div>
        <div className="card"><h3>2. Sign in</h3><p>Add your Minecraft account on the first launch.</p></div>
        <div className="card"><h3>3. Play</h3><p>Pick a version, tap create, then launch. Fabric 1.21.11 gets AI bots.</p></div>
      </div>
      <p className="muted">Open source on <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>. Blanc is not affiliated with Mojang or Microsoft.</p>
    </section>
  );
}

function Features() {
  return (
    <section className="wrap section page">
      <div className="eyebrow">Features</div>
      <h1 className="h1">Built for people who actually play</h1>
      <p className="lead">Every part of Blanc is designed to be fast, clean and fun.</p>
      <Bento />
      <AdSlot />
      <h2 className="h2">And a lot more</h2>
      <div className="grid3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 80}>
            <Spotlight className="card"><div className="ico">{f.icon}</div><h3>{f.title}</h3><p>{f.text}</p></Spotlight>
          </Reveal>
        ))}
      </div>
      <h2 className="h2">Roadmap</h2>
      <Roadmap />
    </section>
  );
}

const CLOUD = "https://xsqdjnbjzlcxzbgruutt.supabase.co";
const CLOUD_KEY = "sb_publishable_UXFNH-BRJeojOlm4ZWTb3g_x_EE2EAc";
async function cloud(fn: string, body: object): Promise<string | null> {
  try {
    const r = await fetch(`${CLOUD}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: CLOUD_KEY, Authorization: `Bearer ${CLOUD_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) return null;
    const t = (await r.text()).trim();
    return t === "null" ? null : t;
  } catch { return null; }
}

function Hosting({ initial }: { initial?: string }) {
  const [code, setCode] = useState((initial ?? "").toUpperCase());
  const [res, setRes] = useState<"idle" | "busy" | "online" | "none">("idle");
  const [addr, setAddr] = useState("");
  const [list, setList] = useState<{ name: string; address: string }[]>([]);
  useEffect(() => { cloud("blanc_list", {}).then((t) => { try { setList(t ? JSON.parse(t) : []); } catch { setList([]); } }); }, []);
  const [copied, setCopied] = useState("");
  const copy = (t: string) => { try { void navigator.clipboard.writeText(t); setCopied(t); setTimeout(() => setCopied(""), 1500); } catch { /* ignore */ } };
  const check = async (quiet = false) => {
    const c = code.toLowerCase().replace(/\.blanc$/, "").replace(/[^a-z0-9-]/g, "");
    if (c.length < 3) return;
    if (!quiet) setRes("busy");
    const t = await cloud("blanc_resolve", { p_name: c });
    const a = t ? t.replace(/^"|"$/g, "") : "";
    if (a) { setAddr(a); setRes("online"); } else setRes("none");
  };
  useEffect(() => { if (initial) void check(); /* eslint-disable-next-line */ }, []);
  useEffect(() => { if (res !== "online") return; const id = setInterval(() => void check(true), 20000); return () => clearInterval(id); /* eslint-disable-next-line */ }, [res, code]);
  return (
    <section className="wrap section page narrow">
      <h1 className="h1">Server hosting, from your phone</h1>
      <p className="lead">Run a real Minecraft server on your Android phone with Blanc Launcher. No PC, no VPS, no port forwarding. Friends join with a public address or a stable <b>name.blanc</b>.</p>
      <div className="card" style={{ padding: 20, margin: "18px 0" }}>
        <h3>Server software</h3>
        <p style={{ lineHeight: 1.9 }}>
          {["Vanilla", "Paper", "Purpur", "Fabric", "Quilt", "Forge", "NeoForge"].map((s) => <span key={s} className="chip" style={{ display: "inline-block", margin: "3px 6px 3px 0", padding: "4px 12px", borderRadius: 99, border: "1px solid #2b3047", background: "#12151f" }}>{s}</span>)}
        </p>
        <p style={{ opacity: 0.8 }}>Paper and Purpur run Bukkit/Spigot plugins. Fabric, Quilt, Forge and NeoForge run mods. The launcher downloads the server for the Minecraft version you choose.</p>
      </div>
      <div className="card" style={{ padding: 20, margin: "18px 0" }}>
        <h3>Public address, no setup</h3>
        <ul style={{ lineHeight: 1.8 }}>
          <li><b>e4mc tunnel:</b> built-in public address for your server, no account needed.</li>
          <li><b>playit.gg and bore:</b> alternative tunnels if you prefer them.</li>
          <li><b>name.blanc:</b> a stable name that always points at your server's newest address, even when the tunnel address changes.</li>
          <li><b>Public list:</b> opt in and other Blanc players see your server on their Home.</li>
        </ul>
      </div>
      <div className="card" style={{ padding: 20, margin: "18px 0" }}>
        <h3>Built for phones</h3>
        <ul style={{ lineHeight: 1.8 }}>
          <li><b>Performance presets</b> that fit your phone's RAM and CPU.</li>
          <li><b>Auto-sleep and fast wake:</b> the server rests when empty and wakes when someone joins.</li>
          <li><b>Keep my world online:</b> open a world to LAN, leave the game, and the launcher keeps it running as a server with the same address (the phone must stay on and online).</li>
          <li><b>Plugins and mods</b> from Modrinth, plus ViaVersion so friends on other versions can join.</li>
          <li><b>Room codes</b> like <b>RX57T</b> with the Blanc Client mod (Minecraft 1.21.11).</li>
        </ul>
      </div>
      <div className="card" style={{ padding: 20, margin: "18px 0" }}>
        <h3>Website panel</h3>
        <p style={{ opacity: 0.8 }}>Create and control the servers on your phone from here: pick Paper, Purpur, Fabric, Forge and more, choose any version, open the console, change settings, switch online mode on or off and set a logo. In Blanc Launcher open <b>Host</b>, switch on <b>Website panel</b>, copy the link and open it. Keep that link private.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "10px 0" }}>
          <input id="pk" placeholder="Paste your panel link" style={{ flex: 1, minWidth: 200, padding: 12, borderRadius: 12, border: "1px solid #2b3047", background: "#12151f", color: "#fff" }} />
          <button className="btn primary" onClick={() => { const v = (document.getElementById("pk") as HTMLInputElement).value.trim().split("/").pop() ?? ""; if (v.length >= 20) window.location.hash = "#/panel/" + v; }}>Open panel</button>
        </div>
      </div>
      <div className="card" style={{ padding: 20, margin: "18px 0" }}>
        <h3>Check a room code or name.blanc</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "10px 0" }}>
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="RX57T" maxLength={24} style={{ flex: 1, minWidth: 140, padding: 12, borderRadius: 12, border: "1px solid #2b3047", background: "#12151f", color: "#fff", font: "600 18px Inter", letterSpacing: 3 }} />
          <button className="btn primary" onClick={() => void check()}>{res === "busy" ? "Checking..." : "Check"}</button>
        </div>
        {res === "online" && (
          <div>
            <p>✅ Room is online (updates every 20 s): <code>{addr}</code></p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn" onClick={() => copy(addr)}>{copied === addr ? "Copied!" : "Copy address"}</button>
              <button className="btn" onClick={() => copy(`${window.location.origin}/#/hosting/${code}`)}>{copied.includes("#/hosting") ? "Copied!" : "Copy invite link"}</button>
            </div>
            <p style={{ opacity: 0.75, marginTop: 8 }}>In Minecraft: Blanc icon → Join World → type <b>{code}</b>. Or add <code>{addr}</code> as a normal server.</p>
          </div>
        )}
        {res === "none" && <p>❌ Not found. The host may be offline or the code is wrong.</p>}
      </div>
      {list.length > 0 && (
        <div className="card" style={{ padding: 20, margin: "18px 0" }}>
          <h3>Public servers online</h3>
          {list.map((s) => <p key={s.name}><b>{s.name}</b> <code>{s.address}</code></p>)}
        </div>
      )}
      <button className="btn primary" onClick={() => { window.location.hash = "#/download"; }}>Download Blanc Launcher</button>
      <AdSlot />
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="wrap section page narrow">
      <h1 className="h1">FAQ</h1>
      <p className="lead">Quick answers.</p>
      {FAQ.map((f, i) => (
        <div key={f.q} className={`faq${open === i ? " open" : ""}`}>
          <button onClick={() => setOpen(open === i ? null : i)}><span>{f.q}</span><i>{open === i ? "−" : "+"}</i></button>
          <div className="faq-a"><p>{f.a}</p></div>
        </div>
      ))}
      <AdSlot />
    </section>
  );
}

function About() {
  return (
    <section className="wrap section page narrow">
      <h1 className="h1">About Blanc Studios</h1>
      <p className="lead">A small studio with big ideas.</p>
      <div className="card prose">
        <p>Blanc Studios builds tools for people who love games. Our first product is Blanc Launcher, a premium Minecraft launcher for Android with a fast home screen, a proper mod manager and bots that play like humans.</p>
        <p>We ship fast, listen to the community and keep the core launcher free.</p>
      </div>
      <div className="grid3">
        <div className="card"><h3>Free</h3><p>The launcher stays free for everyone.</p></div>
        <div className="card"><h3>Open</h3><p>Code lives on GitHub for anyone to read.</p></div>
        <div className="card"><h3>Fast</h3><p>Updates land often, shaped by player feedback.</p></div>
      </div>
      <AdSlot />
    </section>
  );
}

function Developers() {
  return (
    <section className="wrap section page">
      <h1 className="h1">Developers</h1>
      <p className="lead">The people behind Blanc.</p>
      <div className="grid3">
        {DEVS.map((d) => (
          <div className="card dev" key={d.name}>
            <div className="avatar">{d.initial}</div>
            <h3>{d.name}</h3>
            <div className="role">{d.role}</div>
            <p>{d.bio}</p>
            <a className="btn ghost sm" href={`https://github.com/${d.github}`} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        ))}
        <div className="card dev join">
          <div className="avatar">+</div>
          <h3>You?</h3>
          <div className="role">We're looking for contributors</div>
          <p>Send a pull request on GitHub and we will take it from there.</p>
          <a className="btn ghost sm" href={GITHUB_URL} target="_blank" rel="noreferrer">Contribute</a>
        </div>
      </div>
    </section>
  );
}

function Store({ go }: { go: (p: Page, param?: string) => void }) {
  return (
    <section className="wrap section page">
      <div className="eyebrow">Blanc Store</div>
      <h1 className="h1">Cosmetics that <span className="grad">move</span></h1>
      <p className="lead">Skins, animated capes, wings, hats, chest pieces, hand items, back items, pets and emotes. Try anything on, open it for details, then buy.</p>
      <div className="notice">Pay securely, get a <b>10-word code</b>, and enter it in Blanc Launcher to unlock your items. <a href="#/orders" onClick={() => go("orders")}>My orders</a></div>
      <StoreStudio go={go} />
      <AdSlot />
    </section>
  );
}

function Shell() {
  const [route, setRoute] = useState(pageFromHash());
  const page = route.page;
  useEffect(() => {
    const f = () => { setRoute(pageFromHash()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => { document.title = page === "home" ? "Blanc Studios — Built different" : `${PAGES.find((p) => p.id === page)?.label ?? "Store"} · Blanc Studios`; }, [page]);
  const go = (p: Page, param?: string) => { window.location.hash = `#/${p}${param ? "/" + param : ""}`; };
  return (
    <>
      <ScrollProgress />
      <div className="bg"><Starfield /><div className="glow g1" /><div className="glow g2" /></div>
      <Nav page={page} go={go} />
      <main key={page + (route.param ?? "")} className="pagefade">
        {page === "home" && <Home go={go} />}
        {page === "download" && <Download />}
        {page === "features" && <Features />}
        {page === "faq" && <Faq />}
        {page === "hosting" && <Hosting initial={route.param} />}
        {page === "panel" && <Panel pkey={route.param ?? ""} />}
        {page === "about" && <About />}
        {page === "developers" && <Developers />}
        {page === "store" && <Store go={go} />}
        {page === "item" && <ItemPage id={route.param ?? ""} go={go} />}
        {page === "cart" && <CartPage go={go} />}
        {page === "checkout" && <CheckoutPage go={go} />}
        {page === "success" && <SuccessPage id={route.param ?? ""} go={go} />}
        {page === "orders" && <OrdersPage go={go} />}
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <Logo />
          <div className="foot-links">{PAGES.map((p) => <a key={p.id} href={`#/${p.id}`} onClick={() => go(p.id)}>{p.label}</a>)}</div>
          <small>© {new Date().getFullYear()} Blanc Studios. Not affiliated with Mojang or Microsoft.</small>
        </div>
      </footer>
    </>
  );
}

export default function App() {
  return <CartProvider><Shell /></CartProvider>;
}
