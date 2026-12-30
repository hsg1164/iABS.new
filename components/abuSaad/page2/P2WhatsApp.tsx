/* =====================================================================
   WhatsApp — Meta design (Chats / Calls / Updates / Communities / You)
   - Light Meta layout (like the new WhatsApp with Meta AI)
   - Chat wallpaper: real doodle icon pattern (public/abu-saad/wa/chat-bg.png)
   - AI contacts with real personas + per-chat saved history (Groq)
   ===================================================================== */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Toast, useToast, ph } from '../page1/P1Kit';
import {
    WA_CONTACTS, WA_META_AI, WA_ME_AVATAR, WA_MODS, findWaContact, getWaReplies, getWaMod, getLeftModNames, transcribeWa, parseGroupReplies,
    loadWaMsgs, saveWaMsgs, newWaMsg, nowListTime, waClock, consumePendingWaChat, type WaContact, type WaMsg,
} from './p2-wa-ai';
import { askChatAI } from './p2-chat-ai';
import './page2-whatsapp.css';

/* ------------------------------------------------------------------ */
/* Icons (Meta-style line icons)                                      */
/* ------------------------------------------------------------------ */
const SVG: React.FC<{ s?: number; children: React.ReactNode; fill?: boolean; sw?: number; className?: string }> = ({ s = 22, children, fill, sw = 1.8, className }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" className={className} aria-hidden="true"
        fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        {children}
    </svg>
);
const MoreIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} fill><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></SVG>
);
const CameraIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.7}><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.3" r="3.4" /></SVG>
);
const PlusIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={2}><path d="M12 5v14M5 12h14" /></SVG>
);
const SearchIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.9}><circle cx="11" cy="11" r="7" /><path d="M20.5 20.5 16.2 16.2" /></SVG>
);
const PencilIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.7}><path d="M12 20h9" /><path d="M16.4 3.6a2.1 2.1 0 0 1 3 3L7.5 18.5 3.5 19.5l1-4z" /></SVG>
);
const ChatIcon: React.FC<{ s?: number; filled?: boolean }> = ({ s = 24, filled }) => filled ? (
    <SVG s={s} fill><path d="M12 3.2C6.4 3.2 2 6.9 2 11.6c0 2.4 1.2 4.6 3.2 6.1L4.3 21l3.8-1.8c1.2.4 2.5.6 3.9.6 5.6 0 10-3.7 10-8.2S17.6 3.2 12 3.2z" /></SVG>
) : (
    <SVG s={s} sw={1.8}><path d="M11 3.5C6 3.5 2 6.9 2 11.1c0 2.2 1.1 4.2 2.9 5.6L4.1 20l3.5-1.6c1 .3 2.1.5 3.4.5 5 0 9-3.4 9-7.7S16 3.5 11 3.5z" /><path d="M20.6 13.6c.9 1.2 1.4 2.6 1.4 4.1 0 1.9-.8 3.6-2.2 4.8l.8 2.9-3-1.4c-.7.2-1.5.3-2.3.3-1.5 0-2.9-.4-4.1-1" /></SVG>
);
const UpdatesIcon: React.FC<{ s?: number }> = ({ s = 24 }) => (
    <SVG s={s} sw={1.8}><path d="M20.6 13.2A9 9 0 1 1 10.8 3.4" /><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" /></SVG>
);
const PhoneIcon: React.FC<{ s?: number; filled?: boolean }> = ({ s = 22, filled }) => filled ? (
    <SVG s={s} fill><path d="M6.6 3h2.6c.5 0 .9.3 1 .8l.9 3.4c.1.4 0 .8-.3 1.1L9 10.1a14 14 0 0 0 4.9 4.9l1.8-1.8c.3-.3.7-.4 1.1-.3l3.4.9c.5.1.8.5.8 1v2.6c0 .9-.7 1.6-1.6 1.6C11.7 19 5 12.3 5 4.6 5 3.7 5.7 3 6.6 3z" /></SVG>
) : (
    <SVG s={s} sw={1.8}><path d="M21 16.9v2.8a1.9 1.9 0 0 1-2.1 1.9 18.8 18.8 0 0 1-8.2-2.9 18.5 18.5 0 0 1-5.7-5.7A18.8 18.8 0 0 1 2.1 4.8 1.9 1.9 0 0 1 4 2.7h2.8a1.9 1.9 0 0 1 1.9 1.6c.1.9.3 1.8.6 2.6a1.9 1.9 0 0 1-.4 2L7.8 9.9a15 15 0 0 0 5.7 5.7l1-1.1a1.9 1.9 0 0 1 2-.4c.8.3 1.7.5 2.6.6a1.9 1.9 0 0 1 1.9 2.2z" /></SVG>
);
const PeopleIcon: React.FC<{ s?: number; filled?: boolean }> = ({ s = 25, filled }) => (
    <SVG s={s} sw={1.75}>
        <circle cx="12" cy="8.2" r="3.1" fill={filled ? 'currentColor' : 'none'} />
        <path d="M6.4 19.4c.3-3.3 2.5-5.2 5.6-5.2s5.3 1.9 5.6 5.2" fill={filled ? 'currentColor' : 'none'} />
        <circle cx="5" cy="10" r="2.1" />
        <path d="M1.9 18.4c.2-2 1.3-3.4 3.3-3.8" />
        <circle cx="19" cy="10" r="2.1" />
        <path d="M22.1 18.4c-.2-2-1.3-3.4-3.3-3.8" />
    </SVG>
);
const PersonIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s}><circle cx="12" cy="8" r="4" /><path d="M4.5 20.2a7.5 7.5 0 0 1 15 0" /></SVG>
);
const VideoIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.8}><rect x="2.5" y="6" width="13" height="12" rx="2.6" /><path d="M15.5 10.5 21.5 7v10l-6-3.5" /></SVG>
);
const BackIcon: React.FC<{ s?: number }> = ({ s = 24 }) => (
    <SVG s={s} sw={2.1}><path d="M15 5l-7 7 7 7" /></SVG>
);
const XIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={2}><path d="M6 6l12 12M18 6 6 18" /></SVG>
);
const SendIcon: React.FC<{ s?: number }> = ({ s = 20 }) => (
    <SVG s={s} sw={2.1}><path d="M12 19V5M6 11l6-6 6 6" /></SVG>
);
const MicIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.8}><rect x="9" y="2.5" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></SVG>
);
const SmileIcon: React.FC<{ s?: number }> = ({ s = 24 }) => (
    <SVG s={s} sw={1.8}><circle cx="12" cy="12" r="9" /><path d="M8.2 14.2a4.4 4.4 0 0 0 7.6 0M9 9.4h.01M15 9.4h.01" /></SVG>
);
const ClipIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.9}><path d="M20.5 11.5 11 21a5.2 5.2 0 0 1-7.4-7.4l9.7-9.7a3.6 3.6 0 0 1 5.1 5.1l-9.7 9.7a2.1 2.1 0 0 1-3-3l8.9-8.8" /></SVG>
);
const HeartIcon: React.FC<{ s?: number; filled?: boolean }> = ({ s = 22, filled }) => (
    <SVG s={s} sw={1.8} fill={filled}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z" /></SVG>
);
const CalendarIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.8}><rect x="3.5" y="4.5" width="17" height="16" rx="2" /><path d="M8 2.5v4M16 2.5v4M3.5 9.5h17" /></SVG>
);
const KeypadIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <SVG s={s} sw={1.8}>
        <circle cx="6" cy="6" r="1.2" fill="currentColor" /><circle cx="12" cy="6" r="1.2" fill="currentColor" /><circle cx="18" cy="6" r="1.2" fill="currentColor" />
        <circle cx="6" cy="12" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /><circle cx="18" cy="12" r="1.2" fill="currentColor" />
        <circle cx="6" cy="18" r="1.2" fill="currentColor" /><circle cx="12" cy="18" r="1.2" fill="currentColor" /><circle cx="18" cy="18" r="1.2" fill="currentColor" />
    </SVG>
);
const InfoIcon: React.FC<{ s?: number }> = ({ s = 20 }) => (
    <SVG s={s} sw={1.8}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5h.01" /></SVG>
);
const LinkIcon: React.FC<{ s?: number }> = ({ s = 15 }) => (
    <SVG s={s} sw={1.9}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0L5 12.6a4.5 4.5 0 0 0 6.4 6.4l1-1" /></SVG>
);
const LockIcon: React.FC<{ s?: number }> = ({ s = 12 }) => (
    <SVG s={s} sw={2}><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></SVG>
);
const CallArrow: React.FC<{ s?: number; missed?: boolean }> = ({ s = 14, missed }) => (
    <SVG s={s} sw={2} className={missed ? 'wa2-missed-ic' : undefined}><path d="M7 17 17 7M8 7h9v9" /></SVG>
);
const MetaAiIcon: React.FC<{ s?: number }> = ({ s = 22 }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
            <linearGradient id="waAiGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#8b5cf6" /><stop offset=".5" stopColor="#6366f1" /><stop offset="1" stopColor="#38bdf8" />
            </linearGradient>
        </defs>
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
            <ellipse key={a} cx="12" cy="5.6" rx="2.5" ry="4.2" fill="url(#waAiGrad)" transform={`rotate(${a} 12 12)`} />
        ))}
        <circle cx="12" cy="12" r="2.6" fill="#fff" />
    </svg>
);

/* ------------------------------------------------------------------ */
/* Static data                                                        */
/* ------------------------------------------------------------------ */
type StoryItem = { id: string; who: string; avatar: string; img: string; cap: string; time: string };
const WA_STORIES: StoryItem[] = [
    { id: 's-ezz', who: 'عز', avatar: 'abu-saad/avatars/c9PNgE2O_400x400.png', img: ph('kafd'), cap: 'اجتماع الصباح خلص على خير. بكرة شغل من بدري.', time: 'منذ ساعتين' },
    { id: 's-mosab', who: 'مصعب', avatar: 'abu-saad/avatars/images.png', img: ph('gaming-setup'), cap: 'هههههههههههه ياخي تخيل بس!', time: 'منذ ٣ ساعات' },
    { id: 's-jazn', who: 'أبو جيزن', avatar: 'abu-saad/avatars/jeqm9qj538cf1.png', img: ph('riyadh-night'), cap: 'يا عيال افتحوا امبث، عندي سالفة!', time: 'منذ ٥ ساعات' },
];

/* Channels — exactly like the real Updates screenshot (visual only) */
const WA_CHANNELS: {
    name: string; time: string; avatar?: string; avatarCss?: string; preview: string;
    link?: boolean; voice?: boolean; rtl?: boolean;
}[] = [
    { name: 'Fahad Live', time: '1:20 AM', avatar: 'abu-saad/wa/ch-fahad.webp', link: true, preview: 'https://x.com/iifhd89/status/2136240388373700822?LW=bpBJtDUJQp--V0...' },
    { name: 'T • F • M • X - Live', time: 'Yesterday', avatar: 'abu-saad/wa/ch-tfmx.webp', rtl: true, preview: 'ابوفهده بدا بث' },
    { name: 'قواتي', time: 'Yesterday', avatar: 'abu-saad/wa/ch-qawati.webp', voice: true, preview: 'Voice message (0:20)' },
    { name: 'Level One', time: 'Tuesday', avatar: 'abu-saad/wa/ch-levelone.webp', link: true, preview: 'https://x.com/level_one/status/2135462782497591601?a=ma4NAORt12O5gYlq...' },
    { name: 'ABS | محمد القحطاني', time: 'Monday', avatar: 'abu-saad/wa/ch-abs.webp', rtl: true, preview: 'الله يسعدكم ابشركم اني طيب وبخير والله لايخليني منكم 🙏❤️' },
    { name: 'SXB GROUP 🤍', time: '2026-12-12', avatarCss: 'crown', preview: 'This channel doesn’t have any posts yet.' },
    { name: 'مجلس الفروم', time: '2024-07-24', avatarCss: 'majlis', preview: 'This channel doesn’t have any posts yet.' },
];

const WA_CALLS = [
    { who: 'عز', kind: 'Outgoing', date: '2026-12-26', missed: false },
    { who: 'مصعب', kind: 'Incoming', date: '2026-12-26', missed: false },
    { who: 'أبو جيزن', kind: 'Missed', date: '2026-12-25', missed: true },
    { who: 'قروب العمال', kind: 'Outgoing', date: '2026-12-24', missed: false },
];

type Tab = 'updates' | 'calls' | 'communities' | 'chats' | 'you';

const TAB_TITLE: Record<Tab, string> = {
    updates: 'Updates', calls: 'Calls', communities: 'Communities', chats: 'Chats', you: 'You',
};

/* ------------------------------------------------------------------ */
/* Bottom nav (floating pill, Meta style)                             */
/* ------------------------------------------------------------------ */
const BottomNav: React.FC<{ tab: Tab; onChange: (t: Tab) => void }> = ({ tab, onChange }) => (
    <nav className="wa2-nav" aria-label="WhatsApp tabs">
        <button className={tab === 'updates' ? 'on' : ''} onClick={() => onChange('updates')} aria-label="Updates">
            <span className="wa2-navic"><UpdatesIcon s={23} /><i className="wa2-dot" /></span><em>Updates</em>
        </button>
        <button className={tab === 'calls' ? 'on' : ''} onClick={() => onChange('calls')} aria-label="Calls">
            <PhoneIcon s={23} filled={tab === 'calls'} /><em>Calls</em>
        </button>
        <button className={tab === 'communities' ? 'on' : ''} onClick={() => onChange('communities')} aria-label="Communities">
            <PeopleIcon s={25} filled={tab === 'communities'} /><em>Communities</em>
        </button>
        <button className={tab === 'chats' ? 'on' : ''} onClick={() => onChange('chats')} aria-label="Chats">
            <ChatIcon s={24} filled={tab === 'chats'} /><em>Chats</em>
        </button>
        <button className={tab === 'you' ? 'on' : ''} onClick={() => onChange('you')} aria-label="You">
            <img className="wa2-navme" src={WA_ME_AVATAR} alt="" /><em>You</em>
        </button>
    </nav>
);

/* ------------------------------------------------------------------ */
/* Chat room                                                          */
/* ------------------------------------------------------------------ */
const fmtRecTime = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

const WaChatRoom: React.FC<{ contact: WaContact; msgs: WaMsg[]; onAppend: (m: WaMsg) => void; onBack: () => void }> = ({ contact: c, msgs, onAppend, onBack }) => {
    const [draft, setDraft] = useState('');
    const [typing, setTyping] = useState(false);
    const [typingWho, setTypingWho] = useState<string | null>(null);
    const [replyTo, setReplyTo] = useState<{ who: string; text: string } | null>(null);
    const [sending, setSending] = useState(false);
    const [recording, setRecording] = useState(false);
    const [recSec, setRecSec] = useState(0);
    const [transcribing, setTranscribing] = useState(false);
    const toast = useToast();
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const fbRef = useRef(0);
    const alive = useRef(true);
    const msgsRef = useRef(msgs);
    msgsRef.current = msgs;
    const busyRef = useRef(false);
    const recRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const cancelRecRef = useRef(false);
    const recTimerRef = useRef<number | null>(null);
    const recSecRef = useRef(0);

    useEffect(() => () => { alive.current = false; }, []);
    useEffect(() => {
        const el = scrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [msgs.length, typing, transcribing]);

    const stopTracks = () => {
        if (recTimerRef.current) { clearInterval(recTimerRef.current); recTimerRef.current = null; }
        streamRef.current?.getTracks().forEach(t => t.stop());
        streamRef.current = null;
    };

    // leaving the chat cancels an unfinished recording
    useEffect(() => () => {
        cancelRecRef.current = true;
        if (recTimerRef.current) clearInterval(recTimerRef.current);
        try { if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop(); } catch { /* ignore */ }
        streamRef.current?.getTracks().forEach(t => t.stop());
    }, []);

    /* ---------- text message → AI reply ---------- */
    const sendText = async (rawText: string, voice = false) => {
        const text = rawText.trim();
        if (!text || busyRef.current) return;
        busyRef.current = true;
        const currentReply = replyTo;
        if (currentReply) setReplyTo(null);
        const mine: WaMsg = {
            id: newWaMsg(),
            me: true,
            text,
            time: waClock(),
            tick: '✓✓',
            lt: nowListTime(),
            voice: voice || undefined,
            replyTo: currentReply || undefined,
        };
        const history = [...msgsRef.current, mine];
        onAppend(mine);
        setSending(true);
        setTyping(true);
        setTypingWho(null);
        try {
            const replies = await getWaReplies(c, history, { replyTo: currentReply || undefined });
            for (let i = 0; i < replies.length; i++) {
                const item = replies[i];
                if (item.system) {
                    if (alive.current) setTyping(false);
                    await new Promise(r => setTimeout(r, 380));
                    onAppend({
                        id: newWaMsg(),
                        text: item.text,
                        time: waClock(),
                        lt: nowListTime(),
                        system: true,
                        eventKind: item.eventKind,
                        eventWho: item.eventWho,
                    });
                    continue;
                }
                if (i === 0) {
                    if (alive.current && item.who) setTypingWho(item.who);
                    await new Promise(r => setTimeout(r, 260));
                } else {
                    if (alive.current) {
                        setTyping(true);
                        setTypingWho(item.who || null);
                    }
                    await new Promise(r => setTimeout(r, 850 + Math.floor(Math.random() * 450)));
                }
                onAppend({ id: newWaMsg(), text: item.text, who: item.who, time: waClock(), lt: nowListTime() });
            }
        } catch {
            // لا نعرض ردوداً جاهزة محفوظة؛ نحاول رداً حقيقياً مباشراً، وإن فشل الاتصال نُظهر رسالة واضحة.
            try {
                const reply = await askChatAI({
                    name: c.name,
                    about: c.system.split('\n').slice(0, 3).join(' '),
                    platform: 'WhatsApp',
                    history: history.map(m => ({ me: m.me, text: m.text, system: m.system })),
                    temperature: c.temperature,
                });
                if (alive.current) setTypingWho(null);
                await new Promise(r => setTimeout(r, 260));
                onAppend({ id: newWaMsg(), text: reply, time: waClock(), lt: nowListTime() });
            } catch {
                onAppend({ id: newWaMsg(), text: '⚠️ تعذّر الاتصال بالذكاء الاصطناعي الآن، أعد إرسال رسالتك بعد لحظة.', time: waClock(), lt: nowListTime() });
            }
        } finally {
            busyRef.current = false;
            if (alive.current) { setTyping(false); setTypingWho(null); setSending(false); }
        }
    };

    const send = () => {
        const text = draft.trim();
        if (!text || busyRef.current) return;
        setDraft('');
        void sendText(text);
    };

    /* ---------- voice message: record → transcribe → auto-send ---------- */
    const stopRec = () => {
        if (recTimerRef.current) { clearInterval(recTimerRef.current); recTimerRef.current = null; }
        try { if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop(); } catch { /* ignore */ }
    };
    const cancelRec = () => {
        cancelRecRef.current = true;
        stopTracks();
        try { if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop(); } catch { /* ignore */ }
        setRecording(false);
        toast.show('تم إلغاء التسجيل');
    };
    const startRec = async () => {
        if (busyRef.current || recording || transcribing) return;
        if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
            toast.show('المتصفح لا يدعم تسجيل الصوت 🎙️');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
            streamRef.current = stream;
            const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => {
                try { return MediaRecorder.isTypeSupported(m); } catch { return false; }
            }) || '';
            const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
            recRef.current = mr;
            chunksRef.current = [];
            cancelRecRef.current = false;
            mr.ondataavailable = e => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
            mr.onstop = async () => {
                const wasCancelled = cancelRecRef.current;
                const type = mr.mimeType || mime || 'audio/webm';
                stopTracks();
                setRecording(false);
                if (wasCancelled) return;
                const blob = new Blob(chunksRef.current, { type });
                chunksRef.current = [];
                if (blob.size < 800) { toast.show('ما سمعت صوت، جرب مرة ثانية 🎙️'); return; }
                const ext = /mp4|m4a|aac/i.test(type) ? 'mp4' : /ogg/i.test(type) ? 'ogg' : 'webm';
                setTranscribing(true);
                let clean = '';
                let failed = false;
                try {
                    clean = (await transcribeWa(blob, `voice.${ext}`)).trim();
                } catch {
                    failed = true;
                } finally {
                    if (alive.current) setTranscribing(false);
                }
                if (clean) {
                    await sendText(clean, true);
                } else if (alive.current) {
                    toast.show(failed ? 'تعذر تحويل الصوت إلى نص، جرب مرة ثانية' : 'ما سمعت كلام واضح، جرب مرة ثانية 🎙️');
                    inputRef.current?.focus();
                }
            };
            mr.start();
            recSecRef.current = 0;
            setRecSec(0);
            setRecording(true);
            recTimerRef.current = window.setInterval(() => {
                recSecRef.current += 1;
                setRecSec(recSecRef.current);
                if (recSecRef.current >= 120) stopRec();
            }, 1000);
        } catch {
            stopTracks();
            setRecording(false);
            toast.show('ما قدرت أفتح الميكروفون. اسمح للمتصفح باستخدام المايك 🎙️');
        }
    };

        const leftCount = c.kind === 'group' ? getLeftModNames(msgs).length : 0;
        const activeCount = Math.max(1, WA_MODS.length - leftCount);
        const typingLabel = typing
        ? (c.kind === 'group' && typingWho
            ? `${typingWho} ${getWaMod(typingWho)?.gender === 'f' ? 'تكتب…' : 'يكتب…'}`
            : 'typing…')
        : (c.kind === 'group' ? `${activeCount} مشرفين · متصلين الآن` : c.status);

    return (
        <div className="aspv-page ap1 light ap2 ap2-wa2 wa2-chat">
            <header className="wa2-chd">
                <button aria-label="Back" onClick={onBack}><BackIcon s={24} /></button>
                {c.id === 'meta-ai'
                    ? <span className="wa2-chd-av wa2-chd-ai"><MetaAiIcon s={24} /></span>
                    : <img className="wa2-chd-av" src={c.avatar} alt="" />}
                <div className="wa2-chd-main"><b>{c.name}</b><small dir="auto">{typingLabel}</small></div>
                <button aria-label="Video call" onClick={() => toast.show('مكالمة الفيديو غير متاحة حالياً')}><VideoIcon s={22} /></button>
                <button aria-label="Voice call" onClick={() => toast.show('المكالمات الصوتية غير متاحة حالياً')}><PhoneIcon s={20} /></button>
                <button aria-label="More" onClick={() => toast.show(c.kind === 'group' ? 'اضغط على أي رسالة للرد على صاحبها مباشرة' : 'خيارات المحادثة')}><MoreIcon s={22} /></button>
            </header>
            <div
                className="wa2-wall"
                style={{
                    backgroundImage: `linear-gradient(180deg, rgba(3,42,37,.52), rgba(3,42,37,.52)), url(abu-saad/wa/chat-bg.png)`,
                }}
            >
                <div className="wa2-msgs" ref={scrollRef}>
                    <div className="wa2-e2e"><LockIcon s={11} /><span>Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.</span></div>
                    <div className="wa2-day">TODAY</div>
                    {msgs.map(m => {
                        if (m.system) {
                            return <div key={m.id} className={`wa2-sys${m.eventKind === 'leave' ? ' leave' : ''}`} dir="auto">{m.text}</div>;
                        }
                        const mod = !m.me && c.kind === 'group' ? getWaMod(m.who) : undefined;
                        const bubble = (
                            <div
                                className={`wa2-b${m.me ? ' me' : ''}${c.kind === 'group' && !m.me ? ' wa2-b-grp' : ''}`}
                                onClick={() => {
                                    if (c.kind === 'group' && !m.me && m.who) {
                                        setReplyTo({ who: m.who, text: m.text });
                                        inputRef.current?.focus();
                                    }
                                }}
                            >
                                {!m.me && c.kind === 'group' && m.who ? (
                                    <b className="wa2-who" style={mod ? { color: mod.color } : undefined}>{m.who}</b>
                                ) : null}
                                {m.replyTo ? (
                                    <div className="wa2-quote">
                                        <b>{m.replyTo.who}</b>
                                        <span>{m.replyTo.text}</span>
                                    </div>
                                ) : null}
                                <span className="wa2-txt">{m.text}</span>
                                <em>
                                    {m.voice ? <i className="wa2-voicetag" aria-label="voice message"><MicIcon s={12} /></i> : null}
                                    {m.time}{m.me ? <i className="wa2-ticks">✓✓</i> : null}
                                </em>
                            </div>
                        );
                        if (!m.me && c.kind === 'group') {
                            return (
                                <div key={m.id} className="wa2-grow">
                                    <img className="wa2-gav" src={mod?.avatar || c.avatar} alt={m.who || ''} />
                                    {bubble}
                                </div>
                            );
                        }
                        return <React.Fragment key={m.id}>{bubble}</React.Fragment>;
                    })}
                    {typing && <div className="wa2-b wa2-typing" aria-label="typing"><i /><i /><i /></div>}
                </div>
            </div>
            {replyTo && !recording && !transcribing ? (
                <div className="wa2-replybar">
                    <div className="wa2-replybar-in">
                        <b>الرد على {replyTo.who}</b>
                        <span>{replyTo.text}</span>
                    </div>
                    <button aria-label="Cancel reply" onClick={() => setReplyTo(null)}><XIcon s={17} /></button>
                </div>
            ) : null}
            <div className="wa2-inputwrap">
                {recording ? (
                    <>
                        <div className="wa2-recbar">
                            <button className="wa2-reccancel" aria-label="Cancel recording" onClick={cancelRec}><XIcon s={20} /></button>
                            <span className="wa2-recdot" />
                            <b className="wa2-rectime">{fmtRecTime(recSec)}</b>
                            <span className="wa2-rechint">Recording… tap send to finish</span>
                        </div>
                        <button className="wa2-sendbtn" aria-label="Stop and send voice message" onClick={stopRec}><SendIcon s={20} /></button>
                    </>
                ) : transcribing ? (
                    <div className="wa2-recbar wa2-sttbusy" aria-label="Converting voice to text">
                        <span className="wa2-spin" />
                        <span className="wa2-rechint">Converting voice to text…</span>
                    </div>
                ) : (
                    <>
                        <div className="wa2-input">
                            <button aria-label="Emoji" onClick={() => setDraft(d => d + ' 😄')}><SmileIcon s={23} /></button>
                            <input
                                ref={inputRef}
                                value={draft}
                                onChange={e => setDraft(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); send(); } }}
                                placeholder="Message"
                                aria-label="Message"
                                dir="auto"
                                disabled={sending}
                            />
                            <button aria-label="Attach" onClick={() => toast.show('إرفاق صورة أو ملف')}><ClipIcon s={21} /></button>
                            <button aria-label="Camera" onClick={() => toast.show('فتح الكاميرا 📸')}><CameraIcon s={21} /></button>
                        </div>
                        <button
                            className={`wa2-sendbtn${draft.trim() ? ' on' : ''}`}
                            aria-label={draft.trim() ? 'Send' : 'Record voice message'}
                            onClick={() => { if (draft.trim()) send(); else startRec(); }}
                        >
                            {draft.trim() ? <SendIcon s={20} /> : <MicIcon s={21} />}
                        </button>
                    </>
                )}
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* Story viewer                                                       */
/* ------------------------------------------------------------------ */
const StoryViewer: React.FC<{ items: StoryItem[]; idx: number; setIdx: (i: number) => void; onClose: () => void }> = ({ items, idx, setIdx, onClose }) => {
    const s = items[Math.min(idx, items.length - 1)];
    const toast = useToast();
    const [reply, setReply] = useState('');
    const goNext = () => { if (idx + 1 >= items.length) onClose(); else setIdx(idx + 1); };
    const goPrev = () => { if (idx > 0) setIdx(idx - 1); };
    useEffect(() => {
        const timer = setTimeout(() => { if (idx + 1 >= items.length) onClose(); else setIdx(idx + 1); }, 6000);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idx, items.length]);
    return (
        <div className="wa2-storyview">
            <img className="sv-bg" src={s.img} alt="" />
            <div className="wa2-sv-shade" />
            <div className="wa2-sv-top">
                <div className="wa2-sv-bars">
                    {items.map((_, i) => <i key={i} className={i < idx ? 'done' : i === idx ? 'on' : ''} />)}
                </div>
                <div className="wa2-sv-head">
                    <img src={s.avatar} alt="" />
                    <div><b>{s.who}</b><small>{s.time}</small></div>
                    <button aria-label="Close" onClick={onClose}><XIcon s={22} /></button>
                </div>
            </div>
            <button className="wa2-sv-nav left" aria-label="Previous" onClick={goPrev} />
            <button className="wa2-sv-nav right" aria-label="Next" onClick={goNext} />
            <div className="wa2-sv-foot">
                <p className="wa2-sv-cap">{s.cap}</p>
                <div className="wa2-sv-reply">
                    <input
                        value={reply}
                        onChange={e => setReply(e.target.value)}
                        placeholder={`Reply to ${s.who}…`}
                        aria-label="Reply"
                        dir="auto"
                        onKeyDown={e => {
                            if (e.key === 'Enter') {
                                const t = reply.trim(); if (!t) return;
                                setReply('');
                                toast.show(`تم إرسال ردك إلى ${s.who}`);
                            }
                        }}
                    />
                    <button aria-label="Like" onClick={() => toast.show('أرسلت ❤️')}><HeartIcon s={21} /></button>
                </div>
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* ------------------------------------------------------------------ */
/* Main WhatsApp app                                                  */
/* ------------------------------------------------------------------ */
export const WhatsAppApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [tab, setTab] = useState<Tab>('chats');
    const [openId, setOpenId] = useState<string | null>(() => consumePendingWaChat());
    const [store, setStore] = useState<Record<string, WaMsg[]>>(() => {
        const o: Record<string, WaMsg[]> = {};
        [...WA_CONTACTS, WA_META_AI].forEach(c => { o[c.id] = loadWaMsgs(c); });
        return o;
    });
    const [read, setRead] = useState<Record<string, boolean>>({});
    const [storyIdx, setStoryIdx] = useState<number | null>(null);
    const [myStatus, setMyStatus] = useState<string | null>(null);
    const [composerOpen, setComposerOpen] = useState(false);
    const [statusDraft, setStatusDraft] = useState('');

    useEffect(() => {
        const w = window as unknown as { __iabsWaActiveChatId?: string | null };
        w.__iabsWaActiveChatId = openId;
        return () => { w.__iabsWaActiveChatId = null; };
    }, [openId]);

    useEffect(() => {
        const onPush = (ev: Event) => {
            const detail = (ev as CustomEvent<{ chatId: string; msg: WaMsg }>).detail;
            if (!detail?.chatId || !detail?.msg) return;
            setStore(s => ({ ...s, [detail.chatId]: [...(s[detail.chatId] || []), detail.msg] }));
            setRead(r => ({ ...r, [detail.chatId]: false }));
        };
        const onOpen = (ev: Event) => {
            const chatId = (ev as CustomEvent<string>).detail || consumePendingWaChat();
            if (!chatId) return;
            setTab('chats');
            setRead(r => ({ ...r, [chatId]: true }));
            setOpenId(chatId);
        };
        window.addEventListener('iabs-wa-push', onPush);
        window.addEventListener('iabs-wa-open-chat', onOpen);
        return () => {
            window.removeEventListener('iabs-wa-push', onPush);
            window.removeEventListener('iabs-wa-open-chat', onOpen);
        };
    }, []);

    useEffect(() => {
        [...WA_CONTACTS, WA_META_AI].forEach(c => {
            const arr = store[c.id];
            if (arr && arr.length) saveWaMsgs(c.id, arr);
        });
    }, [store]);

    const stories = useMemo<StoryItem[]>(() => {
        const base = [...WA_STORIES];
        if (myStatus) {
            base.unshift({ id: 's-me', who: 'My status', avatar: WA_ME_AVATAR, img: ph('riyadh-night'), cap: myStatus, time: 'الآن' });
        }
        return base;
    }, [myStatus]);

    const openChat = (id: string) => {
        setRead(r => ({ ...r, [id]: true }));
        setOpenId(id);
    };

    const appendMsg = (chatId: string, msg: WaMsg) => setStore(s => {
        const next = [...(s[chatId] || []), msg];
        saveWaMsgs(chatId, next); // save right away so nothing is lost on reload/remount
        return { ...s, [chatId]: next };
    });

    const lastInfo = (c: WaContact): { text: string; time: string } => {
        const arr = store[c.id] || [];
        const last = arr[arr.length - 1];
        if (!last) return { text: '', time: c.listTime };
        const prefix = last.me ? 'You: ' : (c.kind === 'group' && last.who ? `${last.who}: ` : '');
        return { text: prefix + last.text, time: last.lt || c.listTime };
    };

    const shareStatus = () => {
        const t = statusDraft.trim();
        if (!t) return;
        setMyStatus(t);
        setStatusDraft('');
        setComposerOpen(false);
        setStoryIdx(0);
    };

    /* ---------- chat room ---------- */
    if (openId) {
        const c = findWaContact(openId)!;
        return (
            <WaChatRoom
                key={c.id}
                contact={c}
                msgs={store[c.id] || []}
                onAppend={m => appendMsg(c.id, m)}
                onBack={() => setOpenId(null)}
            />
        );
    }

    /* ---------- main screen ---------- */
    return (
        <div className="aspv-page ap1 light ap2 ap2-wa2">
            <div className="wa2-screen">
                {/* ============ CHATS ============ */}
                {tab === 'chats' && (<>
                    <div className="wa2-top">
                        <button className="wa2-round" aria-label="Menu" onClick={() => toast.show('المؤرشفة · المفضلة · الإعدادات')}><MoreIcon s={22} /></button>
                        <div className="wa2-top-r">
                            <button className="wa2-round" aria-label="Camera" onClick={() => toast.show('فتح الكاميرا 📸')}><CameraIcon s={22} /></button>
                            <button className="wa2-greenplus" aria-label="New chat" onClick={() => toast.show('اختر جهة اتصال لبدء محادثة جديدة')}><PlusIcon s={24} /></button>
                        </div>
                    </div>
                    <div className="wa2-scroll">
                        <h1 className="wa2-h1">Chats</h1>
                        <button className="wa2-search" onClick={() => openChat(WA_META_AI.id)}>
                            <SearchIcon s={21} /><span>Ask Meta AI or Search</span>
                        </button>
                        <div className="wa2-list">
                            {WA_CONTACTS.map(c => {
                                const last = lastInfo(c);
                                const unread = read[c.id] ? 0 : (c.unread || 0);
                                return (
                                    <button key={c.id} className="wa2-row" onClick={() => openChat(c.id)} aria-label={`Chat with ${c.name}`}>
                                        <span className="wa2-avwrap"><img src={c.avatar} alt="" /></span>
                                        <span className="wa2-rowmain">
                                            <span className="wa2-rowtop"><b>{c.name}</b><em>{last.time}</em></span>
                                            <span className="wa2-rowbot">
                                                <span dir="auto">{last.text}</span>
                                                {unread ? <b className="wa2-unread">{unread}</b> : null}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                    <button className="wa2-metaai" onClick={() => openChat(WA_META_AI.id)}>
                        <MetaAiIcon s={22} /><b>Ask Meta AI</b>
                    </button>
                </>)}

                {/* ============ CALLS ============ */}
                {tab === 'calls' && (<>
                    <div className="wa2-top">
                        <button className="wa2-round" aria-label="Menu" onClick={() => toast.show('سجل المكالمات')}><MoreIcon s={22} /></button>
                        <div className="wa2-top-r">
                            <button className="wa2-greenplus" aria-label="New call" onClick={() => toast.show('اختر جهة اتصال للاتصال')}><PlusIcon s={24} /></button>
                        </div>
                    </div>
                    <div className="wa2-scroll">
                        <h1 className="wa2-h1">Calls</h1>
                        <div className="wa2-callacts">
                            {([
                                ['Call', <PhoneIcon key="p" s={24} />],
                                ['Schedule', <CalendarIcon key="c" s={24} />],
                                ['Keypad', <KeypadIcon key="k" s={24} />],
                                ['Favourites', <HeartIcon key="h" s={24} />],
                            ] as [string, React.ReactNode][]).map(([label, icon]) => (
                                <button key={label} onClick={() => toast.show(label === 'Call' ? 'اختر جهة اتصال للاتصال' : label === 'Schedule' ? 'جدولة مكالمة جديدة' : label === 'Keypad' ? 'لوحة الأرقام' : 'المفضلة')}>
                                    <span>{icon}</span><em>{label}</em>
                                </button>
                            ))}
                        </div>
                        <h2 className="wa2-h2">Recent</h2>
                        <div className="wa2-calllist">
                            {WA_CALLS.map(cl => {
                                const c = WA_CONTACTS.find(x => x.name === cl.who)!;
                                return (
                                    <div key={cl.who} className="wa2-callrow">
                                        <span className="wa2-avwrap"><img src={c.avatar} alt="" /></span>
                                        <div className="wa2-callmain">
                                            <b>{cl.who}</b>
                                            <small className={cl.missed ? 'missed' : ''}><CallArrow s={13} missed={cl.missed} />{cl.kind}</small>
                                        </div>
                                        <em className="wa2-calldate">{cl.date}</em>
                                        <button className="wa2-callinfo" aria-label="Call info" onClick={() => toast.show(`مكالمة ${cl.kind} · ${cl.date}`)}><InfoIcon s={21} /></button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>)}

                {/* ============ COMMUNITIES ============ */}
                {tab === 'communities' && (<>
                    <div className="wa2-top">
                        <span />
                        <div className="wa2-top-r">
                            <button className="wa2-greenplus" aria-label="New community" onClick={() => toast.show('إنشاء مجتمع جديد')}><PlusIcon s={24} /></button>
                        </div>
                    </div>
                    <div className="wa2-scroll">
                        <h1 className="wa2-h1">Communities</h1>
                        <div className="wa2-comart">
                            <svg viewBox="0 0 200 190" width="170" height="162" aria-hidden="true">
                                <rect x="34" y="30" width="140" height="140" rx="26" fill="#d9f7d2" stroke="#111b21" strokeWidth="3.2" />
                                {/* group speech bubble */}
                                <path d="M58 52h58a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12H92l-10 12v-12h-8a12 12 0 0 1-12-12V64a12 12 0 0 1 12-12z" fill="#fff" stroke="#111b21" strokeWidth="3" transform="translate(-8 -4)" />
                                <g transform="translate(-8 -4)">
                                    <circle cx="76" cy="65" r="5.4" fill="#22c55e" stroke="#111b21" strokeWidth="2.6" />
                                    <circle cx="98" cy="65" r="5.4" fill="#22c55e" stroke="#111b21" strokeWidth="2.6" />
                                    <circle cx="87" cy="62" r="6.4" fill="#22c55e" stroke="#111b21" strokeWidth="2.8" />
                                    <path d="M66 82c1.6-6.2 5.8-9.2 11-9.2h20c5.2 0 9.4 3 11 9.2z" fill="#22c55e" stroke="#111b21" strokeWidth="2.8" strokeLinejoin="round" />
                                    <path d="M72 82c1-4 3.4-6.4 7-6.4h16c3.6 0 6 2.4 7 6.4z" fill="#22c55e" stroke="#111b21" strokeWidth="2.6" strokeLinejoin="round" />
                                </g>
                                {/* concentric rings bottom-left */}
                                <g transform="translate(38 168)" fill="none" stroke="#22c55e" strokeWidth="6">
                                    <circle r="46" /><circle r="33" stroke="#16a34a" /><circle r="20" stroke="#0b3b22" />
                                </g>
                                <circle cx="21" cy="150" r="8" fill="#22c55e" stroke="#111b21" strokeWidth="2.6" />
                                {/* pencil + hand from top-right */}
                                <g transform="rotate(-34 135 70)">
                                    <rect x="112" y="34" width="17" height="92" rx="4" fill="#f3e6d2" stroke="#111b21" strokeWidth="3" />
                                    <polygon points="112,126 129,126 120.5,142" fill="#f3e6d2" stroke="#111b21" strokeWidth="3" strokeLinejoin="round" />
                                    <polygon points="116,133 125,133 120.5,142" fill="#111b21" />
                                    <line x1="112" y1="76" x2="129" y2="76" stroke="#111b21" strokeWidth="2.6" />
                                    <path d="M104 64c8-8 18-9 29-6l10 3c5 1.6 6.4 6 3.4 10.4-3 4.4-8 6.4-13.4 5.6l-10-1.6-12 9c-5 3.6-11 2.6-13.6-2.2-2.6-4.8-.4-11.6 6.6-18.2z" fill="#f8efe1" stroke="#111b21" strokeWidth="3" strokeLinejoin="round" />
                                    <path d="M126 58c5 1.6 6.4 6 3.4 10.4-3 4.4-8 6.4-13.4 5.6" fill="none" stroke="#111b21" strokeWidth="2.6" />
                                </g>
                            </svg>
                        </div>
                        <p className="wa2-comtitle">Stay connected with a community</p>
                        <p className="wa2-comtext">Communities bring members together in topic-based groups. Any community you’re added to will appear here.</p>
                        <button className="wa2-comlink" onClick={() => toast.show('مجتمعات تجريبية')}>See example communities <span>›</span></button>
                        <button className="wa2-comnew" onClick={() => toast.show('إنشاء مجتمع جديد')}><PlusIcon s={20} /> New community</button>
                    </div>
                </>)}

                {/* ============ UPDATES ============ */}
                {tab === 'updates' && (<>
                    <div className="wa2-top">
                        <button className="wa2-round" aria-label="Menu" onClick={() => toast.show('إعدادات التحديثات')}><MoreIcon s={22} /></button>
                        <span />
                    </div>
                    <div className="wa2-scroll">
                        <h1 className="wa2-h1">Updates</h1>
                        <h2 className="wa2-h2 wa2-h2-status">Status</h2>
                        <div className="wa2-statusrow">
                            <div className="wa2-myav">
                                <img src={WA_ME_AVATAR} alt="" />
                                <i><PlusIcon s={13} /></i>
                            </div>
                            <div className="wa2-statusmain">
                                <b>Add status</b>
                                <small>Share a thought</small>
                            </div>
                            <div className="wa2-statusbtns">
                                <button aria-label="Camera status" onClick={() => toast.show('أضف حالة مصورة 📸')}><CameraIcon s={21} /></button>
                                <button aria-label="Text status" onClick={() => setComposerOpen(true)}><PencilIcon s={20} /></button>
                            </div>
                        </div>
                        {/* Stories */}
                        <div className="wa2-stories" aria-label="Status stories">
                            {stories.map((s, i) => (
                                <button key={s.id} className={`wa2-story${s.id === 's-me' ? ' mine' : ''}`} onClick={() => setStoryIdx(i)} aria-label={`Story ${s.who}`}>
                                    <span><img src={s.avatar} alt="" /></span>
                                    <em>{s.id === 's-me' ? 'My status' : s.who}</em>
                                </button>
                            ))}
                            <button className="wa2-story wa2-story-add" onClick={() => setComposerOpen(true)} aria-label="Add status">
                                <span><PlusIcon s={22} /></span><em>Add status</em>
                            </button>
                        </div>
                        <h2 className="wa2-h2">Channels</h2>
                        {/* Channels: visual only — exactly like the real WhatsApp Updates screen */}
                        <div className="wa2-chlist" aria-label="Channels">
                            {WA_CHANNELS.map(ch => (
                                <div key={ch.name} className="wa2-ch">
                                    <span className="wa2-chav">
                                        {ch.avatar ? <img src={ch.avatar} alt="" /> : ch.avatarCss === 'crown' ? (
                                            <span className="wa2-chgen crown">♛</span>
                                        ) : (
                                            <span className="wa2-chgen majlis">م</span>
                                        )}
                                    </span>
                                    <div className="wa2-chmain">
                                        <div className="wa2-chtop"><b>{ch.name}</b><em>{ch.time}</em></div>
                                        <div className={`wa2-chprev${ch.rtl ? ' rtl' : ''}${ch.voice ? ' wa2-voice' : ''}`}>
                                            {ch.link ? <LinkIcon s={14} /> : null}
                                            {ch.voice ? <MicIcon s={13} /> : null}
                                            {!ch.link && !ch.voice && ch.name.startsWith('ABS') ? <CameraIcon s={13} /> : null}
                                            <span>{ch.preview}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>)}

                {/* ============ YOU ============ */}
                {tab === 'you' && (<>
                    <div className="wa2-top">
                        <button className="wa2-round" aria-label="Menu" onClick={() => toast.show('الإعدادات')}><MoreIcon s={22} /></button>
                        <span />
                    </div>
                    <div className="wa2-scroll">
                        <h1 className="wa2-h1">You</h1>
                        <div className="wa2-me">
                            <img src={WA_ME_AVATAR} alt="" />
                            <div><b>أبو سعد</b><small>متاح · أهلاً، أنا أستخدم واتساب.</small></div>
                        </div>
                        <div className="wa2-youlist">
                            {([
                                ['shield', 'Account', 'الخصوصية والأمان'],
                                ['bell', 'Notifications', 'الأصوات والتنبيهات'],
                                ['chat', 'Chats', 'المظهر والخلفية والنسخ الاحتياطي'],
                                ['storage', 'Storage', 'الشبكة والتخزين'],
                                ['help', 'Help', 'المساعدة والدعم'],
                            ] as [string, string, string][]).map(([k, t, sub]) => (
                                <button key={k} className="wa2-yourow" onClick={() => toast.show(`${t} · ${sub}`)}>
                                    <span className="wa2-youic">
                                        {k === 'shield' && <SVG s={21}><path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z" /><path d="M9 12l2.2 2.2 4-4.2" /></SVG>}
                                        {k === 'bell' && <SVG s={21}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" /><path d="M10.3 21a2 2 0 0 0 3.4 0" /></SVG>}
                                        {k === 'chat' && <ChatIcon s={21} />}
                                        {k === 'storage' && <SVG s={21}><path d="M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z" /><path d="M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></SVG>}
                                        {k === 'help' && <SVG s={21}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.4A2.6 2.6 0 0 1 14.6 10c0 1.8-2.6 2.1-2.6 3.6M12 17h.01" /></SVG>}
                                    </span>
                                    <span className="wa2-youtxt"><b>{t}</b><small>{sub}</small></span>
                                    <span className="wa2-youchev">›</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </>)}

                <BottomNav tab={tab} onChange={setTab} />
            </div>

            {/* Status composer */}
            {composerOpen && (
                <div className="wa2-sheet" onClick={() => setComposerOpen(false)}>
                    <div className="wa2-sheetbox" onClick={e => e.stopPropagation()}>
                        <b>Add status</b>
                        <textarea
                            value={statusDraft}
                            onChange={e => setStatusDraft(e.target.value)}
                            placeholder="Share a thought…"
                            aria-label="Status text"
                            dir="rtl"
                            autoFocus
                        />
                        <div className="wa2-sheetbtns">
                            <button className="ghost" onClick={() => { setComposerOpen(false); setStatusDraft(''); }}>Cancel</button>
                            <button className="go" disabled={!statusDraft.trim()} onClick={shareStatus}>Share</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Story viewer */}
            {storyIdx !== null && stories.length > 0 && (
                <StoryViewer items={stories} idx={storyIdx} setIdx={setStoryIdx} onClose={() => setStoryIdx(null)} />
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};
