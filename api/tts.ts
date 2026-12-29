// ============================================================
//  iABS AI — Saudi Male Neural TTS (Vercel Node Serverless)
//  POST /api/tts  { text, variant?: 'gpt' | 'claude' }
//  Uses Microsoft Edge Neural voice ar-SA-HamedNeural (Saudi Male)
// ============================================================
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

let cachedTts: MsEdgeTTS | null = null;

async function getTts(reset = false): Promise<MsEdgeTTS> {
  if (reset || !cachedTts) {
    const t = new MsEdgeTTS();
    await t.setMetadata('ar-SA-HamedNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    cachedTts = t;
  }
  return cachedTts;
}

async function synthSaudi(text: string, isClaude: boolean): Promise<Buffer> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const tts = await getTts(attempt > 0);
      const { audioStream } = tts.toStream(text, {
        rate: isClaude ? '+0%' : '+10%',
        pitch: isClaude ? '-3Hz' : '+0Hz',
      });
      const chunks: Buffer[] = [];
      for await (const c of audioStream) chunks.push(Buffer.from(c));
      const buf = Buffer.concat(chunks);
      if (buf.length > 200) return buf;
      throw new Error('empty_audio');
    } catch (e) {
      cachedTts = null;
      if (attempt === 1) throw e;
    }
  }
  throw new Error('tts_failed');
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Use POST' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const text = String(body.text || '').trim().slice(0, 700);
    if (!text) {
      res.status(400).json({ error: 'text is required' });
      return;
    }
    const buf = await synthSaudi(text, body.variant === 'claude');
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).send(buf);
  } catch (err: any) {
    res.status(502).json({ error: err?.message || 'TTS failed' });
  }
}
