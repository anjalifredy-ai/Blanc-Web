import { createHmac } from "node:crypto";
import { HttpError, body, route } from "./_lib.js";

const SUPABASE = "https://xsqdjnbjzlcxzbgruutt.supabase.co";
// Publishable (public) key of the same project the launcher uses. It can only call the vc_* functions.
const PUBLISHABLE = "sb_publishable_UXFNH-BRJeojOlm4ZWTb3g_x_EE2EAc";

/** Hands out a short-lived LiveKit join token. Live rooms: only the owner may publish, everyone else just watches. */
export default route(async (req) => {
  const key = process.env.LIVEKIT_API_KEY, secret = process.env.LIVEKIT_API_SECRET;
  if (!key || !secret) throw new HttpError(503, "Voice is not set up yet.");
  const b = body(req);
  const room = String(b.room ?? ""), identity = String(b.identity ?? "").slice(0, 64), name = String(b.name ?? "Player").slice(0, 32);
  const ownerKey = String(b.ownerKey ?? "");
  if (!/^[0-9a-f-]{36}$/.test(room) || identity.length < 3) throw new HttpError(400, "Bad request.");

  const r = await fetch(SUPABASE + "/rest/v1/rpc/vc_check", {
    method: "POST",
    headers: { apikey: PUBLISHABLE, Authorization: "Bearer " + PUBLISHABLE, "Content-Type": "application/json" },
    body: JSON.stringify({ p_id: room, p_key: ownerKey })
  });
  if (!r.ok) throw new HttpError(502, "Room lookup failed.");
  const info = (await r.json()) as { exists?: boolean; kind?: string; owner?: boolean };
  if (!info.exists) throw new HttpError(404, "This room no longer exists.");
  const canPublish = info.kind !== "live" || info.owner === true;

  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "HS256", typ: "JWT" });
  const pay = b64({
    iss: key, sub: identity, name, nbf: now - 10, exp: now + 6 * 3600,
    video: { room, roomJoin: true, canPublish, canSubscribe: true, canPublishData: true }
  });
  const sig = createHmac("sha256", secret).update(head + "." + pay).digest("base64url");
  return { token: head + "." + pay + "." + sig, url: process.env.LIVEKIT_URL || "wss://luvsh3pg.livekit.cloud", canPublish, owner: info.owner === true };
});
