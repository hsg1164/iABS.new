// Vercel Edge Function — live X (Twitter) profiles for the moderators section.
// GET /api/moderators?handles=a,b,c -> { profiles: { handle: { name, handle, avatar, banner, bio, followers } } }
// Each call returns the current avatar/banner/bio, so changes on X show up on the site.

export const config = {
  runtime: 'edge',
};

const DEFAULT_HANDLES = [
  'inormalq', '_iAli5', 'iAbo3tab', 'SHADDDOH', 'Shanzleezayh', 'rwubii', 'IIYZL1', 'Fotaamii', '4sshd',
  'mohmd505_', 'jj4naa', 'Moh_HSG', 'awash70_', 'wjdann_38', 'sipdai', 'unnFamiliarr', '_A7MEDO_', 'iluxl3',
];

const UA_SHORT = 'Mozilla/5.0';

async function fetchProfileOnce(handle: string) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 6000);
  try {
    const r = await fetch(`https://api.fxtwitter.com/${encodeURIComponent(handle)}`, {
      headers: { Accept: 'application/json', 'User-Agent': UA_SHORT },
      signal: c.signal,
    });
    if (!r.ok) return null;
    const j: any = await r.json();
    const u = j?.user;
    if (!u) return null;
    const name = String(u.name ?? handle).trim() || handle;
    return {
      name,
      handle: String(u.screen_name ?? handle),
      avatar: String(u.avatar_url ?? '').trim(),
      banner: String(u.banner_url ?? '').trim(),
      bio: String(u.description ?? '').trim(),
      followers: typeof u.followers === 'number' && Number.isFinite(u.followers) ? Math.round(u.followers) : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

// FixTweet sometimes answers a temporary 404 for valid accounts — retry once.
async function fetchProfile(handle: string) {
  const first = await fetchProfileOnce(handle);
  if (first) return first;
  await new Promise((r) => setTimeout(r, 500));
  return fetchProfileOnce(handle);
}

export default async function handler(request: Request) {
  const url = new URL(request.url);
  const handles = (url.searchParams.get('handles') || DEFAULT_HANDLES.join(','))
    .split(',')
    .map((h) => h.trim().replace(/^@/, ''))
    .filter(Boolean)
    .slice(0, 40);

  const profiles: Record<string, any> = {};
  const queue = [...handles];
  const worker = async () => {
    while (queue.length) {
      const h = queue.shift()!;
      const p = await fetchProfile(h);
      if (p) profiles[h.toLowerCase()] = p;
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, queue.length) }, worker));

  return new Response(JSON.stringify({ profiles, count: Object.keys(profiles).length, fetchedAt: new Date().toISOString() }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 's-maxage=300, stale-while-revalidate=900',
    },
  });
}
