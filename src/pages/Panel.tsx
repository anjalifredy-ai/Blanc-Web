import { useCallback, useEffect, useRef, useState } from "react";

const BASE = "https://xsqdjnbjzlcxzbgruutt.supabase.co";
const KEY = "sb_publishable_UXFNH-BRJeojOlm4ZWTb3g_x_EE2EAc";

async function rpc<T>(fn: string, body: object): Promise<T | null> {
  try {
    const r = await fetch(`${BASE}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch { return null; }
}

interface Srv {
  id: string; name: string; description: string; software: string; mcVersion: string; onlineMode: boolean; maxPlayers: number; ramMb: number;
  gamemode: string; difficulty: string; pvp: boolean; whitelist: boolean; allowFlight: boolean; commandBlocks: boolean; viewDistance: number;
  seed: string; autoSleep: boolean; tunnelEnabled: boolean; performancePreset: boolean; installed: boolean;
}
interface State {
  servers: Srv[]; versions: Record<string, string[]>; softwares: { id: string; label: string; modded: boolean }[];
  status: { serverId: string; state: string; message: string; players: number; maxPlayers: number; publicAddress: string }; e4: string;
}
interface Snap { state: State; console: string; age: number; watch: string }

const box: React.CSSProperties = { background: "#12151f", border: "1px solid #2b3047", borderRadius: 14, padding: 16, margin: "14px 0" };
const inp: React.CSSProperties = { padding: "10px 12px", borderRadius: 10, border: "1px solid #2b3047", background: "#0b0d14", color: "#fff", font: "500 14px Inter, sans-serif", width: "100%", boxSizing: "border-box" };
const lbl: React.CSSProperties = { display: "block", fontSize: 12, opacity: 0.7, margin: "10px 0 4px" };

const stateColor = (s: string) => ({ RUNNING: "#5cd66c", STARTING: "#f2c13c", INSTALLING: "#f2c13c", SLEEPING: "#7aa2ff", ERROR: "#ff5a5a", STOPPING: "#f2c13c" } as Record<string, string>)[s] ?? "#8a90a8";

export default function Panel({ pkey }: { pkey: string }) {
  const [snap, setSnap] = useState<Snap | null>(null);
  const [missing, setMissing] = useState(false);
  const [sel, setSel] = useState("");
  const [tab, setTab] = useState<"console" | "settings">("console");
  const [toast, setToast] = useState("");
  const [cmd, setCmd] = useState("");
  const [create, setCreate] = useState({ name: "My Server", software: "PAPER", mcVersion: "", onlineMode: true, maxPlayers: 10, ramMb: 2048, gamemode: "survival", difficulty: "normal", pvp: true, whitelist: false, tunnelEnabled: true });
  const [edit, setEdit] = useState<Partial<Srv>>({});
  const consoleRef = useRef<HTMLPreElement>(null);

  const say = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2500); };
  const send = useCallback(async (c: object) => {
    const r = await rpc<string>("blanc_panel_cmd", { p_key: pkey, p_cmd: c });
    if (r !== "ok") say(r === "busy" ? "Phone is busy, try again" : r === "unknown" ? "Phone not connected" : "Could not send");
    return r === "ok";
  }, [pkey]);

  useEffect(() => {
    let stop = false;
    const pull = async () => {
      if (document.hidden) return;
      const r = await rpc<Snap | null>("blanc_panel_get", { p_key: pkey });
      if (stop) return;
      if (r === null) { setMissing(true); return; }
      setMissing(false); setSnap(r);
    };
    void pull();
    const id = setInterval(() => void pull(), 3000);
    return () => { stop = true; clearInterval(id); };
  }, [pkey]);

  useEffect(() => { if (sel) void send({ t: "watch", id: sel }); }, [sel, send]);
  useEffect(() => { const el = consoleRef.current; if (el) el.scrollTop = el.scrollHeight; }, [snap?.console]);
  useEffect(() => { void send({ t: "versions", software: create.software }); }, [create.software, send]);

  if (missing || !snap) {
    return (
      <section className="wrap section page narrow">
        <h1 className="h1">Server panel</h1>
        <div style={box}>{missing ? "Phone not connected yet. In Blanc Launcher open Host, switch on Website panel, and open the link it gives. Run supabase/blanc_remote.sql once if you have not." : "Connecting..."}</div>
      </section>
    );
  }

  const st = snap.state, online = snap.age < 40;
  const servers = st.servers ?? [];
  const cur = servers.find((s) => s.id === sel) ?? null;
  const runId = st.status?.serverId;
  const stateOf = (id: string) => (runId === id ? st.status.state : "OFF");
  const vers = st.versions?.[create.software] ?? [];
  const addr = cur && runId === cur.id ? st.e4 || st.status.publicAddress : "";

  const doCreate = async () => {
    if (!create.mcVersion) return say("Pick a version");
    if (await send({ t: "create", ...create })) say("Creating server on your phone...");
  };
  const saveSettings = async () => { if (cur && (await send({ t: "settings", id: cur.id, s: edit }))) { say("Saved. Restart the server to apply."); setEdit({}); } };
  const val = <K extends keyof Srv>(k: K): Srv[K] => (cur && k in edit ? (edit[k] as Srv[K]) : (cur as Srv)[k]);
  const setE = <K extends keyof Srv>(k: K, v: Srv[K]) => setEdit((e) => ({ ...e, [k]: v }));
  const pickLogo = (f: File | undefined) => {
    if (!f || !cur) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = 64; c.height = 64;
      c.getContext("2d")!.drawImage(img, 0, 0, 64, 64);
      void send({ t: "logo", id: cur.id, png: c.toDataURL("image/png").split(",")[1] }).then((ok) => ok && say("Logo sent"));
    };
    img.src = URL.createObjectURL(f);
  };

  const check = (k: keyof Srv, label: string) => (
    <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "8px 0" }}>
      <input type="checkbox" checked={Boolean(val(k))} onChange={(e) => setE(k, e.target.checked as never)} /> {label}
    </label>
  );
  const sel2 = (k: keyof Srv, opts: string[]) => (
    <select style={inp} value={String(val(k))} onChange={(e) => setE(k, e.target.value as never)}>{opts.map((o) => <option key={o}>{o}</option>)}</select>
  );

  return (
    <section className="wrap section page narrow">
      <h1 className="h1">Server panel</h1>
      <div style={{ ...box, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span><b style={{ color: online ? "#5cd66c" : "#ff5a5a" }}>{online ? "● Phone online" : "● Phone offline"}</b> {online ? "" : "(keep the launcher open and connected)"}</span>
        <span style={{ opacity: 0.7 }}>Your servers run on your phone. Keep it on and online.</span>
      </div>

      <div style={box}>
        <h3>Your servers</h3>
        {servers.length === 0 && <p style={{ opacity: 0.7 }}>No servers yet. Create one below.</p>}
        {servers.map((s) => (
          <div key={s.id} onClick={() => setSel(s.id)} style={{ padding: 12, margin: "8px 0", borderRadius: 12, cursor: "pointer", border: `1px solid ${sel === s.id ? "#7c3aed" : "#2b3047"}`, background: "#0b0d14", display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <span><b>{s.name}</b> <span style={{ opacity: 0.6 }}>{s.software} {s.mcVersion}</span></span>
            <span style={{ color: stateColor(stateOf(s.id)) }}>{s.installed ? stateOf(s.id) : "INSTALLING"}{runId === s.id && st.status.players >= 0 ? ` · ${st.status.players}/${st.status.maxPlayers}` : ""}</span>
          </div>
        ))}
      </div>

      {cur && (
        <div style={box}>
          <h3>{cur.name}</h3>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "8px 0" }}>
            <button className="btn primary" onClick={() => send({ t: "start", id: cur.id }).then((o) => o && say("Starting..."))}>Start</button>
            <button className="btn" onClick={() => send({ t: "stop", id: cur.id }).then((o) => o && say("Stopping..."))}>Stop</button>
            <button className="btn" onClick={() => { if (confirm("Delete this server and its world?")) { void send({ t: "delete", id: cur.id }); setSel(""); } }}>Delete</button>
          </div>
          {addr && <p>Address: <code>{addr}</code> <button className="btn" onClick={() => { void navigator.clipboard.writeText(addr); say("Copied"); }}>Copy</button></p>}
          {st.status.message && runId === cur.id && <p style={{ opacity: 0.7 }}>{st.status.message}</p>}
          <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
            {(["console", "settings"] as const).map((t) => <button key={t} className={"btn" + (tab === t ? " primary" : "")} onClick={() => setTab(t)}>{t === "console" ? "Console" : "Settings"}</button>)}
          </div>
          {tab === "console" ? (
            <>
              <pre ref={consoleRef} style={{ background: "#05060a", borderRadius: 10, padding: 10, height: 280, overflow: "auto", fontSize: 11, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{snap.watch === cur.id ? snap.console || "No output yet." : "Loading console..."}</pre>
              <form onSubmit={(e) => { e.preventDefault(); if (cmd.trim()) { void send({ t: "command", id: cur.id, text: cmd }); setCmd(""); } }} style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <input style={inp} value={cmd} onChange={(e) => setCmd(e.target.value)} placeholder="Type a command, e.g. say hello, op Steve, list" />
                <button className="btn primary" type="submit">Send</button>
              </form>
            </>
          ) : (
            <div>
              <label style={lbl}>Server name</label><input style={inp} value={String(val("name"))} onChange={(e) => setE("name", e.target.value)} />
              <label style={lbl}>Description (MOTD)</label><input style={inp} value={String(val("description"))} onChange={(e) => setE("description", e.target.value)} />
              <label style={lbl}>Logo (64x64 image)</label><input type="file" accept="image/*" onChange={(e) => pickLogo(e.target.files?.[0])} />
              {check("onlineMode", "Online mode (only real Minecraft accounts; turn off for cracked / offline launchers)")}
              {check("pvp", "PvP")}{check("whitelist", "Whitelist")}{check("allowFlight", "Allow flight")}{check("commandBlocks", "Command blocks")}
              {check("autoSleep", "Sleep when empty (wakes when someone joins)")}{check("tunnelEnabled", "Public tunnel (e4mc / bore address)")}{check("performancePreset", "Phone performance preset")}
              <label style={lbl}>Game mode</label>{sel2("gamemode", ["survival", "creative", "adventure", "spectator"])}
              <label style={lbl}>Difficulty</label>{sel2("difficulty", ["peaceful", "easy", "normal", "hard"])}
              <label style={lbl}>Max players</label><input style={inp} type="number" value={Number(val("maxPlayers"))} onChange={(e) => setE("maxPlayers", Number(e.target.value))} />
              <label style={lbl}>RAM (MB)</label><input style={inp} type="number" value={Number(val("ramMb"))} onChange={(e) => setE("ramMb", Number(e.target.value))} />
              <label style={lbl}>View distance</label><input style={inp} type="number" value={Number(val("viewDistance"))} onChange={(e) => setE("viewDistance", Number(e.target.value))} />
              <label style={lbl}>World seed (new worlds)</label><input style={inp} value={String(val("seed"))} onChange={(e) => setE("seed", e.target.value)} />
              <div style={{ marginTop: 12 }}><button className="btn primary" disabled={Object.keys(edit).length === 0} onClick={() => void saveSettings()}>Save settings</button></div>
            </div>
          )}
        </div>
      )}

      <div style={box}>
        <h3>Create a server</h3>
        <label style={lbl}>Name</label><input style={inp} value={create.name} onChange={(e) => setCreate({ ...create, name: e.target.value })} />
        <label style={lbl}>Software</label>
        <select style={inp} value={create.software} onChange={(e) => setCreate({ ...create, software: e.target.value, mcVersion: "" })}>
          {(st.softwares ?? []).map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <label style={lbl}>Minecraft version</label>
        <select style={inp} value={create.mcVersion} onChange={(e) => setCreate({ ...create, mcVersion: e.target.value })}>
          <option value="">{vers.length ? "Choose a version" : "Loading versions from your phone..."}</option>
          {vers.map((v) => <option key={v}>{v}</option>)}
        </select>
        <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "10px 0" }}><input type="checkbox" checked={create.onlineMode} onChange={(e) => setCreate({ ...create, onlineMode: e.target.checked })} /> Online mode</label>
        <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "10px 0" }}><input type="checkbox" checked={create.tunnelEnabled} onChange={(e) => setCreate({ ...create, tunnelEnabled: e.target.checked })} /> Public tunnel address (e4mc / bore)</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div><label style={lbl}>Game mode</label><select style={inp} value={create.gamemode} onChange={(e) => setCreate({ ...create, gamemode: e.target.value })}>{["survival", "creative", "adventure"].map((o) => <option key={o}>{o}</option>)}</select></div>
          <div><label style={lbl}>Difficulty</label><select style={inp} value={create.difficulty} onChange={(e) => setCreate({ ...create, difficulty: e.target.value })}>{["peaceful", "easy", "normal", "hard"].map((o) => <option key={o}>{o}</option>)}</select></div>
          <div><label style={lbl}>Max players</label><input style={inp} type="number" value={create.maxPlayers} onChange={(e) => setCreate({ ...create, maxPlayers: Number(e.target.value) })} /></div>
          <div><label style={lbl}>RAM (MB)</label><input style={inp} type="number" value={create.ramMb} onChange={(e) => setCreate({ ...create, ramMb: Number(e.target.value) })} /></div>
        </div>
        <div style={{ marginTop: 14 }}><button className="btn primary" onClick={() => void doCreate()}>Create server</button></div>
        <p style={{ opacity: 0.65, fontSize: 12 }}>The phone downloads the server (1 to 3 minutes). Online mode needs real Minecraft accounts.</p>
      </div>
      {toast && <div style={{ position: "fixed", left: "50%", bottom: 24, transform: "translateX(-50%)", background: "#7c3aed", color: "#fff", padding: "10px 18px", borderRadius: 99, zIndex: 50 }}>{toast}</div>}
    </section>
  );
}
