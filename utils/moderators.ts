// Live moderator profiles from X (via fxtwitter) + accent colors + tiny image URLs.
// - Profiles refresh automatically (cache first, then silent update every few minutes).
// - Accent color = dominant color extracted from the moderator's avatar + banner.

export interface ModLiveProfile {
  name?: string;
  handle?: string;
  avatar?: string;
  banner?: string;
  bio?: string;
  followers?: number | null;
}

export interface ModLiveCache {
  at: number;
  data: Record<string, ModLiveProfile>;
}

export const MOD_LIVE_TTL_MS = 5 * 60 * 1000;
const LIVE_KEY = 'iabs_mods_live_v2';
const COLOR_KEY = 'iabs_mods_colors_v3';

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown) => {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / privacy mode */
  }
};

export const readLiveCache = (): ModLiveCache | null => {
  const c = readJson<ModLiveCache | null>(LIVE_KEY, null);
  return c && typeof c.at === 'number' && c.data && typeof c.data === 'object' ? c : null;
};

export const writeLiveCache = (data: Record<string, ModLiveProfile>) => {
  writeJson(LIVE_KEY, { at: Date.now(), data } as ModLiveCache);
};

export const isLiveStale = (c: ModLiveCache | null) => !c || Date.now() - c.at > MOD_LIVE_TTL_MS;

export const readColorCache = (): Record<string, string> => readJson<Record<string, string>>(COLOR_KEY, {});
export const writeColorCache = (colors: Record<string, string>) => writeJson(COLOR_KEY, colors);

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null);

function normalize(handle: string, u: any): ModLiveProfile | null {
  if (!u || typeof u !== 'object') return null;
  const name = String(u.name ?? '').trim();
  const avatar = String(u.avatar ?? u.avatar_url ?? '').trim();
  if (!name && !avatar) return null;
  return {
    name: name || handle,
    handle: String(u.handle ?? u.screen_name ?? handle),
    avatar,
    banner: String(u.banner ?? u.banner_url ?? '').trim(),
    bio: String(u.bio ?? u.description ?? '').trim(),
    followers: num(u.followers ?? u.followers_count),
  };
}

async function fetchFromProxy(handles: string[], signal?: AbortSignal): Promise<Record<string, ModLiveProfile>> {
  const c = new AbortController();
  const timer = window.setTimeout(() => c.abort(), 12000);
  const onAbort = () => c.abort();
  signal?.addEventListener('abort', onAbort);
  try {
    const r = await fetch(`/api/moderators?handles=${encodeURIComponent(handles.join(','))}`, {
      signal: c.signal,
      headers: { Accept: 'application/json' },
    });
    if (!r.ok) return {};
    const j: any = await r.json();
    const src = j?.profiles;
    const out: Record<string, ModLiveProfile> = {};
    if (src && typeof src === 'object') {
      for (const h of handles) {
        const p = normalize(h, src[h.toLowerCase()] ?? src[h]);
        if (p) out[h.toLowerCase()] = p;
      }
    }
    return out;
  } catch {
    return {};
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

async function fetchDirect(handles: string[], signal?: AbortSignal): Promise<Record<string, ModLiveProfile>> {
  const out: Record<string, ModLiveProfile> = {};
  const queue = [...handles];
  const worker = async () => {
    while (queue.length) {
      if (signal?.aborted) return;
      const h = queue.shift()!;
      const c = new AbortController();
      const timer = window.setTimeout(() => c.abort(), 7000);
      try {
        const r = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(h)}`, {
          signal: c.signal,
          headers: { Accept: 'application/json' },
        });
        if (r.ok) {
          const j: any = await r.json();
          const p = normalize(h, j?.user);
          if (p) out[h.toLowerCase()] = p;
        }
      } catch {
        /* ignore single failure */
      } finally {
        window.clearTimeout(timer);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, queue.length) }, worker));
  return out;
}

export async function fetchLiveProfiles(handles: string[], signal?: AbortSignal): Promise<Record<string, ModLiveProfile>> {
  const viaProxy = await fetchFromProxy(handles, signal);
  if (Object.keys(viaProxy).length > 0) return viaProxy;
  if (signal?.aborted) return {};
  return fetchDirect(handles, signal);
}

/** Tiny avatar URL (pbs.twimg.com profile images) — keeps the page light. */
export function avatarUrl(url: string, size: '200x200' | '400x400' = '200x200'): string {
  if (!url) return '';
  if (url.startsWith('/') || url.startsWith('data:')) return url;
  if (/(_(?:normal|bigger|mini|\d+x\d+))?\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(url)) {
    return url.replace(/(_(?:normal|bigger|mini|\d+x\d+))?\.(jpe?g|png|webp|gif)(\?.*)?$/i, `_${size}.$2`);
  }
  return url.replace(/\.(jpe?g|png|webp|gif)(\?.*)?$/i, `_${size}.$1$2`);
}

/** Tiny banner URL — 300x100 for color sampling, 600x200 for cards. */
export function bannerUrl(url: string, width: 300 | 600 | 1200 = 600): string {
  if (!url) return '';
  if (url.startsWith('/') || url.startsWith('data:')) return url;
  const h = Math.round(width / 3);
  if (/\/(?:\d+x\d+)(\?.*)?$/i.test(url)) return url.replace(/\/(?:\d+x\d+)(\?.*)?$/i, `/${width}x${h}$1`);
  // no dimensions present (e.g. fxtwitter banner id) — append them
  return url.replace(/(\?.*)?$/, `/${width}x${h}$1`);
}

/* ---------------- color extraction ---------------- */

const BUCKETS = 24;

function isSkinTone(h: number, s: number, l: number): boolean {
  // common skin tones: warm hues, low-mid saturation, mid lightness
  return h >= 8 && h <= 52 && s >= 0.12 && s < 0.5 && l >= 0.25 && l <= 0.88;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0, g = 0, b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const m = l - c / 2;
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

function loadImage(url: string, timeoutMs = 7000): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    if (typeof Image === 'undefined') { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    let done = false;
    const finish = (v: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      window.clearTimeout(t);
      img.onload = null;
      img.onerror = null;
      resolve(v);
    };
    const t = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img.naturalWidth > 0 ? img : null);
    img.onerror = () => finish(null);
    img.src = url;
  });
}

/** Most common vivid color across the given images (avatar + banner). */
export async function dominantAccent(urls: string[]): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const SIZE = 40;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const score = new Float64Array(BUCKETS);
  const sr = new Float64Array(BUCKETS);
  const sg = new Float64Array(BUCKETS);
  const sb = new Float64Array(BUCKETS);
  let loadedAny = false;
  // fallback accumulators (all non-transparent, non-pure-black/white pixels)
  let fbR = 0, fbG = 0, fbB = 0, fbN = 0;

  // skin filtering is handled via the runPass skipSkin flag.
  // First pass: strict (skip skin, high sat)
  const runPass = async (minSat: number, skipSkin: boolean): Promise<boolean> => {
    for (let k = 0; k < BUCKETS; k++) { score[k] = 0; sr[k] = 0; sg[k] = 0; sb[k] = 0; }
    let any = false;
    for (const url of urls) {
      if (!url) continue;
      const img = await loadImage(url);
      if (!img) continue;
      try {
        ctx.clearRect(0, 0, SIZE, SIZE);
        ctx.drawImage(img, 0, 0, SIZE, SIZE);
        const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
        loadedAny = true;
        any = true;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 140) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const max = Math.max(r, g, b), min = Math.min(r, g, b);
          if (max < 40 || min > 232) continue;
          const v = max / 255;
          const s = max === 0 ? 0 : (max - min) / max;
          // fallback accumulator: count every non-extreme pixel (even grayscale)
          fbR += r; fbG += g; fbB += b; fbN++;
          if (s < minSat) continue;
          const [h, ss, ll] = rgbToHsl(r, g, b);
          if (skipSkin && isSkinTone(h, ss, ll)) continue;
          const k = Math.min(BUCKETS - 1, Math.floor((h / 360) * BUCKETS));
          // weight: saturation^3 favors vivid colors; value boosts brights
          const w = s * s * s * (0.25 + 0.75 * v);
          score[k] += w;
          sr[k] += r * w;
          sg[k] += g * w;
          sb[k] += b * w;
        }
      } catch {
        /* tainted canvas -> skip this image */
      }
    }
    return any;
  };

  // Pass 1: strict
  await runPass(0.3, true);
  let best = -1;
  for (let k = 0; k < BUCKETS; k++) if (score[k] > 0 && (best < 0 || score[k] > score[best])) best = k;

  // Pass 2: relaxed if no winner
  if (best < 0) {
    await runPass(0.18, true);
    for (let k = 0; k < BUCKETS; k++) if (score[k] > 0 && (best < 0 || score[k] > score[best])) best = k;
  }
  // Pass 3: no skin filter
  if (best < 0) {
    await runPass(0.12, false);
    for (let k = 0; k < BUCKETS; k++) if (score[k] > 0 && (best < 0 || score[k] > score[best])) best = k;
  }

  if (!loadedAny) return null;

  if (best >= 0) {
    const r = sr[best] / score[best];
    const g = sg[best] / score[best];
    const b = sb[best] / score[best];
    const [h, s, l] = rgbToHsl(r, g, b);
    const S2 = Math.max(0.5, Math.min(0.88, s * 1.1));
    const L2 = Math.max(0.42, Math.min(0.68, l));
    const [rr, gg, bb] = hslToRgb(h, S2, L2);
    return toHex(rr, gg, bb);
  }

  // Last resort: average of all sampled pixels (never random)
  if (fbN > 0) {
    const r = fbR / fbN, g = fbG / fbN, b = fbB / fbN;
    const [h, s, l] = rgbToHsl(r, g, b);
    // grayscale / very muted image -> use on-brand red instead of a noisy hue
    if (s < 0.1) return '#ff2f3a';
    const S2 = Math.max(0.45, Math.min(0.8, s));
    const L2 = Math.max(0.42, Math.min(0.68, l));
    const [rr, gg, bb] = hslToRgb(h, S2, L2);
    return toHex(rr, gg, bb);
  }

  return null;
}

const PALETTE = ['#ff6b6b', '#ff9452', '#ffc65c', '#8be07a', '#33d6a6', '#35c9e8', '#5b9dff', '#8f86ff', '#c77dff', '#f472b6', '#fb7185', '#facc15'];

export function fallbackAccent(key: string): string {
  // Never return a "random" palette color — use the on-brand red so unextractable
  // (e.g. grayscale) moderators still look consistent instead of arbitrary.
  return '#ff2f3a';
}
