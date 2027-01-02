import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Language, ChatMessage, PinnedChatMessage } from '../types';
import { chatService } from '../services/chatService';
import { reactionService, ReactionKey, REACTION_COOLDOWN_MS } from '../services/reactionService';
import { getSubBadgeImage } from './subBadges';
import './LiveTheater.css';

interface LiveTheaterProps {
  lang: Language;
  no: string;
  channelSlug: string;
  isLive: boolean;
  viewers: number;
  title: string;
  category: string;
  startedAt?: string;
  tags?: string[];
  logo?: string;
}

const EyeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8c0-3.3 3.1-6 7-6s7 2.7 7 6z" fill="currentColor" />
  </svg>
);

const KickIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 3h5v6h2V7h2V5h2V3h5v5h-2v2h-2v4h2v2h2v5h-5v-2h-2v-2h-2v-2H9v6H4z" fill="currentColor" />
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const VerifiedBadge = () => (
  <i className="lt-bdg lt-sv" title="موثّق">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <defs>
        <linearGradient id="ltVerGreen" x1="5.58" x2="14.78" y1="19.2" y2="1.51" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1eff00" />
          <stop offset=".99" stopColor="#00ff8c" />
        </linearGradient>
      </defs>
      <path fill="url(#ltVerGreen)" fillRule="evenodd" d="M9.15 1.43c.48-.57 1.18-.57 1.64 0l1.26 1.58c.1.1.18.14.33.1q.97-.29 1.96-.54c.7-.18 1.27.23 1.3.95q.09 1 .11 2.03 0 .22.19.27l1.86.7c.74.27.97.91.54 1.58l-1.1 1.67c-.08.13-.08.2 0 .33l1.12 1.72c.4.6.18 1.26-.48 1.6q-.94.38-1.88.72c-.12.04-.2.1-.2.27l-.11 2.07c-.02.7-.6 1.11-1.28.93l-1.99-.54c-.14-.04-.2 0-.29.1l-1.28 1.6c-.46.57-1.14.57-1.62 0l-1.28-1.6q-.1-.17-.29-.1c-.64.18-1.28.33-1.92.54-.8.25-1.39-.35-1.39-1.02 0-.66-.08-1.3-.1-1.96q.02-.22-.19-.27l-1.94-.75a.98.98 0 0 1-.5-1.47q.55-.89 1.14-1.75c.08-.15.08-.23 0-.36L1.64 8.12c-.4-.6-.18-1.24.48-1.51l1.92-.75c.13-.06.19-.12.19-.27q.03-1.04.1-2.07c.04-.74.58-1.1 1.47-.89l1.74.48q.23.08.37-.12zm5.36 5a1.4 1.4 0 0 0-1.98.09l-4.17 4.54-1.3-1.3a1.4 1.4 0 0 0-2.09 1.88l.1.1L7.4 14.1a1.4 1.4 0 0 0 2.03-.05l5.16-5.62a1.4 1.4 0 0 0-.09-1.99" />
    </svg>
  </i>
);

const ModBadge = () => (
  <i className="lt-bdg lt-sv" title="مشرف">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path fill="#2563eb" fillRule="evenodd" d="M17.88 1C18.5 1 19 1.5 19 2.13v15.75c0 .62-.5 1.12-1.12 1.12H2.13C1.5 19 1 18.5 1 17.88V2.13C1 1.5 1.5 1 2.13 1zm-7.76 1.68a.56.56 0 0 0-.8 0L5.7 6.31a.56.56 0 0 0 0 .8l.98.97c.22.21.57.21.8 0l.04-.05 1.32 1.33-5.83 5.83a1.25 1.25 0 0 0 1.77 1.77l5.83-5.84 1.33 1.33-.05.04a.56.56 0 0 0 0 .8l.97.97c.22.22.58.22.8 0l3.62-3.62a.56.56 0 0 0 0-.8l-.97-.97a.56.56 0 0 0-.8 0l-.04.04-1.32-1.32a1.25 1.25 0 0 0-1.77-1.77L11.05 4.5l.05-.05a.56.56 0 0 0 0-.8z" />
    </svg>
  </i>
);

const VipBadge = () => (
  <i className="lt-bdg lt-sv" title="VIP">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <defs>
        <linearGradient id="ltVipGold" x1="9.86" x2="10.18" y1="-1.68" y2="22.98" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ffc900" />
          <stop offset=".99" stopColor="#ff9500" />
        </linearGradient>
      </defs>
      <path fill="url(#ltVipGold)" fillRule="evenodd" d="M17.88 1C18.5 1 19 1.5 19 2.13v15.75c0 .62-.5 1.12-1.12 1.12H2.13C1.5 19 1 18.5 1 17.88V2.13C1 1.5 1.5 1 2.13 1zm-7.9 2.81a.6.6 0 0 0-.53.32L6.53 9.45 3 7.69a.6.6 0 0 0-.64.07.6.6 0 0 0-.22.62l1.44 6.75q.04.22.21.36a.6.6 0 0 0 .4.13h11.58a.6.6 0 0 0 .38-.13.6.6 0 0 0 .22-.36l1.49-6.75a.6.6 0 0 0-.22-.64.6.6 0 0 0-.65-.06l-3.56 1.77-2.92-5.32a1 1 0 0 0-.23-.23 1 1 0 0 0-.3-.09" />
    </svg>
  </i>
);

const SubBadge = ({ months }: { months: number; key?: React.Key }) => {
  const img = getSubBadgeImage(months);
  if (!img) return null;
  return (
    <i className="lt-bdg lt-sv lt-subimg" title={`مشترك ${months} شهر`}>
      <img src={img} alt={`مشترك ${months} شهر`} loading="lazy" />
    </i>
  );
};

const normalizeUrl = (raw: string) => /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

const renderContent = (content: string, keyPrefix: string): React.ReactNode => {
  if (!content) return null;
  const out: React.ReactNode[] = [];
  const tokenRegex = /\[emote:(\d+):([\w\s\-]+)\]|(https?:\/\/[^\s]+)/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = tokenRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      out.push(content.slice(lastIndex, match.index));
    }
    if (match[1]) {
      const emoteId = match[1];
      const emoteName = match[2];
      out.push(
        <img
          key={`${keyPrefix}-e${i++}`}
          src={`https://files.kick.com/emotes/${emoteId}/fullsize`}
          alt={emoteName}
          title={emoteName}
          loading="lazy"
        />
      );
    } else if (match[3]) {
      const url = match[3];
      out.push(
        <a key={`${keyPrefix}-u${i++}`} href={normalizeUrl(url)} target="_blank" rel="noopener noreferrer">
          {url}
        </a>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < content.length) out.push(content.slice(lastIndex));
  return out.length ? out : content;
};

const parseStartedAt = (value?: string): number | null => {
  if (!value) return null;
  const norm = /Z$|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value.replace(' ', 'T')}Z`;
  const t = new Date(norm).getTime();
  return Number.isFinite(t) ? t : null;
};

const fmtDuration = (totalSeconds: number) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

const renderBadges = (m: ChatMessage) => {
  const badges = m.badges || [];
  const out: React.ReactNode[] = [];
  const isHost = m.role === 'owner' || badges.some(b => b === 'broadcaster' || b === 'owner' || b === 'channel_owner');
  if (isHost) out.push(<i key="host" className="lt-bdg lt-hs" title="صاحب القناة">HOST</i>);
  if (badges.includes('verified')) out.push(<VerifiedBadge key="ver" />);
  if (badges.includes('founder')) out.push(<i key="fd" className="lt-bdg lt-fd" title="مؤسس">★</i>);
  if (m.role === 'moderator' || badges.includes('moderator')) out.push(<ModBadge key="mod" />);
  if (m.role === 'vip' || badges.includes('vip')) out.push(<VipBadge key="vip" />);
  if (badges.includes('og')) out.push(<i key="og" className="lt-bdg lt-og" title="OG">OG</i>);
  if (m.subscriberMonths) out.push(<SubBadge key="sub" months={m.subscriberMonths} />);
  return out;
};

/* ===== Action icons (SVG, never emoji) ===== */
const WideIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 7l-5 5 5 5" />
    <path d="M16 7l5 5-5 5" />
    <path d="M3 12h18" />
  </svg>
);

const FullscreenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9V4h5" />
    <path d="M20 9V4h-5" />
    <path d="M4 15v5h5" />
    <path d="M20 15v5h-5" />
  </svg>
);

const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="18" cy="5" r="2.6" />
    <circle cx="6" cy="12" r="2.6" />
    <circle cx="18" cy="19" r="2.6" />
    <path d="M8.4 10.7l7.2-4.3M8.4 13.3l7.2 4.3" />
  </svg>
);

/* ===== Reaction artwork (polished SVG icons, synced in real time) ===== */
const ReactionHeart = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ltRxHeart" x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ff9aa4" />
        <stop offset=".45" stopColor="#ff3b49" />
        <stop offset="1" stopColor="#b80d1a" />
      </linearGradient>
    </defs>
    <path fill="url(#ltRxHeart)" d="M12 20.8C9.8 19.1 3 14.9 3 9.4 3 6.3 5.3 4 8.3 4c1.6 0 3 .8 3.7 2 .7-1.2 2.1-2 3.7-2 3 0 5.3 2.3 5.3 5.4 0 5.5-6.8 9.7-9 11.4z" />
    <path fill="rgba(255,255,255,.55)" d="M7.1 6.6c1.1-.55 2.3-.35 3 .5-1-.4-2-.35-2.9.25-.55.35-1.1-.35-.1-.75z" />
    <circle cx="6.5" cy="9" r=".9" fill="rgba(255,255,255,.4)" />
  </svg>
);

const ReactionFire = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ltRxFire" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ffd84a" />
        <stop offset=".5" stopColor="#ff7a18" />
        <stop offset="1" stopColor="#e02121" />
      </linearGradient>
    </defs>
    <path fill="url(#ltRxFire)" d="M12.5 1.8c.35 2.7-1.45 4.1-2.8 5.8-1.1 1.4-1.6 2.8-1.05 4.25-.75-.5-1.25-1.25-1.45-2.15C5.7 11.3 4.6 13.3 4.6 15.6c0 3.75 3.15 6.6 7.4 6.6s7.4-2.85 7.4-6.6c0-2.9-1.6-5.05-3.4-6.8-1.35-1.3-2.9-3.2-3.5-7z" />
    <path fill="#ffe98a" d="M12.1 13.4c1.15.95 2.05 2.1 2.05 3.55 0 1.7-1.5 3-3.25 3s-3.25-1.3-3.25-3c0-1.15.55-2.1 1.35-2.8.05.65.35 1.1.85 1.35-.25-1.15.65-2.35 2.25-2.1z" />
  </svg>
);

const ReactionLaugh = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ltRxLaugh" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ffec8a" />
        <stop offset=".55" stopColor="#ffc61f" />
        <stop offset="1" stopColor="#f59300" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="10" fill="url(#ltRxLaugh)" />
    <path d="M6.9 9.3c.85-1.05 2.05-1.05 2.9 0M14.2 9.3c.85-1.05 2.05-1.05 2.9 0" fill="none" stroke="#4a2a00" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M6.9 12.3h10.2c0 3.5-2.25 5.9-5.1 5.9s-5.1-2.4-5.1-5.9z" fill="#3a1d00" />
    <path d="M8.8 15.8h6.4c-.7 1.45-1.85 2.35-3.2 2.35s-2.5-.9-3.2-2.35z" fill="#ff5a62" />
  </svg>
);

const ReactionLike = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ltRxLike" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8ee9ff" />
        <stop offset=".55" stopColor="#2f8cff" />
        <stop offset="1" stopColor="#1b3fd6" />
      </linearGradient>
    </defs>
    <path fill="url(#ltRxLike)" d="M8.2 10.3v9.8H5.3A1.5 1.5 0 0 1 3.8 18.6v-6.8a1.5 1.5 0 0 1 1.5-1.5h2.9zm1.9 9.8V10.5l3.35-6.1a1 1 0 0 1 .88-.53c.78 0 1.4.63 1.4 1.4 0 .16-.02.31-.07.46L14.55 9h4.3a1.95 1.95 0 0 1 1.9 2.42l-1.45 6.5a2.05 2.05 0 0 1-2 1.58H10.1v.6z" />
    <path fill="rgba(255,255,255,.45)" d="M5.4 12h1.5v5.8H5.4z" />
  </svg>
);

const ReactionParty = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ltRxParty" x1="3" y1="6" x2="18" y2="21" gradientUnits="userSpaceOnUse">
        <stop stopColor="#ff8a95" />
        <stop offset=".5" stopColor="#c084fc" />
        <stop offset="1" stopColor="#7c3aed" />
      </linearGradient>
    </defs>
    <path fill="url(#ltRxParty)" d="M2.9 21.1 6.6 9.2l8.2 8.2-11.9 3.7z" />
    <path fill="#ffd23f" d="M6.6 9.2 8 13l3.6 3-5.4 2.4z" />
    <path fill="#fff" opacity=".25" d="M3.7 19.7 6.3 11l1.1 1.1-2.6 8.3z" />
    <circle cx="15.3" cy="4.1" r="1.5" fill="#ff2f3a" />
    <circle cx="20.3" cy="7.4" r="1.25" fill="#53fc18" />
    <circle cx="20.6" cy="12.6" r="1.15" fill="#4da8ff" />
    <circle cx="17.4" cy="2.5" r=".9" fill="#ffd23f" />
    <circle cx="21.4" cy="17" r="1" fill="#ff52c8" />
    <path d="M13.3 6.2c.35.5.45 1.05.3 1.65M17.9 9.7c-.3.55-.75.9-1.35 1.05M16.9 14.2c.55.15 1.05.05 1.55-.3" fill="none" stroke="#ffd23f" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

const ReactionCrown = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ltRxCrown" x1="12" y1="3" x2="12" y2="21" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff3ad" />
        <stop offset=".5" stopColor="#ffc41f" />
        <stop offset="1" stopColor="#e28800" />
      </linearGradient>
    </defs>
    <path fill="url(#ltRxCrown)" d="M3.1 7.9a1.15 1.15 0 0 1 1.85-.9L8.6 9.9 11.25 4a.85.85 0 0 1 1.5 0L15.4 9.9l3.65-2.9a1.15 1.15 0 0 1 1.85.9l-1.45 10.9a1.4 1.4 0 0 1-1.4 1.2H5.95a1.4 1.4 0 0 1-1.4-1.2L3.1 7.9z" />
    <path fill="rgba(255,255,255,.38)" d="M5.9 11.2 6.5 15h11l.6-3.8-2.2 1.7L12 6.9l-3.9 6-2.2-1.7z" />
    <rect x="5.6" y="17.1" width="12.8" height="1.6" rx=".8" fill="#b86a00" opacity=".5" />
    <circle cx="3.1" cy="6.8" r="1.45" fill="#fff3ad" />
    <circle cx="20.9" cy="6.8" r="1.45" fill="#fff3ad" />
    <circle cx="12" cy="3.4" r="1.55" fill="#fff3ad" />
  </svg>
);

const REACTIONS: { key: ReactionKey; ar: string; en: string; Icon: React.FC }[] = [
  { key: 'heart', ar: 'إعجاب', en: 'Love', Icon: ReactionHeart },
  { key: 'fire', ar: 'نار', en: 'Fire', Icon: ReactionFire },
  { key: 'laugh', ar: 'ضحك', en: 'Haha', Icon: ReactionLaugh },
  { key: 'like', ar: 'أحسنت', en: 'Like', Icon: ReactionLike },
  { key: 'party', ar: 'احتفال', en: 'Party', Icon: ReactionParty },
  { key: 'crown', ar: 'ملكي', en: 'Royal', Icon: ReactionCrown },
];

const REACTION_ICON_MAP: Record<ReactionKey, React.FC> = REACTIONS.reduce((acc, r) => {
  acc[r.key] = r.Icon;
  return acc;
}, {} as Record<ReactionKey, React.FC>);

const REACTION_COLORS: Record<ReactionKey, string> = {
  heart: '#ff4757',
  fire: '#ff8a1f',
  laugh: '#ffc61f',
  like: '#3b9dff',
  party: '#b06bff',
  crown: '#ffc41f',
};

const FILTERS = [
  { key: 'all', ar: 'الكل', en: 'All' },
  { key: 'm', ar: 'المشرفين', en: 'Mods' },
  { key: 'v', ar: 'VIP', en: 'VIP' },
  { key: 'u', ar: 'المشتركين', en: 'Subs' },
] as const;

type FilterKey = typeof FILTERS[number]['key'];

interface Floater {
  id: number;
  reaction: ReactionKey;
  left: number;
  x: number;
  rot: number;
  size: number;
}

export const LiveTheater: React.FC<LiveTheaterProps> = ({
  lang,
  no,
  channelSlug,
  isLive,
  viewers,
  title,
  category,
  startedAt,
  tags = [],
  logo,
}) => {
  const ar = lang === 'ar';
  const slug = /^[a-z0-9_]{2,30}$/.test(String(channelSlug || '').toLowerCase()) ? String(channelSlug).toLowerCase() : 'iabs';
  const rootRef = useRef<HTMLElement>(null);
  const vboxRef = useRef<HTMLDivElement>(null);
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const flyId = useRef(0);
  const floaterTimers = useRef<number[]>([]);
  const cooldownTimer = useRef<number | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [inView, setInView] = useState(false);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [wide, setWide] = useState(false);
  const [rxCooling, setRxCooling] = useState(false);
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [toast, setToast] = useState('');
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [pinned, setPinned] = useState<PinnedChatMessage | null>(null);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [showJump, setShowJump] = useState(false);

  const [samples, setSamples] = useState<number[]>(() => (viewers > 0 ? [viewers] : []));
  const [peak, setPeak] = useState<number>(() => Math.max(0, viewers || 0));

  const startedMs = useMemo(() => parseStartedAt(startedAt), [startedAt]);

  /* Reveal on first view */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        setInView(true);
        obs.disconnect();
      }
    }, { threshold: 0.04 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  /* 1s clock for uptime + messages/min */
  useEffect(() => {
    const iv = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  /* Track viewer samples + peak from real stream data */
  useEffect(() => {
    setFrameLoaded(false);
  }, [slug]);

  useEffect(() => {
    if (!Number.isFinite(viewers) || viewers <= 0) return;
    setSamples(prev => [...prev, viewers].slice(-24));
    setPeak(prev => Math.max(prev, viewers));
  }, [viewers]);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    floaterTimers.current.forEach(t => clearTimeout(t));
    floaterTimers.current = [];
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 1800);
  }, []);

  /* Real Kick chat connection — only while the stream is live */
  useEffect(() => {
    setMessages([]);
    setPinned(null);
    setConnected(false);
    setConnectionError(false);
    setShowJump(false);
    stickRef.current = true;
    if (!isLive) return;

    const unMsg = chatService.onMessage(msg => {
      setMessages(prev => {
        if (prev.some(m => m.id === msg.id)) return prev;
        return [...prev, msg].slice(-180);
      });
    });
    const unStatus = chatService.onStatusChange((ok, err) => {
      setConnected(ok);
      setConnectionError(!!err && !ok);
    });
    const unPinned = chatService.onPinned(p => setPinned(p));

    chatService.connect(slug);

    return () => {
      unMsg();
      unStatus();
      unPinned();
      chatService.disconnect();
    };
  }, [slug, isLive]);

  /* Keep chat pinned to bottom when user is at the bottom */
  useEffect(() => {
    const el = chatBoxRef.current;
    if (!el) return;
    if (stickRef.current) {
      el.scrollTop = el.scrollHeight;
      setShowJump(false);
    } else if (messages.length > 0) {
      setShowJump(true);
    }
  }, [messages, filter, connected]);

  const handleChatScroll = () => {
    const el = chatBoxRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stickRef.current = nearBottom;
    if (nearBottom) setShowJump(false);
  };

  const jumpToBottom = () => {
    const el = chatBoxRef.current;
    if (!el) return;
    stickRef.current = true;
    setShowJump(false);
    el.scrollTop = el.scrollHeight;
  };

  const filteredMessages = useMemo(() => {
    return messages.filter(m => {
      const badges = m.badges || [];
      if (filter === 'all') return true;
      if (filter === 'm') return m.role === 'moderator' || badges.includes('moderator') || badges.includes('founder');
      if (filter === 'v') return m.role === 'vip' || badges.includes('vip');
      if (filter === 'u') return !!m.subscriberMonths || badges.includes('subscriber');
      return true;
    });
  }, [messages, filter]);

  const messagesPerMin = useMemo(() => {
    const cutoff = nowTick - 60000;
    return messages.filter(m => (m.timestamp || 0) >= cutoff).length;
  }, [messages, nowTick]);

  const uptimeText = useMemo(() => {
    if (startedMs === null) return '—';
    return fmtDuration((nowTick - startedMs) / 1000);
  }, [startedMs, nowTick]);

  const viewerText = Math.max(0, Math.round(viewers || 0)).toLocaleString('en-US');
  const peakText = Math.max(0, Math.round(peak || 0)).toLocaleString('en-US');

  const sparkPoints = useMemo(() => {
    const base = samples.length ? samples : (viewers > 0 ? [viewers] : [0]);
    const pts = base.length >= 2 ? base : [base[0], base[0]];
    const mx = Math.max(...pts);
    const mn = Math.min(...pts);
    const range = (mx - mn) || 1;
    return pts.map((v, i) => `${((i / (pts.length - 1)) * 100).toFixed(1)},${(22 - ((v - mn) / range) * 19).toFixed(1)}`).join(' ');
  }, [samples, viewers]);

  /* Real-time reactions synced across the whole site for all visitors */
  const spawnFloater = useCallback((reaction: ReactionKey) => {
    const id = ++flyId.current;
    const item: Floater = {
      id,
      reaction,
      left: 8 + Math.random() * 84,
      x: Math.round(Math.random() * 100 - 50),
      rot: Math.round(Math.random() * 44 - 22),
      size: 32 + Math.round(Math.random() * 14),
    };
    setFloaters(prev => [...prev.slice(-39), item]);
    const timer = window.setTimeout(() => {
      setFloaters(prev => prev.filter(f => f.id !== id));
    }, 1800);
    floaterTimers.current.push(timer);
  }, []);

  useEffect(() => {
    if (!isLive) return;
    reactionService.connect(slug, ev => spawnFloater(ev.reaction));
    return () => reactionService.disconnect();
  }, [slug, isLive, spawnFloater]);

  const sendReaction = (reaction: ReactionKey) => {
    if (rxCooling) return;
    const sent = reactionService.send(reaction);
    if (!sent) return;
    setRxCooling(true);
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    cooldownTimer.current = window.setTimeout(() => setRxCooling(false), REACTION_COOLDOWN_MS);
  };

  const requestFullscreen = async () => {
    const el = vboxRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await (el.requestFullscreen || (el as any).webkitRequestFullscreen)?.call(el);
      }
    } catch {
      showToast(ar ? 'تعذّر تشغيل ملء الشاشة' : 'Fullscreen unavailable');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split('#')[0]);
      showToast(ar ? 'تم نسخ رابط الصفحة' : 'Link copied');
    } catch {
      showToast(ar ? 'تعذّر النسخ' : 'Copy failed');
    }
  };

  const kickUrl = `https://kick.com/${slug}`;

  // Never show the theater unless the channel is really live
  if (!isLive) return null;

  return (
    <div
      ref={rootRef}
      className="lt-theater"
      dir={ar ? 'rtl' : 'ltr'}
    >
      {/* ===== Section heading ===== */}
      <div className={`lt-sh lt-rv ${inView ? 'in' : ''}`}>
        <span className="lt-num">{no}</span>
        <div className="lt-shx">
          <span className="lt-tag">LIVE THEATER</span>
          <h2>{ar ? 'البث المباشر' : 'Live Stream'}</h2>
          <p>
            <b>{viewerText}</b> {ar ? 'مشاهد الآن' : 'watching now'}
          </p>
        </div>
        <span className="lt-ln" />
      </div>

      {/* ===== Top info bar ===== */}
      <div className={`lt-tbar lt-cut lt-rv ${inView ? 'in' : ''}`} style={{ '--d': '.05s' } as React.CSSProperties}>
        <span className="lt-lvb"><i />LIVE</span>
        <span className="lt-chip">{category || (ar ? 'بدون تصنيف' : 'Uncategorized')}</span>
        <span className="lt-chip"><EyeIcon /><b>{viewerText}</b></span>
        <span className="lt-chip">⏱ <b>{uptimeText}</b></span>
        <span className="lt-chip"><UserIcon /><b>@{slug}</b></span>
        <a className="lt-chip lt-lk" href={kickUrl} target="_blank" rel="noopener noreferrer">
          {ar ? 'فتح في Kick ↗' : 'Open on Kick ↗'}
        </a>
      </div>

      <div className={`lt-tgrid ${wide ? 'lt-wide' : ''}`}>
        {/* ===== Video column ===== */}
        <div className="lt-vcol">
          <div ref={vboxRef} className={`lt-vbox lt-rv ${inView ? 'in' : ''} ${frameLoaded ? 'ld' : ''}`}>
            <div className="lt-vph">
              {logo && <img src={logo} alt="" />}
              <span>{ar ? 'جاري تحميل البث…' : 'Loading stream…'}</span>
            </div>
            <iframe
              key={slug}
              src={`https://player.kick.com/${slug}?autoplay=true&muted=true`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title={`Kick - ${slug}`}
              onLoad={() => setFrameLoaded(true)}
            />
            {/* Real-time reactions — only inside the live screen */}
            <div className="lt-gfx" aria-hidden="true">
              {floaters.map(f => {
                const Icon = REACTION_ICON_MAP[f.reaction];
                if (!Icon) return null;
                return (
                  <span
                    key={f.id}
                    className="lt-gf"
                    style={{
                      left: `${f.left}%`,
                      width: f.size,
                      height: f.size,
                      '--x': `${f.x}px`,
                      '--rot': `${f.rot}deg`,
                      '--c': REACTION_COLORS[f.reaction] || '#ff4757',
                    } as React.CSSProperties}
                  >
                    <Icon />
                  </span>
                );
              })}
            </div>
          </div>

          <div className={`lt-vtl lt-rv ${inView ? 'in' : ''}`} style={{ '--d': '.1s' } as React.CSSProperties}>
            <h3>{title}</h3>
            <a className="lt-ctaw" href={kickUrl} target="_blank" rel="noopener noreferrer">
              <span className="lt-cta">
                <span className="lt-fl" />
                <span className="lt-ci"><KickIcon /></span>
                <span className="lt-ct">
                  <b>{ar ? 'شاهد على Kick' : 'Watch on Kick'}</b>
                  <small>{ar ? 'تابع البث بأعلى جودة' : 'Follow the stream in top quality'}</small>
                </span>
                <span className="lt-ca"><ArrowIcon /></span>
              </span>
            </a>
          </div>

          {tags.length > 0 && (
            <div className="lt-tags">
              {tags.map((tag, i) => <span key={i}>#{tag}</span>)}
            </div>
          )}

          <div className={`lt-rx lt-rv ${inView ? 'in' : ''} ${rxCooling ? 'lt-cooling' : ''}`} style={{ '--d': '.15s' } as React.CSSProperties}>
            <span className="lt-rxl">{ar ? 'تفاعل:' : 'React:'}</span>
            {REACTIONS.map(({ key, ar: arLabel, en, Icon }) => (
              <button
                key={key}
                type="button"
                className="lt-rb"
                data-rx={key}
                disabled={rxCooling}
                onClick={() => sendReaction(key)}
                title={ar ? arLabel : en}
                aria-label={ar ? arLabel : en}
              >
                <span className="lt-rb-ic"><Icon /></span>
              </button>
            ))}
            <span className="lt-sp" />
            <button type="button" className={`lt-sbtn ${wide ? 'on' : ''}`} onClick={() => setWide(w => !w)}>
              <WideIcon /> {ar ? 'عريض' : 'Wide'}
            </button>
            <button type="button" className="lt-sbtn" onClick={requestFullscreen}>
              <FullscreenIcon /> {ar ? 'ملء الشاشة' : 'Fullscreen'}
            </button>
            <button
              type="button"
              className="lt-cbtn lt-share-btn"
              onClick={handleShare}
              title={ar ? 'مشاركة' : 'Share'}
              aria-label={ar ? 'مشاركة' : 'Share'}
            >
              <ShareIcon />
            </button>
          </div>

          <div className={`lt-tst lt-rv ${inView ? 'in' : ''}`} style={{ '--d': '.2s' } as React.CSSProperties}>
            <div className="lt-sm lt-cut">
              <b>{viewerText}</b>
              <span>{ar ? 'المشاهدون الآن' : 'Viewers now'}</span>
              <svg className="lt-spk" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={sparkPoints} fill="none" stroke="#53fc18" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div className="lt-sm lt-cut">
              <b>{peakText}</b>
              <span>{ar ? 'ذروة المشاهدة' : 'Peak viewers'}</span>
            </div>
            <div className="lt-sm lt-cut">
              <b>{messagesPerMin}</b>
              <span>{ar ? 'رسالة / دقيقة' : 'Messages / min'}</span>
            </div>
            <div className="lt-sm lt-cut">
              <b>{uptimeText}</b>
              <span>{ar ? 'مدة البث' : 'Stream uptime'}</span>
            </div>
          </div>
        </div>

        {/* ===== Live chat column ===== */}
        <aside
          className={`lt-chat lt-cut lt-rv ${inView ? 'in' : ''}`}
          style={{ '--d': '.12s' } as React.CSSProperties}
          data-f={filter}
        >
          <div className="lt-chh">
            <b>{ar ? 'شات البث المباشر' : 'Live Stream Chat'}</b>
            <span className="lt-chip">
              <i className={`lt-dot ${connected ? '' : connectionError ? 'err' : 'off'}`} />
              {connected ? (ar ? 'متصل' : 'Connected') : connectionError ? (ar ? 'إعادة الاتصال' : 'Reconnecting') : (ar ? 'جارٍ الاتصال' : 'Connecting')}
            </span>
            <span className="lt-chip"><b>{messages.length}</b> {ar ? 'رسالة' : 'msgs'}</span>
            {connectionError && (
              <button type="button" className="lt-retry" onClick={() => chatService.connect(slug)}>
                {ar ? 'إعادة المحاولة' : 'Retry'}
              </button>
            )}
          </div>

          {pinned?.message && (
            <div className="lt-pin">
              <span className="lt-pin-ic" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 17v5" />
                  <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
                </svg>
              </span>
              <span className="lt-pin-body">
                <span className="lt-pin-head">
                  <span className="lt-pin-label">{ar ? 'رسالة مثبّتة' : 'Pinned message'}</span>
                  {pinned.pinnedBy && (
                    <span className="lt-pin-by">{ar ? 'بواسطة' : 'by'} {pinned.pinnedBy}</span>
                  )}
                </span>
                <span className="lt-pin-text">{renderContent(pinned.message.content, 'pin')}</span>
              </span>
            </div>
          )}

          <div className="lt-ftr">
            {FILTERS.map(f => (
              <button
                key={f.key}
                type="button"
                className={filter === f.key ? 'on' : ''}
                onClick={() => {
                  setFilter(f.key);
                  stickRef.current = true;
                  setShowJump(false);
                }}
              >
                {ar ? f.ar : f.en}
              </button>
            ))}
          </div>

          <div className="lt-cl" ref={chatBoxRef} onScroll={handleChatScroll}>
            {filteredMessages.length === 0 ? (
              <div className="lt-empty">
                {connectionError
                  ? (ar ? 'تعذر تحديث الشات — جارٍ إعادة المحاولة تلقائياً…' : 'Chat unavailable — retrying automatically…')
                  : connected
                    ? (ar ? 'لا توجد رسائل حالياً ضمن هذا الفلتر' : 'No messages in this filter yet')
                    : (ar ? 'جارٍ الاتصال بالشات…' : 'Connecting to chat…')}
              </div>
            ) : (
              filteredMessages.map(m => {
                const badges = m.badges || [];
                const isHost = m.role === 'owner' || badges.some(b => b === 'broadcaster' || b === 'owner');
                const isMod = m.role === 'moderator' || badges.includes('moderator') || badges.includes('founder');
                const isVip = m.role === 'vip' || badges.includes('vip');
                const isSub = !!m.subscriberMonths || badges.includes('subscriber');
                return (
                  <div
                    key={m.id}
                    className={`lt-msg ${isHost ? 'host' : ''}`}
                    data-fm={isMod ? '1' : undefined}
                    data-fv={isVip ? '1' : undefined}
                    data-fu={isSub ? '1' : undefined}
                  >
                    {m.replyTo && (
                      <span className="lt-reply">
                        ↩ {m.replyTo.username}: {m.replyTo.content}
                      </span>
                    )}
                    {renderBadges(m)}
                    <b className="lt-un" style={{ color: m.user.color || '#fff' }}>{m.user.username}</b>
                    <span className="lt-tx">{renderContent(m.content, m.id)}</span>
                  </div>
                );
              })
            )}
          </div>

          <button type="button" className={`lt-nb ${showJump ? 'on' : ''}`} onClick={jumpToBottom}>
            {ar ? 'رسائل جديدة ↓' : 'New messages ↓'}
          </button>

          <div className="lt-cinp">
            <div className="lt-fi">
              {ar ? 'سجّل دخول عبر Kick للمشاركة في الشات…' : 'Log in with Kick to join the chat…'}
            </div>
            <a className="lt-sbtn" href={`${kickUrl}/chatroom`} target="_blank" rel="noopener noreferrer">
              {ar ? 'دخول' : 'Join'}
            </a>
          </div>
        </aside>
      </div>

      <div className={`lt-toast ${toast ? 'on' : ''}`}>{toast}</div>
    </div>
  );
};

export default LiveTheater;
