// ============================================================
//  iABS AgentMail — Inbound Webhook (Vercel Node.js Function)
//  POST /api/agentmail
//
//  Receives AgentMail `message.received` webhooks.
//  - Signature is verified before the body is parsed.
//  - Only this inbox is processed; duplicate event IDs are ignored.
//  - Self-mail is ignored; inbound text stays untrusted.
//  - Inbound messages are queued for human approval (no auto replies).
//
//  Environment variables (Vercel -> Settings -> Environment Variables):
//    AGENTMAIL_API_KEY        = ...
//    AGENTMAIL_WEBHOOK_SECRET = whsec_...
//    AGENTMAIL_INBOX_ID       = ... (optional, reuses an existing inbox)
// ============================================================

import { createLiveAgentMailAdapter } from '../services/agentmail';

// Use Vercel's default Node.js runtime: the AgentMail SDK depends on Node APIs
// and optional packages that are not supported in the Edge runtime.

export default async function handler(request: Request) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed, use POST' }, { status: 405 });
  }

  let adapter;
  try {
    adapter = createLiveAgentMailAdapter();
  } catch {
    return Response.json({ error: 'AgentMail is not configured' }, { status: 503 });
  }

  const rawBody = await request.text();
  const result = await adapter.handleWebhook(rawBody, request.headers);

  if (!result.ok && result.status >= 400) {
    return Response.json({ ok: false, reason: result.reason }, { status: result.status });
  }
  return Response.json(result, { status: result.status });
}
