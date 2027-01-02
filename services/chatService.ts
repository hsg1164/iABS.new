import { ChatMessage, PinnedChatMessage } from '../types';

type MessageCallback = (message: ChatMessage) => void;
type PinnedCallback = (pinned: PinnedChatMessage) => void;
type StatusCallback = (isConnected: boolean, error?: boolean, details?: string) => void;

const POLL_MS = 1200;
const RETRY_MS = 2500;

const normalizeBadges = (value: any): any[] => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const getBadgeNames = (identity: any): string[] => {
  const all = [...normalizeBadges(identity?.badges), ...normalizeBadges(identity?.badges_v2)];
  return all
    .map((b: any) => String(b?.type ?? b?.name ?? '').toLowerCase())
    .filter(Boolean);
};

const getRole = (badgeNames: string[]): 'owner' | 'moderator' | 'vip' | 'user' => {
  if (badgeNames.some(n => n === 'broadcaster' || n === 'owner' || n === 'channel_owner')) return 'owner';
  if (badgeNames.some(n => n === 'moderator' || n === 'mod')) return 'moderator';
  if (badgeNames.some(n => n === 'vip')) return 'vip';
  return 'user';
};

const getSubscriberMonths = (identity: any): number => {
  const badges = normalizeBadges(identity?.badges);
  const sub = badges.find((b: any) => String(b?.type ?? '').toLowerCase() === 'subscriber');
  const count = Number(sub?.count ?? 0);
  return Number.isFinite(count) && count > 0 ? count : 0;
};

const parseReply = (raw: any): { username: string; content: string } | undefined => {
  if (String(raw?.type ?? '').toLowerCase() !== 'reply') return undefined;
  try {
    const meta = typeof raw?.metadata === 'string' ? JSON.parse(raw.metadata) : raw?.metadata;
    const username = meta?.original_sender?.username || meta?.original_sender?.slug;
    const content = meta?.original_message?.content;
    if (username || content) {
      return { username: username || '', content: typeof content === 'string' ? content : '' };
    }
  } catch { /* ignore malformed metadata */ }
  return undefined;
};

const mapMessage = (raw: any): ChatMessage => {
  const identity = raw?.sender?.identity || {};
  const badges = getBadgeNames(identity);
  return {
    id: String(raw?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`),
    user: {
      id: String(raw?.sender?.id ?? raw?.user_id ?? '0'),
      username: raw?.sender?.username || raw?.sender?.slug || 'Unknown',
      color: /^#[0-9a-f]{3,8}$/i.test(String(identity.color || '')) ? String(identity.color) : '#31d6d6',
      avatar: raw?.sender?.profile_pic || raw?.sender?.profile_picture || '',
    },
    content: typeof raw?.content === 'string' ? raw.content : '',
    role: getRole(badges),
    badges,
    subscriberMonths: getSubscriberMonths(identity) || undefined,
    replyTo: parseReply(raw),
    timestamp: raw?.created_at ? (new Date(raw.created_at).getTime() || Date.now()) : Date.now(),
  };
};

interface HistoryResult {
  messages: any[];
  pinned: PinnedChatMessage | null;
}

class ChatService {
  private isConnected: boolean = false;
  private listeners: MessageCallback[] = [];
  private deleteListeners: ((id: string) => void)[] = [];
  private pinnedListeners: PinnedCallback[] = [];
  private statusListeners: StatusCallback[] = [];
  private pollTimer: ReturnType<typeof setTimeout> | null = null;
  private connectionId = 0;

  // Channel IDs used by Kick's new chat API (https://web.kick.com/api/v1/chat/{id}/history)
  private KNOWN_CHANNEL_IDS: Record<string, number> = {
    iabs: 1067089,
  };

  async getChannelId(channelSlug: string): Promise<number | null> {
    const slug = channelSlug.toLowerCase().trim();

    if (this.KNOWN_CHANNEL_IDS[slug]) {
      return this.KNOWN_CHANNEL_IDS[slug];
    }

    try {
      const cachedId = window.localStorage.getItem(`kick_channel_id_${slug}`);
      if (cachedId) {
        const parsed = parseInt(cachedId, 10);
        if (Number.isFinite(parsed) && parsed > 0) return parsed;
      }
    } catch { /* storage blocked — fetch from API */ }

    const proxies = [
      `/api/kick?endpoint=${encodeURIComponent(`https://kick.com/api/v2/channels/${slug}`)}`,
      `https://kick.com/api/v1/channels/${slug}`,
      `https://api.allorigins.win/get?url=${encodeURIComponent(`https://kick.com/api/v2/channels/${slug}`)}`,
      `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(`https://kick.com/api/v2/channels/${slug}`)}`,
    ];

    try {
      const result = await Promise.any(
        proxies.map(async (proxyUrl) => {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 8000);

          try {
            const response = await fetch(proxyUrl, { signal: controller.signal });
            if (!response.ok) {
              throw new Error(`Failed with status ${response.status}`);
            }

            const rawData = await response.json();
            const data = proxyUrl.includes('allorigins') ? JSON.parse(rawData.contents) : rawData;
            const foundId = Number(data?.id ?? data?.channel?.id ?? data?.chatroom?.id ?? 0);

            if (Number.isFinite(foundId) && foundId > 0) {
              try { window.localStorage.setItem(`kick_channel_id_${slug}`, String(foundId)); } catch { /* ignore */ }
              return foundId;
            }
            throw new Error('No channel ID found in response');
          } finally {
            clearTimeout(timeoutId);
          }
        })
      );
      if (result) return result;
    } catch (e) {
      console.warn(`[ChatService] All proxies failed for ${slug}.`);
    }

    return null;
  }

  private async fetchHistory(channelId: number): Promise<HistoryResult | null> {
    const endpoint = `https://web.kick.com/api/v1/chat/${channelId}/history`;
    const urls = [
      `/api/kick?endpoint=${encodeURIComponent(endpoint)}`,
      endpoint,
    ];

    for (const url of urls) {
      try {
        const response = await fetch(url, {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (!response.ok) continue;
        const json = await response.json();
        const data = json?.data;
        const messages = data?.messages;
        if (!Array.isArray(messages)) continue;

        let pinned: PinnedChatMessage | null = null;
        const rawPinned = data?.pinned_message;
        if (rawPinned?.message) {
          pinned = {
            message: mapMessage(rawPinned.message),
            pinnedBy: rawPinned?.pinned_by?.username || undefined,
          };
        }
        return { messages, pinned };
      } catch {
        // try the next source
      }
    }

    return null;
  }

  async connect(channelSlug: string = 'iabs') {
    const slug = channelSlug.toLowerCase().trim();
    this.disconnect();
    const myConnectionId = this.connectionId;

    this.notifyStatus(false, false, `جاري الاتصال بشات ${slug}...`);

    try {
      const channelId = await this.getChannelId(slug);

      if (this.connectionId !== myConnectionId) return;

      if (!channelId) {
        console.error(`[ChatService] Could not find channel ID for ${slug}.`);
        throw new Error(`تعذر العثور على قناة الشات: ${slug}`);
      }

      console.log(`[ChatService] Connecting to Kick chat history: ${channelId}`);

      const seen = new Set<string>();
      let failures = 0;
      let connectedOnce = false;
      let lastPinnedId = '';

      const poll = async () => {
        if (this.connectionId !== myConnectionId) return;

        const result = await this.fetchHistory(channelId);
        if (this.connectionId !== myConnectionId) return;

        if (!result) {
          failures += 1;
          if (failures >= 2 && this.isConnected) {
            this.isConnected = false;
            this.notifyStatus(false, true, 'تعذر تحديث الشات');
          }
        } else {
          failures = 0;
          if (!connectedOnce) {
            connectedOnce = true;
            this.isConnected = true;
            this.notifyStatus(true, false, `متصل (ID: ${channelId})`);
          } else if (!this.isConnected) {
            this.isConnected = true;
            this.notifyStatus(true, false, `متصل (ID: ${channelId})`);
          }

          // Pinned message updates
          const pinnedId = result.pinned?.message?.id || '';
          if (pinnedId !== lastPinnedId) {
            lastPinnedId = pinnedId;
            this.pinnedListeners.forEach(cb => {
              try { cb(result.pinned || { message: null }); } catch { /* ignore */ }
            });
          }

          // Kick returns newest-first; display oldest-first so new messages append at the bottom.
          const ordered = [...result.messages].reverse();
          const fresh: ChatMessage[] = [];

          for (const raw of ordered) {
            const id = String(raw?.id ?? '');
            if (!id || seen.has(id)) continue;
            seen.add(id);

            const type = String(raw?.type ?? 'message').toLowerCase();
            if (type !== 'message' && type !== 'reply') continue;

            fresh.push(mapMessage(raw));
          }

          if (seen.size > 800) {
            // Keep memory bounded
            const recentIds = ordered.map((m: any) => String(m?.id ?? '')).filter(Boolean);
            seen.clear();
            recentIds.forEach((id: string) => seen.add(id));
          }

          if (fresh.length) {
            this.listeners.forEach(cb => {
              fresh.forEach(message => {
                try {
                  cb(message);
                } catch (e) {
                  console.error('[ChatService] Listener error:', e);
                }
              });
            });
          }
        }

        if (this.connectionId === myConnectionId) {
          this.pollTimer = setTimeout(poll, failures > 0 ? RETRY_MS : POLL_MS);
        }
      };

      await poll();
    } catch (error: any) {
      if (this.connectionId !== myConnectionId) return;
      console.error('[ChatService] Fatal Error:', error);
      this.notifyStatus(false, true, error?.message || 'تعذر الاتصال بالشات');
    }
  }

  onMessage(callback: MessageCallback) {
    this.listeners.push(callback);
    return () => { this.listeners = this.listeners.filter(cb => cb !== callback); };
  }

  onDeleteMessage(callback: (id: string) => void) {
    this.deleteListeners.push(callback);
    return () => { this.deleteListeners = this.deleteListeners.filter(cb => cb !== callback); };
  }

  onPinned(callback: PinnedCallback) {
    this.pinnedListeners.push(callback);
    return () => { this.pinnedListeners = this.pinnedListeners.filter(cb => cb !== callback); };
  }

  // Remove all listeners (useful when switching games)
  clearListeners() {
    this.listeners = [];
    this.deleteListeners = [];
    this.pinnedListeners = [];
  }

  onStatusChange(callback: StatusCallback) {
    this.statusListeners.push(callback);
    return () => { this.statusListeners = this.statusListeners.filter(cb => cb !== callback); };
  }

  private notifyStatus(connected: boolean, error: boolean, details: string) {
    this.statusListeners.forEach(cb => cb(connected, error, details));
  }

  async fetchKickAvatar(username: string): Promise<string> {
    try {
      const slug = username.toLowerCase().trim().replace('@', '');

      const proxies = [
        `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(`https://kick.com/api/v2/channels/${slug}`)}`,
        `https://api.allorigins.win/get?url=${encodeURIComponent(`https://kick.com/api/v2/channels/${slug}`)}`
      ];

      try {
        const result = await Promise.any(
          proxies.map(async (proxyUrl) => {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(proxyUrl, { cache: 'no-store', signal: controller.signal });
            if (!response.ok) {
              clearTimeout(timeoutId);
              throw new Error(`Failed with status ${response.status}`);
            }

            const rawData = await response.json();
            clearTimeout(timeoutId);
            let data: any;

            if (proxyUrl.includes('allorigins')) {
              if (!rawData.contents) throw new Error('No contents');
              data = JSON.parse(rawData.contents);
            } else {
              data = rawData;
            }

            const avatar = data.user?.profile_pic || data.profile_pic || data.user?.profilepic || '';

            if (avatar && avatar.includes('http')) {
              console.log(`[ChatService] Successfully fetched avatar for ${slug}`);
              return avatar;
            }
            throw new Error('No avatar found');
          })
        );
        if (result) return result;
      } catch (e) {
        // All proxies failed
      }
    } catch (e) {
      console.error(`[ChatService] Fatal error fetching avatar for ${username}`, e);
    }
    return '';
  }

  disconnect() {
    this.connectionId++; // Invalidate pending connections
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
    this.isConnected = false;
  }
}

export const chatService = new ChatService();
