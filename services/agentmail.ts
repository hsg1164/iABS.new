// ============================================================
//  iABS AgentMail — server-side adapter
//  - Import-safe: no network calls, no env reads and no client
//    creation on import. Uses the live factory for real use.
//  - Injectable client so it can be tested offline with a fake.
//  - Inbound mail arrives via a Svix-signed (AgentMail) webhook.
//    Signatures are verified BEFORE the body is parsed.
//  - Outbound mail always requires explicit human approval.
// ============================================================

import { AgentMailClient } from 'agentmail';
import type { AgentMail } from 'agentmail';

// Minimal shape of the SDK client used by this adapter (injectable in tests).
export type AgentMailClientLike = {
  inboxes: {
    create(request?: AgentMail.inboxes.CreateInboxRequest): Promise<AgentMail.inboxes.Inbox>;
    messages: {
      send(
        inboxId: string,
        request: AgentMail.SendMessageRequest,
        requestOptions?: { idempotencyKey?: string },
      ): Promise<AgentMail.SendMessageResponse>;
      reply(
        inboxId: string,
        messageId: string,
        request: AgentMail.ReplyToMessageRequest,
        requestOptions?: { idempotencyKey?: string },
      ): Promise<AgentMail.SendMessageResponse>;
    };
  };
};

export type AgentMailAdapterOptions = {
  client: AgentMailClientLike;
  inboxId?: string;
  inboxEmail?: string;
  webhookSecret?: string;
  now?: () => number;
};

export type InboxInfo = {
  inboxId: string;
  email: string;
  created: boolean;
};

export type OutboundResult = {
  messageId: string;
  threadId: string;
};

export type InboundReview = {
  eventId: string;
  messageId: string;
  threadId: string;
  from: string;
  subject: string;
  // Sender text is untrusted input: sanitised and length-capped only.
  text: string;
};

export type PendingReply = {
  status: 'pending_approval' | 'sent';
  review: InboundReview;
  sentMessageId?: string;
  sentThreadId?: string;
};

export type WebhookResult = {
  ok: boolean;
  status: number;
  reason: string;
  eventId?: string;
  threadId?: string;
  messageId?: string;
};

export class AgentMailApprovalRequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AgentMailApprovalRequiredError';
  }
}

export class AgentMailNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AgentMailNotConfiguredError';
  }
}

const MAX_UNTRUSTED_TEXT = 20000;
const MAX_SIGNATURE_AGE_SECONDS = 300;

function sanitizeUntrustedText(value: unknown, maxLength = MAX_UNTRUSTED_TEXT): string {
  if (typeof value !== 'string') return '';
  // Strip control characters (except tab and newline) and cap the length.
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, maxLength);
}

function extractAddress(value: unknown): string {
  const raw = typeof value === 'string' ? value.trim().toLowerCase() : '';
  const match = raw.match(/<([^>]+)>/);
  return (match ? match[1] : raw).trim();
}

function getHeader(headers: Headers | Record<string, string | undefined>, name: string): string | null {
  const maybeHeaders = headers as Headers;
  if (maybeHeaders && typeof maybeHeaders.get === 'function') {
    return maybeHeaders.get(name);
  }
  const record = (headers || {}) as Record<string, string | undefined>;
  const key = Object.keys(record).find((k) => k.toLowerCase() === name);
  return key ? record[key] ?? null : null;
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Verifies an AgentMail (Svix-style) webhook signature using Web Crypto.
// Headers: svix-id, svix-timestamp, svix-signature (v1,<base64> ...).
// Signed content: `${svix-id}.${svix-timestamp}.${rawBody}`.
export async function verifyWebhookSignature(
  secret: string,
  rawBody: string,
  headers: Headers | Record<string, string | undefined>,
  nowMs: number,
): Promise<boolean> {
  if (!secret) return false;
  const id = getHeader(headers, 'svix-id');
  const timestamp = getHeader(headers, 'svix-timestamp');
  const signatureHeader = getHeader(headers, 'svix-signature');
  if (!id || !timestamp || !signatureHeader) return false;

  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds)) return false;
  if (Math.abs(nowMs - timestampSeconds * 1000) > MAX_SIGNATURE_AGE_SECONDS * 1000) return false;

  try {
    const secretBase64 = secret.startsWith('whsec_') ? secret.slice('whsec_'.length) : secret;
    const keyBytes = base64ToBytes(secretBase64);
    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const signedContent = `${id}.${timestamp}.${rawBody}`;
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedContent));
    const expected = bytesToBase64(new Uint8Array(mac));

    return signatureHeader.split(' ').some((part) => {
      const [version, signature] = part.split(',');
      return version === 'v1' && typeof signature === 'string' && safeEqual(signature, expected);
    });
  } catch {
    return false;
  }
}

export class AgentMailAdapter {
  private readonly client: AgentMailClientLike;
  private readonly webhookSecret: string;
  private readonly now: () => number;
  private inboxId: string;
  private inboxEmail: string;
  private inboxCreatePromise: Promise<InboxInfo> | null = null;
  private readonly processedEventIds: Set<string> = new Set();
  private readonly pendingReplies: Map<string, PendingReply> = new Map();

  constructor(options: AgentMailAdapterOptions) {
    if (!options || !options.client) {
      throw new Error('AgentMailAdapter requires an injected client');
    }
    this.client = options.client;
    this.inboxId = (options.inboxId || '').trim();
    this.inboxEmail = (options.inboxEmail || '').trim();
    this.webhookSecret = (options.webhookSecret || '').trim();
    this.now = options.now || (() => Date.now());
  }

  // Creates the inbox once and reuses its ID. Never runs on import.
  async ensureInbox(request?: AgentMail.inboxes.CreateInboxRequest): Promise<InboxInfo> {
    if (this.inboxId) {
      return { inboxId: this.inboxId, email: this.inboxEmail || this.inboxId, created: false };
    }
    if (!this.inboxCreatePromise) {
      this.inboxCreatePromise = (async () => {
        const inbox = await this.client.inboxes.create(request);
        this.inboxId = inbox.inboxId;
        this.inboxEmail = inbox.email || inbox.inboxId;
        return { inboxId: this.inboxId, email: this.inboxEmail, created: true };
      })().catch((err) => {
        this.inboxCreatePromise = null;
        throw err;
      });
    }
    return this.inboxCreatePromise;
  }

  getInboxId(): string {
    return this.inboxId;
  }

  // Sends a new email. Requires explicit human approval (approved === true).
  async sendMessage(
    request: AgentMail.SendMessageRequest,
    options: { approved?: boolean; idempotencyKey?: string } = {},
  ): Promise<OutboundResult> {
    if (options.approved !== true) {
      throw new AgentMailApprovalRequiredError('Human approval is required before sending a message');
    }
    const inboxId = this.requireInboxId();
    const response = await this.client.inboxes.messages.send(
      inboxId,
      request,
      options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : undefined,
    );
    return { messageId: response.messageId, threadId: response.threadId };
  }

  // Replies inside an existing thread. Requires explicit human approval.
  async replyToMessage(
    messageId: string,
    request: AgentMail.ReplyToMessageRequest,
    options: { approved?: boolean; idempotencyKey?: string } = {},
  ): Promise<OutboundResult> {
    if (options.approved !== true) {
      throw new AgentMailApprovalRequiredError('Human approval is required before replying to a message');
    }
    if (!messageId) {
      throw new Error('messageId is required to reply');
    }
    const inboxId = this.requireInboxId();
    const response = await this.client.inboxes.messages.reply(
      inboxId,
      messageId,
      request,
      options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : undefined,
    );
    return { messageId: response.messageId, threadId: response.threadId };
  }

  // Handles an inbound AgentMail webhook. Verifies the signature first,
  // then parses. Only message.received for this inbox is queued as a
  // pending reply. Nothing is sent automatically.
  async handleWebhook(
    rawBody: string,
    headers: Headers | Record<string, string | undefined>,
  ): Promise<WebhookResult> {
    if (!this.webhookSecret) {
      return { ok: false, status: 503, reason: 'webhook_secret_missing' };
    }

    const verified = await verifyWebhookSignature(this.webhookSecret, rawBody, headers, this.now());
    if (!verified) {
      // Reject untrusted events before parsing any content.
      return { ok: false, status: 401, reason: 'invalid_signature' };
    }

    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return { ok: false, status: 400, reason: 'invalid_json' };
    }

    const eventType = payload?.event_type ?? payload?.eventType;
    if (eventType !== 'message.received') {
      return { ok: false, status: 200, reason: 'ignored_event_type' };
    }

    const eventId = String(payload?.event_id ?? payload?.eventId ?? '').trim();
    if (!eventId) {
      return { ok: false, status: 400, reason: 'missing_event_id' };
    }

    // Deduplicate deliveries by event ID.
    if (this.processedEventIds.has(eventId)) {
      return { ok: true, status: 200, reason: 'duplicate_event', eventId };
    }

    const message = payload?.message ?? {};
    const messageInboxId = String(message?.inbox_id ?? message?.inboxId ?? '').trim();
    const inboxId = this.inboxId;
    if (!inboxId) {
      return { ok: false, status: 200, reason: 'inbox_not_configured' };
    }

    // Process only this inbox.
    const allowedInboxAddresses = [inboxId, this.inboxEmail]
      .filter(Boolean)
      .map((v) => v.toLowerCase());
    if (!messageInboxId || !allowedInboxAddresses.includes(messageInboxId.toLowerCase())) {
      this.processedEventIds.add(eventId);
      return { ok: false, status: 200, reason: 'wrong_inbox', eventId };
    }

    // Ignore self-mail (messages sent from this inbox).
    const senderAddress = extractAddress(message?.from);
    if (senderAddress && allowedInboxAddresses.includes(senderAddress)) {
      this.processedEventIds.add(eventId);
      return { ok: false, status: 200, reason: 'self_mail', eventId };
    }

    const messageId = String(message?.message_id ?? message?.messageId ?? '').trim();
    const threadId = String(message?.thread_id ?? message?.threadId ?? '').trim();
    if (!messageId || !threadId) {
      return { ok: false, status: 400, reason: 'missing_message_reference' };
    }

    this.processedEventIds.add(eventId);
    this.pendingReplies.set(eventId, {
      status: 'pending_approval',
      review: {
        eventId,
        messageId,
        threadId,
        from: sanitizeUntrustedText(message?.from, 320),
        subject: sanitizeUntrustedText(message?.subject, 500),
        text: sanitizeUntrustedText(message?.text ?? message?.extracted_text ?? message?.extractedText),
      },
    });

    return { ok: true, status: 200, reason: 'pending_approval', eventId, messageId, threadId };
  }

  listPendingReplies(): Array<{ eventId: string; pending: PendingReply }> {
    return Array.from(this.pendingReplies.entries()).map(([eventId, pending]) => ({
      eventId,
      pending: {
        ...pending,
        review: { ...pending.review },
      },
    }));
  }

  // Sends an approved reply to a queued inbound message. The reply text
  // must be supplied by the human approver; nothing is auto-generated.
  async approvePendingReply(
    eventId: string,
    options: { approved?: boolean; text?: string; idempotencyKey?: string } = {},
  ): Promise<OutboundResult> {
    if (options.approved !== true) {
      throw new AgentMailApprovalRequiredError('Human approval is required before sending a reply');
    }
    const pending = this.pendingReplies.get(eventId);
    if (!pending) {
      throw new Error('No pending inbound message for this event ID');
    }
    if (pending.status === 'sent' && pending.sentMessageId && pending.sentThreadId) {
      return { messageId: pending.sentMessageId, threadId: pending.sentThreadId };
    }
    const text = sanitizeUntrustedText(options.text, MAX_UNTRUSTED_TEXT).trim();
    if (!text) {
      throw new AgentMailApprovalRequiredError('Reply text from the human approver is required');
    }

    const result = await this.replyToMessage(
      pending.review.messageId,
      { text },
      {
        approved: true,
        idempotencyKey: options.idempotencyKey || `approved-reply-${eventId}`,
      },
    );
    pending.status = 'sent';
    pending.sentMessageId = result.messageId;
    pending.sentThreadId = result.threadId;
    return result;
  }

  private requireInboxId(): string {
    if (!this.inboxId) {
      throw new AgentMailNotConfiguredError('Inbox is not ready. Call ensureInbox() or configure AGENTMAIL_INBOX_ID first.');
    }
    return this.inboxId;
  }
}

// Live factory: reads AGENTMAIL_API_KEY from the process environment and
// creates the real SDK client. Never called on import.
export function createLiveAgentMailAdapter(): AgentMailAdapter {
  const apiKey = (process.env.AGENTMAIL_API_KEY || '').trim();
  if (!apiKey) {
    throw new AgentMailNotConfiguredError('AGENTMAIL_API_KEY is not set in the server environment');
  }
  const client = new AgentMailClient({ apiKey });
  return new AgentMailAdapter({
    client: client as unknown as AgentMailClientLike,
    inboxId: (process.env.AGENTMAIL_INBOX_ID || '').trim() || undefined,
    inboxEmail: (process.env.AGENTMAIL_INBOX_EMAIL || '').trim() || undefined,
    webhookSecret: (process.env.AGENTMAIL_WEBHOOK_SECRET || '').trim() || undefined,
  });
}
