// Live social counters — API only, no static fallback numbers.
//   1) /api/social (server-side: Vercel Edge in prod, vite middleware in dev)
//   2) Direct client fetch (CORS-open sources only)
// If every source fails, the getter returns null so the UI shows a placeholder
// instead of a saved/stale number.

export interface SocialMediaStats {
  instagram?: number | null;
  tiktok?: number | null;
  twitter?: number | null;
  youtube?: number | null;
  whatsapp?: number | null;
}

const CACHE_KEY = 'iabs_social_cache_v1';
export const SOCIAL_TTL_MS = 5 * 60 * 1000;

async function fetchJson(url: string, timeoutMs = 9000): Promise<any> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

/** Layer 1 — our server API (works in dev + prod, no CORS issues). */
async function viaServerApi(platform: 'tiktok' | 'instagram' | 'twitter' | 'youtube' | 'whatsapp'): Promise<number | null> {
  try {
    const j = await fetchJson(`/api/social?platform=${platform}`);
    return typeof j?.count === 'number' && j.count > 0 ? j.count : null;
  } catch {
    return null;
  }
}

function num(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v) && v > 0) return Math.round(v);
  if (typeof v === 'string') {
    const n = parseInt(v.replace(/[^\d]/g, ''), 10);
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  return null;
}

export async function getInstagramFollowers(username = 'absq'): Promise<number | null> {
  void username;
  return await viaServerApi('instagram');
}

export async function getTikTokFollowers(username = 'iabsq'): Promise<number | null> {
  void username;
  return await viaServerApi('tiktok');
}

export async function getTwitterFollowers(username = 'iABSq'): Promise<number | null> {
  const via = await viaServerApi('twitter');
  if (via) return via;
  // Layer 2a — FixTweet API (usually CORS-open)
  try {
    const d = await fetchJson(`https://api.fxtwitter.com/${username}`);
    const n = num(d?.user?.followers);
    if (n) return n;
  } catch {}
  // Layer 2b — vxTwitter API
  try {
    const d = await fetchJson(`https://api.vxtwitter.com/${username}`);
    const n = num(d?.followers_count);
    if (n) return n;
  } catch {}
  return null;
}

export async function getYouTubeSubscribers(channelId = 'UCdIM7MB-8G-FgE7ld3XAQ8w'): Promise<number | null> {
  const via = await viaServerApi('youtube');
  if (via) return via;
  // Layer 2a — LemnosLife operational API (no key, CORS-open, mirrors YouTube statistics)
  try {
    const d = await fetchJson(`https://yt.lemnoslife.com/noKey/channels?part=statistics&id=${channelId}`);
    const n = num(d?.items?.[0]?.statistics?.subscriberCount);
    if (n) return n;
  } catch {}
  // Layer 2b — Mixerno (usually CORS-open)
  try {
    const d = await fetchJson(`https://mixerno.space/api/youtube-channel-counter/user/${channelId}`);
    const entry = Array.isArray(d?.counts) ? d.counts.find((c: any) => c?.value === 'subscribers') : null;
    const n = num(entry?.count);
    if (n) return n;
  } catch {}
  // Layer 2c — Piped mirrors (kavin.rocks is often dead, try several)
  const mirrors = [
    'https://pipedapi.adminforge.de',
    'https://pipedapi.reallyaweso.me',
    'https://pipedapi.leptons.xyz',
    'https://pipedapi.kavin.rocks',
  ];
  for (const m of mirrors) {
    try {
      const d = await fetchJson(`${m}/channel/${channelId}`, 7000);
      const n = num(d?.subscriberCount);
      if (n) return n;
    } catch {}
  }
  return null;
}

export async function getWhatsAppSubscribers(): Promise<number | null> {
  return await viaServerApi('whatsapp');
}

export async function getAllSocialMediaStats(): Promise<SocialMediaStats> {
  const [instagram, tiktok, twitter, youtube, whatsapp] = await Promise.all([
    getInstagramFollowers('absq'),
    getTikTokFollowers('iabsq'),
    getTwitterFollowers('iABSq'),
    getYouTubeSubscribers('UCdIM7MB-8G-FgE7ld3XAQ8w'),
    getWhatsAppSubscribers(),
  ]);
  const stats: SocialMediaStats = { instagram, tiktok, twitter, youtube, whatsapp };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), stats }));
  } catch {}
  return stats;
}

/** Instant paint from cache — only fresh (≤ 5 min) live API values are trusted. */
export function readSocialCache(): (SocialMediaStats & { _fresh: boolean }) | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, stats } = JSON.parse(raw);
    if (!stats) return null;
    return { ...stats, _fresh: Date.now() - at < SOCIAL_TTL_MS };
  } catch {
    return null;
  }
}

export function formatFollowerCount(count: number): string {
  const trim = (v: number) => (v % 1 === 0 ? String(v) : v.toFixed(1));
  if (count >= 1000000) return `${trim(count / 1000000)}M+`;
  if (count >= 1000) return `${trim(count / 1000)}K+`;
  return count.toString();
}

export async function getCachedSocialMediaStats(): Promise<SocialMediaStats> {
  return getAllSocialMediaStats();
}
