import { useState } from "react";

const TABS = ["PLAY", "INSTALLATIONS", "SKINS", "MODS"];

/** A hand-drawn CSS mock of the Blanc home screen. */
export default function LauncherMock() {
  const [tab, setTab] = useState(0);
  const [launching, setLaunching] = useState(false);
  const launch = () => { setLaunching(true); window.setTimeout(() => setLaunching(false), 2200); };
  return (
    <div className="mock float" aria-label="Blanc Launcher preview">
      <div className="mock-rail"><i className="mock-b">B</i><i /><i /><i /><i /></div>
      <div className="mock-main">
        <div className="mock-top">
          {TABS.map((t, i) => <button key={t} className={i === tab ? "on" : ""} onClick={() => setTab(i)}>{t}</button>)}
          <span className="mock-acct"><em>Playing as</em><b>RIKKY</b></span>
        </div>
        <div className="mock-hero">
          <div className="mock-sky" />
          <div className="mock-text">
            <small>{["Jump back in", "Your instances", "Your looks", "Your mods"][tab]}</small>
            <b>{["Fabric 1.21.11", "3 installed", "Skin & cape", "Manage in one place"][tab]}</b>
          </div>
          <button className={`mock-launch${launching ? " go" : ""}`} onClick={launch}>
            {launching ? "LAUNCHING…" : "LAUNCH 1.21.11"}
          </button>
        </div>
        <div className="mock-row"><span>MORE</span><i /><i /><i /><i /></div>
      </div>
    </div>
  );
}
