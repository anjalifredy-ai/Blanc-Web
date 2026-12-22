import { useEffect, useRef } from "react";

const CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT as string | undefined) || "";
const SLOT = (import.meta.env.VITE_ADSENSE_SLOT as string | undefined) || "";

declare global { interface Window { adsbygoogle?: unknown[] } }

let scriptAdded = false;
function ensureScript() {
  if (scriptAdded || !CLIENT) return;
  scriptAdded = true;
  if (document.querySelector('script[src*="adsbygoogle.js"]')) return; // already in index.html
  const s = document.createElement("script");
  s.async = true; s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
  document.head.appendChild(s);
}

/** Google AdSense slot. Without VITE_ADSENSE_CLIENT it shows a tidy placeholder instead. */
export default function AdSlot({ variant = "banner" }: { variant?: "banner" | "square" }) {
  const pushed = useRef(false);
  useEffect(() => {
    if (!CLIENT || !SLOT || pushed.current) return;
    ensureScript();
    pushed.current = true;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* blocked by an ad blocker */ }
  }, []);
  // Client id but no slot id yet: Google's Auto ads place ads themselves, so show no empty box.
  if (CLIENT && !SLOT) return null;
  return (
    <div className={`ad ad-${variant}`}>
      <span className="ad-label">Advertisement</span>
      {CLIENT && SLOT ? (
        <ins className="adsbygoogle" style={{ display: "block", width: "100%" }}
          data-ad-client={CLIENT} data-ad-slot={SLOT} data-ad-format="auto" data-full-width-responsive="true" />
      ) : (
        <div className="ad-placeholder">Your ad shows here</div>
      )}
    </div>
  );
}
