import { HttpError, body, route } from "./_lib.js";

interface SearchItem { id?: { videoId?: string } }
interface VideoItem {
  id: string;
  snippet?: { title?: string; channelTitle?: string; publishedAt?: string; liveBroadcastContent?: string };
  contentDetails?: { duration?: string };
  statistics?: { viewCount?: string };
}

const cache = new Map<string, { at: number; videos: unknown[] }>();
const TTL = 10 * 60 * 1000;

function seconds(iso: string | undefined): number {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso ?? "");
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
}

/** Video search through the official YouTube Data API. Only embeddable videos are returned, so every result can be played. */
export default route(async (req) => {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new HttpError(503, "Video search is not set up yet.");
  const b = body(req);
  const q = String(b.q ?? "").trim().slice(0, 100);
  const live = b.live === true, music = b.music === true;
  if (q.length < 2) throw new HttpError(400, "Type something to search.");

  const ck = JSON.stringify([q.toLowerCase(), live, music]);
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.at < TTL) return { videos: hit.videos };

  const sp = new URLSearchParams({
    part: "snippet", type: "video", maxResults: "25", q, key,
    videoEmbeddable: "true", videoSyndicated: "true", safeSearch: "moderate"
  });
  if (live) sp.set("eventType", "live");
  if (music) sp.set("videoCategoryId", "10");
  const s = await fetch("https://www.googleapis.com/youtube/v3/search?" + sp.toString());
  if (s.status === 403) throw new HttpError(429, "Daily video search limit reached. Try again tomorrow.");
  if (!s.ok) throw new HttpError(502, "YouTube search failed (" + s.status + ").");
  const found = ((await s.json()) as { items?: SearchItem[] }).items ?? [];
  const ids = found.map((i) => i.id?.videoId).filter((x): x is string => !!x);
  if (ids.length === 0) return { videos: [] };

  const v = await fetch("https://www.googleapis.com/youtube/v3/videos?" + new URLSearchParams({ part: "snippet,contentDetails,statistics", id: ids.join(","), key }).toString());
  if (!v.ok) throw new HttpError(502, "YouTube details failed (" + v.status + ").");
  const items = ((await v.json()) as { items?: VideoItem[] }).items ?? [];
  const videos = items.map((i) => ({
    id: i.id,
    title: i.snippet?.title ?? "",
    channel: i.snippet?.channelTitle ?? "",
    seconds: seconds(i.contentDetails?.duration),
    views: Number(i.statistics?.viewCount ?? 0),
    live: i.snippet?.liveBroadcastContent === "live",
    published: (i.snippet?.publishedAt ?? "").slice(0, 10)
  }));
  if (cache.size > 200) cache.clear();
  cache.set(ck, { at: Date.now(), videos });
  return { videos };
});
