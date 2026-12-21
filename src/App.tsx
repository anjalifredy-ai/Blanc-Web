import { useEffect, useMemo, useState } from "react";
import Starfield from "./components/Starfield";
import AdSlot from "./components/AdSlot";
import Reveal from "./components/Reveal";
import { DEVS, FAQ, FEATURES, GITHUB_URL, PAGES, RELEASES_URL, REPO, type Page } from "./data";

type Release = { tag: string; date: string; apk?: string; notes: string };

const pageFromHash = (): Page => {
  const h = window.location.hash.replace("#/", "").replace("#", "");
  return (PAGES.find((p) => p.id === h)?.id ?? "home") as Page;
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

function Nav({ page, go }: { page: Page; go: (p: Page) => void }) {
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
            <a key={p.id} href={`#/${p.id}`} className={page === p.id ? "on" : ""}
               onClick={() => { go(p.id); setOpen(false); }}>{p.label}</a>
          ))}
        </nav>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? "✕" : "☰"}</button>
      </div>
    </header>
  );
}

function Home({ go }: { go: (p: Page) => void }) {
  return (
    <>
      <section className="hero wrap">
        <div className="pill"><i /> Blanc Launcher is live</div>
        <h1>Minecraft, <span className="grad">built different.</span></h1>
        <p className="lead">Blanc Studios makes a premium Minecraft launcher with AI bots that talk, build and fight like real players.</p>
        <div className="cta">
          <button className="btn primary" onClick={() => go("download")}>Download launcher</button>
          <button className="btn ghost" onClick={() => go("features")}>See features</button>
        </div>
        <div className="stats">
          <div><b><Counter to={8} /></b><span>AI bots per world</span></div>
          <div><b>1.<Counter to={21} />.<Counter to={11} /></b><span>Bot-ready version</span></div>
          <div><b><Counter to={3} /></b><span>Bot languages</span></div>
          <div><b>0₹</b><span>Always free</span></div>
        </div>
      </section>

      <div className="wrap"><AdSlot /></div>

      <section className="wrap section">
        <Reveal><h2>Everything in one launcher</h2></Reveal>
        <div className="grid3">
          {FEATURES.slice(0, 3).map((f, i) => (
            <Reveal key={f.title} delay={i * 90}>
              <div className="card"><div className="ico">{f.icon}</div><h3>{f.title}</h3><p>{f.text}</p></div>
            </Reveal>
          ))}
        </div>
        <div className="center"><button className="btn ghost" onClick={() => go("features")}>All features →</button></div>
      </section>

      <section className="wrap section">
        <Reveal>
          <div className="showcase">
            <div>
              <h2>Bots that feel human</h2>
              <p>They gather wood, craft tools, build a house, duel with real PvP and talk with emotion in their own voice. Say a name in chat and they answer.</p>
              <ul className="ticks">
                <li>Sword, mace, spear, axe, crystal and nethpot styles</li>
                <li>Hindi, Hinglish and English chat</li>
                <li>Mic button to talk to them in-game</li>
              </ul>
            </div>
            <div className="chatdemo" aria-hidden="true">
              <div className="msg a"><b>Rahul</b> bhai ghar ban gaya, aa ja andar 😎</div>
              <div className="msg b"><b>You</b> duel karega?</div>
              <div className="msg a"><b>Rahul</b> chal aaja, mace nikal raha hu!</div>
              <div className="msg a"><b>Aman</b> pehle shield utha lena 😂</div>
            </div>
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
      <h1 className="h1">Features</h1>
      <p className="lead">Made for people who actually play.</p>
      <div className="grid3">
        {FEATURES.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 80}>
            <div className="card"><div className="ico">{f.icon}</div><h3>{f.title}</h3><p>{f.text}</p></div>
          </Reveal>
        ))}
      </div>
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

function Store() {
  const slots = useMemo(() => Array.from({ length: 6 }), []);
  return (
    <section className="wrap section page">
      <h1 className="h1">Store</h1>
      <p className="lead">Capes, cosmetics and more. Something big is coming.</p>
      <div className="grid3">
        {slots.map((_, i) => (
          <div className="card locked" key={i}>
            <div className="lock">🔒</div>
            <h3>Coming soon</h3>
            <p>New drop in progress.</p>
          </div>
        ))}
      </div>
      <AdSlot />
    </section>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash());
  useEffect(() => {
    const f = () => { setPage(pageFromHash()); window.scrollTo({ top: 0 }); };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => { document.title = page === "home" ? "Blanc Studios — Built different" : `${PAGES.find((p) => p.id === page)!.label} · Blanc Studios`; }, [page]);
  const go = (p: Page) => { window.location.hash = `#/${p}`; setPage(p); };
  return (
    <>
      <div className="bg"><Starfield /><div className="glow g1" /><div className="glow g2" /></div>
      <Nav page={page} go={go} />
      <main>
        {page === "home" && <Home go={go} />}
        {page === "download" && <Download />}
        {page === "features" && <Features />}
        {page === "faq" && <Faq />}
        {page === "about" && <About />}
        {page === "developers" && <Developers />}
        {page === "store" && <Store />}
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
