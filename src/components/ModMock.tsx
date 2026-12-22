import { useState } from "react";

const SETS: Record<string, { name: string; sub: string }[]> = {
  MODS: [
    { name: "Sodium", sub: "Rendering" }, { name: "Lithium", sub: "Game logic" },
    { name: "FerriteCore", sub: "Memory" }, { name: "Blanc Client", sub: "Bots & realms" },
  ],
  "RESOURCE PACKS": [{ name: "Soft Textures", sub: "Example" }, { name: "Night Sky Pack", sub: "Example" }],
  SHADERS: [{ name: "Sunrise Shader", sub: "Example" }, { name: "Clear Water", sub: "Example" }],
};

/** Interactive mini mod manager. */
export default function ModMock() {
  const tabs = Object.keys(SETS);
  const [tab, setTab] = useState(tabs[0]);
  const [off, setOff] = useState<Record<string, boolean>>({});
  return (
    <div className="modmock">
      <div className="mm-tabs">{tabs.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
      {SETS[tab].map((m) => {
        const key = `${tab}:${m.name}`;
        const disabled = !!off[key];
        return (
          <div key={key} className={`mm-row${disabled ? " dim" : ""}`}>
            <div className="mm-ico">{m.name[0]}</div>
            <div className="mm-t"><b>{m.name}</b><span>{m.sub}</span></div>
            <button className={`sw${disabled ? "" : " on"}`} aria-label={`Toggle ${m.name}`} onClick={() => setOff({ ...off, [key]: !disabled })}><i /></button>
          </div>
        );
      })}
    </div>
  );
}
