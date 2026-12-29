// ============================================================
//  iABS Pinterest — Pexels + Openverse + Wikimedia Backend
//  GET /api/pexels?q=forest&page=1&per_page=24
// ============================================================

export const config = {
  runtime: 'edge',
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default async function handler(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (request.method !== 'GET') {
    return Response.json({ error: 'Use GET' }, { status: 405, headers: CORS });
  }

  const url = new URL(request.url);
  const q = (url.searchParams.get('q') || 'nature architecture').trim().slice(0, 120);
  const page = Math.max(1, Math.min(80, Number(url.searchParams.get('page') || 1) || 1));
  const perPage = Math.max(6, Math.min(30, Number(url.searchParams.get('per_page') || 24) || 24));

  const apiKey = process.env.PEXELS_API_KEY || process.env.VITE_PEXELS_API_KEY || '';

  // 1) Official Pexels API if configured
  if (apiKey.trim()) {
    try {
      const endpoint = q === 'curated'
        ? `https://api.pexels.com/v1/curated?page=${page}&per_page=${perPage}`
        : `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&page=${page}&per_page=${perPage}`;
      const r = await fetch(endpoint, { headers: { Authorization: apiKey.trim() } });
      if (r.ok) {
        const j: any = await r.json();
        const photos = (j.photos || []).map((p: any) => ({
          id: String(p.id),
          url: p.src?.medium || p.src?.large || p.src?.original,
          largeUrl: p.src?.large2x || p.src?.large || p.src?.original,
          title: p.alt || q,
          author: p.photographer || 'Pexels',
          w: p.width || 800,
          h: p.height || 1000,
        })).filter((p: any) => p.url);
        if (photos.length) return Response.json({ photos, source: 'pexels' }, { status: 200, headers: CORS });
      }
    } catch { /* fall through */ }
  }

  // 2) Wikimedia Commons live photo search (fast, generous quota, 24+ real photos)
  try {
    const offset = (page - 1) * perPage;
    const wmUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=${perPage}&gsroffset=${offset}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=700&format=json&origin=*`;
    const r = await fetch(wmUrl, { headers: { 'User-Agent': 'iABS-App/1.0' } });
    if (r.ok) {
      const j: any = await r.json();
      const pages = Object.values(j?.query?.pages || {}) as any[];
      const photos = pages
        .map((pg: any) => {
          const ii = pg?.imageinfo?.[0];
          const thumb = ii?.thumburl || ii?.url;
          if (!thumb || !/image\/(jpeg|jpg|png|webp)/i.test(ii?.mime || '')) return null;
          return {
            id: String(pg.pageid),
            url: thumb,
            largeUrl: ii?.url || thumb,
            title: String(pg.title || q).replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ').slice(0, 60),
            author: 'Pexels / Commons',
            w: ii?.thumbwidth || 700,
            h: ii?.thumbheight || 900,
          };
        })
        .filter(Boolean);
      if (photos.length) return Response.json({ photos, source: 'commons' }, { status: 200, headers: CORS });
    }
  } catch { /* fall through */ }

  // 3) Openverse high-res photography API fallback
  try {
    const ovUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page=${page}&page_size=${perPage}`;
    const r = await fetch(ovUrl, { headers: { 'User-Agent': 'iABS-App/1.0' } });
    if (r.ok) {
      const j: any = await r.json();
      const photos = (j.results || [])
        .map((p: any) => ({
          id: String(p.id),
          url: p.thumbnail || p.url,
          largeUrl: p.url || p.thumbnail,
          title: String(p.title || q).slice(0, 60),
          author: p.creator || 'Openverse',
          w: p.width || 800,
          h: p.height || 1000,
        }))
        .filter((p: any) => p.url);
      if (photos.length) return Response.json({ photos, source: 'openverse' }, { status: 200, headers: CORS });
    }
  } catch { /* ignore */ }

  return Response.json({ photos: [], source: 'none' }, { status: 200, headers: CORS });
}
