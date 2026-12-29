// ============================================================
//  iABS WhatsApp — Voice → text (Groq Whisper, Vercel Edge Function)
//  POST /api/transcribe   multipart/form-data: file, language?, prompt?
//
//  نفس نظام التبديل التلقائي: مفتاح 1 → 6 × موديلات whisper
//  Environment variables: GROQ_API_KEY_1..6 أو GROQ_API_KEYS
// ============================================================

export const config = {
  runtime: 'edge',
};

const MODELS = ['whisper-large-v3-turbo', 'whisper-large-v3'];

function getKeys(): string[] {
  const keys: string[] = [];
  for (const n of ['1', '2', '3', '4', '5', '6']) {
    const k = process.env[`GROQ_API_KEY_${n}`];
    if (k && k.trim()) keys.push(k.trim());
  }
  const combined = process.env.GROQ_API_KEYS;
  if (combined) {
    for (const k of combined.split(',')) {
      const t = k.trim();
      if (t && !keys.includes(t)) keys.push(t);
    }
  }
  return keys;
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default async function handler(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed, use POST' }, { status: 405, headers: CORS });
  }

  const KEYS = getKeys();
  if (KEYS.length === 0) {
    return Response.json({ error: 'No GROQ API keys configured' }, { status: 500, headers: CORS });
  }

  const contentType = request.headers.get('content-type') || '';
  if (!contentType.startsWith('multipart/form-data')) {
    return Response.json({ error: 'multipart/form-data body is required' }, { status: 400, headers: CORS });
  }

  let incoming: FormData;
  try {
    incoming = await request.formData();
  } catch {
    return Response.json({ error: 'Invalid form data' }, { status: 400, headers: CORS });
  }

  const file = incoming.get('file');
  if (!file || typeof file === 'string') {
    return Response.json({ error: 'file field is required' }, { status: 400, headers: CORS });
  }
  const language = String(incoming.get('language') || '').trim().slice(0, 8);
  const prompt = String(incoming.get('prompt') || '').slice(0, 240);
  const fileName = String((file as any).name || 'voice.webm');

  const attempts: string[] = [];

  for (let k = 0; k < KEYS.length; k++) {
    for (const model of MODELS) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      try {
        const form = new FormData();
        form.append('file', file, fileName);
        form.append('model', model);
        if (language && language !== 'auto') form.append('language', language);
        if (prompt) form.append('prompt', prompt);
        form.append('temperature', '0');
        form.append('response_format', 'json');

        const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${KEYS[k]}` },
          body: form,
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) {
          attempts.push(`key${k + 1}/${model} → ${res.status}`);
          console.warn(`[transcribe] key${k + 1} model ${model} failed: ${res.status}`);
          if (res.status === 401 || res.status === 403) break; // bad key → next key
          continue;
        }
        const data: any = await res.json();
        const text = String(data?.text || '').trim();
        if (!text) {
          attempts.push(`key${k + 1}/${model} → empty`);
          continue;
        }
        return Response.json({ text, model, keyIndex: k + 1 }, { status: 200, headers: CORS });
      } catch (e: any) {
        clearTimeout(timeout);
        attempts.push(`key${k + 1}/${model} → ${e?.name === 'AbortError' ? 'timeout' : 'fail'}`);
      }
    }
  }

  return Response.json(
    { error: 'All GROQ keys/models failed for transcription', attempts },
    { status: 502, headers: CORS },
  );
}
