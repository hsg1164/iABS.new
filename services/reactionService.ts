import { supabase } from '../supabaseClient';

export type ReactionKey = 'heart' | 'fire' | 'laugh' | 'like' | 'party' | 'crown';

export const REACTION_KEYS: ReactionKey[] = ['heart', 'fire', 'laugh', 'like', 'party', 'crown'];

export interface ReactionEvent {
  id: string;
  room: string;
  reaction: ReactionKey;
  ts: number;
}

/** Minimum time between two reactions from the same visitor (anti-spam). */
export const REACTION_COOLDOWN_MS = 900;

const isReactionKey = (v: unknown): v is ReactionKey =>
  typeof v === 'string' && (REACTION_KEYS as string[]).includes(v);

const makeId = (): string => {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    /* ignore */
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

let activeRoom = '';
let activeChannel: any = null;
let activeHandler: ((e: ReactionEvent) => void) | null = null;
let lastSentAt = 0;
const seen = new Set<string>();

const rememberSeen = (id: string) => {
  if (seen.has(id)) return false;
  seen.add(id);
  if (seen.size > 400) {
    const first = seen.values().next().value;
    if (first) seen.delete(first);
  }
  return true;
};

const emit = (e: ReactionEvent) => {
  if (!activeHandler || !isReactionKey(e.reaction)) return;
  if (!rememberSeen(e.id)) return;
  activeHandler(e);
};

/**
 * Ephemeral real-time reactions — NOT stored in the database.
 * Sent instantly to every connected visitor via Supabase Realtime Broadcast only.
 * Anti-spam: one reaction per visitor per REACTION_COOLDOWN_MS (memory + localStorage).
 */
export const reactionService = {
  connect(room: string, handler: (e: ReactionEvent) => void) {
    this.disconnect();
    activeRoom = String(room || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32) || 'live';
    activeHandler = handler;

    try {
      const channel = supabase.channel(`live-reactions:${activeRoom}`, {
        config: { broadcast: { self: false, ack: false } },
      });

      channel.on('broadcast', { event: 'reaction' }, (payload: any) => {
        const p = payload?.payload;
        if (!p || !isReactionKey(p.reaction)) return;
        emit({
          id: String(p.id || makeId()).slice(0, 80),
          room: activeRoom,
          reaction: p.reaction,
          ts: Number(p.ts) || Date.now(),
        });
      });

      channel.subscribe();
      activeChannel = channel;
    } catch {
      activeChannel = null;
    }
  },

  /** Returns true if the reaction was sent, false if still on cooldown. */
  send(reaction: ReactionKey): boolean {
    const now = Date.now();
    const room = activeRoom || 'default';
    const storeKey = `iabs_rx_last:${room}`;

    // Check localStorage too so spamming from multiple tabs is blocked
    let lastAt = lastSentAt;
    try {
      const stored = Number(window.localStorage.getItem(storeKey));
      if (Number.isFinite(stored) && stored > lastAt && stored <= now) lastAt = stored;
    } catch {
      /* ignore */
    }

    if (now - lastAt < REACTION_COOLDOWN_MS) return false;

    lastSentAt = now;
    try {
      window.localStorage.setItem(storeKey, String(now));
    } catch {
      /* ignore */
    }

    const id = makeId();
    const event: ReactionEvent = { id, room, reaction, ts: now };

    // Only emit live for this instant — nothing is persisted in Supabase
    emit(event);

    try {
      activeChannel?.send({
        type: 'broadcast',
        event: 'reaction',
        payload: { id, room, reaction, ts: now },
      });
    } catch {
      /* ignore */
    }

    return true;
  },

  disconnect() {
    if (activeChannel) {
      try {
        supabase.removeChannel(activeChannel);
      } catch {
        /* ignore */
      }
    }
    activeChannel = null;
    activeHandler = null;
    activeRoom = '';
    seen.clear();
  },
};
