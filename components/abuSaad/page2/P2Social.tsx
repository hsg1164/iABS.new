import React, { useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast, useNow, rTime, ph } from '../page1/P1Kit';
import { IG_ME, IG_POSTS as IG_REAL, fmtK, fmtN, timeAgo } from './p2-real';
import { askChatAI, loadAiChat, saveAiChat } from './p2-chat-ai';
import './page2-social.css';
import './page2-ig.css';

type P = ScreenProps;
const Ico = P1Icon;

/* small reusable composer */
const Composer: React.FC<{ value: string; onChange: (v: string) => void; onSend: () => void; ph?: string; className?: string; onAttach?: () => void }> = ({ value, onChange, onSend, ph: placeholder = 'اكتب رسالة', className, onAttach }) => (
    <div className={`ap2-composer ${className || ''}`}>
        <button type="button" className="ap2-comp-plus" aria-label="إرفاق" onClick={onAttach}><Ico n="plus" s={20} /></button>
        <input value={value} onChange={e => onChange(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') onSend(); }} placeholder={placeholder} aria-label={placeholder} />
        <button type="button" className="ap2-comp-send" onClick={onSend} aria-label="إرسال" disabled={!value.trim()}><Ico n="send" s={17} /></button>
    </div>
);

/* =====================================================================
   1) WhatsApp — new Meta-style app (see P2WhatsApp.tsx)
   ===================================================================== */

type WBubble = { me?: boolean; text: string; time: string; otp?: boolean; img?: string; tick?: string };
export { WhatsAppApp } from './P2WhatsApp';
/* =====================================================================
   2) Telegram
   ===================================================================== */
type TItem = { id: string; name: string; av: string; from: string; to: string; last: string; time: string; unread?: number; channel?: boolean; muted?: boolean; verified?: boolean; subs?: string; msgs: WBubble[] };
const TG_ITEMS: TItem[] = [
    {
        id: 'iabs', name: 'iABS 👑', av: 'i', from: '#f59e0b', to: '#7c2d12', channel: true, verified: true, subs: '124K', time: '٤:١٥ م', unread: 12, last: '🔴 بث الليلة: GTA V RP — محيا القحطاني العسكري 🚔',
        msgs: [
            { text: '🔴 بث الليلة على Kick: FiveM — MT RP', time: '٤:١٥ م' },
            { text: 'محيا القحطاني (عسكري) 🚔 وكمنجه القحطاني (عسكري سابق) في القصة الجديدة.', time: '٤:١٦ م' },
            { img: 'riyadh-night', text: 'أجواء الرياض قبل البث 🌃', time: '٤:١٧ م' },
        ],
    },
    {
        id: 'bro', name: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', time: '٣:٥٠ م', last: 'دخلت الساعة ٩؟', msgs: [{ text: 'دخلت الساعة ٩؟', time: '٣:٥٠ م' }, { me: true, text: 'أكيد، جهز المايك', time: '٣:٥١ م', tick: '✓✓' }],
    },
    {
        id: 'saved', name: 'المحفوظات', av: '★', from: '#0ea5e9', to: '#1d4ed8', time: '٢:٠٥ م', last: 'أفكار محتوى: سابثون ٢٤ ساعة، تحديات RP، فلوق الرياض', msgs: [{ me: true, text: 'أفكار محتوى: سابثون ٢٤ ساعة، تحديات RP، فلوق الرياض', time: '٢:٠٥ م', tick: '✓✓' }],
    },
    {
        id: 'riyadh', name: 'أخبار الرياض', av: 'ر', from: '#10b981', to: '#065f46', channel: true, verified: true, subs: '89K', time: '١:٣٠ م', unread: 4, muted: true, last: 'موسم الرياض يعلن عن حفلات نهاية الأسبوع في بوليفارد',
        msgs: [{ img: 'boulevard', text: 'موسم الرياض يعلن عن حفلات نهاية الأسبوع في بوليفارد سيتي', time: '١:٣٠ م' }],
    },
    {
        id: 'gta', name: 'GTA RP السعودية', av: 'G', from: '#22c55e', to: '#14532d', time: '١٢:٢٠ م', unread: 31, muted: true, last: 'فارتولو: مين معنا في السيرفر الليلة؟',
        msgs: [{ text: 'فارتولو: مين معنا في السيرفر الليلة؟', time: '١٢:٢٠ م' }, { text: 'حميد: أنا جاهز بعد العشاء', time: '١٢:٢٢ م' }],
    },
    {
        id: 'kick', name: 'Kick', av: 'K', from: '#53fc18', to: '#166d04', channel: true, verified: true, subs: '2.1M', time: 'أمس', last: 'تحديث جديد: دعم بث الجوال بدقة 4K',
        msgs: [{ text: 'تحديث جديد: دعم بث الجوال بدقة 4K', time: 'أمس' }],
    },
    {
        id: 'inormal', name: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309', time: 'أمس', last: 'أبشر، خلصنا تجهيزات البث', msgs: [{ text: 'أبشر، خلصنا تجهيزات البث', time: 'أمس' }],
    },
];

const TG_PERSONAS: Record<string, string> = {
    bro: 'iMSA3Dq صديق مقرّب من أبو سعد وشريكه في البث والمقاطع، ودود وخفيف الدم ويتكلم بثقة.',
    inormal: 'inormal مود ومشرف سابق، واقعي وعملي، يرد باختصار وطقطقة خفيفة بدون مجاملة زايدة.',
    gta: 'شباب قروب GTA RP السعودية، متحمسين لأحداث السيرفر ويتكلمون بلهجة شبابية سريعة.',
};

const TgChat: React.FC<{ chat: TItem; onBack: () => void }> = ({ chat, onBack }) => {
    const chatKey = `tg-${chat.id}`;
    const [msgs, setMsgs] = useState<WBubble[]>(() => loadAiChat(chatKey, chat.msgs));
    const [draft, setDraft] = useState('');
    const [typing, setTyping] = useState(false);
    const busy = useRef(false);
    const send = () => {
        const t = draft.trim();
        if (!t || busy.current) return;
        setDraft('');
        const next: WBubble[] = [...msgs, { me: true, text: t, time: rTime(new Date()), tick: '✓✓' }];
        setMsgs(next);
        saveAiChat(chatKey, next);
        if (chat.channel || chat.id === 'saved') return;
        busy.current = true;
        setTyping(true);
        askChatAI({ name: chat.name, about: TG_PERSONAS[chat.id], platform: 'Telegram', history: next })
            .then(reply => {
                const after: WBubble[] = [...next, { text: reply, time: rTime(new Date()) }];
                setMsgs(after);
                saveAiChat(chatKey, after);
            })
            .catch(() => {
                const after: WBubble[] = [...next, { text: '⚠️ تعذّر الاتصال بالذكاء الاصطناعي الآن، أعد إرسال رسالتك بعد لحظة.', time: rTime(new Date()) }];
                setMsgs(after);
                saveAiChat(chatKey, after);
            })
            .finally(() => { busy.current = false; setTyping(false); });
    };
    return (
        <div className="aspv-page ap1 dark ap2 ap2-tg tg-chat">
            <header className="tg-chd">
                <button onClick={onBack} aria-label="رجوع"><Ico n="chev-r" s={22} /></button>
                <P1Avatar name={chat.av} from={chat.from} to={chat.to} size={34} />
                <div className="tg-chd-main"><b>{chat.name} {chat.verified && <Ico n="verified" s={14} className="ap2-verified" />}</b><small>{typing ? 'يكتب…' : chat.channel ? `${chat.subs} مشترك` : 'آخر ظهور منذ قليل'}</small></div>
                <button aria-label="بحث" onClick={() => onBack()}><Ico n="search" s={19} /></button>
                <button aria-label="قائمة" onClick={() => onBack()}><Ico n="more" s={19} /></button>
            </header>
            <div className="tg-msgs">
                <div className="tg-day">{chat.channel ? 'القناة' : 'اليوم'}</div>
                {msgs.map((m, i) => (
                    <div key={i} className={`tg-b${m.me ? ' me' : ''}${chat.channel ? ' post' : ''}`}>
                        {m.img && <img src={ph(m.img)} alt="" />}
                        <p>{m.text}</p>
                        <em>{m.time}{m.tick && <i>{m.tick}</i>}</em>
                    </div>
                ))}
                {typing && <div className="tg-b is-typing" aria-label="يكتب"><i /><i /><i /></div>}
                {chat.channel && <div className="tg-chanbar"><span>👁 {chat.subs} مشترك</span><span>انضم</span></div>}
            </div>
            {!chat.channel && <Composer value={draft} onChange={setDraft} onSend={send} placeholder="رسالة" className="tg-comp" />}
        </div>
    );
};

export const TelegramApp: React.FC<P> = () => {
    const [folder, setFolder] = useState('all');
    const [openId, setOpenId] = useState<string | null>(null);
    const [q, setQ] = useState('');
    const toast = useToast();
    const open = TG_ITEMS.find(i => i.id === openId);
    if (open) return <TgChat chat={open} onBack={() => setOpenId(null)} />;
    const folders = [{ k: 'all', l: 'الكل' }, { k: 'unread', l: 'غير مقروءة' }, { k: 'channels', l: 'القنوات' }, { k: 'personal', l: 'شخصية' }];
    const list = TG_ITEMS.filter(i => (folder === 'all' || (folder === 'unread' && i.unread) || (folder === 'channels' && i.channel) || (folder === 'personal' && !i.channel)) && (!q.trim() || i.name.includes(q.trim())));
    return (
        <div className="aspv-page ap1 dark ap2 ap2-tg">
            <div className="ap1-head"><span className="ap1-h1">المحادثات</span><span className="ap1-head-tools">
                <button className="ap1-icbtn" aria-label="قائمة" onClick={() => toast.show('iABS (@iabsq) · Telegram')}><Ico n="menu" s={22} /></button>
                <button className="ap1-icbtn" aria-label="إنشاء" onClick={() => setOpenId(TG_ITEMS[0].id)}><Ico n="compose" s={21} /></button>
            </span></div>
            <div className="ap1-chips">{folders.map(f => <button key={f.k} className={`ap1-chip${folder === f.k ? ' is-on' : ''}`} onClick={() => setFolder(f.k)}>{f.l}</button>)}</div>
            <div className="ap1-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" aria-label="بحث" /></div>
            <div className="ap2-body">
                {list.map(it => (
                    <button key={it.id} className="tg-row" onClick={() => setOpenId(it.id)}>
                        <P1Avatar name={it.av} from={it.from} to={it.to} size={50} />
                        <div className="tg-main">
                            <div className="tg-top"><b>{it.name}{it.verified && <Ico n="verified" s={13} className="ap2-verified" />}{it.muted && <Ico n="bell" s={12} />}</b><em>{it.time}</em></div>
                            <div className="tg-bot"><span>{it.last}</span>{it.unread ? <b className="tg-badge">{it.unread}</b> : <i>✓✓</i>}</div>
                        </div>
                    </button>
                ))}
                {!list.length && <div className="ap2-empty">لا توجد محادثات</div>}
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   3) Messenger
   ===================================================================== */
const MS_CHATS = [
    { id: 'm1', name: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', last: 'أرسلت: يلا بينا', time: '٤:٢٠ م', unread: 1, on: true },
    { id: 'm2', name: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309', last: 'تفاعل البث حلو اليوم', time: '٣:٤٥ م', unread: 0, on: true },
    { id: 'm3', name: 'ireim', av: 'r', from: '#22c55e', to: '#15803d', last: 'وش أخبار الكيبورد؟', time: '٢:٣٠ م', unread: 0, on: false },
    { id: 'm4', name: 'shaddoh', av: 'S', from: '#ef4444', to: '#7f1d1d', last: 'أشوفك بالبث', time: '١:١٠ م', unread: 0, on: false },
    { id: 'm5', name: 'maryamqa', av: 'm', from: '#ec4899', to: '#9d174d', last: 'متى البث الجاي؟', time: 'أمس', unread: 2, on: false },
];
const MS_STORIES = [{ n: 'قصتك', av: 'أ', from: '#f59e0b', to: '#7c2d12', me: true }, { n: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9' }, { n: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309' }, { n: 'ireim', av: 'r', from: '#22c55e', to: '#15803d' }, { n: 'shaddoh', av: 'S', from: '#ef4444', to: '#7f1d1d' }];

const MS_PERSONAS: Record<string, string> = {
    m1: 'iMSA3Dq صديق مقرّب من أبو سعد وشريكه في البث والمقاطع، ودود وخفيف الدم ويتكلم بثقة.',
    m2: 'inormal مود ومشرف سابق، واقعي وعملي، يرد باختصار وطقطقة خفيفة بدون مجاملة زايدة.',
    m3: 'ireim صديق مهتم بالتقنية والكيبوردات، هادئ ويحب يشرح ويقترح أشياء مفيدة.',
    m4: 'shaddoh صديق يحب البث والجايمنق، متحمس ودود ويتكلم بلهجة شبابية.',
    m5: 'maryamqa صديقة متابعة للبث، لطيفة ومهتمة بمواعيد البث والمقاطع وتتفاعل بحرارة.',
};

const MsChat: React.FC<{ chat: typeof MS_CHATS[number]; onBack: () => void }> = ({ chat, onBack }) => {
    const chatKey = `ms-${chat.id}`;
    const seed: WBubble[] = [{ text: 'هلا والله', time: '٤:١٥ م' }, { me: true, text: 'هلا بك', time: '٤:١٦ م' }];
    const [msgs, setMsgs] = useState<WBubble[]>(() => loadAiChat(chatKey, seed));
    const [draft, setDraft] = useState('');
    const [typing, setTyping] = useState(false);
    const busy = useRef(false);
    const send = () => {
        const t = draft.trim();
        if (!t || busy.current) return;
        setDraft('');
        const next: WBubble[] = [...msgs, { me: true, text: t, time: rTime(new Date()) }];
        setMsgs(next);
        saveAiChat(chatKey, next);
        busy.current = true;
        setTyping(true);
        askChatAI({ name: chat.name, about: MS_PERSONAS[chat.id], platform: 'Messenger', history: next })
            .then(reply => {
                const after: WBubble[] = [...next, { text: reply, time: rTime(new Date()) }];
                setMsgs(after);
                saveAiChat(chatKey, after);
            })
            .catch(() => {
                const after: WBubble[] = [...next, { text: '⚠️ تعذّر الاتصال بالذكاء الاصطناعي الآن، أعد إرسال رسالتك بعد لحظة.', time: rTime(new Date()) }];
                setMsgs(after);
                saveAiChat(chatKey, after);
            })
            .finally(() => { busy.current = false; setTyping(false); });
    };
    return (
        <div className="aspv-page ap1 light ap2 ap2-ms ms-chat">
            <header className="ms-chd">
                <button onClick={onBack} aria-label="رجوع"><Ico n="chev-r" s={22} /></button>
                <P1Avatar name={chat.av} from={chat.from} to={chat.to} size={34} />
                <div><b>{chat.name}</b><small>{typing ? 'يكتب…' : chat.on ? 'نشط الآن' : 'آخر نشاط أمس'}</small></div>
                <button aria-label="مكالمة" onClick={() => onBack()}><Ico n="phone" s={19} /></button><button aria-label="فيديو" onClick={() => onBack()}><Ico n="video" s={19} /></button>
            </header>
            <div className="ms-msgs">
                {msgs.map((m, i) => <div key={i} className={`ms-b${m.me ? ' me' : ''}`}>{m.text}<em>{m.time}</em></div>)}
                {typing && <div className="ms-b is-typing" aria-label="يكتب"><i /><i /><i /></div>}
                <div className="ms-seen"><P1Avatar name={chat.av} from={chat.from} to={chat.to} size={14} /><span>تمت المشاهدة</span></div>
            </div>
            <Composer value={draft} onChange={setDraft} onSend={send} className="ms-comp" />
        </div>
    );
};

export const MessengerApp: React.FC<P> = () => {
    const [tab, setTab] = useState('chats');
    const [openId, setOpenId] = useState<string | null>(null);
    const toast = useToast();
    const open = MS_CHATS.find(c => c.id === openId);
    if (open) return <MsChat chat={open} onBack={() => setOpenId(null)} />;
    return (
        <div className="aspv-page ap1 light ap2 ap2-ms">
            {tab === 'chats' && (<>
                <div className="ap1-head"><span className="ap1-h1">الدردشات</span><span className="ap1-head-tools"><button className="ap1-icbtn" aria-label="كاميرا" onClick={() => toast.show('فتح الكاميرا 📸')}><Ico n="camera" s={21} /></button><button className="ap1-icbtn" aria-label="إنشاء" onClick={() => setOpenId(MS_CHATS[0].id)}><Ico n="compose" s={21} /></button></span></div>
                <div className="ap2-body">
                    <div className="ms-stories">{MS_STORIES.map(s => <div key={s.n} className="ms-story"><span className={`ms-ring${s.me ? ' me' : ''}`}><P1Avatar name={s.av} from={s.from} to={s.to} size={54} /></span><em>{s.n}</em></div>)}</div>
                    <div className="ms-active"><b>نشطون الآن</b><div className="ms-actrow">{MS_CHATS.filter(c => c.on).map(c => <span key={c.id}><span className="ms-dotav"><P1Avatar name={c.av} from={c.from} to={c.to} size={44} /><i /></span><em>{c.name}</em></span>)}</div></div>
                    {MS_CHATS.map(c => (
                        <button key={c.id} className="ms-row" onClick={() => setOpenId(c.id)}>
                            <span className="ms-dotav"><P1Avatar name={c.av} from={c.from} to={c.to} size={52} />{c.on && <i />}</span>
                            <div className="ms-main"><div className="ms-top"><b>{c.name}</b><em>{c.time}</em></div><div className="ms-bot"><span>{c.last}</span>{c.unread ? <b className="ms-badge">{c.unread}</b> : null}</div></div>
                        </button>
                    ))}
                </div>
            </>)}
            {tab === 'stories' && (
                <div className="ap2-body">
                    <div className="ap1-head"><span className="ap1-h1">قصص</span></div>
                    <div className="ms-stories">{MS_STORIES.map(s => <div key={s.n} className="ms-story big"><span className={`ms-ring${s.me ? ' me' : ''}`}><P1Avatar name={s.av} from={s.from} to={s.to} size={60} /></span><em>{s.n}</em></div>)}</div>
                    <div className="ms-empty"><Ico n="sparkle" s={26} /><b>شارك لحظاتك</b><p>القصص تختفي بعد ٢٤ ساعة</p></div>
                </div>
            )}
            {tab === 'people' && (<>
                <div className="ap1-head"><span className="ap1-h1">الأشخاص</span></div>
                <div className="ap2-body">
                    {MS_CHATS.map(c => <div key={c.id} className="ms-row"><P1Avatar name={c.av} from={c.from} to={c.to} size={46} /><div className="ms-main"><b>{c.name}</b><small className="ap2-sub">{c.on ? 'نشط الآن' : 'غير متصل'}</small></div><span className="ap2-btn">إضافة</span></div>)}
                </div>
            </>)}
            {tab === 'notifs' && (<>
                <div className="ap1-head"><span className="ap1-h1">الإشعارات</span></div>
                <div className="ap2-body">
                    {[
                        { n: 'ireim', t: 'رد على قصتك: «كفو 👑»', w: 'منذ ٥ د' }, { n: 'inormal', t: 'أعجب برسالتك', w: 'منذ ٢٠ د' },
                        { n: 'maryamqa', t: 'طلب متابعتك', w: 'منذ ساعة' }, { n: 'iMSA3Dq', t: 'بدأ بثاً مباشراً', w: 'أمس' },
                    ].map((n, i) => <div key={i} className="ms-row"><P1Avatar name={n.n.slice(0, 1)} from="#6366f1" to="#312e81" size={46} /><div className="ms-main"><b>{n.n}</b><small className="ap2-sub">{n.t} · {n.w}</small></div></div>)}
                </div>
            </>)}
            <P1TabBar items={[{ k: 'chats', l: 'الدردشات', icon: 'message' }, { k: 'stories', l: 'القصص', icon: 'circle' }, { k: 'people', l: 'الأشخاص', icon: 'person' }, { k: 'notifs', l: 'الإشعارات', icon: 'bell' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   4) Discord
   ===================================================================== */
const DC_CHANNELS = [
    { id: 'general', n: 'عام', msgs: [{ u: 'inormal', r: 'مشرف', c: '#f59e0b', t: 'السلام عليكم يا شباب', w: '٤:١٠ م' }, { u: 'yousef1098', r: 'مود', c: '#22c55e', t: 'وعليكم السلام 🌹', w: '٤:١١ م' }, { u: 'ireim', r: 'عضو', c: '#60a5fa', t: 'البث الليلة الساعة ٩؟', w: '٤:١٢ م' }, { u: 'iABS', r: 'المالك 👑', c: '#f59e0b', t: 'إيه، FiveM — MT RP، جهزوا الكلانات', w: '٤:١٣ م' }] },
    { id: 'stream', n: 'بث-مباشر', msgs: [{ u: 'iABS', r: 'المالك 👑', c: '#f59e0b', t: '🔴 البث شغال الحين على Kick', w: '٩:٠٠ م' }, { u: 'shaddoh', r: 'عضو', c: '#a78bfa', t: 'داخلين 🔥', w: '٩:٠١ م' }] },
    { id: 'clips', n: 'مقاطع', msgs: [{ u: 'sipdai', r: 'عضو', c: '#f472b6', t: 'مقطع اليوم 😂😂', w: 'أمس' }] },
    { id: 'mod', n: 'الإدارة', msgs: [{ u: 'iABS', r: 'المالك 👑', c: '#f59e0b', t: 'اجتماع المودات بعد البث', w: 'أمس' }] },
];
export const DiscordApp: React.FC<P> = () => {
    const [ch, setCh] = useState('general');
    const [draft, setDraft] = useState('');
    const [extra, setExtra] = useState<Record<string, { u: string; r: string; c: string; t: string; w: string }[]>>({});
    const toast = useToast();
    const cur = DC_CHANNELS.find(c => c.id === ch)!;
    const msgs = [...cur.msgs, ...(extra[ch] || [])];
    const send = () => { const t = draft.trim(); if (!t) return; setDraft(''); setExtra(e => ({ ...e, [ch]: [...(e[ch] || []), { u: 'أبو سعد', r: 'المالك 👑', c: '#f59e0b', t, w: rTime(new Date()) }] })); };
    return (
        <div className="aspv-page ap1 dark ap2 ap2-dc">
            <header className="dc-hd">
                <button aria-label="خوادم" onClick={() => toast.show('سيرفر iABS الرسمي 👑 · 9K عضو')}><Ico n="menu" s={20} /></button>
                <div><b>iABS <Ico n="chev-d" s={12} /></b><small># {cur.n}</small></div>
                <button aria-label="مكالمة" onClick={() => toast.show('انضممت إلى القناة الصوتية 🔊')}><Ico n="phone" s={18} /></button><button aria-label="أعضاء" onClick={() => toast.show('المتصلون: inormal, yousef1098, ireim, shaddoh')}><Ico n="person" s={19} /></button>
            </header>
            <div className="dc-chans ap2-scrollx">
                {DC_CHANNELS.map(c => <button key={c.id} className={ch === c.id ? 'on' : ''} onClick={() => setCh(c.id)}><Ico n="hash" s={14} />{c.n}</button>)}
            </div>
            <div className="dc-msgs">
                {msgs.map((m, i) => (
                    <div key={i} className="dc-msg"><P1Avatar name={m.u.slice(0, 1)} from={m.c} to="#111827" size={36} /><div><div className="dc-mtop"><b style={{ color: m.c }}>{m.u}</b><em className="dc-role">{m.r}</em><em>{m.w}</em></div><p>{m.t}</p></div></div>
                ))}
            </div>
            <Composer value={draft} onChange={setDraft} onSend={send} placeholder={`مراسلة #${cur.n}`} className="dc-comp" onAttach={() => toast.show('إرفاق ملف في #' + cur.n)} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   5) Snapchat
   ===================================================================== */
const SC_FRIENDS = [
    { n: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', streak: '🔥 62', score: '184,320', status: 'أفضل الأصدقاء' },
    { n: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309', streak: '🔥 28', score: '92,140', status: 'أفضل الأصدقاء' },
    { n: 'ireim', av: 'r', from: '#22c55e', to: '#15803d', streak: '🔥 15', score: '51,870' },
    { n: 'shaddoh', av: 'S', from: '#ef4444', to: '#7f1d1d', streak: '🔥 9', score: '33,410' },
    { n: 'maryamqa', av: 'm', from: '#ec4899', to: '#9d174d', streak: '🔥 5', score: '21,005' },
];
const SC_SPOTS = [
    { n: 'بوليفارد سيتي', d: '١٢ صديق', x: '58%', y: '46%', img: 'boulevard' },
    { n: 'المملكة أرينا', d: '٤ أصدقاء', x: '30%', y: '34%', img: 'riyadh-season' },
    { n: 'برج المملكة', d: '٧ أصدقاء', x: '44%', y: '62%', img: 'olaya' },
];
export const SnapchatApp: React.FC<P> = () => {
    const [tab, setTab] = useState('cam');
    const [lens, setLens] = useState(0);
    const toast = useToast();
    const lenses = ['✨', '🐜', '👑', '🎮', '🔥', '🌙', '😎', '⚽'];
    return (
        <div className="aspv-page ap1 dark ap2 ap2-sc">
            {tab === 'cam' && (
                <div className="sc-cam">
                    <div className="sc-view"><img src={ph('riyadh-night')} alt="" /><span className="sc-lens-tag">{['لا عدسة', 'النما 🐜', 'التاج 👑', 'جيمر 🎮', 'لهب 🔥', 'قمر 🌙', 'كول 😎', 'رياضي ⚽'][lens]}</span></div>
                    <header className="sc-hd">
                        <P1Avatar name="أ" from="#fff" to="#e5e5e5" size={34} />
                        <span className="sc-hd-title">snapchat</span>
                        <button aria-label="عدسات" onClick={() => toast.show('مسح العدسات')}><Ico n="search" s={21} /></button><button aria-label="إعدادات"><Ico n="settings" s={21} /></button>
                    </header>
                    <div className="sc-lenses ap2-scrollx">{lenses.map((l, i) => <button key={i} className={lens === i ? 'on' : ''} onClick={() => setLens(i)}>{l}</button>)}</div>
                    <div className="sc-bottom">
                        <button aria-label="الذكريات" onClick={() => toast.show('الذكريات · ٢٤٠ عنصر')}><Ico n="photos" s={22} /></button>
                        <button className="sc-shoot" aria-label="تصوير" onClick={() => toast.show('📸 تم حفظ السناب')}><span /></button>
                        <button aria-label="تبديل الكاميرا" onClick={() => toast.show('الكاميرا الأمامية')}><Ico n="refresh" s={21} /></button>
                    </div>
                </div>
            )}
            {tab === 'chat' && (<>
                <div className="sc-chat-head"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={36} /><span>الدردشة</span><span className="ap1-head-tools"><button className="ap1-icbtn sc-ic" aria-label="بحث"><Ico n="search" s={21} /></button><button className="ap1-icbtn sc-ic" aria-label="إضافة"><Ico n="user-plus" s={21} /></button></span></div>
                <div className="ap2-body">
                    {SC_FRIENDS.map(f => (
                        <button key={f.n} className="sc-row" onClick={() => toast.show('محادثة ' + f.n)}>
                            <P1Avatar name={f.av} from={f.from} to={f.to} size={48} />
                            <div className="sc-main"><b>{f.n}</b><small>{f.status || 'صديق'} · {f.score} نقطة</small></div>
                            <em className="sc-streak">{f.streak}</em>
                        </button>
                    ))}
                    <div className="sc-sec">القصص</div>
                    {['iMSA3Dq', 'inormal'].map(n => <div key={n} className="sc-row"><span className="sc-storyring"><P1Avatar name={n.slice(0, 1)} from="#8b5cf6" to="#4c1d95" size={42} /></span><div className="sc-main"><b>{n}</b><small>قصة · منذ ٣ ساعات</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></div>)}
                </div>
            </>)}
            {tab === 'map' && (
                <div className="sc-map">
                    <img src={ph('riyadh2')} alt="" className="sc-map-bg" />
                    <header className="sc-map-hd"><span className="sc-map-pill"><Ico n="pin" s={14} /> الرياض</span><button aria-label="بحث" onClick={() => toast.show('ابحث عن أصدقائك على الخريطة')}><Ico n="search" s={20} /></button></header>
                    {SC_SPOTS.map(s => (
                        <div key={s.n} className="sc-pin" style={{ left: s.x, top: s.y }}>
                            <span className="sc-pin-dot" />
                            <div className="sc-pin-card"><b>{s.n}</b><small>{s.d}</small></div>
                        </div>
                    ))}
                    <div className="sc-map-me"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={40} ring /><small>أنت هنا</small></div>
                </div>
            )}
            {tab === 'spot' && (<>
                <div className="sc-chat-head"><span>سبوتلايت</span><span className="ap1-head-tools"><button className="ap1-icbtn sc-ic" aria-label="بحث"><Ico n="search" s={21} /></button></span></div>
                <div className="sc-spot">
                    {[{ img: 'boulevard', n: '@iabsq', t: 'أجواء موسم الرياض 🎡', v: '124K', c: '3,214' }, { img: 'alula', n: '@iabsq', t: 'العلا تستاهل الزيارة 🏜️', v: '89K', c: '1,982' }, { img: 'kabsa2', n: '@iabsq', t: 'كبسة نجد 😋', v: '56K', c: '904' }].map((s, i) => (
                        <div key={i} className="sc-spotcard ap2-cover"><img src={ph(s.img)} alt="" /><div className="sc-spotinfo"><b>{s.n}</b><p>{s.t}</p></div><div className="sc-spotacts"><span><Ico n="heart" s={19} filled />{s.v}</span><span><Ico n="comment" s={19} />{s.c}</span></div></div>
                    ))}
                </div>
            </>)}
            <div className="sc-tabbar">
                <button className={tab === 'map' ? 'on' : ''} onClick={() => setTab('map')}><Ico n="pin" s={21} /><em>الخريطة</em></button>
                <button className={tab === 'chat' ? 'on' : ''} onClick={() => setTab('chat')}><Ico n="message" s={21} /><em>الدردشة</em><b className="ap2-badge">3</b></button>
                <button className={`sc-tab-cam${tab === 'cam' ? ' on' : ''}`} onClick={() => setTab('cam')} aria-label="الكاميرا"><Ico n="camera" s={23} /></button>
                <button className={tab === 'spot' ? 'on' : ''} onClick={() => setTab('spot')}><Ico n="play" s={21} /><em>سبوتلايت</em></button>
                <button onClick={() => toast.show('قصتك · ٢٤ ساعة')}><Ico n="photos" s={21} /><em>القصص</em></button>
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   6) Instagram
   ===================================================================== */
const IG_POSTS = IG_REAL.map((p, i) => ({ id: i + 1, n: 'iabsq', loc: i === 0 ? 'iABS 👑' : 'الرياض، السعودية', src: p.thumb || ph(['riyadh-night', 'kafd', 'boulevard', 'hegra2', 'gaming-setup'][i % 5]), likes: fmtN(p.likes), likesNum: p.likes, com: fmtN(p.comments), cap: p.text, time: timeAgo(p.posted), av: 'أ', from: '#f59e0b', to: '#7c2d12', url: p.url }));
const IG_GRID = [...IG_REAL.map((p, i) => p.thumb || ph(['riyadh-night', 'kafd', 'boulevard', 'hegra2', 'gaming-setup'][i % 5])), ph('kafd'), ph('jeddah'), ph('coffee'), ph('alula'), ph('camel'), ph('diriyah')];
const IG_STORIES = [
    { n: 'قصتك', av: 'أ', from: '#f59e0b', to: '#7c2d12', me: true, img: ph('riyadh-night'), cap: 'أضف إلى قصتك', w: 'الآن' },
    { n: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', img: ph('gaming-setup'), cap: 'بث الليلة 🔴', w: 'قبل ٢ س' },
    { n: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309', img: ph('kafd'), cap: 'الرياض بالليل 🌃', w: 'قبل ٣ س' },
    { n: 'kick', av: 'K', from: '#53fc18', to: '#166d04', img: ph('sport-stadium'), cap: 'مباراة الليلة 🔥', w: 'قبل ٥ س' },
    { n: 'ireim', av: 'r', from: '#22c55e', to: '#15803d', img: ph('kabsa2'), cap: 'عشا 😋', w: 'قبل ٦ س' },
    { n: 'shaddoh', av: 'S', from: '#ef4444', to: '#7f1d1d', img: ph('boulevard'), cap: 'موسم الرياض 🎡', w: 'قبل ٨ س' },
];
const IG_COMMENTS: Record<number, { n: string; t: string; w: string; l: number }[]> = {
    1: [{ n: 'iMSA3Dq', t: 'كفو 👑🔥', w: '٢ س', l: 42 }, { n: 'inormal', t: 'منور يا وحش', w: '٣ س', l: 18 }, { n: 'ireim', t: 'أفضل حساب 🇸🇦', w: '٤ س', l: 9 }],
    2: [{ n: 'shaddoh', t: 'ما شاء الله 😍', w: 'ساعة', l: 12 }, { n: 'maryamqa', t: 'أجواء حلوة', w: 'ساعتان', l: 5 }],
    3: [{ n: 'yousef1098', t: 'العلا تستاهل 🏜️', w: 'أمس', l: 21 }],
    4: [{ n: 'sipdai', t: 'يا سلام 🔥', w: 'أمس', l: 8 }],
    5: [{ n: 'lena81l', t: 'تستاهل كل خير 👑', w: 'أمس', l: 33 }],
};
const IG_REELS = [{ img: 'kafd', t: 'أبراج كافد بالليل 🌃', v: '432K', a: '@iabsq', s: 'طاقة البث · iABS' }, { img: 'alula', t: 'العلا 🏜️', v: '210K', a: '@iabsq', s: 'صوت الريح · iABS' }, { img: 'jeddah', t: 'شاطئ جدة 🌊', v: '188K', a: '@iabsq', s: 'بحر · iABS' }];
const IG_SEARCH = [
    { p: 'riyadh-night', tg: 'الرياض كيك GTA بث' }, { p: 'kafd', tg: 'الرياض كيك بث' }, { p: 'boulevard', tg: 'موسم الرياض' }, { p: 'hegra2', tg: 'العلا سياحة' },
    { p: 'jeddah', tg: 'جدة سياحة' }, { p: 'kabsa2', tg: 'قهوة طبخ' }, { p: 'coffee', tg: 'قهوة' }, { p: 'alula', tg: 'العلا سياحة' },
    { p: 'camel', tg: 'تراث' }, { p: 'diriyah', tg: 'الرياض تراث' }, { p: 'olaya', tg: 'الرياض سيارات' }, { p: 'taif', tg: 'طبيعة' },
];
const IG_SEARCH_CATS = ['لك', 'الرياض', 'كيك', 'GTA', 'موسم الرياض', 'قهوة', 'العلا', 'جدة'];

export const InstagramApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [liked, setLiked] = useState<Record<number, boolean>>({});
    const [saved, setSaved] = useState<Record<number, boolean>>({});
    const [create, setCreate] = useState(false);
    const [storyIdx, setStoryIdx] = useState<number | null>(null);
    const [com, setCom] = useState<{ id: number; cap: string; n: string; n2: string } | null>(null);
    const [comTxt, setComTxt] = useState('');
    const [extraCom, setExtraCom] = useState<{ n: string; t: string; w: string; l: number }[]>([]);
    const [sq, setSq] = useState('');
    const [searchCat, setSearchCat] = useState('لك');
    const [follow, setFollow] = useState(false);
    const [ptab, setPtab] = useState<'posts' | 'reels' | 'tagged'>('posts');
    const toast = useToast();
    const ST = IG_STORIES;
    if (storyIdx !== null) {
        const s = ST[storyIdx];
        const nxt = (d: number) => { const n = storyIdx + d; if (n < 0) return; if (n >= ST.length) { setStoryIdx(null); return; } setStoryIdx(n); };
        return (
            <div className="aspv-page ap1 dark ap2 ap2-ig ig-storyview">
                <img src={s.img || ph('riyadh-night')} alt="" />
                <div className="ig-sv-bars">{ST.map((_, i) => <i key={i} className={i <= storyIdx ? 'on' : ''} />)}</div>
                <header className="ig-sv-hd"><P1Avatar name={s.av} from={s.from} to={s.to} size={34} ring /><b>{s.n}</b><small>{s.w}</small><button aria-label="إغلاق" onClick={() => setStoryIdx(null)}><Ico n="x" s={20} /></button></header>
                <button className="ig-sv-nav left" aria-label="السابق" onClick={() => nxt(-1)} /><button className="ig-sv-nav right" aria-label="التالي" onClick={() => nxt(1)} />
                <div className="ig-sv-foot"><p>{s.cap}</p><div className="ig-sv-reply"><input placeholder={`رد على ${s.n}`} aria-label="رد" onKeyDown={e => { if (e.key === 'Enter') { (e.target as HTMLInputElement).value = ''; toast.show('أُرسل ردك'); } }} /><button aria-label="إعجاب" onClick={() => toast.show('أرسلت ❤️')}><Ico n="heart" s={19} /></button></div></div>
                <P1Toast msg={null} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-ig">
            {tab === 'home' && (<>
                <header className="ig-hd"><span className="ig-logo">Instagram</span><span className="ap1-head-tools"><button className="ap1-icbtn" aria-label="إعجابات" onClick={() => toast.show('الإشعارات: أعجب iMSA3Dq بمنشورك ❤️')}><Ico n="heart" s={22} /></button><button className="ap1-icbtn" aria-label="رسائل" onClick={() => toast.show('الرسائل الخاصة (3 غير مقروءة)')}><Ico n="message" s={22} /></button></span></header>
                <div className="ig-stories ap2-scrollx">{ST.map((s, i) => <button key={s.n} className="ig-story" onClick={() => s.me ? (setCreate(true)) : setStoryIdx(i)}><span className={`ig-ring${s.me ? ' me' : ''}`}><P1Avatar name={s.av} from={s.from} to={s.to} size={56} /></span><em>{s.n}</em></button>)}</div>
                {IG_POSTS.map(p => (
                    <article key={p.id} className="ig-post">
                        <header><P1Avatar name={p.av} from={p.from} to={p.to} size={36} img={IG_ME.avatar || undefined} ring /><div><b>{p.n} <Ico n="verified" s={12} className="ap2-verified" /></b><small>{p.loc}</small></div><button aria-label="المزيد" onClick={() => toast.show('خيارات المنشور')}><Ico n="more" s={20} /></button></header>
                        <div className="ig-img"><img src={p.src} alt="" /></div>
                        <div className="ig-acts">
                            <button aria-label="إعجاب" className={liked[p.id] ? 'on' : ''} onClick={() => setLiked(l => ({ ...l, [p.id]: !l[p.id] }))}><Ico n="heart" s={24} /></button>
                            <button aria-label="تعليق" onClick={() => { setCom({ id: p.id, cap: p.cap, n: p.n, n2: p.com }); setExtraCom([]); }}><Ico n="comment" s={24} /></button>
                            <button aria-label="مشاركة" onClick={() => toast.show('تم نسخ الرابط')}><Ico n="send" s={23} /></button>
                            <button aria-label="حفظ" className={`ig-save${saved[p.id] ? ' on' : ''}`} onClick={() => setSaved(s => ({ ...s, [p.id]: !s[p.id] }))}><Ico n="bookmark" s={23} /></button>
                        </div>
                        <div className="ig-body"><b>{liked[p.id] ? fmtN(p.likesNum + 1) : p.likes} إعجاب</b><p><b>{p.n}</b> {p.cap}</p><small>{p.time} · عرض التعليقات ({p.com})</small></div>
                    </article>
                ))}
                <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'create', l: 'إنشاء', icon: 'plusc' }, { k: 'reels', l: 'ريلز', icon: 'video' }, { k: 'profile', l: 'الملف', icon: 'person' }]} value={tab} onChange={(k) => k === 'create' ? setCreate(true) : setTab(k)} />
            </>)}
            {tab === 'search' && (<>
                <div className="ig-hd"><div className="ap1-search ig-search"><Ico n="search" s={16} /><input value={sq} onChange={e => setSq(e.target.value)} placeholder="بحث" aria-label="بحث في إنستقرام" />{sq && <button aria-label="مسح" onClick={() => setSq('')}><Ico n="x" s={13} /></button>}</div></div>
                <div className="ap2-body">
                    <div className="ap1-chips">{IG_SEARCH_CATS.map(c => <button key={c} className={`ap1-chip${searchCat === c ? ' is-on' : ''}`} onClick={() => setSearchCat(c)}>{c}</button>)}</div>
                    <div className="ap2-grid3">
                        {IG_SEARCH.filter(x => (searchCat === 'لك' || x.tg.includes(searchCat)) && (!sq.trim() || x.tg.includes(sq.trim()) || x.p.includes(sq.trim()))).map(x => (
                            <button key={x.p} className="ig-cell" onClick={() => setStoryIdx(0 + (IG_SEARCH.findIndex(y => y.p === x.p) % 5) + 1)}><img src={ph(x.p)} alt="" loading="lazy" /></button>
                        ))}
                    </div>
                    {!IG_SEARCH.filter(x => (searchCat === 'لك' || x.tg.includes(searchCat)) && (!sq.trim() || x.tg.includes(sq.trim()) || x.p.includes(sq.trim()))).length && <div className="ap2-empty">لا نتائج لـ «{sq}»</div>}
                </div>
                <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'create', l: 'إنشاء', icon: 'plusc' }, { k: 'reels', l: 'ريلز', icon: 'video' }, { k: 'profile', l: 'الملف', icon: 'person' }]} value={tab} onChange={(k) => k === 'create' ? setCreate(true) : setTab(k)} />
            </>)}
            {tab === 'reels' && (
                <div className="ig-reels">
                    {IG_REELS.map((r, i) => (
                        <div key={i} className="ig-reel ap2-cover"><img src={ph(r.img)} alt="" /><div className="ig-reel-acts"><button aria-label="إعجاب" onClick={() => toast.show('أعجبك')}><Ico n="heart" s={24} /></button><button aria-label="تعليق"><Ico n="comment" s={24} /></button><button aria-label="مشاركة"><Ico n="send" s={23} /></button></div><div className="ig-reel-info"><b>@{r.a.slice(1)}</b><span className="ap2-stars"><Ico n="music" s={12} /> {r.s}</span><p>{r.t} · {r.v} مشاهدة</p></div></div>
                    ))}
                    <div className="ig-reel-top"><b>ريلز</b><button aria-label="إغلاق" onClick={() => setTab('home')}><Ico n="x" s={20} /></button></div>
                </div>
            )}
            {tab === 'profile' && (<>
                <header className="ig-hd"><b className="ig-uname">iabsq</b><span className="ap1-head-tools"><button className="ap1-icbtn" aria-label="خيوط" onClick={() => toast.show('فتح حساب Threads (@iabsq)')}><Ico n="at" s={21} /></button><button className="ap1-icbtn" aria-label="القائمة" onClick={() => toast.show('إعدادات حساب iabsq')}><Ico n="menu" s={22} /></button></span></header>
                <div className="ap2-body">
                    <div className="ig-profhead">
                        <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={82} img={IG_ME.avatar || undefined} ring />
                        <div className="ig-stats"><span><b>{IG_ME.posts}</b><small>منشور</small></span><span><b>{fmtK(IG_ME.followers)}</b><small>متابع</small></span><span><b>{IG_ME.following}</b><small>يتابع</small></span></div>
                    </div>
                    <div className="ig-bio"><b>{IG_ME.name} <Ico n="verified" s={14} className="ap2-verified" /></b><small>ستريمر · صانع محتوى</small><p style={{ whiteSpace: 'pre-line' }}>{IG_ME.bio}</p><span><Ico n="link" s={12} /> {IG_ME.link.replace(/^https?:\/\//, '')}</span></div>
                    <div className="ig-pbtns"><button className={follow ? 'ap2-btn' : 'ap2-pill'} onClick={() => { setFollow(f => !f); toast.show(follow ? 'توقفت المتابعة' : 'تتابع iabsq ✓'); }}>{follow ? 'أتابع ✓' : 'متابعة'}</button><button className="ap2-btn" onClick={() => toast.show('راسلني على الرسائل')}>رسالة</button><button className="ap2-btn" aria-label="إضافة" onClick={() => toast.show('اقتراح iabsq لأصدقائك')}><Ico n="user-plus" s={18} /></button></div>
                    <div className="ig-highs">{[{ n: 'kafd', l: 'الرياض', i: 'kafd' }, { n: 'العلا', l: 'العلا', i: 'hegra2' }, { n: 'البث', l: 'البث', i: 'riyadh-night' }, { n: 'الشلة', l: 'الشلة', i: 'coffee' }].map(h => <div key={h.l}><span className="ig-high"><img src={ph(h.i)} alt="" /></span><em>{h.n}</em></div>)}</div>
                    <div className="ap2-tabs ig-ptabs"><button className={ptab === 'posts' ? 'is-on' : ''} onClick={() => setPtab('posts')}><Ico n="grid" s={19} /></button><button className={ptab === 'reels' ? 'is-on' : ''} onClick={() => setPtab('reels')}><Ico n="video" s={19} /></button><button className={ptab === 'tagged' ? 'is-on' : ''} onClick={() => setPtab('tagged')}><Ico n="at" s={19} /></button></div>
                    {ptab === 'tagged' ? <div className="ap2-empty">لا توجد منشورات موسومة بعد</div> : (
                        <div className="ap2-grid3">{(ptab === 'reels' ? IG_GRID.filter((_, i) => i % 2 === 0) : IG_GRID).map((p, i) => <button key={i} className={`ig-cell${ptab === 'reels' || i % 4 === 1 ? ' reelmark' : ''}`} onClick={() => { const idx = IG_REAL.findIndex(r => (r.thumb || '') === p); if (idx >= 0) setCom({ id: idx + 1, cap: IG_REAL[idx].text, n: 'iabsq', n2: fmtN(IG_REAL[idx].comments) }); else toast.show('منشور من حساب iabsq'); }}><img src={p} alt="" loading="lazy" /></button>)}</div>
                    )}
                </div>
                <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'create', l: 'إنشاء', icon: 'plusc' }, { k: 'reels', l: 'ريلز', icon: 'video' }, { k: 'profile', l: 'الملف', icon: 'person' }]} value={tab} onChange={(k) => k === 'create' ? setCreate(true) : setTab(k)} />
            </>)}
            {create && (
                <P1Sheet title="إنشاء" onClose={() => setCreate(false)} className="ap1 light">
                    <div className="ap2-sheet-list">
                        {[{ i: 'video', t: 'ريل', d: 'فيديو حتى ٣ دقائق' }, { i: 'photos', t: 'منشور', d: 'صورة أو صور' }, { i: 'circle', t: 'قصة', d: 'تختفي بعد ٢٤ ساعة' }, { i: 'live', t: 'بث مباشر', d: 'ابدأ بثاً مباشراً' }].map(r => (
                            <button key={r.t} className="ig-createrow" onClick={() => { setCreate(false); toast.show('تم إنشاء ' + r.t); }}><span><Ico n={r.i} s={20} /></span><div><b>{r.t}</b><small>{r.d}</small></div></button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            {com && (
                <P1Sheet title={`التعليقات · ${com.n2}`} onClose={() => setCom(null)} className="ap1 dark ig-comsheet">
                    <div className="ap2-sheet-list">
                        <p className="ig-compost"><b>{com.n}</b> {com.cap}</p>
                        {[...(IG_COMMENTS[com.id] || []), ...extraCom].map((c, i) => (
                            <div key={i} className="ig-com"><P1Avatar name={c.n.slice(0, 1)} from="#6366f1" to="#312e81" size={34} /><div><b>{c.n} <em>{c.w}</em></b><p>{c.t}</p></div><button aria-label="إعجاب" onClick={() => toast.show('أعجبك التعليق')}><Ico n="heart" s={15} /></button></div>
                        ))}
                        <div className="ig-comin"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={32} img={IG_ME.avatar || undefined} /><input value={comTxt} onChange={e => setComTxt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && comTxt.trim()) { setExtraCom(x => [...x, { n: 'iabsq', t: comTxt.trim(), w: 'الآن', l: 0 }]); setComTxt(''); toast.show('تم نشر تعليقك'); } }} placeholder="أضف تعليقاً…" aria-label="أضف تعليقاً" /><button className="ap2-pill" disabled={!comTxt.trim()} onClick={() => { setExtraCom(x => [...x, { n: 'iabsq', t: comTxt.trim(), w: 'الآن', l: 0 }]); setComTxt(''); toast.show('تم نشر تعليقك'); }}>نشر</button></div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   7) X (Twitter)
   ===================================================================== */
const X_POSTS = [
    { id: 1, n: 'iABS', h: '@iabs', av: 'أ', from: '#f59e0b', to: '#7c2d12', v: true, t: 'البث الليلة 🔴\nFiveM — MT RP\nمحيا القحطاني عسكري 🚔\n٩ مساءً · #StayOne', w: '٢ س', r: '1,204', l: '8,912', vw: '124K', img: 'riyadh-night' },
    { id: 2, n: 'iMSA3Dq', h: '@iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', v: true, t: 'أخوي اليوم مسوي جو مو طبيعي بالبث 😂 كفو يا ملك القبول والاستمرارية 👑', w: '٣ س', r: '412', l: '3,207', vw: '41K' },
    { id: 3, n: 'Kick', h: '@Kick', av: 'K', from: '#53fc18', to: '#166d04', v: true, t: 'iABS يتصدر قائمة أكثر القنوات مشاهدة اليوم على Kick السعودية 🔥', w: '٥ س', r: '2,108', l: '14,303', vw: '902K' },
    { id: 4, n: 'inormal', h: '@inormal', av: 'i', from: '#f59e0b', to: '#b45309', t: 'أفضل مود بالعالم 🤍 شكراً لكل واحد دخل البث اليوم', w: '٦ س', r: '204', l: '1,880', vw: '18K' },
];
const X_TRENDS = [{ t: '#StayOne', c: '12.4K منشور', cat: 'محتوى · الرياض' }, { t: 'الهلال', c: '88K منشور', cat: 'رياضة · السعودية' }, { t: 'موسم الرياض', c: '54K منشور', cat: 'ترفيه' }, { t: '#Kick', c: '31K منشور', cat: 'بث مباشر' }, { t: 'محيا القحطاني', c: '9,204 منشور', cat: 'GTA RP' }, { t: 'الرياض', c: '120K منشور', cat: 'اتجاه في السعودية' }];
export const XApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [liked, setLiked] = useState<Record<number, boolean>>({});
    const [reposted, setReposted] = useState<Record<number, boolean>>({});
    const [compose, setCompose] = useState(false);
    const [txt, setTxt] = useState('');
    const toast = useToast();
    const tabs = [{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'استكشاف', icon: 'search' }, { k: 'notifs', l: 'إشعارات', icon: 'bell' }, { k: 'msgs', l: 'رسائل', icon: 'mail' }];
    return (
        <div className="aspv-page ap1 dark ap2 ap2-x">
            {tab === 'home' && (<>
                <header className="x-hd"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={34} /><span className="x-tabs"><button className="on">لك</button><button>متابَع</button></span><button aria-label="بحث" onClick={() => setTab('search')}><Ico n="search" s={21} /></button></header>
                <div className="ap2-body">
                    {X_POSTS.map(p => (
                        <article key={p.id} className="x-post">
                            <P1Avatar name={p.av} from={p.from} to={p.to} size={42} />
                            <div className="x-main">
                                <div className="x-top"><b>{p.n}</b>{p.v && <Ico n="verified" s={14} className="ap2-verified" />}<span>@{p.h.replace('@', '')}</span><em>· {p.w}</em><button aria-label="المزيد" onClick={() => toast.show('خيارات المنشور')}><Ico n="more" s={16} /></button></div>
                                <p className="x-text">{p.t}</p>
                                {p.img && <div className="x-img"><img src={ph(p.img)} alt="" /></div>}
                                <div className="x-acts">
                                    <button aria-label="تعليق"><Ico n="comment" s={19} /><span>{p.r}</span></button>
                                    <button aria-label="إعادة نشر" className={reposted[p.id] ? 'on green' : ''} onClick={() => setReposted(r => ({ ...r, [p.id]: !r[p.id] }))}><Ico n="repost" s={19} /><span>{p.r}</span></button>
                                    <button aria-label="إعجاب" className={liked[p.id] ? 'on pink' : ''} onClick={() => setLiked(l => ({ ...l, [p.id]: !l[p.id] }))}><Ico n="heart" s={19} /><span>{p.l}</span></button>
                                    <button aria-label="عرض"><Ico n="chart" s={19} /><span>{p.vw}</span></button>
                                    <button aria-label="مشاركة"><Ico n="share" s={18} /></button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </>)}
            {tab === 'search' && (<>
                <header className="x-hd"><div className="x-search"><Ico n="search" s={16} /><input placeholder="بحث" aria-label="بحث في X" /></div></header>
                <div className="ap2-body">
                    <div className="x-trendhead"><b>أبرز الأحداث</b><small>السعودية</small></div>
                    {X_TRENDS.map((t, i) => (
                        <button key={t.t} className="x-trend" onClick={() => toast.show('اتجاه: ' + t.t)}><em>{t.cat} · رائج رقم {i + 1}</em><b>{t.t}</b><small>{t.c}</small></button>
                    ))}
                </div>
            </>)}
            {tab === 'notifs' && (<>
                <header className="x-hd"><span className="x-tabs single"><button className="on">الإشعارات</button></span><button aria-label="إعدادات"><Ico n="settings" s={20} /></button></header>
                <div className="ap2-body">
                    {[{ i: 'heart', c: '#ff375f', t: 'أعجب iMSA3Dq بمنشورك', w: '٢ د' }, { i: 'heart', c: '#ff375f', t: 'أعجب inormal بمنشورك', w: '٨ د' }, { i: 'repost', c: '#00ba7c', t: 'أعاد yousef1098 نشر منشورك', w: '٢٠ د' }, { i: 'person', c: '#1d9bf0', t: 'تابعك shaddoh', w: 'ساعة' }, { i: 'comment', c: '#1d9bf0', t: 'رد ireim على منشورك: «كفو 👑»', w: 'ساعتان' }, { i: 'at', c: '#1d9bf0', t: 'أشار إليك maryamqa في منشور', w: 'أمس' }].map((n, i) => (
                        <div key={i} className="x-notif"><span style={{ color: n.c }}><Ico n={n.i} s={22} filled={n.i === 'heart' || n.i === 'person'} /></span><p>{n.t}<em>{n.w}</em></p></div>
                    ))}
                </div>
            </>)}
            {tab === 'msgs' && (<>
                <header className="x-hd"><span className="x-tabs single"><button className="on">الرسائل</button></span><button aria-label="رسالة جديدة"><Ico n="compose" s={20} /></button></header>
                <div className="ap2-body">
                    {X_POSTS.map(p => <div key={p.id} className="x-msgrow"><P1Avatar name={p.av} from={p.from} to={p.to} size={44} /><div><b>{p.n}</b><small>@{p.h.replace('@', '')} · {p.w}</small><p>{p.t.split('\n')[0]}</p></div></div>)}
                </div>
            </>)}
            {tab === 'home' && <button className="ap2-fab x-fab" aria-label="منشور جديد" onClick={() => setCompose(true)}><Ico n="compose" s={23} /></button>}
            <P1TabBar dark items={tabs} value={tab} onChange={setTab} />
            {compose && (
                <P1Sheet title="منشور جديد" onClose={() => setCompose(false)} className="dark">
                    <div className="ap2-sheet-list">
                        <textarea className="x-compose" value={txt} onChange={e => setTxt(e.target.value)} placeholder="وش يحدث؟!" aria-label="نص المنشور" rows={4} />
                        <div className="x-compose-foot"><button aria-label="صورة"><Ico n="camera" s={20} /></button><button className="ap2-pill" disabled={!txt.trim()} onClick={() => { toast.show('تم نشر منشورك'); setTxt(''); setCompose(false); }}>نشر</button></div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   8) TikTok (real videos — see P2TikTok.tsx)
   ===================================================================== */
export { TikTokApp } from './P2TikTok';

/* =====================================================================
   9) Facebook
   ===================================================================== */
const FB_POSTS = [
    { id: 1, n: 'iABS', av: 'أ', from: '#f59e0b', to: '#7c2d12', g: 'مجموعة GTA RP السعودية', w: '٢ س', t: 'البث الليلة على Kick 🎮 مين معنا؟ #StayOne', img: 'riyadh-night', likes: '2.4K', com: '184', sh: '42' },
    { id: 2, n: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', w: '٤ س', t: 'أخوي ملك القبول والاستمرارية 👑 فخور فيك', likes: '1.1K', com: '90', sh: '12' },
];
export const FacebookApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [liked, setLiked] = useState<Record<number, boolean>>({});
    const toast = useToast();
    return (
        <div className="aspv-page ap1 light ap2 ap2-fb">
            {tab === 'home' && (<>
                <header className="fb-hd"><span className="fb-logo">facebook</span><span className="ap1-head-tools"><button className="ap1-icbtn fb-ic" aria-label="إضافة" onClick={() => toast.show('إنشاء منشور جديد')}><Ico n="plusc" s={22} /></button><button className="ap1-icbtn fb-ic" aria-label="بحث" onClick={() => toast.show('ابحث في فيسبوك')}><Ico n="search" s={22} /></button><button className="ap1-icbtn fb-ic" aria-label="رسائل" onClick={() => toast.show('فتح ماسنجر')}><Ico n="message" s={22} /></button></span></header>
                <div className="ap2-body">
                    <div className="fb-stories ap2-scrollx">
                        {[{ n: 'قصتك', av: 'أ', from: '#f59e0b', to: '#7c2d12', me: true }, { n: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', img: 'riyadh-night' }, { n: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309', img: 'kafd' }, { n: 'ireim', av: 'r', from: '#22c55e', to: '#15803d', img: 'boulevard' }].map(s => (
                            <div key={s.n} className="fb-story ap2-cover">{s.img ? <img src={ph(s.img)} alt="" /> : <P1Avatar name={s.av} from={s.from} to={s.to} size={74} />}<span className="fb-story-ring" style={{ background: s.from }}><P1Avatar name={s.av} from={s.from} to={s.to} size={26} /></span>{s.me && <i className="fb-story-add"><Ico n="plus" s={12} /></i>}<em>{s.n}</em></div>
                        ))}
                    </div>
                    <div className="fb-postbox"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={38} /><span>بم تفكر؟</span><Ico n="photos" s={22} style={{ color: '#45bd62' }} /></div>
                    <div className="ap1-chips">{['لك', 'المتابعون', 'المجموعات', 'الأصدقاء'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                    {FB_POSTS.map(p => (
                        <article key={p.id} className="fb-post">
                            <header><P1Avatar name={p.av} from={p.from} to={p.to} size={40} /><div><b>{p.n}</b><small>{p.g ? p.g + ' · ' : ''}{p.w}</small></div><button aria-label="المزيد" onClick={() => toast.show('خيارات المنشور')}><Ico n="more" s={18} /></button></header>
                            <p>{p.t}</p>
                            {p.img && <div className="fb-img"><img src={ph(p.img)} alt="" /></div>}
                            <div className="fb-counts"><span><i className="fb-reacts">👍❤️</i>{p.likes}</span><span>{p.com} تعليق · {p.sh} مشاركة</span></div>
                            <div className="fb-acts">
                                <button className={liked[p.id] ? 'on' : ''} onClick={() => setLiked(l => ({ ...l, [p.id]: !l[p.id] }))}><Ico n="like" s={19} />أعجبني</button>
                                <button onClick={() => toast.show('التعليقات')}><Ico n="comment" s={19} />تعليق</button>
                                <button onClick={() => toast.show('مشاركة المنشور')}><Ico n="share" s={19} />مشاركة</button>
                            </div>
                        </article>
                    ))}
                </div>
            </>)}
            {tab === 'friends' && (<>
                <header className="fb-hd"><span className="ap1-h1 fb-h1">الأصدقاء</span></header>
                <div className="ap2-body">
                    <div className="fb-sec"><b>طلبات الصداقة</b><span>3</span></div>
                    {[{ n: 'maryamqa', d: '12 صديق مشترك' }, { n: 'lena81l', d: '8 أصدقاء مشتركين' }, { n: 'wjdan3', d: '3 أصدقاء مشتركين' }].map(r => (
                        <div key={r.n} className="fb-freq"><P1Avatar name={r.n.slice(0, 1)} from="#6366f1" to="#312e81" size={54} /><div><b>{r.n}</b><small>{r.d}</small></div><button className="ap2-pill" onClick={() => toast.show('قُبلت الصداقة')}>تأكيد</button><button className="ap2-btn">حذف</button></div>
                    ))}
                    <div className="fb-sec"><b>الأصدقاء</b><span>312</span></div>
                    {['iMSA3Dq', 'inormal', 'yousef1098', 'ireim', 'shaddoh', 'sipdai'].map(n => <div key={n} className="fb-freq"><P1Avatar name={n.slice(0, 1)} from="#0ea5e9" to="#1e3a8a" size={46} /><div><b>{n}</b><small>صديق</small></div><button className="ap2-btn" onClick={() => toast.show('راسلته على ماسنجر')}>رسالة</button></div>)}
                </div>
            </>)}
            {tab === 'video' && (<>
                <header className="fb-hd"><span className="ap1-h1 fb-h1">فيديو</span></header>
                <div className="ap2-body">
                    {[['riyadh-night', 'بث الليلة من الرياض', '12K'], ['boulevard', 'جولة موسم الرياض', '8.4K'], ['kabsa2', 'أفضل كبسة', '3.2K']].map(([p, t, v]) => (
                        <div key={p} className="fb-vid ap2-cover"><img src={ph(p)} alt="" /><span className="fb-play"><Ico n="play" s={22} filled /></span><em>{t} · {v} مشاهدة</em></div>
                    ))}
                </div>
            </>)}
            {tab === 'notifs' && (<>
                <header className="fb-hd"><span className="ap1-h1 fb-h1">الإشعارات</span></header>
                <div className="ap2-body">
                    {[{ i: 'like', c: '#1877f2', t: 'أعجب iMSA3Dq بمنشورك', w: '٥ د' }, { i: 'comment', c: '#1877f2', t: 'علّق inormal: «كفو 👑»', w: '٢٠ د' }, { i: 'user-plus', c: '#1877f2', t: 'أرسلت maryamqa طلب صداقة', w: 'ساعة' }, { i: 'calendar', c: '#f7b928', t: 'لديك ٣ مناسبات اليوم', w: 'اليوم' }].map((n, i) => (
                        <div key={i} className="fb-notif"><span style={{ color: n.c }}><Ico n={n.i} s={21} /></span><p>{n.t}<em>{n.w}</em></p></div>
                    ))}
                </div>
            </>)}
            {tab === 'menu' && (
                <div className="ap2-body">
                    <header className="fb-hd"><span className="ap1-h1 fb-h1">القائمة</span></header>
                    <div className="fb-menuprof"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={52} /><div><b>أبو سعد</b><small>عرض ملفك الشخصي</small></div></div>
                    {[['star', 'المحفوظات'], ['clock', 'الذكريات'], ['flag', 'صفحات'], ['calendar', 'المناسبات'], ['gift', 'الهدايا'], ['briefcase', 'الوظائف'], ['heart', 'تسوق'], ['settings', 'الإعدادات والخصوصية']].map(([i, t]) => (
                        <button key={t} className="fb-menur" onClick={() => toast.show(t)}><span><Ico n={i} s={20} /></span>{t}</button>
                    ))}
                </div>
            )}
            <P1TabBar items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'video', l: 'فيديو', icon: 'video' }, { k: 'friends', l: 'الأصدقاء', icon: 'person' }, { k: 'notifs', l: 'الإشعارات', icon: 'bell' }, { k: 'menu', l: 'القائمة', icon: 'menu' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   10) Threads
   ===================================================================== */
const TH_POSTS = [
    { n: 'iabsq', av: 'أ', from: '#f59e0b', to: '#7c2d12', v: true, t: 'سؤال الليلة: محيا العسكري ولا كمنجه العسكري السابق؟ 🚔😂', r: '142', l: '3,208', re: '512', w: '١٠ د' },
    { n: 'iMSA3Dq', av: 'A', from: '#0ea5e9', to: '#6d28d9', v: false, t: 'أخوي صار ما ينام قبل البث 🤣 #StayOne', r: '41', l: '1,004', re: '88', w: 'ساعة' },
    { n: 'inormal', av: 'i', from: '#f59e0b', to: '#b45309', v: false, t: '٢٤ ساعة بث ولا زال صاحي… الرجل مو طبيعي 👑', r: '18', l: '640', re: '30', w: 'ساعتان' },
];
export const ThreadsApp: React.FC<P> = () => {
    const [compose, setCompose] = useState(false);
    const [txt, setTxt] = useState('');
    const [liked, setLiked] = useState<Record<number, boolean>>({});
    const toast = useToast();
    return (
        <div className="aspv-page ap1 dark ap2 ap2-th">
            <header className="th-hd"><button aria-label="القائمة" onClick={() => toast.show('حساب @iabsq على Threads')}><Ico n="menu" s={22} /></button><span className="th-logo">Threads</span><button aria-label="إغلاق" onClick={() => toast.show('إعدادات الخصوصية')}><Ico n="settings" s={21} /></button></header>
            <div className="ap2-body">
                <div className="th-compose"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={40} /><button onClick={() => setCompose(true)}>بم تفكر؟</button><span><Ico n="plus" s={16} /> <Ico n="photos" s={20} /></span></div>
                {TH_POSTS.map((p, i) => (
                    <article key={i} className="th-post">
                        <P1Avatar name={p.av} from={p.from} to={p.to} size={40} />
                        <div className="th-main">
                            <div className="th-top"><b>{p.n}</b>{p.v && <Ico n="verified" s={14} />}<span>iabsq</span><em>{p.w}</em></div>
                            <p className="th-text">{p.t}</p>
                            <div className="th-acts">
                                <button aria-label="إعجاب" className={liked[i] ? 'on red' : ''} onClick={() => setLiked(l => ({ ...l, [i]: !l[i] }))}><Ico n="heart" s={20} /></button>
                                <button aria-label="رد" onClick={() => toast.show('اكتب رداً')}><Ico n="comment" s={20} /></button>
                                <button aria-label="إعادة نشر" onClick={() => toast.show('أُعيد نشر الخيط')}><Ico n="repost" s={20} /></button>
                                <button aria-label="مشاركة" onClick={() => toast.show('تم نسخ رابط الخيط')}><Ico n="send" s={19} /></button>
                            </div>
                            <small className="th-count">{p.r} رد · {p.l} إعجاب · {p.re} إعادة نشر</small>
                        </div>
                    </article>
                ))}
            </div>
            <nav className="ap1-tabbar is-dark th-tabbar">
                <button className="is-on" onClick={() => toast.show('الرئيسية')}><Ico n="home" s={23} /><em>الرئيسية</em></button>
                <button onClick={() => toast.show('بحث')}><Ico n="search" s={23} /><em>بحث</em></button>
                <button onClick={() => setCompose(true)}><Ico n="compose" s={23} /><em>خيط</em></button>
                <button onClick={() => toast.show('النشاط')}><Ico n="heart" s={23} /><em>النشاط</em></button>
                <button onClick={() => toast.show('الملف الشخصي')}><Ico n="person" s={23} /><em>الملف</em></button>
            </nav>
            {compose && (
                <P1Sheet title="خيط جديد" onClose={() => setCompose(false)} className="dark">
                    <div className="ap2-sheet-list">
                        <textarea className="x-compose" rows={4} value={txt} onChange={e => setTxt(e.target.value)} placeholder="وش يحدث؟!" aria-label="نص الخيط" />
                        <div className="x-compose-foot"><span className="ap2-sub">@{'{'}iabsq{'}'} · 500 حرف</span><button className="ap2-pill" disabled={!txt.trim()} onClick={() => { toast.show('تم نشر الخيط'); setTxt(''); setCompose(false); }}>نشر</button></div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   11) LinkedIn
   ===================================================================== */
export const LinkedInApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const toast = useToast();
    return (
        <div className="aspv-page ap1 dark ap2 ap2-li">
            {tab === 'home' && (<>
                <header className="ap1-head"><span className="ap1-h1">LinkedIn</span><span className="ap1-head-tools"><button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('jobs')}><Ico n="search" s={21} /></button><button className="ap1-icbtn" aria-label="رسائل" onClick={() => toast.show('لا توجد رسائل مهنية جديدة')}><Ico n="mail" s={21} /></button></span></header>
                <div className="ap2-body">
                    <div className="li-card"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={46} /><div><b>محمد القحطاني</b><small>صانع محتوى · iABS 👑 | GTA RP · Kick 124K</small></div></div>
                    <div className="li-post">
                        <div className="li-ptop"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={42} /><div><b>محمد القحطاني <em>· متابع</em></b><small>صانع محتوى في iABS · الرياض</small><small>منذ ساعتين · 🌐</small></div></div>
                        <p>فخور بوصول قناتي على Kick إلى 124 ألف متابع 👑\nالاستمرارية هي السر. شكراً لكل من دعم #StayOne</p>
                        <div className="li-img ap2-cover"><img src={ph('kafd')} alt="" /></div>
                        <div className="li-stats"><span><Ico n="like" s={14} /> 3,420</span><span>218 تعليقاً · 64 إعادة نشر</span></div>
                        <div className="li-acts"><button onClick={() => toast.show('أعجبك')}><Ico n="like" s={18} />أعجبني</button><button onClick={() => toast.show('التعليق')}><Ico n="comment" s={18} />تعليق</button><button onClick={() => toast.show('إعادة نشر')}><Ico n="repost" s={18} />إعادة نشر</button></div>
                    </div>
                    <div className="li-post">
                        <div className="li-ptop"><P1Avatar name="K" from="#0a66c2" to="#003d7a" size={42} /><div><b>Kick السعودية <em>· متابعة</em></b><small>1.2M متابع</small><small>منذ ٤ ساعات · 🌐</small></div></div>
                        <p>شراكات جديدة لصنّاع المحتوى في السعودية 🚀\nيسعدنا الإعلان عن برنامج دعم الستريمرز المحليين.</p>
                        <div className="li-stats"><span><Ico n="like" s={14} /> 1,904</span><span>84 تعليقاً</span></div>
                    </div>
                </div>
            </>)}
            {tab === 'net' && (<>
                <header className="ap1-head"><span className="ap1-h1">شبكتي</span></header>
                <div className="ap2-body">
                    <div className="li-card"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={58} /><div><b>124,000</b><small>متابع</small></div><div><b>312</b><small>تواصل</small></div></div>
                    <div className="ap2-sub ap2-pad">طلبات الدعوة (3)</div>
                    {[{ n: 'فهد العتيبي', h: 'مدير تسويق · stc', m: '4 مشتركين' }, { n: 'سارة القحطاني', h: 'مصممة واجهات · الرياض', m: '8 مشتركين' }, { n: 'عبدالله الشهري', h: 'صانع محتوى · 50K', m: '12 مشتركاً' }].map(r => (
                        <div key={r.n} className="li-inv"><P1Avatar name={r.n.slice(0, 1)} from="#0ea5e9" to="#1e3a8a" size={54} /><div><b>{r.n}</b><small>{r.h}</small><small>{r.m}</small></div><div className="li-invbtns"><button className="ap2-pill" onClick={() => toast.show('تم إرسال الدعوة')}>تواصل</button><button className="ap2-btn">تجاهل</button></div></div>
                    ))}
                </div>
            </>)}
            {tab === 'jobs' && (<>
                <header className="ap1-head"><span className="ap1-h1">الوظائف</span></header>
                <div className="ap2-body">
                    <div className="ap1-chips">{['لك', 'الرياض', 'عن بُعد', 'إدارة المحتوى', 'تقنية'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                    {[{ n: 'أرامكو السعودية', t: 'مهندس بيانات', l: 'الظهران · دوام كامل', s: '₪' }, { n: 'stc', t: 'مطور تطبيقات iOS', l: 'الرياض · هجين', s: '₪' }, { n: 'PIF', t: 'مدير محتوى رقمي', l: 'الرياض · دوام كامل', s: '₪' }, { n: 'iABS Studios', t: 'محرر فيديو للبث', l: 'الرياض · عن بُعد', s: '₪' }, { n: 'صندوق الاستثمارات', t: 'محلل بيانات', l: 'الرياض', s: '₪' }].map(j => (
                        <div key={j.t} className="li-job"><span className="li-joblogo">{j.n.slice(0, 1)}</span><div><b>{j.t}</b><small>{j.n}</small><small>{j.l}</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></div>
                    ))}
                </div>
            </>)}
            {tab === 'profile' && (
                <div className="ap2-body">
                    <header className="ap1-head"><span className="ap1-h1">الملف الشخصي</span></header>
                    <div className="li-banner ap2-cover"><img src={ph('riyadh-night')} alt="" /></div>
                    <div className="li-prof"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={78} ring /><b>محمد القحطاني</b><small>صانع محتوى · iABS 👑 | GTA RP · Kick 124K</small><small>الرياض، المملكة العربية السعودية · معلومات التواصل</small>
                        <div className="li-pbtns"><button className="ap2-pill" onClick={() => toast.show('تم إرسال طلب تواصل')}>تواصل</button><button className="ap2-btn" onClick={() => toast.show('إضافة قسم جديد للملف')}>أضف قسماً</button></div>
                    </div>
                    <div className="li-card"><div><b>متاح للعمل</b><small>نوع الوظيفة · عن بُعد · الرياض</small></div></div>
                    <div className="li-card col"><b>الخبرات</b>
                        <div className="li-exp"><span className="li-joblogo">i</span><div><b>مؤسس وصانع محتوى</b><small>iABS · 2022 - الآن</small><small>124K متابع على Kick · 40K يوتيوب</small></div></div>
                        <div className="li-exp"><span className="li-joblogo">i</span><div><b>ستريمر</b><small>iABS · MT RP · GTA V</small></div></div>
                    </div>
                </div>
            )}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'net', l: 'شبكتي', icon: 'person' }, { k: 'jobs', l: 'الوظائف', icon: 'briefcase' }, { k: 'profile', l: 'الملف', icon: 'circle' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   12) Reddit
   ===================================================================== */
const RD_POSTS = [
    { s: 'r/saudi', n: 'u/iabsq', t: 'أفضل مكان تسوي فيه سابثون ٢٤ ساعة؟', img: 'riyadh-night', up: '2.1K', c: '342', w: '٤ س', tag: 'نقاش' },
    { s: 'r/GTA', n: 'u/iabsq', t: 'تصميم شخصية محيا القحطاني العسكري 🚔 وش رايكم؟', up: '980', c: '121', w: '٦ س', tag: 'صورة' },
    { s: 'r/saudiarabia', n: 'u/inormal', t: 'أجواء الرياض هالأيام 🌃', img: 'kafd', up: '4.3K', c: '512', w: '٨ س', tag: 'صورة' },
    { s: 'r/Kick', n: 'u/iabsq', t: 'وصلنا ١٠٠K على Kick 👑', up: '6.8K', c: '884', w: 'يوم', tag: 'إنجاز' },
];
export const RedditApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [voted, setVoted] = useState<Record<number, number>>({});
    const toast = useToast();
    return (
        <div className="aspv-page ap1 dark ap2 ap2-rd">
            {tab === 'home' && (<>
                <header className="rd-hd"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={32} /><span className="rd-sort"><Ico n="fire" s={15} /> رائج</span><button aria-label="بحث" onClick={() => setTab('search')}><Ico n="search" s={21} /></button><button aria-label="إشعارات" onClick={() => toast.show('لا توجد إشعارات جديدة')}><Ico n="bell" s={21} /></button></header>
                <div className="ap2-body">
                    {RD_POSTS.map((p, i) => (
                        <article key={i} className="rd-post">
                            <div className="rd-vote"><button aria-label="تصويت" className={voted[i] === 1 ? 'on' : ''} onClick={() => setVoted(v => ({ ...v, [i]: v[i] === 1 ? 0 : 1 }))}><Ico n="chev-u" s={18} /></button><b>{p.up}</b><button aria-label="تصويت" className={voted[i] === -1 ? 'on red' : ''} onClick={() => setVoted(v => ({ ...v, [i]: v[i] === -1 ? 0 : -1 }))}><Ico n="chev-d" s={18} /></button></div>
                            <div className="rd-main">
                                <small><b>{p.s}</b> · {p.n} · {p.w}</small>
                                <h4>{p.t}</h4>
                                {p.img && <div className="rd-img"><img src={ph(p.img)} alt="" /></div>}
                                <div className="rd-foot"><span className="rd-tag">{p.tag}</span><button onClick={() => toast.show('التعليقات')}><Ico n="comment" s={16} />{p.c} تعليق</button><button onClick={() => toast.show('تمت المشاركة')}><Ico n="share" s={16} />مشاركة</button></div>
                            </div>
                        </article>
                    ))}
                </div>
            </>)}
            {tab === 'search' && (<>
                <header className="rd-hd"><div className="rd-search"><Ico n="search" s={16} /><input placeholder="ابحث في Reddit" aria-label="بحث في Reddit" /></div></header>
                <div className="ap2-body">
                    {['r/saudi', 'r/الرياض', 'r/GTA', 'r/Kick', 'r/العلا', 'r/تقنية'].map((s, i) => <div key={s} className="rd-com"><P1Avatar name={s.slice(2, 3)} from={['#f59e0b', '#0ea5e9', '#22c55e', '#ef4444', '#8b5cf6', '#14b8a6'][i]} to="#111827" size={42} /><div><b>{s}</b><small>{(120 + i * 37) + 'K'} عضو</small></div><span className="ap2-btn">انضم</span></div>)}
                </div>
            </>)}
            {tab === 'create' && (
                <div className="ap2-body">
                    <header className="rd-hd"><span>إنشاء منشور</span><button aria-label="إغلاق" onClick={() => setTab('home')}><Ico n="x" s={20} /></button></header>
                    <div className="rd-compts">{['نص', 'صورة', 'رابط', 'استفتاء'].map((c, i) => <span key={c} className={`ap2-btn${i === 0 ? ' on' : ''}`}>{c}</span>)}</div>
                    <div className="rd-form"><input placeholder="العنوان" aria-label="العنوان" /><textarea rows={5} placeholder="اكتب نص المنشور" aria-label="النص" /><button className="ap2-pill" onClick={() => { toast.show('تم النشر'); setTab('home'); }}>نشر</button></div>
                </div>
            )}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'create', l: 'إنشاء', icon: 'plusc' }, { k: 'inbox', l: 'الوارد', icon: 'message' }]} value={tab} onChange={k => k === 'inbox' ? toast.show('لا رسائل جديدة') : setTab(k)} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   13) Pinterest — Pexels infinite feed + Arabic/English search
   ===================================================================== */
export { PinterestApp } from './P2Pinterest';
