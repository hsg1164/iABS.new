// ============================================================
//  iABS AI — NVIDIA NIM Backend (Vercel Edge Function)
//  POST /api/nvidia  { messages: [{role, content}], temperature?, maxTokens? }
//
//  Environment variables (Vercel → Settings → Environment Variables):
//    NVIDIA_API_KEY = nvapi-...
//  (أو عدة مفاتيح مفصولة بفواصل في NVIDIA_API_KEYS)
// ============================================================

export const config = {
  runtime: 'edge',
};

const NVIDIA_MODELS: { id: string; noThink?: boolean; minTokens?: number }[] = [
  { id: 'qwen/qwen4-35b-a3b', noThink: true },
  { id: 'nvidia/nemotron-3.5-super-vl-120b-a12b', minTokens: 1200 },
];

function getNvidiaKeys(): string[] {
  const keys: string[] = [];
  for (const name of ['NVIDIA_API_KEY', 'NVIDIA_API_KEY_1', 'NVIDIA_API_KEY_2', 'NVIDIA_API_KEY_3']) {
    const v = process.env[name];
    if (v && v.trim() && !keys.includes(v.trim())) keys.push(v.trim());
  }
  const combined = process.env.NVIDIA_API_KEYS;
  if (combined) {
    for (const k of combined.split(',')) {
      const t = k.trim();
      if (t && !keys.includes(t)) keys.push(t);
    }
  }
  return keys;
}

async function tryNvidia(
  apiKey: string,
  modelCfg: { id: string; noThink?: boolean; minTokens?: number },
  messages: { role: string; content: string }[],
  temperature = 0.7,
  maxTokens = 600,
): Promise<{ ok: true; reply: string } | { ok: false; status: number; error: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const body: Record<string, unknown> = {
      model: modelCfg.id,
      messages,
      max_tokens: modelCfg.minTokens ? Math.max(maxTokens, modelCfg.minTokens) : maxTokens,
      temperature,
    };
    if (modelCfg.noThink) {
      body.chat_template_kwargs = { enable_thinking: false };
    }

    const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { ok: false, status: res.status, error: errText.slice(0, 300) };
    }

    const data: any = await res.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content;
    if (!reply || !reply.trim()) {
      return { ok: false, status: 502, error: 'Empty reply from model' };
    }
    return { ok: true, reply: reply.trim() };
  } catch (e: any) {
    const isTimeout = e?.name === 'AbortError';
    return { ok: false, status: isTimeout ? 504 : 503, error: isTimeout ? 'timeout' : String(e?.message || e).slice(0, 200) };
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }

  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed, use POST' }, { status: 405 });
  }

  const keys = getNvidiaKeys();
  if (keys.length === 0) {
    return Response.json({ error: 'No NVIDIA API key configured.' }, { status: 500 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ error: 'messages array is required' }, { status: 400 });
  }

  const clean = messages
    .filter((m: any) => m && typeof m.content === 'string' && ['system', 'user', 'assistant'].includes(m.role))
    .slice(-20)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 6000) }));

  if (clean.length === 0) {
    return Response.json({ error: 'No valid messages' }, { status: 400 });
  }

  const temperature = Math.min(1.2, Math.max(0, Number(body?.temperature ?? 0.7) || 0.7));
  const maxTokens = Math.min(2000, Math.max(100, Number(body?.maxTokens ?? 600) || 600));

  const attempts: string[] = [];
  for (let k = 0; k < keys.length; k++) {
    for (const modelCfg of NVIDIA_MODELS) {
      const result = await tryNvidia(keys[k], modelCfg, clean, temperature, maxTokens);
      if (result.ok === true) {
        return Response.json(
          { reply: result.reply, model: modelCfg.id, provider: 'nvidia', keyIndex: k + 1 },
          { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } },
        );
      }
      attempts.push(`key${k + 1}/${modelCfg.id} → ${result.status} ${result.error.slice(0, 100)}`);
      if (result.status === 401 || result.status === 403) break;
    }
  }

  return Response.json(
    { error: 'All NVIDIA keys/models failed.', attempts },
    { status: 502, headers: { 'Access-Control-Allow-Origin': '*' } },
  );
}
