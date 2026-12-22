import { useEffect, useRef, useState } from "react";
import { BOT_LINES, BOT_STYLES } from "../data";

/** Looping, typing chat that shows how Blanc bots talk. */
export default function BotDemo() {
  const [shown, setShown] = useState(1);
  const [typed, setTyped] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const line = BOT_LINES[shown - 1];
    const t = window.setTimeout(() => {
      if (typed < line.text.length) setTyped(typed + 1);
      else if (shown < BOT_LINES.length) { setShown(shown + 1); setTyped(0); }
      else { setShown(1); setTyped(0); }
    }, typed < line.text.length ? 32 : 1300);
    return () => window.clearTimeout(t);
  }, [shown, typed]);
  useEffect(() => { box.current?.scrollTo({ top: 9999, behavior: "smooth" }); }, [shown, typed]);
  return (
    <div className="botdemo">
      <div className="bd-head"><i /><i /><i /><span>Blanc world · 3 bots online</span></div>
      <div className="bd-body" ref={box}>
        {BOT_LINES.slice(0, shown).map((l, i) => {
          const last = i === shown - 1;
          const text = last ? l.text.slice(0, typed) : l.text;
          return (
            <div key={i} className={`bd-msg ${l.who === "You" ? "me" : ""}`}>
              <b>{l.who}</b>{text}{last && typed < l.text.length ? <span className="caret" /> : null}
              {l.mood && !(last && typed < l.text.length) ? <em className={`mood m-${l.mood}`}>{l.mood}</em> : null}
            </div>
          );
        })}
      </div>
      <div className="bd-wave" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 70}ms` }} />)}</div>
      <div className="bd-styles">{BOT_STYLES.map((s) => <span key={s}>{s}</span>)}</div>
    </div>
  );
}
