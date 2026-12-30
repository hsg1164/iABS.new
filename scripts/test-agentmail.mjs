// Offline tests for the AgentMail adapter (fake SDK, no network, no real key).
// Run: node --test scripts/test-agentmail.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import {
  AgentMailAdapter,
  AgentMailApprovalRequiredError,
  AgentMailNotConfiguredError,
} from '../services/agentmail.ts';

const WEBHOOK_SECRET = 'whsec_' + Buffer.from('test-signing-secret-0123456789').toString('base64');
const NOW_MS = Date.parse('2026-12-29T12:00:00Z');

function createFakeSdk() {
  const calls = { create: [], send: [], reply: [] };
  const client = {
    inboxes: {
      async create(request) {
        calls.create.push(request);
        return {
          podId: 'pod-1',
          inboxId: 'agent@agentmail.to',
          email: 'agent@agentmail.to',
          updatedAt: new Date(NOW_MS),
          createdAt: new Date(NOW_MS),
        };
      },
      messages: {
        async send(inboxId, request, options) {
          calls.send.push({ inboxId, request, options });
          return { messageId: 'msg-out-1', threadId: 'thread-out-1' };
        },
        async reply(inboxId, messageId, request, options) {
          calls.reply.push({ inboxId, messageId, request, options });
          return { messageId: 'msg-reply-1', threadId: 'thread-in-1' };
        },
      },
    },
  };
  return { client, calls };
}

function signWebhook(rawBody, { id = 'msg_evt_1', timestamp = Math.floor(NOW_MS / 1000), secret = WEBHOOK_SECRET } = {}) {
  const key = Buffer.from(secret.replace(/^whsec_/, ''), 'base64');
  const sig = createHmac('sha256', key).update(`${id}.${timestamp}.${rawBody}`).digest('base64');
  return {
    'svix-id': id,
    'svix-timestamp': String(timestamp),
    'svix-signature': `v1,${sig}`,
  };
}

function inboundEvent({
  eventId = 'evt_1',
  eventType = 'message.received',
  inboxId = 'agent@agentmail.to',
  messageId = 'msg-in-1',
  threadId = 'thread-in-1',
  from = 'Alice <alice@example.com>',
  subject = 'Help please',
  text = 'Can you check my order?',
} = {}) {
  return JSON.stringify({
    type: 'event',
    event_id: eventId,
    event_type: eventType,
    message: {
      inbox_id: inboxId,
      thread_id: threadId,
      message_id: messageId,
      from,
      to: ['agent@agentmail.to'],
      subject,
      text,
      timestamp: '2026-12-29T11:59:00Z',
    },
    thread: { thread_id: threadId, inbox_id: inboxId },
  });
}

function createAdapter() {
  const { client, calls } = createFakeSdk();
  const adapter = new AgentMailAdapter({
    client,
    webhookSecret: WEBHOOK_SECRET,
    now: () => NOW_MS,
  });
  return { adapter, calls };
}

test('ensureInbox creates the inbox once and reuses its ID', async () => {
  const { adapter, calls } = createAdapter();
  const [a, b] = await Promise.all([adapter.ensureInbox({ displayName: 'iABS' }), adapter.ensureInbox()]);
  const c = await adapter.ensureInbox();
  assert.equal(calls.create.length, 1);
  assert.equal(a.inboxId, 'agent@agentmail.to');
  assert.equal(b.inboxId, 'agent@agentmail.to');
  assert.equal(c.inboxId, 'agent@agentmail.to');
  assert.equal(a.created, true);
  assert.equal(c.created, false);
  assert.equal(adapter.getInboxId(), 'agent@agentmail.to');
});

test('configured inbox ID is reused without creating a new inbox', async () => {
  const { client, calls } = createFakeSdk();
  const adapter = new AgentMailAdapter({ client, inboxId: 'agent@agentmail.to', inboxEmail: 'agent@agentmail.to' });
  const info = await adapter.ensureInbox();
  assert.equal(info.created, false);
  assert.equal(calls.create.length, 0);
});

test('approved send routes through the inbox and returns thread ID', async () => {
  const { adapter, calls } = createAdapter();
  await adapter.ensureInbox();
  const result = await adapter.sendMessage(
    { to: ['bob@example.com'], subject: 'Hello', text: 'Approved message' },
    { approved: true, idempotencyKey: 'send-1' },
  );
  assert.equal(calls.send.length, 1);
  assert.equal(calls.send[0].inboxId, 'agent@agentmail.to');
  assert.deepEqual(calls.send[0].request.to, ['bob@example.com']);
  assert.equal(calls.send[0].options.idempotencyKey, 'send-1');
  assert.deepEqual(result, { messageId: 'msg-out-1', threadId: 'thread-out-1' });
});

test('send and reply without approval produce zero sends', async () => {
  const { adapter, calls } = createAdapter();
  await adapter.ensureInbox();
  await assert.rejects(() => adapter.sendMessage({ to: ['bob@example.com'], text: 'no approval' }), AgentMailApprovalRequiredError);
  await assert.rejects(
    () => adapter.sendMessage({ to: ['bob@example.com'], text: 'false approval' }, { approved: false }),
    AgentMailApprovalRequiredError,
  );
  await assert.rejects(
    () => adapter.replyToMessage('msg-in-1', { text: 'no approval' }),
    AgentMailApprovalRequiredError,
  );
  assert.equal(calls.send.length, 0);
  assert.equal(calls.reply.length, 0);
});

test('send without an inbox is refused without touching the SDK', async () => {
  const { client, calls } = createFakeSdk();
  const adapter = new AgentMailAdapter({ client });
  await assert.rejects(
    () => adapter.sendMessage({ to: ['bob@example.com'], text: 'hi' }, { approved: true }),
    AgentMailNotConfiguredError,
  );
  assert.equal(calls.send.length, 0);
  assert.equal(calls.create.length, 0);
});

test('signed inbound event creates one pending reply, duplicate event does not add another, no auto reply', async () => {
  const { adapter, calls } = createAdapter();
  await adapter.ensureInbox();
  const body = inboundEvent();

  const first = await adapter.handleWebhook(body, signWebhook(body));
  assert.equal(first.ok, true);
  assert.equal(first.reason, 'pending_approval');
  assert.equal(first.eventId, 'evt_1');
  assert.equal(first.threadId, 'thread-in-1');
  assert.equal(first.messageId, 'msg-in-1');

  const duplicate = await adapter.handleWebhook(body, signWebhook(body, { id: 'msg_evt_1' }));
  assert.equal(duplicate.ok, true);
  assert.equal(duplicate.reason, 'duplicate_event');

  const pending = adapter.listPendingReplies();
  assert.equal(pending.length, 1);
  assert.equal(pending[0].eventId, 'evt_1');
  assert.equal(pending[0].pending.status, 'pending_approval');
  assert.equal(pending[0].pending.review.threadId, 'thread-in-1');
  assert.equal(pending[0].pending.review.messageId, 'msg-in-1');
  assert.equal(pending[0].pending.review.text, 'Can you check my order?');
  // No automatic replies.
  assert.equal(calls.send.length, 0);
  assert.equal(calls.reply.length, 0);
});

test('wrong inbox and self-mail produce no pending replies', async () => {
  const { adapter } = createAdapter();
  await adapter.ensureInbox();

  const wrongBody = inboundEvent({ eventId: 'evt_wrong', inboxId: 'other@agentmail.to' });
  const wrong = await adapter.handleWebhook(wrongBody, signWebhook(wrongBody, { id: 'msg_evt_2' }));
  assert.equal(wrong.ok, false);
  assert.equal(wrong.reason, 'wrong_inbox');

  const selfBody = inboundEvent({ eventId: 'evt_self', from: 'iABS Agent <agent@agentmail.to>' });
  const self = await adapter.handleWebhook(selfBody, signWebhook(selfBody, { id: 'msg_evt_3' }));
  assert.equal(self.ok, false);
  assert.equal(self.reason, 'self_mail');

  assert.equal(adapter.listPendingReplies().length, 0);
});

test('untrusted events are rejected before parsing content', async () => {
  const { adapter, calls } = createAdapter();
  await adapter.ensureInbox();

  // Bad signature with a non-JSON body: must fail on signature, not JSON parse.
  const bad = await adapter.handleWebhook('not-json-at-all', {
    'svix-id': 'msg_evt_bad',
    'svix-timestamp': String(Math.floor(NOW_MS / 1000)),
    'svix-signature': 'v1,invalid-signature',
  });
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 401);
  assert.equal(bad.reason, 'invalid_signature');

  // Missing headers.
  const missing = await adapter.handleWebhook(inboundEvent(), {});
  assert.equal(missing.status, 401);
  assert.equal(missing.reason, 'invalid_signature');

  // Stale timestamp with an otherwise valid signature.
  const staleBody = inboundEvent({ eventId: 'evt_stale' });
  const stale = await adapter.handleWebhook(
    staleBody,
    signWebhook(staleBody, { id: 'msg_evt_stale', timestamp: Math.floor(NOW_MS / 1000) - 3600 }),
  );
  assert.equal(stale.status, 401);

  // Tampered body with the original signature.
  const original = inboundEvent({ eventId: 'evt_tamper' });
  const headers = signWebhook(original, { id: 'msg_evt_tamper' });
  const tampered = await adapter.handleWebhook(inboundEvent({ eventId: 'evt_tamper', inboxId: 'agent@agentmail.to', text: 'changed' }), headers);
  assert.equal(tampered.status, 401);

  assert.equal(adapter.listPendingReplies().length, 0);
  assert.equal(calls.send.length, 0);
  assert.equal(calls.reply.length, 0);
});

test('approved reply uses inbound message ID and thread ID', async () => {
  const { adapter, calls } = createAdapter();
  await adapter.ensureInbox();
  const body = inboundEvent({ eventId: 'evt_reply' });
  const inbound = await adapter.handleWebhook(body, signWebhook(body, { id: 'msg_evt_reply' }));
  assert.equal(inbound.reason, 'pending_approval');

  // Approval is still required to reply to the pending item.
  await assert.rejects(
    () => adapter.approvePendingReply('evt_reply', { text: 'thanks' }),
    AgentMailApprovalRequiredError,
  );
  await assert.rejects(
    () => adapter.approvePendingReply('evt_reply', { approved: true }),
    AgentMailApprovalRequiredError,
  );
  assert.equal(calls.reply.length, 0);

  const sent = await adapter.approvePendingReply('evt_reply', { approved: true, text: 'Approved reply text' });
  assert.equal(calls.reply.length, 1);
  assert.equal(calls.reply[0].inboxId, 'agent@agentmail.to');
  assert.equal(calls.reply[0].messageId, 'msg-in-1');
  assert.equal(calls.reply[0].request.text, 'Approved reply text');
  assert.deepEqual(sent, { messageId: 'msg-reply-1', threadId: 'thread-in-1' });

  // Repeated approval returns the stored result and does not send again.
  const again = await adapter.approvePendingReply('evt_reply', { approved: true, text: 'Approved reply text' });
  assert.deepEqual(again, sent);
  assert.equal(calls.reply.length, 1);
});
