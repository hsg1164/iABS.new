/* =====================================================================
   Kick public API layer — كل البيانات حقيقية من Kick عبر بروكسي /api/kick
   ===================================================================== */

const PROXY = (url: string) => `/api/kick?endpoint=${encodeURIComponent(url)}`;

async function getJson<T = any>(url: string): Promise<T> {
    const res = await fetch(PROXY(url), { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Kick ${res.status}`);
    return (await res.json()) as T;
}

/* ------------------------------ helpers ------------------------------ */
const pickFromSet = (set?: string): string => {
    const parts = String(set || '').trim().split(/\s*,\s*/).filter(Boolean);
    if (!parts.length) return '';
    let best = '';
    let bestW = -1;
    for (const p of parts) {
        const [u, wRaw] = p.trim().split(/\s+/);
        const w = parseInt(wRaw || '0', 10) || 0;
        if (w <= 1400 && w > bestW) { bestW = w; best = u; }
    }
    return best || parts[0].trim().split(/\s+/)[0];
};

/** يستخرج أفضل رابط صورة من أشكال Kick المختلفة (banner / thumbnail / srcset / responsive) */
export const kImg = (o: any): string => {
    if (!o) return '';
    if (typeof o === 'string') return o;
    const set = pickFromSet(o.srcset || o.responsive || o.srcSet);
    if (set) return set;
    return o.src || o.url || o.conversion || '';
};

const num = (v: any, fallback = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
};

/** يحوّل تواريخ Kick غير القياسية ("2026-12-28 14:39:08") إلى ISO صالح */
const isoDate = (s: any): string => {
    if (!s) return '';
    const t = String(s).trim();
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(t)) return t.replace(' ', 'T') + (/[zZ]|[+-]\d{2}:?\d{2}$/.test(t) ? '' : 'Z');
    return t;
};

/* ------------------------------ types ------------------------------ */
export type KCat = { id: number; name: string; slug: string; viewers: number; thumb: string; tags: string[] };

export type KSearchChannel = {
    id: number; slug: string; name: string; avatar: string;
    live: boolean; verified: boolean; followers: number;
};

export type KLive = {
    id: string; slug: string; name: string; title: string;
    cat: string; catId: number; catSlug: string;
    lang: string; mature: boolean; viewers: number;
    thumb: string; avatar: string; verified: boolean;
    startedAt: string; tags: string[];
};

export type KClip = {
    id: string; title: string; creator: string;
    channelSlug: string; channelName: string; channelAvatar: string;
    views: number; likes: number; duration: number;
    createdAt: string; thumb: string; src: string; cat: string;
};

export type KVod = {
    id: string; channelId: number; channelSlug: string; channelName: string; channelAvatar: string;
    title: string; views: number; duration: number; startTime: string;
    thumb: string; cat: string; lang: string;
};

export type KSocial = { label: string; handle: string; url: string };

export type KChannel = {
    id: number; slug: string; name: string; verified: boolean; followers: number;
    avatar: string; banner: string; bio: string;
    live: boolean; liveTitle: string; liveViewers: number; liveThumb: string;
    liveCat: string; liveCatId: number; liveCatSlug: string; liveLang: string; liveStartedAt: string; liveTags: string[];
    recentCats: KCat[];
    socials: KSocial[];
    clips: KClip[];
    vods: KVod[];
};

export type KHome = {
    featured: KLive[];
    forYou: KLive[];
    categories: KCat[];
    sections: { cat: KCat; streams: KLive[] }[];
    clips: KClip[];
};

export type KSearchResult = {
    channels: KSearchChannel[];
    categories: KCat[];
    live: KLive[];
};

/* ------------------------------ mappers ------------------------------ */
const mapCat = (r: any): KCat => ({
    id: num(r?.id),
    name: r?.name || '',
    slug: r?.slug || '',
    viewers: num(r?.viewers ?? r?.livestream_count),
    thumb: kImg(r?.banner) || kImg(r?.thumbnail) || kImg(r?.category?.banner),
    tags: Array.isArray(r?.tags) ? r.tags.filter(Boolean) : [],
});

const mapLive = (r: any): KLive => {
    const ch = r?.channel || {};
    const cat = r?.category || {};
    const chId = num(ch.id);
    return {
        id: String(r?.id || `${ch?.slug || ''}-${r?.start_time || ''}`),
        slug: ch?.slug || '',
        name: ch?.username || ch?.slug || '',
        title: r?.title || '',
        cat: cat?.name || '',
        catId: num(cat?.id),
        catSlug: cat?.slug || '',
        lang: r?.language || '',
        mature: !!r?.is_mature,
        viewers: num(r?.viewer_count),
        thumb: kImg(r?.thumbnail) || (chId ? `https://web.kick.com/api/v1/channels/${chId}/thumbnail.jpeg?height=720` : ''),
        avatar: ch?.profile_pic || ch?.profile_picture || '',
        verified: !!(ch?.verified || ch?.is_verified),
        startedAt: isoDate(r?.start_time),
        tags: Array.isArray(r?.tags) ? r.tags.filter(Boolean) : [],
    };
};

const mapClip = (r: any): KClip => ({
    id: String(r?.id || ''),
    title: r?.title || '',
    creator: r?.creator?.username || r?.creator?.slug || '',
    channelSlug: r?.channel?.slug || '',
    channelName: r?.channel?.username || r?.channel?.slug || '',
    channelAvatar: r?.channel?.profile_picture || '',
    views: num(r?.view_count ?? r?.views),
    likes: num(r?.likes_count ?? r?.likes),
    duration: num(r?.duration),
    createdAt: isoDate(r?.created_at),
    thumb: r?.thumbnail_url || '',
    src: r?.video_url || r?.clip_url || '',
    cat: r?.category?.name || '',
});

const buildSocials = (u: any): KSocial[] => {
    const out: KSocial[] = [];
    const add = (label: string, handle: any, url: (h: string) => string) => {
        const h = String(handle || '').trim();
        if (h) out.push({ label, handle: h, url: url(h) });
    };
    add('Instagram', u?.instagram, h => `https://instagram.com/${h.replace(/^@/, '')}`);
    add('X', u?.twitter, h => `https://x.com/${h.replace(/^@/, '')}`);
    add('YouTube', u?.youtube, h => h.startsWith('http') ? h : `https://youtube.com/${h.startsWith('@') ? h : '@' + h}`);
    add('Discord', u?.discord, h => h.startsWith('http') ? h : `https://discord.gg/${h}`);
    add('TikTok', u?.tiktok, h => `https://tiktok.com/@${h.replace(/^@/, '')}`);
    add('Facebook', u?.facebook, h => `https://facebook.com/${h}`);
    return out;
};

const mapChannel = (raw: any): KChannel => {
    const u = raw?.user || {};
    const ls = raw?.livestream;
    const recent: any[] = Array.isArray(raw?.recent_categories) ? raw.recent_categories : [];
    const liveCats: any[] = Array.isArray(ls?.categories) && ls.categories.length ? ls.categories : recent;
    const lc = liveCats[0] || {};
    const chId = num(raw?.id);
    return {
        id: chId,
        slug: raw?.slug || '',
        name: u?.username || raw?.slug || '',
        verified: !!raw?.verified,
        followers: num(raw?.followers_count),
        avatar: u?.profile_pic || '',
        banner: kImg(raw?.offline_banner_image) || kImg(raw?.banner_image),
        bio: String(u?.bio || '').trim(),
        live: !!ls,
        liveTitle: ls?.session_title || '',
        liveViewers: num(ls?.viewer_count),
        liveThumb: chId ? `https://web.kick.com/api/v1/channels/${chId}/thumbnail.jpeg?height=720` : '',
        liveCat: lc?.name || '',
        liveCatId: num(lc?.id),
        liveCatSlug: lc?.slug || '',
        liveLang: ls?.language || raw?.language || '',
        liveStartedAt: isoDate(ls?.start_time || ls?.created_at),
        liveTags: Array.isArray(ls?.tags) ? ls.tags.filter(Boolean) : [],
        recentCats: recent.map(mapCat).filter(c => !!c.id),
        socials: buildSocials(u),
        clips: [],
        vods: [],
    };
};

export const liveFromChannel = (ch: KChannel): KLive => ({
    id: `ch-${ch.slug}-${ch.liveStartedAt}`,
    slug: ch.slug,
    name: ch.name,
    title: ch.liveTitle,
    cat: ch.liveCat || ch.recentCats[0]?.name || '',
    catId: ch.liveCatId || ch.recentCats[0]?.id || 0,
    catSlug: ch.liveCatSlug || ch.recentCats[0]?.slug || '',
    lang: (ch.liveLang || '').toLowerCase().slice(0, 2),
    mature: false,
    viewers: ch.liveViewers,
    thumb: ch.liveThumb,
    avatar: ch.avatar,
    verified: ch.verified,
    startedAt: ch.liveStartedAt,
    tags: ch.liveTags,
});

/* ------------------------------ fetchers ------------------------------ */
const uniqStreams = (list: KLive[]): KLive[] => {
    const seen = new Set<string>();
    const out: KLive[] = [];
    for (const s of list) {
        const k = s.slug || s.id;
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push(s);
    }
    return out;
};

export async function fetchLivestreams(opts: { language?: 'ar' | 'en'; limit?: number; categoryId?: number } = {}): Promise<KLive[]> {
    const p = new URLSearchParams({ limit: String(opts.limit ?? 24), sort: 'featured' });
    if (opts.language) p.set('language', opts.language);
    if (opts.categoryId) p.set('category_id', String(opts.categoryId));
    const j = await getJson(`https://web.kick.com/api/v1/livestreams?${p.toString()}`);
    const arr: any[] = Array.isArray(j?.data?.livestreams) ? j.data.livestreams : [];
    return uniqStreams(arr.map(mapLive).filter(s => !!s.slug));
}

export async function fetchTopCategories(): Promise<KCat[]> {
    const j = await getJson('https://kick.com/api/v1/categories/top');
    const arr: any[] = Array.isArray(j) ? j : Array.isArray(j?.data) ? j.data : [];
    return arr.map(mapCat).filter(c => !!c.id);
}

export async function fetchGlobalClips(page = 1): Promise<{ clips: KClip[]; hasMore: boolean }> {
    const j = await getJson(`https://kick.com/api/v2/clips?sort=view&time=all&page=${page}`);
    const arr: any[] = Array.isArray(j?.clips) ? j.clips : [];
    return { clips: arr.map(mapClip).filter(c => !!c.id && !!c.src), hasMore: !!j?.nextCursor };
}

export async function fetchChannelCore(slug: string): Promise<KChannel> {
    const raw = await getJson(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}`);
    const ch = mapChannel(raw);
    if (!ch.slug) throw new Error('Channel not found');
    return ch;
}

export async function fetchChannelClips(slug: string): Promise<KClip[]> {
    const j = await getJson(`https://kick.com/api/v2/channels/${encodeURIComponent(slug)}/clips`);
    const arr: any[] = Array.isArray(j?.clips) ? j.clips : [];
    return arr
        .map(mapClip)
        .filter(c => !!c.id && !!c.src)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function fetchChannelVods(ch: KChannel): Promise<KVod[]> {
    if (!ch.id) return [];
    const base = {
        channelId: ch.id,
        channelSlug: ch.slug,
        channelName: ch.name,
        channelAvatar: ch.avatar,
    };
    try {
        const j = await getJson(`https://web.kick.com/api/v1/channels/${ch.id}/videos`);
        const arr: any[] = Array.isArray(j?.data) ? j.data : [];
        return arr.map((v: any): KVod => ({
            ...base,
            id: String(v?.id || ''),
            title: v?.title || '',
            views: num(v?.viewer_count ?? v?.views),
            duration: num(v?.duration),
            startTime: isoDate(v?.start_time || v?.created_at),
            thumb: kImg(v?.thumbnail),
            cat: v?.category?.name || '',
            lang: v?.language || '',
        })).filter(v => !!v.id);
    } catch {
        /* fallback: v2 videos (duration بالمللي ثانية) */
    }
    try {
        const arr = await getJson<any[]>(`https://kick.com/api/v2/channels/${encodeURIComponent(ch.slug)}/videos`);
        if (!Array.isArray(arr)) return [];
        return arr.map((v: any): KVod => ({
            ...base,
            id: String(v?.id || ''),
            title: v?.session_title || '',
            views: num(v?.views ?? v?.viewer_count),
            duration: Math.round(num(v?.duration) > 100000 ? num(v.duration) / 1000 : num(v?.duration)),
            startTime: isoDate(v?.start_time || v?.created_at),
            thumb: kImg(v?.thumbnail),
            cat: v?.categories?.[0]?.name || '',
            lang: v?.language || '',
        })).filter(v => !!v.id);
    } catch {
        return [];
    }
}

export async function fetchChannelFull(slug: string): Promise<KChannel> {
    const core = await fetchChannelCore(slug);
    const [clips, vods] = await Promise.all([
        fetchChannelClips(slug).catch(() => [] as KClip[]),
        fetchChannelVods(core).catch(() => [] as KVod[]),
    ]);
    return { ...core, clips, vods };
}

export async function fetchVodUrl(channelId: number, videoId: string): Promise<string> {
    const j = await getJson(`https://web.kick.com/api/v1/channels/${channelId}/videos/${encodeURIComponent(videoId)}`);
    const url = j?.data?.recording_url;
    if (!url) throw new Error('VOD unavailable');
    return String(url);
}

export async function searchKick(query: string): Promise<KSearchResult> {
    const j = await getJson(`https://search.kick.com/api/v1/search/enriched?query=${encodeURIComponent(query)}`);
    const d = j?.data || {};
    const channels: KSearchChannel[] = (Array.isArray(d.channels) ? d.channels : [])
        .map((c: any) => ({
            id: num(c?.id),
            slug: c?.slug || '',
            name: c?.username || c?.slug || '',
            avatar: c?.profile_picture || '',
            live: !!c?.is_live,
            verified: !!c?.is_verified,
            followers: num(c?.follower_count),
        }))
        .filter((c: KSearchChannel) => !!c.slug);
    const categories: KCat[] = (Array.isArray(d.categories) ? d.categories : []).map(mapCat).filter((c: KCat) => !!c.id);
    const live: KLive[] = (Array.isArray(d.livestreams) ? d.livestreams : []).map(mapLive).filter((s: KLive) => !!s.slug);
    return { channels, categories, live: uniqStreams(live) };
}

export async function fetchHome(): Promise<KHome> {
    const [arRes, enRes, catRes, clipRes] = await Promise.allSettled([
        fetchLivestreams({ language: 'ar', limit: 30 }),
        fetchLivestreams({ language: 'en', limit: 30 }),
        fetchTopCategories(),
        fetchGlobalClips(1),
    ]);
    const ar = arRes.status === 'fulfilled' ? arRes.value : [];
    const en = enRes.status === 'fulfilled' ? enRes.value : [];
    if (arRes.status === 'rejected' && enRes.status === 'rejected') throw new Error('Kick API unavailable');

    const merged = uniqStreams([...ar, ...en]);
    const featured = merged.slice(0, 10);
    const forYou = [...merged].sort((a, b) => b.viewers - a.viewers);
    const categories = catRes.status === 'fulfilled' ? catRes.value : [];
    const clips = clipRes.status === 'fulfilled' ? clipRes.value.clips : [];

    const picks: KCat[] = [];
    const jc = categories.find(c => c.slug === 'just-chatting' || c.id === 15);
    const gta = categories.find(c => /grand theft auto/i.test(c.name)) || categories.find(c => c.id === 8);
    for (const c of [jc, gta, ...categories]) {
        if (!c) continue;
        if (picks.length >= 2) break;
        if (!picks.some(p => p.id === c.id)) picks.push(c);
    }

    const sections = await Promise.all(picks.map(async (cat) => {
        try {
            const [a, b] = await Promise.all([
                fetchLivestreams({ language: 'ar', limit: 10, categoryId: cat.id }).catch(() => [] as KLive[]),
                fetchLivestreams({ language: 'en', limit: 10, categoryId: cat.id }).catch(() => [] as KLive[]),
            ]);
            let streams = uniqStreams([...a, ...b]).sort((x, y) => y.viewers - x.viewers).slice(0, 10);
            if (!streams.length) streams = merged.filter(s => s.catId === cat.id).slice(0, 10);
            return { cat, streams };
        } catch {
            return { cat, streams: merged.filter(s => s.catId === cat.id).slice(0, 10) };
        }
    }));

    return { featured, forYou, categories, sections, clips };
}
