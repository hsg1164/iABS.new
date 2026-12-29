import React, { useMemo, useState } from 'react';
import { AppDef, APPS, AppIcon } from './apps';

export type ScreenProps = { app: AppDef; now: Date };

/* ---------------- Small line icon set ---------------- */
const ICONS: Record<string, string> = {
    home: 'M3 10.6 12 3l9 7.6V21h-6v-6H9v6H3z',
    search: 'M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z',
    comment: 'M21 11.5a8.4 8.4 0 0 1-8.5 8.3H7l-4 2.7V11.5A8.4 8.4 0 0 1 11.5 3h1A8.4 8.4 0 0 1 21 11.5z',
    send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
    bookmark: 'M6 3h12v18l-6-4.2L6 21z',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    user: 'M20 21a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
    bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 21a2 2 0 0 0 3.4 0',
    cart: 'M6 6h15l-1.5 9h-12zM6 6 5 2H2M9 20a1 1 0 1 0 0 .1M18 20a1 1 0 1 0 0 .1',
    bag: 'M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2',
    menu: 'M4 7h16M4 12h16M4 17h16',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
    compass: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z',
    camera: 'M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11H3V8a1 1 0 0 1 1-1zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
    video: 'M23 7l-7 5 7 5zM14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z',
    mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8',
    settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z',
    back: 'M15 18l-6-6 6-6',
    chevron: 'M9 18l6-6-6-6',
    down: 'M6 9l6 6 6-6',
    check: 'M20 6 9 17l-5-5',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
    location: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
    wallet: 'M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7H5a2 2 0 0 1-2-2zM16 13h2',
    gift: 'M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7S9 7 7.5 5.5 8 2 10 2s2 5 2 5zM12 7s3 0 4.5-1.5S16 2 14 2s-2 5-2 5z',
    map: 'M1 6l7-3 8 3 7-3v15l-7 3-8-3-7 3zM8 3v15M16 6v15',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    folder: 'M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
    lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z',
    flash: 'M13 2 4 14h7l-1 8 9-12h-7z',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    volume: 'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.8 5.2a9.5 9.5 0 0 1 0 13.6',
    calendar: 'M4 5h16v16H4zM16 3v4M8 3v4M4 10h16',
    mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
    trash: 'M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6',
    briefcase: 'M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18',
    download: 'M12 3v12M7 11l5 5 5-5M4 21h16',
    record: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
    globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z',
    eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    close: 'M6 6l12 12M18 6 6 18',
    filter: 'M3 5h18l-7 8v6l-4 2v-8z',
    plane: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
    wifi: 'M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01',
    bluetooth: 'M6.5 6.5l11 11L12 23V1l5.5 5.5-11 11',
    none: '',
};
const FILLED = new Set(['home', 'heart', 'play', 'star', 'bookmark', 'flash', 'record', 'send', 'pause']);

export const Ico: React.FC<{ n: string; s?: number; className?: string; style?: React.CSSProperties; filled?: boolean }> = ({ n, s = 22, className, style, filled }) => {
    const filledNow = filled ?? FILLED.has(n);
    let d = ICONS[n] ?? '';
    if (n === 'play') d = 'M7 4v16l13-8z';
    if (n === 'pause') d = 'M7 4h4v16H7zM14 4h4v16h-4z';
    if (n === 'more') return (<svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor" /><circle cx="12" cy="12" r="1.8" fill="currentColor" /><circle cx="19" cy="12" r="1.8" fill="currentColor" /></svg>);
    if (n === 'verified') return (<svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true"><path d="M12 1.8l2.5 2 3.2-.2 1 3 2.7 1.8-1 3.1 1 3.1-2.7 1.8-1 3-3.2-.2-2.5 2-2.5-2-3.2.2-1-3L3.6 16l1-3.1-1-3.1 2.7-1.8 1-3 3.2.2z" fill="#1d9bf0" /><path d="M8 12.2l2.7 2.7 5.3-5.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
    if (n === 'dots9') return (<svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">{Array.from({ length: 9 }).map((_, i) => <circle key={i} cx={5 + (i % 3) * 7} cy={5 + Math.floor(i / 3) * 7} r="1.6" fill="currentColor" />)}</svg>);
    return (
        <svg width={s} height={s} viewBox="0 0 24 24" className={className} style={style} fill={filledNow ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filledNow ? 0.8 : 1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={d} />
        </svg>
    );
};

/* ---------------- Shared atoms ---------------- */
export const Av: React.FC<{ name?: string; from?: string; to?: string; size?: number; ring?: boolean; img?: string; emoji?: string }> = ({ name, from = '#5b8cff', to = '#8e5bff', size = 42, ring, img, emoji }) => (
    <span className={`aspv-av${ring ? ' has-ring' : ''}`} style={{ width: size, height: size, background: img ? undefined : `linear-gradient(140deg, ${from}, ${to})`, fontSize: size * 0.38 }}>
        {img ? <img src={img} alt="" /> : emoji ? <span style={{ fontSize: size * 0.5 }}>{emoji}</span> : <b>{name || 'AS'}</b>}
    </span>
);

export const Stars: React.FC<{ v?: string; color?: string }> = ({ v = '4.8', color = '#ffb400' }) => (
    <span className="aspv-stars" style={{ color }}><Ico n="star" s={11} /> {v}</span>
);

export const BottomNav: React.FC<{ items: { icon: string; label: string; active?: boolean }[]; accent: string; dark?: boolean; bg?: string }> = ({ items, accent, dark, bg }) => (
    <div className={`aspv-bottomnav${dark ? ' is-dark' : ''}`} style={{ background: bg }}>
        {items.map(it => (
            <span key={it.label} className={`aspv-bn-item${it.active ? ' is-on' : ''}`} style={it.active ? { color: accent } : undefined}>
                <Ico n={it.icon} s={21} />
                <em>{it.label}</em>
            </span>
        ))}
    </div>
);

export const Ph: React.FC<{ g: string; className?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ g, className, children, style }) => (
    <div className={`aspv-ph ${className || ''}`} style={{ background: g, ...style }}>{children}</div>
);

const GRADS = [
    'linear-gradient(135deg,#ff512f,#dd2476)',
    'linear-gradient(135deg,#1e3c72,#2a5298)',
    'linear-gradient(135deg,#0f2027,#2c5364)',
    'linear-gradient(135deg,#f7971e,#ffd200)',
    'linear-gradient(135deg,#11998e,#38ef7d)',
    'linear-gradient(135deg,#8e2de2,#4a00e0)',
    'linear-gradient(135deg,#ee0979,#ff6a00)',
    'linear-gradient(135deg,#00b4db,#0083b0)',
    'linear-gradient(135deg,#232526,#414345)',
    'linear-gradient(135deg,#c31432,#240b36)',
    'linear-gradient(135deg,#56ab2f,#a8e063)',
    'linear-gradient(135deg,#f953c6,#b91d73)',
];

/* =====================================================================
   CHAT APPS
   ===================================================================== */
type ChatVariant = { headerBg: string; accent: string; text: string; title: string; border: string; bodyBg: string; sub: string; pillBg: string; };
export const ChatListScreen: React.FC<ScreenProps & { variant: 'whatsapp' | 'telegram' | 'messages' | 'messenger' }> = ({ app, variant, now }) => {
    const cfg: Record<string, ChatVariant> = {
        whatsapp: { headerBg: '#1f2c34', accent: '#25d366', text: '#e9edef', title: 'WhatsApp', border: 'rgba(255,255,255,.06)', bodyBg: '#0b141a', sub: '#8696a0', pillBg: '#202c33' },
        telegram: { headerBg: '#1c2733', accent: '#2aabee', text: '#f5f5f5', title: 'Telegram', border: 'rgba(255,255,255,.06)', bodyBg: '#0e1621', sub: '#7f91a4', pillBg: '#17212b' },
        messages: { headerBg: '#0b0b0d', accent: '#34c759', text: '#ffffff', title: 'Messages', border: 'rgba(255,255,255,.07)', bodyBg: '#000000', sub: '#8e8e93', pillBg: '#1c1c1e' },
        messenger: { headerBg: '#0b0b0f', accent: '#0084ff', text: '#ffffff', title: 'Chats', border: 'rgba(255,255,255,.07)', bodyBg: '#000000', sub: '#8e8e93', pillBg: '#1c1c1e' },
    };
    const c = cfg[variant];
    const chats = [
        { name: 'أبو سعد', msg: 'تم التفعيل ✅ نشوفك بالبث', time: '10:42', unread: 3, g: ['#ff9966', '#ff5e62'], tag: 'iABS' },
        { name: 'شباب الكيك 🎮', msg: 'خالد: البث بدأ يا شباب ادخلوا', time: '10:38', unread: 12, g: ['#43cea2', '#185a9d'], tag: 'مجموعة' },
        { name: 'العائلة', msg: 'ماما: تعال تغدى قبل البث', time: '09:55', unread: 2, g: ['#f7971e', '#ffd200'], tag: 'العائلة' },
        { name: 'فريق iABS', msg: 'محمد: جهزت التصميم الجديد للجوال', time: 'أمس', unread: 0, g: ['#8e2de2', '#4a00e0'], tag: 'عمل' },
        { name: 'KICK Partners', msg: 'Congrats! Your payout is on the way', time: 'أمس', unread: 0, g: ['#53fc18', '#127a1b'], tag: 'Kick' },
        { name: 'نورة', msg: 'شفت التصميم؟ صراحة إبداع 🔥', time: 'أمس', unread: 0, g: ['#ff5f9e', '#c9184a'], tag: '' },
        { name: 'طلبات الرياض', msg: 'طلبك #82931 في الطريق 🛵', time: 'أمس', unread: 0, g: ['#ff8008', '#ffc837'], tag: '' },
    ];
    return (
        <div className="aspv-page" style={{ background: c.bodyBg, color: c.text }}>
            <div style={{ background: c.headerBg, paddingTop: 58, paddingBottom: 10, borderBottom: `1px solid ${c.border}` }}>
                <div className="aspv-wa-top">
                    <div className="aspv-wa-title">
                        {variant === 'messenger' && <Av name="AS" size={34} from="#0084ff" to="#a033ff" />}
                        {variant === 'messages' && <span className="aspv-wa-edit">تعديل</span>}
                        <h1 style={{ color: variant === 'messages' ? c.accent : c.text }}>{c.title}</h1>
                        {variant === 'whatsapp' && <span className="aspv-wa-badge">٣</span>}
                    </div>
                    <div className="aspv-wa-actions" style={{ color: c.accent }}>
                        {variant === 'whatsapp' && <><Ico n="camera" s={21} /><Ico n="search" s={21} /><Ico n="more" s={21} /></>}
                        {variant === 'telegram' && <><Ico n="search" s={21} /><Ico n="more" s={21} /></>}
                        {variant === 'messages' && <Ico n="edit" s={22} />}
                        {variant === 'messenger' && <><Ico n="camera" s={22} /><Ico n="edit" s={22} /></>}
                    </div>
                </div>
                {variant === 'whatsapp' && (
                    <div className="aspv-wa-tabs">
                        {['الكل', 'غير مقروءة', 'المفضلة'].map((t, i) => <span key={t} className={i === 0 ? 'is-on' : ''} style={i === 0 ? { background: c.pillBg, color: c.accent } : { color: c.sub }}>{t}{i === 0 ? ' ٣' : ''}</span>)}
                    </div>
                )}
                {variant === 'telegram' && (
                    <div className="aspv-wa-tabs">
                        {['الكل', 'شخصية', 'مجموعات', 'قنوات'].map((t, i) => <span key={t} className={i === 0 ? 'is-on' : ''} style={i === 0 ? { background: c.pillBg, color: c.accent } : { color: c.sub }}>{t}</span>)}
                    </div>
                )}
                {(variant === 'messages' || variant === 'messenger') && (
                    <div className="aspv-wa-search" style={{ background: c.pillBg, color: c.sub }}>
                        {(variant === 'messenger') && <div className="aspv-mn-notes">
                            {['أنا', 'محمد', 'خالد', 'نورة', 'فريق'].map((n, i) => <span key={n}><Av name={n} size={44} from={['#0084ff', '#ff5e62', '#8e2de2', '#f7971e', '#11998e'][i]} to={['#a033ff', '#ff9966', '#4a00e0', '#ffd200', '#38ef7d'][i]} ring /><em>{n}</em></span>)}
                        </div>}
                        <Ico n="search" s={15} /><span>{variant === 'messages' ? 'بحث في الرسائل' : 'بحث'}</span>
                    </div>
                )}
            </div>
            <div className="aspv-chat-list" style={{ paddingBottom: 90 }}>
                {variant === 'whatsapp' && (
                    <div className="aspv-wa-archive" style={{ color: c.sub }}>
                        <Ico n="folder" s={18} /><span>المؤرشفة</span><b style={{ color: c.accent }}>٢</b>
                    </div>
                )}
                {chats.slice(0, variant === 'messages' ? 6 : 7).map((ch, i) => (
                    <div key={ch.name} className="aspv-chat-row" style={{ borderColor: c.border }}>
                        <Av name={ch.name.slice(0, 2)} from={ch.g[0]} to={ch.g[1]} size={48} />
                        <div className="aspv-chat-mid">
                            <div className="aspv-chat-top"><b style={{ color: c.text }}>{ch.name}</b><time style={{ color: ch.unread ? c.accent : c.sub }}>{ch.time}</time></div>
                            <div className="aspv-chat-bottom">
                                <p style={{ color: ch.unread ? (variant === 'whatsapp' ? '#e9edef' : c.text) : c.sub }}>{ch.msg}</p>
                                {ch.unread > 0 && <span className="aspv-unread" style={{ background: c.accent, color: variant === 'whatsapp' ? '#04251a' : '#fff' }}>{ch.unread > 9 ? '+9' : ch.unread}</span>}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <BottomNav dark bg={variant === 'messages' || variant === 'messenger' ? '#0b0b0d' : c.headerBg} accent={c.accent} items={variant === 'messages'
                ? [{ icon: 'comment', label: 'الرسائل', active: true }, { icon: 'phone', label: 'الاتصال' }, { icon: 'user', label: 'جهات الاتصال' }]
                : [{ icon: 'comment', label: 'الدردشات', active: true }, { icon: 'user', label: 'الأشخاص' }, { icon: 'compass', label: 'القصص' }, { icon: 'phone', label: 'المكالمات' }]} />
        </div>
    );
};

const DiscordScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const servers = ['iA', 'K', 'X', 'G', 'M'];
    const msgs = [
        { n: 'محمد', c: '#ff6b6b', t: '10:31', m: 'السلام عليكم، البث اليوم الساعة ٩ 🔥', g: ['#ff9966', '#ff5e62'] },
        { n: 'Kick Bot', c: '#53fc18', t: '10:32', m: 'iABS is now LIVE on Kick! Watch now → kick.com/iabs', g: ['#53fc18', '#0d7a1c'], bot: true },
        { n: 'أبو سعد', c: '#f7b955', t: '10:34', m: 'جهزتوا القهوة؟ 😂', g: ['#f7971e', '#ffd200'] },
        { n: 'خالد', c: '#7aa2ff', t: '10:35', m: 'جاهزين، بس لا تطول علينا', g: ['#43cea2', '#185a9d'] },
        { n: 'نورة', c: '#ff8cc8', t: '10:36', m: 'التصميم الجديد للجوال طالع جنان 👀', g: ['#ff5f9e', '#c9184a'] },
    ];
    return (
        <div className="aspv-page aspv-discord" style={{ background: '#313338', color: '#f2f3f5' }}>
            <div className="aspv-dc-body">
                <aside className="aspv-dc-servers">
                    <div className="aspv-dc-rail-dot" style={{ background: '#5865f2' }}>D</div>
                    <span className="aspv-dc-sep" />
                    {servers.map((s, i) => <div key={s} className="aspv-dc-rail-dot" style={{ background: GRADS[i + 1] }}>{s}</div>)}
                    <div className="aspv-dc-rail-dot aspv-dc-add"><Ico n="plus" s={18} /></div>
                </aside>
                <div className="aspv-dc-main">
                    <div className="aspv-dc-top">
                        <div><b># general</b><span><i /> 128 متصل الآن</span></div>
                        <div className="aspv-dc-top-ic"><Ico n="bell" s={19} /><Ico n="search" s={19} /></div>
                    </div>
                    <div className="aspv-dc-msgs">
                        <div className="aspv-dc-welcome"><div className="aspv-dc-hash">#</div><h3>مرحباً بك في general</h3><p>هذه بداية قناة #general</p></div>
                        {msgs.map((m, i) => (
                            <div key={i} className="aspv-dc-msg">
                                <Av name={m.n.slice(0, 2)} from={m.g[0]} to={m.g[1]} size={38} />
                                <div>
                                    <div className="aspv-dc-meta"><b style={{ color: m.c }}>{m.n}</b>{m.bot && <em>BOT</em>}<time>{m.t}</time></div>
                                    <p>{m.m}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="aspv-dc-input"><Ico n="plus" s={18} /><span>راسل #general</span><Ico n="gift" s={18} /></div>
                </div>
            </div>
        </div>
    );
};

const SnapchatScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const friends = [
        { n: 'أبو سعد', s: 'أرسل لك لقطة 👻', t: 'الآن', g: ['#ff9966', '#ff5e62'], streak: '🔥 48' },
        { n: 'محمد', s: 'شاهد الستوري', t: '2 د', g: ['#43cea2', '#185a9d'], streak: '🔥 21' },
        { n: 'نورة', s: 'ردت على قصتك 💬', t: '5 د', g: ['#ff5f9e', '#c9184a'], streak: '🔥 12' },
        { n: 'فريق iABS', s: 'جديد من iABS', t: '12 د', g: ['#8e2de2', '#4a00e0'], streak: '' },
        { n: 'خالد', s: 'أرسل لك صورة', t: 'أمس', g: ['#f7971e', '#ffd200'], streak: '🔥 7' },
    ];
    return (
        <div className="aspv-page" style={{ background: '#fffc00', color: '#111' }}>
            <div style={{ background: '#fffc00', paddingTop: 58 }}>
                <div className="aspv-snap-top">
                    <Av name="AS" size={38} from="#ff9966" to="#ff5e62" />
                    <div className="aspv-snap-search"><Ico n="search" s={17} /> بحث</div>
                    <Ico n="camera" s={24} /><Ico n="comment" s={24} />
                </div>
            </div>
            <div className="aspv-snap-sheet">
                <div className="aspv-snap-cards">
                    <div className="aspv-snap-card" style={{ background: 'linear-gradient(150deg,#8e2de2,#4a00e0)' }}>
                        <div className="aspv-snap-card-top"><Ico n="camera" s={18} /><span>قصتي</span></div>
                        <div className="aspv-snap-avatar"><Av name="AS" size={54} from="#ff9966" to="#ff5e62" /></div>
                        <p>شارك لحظة</p>
                    </div>
                    <div className="aspv-snap-card" style={{ background: 'linear-gradient(150deg,#fa709a,#fee140)' }}>
                        <div className="aspv-snap-card-top"><span className="aspv-snap-live">LIVE</span><span>iABS</span></div>
                        <p style={{ fontSize: 15, fontWeight: 800, marginTop: 46 }}>بث مباشر<br />على كيك 🎮</p>
                        <span className="aspv-snap-watch">شاهد الآن</span>
                    </div>
                    <div className="aspv-snap-card" style={{ background: 'linear-gradient(150deg,#11998e,#38ef7d)' }}>
                        <div className="aspv-snap-card-top"><Ico n="map" s={18} /><span>خريطة السناب</span></div>
                        <p style={{ fontSize: 15, fontWeight: 800, marginTop: 46 }}>أصدقاء قريبون<br />في الرياض</p>
                        <span className="aspv-snap-watch">استكشف</span>
                    </div>
                </div>
                <div className="aspv-snap-list">
                    {friends.map(f => (
                        <div key={f.n} className="aspv-snap-row">
                            <Av name={f.n.slice(0, 2)} from={f.g[0]} to={f.g[1]} size={48} />
                            <div><b>{f.n}</b><p>{f.s}</p></div>
                            <div className="aspv-snap-end"><small>{f.streak}</small><time>{f.t}</time></div>
                        </div>
                    ))}
                </div>
            </div>
            <BottomNav bg="#fffc00" accent="#111" items={[{ icon: 'camera', label: 'الكاميرا', active: true }, { icon: 'comment', label: 'الدردشة' }, { icon: 'map', label: 'الخريطة' }, { icon: 'compass', label: 'الاكتشاف' }, { icon: 'user', label: 'الملف' }]} />
        </div>
    );
};

/* =====================================================================
   SOCIAL FEEDS
   ===================================================================== */
const StoryRow: React.FC<{ names: string[]; ring?: string }> = ({ names, ring = 'linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)' }) => (
    <div className="aspv-stories">
        {names.map((n, i) => (
            <span key={n} className="aspv-story">
                <span className="aspv-story-ring" style={{ background: i === 0 ? '#333' : ring }}>
                    <span><Av name={n.slice(0, 2)} from={['#ff9966', '#8e2de2', '#43cea2', '#f7971e', '#ff5f9e', '#00b4db'][i % 6]} to={['#ff5e62', '#4a00e0', '#185a9d', '#ffd200', '#c9184a', '#0083b0'][i % 6]} size={48} /></span>
                </span>
                <em>{n}</em>
            </span>
        ))}
    </div>
);

const InstagramScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
        <div className="aspv-ig-top" style={{ paddingTop: 58 }}>
            <span className="aspv-ig-logo">Instagram</span>
            <span className="aspv-ig-actions"><Ico n="heart" s={24} /><span className="aspv-dot" /><Ico n="send" s={23} /></span>
        </div>
        <StoryRow names={['قصتك', 'iABS', 'أبو سعد', 'Kick', 'الرياض', 'Gaming']} />
        <div className="aspv-ig-post">
            <div className="aspv-post-head">
                <Av name="iA" size={38} from="#f7971e" to="#ff2d55" ring />
                <div><b>iabsq <Ico n="verified" s={14} /></b><small>الرياض، المملكة العربية السعودية</small></div>
                <Ico n="more" s={20} />
            </div>
            <Ph g="linear-gradient(140deg,#0f0c29,#302b63 45%,#ff2d55 130%)" className="aspv-ig-media">
                <span className="aspv-live-chip">LIVE • KICK</span>
                <div className="aspv-ig-media-txt"><b>iABS</b><span>الليلة ٩ مساءً<br />بث مباشر على كيك</span></div>
                <span className="aspv-ig-play"><Ico n="play" s={20} /></span>
            </Ph>
            <div className="aspv-post-actions">
                <span><Ico n="heart" s={24} style={{ color: '#ff3040' }} /><Ico n="comment" s={23} /><Ico n="send" s={23} /></span>
                <Ico n="bookmark" s={23} />
            </div>
            <div className="aspv-ig-likes">12,840 تسجيل إعجاب</div>
            <p className="aspv-ig-cap"><b>iabsq</b> بث جديد الليلة على كيك 🎮 لا تفوتون التفاصيل في الستوري.</p>
            <small className="aspv-ig-comments">عرض جميع التعليقات الـ 342</small>
        </div>
        <BottomNav dark bg="#000" accent="#fff" items={[{ icon: 'home', label: '', active: true }, { icon: 'search', label: '' }, { icon: 'play', label: '' }, { icon: 'bag', label: '' }, { icon: 'user', label: '' }]} />
    </div>
);

const XScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const posts = [
        { n: 'iABS', h: '@iabsq', t: '2 س', v: true, txt: 'بث اليوم على كيك 🔥\nالموضوع: جوال أبو سعد — تصميم كامل للواجهة والساعة الحقيقية بتوقيت الرياض.\n\nمن يجي؟ 👇', media: GRADS[0], stats: ['1,284', '342', '8,912', '122K'] },
        { n: 'KICK', h: '@KickStreaming', t: '4 س', v: true, txt: 'The stream is heating up. Watch @iabsq live now on Kick.', media: '', stats: ['412', '86', '3,204', '48K'] },
        { n: 'محمد', h: '@mohmd505_', t: '5 س', v: false, txt: 'صار لي ساعة أطالع التصميم الجديد… ما شاء الله تبارك الله 👏', media: '', stats: ['96', '12', '742', '9,840'] },
    ];
    return (
        <div className="aspv-page" style={{ background: '#000', color: '#e7e9ea' }}>
            <div className="aspv-x-top" style={{ paddingTop: 56 }}>
                <Av name="AS" size={32} from="#ff9966" to="#ff5e62" />
                <div className="aspv-x-tabs"><b>لك</b><span>المتابَعون</span></div>
                <Ico n="settings" s={21} />
            </div>
            <div className="aspv-x-feed">
                {posts.map((p, i) => (
                    <div key={i} className="aspv-x-post">
                        <Av name={p.n.slice(0, 2)} from={['#1d9bf0', '#53fc18', '#ff9966'][i]} to={['#8e2de2', '#0d7a1c', '#ff5e62'][i]} size={40} />
                        <div className="aspv-x-body">
                            <div className="aspv-x-meta"><b>{p.n} {p.v && <Ico n="verified" s={15} />}</b><span>{p.h} · {p.t}</span><Ico n="more" s={17} /></div>
                            <p style={{ whiteSpace: 'pre-line' }}>{p.txt}</p>
                            {p.media && <Ph g={p.media} className="aspv-x-media"><span className="aspv-live-chip">LIVE NOW</span><b>جوال أبو سعد</b></Ph>}
                            <div className="aspv-x-actions">
                                <span><Ico n="comment" s={18} />{p.stats[0]}</span>
                                <span><Ico n="compass" s={18} />{p.stats[1]}</span>
                                <span className="is-liked"><Ico n="heart" s={18} />{p.stats[2]}</span>
                                <span><Ico n="send" s={18} />{p.stats[3]}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <button className="aspv-fab" style={{ background: '#1d9bf0' }}><Ico n="edit" s={22} /></button>
            <BottomNav dark bg="#000" accent="#fff" items={[{ icon: 'home', label: '', active: true }, { icon: 'search', label: '' }, { icon: 'grid', label: '' }, { icon: 'bell', label: '' }, { icon: 'mail', label: '' }]} />
        </div>
    );
};

const TikTokScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page aspv-tiktok" style={{ color: '#fff' }}>
        <div className="aspv-tt-video">
            <div className="aspv-tt-orb" style={{ background: 'radial-gradient(circle at 30% 30%,#25f4ee,#000 70%)' }} />
            <div className="aspv-tt-orb aspv-tt-orb2" style={{ background: 'radial-gradient(circle at 30% 30%,#fe2c55,#000 70%)' }} />
            <div className="aspv-tt-caption">
                <h2>جربت أسوي واجهة<br />آيفون كاملة بالويب 🤯</h2>
                <p>#iABS #كيك #تصميم #برمجة</p>
            </div>
        </div>
        <div className="aspv-tt-top" style={{ paddingTop: 58 }}>
            <span className="aspv-tt-live"><Ico n="video" s={15} /> LIVE</span>
            <div className="aspv-tt-tabs"><span>متابعون</span><b>لك</b></div>
            <Ico n="search" s={22} />
        </div>
        <div className="aspv-tt-rail">
            <div className="aspv-tt-rail-av"><Av name="iA" size={44} from="#f7971e" to="#ff2d55" /><i><Ico n="plus" s={12} /></i></div>
            <span><Ico n="heart" s={32} style={{ color: '#fe2c55' }} /><em>128.4K</em></span>
            <span><Ico n="comment" s={30} /><em>2,340</em></span>
            <span><Ico n="bookmark" s={29} /><em>8,912</em></span>
            <span><Ico n="send" s={29} /><em>شارك</em></span>
            <div className="aspv-tt-disc"><span style={{ background: 'linear-gradient(135deg,#25f4ee,#fe2c55)' }} /></div>
        </div>
        <div className="aspv-tt-bottom">
            <b>@iabsq</b>
            <p>جربت أسوي واجهة آيفون 18 كاملة… وش رايكم؟ 👀 <span>المزيد</span></p>
            <div className="aspv-tt-music"><Ico n="music" s={14} /><div><span>Original Sound — iABS · صوت أصلي</span></div></div>
        </div>
        <BottomNav dark bg="#000" accent="#fff" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'user', label: 'الأصدقاء' }, { icon: 'plus', label: '' }, { icon: 'mail', label: 'الرسائل' }, { icon: 'user', label: 'الملف' }]} />
    </div>
);

const ThreadsScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
        <div className="aspv-th-top" style={{ paddingTop: 58 }}><b>Threads</b><Ico n="plus" s={24} /></div>
        <div className="aspv-th-feed">
            {[
                { n: 'iABS', h: 'iabsq', t: '2 س', txt: 'الحين تقدر تفتح جوال أبو سعد وتتحكم فيه كامل… شاشة القفل، التطبيقات، وكل شي 🧠✨', likes: '2,841', replies: '184' },
                { n: 'نورة', h: 'noura.design', t: '3 س', txt: 'أفضل تصميم شفته هالأسبوع، التفاصيل جنان 👏', likes: '512', replies: '32' },
                { n: 'خالد', h: 'khaled_911', t: '5 س', txt: 'من اليوم صرت أفتح الكيك من الجوال الجديد 😂🔥', likes: '209', replies: '18' },
            ].map((p, i) => (
                <div key={i} className="aspv-th-post">
                    <div className="aspv-th-head"><Av name={p.n.slice(0, 2)} from={['#ff9966', '#8e2de2', '#43cea2'][i]} to={['#ff5e62', '#4a00e0', '#185a9d'][i]} size={38} /><div><b>{p.n}</b><span>{p.h} · {p.t}</span></div><Ico n="more" s={19} /></div>
                    <p>{p.txt}</p>
                    <div className="aspv-th-actions"><span><Ico n="heart" s={20} />{p.likes}</span><span><Ico n="comment" s={20} />{p.replies}</span><span><Ico n="compass" s={20} /></span><span><Ico n="send" s={20} /></span></div>
                </div>
            ))}
        </div>
        <BottomNav dark bg="#000" accent="#fff" items={[{ icon: 'home', label: '', active: true }, { icon: 'search', label: '' }, { icon: 'edit', label: '' }, { icon: 'heart', label: '' }, { icon: 'user', label: '' }]} />
    </div>
);

const FacebookScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#18191a', color: '#e4e6eb' }}>
        <div className="aspv-fb-top" style={{ paddingTop: 58 }}>
            <b style={{ color: '#1877f2', fontSize: 27, letterSpacing: -1.2, fontWeight: 900 }}>facebook</b>
            <span><Ico n="plus" s={22} /><Ico n="search" s={22} /><Ico n="send" s={22} /></span>
        </div>
        <div className="aspv-fb-tabs"><span className="is-on"><Ico n="home" s={22} /></span><span><Ico n="user" s={22} /></span><span><Ico n="video" s={22} /></span><span><Ico n="bell" s={22} /></span><span><Ico n="menu" s={22} /></span></div>
        <div className="aspv-fb-stories">
            {['قصتك', 'محمد', 'نورة', 'iABS'].map((n, i) => <div key={n} className="aspv-fb-story" style={{ background: GRADS[i + 2] }}><Av name={n.slice(0, 2)} size={36} from="#fff3" to="#0003" /><b>{n}</b></div>)}
        </div>
        <div className="aspv-fb-composer"><Av name="AS" size={36} from="#ff9966" to="#ff5e62" /><span>بم تفكر يا أبو سعد؟</span><Ico n="camera" s={21} style={{ color: '#45bd62' }} /></div>
        <div className="aspv-fb-post">
            <div className="aspv-post-head"><Av name="iA" size={38} from="#1877f2" to="#0a4fb5" /><div><b>iABS</b><small>2 س · 🌍</small></div><Ico n="more" s={20} /></div>
            <p style={{ padding: '0 14px 10px', fontSize: 13, lineHeight: 1.6 }}>الليلة بث مباشر على كيك 🎮 وش أكثر شي ودكم نشوفه في جوال أبو سعد؟</p>
            <Ph g="linear-gradient(135deg,#0a2a6b,#1877f2 55%,#53fc18)" className="aspv-fb-media"><b>iABS LIVE</b><span>الليلة ٩ مساءً</span></Ph>
            <div className="aspv-fb-stats"><span>👍❤️ 1.2K</span><span>342 تعليق · 86 مشاركة</span></div>
            <div className="aspv-fb-actions"><span><Ico n="heart" s={19} />أعجبني</span><span><Ico n="comment" s={19} />تعليق</span><span><Ico n="send" s={19} />مشاركة</span></div>
        </div>
        <BottomNav dark bg="#242526" accent="#1877f2" items={[{ icon: 'home', label: '', active: true }, { icon: 'user', label: '' }, { icon: 'video', label: '' }, { icon: 'bell', label: '' }, { icon: 'menu', label: '' }]} />
    </div>
);

const RedditScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#0b1416', color: '#e5ebee' }}>
        <div className="aspv-rd-top" style={{ paddingTop: 58 }}>
            <Av name="AS" size={34} from="#ff4500" to="#ff8718" />
            <div className="aspv-rd-search"><Ico n="search" s={17} /> بحث في Reddit</div>
            <Ico n="more" s={22} />
        </div>
        <div className="aspv-rd-chips"><b>لك</b><span>r/saudi_gaming</span><span>r/Kick</span><span>r/اليوم</span></div>
        {[
            { sub: 'r/saudi_gaming', user: 'u/AbuSaad', t: '3 س', title: 'سويت واجهة آيفون 18 كاملة داخل موقع iABS — وش رايكم؟', body: 'شاشة قفل حية، 5 صفحات تطبيقات، ومركز تحكم كامل. التصميم بالكود بدون صور جاهزة.', votes: '2.4K', c: '384', g: GRADS[0] },
            { sub: 'r/Kick', user: 'u/iabsq', t: '5 س', title: 'بث الليلة: جوال أبو سعد + تحديات مع الشات 🔥', body: '', votes: '1.1K', c: '120', g: GRADS[1] },
        ].map((p, i) => (
            <div key={i} className="aspv-rd-post">
                <div className="aspv-rd-votes"><Ico n="down" s={16} style={{ transform: 'rotate(180deg)' }} /><b>{p.votes}</b><Ico n="down" s={16} /></div>
                <div className="aspv-rd-body">
                    <small><b>{p.sub}</b> · {p.user} · {p.t}</small>
                    <h3>{p.title}</h3>
                    {p.body && <p>{p.body}</p>}
                    {p.g && i === 0 && <Ph g={p.g} className="aspv-rd-media"><b>iPhone 18</b></Ph>}
                    <div className="aspv-rd-actions"><span><Ico n="comment" s={17} />{p.c} تعليق</span><span><Ico n="send" s={17} />مشاركة</span><span><Ico n="bookmark" s={17} />حفظ</span></div>
                </div>
            </div>
        ))}
        <BottomNav dark bg="#0b1416" accent="#ff4500" items={[{ icon: 'home', label: '', active: true }, { icon: 'compass', label: '' }, { icon: 'plus', label: '' }, { icon: 'comment', label: '' }, { icon: 'user', label: '' }]} />
    </div>
);

const LinkedInScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#0f1419', color: '#e7e9ea' }}>
        <div className="aspv-li-top" style={{ paddingTop: 58 }}>
            <Av name="AS" size={34} from="#0a66c2" to="#004182" /><div className="aspv-rd-search"><Ico n="search" s={17} /> بحث</div><Ico n="mail" s={22} />
        </div>
        <div className="aspv-li-card">
            <div className="aspv-li-cover" style={{ background: 'linear-gradient(120deg,#0a66c2,#004182 60%,#53fc18)' }} />
            <div className="aspv-li-profile"><Av name="AS" size={58} from="#ff9966" to="#ff5e62" ring /><div><b>أبو سعد</b><p>صانع محتوى وبث مباشر · iABS · الرياض</p></div></div>
            <div className="aspv-li-stats"><span><b>121K</b> متابع</span><span><b>+500</b> اتصال</span><span><b>1.2K</b> إعجاب</span></div>
        </div>
        <div className="aspv-li-post">
            <div className="aspv-post-head"><Av name="iA" size={38} from="#0a66c2" to="#004182" /><div><b>iABS</b><small>صانع محتوى · 2 س</small></div><Ico n="more" s={20} /></div>
            <p style={{ padding: '0 14px 10px', fontSize: 13, lineHeight: 1.7 }}>فخور بإطلاق تجربة «جوال أبو سعد» — واجهة آيفون 18 كاملة وتفاعلية داخل موقع iABS. شكراً لكل الفريق 🙏</p>
            <Ph g="linear-gradient(135deg,#0a66c2,#00a0dc 55%,#53fc18)" className="aspv-li-media"><b>iABS · جوال أبو سعد</b></Ph>
            <div className="aspv-li-actions"><span><Ico n="heart" s={18} />1,248</span><span><Ico n="comment" s={18} />96</span><span><Ico n="send" s={18} />مشاركة</span></div>
        </div>
        <BottomNav dark bg="#0f1419" accent="#fff" items={[{ icon: 'home', label: '', active: true }, { icon: 'user', label: '' }, { icon: 'plus', label: '' }, { icon: 'bell', label: '' }, { icon: 'briefcase', label: '' }]} />
    </div>
);

const PinterestScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const pins = [
        { t: 'أفكار تصوير للبث', g: GRADS[0], h: 148 }, { t: 'تصميم غرفة ألعاب', g: GRADS[1], h: 112 },
        { t: 'خلفيات آيفون', g: GRADS[5], h: 124 }, { t: 'إضاءة مكتبية', g: GRADS[3], h: 142 },
        { t: 'قهوة مختصة', g: GRADS[7], h: 118 }, { t: 'شعارات ملهمة', g: GRADS[4], h: 138 },
    ];
    return (
        <div className="aspv-page" style={{ background: '#111', color: '#fff' }}>
            <div className="aspv-pin-top" style={{ paddingTop: 58 }}><b>Pinterest</b><div className="aspv-rd-search"><Ico n="search" s={17} /> ابحث عن أفكار</div><Ico n="bell" s={22} /></div>
            <div className="aspv-pin-chips">{['لك', 'تصميم', 'تقنية', 'ألعاب', 'ديكور', 'سفر'].map((c, i) => <span key={c} className={i === 0 ? 'is-on' : ''}>{c}</span>)}</div>
            <div className="aspv-pin-grid">
                {pins.map((p, i) => (
                    <div key={p.t} className="aspv-pin" style={{ height: p.h }}>
                        <Ph g={p.g}><div className="aspv-pin-overlay"><span><Ico n="send" s={15} /></span><Ico n="more" s={16} /></div></Ph>
                        <b>{p.t}</b>
                    </div>
                ))}
            </div>
            <BottomNav dark bg="#111" accent="#fff" items={[{ icon: 'home', label: '', active: true }, { icon: 'compass', label: '' }, { icon: 'plus', label: '' }, { icon: 'bell', label: '' }, { icon: 'user', label: '' }]} />
        </div>
    );
};

/* =====================================================================
   VIDEO / STREAMING
   ===================================================================== */
const YouTubeScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#0f0f0f', color: '#fff' }}>
        <div className="aspv-yt-top" style={{ paddingTop: 56 }}>
            <span className="aspv-yt-logo"><i><Ico n="play" s={12} /></i>YouTube<sup>SA</sup></span>
            <span><Ico n="search" s={22} /><Ico n="bell" s={22} /><Av name="AS" size={28} from="#ff9966" to="#ff5e62" /></span>
        </div>
        <div className="aspv-yt-chips">{['الكل', 'ألعاب', 'بث مباشر', 'بودكاست', 'الرياض', 'تقنية'].map((c, i) => <span key={c} className={i === 0 ? 'is-on' : ''}>{c}</span>)}</div>
        <div className="aspv-yt-card">
            <Ph g="linear-gradient(135deg,#0f0c29,#302b63 50%,#ff2d55)" className="aspv-yt-thumb">
                <span className="aspv-live-chip">● مباشر الآن</span>
                <span className="aspv-yt-dur">24:18</span>
                <div className="aspv-yt-play"><Ico n="play" s={22} /></div>
                <div className="aspv-yt-thumb-txt"><b>iABS</b><span>جوال أبو سعد — الكشف الكامل</span></div>
            </Ph>
            <div className="aspv-yt-meta">
                <Av name="iA" size={36} from="#f7971e" to="#ff2d55" />
                <div><b>بث iABS اليوم | جوال أبو سعد وإطلاق التصميم الجديد 🔥</b><span>iABS · 48 ألف مشاهدة · قبل ساعة</span></div>
                <Ico n="more" s={18} />
            </div>
        </div>
        <div className="aspv-yt-rowtitle"><b>الفيديوهات المقترحة</b><span>الكل</span></div>
        {[
            { t: 'كيف صممت واجهة آيفون 18 بالكود؟', c: 'iABS Tech', v: '12 ألف مشاهدة', d: '12:40', g: GRADS[1] },
            { t: 'أفضل 10 تطبيقات في السعودية 2026', c: 'تقنية الرياض', v: '86 ألف مشاهدة', d: '08:15', g: GRADS[3] },
            { t: 'ملخص بث الأمس | أقوى اللحظات', c: 'iABS Clips', v: '24 ألف مشاهدة', d: '18:02', g: GRADS[8] },
        ].map(v => (
            <div key={v.t} className="aspv-yt-item">
                <Ph g={v.g} className="aspv-yt-mini"><span className="aspv-yt-dur">{v.d}</span></Ph>
                <div><b>{v.t}</b><span>{v.c}</span><span>{v.v}</span></div>
                <Ico n="more" s={16} />
            </div>
        ))}
        <BottomNav dark bg="#0f0f0f" accent="#fff" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'play', label: 'Shorts' }, { icon: 'plus', label: '' }, { icon: 'mail', label: 'الاشتراكات' }, { icon: 'user', label: 'أنت' }]} />
    </div>
);

const NetflixScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
        <div className="aspv-nf-top" style={{ paddingTop: 58 }}>
            <b className="aspv-nf-logo">N</b>
            <span>الأفلام</span><span>المسلسلات</span><span>قائمتي</span>
            <Ico n="search" s={21} />
        </div>
        <div className="aspv-nf-hero" style={{ background: 'linear-gradient(160deg,#12002b,#5b0a2a 45%,#ff6a00 130%)' }}>
            <div className="aspv-nf-hero-glow" />
            <span className="aspv-nf-badge">N</span>
            <div className="aspv-nf-hero-txt">
                <small>مسلسل · TOP 10 اليوم</small>
                <h2>ظلال الرياض</h2>
                <p>في مدينة لا تنام، يبحث بطل واحد عن الحقيقة بين الماضي والمستقبل.</p>
                <div className="aspv-nf-btns"><button><Ico n="play" s={17} /> تشغيل</button><button className="ghost"><Ico n="plus" s={17} /> قائمتي</button></div>
            </div>
        </div>
        <div className="aspv-nf-section"><b>الأكثر مشاهدة اليوم</b></div>
        <div className="aspv-nf-row">
            {['#1', '#2', '#3', '#4'].map((r, i) => (
                <div key={r} className="aspv-nf-card"><span className="aspv-nf-rank">{r}</span><Ph g={[GRADS[0], GRADS[5], GRADS[1], GRADS[6]][i]}><span className="aspv-nf-cardtitle">{['ظلال الرياض', 'المهمة 18', 'خلف الكواليس', 'ليل طويل'][i]}</span></Ph></div>
            ))}
        </div>
        <div className="aspv-nf-section"><b>جديد ومميز</b></div>
        <div className="aspv-nf-wide"><Ph g="linear-gradient(120deg,#001d3d,#003566 55%,#ffc300)"><div><span className="aspv-nf-badge sm">N</span><b>خط الطويل</b><small>فيلم · 2026</small></div></Ph></div>
        <BottomNav dark bg="#000" accent="#fff" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'بحث' }, { icon: 'play', label: 'ألعاب' }, { icon: 'download', label: 'تنزيلات' }]} />
    </div>
);

const ShahidScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#070b18', color: '#fff' }}>
        <div className="aspv-sh-top" style={{ paddingTop: 58 }}>
            <b className="aspv-sh-logo">shahid</b>
            <span className="aspv-sh-tabs"><b>الرئيسية</b><span>مسلسلات</span><span>أفلام</span><span>رياضة</span></span>
            <Ico n="search" s={21} />
        </div>
        <div className="aspv-sh-hero" style={{ background: 'linear-gradient(155deg,#0b2545,#134074 45%,#00c8ff 130%)' }}>
            <div className="aspv-sh-hero-txt">
                <span className="aspv-sh-exclusive">حصرياً · شاهد الأصلية</span>
                <h2>ليالي الرياض</h2>
                <p>دراما سعودية جديدة · 8 حلقات</p>
                <div className="aspv-nf-btns"><button style={{ background: '#00c8ff', color: '#001018' }}><Ico n="play" s={17} /> شاهد الآن</button><button className="ghost"><Ico n="plus" s={17} /> قائمتي</button></div>
            </div>
        </div>
        <div className="aspv-nf-section"><b>الأكثر رواجاً</b><span>عرض الكل</span></div>
        <div className="aspv-sh-row">
            {[['طريق الملك', 'دراما', GRADS[5]], ['المهمة', 'أكشن', GRADS[0]], ['بيت الجد', 'كوميدي', GRADS[3]], ['على الهواء', 'برنامج', GRADS[7]]].map(([t, k, g]) => (
                <div key={t as string} className="aspv-sh-card"><Ph g={g as string}><span className="aspv-sh-tag">{k}</span></Ph><b>{t}</b><small>{k}</small></div>
            ))}
        </div>
        <div className="aspv-nf-section"><b>رمضان 2026</b></div>
        <div className="aspv-nf-wide"><Ph g="linear-gradient(120deg,#2b1055,#7597de 60%,#f5c542)"><div><b>مسلسلات رمضان</b><small>استعد لأقوى الأعمال</small></div></Ph></div>
        <BottomNav dark bg="#070b18" accent="#00c8ff" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'استكشف' }, { icon: 'play', label: 'قائمتي' }, { icon: 'user', label: 'حسابي' }]} />
    </div>
);

const PrimeScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#00050d', color: '#fff' }}>
        <div className="aspv-pv-top" style={{ paddingTop: 58 }}>
            <b className="aspv-pv-logo">prime video</b>
            <span><Ico n="search" s={21} /><Av name="AS" size={28} from="#00a8e1" to="#005f8a" /></span>
        </div>
        <div className="aspv-pv-chips">{['الرئيسية', 'أفلام', 'تلفزيون', 'أطفال', 'رياضة'].map((c, i) => <span key={c} className={i === 0 ? 'is-on' : ''}>{c}</span>)}</div>
        <div className="aspv-pv-hero" style={{ background: 'linear-gradient(150deg,#001427,#004e64 50%,#00a8e1 125%)' }}>
            <span className="aspv-pv-orig">Amazon Original</span>
            <h2>المحيط الأخير</h2>
            <p>مغامرة جديدة · حصرياً على Prime</p>
            <div className="aspv-nf-btns"><button style={{ background: '#fff', color: '#000' }}><Ico n="play" s={17} /> تشغيل</button><button className="ghost"><Ico n="plus" s={17} /> القائمة</button></div>
        </div>
        <div className="aspv-nf-section"><b>موصى به لك</b></div>
        <div className="aspv-pv-grid">
            {[['المهمة المستحيلة', GRADS[1]], ['ملك الصحراء', GRADS[3]], ['السرعة القصوى', GRADS[0]], ['عالم الأعماق', GRADS[7]]].map(([t, g]) => <Ph key={t as string} g={g as string}><b>{t}</b></Ph>)}
        </div>
        <BottomNav dark bg="#00050d" accent="#00a8e1" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'بحث' }, { icon: 'download', label: 'تنزيلات' }, { icon: 'user', label: 'حسابي' }]} />
    </div>
);

const TwitchScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#0e0e10', color: '#efeff1' }}>
        <div className="aspv-tw-top" style={{ paddingTop: 58 }}>
            <b className="aspv-tw-logo"><Ico n="comment" s={25} /> Twitch</b>
            <span><Ico n="heart" s={21} /><Ico n="search" s={21} /></span>
        </div>
        <div className="aspv-tw-chips">{['المتابَعون', 'مباشر', 'فيديو', 'فئات'].map((c, i) => <span key={c} className={i === 0 ? 'is-on' : ''}>{c}</span>)}</div>
        <div className="aspv-tw-hero">
            <Ph g="linear-gradient(135deg,#2a0845,#6441a5 55%,#ff2d55)">
                <span className="aspv-tw-live"><Ico n="video" s={12} /> مباشر</span>
                <span className="aspv-tw-viewers">12.4K</span>
                <div className="aspv-tw-overlay"><Av name="iA" size={42} from="#f7971e" to="#ff2d55" /><div><b>iABS</b><span>Just Chatting · العربية</span></div><span className="aspv-tw-tag">متابع</span></div>
            </Ph>
        </div>
        <div className="aspv-nf-section"><b>قنوات مباشرة مقترحة</b><span>عرض الكل</span></div>
        <div className="aspv-tw-grid">
            {[['GamerX', 'GTA V', '8.2K', GRADS[0]], ['RiyadhPlays', 'FC 26', '3.1K', GRADS[4]], ['Lulu', 'Just Chatting', '1.9K', GRADS[5]], ['ProArab', 'Valorant', '5.6K', GRADS[1]]].map(([n, c, v, g]) => (
                <div key={n as string} className="aspv-tw-card"><Ph g={g as string}><span className="aspv-tw-live sm"><Ico n="video" s={10} /> مباشر</span><span className="aspv-tw-viewers sm">{v}</span></Ph><b>{n}</b><small>{c}</small></div>
            ))}
        </div>
        <BottomNav dark bg="#0e0e10" accent="#bf94ff" items={[{ icon: 'home', label: 'متابعة', active: true }, { icon: 'compass', label: 'تصفح' }, { icon: 'video', label: 'مقاطع' }, { icon: 'user', label: 'ملفي' }]} />
    </div>
);

const KickScreen: React.FC<ScreenProps> = ({ app, now }) => (
    <div className="aspv-page" style={{ background: '#0b0e0d', color: '#fff' }}>
        <div className="aspv-kick-top" style={{ paddingTop: 58 }}>
            <b className="aspv-kick-logo"><i>K</i>ICK</b>
            <span><Ico n="search" s={21} /><Av name="AS" size={30} from="#53fc18" to="#0f7a1c" /></span>
        </div>
        <div className="aspv-kick-chips">{['مباشر الآن', 'ألعاب', 'IRL', 'رياضة', 'موسيقى'].map((c, i) => <span key={c} className={i === 0 ? 'is-on' : ''}>{c}</span>)}</div>
        <div className="aspv-kick-hero">
            <Ph g="linear-gradient(135deg,#031a09,#0f7a1c 45%,#53fc18 140%)">
                <span className="aspv-kick-live"><i /> LIVE</span>
                <span className="aspv-kick-viewers">1.2K يشاهدون</span>
                <div className="aspv-kick-hero-info"><Av name="iA" size={46} from="#f7971e" to="#ff2d55" /><div><b>iABS</b><span>Just Chatting · بث مباشر</span></div></div>
                <div className="aspv-kick-watch"><Ico n="play" s={16} /> شاهد البث</div>
            </Ph>
        </div>
        <div className="aspv-kick-section"><b>قنوات مباشرة لك</b><span>عرض الكل</span></div>
        <div className="aspv-kick-list">
            {[
                { n: 'iABS', c: 'Just Chatting', v: '1.2K', g: GRADS[0], l: 'العربية' },
                { n: 'RiyadhGamer', c: 'FC 26', v: '3.4K', g: GRADS[4], l: 'العربية' },
                { n: 'KickStars', c: 'GTA V', v: '2.8K', g: GRADS[8], l: 'English' },
                { n: 'Noura', c: 'Music', v: '890', g: GRADS[5], l: 'العربية' },
            ].map(s => (
                <div key={s.n} className="aspv-kick-row">
                    <Ph g={s.g}><span className="aspv-kick-live sm"><i /> LIVE</span><span className="aspv-kick-viewers sm">{s.v}</span></Ph>
                    <div className="aspv-kick-rowtxt"><Av name={s.n.slice(0, 2)} size={34} from="#53fc18" to="#0f7a1c" /><div><b>{s.n}</b><span>{s.c} · {s.l}</span></div><small>{s.v}</small></div>
                </div>
            ))}
        </div>
        <BottomNav dark bg="#0b0e0d" accent="#53fc18" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'compass', label: 'استكشف' }, { icon: 'video', label: 'مقاطع' }, { icon: 'user', label: 'ملفي' }]} />
    </div>
);

/* =====================================================================
   MAPS + RIDE
   ===================================================================== */
const MapArt: React.FC<{ route?: boolean; accent?: string; dark?: boolean }> = ({ route = true, accent = '#0a84ff', dark }) => (
    <svg className="aspv-map-svg" viewBox="0 0 390 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
            <linearGradient id="aspv-map-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dark ? '#1b2a25' : '#e8efea'} /><stop offset="1" stopColor={dark ? '#15211d' : '#dde9e2'} /></linearGradient>
        </defs>
        <rect width="390" height="560" fill="url(#aspv-map-bg)" />
        <path d="M-10 330 C 70 300 120 330 190 310 C 270 286 320 330 400 300 L 400 390 C 320 410 260 380 180 400 C 100 420 40 390 -10 410 Z" fill={dark ? '#1d3d5a' : '#a9d6ff'} />
        <path d="M-10 90 C 60 70 130 110 210 80 C 280 55 330 80 400 60 L 400 130 C 330 150 270 120 195 145 C 120 170 50 140 -10 160 Z" fill={dark ? '#1c3a2e' : '#bfe6c2'} />
        <path d="M40 0 C 60 80 20 160 70 240 C 100 290 90 360 60 440 C 44 490 50 530 60 560" fill="none" stroke={dark ? '#3a4a44' : '#ffffff'} strokeWidth="14" />
        <path d="M0 210 C 80 190 170 250 250 210 C 310 180 350 200 400 180" fill="none" stroke={dark ? '#3a4a44' : '#ffffff'} strokeWidth="10" />
        <path d="M270 0 C 250 70 300 140 280 210 C 260 280 320 340 300 420 C 290 480 320 520 330 560" fill="none" stroke={dark ? '#3a4a44' : '#ffffff'} strokeWidth="12" />
        <path d="M150 0 C 140 60 170 130 150 210 C 130 290 180 360 160 440 C 150 490 170 530 170 560" fill="none" stroke={dark ? '#2c3a35' : '#f7f7f2'} strokeWidth="7" />
        <path d="M0 450 C 90 430 150 470 230 450 C 300 432 350 470 400 450" fill="none" stroke={dark ? '#3a4a44' : '#ffffff'} strokeWidth="12" />
        <path d="M320 0 C 300 60 340 100 320 160 C 300 220 350 260 330 330 C 315 390 350 430 340 490" fill="none" stroke={dark ? '#2c3a35' : '#f7f7f2'} strokeWidth="6" />
        {route && <path d="M126 406 C 150 370 190 352 214 318 C 232 292 220 258 250 236 C 266 224 282 224 296 208" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" strokeDasharray="1 0" />}
        {route && <circle cx="126" cy="406" r="11" fill={accent} stroke="#fff" strokeWidth="4" />}
        {route && <circle cx="296" cy="208" r="10" fill="#ff3b30" stroke="#fff" strokeWidth="4" />}
        <text x="318" y="194" fontFamily="Tajawal,Arial" fontSize="11" fontWeight="700" fill={dark ? '#d7e7df' : '#36413c'}>الرياض</text>
        <text x="52" y="356" fontFamily="Tajawal,Arial" fontSize="10" fontWeight="700" fill={dark ? '#a9c4b8' : '#5f6f68'}>حي النرجس</text>
        <text x="270" y="438" fontFamily="Tajawal,Arial" fontSize="10" fontWeight="700" fill={dark ? '#a9c4b8' : '#5f6f68'}>طريق الملك فهد</text>
    </svg>
);

export const MapsScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const google = app.id === 'google-maps';
    const accent = google ? '#ea4335' : '#0a84ff';
    return (
        <div className="aspv-page aspv-maps" style={{ background: '#e8efea', color: '#1c1c1e' }}>
            <MapArt accent={accent} />
            <div className="aspv-map-top" style={{ paddingTop: 56 }}>
                <div className="aspv-map-search"><Ico n="search" s={18} style={{ color: accent }} /><span>ابحث هنا</span><Ico n="mic" s={18} style={{ color: '#8e8e93' }} /></div>
                <Av name="AS" size={38} from="#ff9966" to="#ff5e62" />
            </div>
            <div className="aspv-map-tools"><span><Ico n="compass" s={20} /></span><span><Ico n="location" s={20} /></span></div>
            <div className="aspv-map-sheet">
                <div className="aspv-map-handle" />
                <div className="aspv-map-title"><div><b>{google ? 'الرياض' : 'الرياض'}</b><span>المملكة العربية السعودية</span></div><span className="aspv-map-weather">☀️ 31°</span></div>
                <div className="aspv-map-chips">{['مطاعم', 'مقاهي', 'فنادق', 'محطات وقود', 'صيدليات'].map(c => <span key={c}>{c}</span>)}</div>
                <div className="aspv-map-places">
                    {[['مقهى الرمال', 'مقهى · 4.7 ★ · 1.2 كم', '☕', GRADS[3]], ['مطعم نجد', 'سعودي · 4.6 ★ · 2.1 كم', '🍛', GRADS[0]], ['بوليفارد الرياض', 'وجهة ترفيهية · 8.4 كم', '🎡', GRADS[5]]].map(([n, d, e, g], i) => (
                        <div key={n} className="aspv-map-place"><Ph g={g}><span>{e}</span></Ph><div><b>{n}</b><small>{d}</small></div>{i < 2 && <span className="aspv-map-go" style={{ color: accent }}>↗</span>}</div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const RideScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const isUber = app.id === 'uber';
    const brand = isUber ? '#ffffff' : '#00c48c';
    return (
        <div className="aspv-page aspv-ride" style={{ background: '#e8efea', color: '#111' }}>
            <MapArt accent={isUber ? '#000' : '#00c48c'} />
            <div className="aspv-ride-top" style={{ paddingTop: 58 }}>
                <b style={{ fontSize: 24, fontWeight: 900, letterSpacing: isUber ? -0.8 : -0.4, color: isUber ? '#000' : '#00a878' }}>{isUber ? 'Uber' : 'careem'}</b>
                <Av name="AS" size={34} from="#ff9966" to="#ff5e62" />
            </div>
            <div className="aspv-ride-sheet">
                <div className="aspv-map-handle" />
                <div className="aspv-ride-where"><Ico n="search" s={18} /><b>إلى أين تريد الذهاب؟</b></div>
                <div className="aspv-ride-saved">
                    <span><i style={{ background: '#e8f0ff' }}><Ico n="home" s={18} style={{ color: '#0a84ff' }} /></i>المنزل</span>
                    <span><i style={{ background: '#e9f8f1' }}><Ico n="briefcase" s={18} style={{ color: '#00a878' }} /></i>العمل</span>
                    <span><i style={{ background: '#fff2e6' }}><Ico n="plus" s={18} style={{ color: '#ff9500' }} /></i>إضافة</span>
                </div>
                <div className="aspv-ride-opts">
                    {[['Economy', '4 دقائق · 28 ر.س', '🚗'], ['Comfort', '6 دقائق · 39 ر.س', '🚙'], ['XL', '8 دقائق · 52 ر.س', '🚐']].map(([n, d, e], i) => (
                        <div key={n} className={`aspv-ride-opt${i === 0 ? ' is-on' : ''}`} style={{ borderColor: i === 0 ? (isUber ? '#000' : '#00c48c') : 'transparent' }}><span className="aspv-ride-emoji">{e}</span><div><b>{n}</b><small>{d}</small></div><b className="aspv-ride-price">{['28', '39', '52'][i]}</b></div>
                    ))}
                </div>
                <button className="aspv-ride-btn" style={{ background: isUber ? '#000' : '#00c48c', color: '#fff' }}>تأكيد {isUber ? 'UberX' : 'Careem GO'}</button>
            </div>
        </div>
    );
};

/* =====================================================================
   SHOPPING
   ===================================================================== */
const shade = (hex: string, f: number) => {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return `rgb(${r},${g},${b})`;
};

const STORE_THEME: Record<string, { word: string; promo: string; promoText: string; hero: string; heroSub: string }> = {
    amazon: { word: 'amazon', promo: 'linear-gradient(135deg,#ff9900,#ff5a00)', promoText: '#111', hero: 'تخفيضات نهاية الأسبوع', heroSub: 'خصومات تصل إلى 50% على الإلكترونيات' },
    noon: { word: 'noon', promo: 'linear-gradient(135deg,#feee00,#ffd400)', promoText: '#111', hero: 'سوبر مول أونلاين', heroSub: 'توصيل خلال ساعات — عروض حصرية' },
    shein: { word: 'SHEIN', promo: 'linear-gradient(135deg,#ff2d55,#ff6b81)', promoText: '#fff', hero: 'تشكيلة الشتاء الجديدة', heroSub: 'خصم 60% لفترة محدودة' },
    temu: { word: 'Temu', promo: 'linear-gradient(135deg,#fb7701,#ff9a3d)', promoText: '#fff', hero: 'اشترِ أكثر وادفع أقل', heroSub: 'عروض تبدأ من 1 ريال' },
    aliexpress: { word: 'AliExpress', promo: 'linear-gradient(135deg,#e62e04,#ff6a3d)', promoText: '#fff', hero: 'مهرجان العروض الكبرى', heroSub: 'شحن مجاني لاختيارات مختارة' },
    ebay: { word: 'ebay', promo: 'linear-gradient(135deg,#0064d2,#4a9bff)', promoText: '#fff', hero: 'مزادات تنتهي قريباً', heroSub: 'قطع نادرة بانتظارك' },
    etsy: { word: 'Etsy', promo: 'linear-gradient(135deg,#f1641e,#ff9f68)', promoText: '#fff', hero: 'هدايا مصنوعة بحب', heroSub: 'من ورش محلية وعالمية' },
    ikea: { word: 'IKEA', promo: 'linear-gradient(135deg,#0058a3,#ffdb00)', promoText: '#fff', hero: 'بيت أجمل بأسعار أقل', heroSub: 'تشكيلة جديدة لغرف المعيشة' },
    salla: { word: 'سلة', promo: 'linear-gradient(135deg,#00b894,#4fe0b8)', promoText: '#052e25', hero: 'متاجر سعودية موثوقة', heroSub: 'آلاف المنتجات من تجار محليين' },
};

const StoreScreen: React.FC<ScreenProps> = ({ app }) => {
    const light = !!app.statusDark;
    const cfg = STORE_THEME[app.id] || { word: app.name, promo: `linear-gradient(135deg,${app.brand},${app.accent || shade(app.brand, 0.55)})`, promoText: '#fff', hero: 'عروض اليوم', heroSub: 'تسوق أفضل المنتجات' };
    const cats = [['عروض', '⚡'], ['إلكترونيات', '🎧'], ['أزياء', '👕'], ['المنزل', '🛋️'], ['جمال', '💄']];
    const products = [['سماعات لاسلكية', '🎧', '199', '349', GRADS[1]], ['ساعة ذكية', '⌚', '449', '699', GRADS[8]], ['حذاء رياضي', '👟', '279', '399', GRADS[0]], ['عطر فاخر', '🧴', '129', '219', GRADS[5]]];
    const ink = light ? '#111' : '#fff';
    const sub = light ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.55)';
    return (
        <div className="aspv-page" style={{ background: app.bg || '#111', color: ink }}>
            <div style={{ paddingTop: 58, paddingInline: 16 }}>
                <div className="aspv-store-top">
                    <b className={`aspv-store-word aspv-store-word--${app.id}`}>{cfg.word}{app.id === 'amazon' && <svg viewBox="0 0 60 12" width="42" height="9"><path d="M2 3 C 18 12 40 12 56 4" fill="none" stroke="#ff9900" strokeWidth="2.6" strokeLinecap="round" /><path d="M52 1l5 3-4 4" fill="none" stroke="#ff9900" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>}</b>
                    <span className="aspv-store-topics"><Ico n="bell" s={21} /><span className="aspv-cart-ic"><Ico n="cart" s={22} /><i>3</i></span></span>
                </div>
                <div className="aspv-store-loc" style={{ color: sub }}><Ico n="location" s={14} /><span>التوصيل إلى <b style={{ color: ink }}>الرياض 12345</b></span><Ico n="down" s={13} /></div>
                <div className="aspv-store-search" style={{ background: light ? '#fff' : 'rgba(255,255,255,.1)' }}><Ico n="search" s={18} style={{ color: sub }} /><span style={{ color: sub }}>ابحث في {app.name}...</span><Ico n="camera" s={18} style={{ color: sub }} /></div>
            </div>
            <div className="aspv-store-cats">
                {cats.map(([n, e]) => <span key={n}><i style={{ background: light ? '#fff' : 'rgba(255,255,255,.08)' }}>{e}</i><em>{n}</em></span>)}
            </div>
            <div className="aspv-store-promo" style={{ background: cfg.promo, color: cfg.promoText }}>
                <div><small>عرض خاص</small><b>{cfg.hero}</b><p>{cfg.heroSub}</p><span>تسوق الآن <Ico n="chevron" s={13} /></span></div>
                <div className="aspv-store-promo-art">🛍️</div>
            </div>
            <div className="aspv-store-sechead"><b>الأكثر مبيعاً</b><span>عرض الكل</span></div>
            <div className="aspv-store-grid">
                {products.map(([n, e, price, old, g]) => (
                    <div key={n} className="aspv-prod" style={{ background: light ? '#fff' : 'rgba(255,255,255,.05)' }}>
                        <Ph g={g as string} className="aspv-prod-img"><span>{e}</span><i style={{ background: app.brand, color: app.id === 'noon' || app.id === 'ikea' ? '#111' : '#fff' }}>-{Math.round((1 - Number(price) / Number(old)) * 100)}%</i></Ph>
                        <b>{n}</b>
                        <div className="aspv-prod-rate"><Stars v={['4.8', '4.6', '4.7', '4.9'][products.findIndex(x => x[0] === n)]} color="#ffb400" /><small>({120 + products.findIndex(x => x[0] === n) * 37})</small></div>
                        <div className="aspv-prod-price"><b style={{ color: light ? '#111' : '#fff' }}>{price} ر.س</b><s>{old} ر.س</s><button style={{ background: app.brand, color: app.id === 'noon' ? '#111' : '#fff' }}><Ico n="plus" s={15} /></button></div>
                    </div>
                ))}
            </div>
            <div className="aspv-store-sechead"><b>قد يعجبك أيضاً</b></div>
            <div className="aspv-store-strip">
                {[['شاحن سريع 65 واط', '🔌', '89', GRADS[3]], ['حقيبة ظهر عصرية', '🎒', '149', GRADS[4]], ['مصباح مكتبي', '💡', '69', GRADS[2]]].map(([n, e, p, g]) => (
                    <div key={n} className="aspv-strip-card"><Ph g={g as string}><span>{e}</span></Ph><b>{n}</b><small>{p} ر.س</small></div>
                ))}
            </div>
            <BottomNav dark={!light} bg={light ? '#fff' : '#0d0d0d'} accent={app.id === 'noon' ? '#111' : app.brand} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'grid', label: 'الفئات' }, { icon: 'cart', label: 'السلة' }, { icon: 'user', label: 'حسابي' }]} />
        </div>
    );
};

const FOOD_CFG: Record<string, { logo: string; accent: string; cats: [string, string][]; section: string; items: string[][] }> = {
    hungerstation: { logo: 'HungerStation', accent: '#ff6b00', cats: [['برجر', '🍔'], ['بيتزا', '🍕'], ['قهوة', '☕'], ['حلويات', '🍩'], ['بقالة', '🛒']], section: 'مطاعم قريبة منك', items: [['برجر هاوس', 'برجر · وجبات سريعة', '4.8', '25-35 د', 'مجاني', '🍔', 'linear-gradient(135deg,#f7971e,#d9480f)'], ['ليموزين بيتزا', 'بيتزا · إيطالي', '4.6', '30-40 د', '5 ر.س', '🍕', 'linear-gradient(135deg,#ff512f,#dd2476)'], ['ميلان كافيه', 'قهوة · حلويات', '4.9', '15-25 د', 'مجاني', '☕', 'linear-gradient(135deg,#8e6e53,#3e2723)'], ['شاورما نجد', 'شاورما · عربي', '4.7', '20-30 د', '3 ر.س', '🌯', 'linear-gradient(135deg,#56ab2f,#a8e063)']] },
    jahez: { logo: 'جاهز', accent: '#ffd100', cats: [['وجبات', '🍱'], ['برجر', '🍔'], ['قهوة', '☕'], ['حلويات', '🍰'], ['بقالة', '🛒']], section: 'الأعلى تقييماً', items: [['جاهز برجر', 'برجر · أمريكي', '4.7', '25-35 د', 'مجاني', '🍔', 'linear-gradient(135deg,#ffd100,#ff8a00)'], ['بيت الشاورما', 'شاورما · سوري', '4.8', '20-30 د', '4 ر.س', '🌯', 'linear-gradient(135deg,#56ab2f,#2f7d1f)'], ['كافيه الساحة', 'قهوة · مخبوزات', '4.9', '15-25 د', 'مجاني', '☕', 'linear-gradient(135deg,#b06a3b,#5b3218)'], ['حلا الرمان', 'حلويات شرقية', '4.6', '30-40 د', '6 ر.س', '🍮', 'linear-gradient(135deg,#f953c6,#b91d73)']] },
    keeta: { logo: 'keeta', accent: '#ffd600', cats: [['عروض', '⚡'], ['برجر', '🍔'], ['آسيوي', '🍜'], ['صحي', '🥗'], ['حلويات', '🧁']], section: 'عروض توصيل مجاني', items: [['كينتاكي', 'دجاج مقلي · وجبات', '4.7', '25-35 د', 'مجاني', '🍗', 'linear-gradient(135deg,#e4002b,#7a0014)'], ['بوكس آسيا', 'آسيوي · نودلز', '4.6', '30-40 د', 'مجاني', '🍜', 'linear-gradient(135deg,#ff8008,#ffc837)'], ['جرين بول', 'صحي · سلطات', '4.8', '20-30 د', '5 ر.س', '🥗', 'linear-gradient(135deg,#11998e,#38ef7d)'], ['دونات تايم', 'حلويات · قهوة', '4.5', '15-25 د', 'مجاني', '🍩', 'linear-gradient(135deg,#f953c6,#ff8a65)']] },
    marsool: { logo: 'مرسول', accent: '#ffc229', cats: [['مشاوير', '🛵'], ['مطاعم', '🍔'], ['بقالة', '🛒'], ['صيدلية', '💊'], ['طرود', '📦']], section: 'أشهر المطاعم', items: [['هرفي', 'برجر · سعودي', '4.7', '25-35 د', 'مجاني', '🍔', 'linear-gradient(135deg,#ffc229,#ff7b00)'], ['ريدان', 'وجبات سريعة', '4.5', '30-40 د', '5 ر.س', '🍟', 'linear-gradient(135deg,#e52d27,#8e0e00)'], ['دوز كافيه', 'قهوة · حلى', '4.9', '20-30 د', 'مجاني', '☕', 'linear-gradient(135deg,#4e342e,#8d6e63)'], ['الطازج', 'دجاج · مشاوي', '4.6', '35-45 د', '6 ر.س', '🍗', 'linear-gradient(135deg,#f7971e,#c75100)']] },
    nana: { logo: 'نعناع', accent: '#5cbf4a', cats: [['خضار', '🥬'], ['فواكه', '🍓'], ['ألبان', '🥛'], ['مخبوزات', '🍞'], ['تنظيف', '🧼']], section: 'تموينات البيت', items: [['طماطم طازجة', 'خضار وفواكه · 1 كجم', '4.9', '20-30 د', 'مجاني', '🍅', 'linear-gradient(135deg,#ff512f,#dd2476)'], ['فراولة عضوية', 'فواكه طازجة · 500 جم', '4.8', '20-30 د', 'مجاني', '🍓', 'linear-gradient(135deg,#ff5f6d,#c9184a)'], ['حليب طازج', 'ألبان · 1 لتر', '4.7', '15-25 د', '5 ر.س', '🥛', 'linear-gradient(135deg,#4facfe,#00a6d6)'], ['خبز التوست', 'مخبوزات · طازج', '4.6', '15-25 د', 'مجاني', '🍞', 'linear-gradient(135deg,#f7b267,#c97b2a)']] },
    talabat: { logo: 'talabat', accent: '#ff5a00', cats: [['مطاعم', '🍔'], ['بقالة', '🛒'], ['صيدلية', '💊'], ['حلويات', '🍰'], ['قهوة', '☕']], section: 'مطاعم مختارة لك', items: [['ماكدونالدز', 'برجر · وجبات', '4.6', '20-30 د', 'مجاني', '🍟', 'linear-gradient(135deg,#ffc72c,#da291c)'], ['كنتاكي', 'دجاج مقلي', '4.5', '25-35 د', '5 ر.س', '🍗', 'linear-gradient(135deg,#e4002b,#7a0014)'], ['ستاربكس', 'قهوة · مشروبات', '4.8', '15-25 د', 'مجاني', '☕', 'linear-gradient(135deg,#00704a,#014d34)'], ['بيتزا هت', 'بيتزا · إيطالي', '4.4', '30-40 د', 'مجاني', '🍕', 'linear-gradient(135deg,#ee3124,#a70f07)']] },
};

const FoodScreen: React.FC<ScreenProps> = ({ app }) => {
    const cfg = FOOD_CFG[app.id] || FOOD_CFG.hungerstation;
    return (
        <div className="aspv-page" style={{ background: app.bg || '#0f0b08', color: '#fff' }}>
            <div className="aspv-food-head" style={{ paddingTop: 58 }}>
                <div><small>التوصيل إلى</small><b><Ico n="location" s={14} /> الرياض، حي النرجس <Ico n="down" s={13} /></b></div>
                <span className="aspv-food-logo" style={{ color: app.id === 'jahez' || app.id === 'marsool' || app.id === 'keeta' ? '#ffd100' : app.id === 'hungerstation' ? '#ff6b00' : app.id === 'nana' ? '#7fdb6a' : app.id === 'talabat' ? '#ff5a00' : '#fff' }}>{cfg.logo}</span>
                <Av name="AS" size={34} from="#ff9966" to="#ff5e62" />
            </div>
            <div className="aspv-food-search"><Ico n="search" s={18} /><span>ابحث عن مطعم أو طبق...</span><Ico n="filter" s={18} /></div>
            <div className="aspv-food-cats">
                {cfg.cats.map(([n, e], i) => <span key={n}><i style={{ background: i === 0 ? app.brand : 'rgba(255,255,255,.08)', color: i === 0 ? '#111' : '#fff', borderColor: i === 0 ? 'transparent' : 'rgba(255,255,255,.1)' }}>{e}</i><em>{n}</em></span>)}
            </div>
            <div className="aspv-food-promo" style={{ background: `linear-gradient(120deg, ${app.brand}, ${shade(app.brand.startsWith('#') ? app.brand : '#ffd100', 0.62)})`, color: app.id === 'jahez' || app.id === 'keeta' || app.id === 'marsool' || app.id === 'nana' ? '#0b0b0b' : '#fff' }}>
                <div><small>{app.id === 'nana' ? 'عرض الأسبوع' : 'خصم 50%'}</small><b>{app.id === 'nana' ? 'طازج كل يوم' : 'على أول طلب'}</b><p>{app.id === 'nana' ? 'قيمة التوصيل مجاناً للطلبات فوق 50 ر.س' : 'استخدم كود ABUSAD50 عند الدفع'}</p></div>
                <span>{app.id === 'nana' ? '🥬' : '🛵'}</span>
            </div>
            <div className="aspv-food-sechead"><b>{cfg.section}</b><span>عرض الكل</span></div>
            <div className="aspv-food-grid">
                {cfg.items.map(([n, d, r, t, f, e, g]) => (
                    <div key={n} className="aspv-food-card">
                        <Ph g={g}><span className="aspv-food-emoji">{e}</span><span className="aspv-food-rate" style={{ color: '#111' }}><Ico n="star" s={11} /> {r}</span><span className="aspv-food-fee" style={{ background: app.brand, color: ['jahez', 'keeta', 'marsool', 'nana'].includes(app.id) ? '#111' : '#fff' }}>{f}</span></Ph>
                        <b>{n}</b><small>{d}</small>
                        <div className="aspv-food-meta"><span><Ico n="clock" s={12} /> {t}</span><span>•</span><span>توصيل {f === 'مجاني' ? 'مجاني' : f}</span></div>
                    </div>
                ))}
            </div>
            <BottomNav dark bg="#0b0b0b" accent={app.id === 'jahez' || app.id === 'nana' ? '#7fdb6a' : app.brand} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'بحث' }, { icon: 'cart', label: 'طلباتي' }, { icon: 'wallet', label: 'المحفظة' }, { icon: 'user', label: 'حسابي' }]} />
        </div>
    );
};

/* =====================================================================
   FINANCE
   ===================================================================== */
const FinanceScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const light = !!app.statusDark;
    const ink = light ? '#15171c' : '#fff';
    const sub = light ? 'rgba(21,23,28,.5)' : 'rgba(255,255,255,.55)';
    const cardBg = light ? '#fff' : 'rgba(255,255,255,.06)';
    const isBnpl = app.id === 'tamara' || app.id === 'tabby';
    const isPaypal = app.id === 'paypal';
    const brandHex = app.brand.startsWith('#') ? app.brand : '#6c2bd9';
    const grad = `linear-gradient(135deg, ${brandHex}, ${shade(brandHex, 0.52)})`;

    const Row: React.FC<{ icon: string; title: string; sub: string; amount: string; positive?: boolean; bg: string }> = ({ icon, title, sub, amount, positive, bg }) => (
        <div className="aspv-fin-tx">
            <span className="aspv-fin-tx-ic" style={{ background: bg }}>{icon}</span>
            <div><b>{title}</b><small>{sub}</small></div>
            <b style={{ color: positive ? '#16a34a' : ink }}>{amount}</b>
        </div>
    );

    if (isBnpl) {
        return (
            <div className="aspv-page" style={{ background: app.bg, color: ink }}>
                <div className="aspv-fin-head" style={{ paddingTop: 58 }}>
                    <div><small style={{ color: sub }}>مساء الخير 👋</small><h2>أبو سعد</h2></div>
                    <Av name="AS" size={40} from={brandHex} to={shade(brandHex, 0.65)} />
                </div>
                <div className="aspv-fin-balance" style={{ background: grad, color: '#fff' }}>
                    <small>قسّم مشترياتك على 4 دفعات</small>
                    <h3 style={{ fontSize: 23, margin: '8px 0 6px' }}>بدون فوائد، بدون رسوم</h3>
                    <p style={{ opacity: 0.8, fontSize: 11 }}>تسوّق من آلاف المتاجر وادفع على راحتك</p>
                    <div className="aspv-bnpl-steps">{[1, 2, 3, 4].map((n, i) => <span key={n} className={i === 0 ? 'is-on' : ''}><i>{n === 1 ? 'اليوم' : `+${n - 1} شهر`}</i><b>{i === 0 ? '0 ر.س' : '124.75'}</b></span>)}</div>
                </div>
                <div className="aspv-fin-actions">
                    {[['تسوّق الآن', 'bag'], ['الدفعات', 'calendar'], ['المتاجر', 'grid'], ['المزيد', 'more']].map(([l, ic]) => <span key={l}><i style={{ background: `${brandHex}1f`, color: brandHex }}><Ico n={ic} s={20} /></i><em>{l}</em></span>)}
                </div>
                <div className="aspv-fin-card" style={{ background: cardBg }}>
                    <div className="aspv-fin-cardtop"><b>الدفعة القادمة</b><span>بعد 12 يوم</span></div>
                    <div className="aspv-fin-next"><div><small>إجمالي مستحق</small><b>498.00 ر.س</b></div><button style={{ background: brandHex, color: app.id === 'tabby' ? '#fff' : '#fff' }}>ادفع الآن</button></div>
                    <div className="aspv-fin-progress"><i style={{ width: '25%', background: brandHex }} /></div>
                    <div className="aspv-fin-smallsteps"><span>1 من 4 دفعات مدفوعة</span><span>124.75 ر.س / شهرياً</span></div>
                </div>
                <div className="aspv-fin-section"><b>متاجر مشهورة</b><span>عرض الكل</span></div>
                <div className="aspv-bnpl-stores">
                    {[['نون', 'n', '#feee00', '#111'], ['إتش آند إم', 'H&M', '#e50010', '#fff'], ['نمشي', 'N', '#000', '#fff'], ['آي هيرب', 'iH', '#84bd00', '#fff'], ['شي إن', 'S', '#000', '#fff']].map(([n, l, b, c]) => <span key={n}><i style={{ background: b as string, color: c as string }}>{l}</i><em>{n}</em></span>)}
                </div>
                <div className="aspv-fin-section"><b>آخر العمليات</b></div>
                <div className="aspv-fin-list" style={{ background: cardBg }}>
                    <Row icon="🛍️" title="نون" sub="قسّمت على 4 دفعات" amount="-312.00" bg="#fff7cc" />
                    <Row icon="👟" title="نمشي" sub="قسّمت على 4 دفعات" amount="-186.00" bg="#eef2ff" />
                    <Row icon="💳" title="دفعة شهر نوفمبر" sub="تم الدفع بنجاح" amount="مدفوع" positive bg="#e8f8ee" />
                </div>
                <BottomNav dark={!light} bg={light ? '#fff' : '#111'} accent={brandHex} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'bag', label: 'تسوّق' }, { icon: 'calendar', label: 'الدفعات' }, { icon: 'user', label: 'حسابي' }]} />
            </div>
        );
    }

    if (isPaypal) {
        return (
            <div className="aspv-page" style={{ background: app.bg, color: ink }}>
                <div className="aspv-fin-head" style={{ paddingTop: 58 }}>
                    <div><small style={{ color: sub }}>أهلاً بعودتك</small><h2 style={{ color: '#003087' }}>PayPal</h2></div>
                    <Av name="AS" size={40} from="#003087" to="#009cde" />
                </div>
                <div className="aspv-fin-balance" style={{ background: 'linear-gradient(135deg,#003087,#009cde)', color: '#fff' }}>
                    <small>الرصيد المتاح</small><h3>1,284.50 $</h3><p style={{ opacity: 0.8, fontSize: 11 }}>≈ 4,816.88 ر.س</p>
                    <div className="aspv-pp-btns"><button><Ico n="send" s={15} /> إرسال</button><button><Ico n="download" s={15} /> استلام</button></div>
                </div>
                <div className="aspv-fin-section"><b>آخر النشاطات</b><span>عرض الكل</span></div>
                <div className="aspv-fin-list" style={{ background: '#fff' }}>
                    <Row icon="🎮" title="Kick Streaming" sub="دفعة أرباح البث" amount="+820.00 $" positive bg="#e9f7ef" />
                    <Row icon="🛒" title="Amazon" sub="مشتريات أونلاين" amount="-64.20 $" bg="#fff3e6" />
                    <Row icon="🎁" title="تحويل من محمد" sub="هدية دعم البث" amount="+50.00 $" positive bg="#fdeef6" />
                </div>
                <div className="aspv-fin-card" style={{ background: '#fff', marginTop: 14 }}>
                    <div className="aspv-fin-cardtop"><b>بطاقاتك</b><span>إدارة</span></div>
                    <div className="aspv-fin-bankcard" style={{ background: 'linear-gradient(120deg,#003087,#0070ba)' }}><small>PayPal Cash</small><b>•••• 4821</b><span>VISA</span></div>
                </div>
                <BottomNav dark={false} bg="#fff" accent="#003087" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'send', label: 'إرسال' }, { icon: 'wallet', label: 'المحفظة' }, { icon: 'user', label: 'حسابي' }]} />
            </div>
        );
    }

    const isStc = app.id === 'stcpay';
    const tx = isStc ? [
        ['☕', 'ميلان كافيه', 'اليوم · 10:24 ص', '-24.00', false, '#f4eadf'],
        ['🛵', 'جاهز', 'اليوم · 8:15 م', '-86.50', false, '#fff4d6'],
        ['📱', 'شحن رصيد stc', 'أمس · 6:40 م', '-50.00', false, '#efe8ff'],
        ['💸', 'تحويل من محمد', 'أمس · 2:10 م', '+350.00', true, '#e7f8ee'],
    ] : [
        ['☕', 'ستاربكس', 'اليوم · 10:24 ص', '-22.00', false, '#e8f4ec'],
        ['🎮', 'كيك — اشتراك', 'اليوم · 1:12 ص', '-45.00', false, '#eaf7e6'],
        ['💸', 'تحويل من محمد', 'أمس · 9:40 م', '+500.00', true, '#e8f7ee'],
        ['🛒', 'نون', 'أمس · 6:20 م', '-312.00', false, '#fff6d8'],
        ['📱', 'stc — فاتورة الجوال', 'أمس · 12:05 م', '-120.00', false, '#efe8ff'],
    ];
    return (
        <div className="aspv-page" style={{ background: app.bg, color: ink }}>
            <div className="aspv-fin-head" style={{ paddingTop: 58 }}>
                <div><small style={{ color: sub }}>مساء الخير 👋</small><h2>أبو سعد</h2></div>
                <span className="aspv-fin-head-ic"><Ico n="bell" s={20} /><Av name="AS" size={38} from={brandHex} to={shade(brandHex, 0.65)} /></span>
            </div>
            <div className="aspv-fin-balance" style={{ background: grad, color: '#fff' }}>
                <div className="aspv-fin-bal-top"><small>{isStc ? 'رصيد المحفظة' : 'الرصيد المتاح'}</small><span><Ico n="eye" s={17} /> {isStc ? 'stc pay' : app.name}</span></div>
                <h3>{isStc ? '3,240.50' : '24,850.75'} <small>ر.س</small></h3>
                <div className="aspv-fin-bal-bottom"><span>•••• •••• •••• 4821</span><span className="aspv-fin-chip" /></div>
            </div>
            <div className="aspv-fin-actions">
                {[['تحويل', 'send'], ['سداد', 'wallet'], ['شراء', 'bag'], ['المزيد', 'grid']].map(([l, ic]) => <span key={l}><i style={{ background: `${brandHex}1a`, color: brandHex }}><Ico n={ic} s={20} /></i><em>{l}</em></span>)}
            </div>
            <div className="aspv-fin-section"><b>آخر العمليات</b><span>عرض الكل</span></div>
            <div className="aspv-fin-list" style={{ background: cardBg }}>
                {tx.map(([e, n, s, a, pos, b]) => <Row key={n as string} icon={e as string} title={n as string} sub={s as string} amount={a as string} positive={pos as boolean} bg={b as string} />)}
            </div>
            <div className="aspv-fin-card" style={{ background: cardBg, marginTop: 14 }}>
                <div className="aspv-fin-cardtop"><b>{isStc ? 'بطاقة stc pay' : 'بطاقاتي'}</b><span>إدارة</span></div>
                <div className="aspv-fin-bankcard" style={{ background: grad }}><small>{isStc ? 'stc pay' : app.name}</small><b>•••• 4821</b><span>mada</span></div>
            </div>
            <BottomNav dark={!light} bg={light ? '#fff' : '#111'} accent={brandHex} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'wallet', label: 'المحفظة' }, { icon: 'send', label: 'التحويلات' }, { icon: 'user', label: 'حسابي' }]} />
        </div>
    );
};

const CANDLES = [42, 36, 39, 30, 34, 28, 32, 24, 27, 22, 25, 18, 21, 16, 19, 13, 16, 11, 14, 9, 12, 7, 10, 5];
const TradingScreen: React.FC<ScreenProps> = ({ app }) => (
    <div className="aspv-page" style={{ background: app.bg, color: '#d1d4dc' }}>
        <div className="aspv-tv-top" style={{ paddingTop: 58 }}>
            <Av name="AS" size={32} from="#2962ff" to="#0a3fd1" />
            <div className="aspv-tv-symbol"><b>BTC / USD</b><span>Bitcoin · Crypto</span></div>
            <span><Ico n="search" s={20} /><Ico n="star" s={20} /></span>
        </div>
        <div className="aspv-tv-price"><div><h2>342,580.40</h2><span>+9,482.10 (+2.84%)</span></div><span className="aspv-tv-live">السوق مفتوح</span></div>
        <div className="aspv-tv-times">{['1د', '5د', '15د', '1س', '4س', 'يوم', 'أسبوع'].map((t, i) => <span key={t} className={i === 4 ? 'is-on' : ''}>{t}</span>)}</div>
        <div className="aspv-tv-chart" style={{ background: '#131722' }}>
            <div className="aspv-tv-gridlines">{Array.from({ length: 5 }).map((_, i) => <i key={i} />)}</div>
            <div className="aspv-tv-candles">
                {CANDLES.map((c, i) => {
                    const up = i % 3 !== 1;
                    const h = 26 + ((i * 17) % 32);
                    return <span key={i} style={{ bottom: `${c + 14}%`, height: `${h}%` }} className={up ? 'up' : 'down'}><i /></span>;
                })}
            </div>
            <svg className="aspv-tv-line" viewBox="0 0 340 140" preserveAspectRatio="none"><path d="M0 118 C 30 110 40 98 66 102 C 92 106 100 80 130 84 C 160 88 175 62 204 68 C 230 73 250 42 280 46 C 304 49 322 24 340 22" fill="none" stroke="#2962ff" strokeWidth="2" /></svg>
            <div className="aspv-tv-axis"><span>345,000</span><span>340,000</span><span>335,000</span></div>
        </div>
        <div className="aspv-tv-inds">
            {[['RSI', '61.4'], ['MACD', 'إيجابي'], ['حجم', '1.8B']].map(([a, b]) => <span key={a}><small>{a}</small><b>{b}</b></span>)}
        </div>
        <div className="aspv-tv-order">
            <div><small>شراء</small><b style={{ color: '#26a69a' }}>342,580.40</b></div>
            <div><small>بيع</small><b style={{ color: '#ef5350' }}>342,590.00</b></div>
        </div>
        <div className="aspv-tv-btns"><button style={{ background: '#26a69a' }}>شراء / LONG</button><button style={{ background: '#ef5350' }}>بيع / SHORT</button></div>
        <BottomNav dark bg="#131722" accent="#2962ff" items={[{ icon: 'home', label: 'المراقبة', active: true }, { icon: 'compass', label: 'الأسواق' }, { icon: 'edit', label: 'الأفكار' }, { icon: 'user', label: 'حسابي' }]} />
    </div>
);

/* =====================================================================
   MUSIC
   ===================================================================== */
const MUSIC_THEME: Record<string, { bg: string; brand: string; greeting: string; album: string; artist: string; g: string; playlists: [string, string, string][] }> = {
    spotify: { bg: '#121212', brand: '#1db954', greeting: 'مساء الخير', album: 'طاقة البث', artist: 'iABS · 2026', g: 'linear-gradient(135deg,#1db954,#0b3d24 60%,#04160d)', playlists: [['أفضل ما في 2026', 'قائمتك الأسبوعية', 'linear-gradient(135deg,#ff512f,#dd2476)'], ['تركيز عميق', 'لوقت البرمجة والتصميم', 'linear-gradient(135deg,#1e3c72,#2a5298)'], ['أجواء الرياض', 'ليل هادئ', 'linear-gradient(135deg,#f7971e,#ffd200)'], ['Gaming Beats', 'حماس للبث', 'linear-gradient(135deg,#8e2de2,#4a00e0)']] },
    anghami: { bg: '#0e0819', brand: '#a64dff', greeting: 'أهلاً أبو سعد', album: 'ليالي الرياض', artist: 'قوائم أنغامي', g: 'linear-gradient(135deg,#a64dff,#3b0a75 62%,#12051f)', playlists: [['أحدث الأغاني', 'جديد هذا الأسبوع', 'linear-gradient(135deg,#f953c6,#b91d73)'], ['عربي كلاسيك', 'أجمل الأغاني', 'linear-gradient(135deg,#f7971e,#c75100)'], ['لو-Fi', 'استرخاء', 'linear-gradient(135deg,#11998e,#38ef7d)'], ['Podcast عربي', 'حلقات مختارة', 'linear-gradient(135deg,#1e3c72,#2a5298)']] },
    soundcloud: { bg: '#121212', brand: '#ff5500', greeting: 'Home', album: 'Underground Mix', artist: 'SoundCloud · iABS', g: 'linear-gradient(135deg,#ff5500,#7a1c00 62%,#1a0700)', playlists: [['مكسات الليلة', 'DJ Sets', 'linear-gradient(135deg,#ff8008,#ffc837)'], ['موسيقى هادئة', 'للاسترخاء', 'linear-gradient(135deg,#4facfe,#00a6d6)'], ['راب عربي', 'ترندات', 'linear-gradient(135deg,#232526,#414345)'], ['إلكترونيك', 'طاقة عالية', 'linear-gradient(135deg,#f953c6,#b91d73)']] },
    music: { bg: '#120a0d', brand: '#fa2d48', greeting: 'استمع الآن', album: 'أفضل الأعمال', artist: 'Apple Music · iABS', g: 'linear-gradient(135deg,#fa2d48,#6b0f1f 62%,#1b0509)', playlists: [['مزيج لك', 'مختارات على ذوقك', 'linear-gradient(135deg,#fa2d48,#ff8a65)'], ['الترند في السعودية', 'الأكثر استماعاً', 'linear-gradient(135deg,#1e3c72,#2a5298)'], ['تركيز', 'موسيقى بلا كلمات', 'linear-gradient(135deg,#11998e,#38ef7d)'], ['أفضل الأعمال', 'مختارات iABS', 'linear-gradient(135deg,#8e2de2,#4a00e0)']] },
};

export const MusicScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const t = MUSIC_THEME[app.id] || MUSIC_THEME.spotify;
    const [playing, setPlaying] = useState(false);
    const apple = app.id === 'music';
    return (
        <div className="aspv-page" style={{ background: t.bg, color: '#fff' }}>
            <div className="aspv-mu-top" style={{ paddingTop: 58 }}>
                <div><small>{t.greeting}</small><b>{apple ? 'الصوت الآن' : app.name}</b></div>
                <span><Ico n="bell" s={20} /><Av name="AS" size={34} from="#ff9966" to="#ff5e62" /></span>
            </div>
            <div className="aspv-mu-hero" style={{ background: t.g }}>
                <div className="aspv-mu-cover">
                    <span className="aspv-mu-cover-ring" style={{ borderColor: t.brand }} />
                    <div><Ico n="music" s={30} /><b>iABS</b><small>LIVE SESSIONS</small></div>
                </div>
                <div className="aspv-mu-info"><small>{apple ? 'ألبوم مميز' : 'استمع الآن'}</small><h2>{t.album}</h2><p>{t.artist}</p></div>
                <div className="aspv-mu-controls">
                    <Ico n="compass" s={20} style={{ opacity: 0.7 }} />
                    <Ico n="play" s={18} style={{ opacity: 0.9, transform: 'scaleX(-1)' }} />
                    <button className="aspv-mu-play" style={{ background: t.brand, color: app.id === 'spotify' || app.id === 'music' ? '#000' : '#fff' }} onClick={() => setPlaying(p => !p)}><Ico n={playing ? 'pause' : 'play'} s={22} /></button>
                    <Ico n="play" s={18} style={{ opacity: 0.9 }} />
                    <Ico n="heart" s={20} style={{ opacity: 0.8 }} />
                </div>
                <div className="aspv-mu-progress"><i style={{ background: t.brand }} className={playing ? 'is-playing' : ''} /><span>1:24</span><span>3:48</span></div>
            </div>
            <div className="aspv-mu-section"><b>صنعت لك</b><span>الكل</span></div>
            <div className="aspv-mu-row">
                {t.playlists.map(([n, d, g]) => <div key={n} className="aspv-mu-card"><Ph g={g}><span className="aspv-mu-note"><Ico n="music" s={18} /></span></Ph><b>{n}</b><small>{d}</small></div>)}
            </div>
            <div className="aspv-mu-section"><b>الأكثر استماعاً</b></div>
            <div className="aspv-mu-tracks">
                {[['1', 'طاقة البث', 'iABS', '3:12', GRADS[0]], ['2', 'ليل الرياض', 'فنان سعودي', '4:05', GRADS[1]], ['3', 'بدون توقف', 'DJ ABS', '2:48', GRADS[5]], ['4', 'على الهواء', 'iABS', '3:30', GRADS[4]]].map(([r, n, a, d, g]) => (
                    <div key={r} className="aspv-mu-track"><span className="aspv-mu-trackno">{r}</span><Ph g={g as string} className="aspv-mu-thumb"><Ico n="play" s={13} /></Ph><div><b>{n}</b><small>{a}</small></div><span className="aspv-mu-time">{d}</span><Ico n="more" s={17} /></div>
                ))}
            </div>
            <BottomNav dark bg={t.bg} accent={t.brand} items={apple ? [{ icon: 'home', label: 'استمع', active: true }, { icon: 'search', label: 'تصفح' }, { icon: 'video', label: 'فيديو' }, { icon: 'music', label: 'المكتبة' }, { icon: 'search', label: 'بحث' }] : [{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'بحث' }, { icon: 'music', label: 'مكتبتك' }, { icon: 'plus', label: '' }]} />
        </div>
    );
};

/* =====================================================================
   AI CHAT
   ===================================================================== */
const AI_THEME: Record<string, { bg: string; brand: string; name: string; g: string; greet: string }> = {
    chatgpt: { bg: '#212121', brand: '#10a37f', name: 'ChatGPT', g: 'linear-gradient(135deg,#10a37f,#0b5c48)', greet: 'كيف أقدر أساعدك اليوم؟' },
    claude: { bg: '#262624', brand: '#d97757', name: 'Claude', g: 'linear-gradient(135deg,#d97757,#8a3f28)', greet: 'صباح الخير يا أبو سعد' },
    gemini: { bg: '#0b0b14', brand: '#8e7cff', name: 'Gemini', g: 'linear-gradient(135deg,#8e7cff,#4dd0ff 55%,#ff6ec7)', greet: 'أهلاً أبو سعد، وش نخطط اليوم؟' },
};

const AIScreen: React.FC<ScreenProps> = ({ app }) => {
    const t = AI_THEME[app.id] || AI_THEME.chatgpt;
    const [msgs, setMsgs] = useState<{ r: 'u' | 'a'; t: string }[]>([
        { r: 'u', t: 'أبغى خطة محتوى لبث الليلة على كيك 🎮' },
        { r: 'a', t: 'أكيد! هذي خطة سريعة لبث مميز:\n\n١. افتتاحية: استعرض «جوال أبو سعد» الجديد مع الشات.\n٢. فقرة تفاعلية: تحديات سريعة مع المشاهدين.\n٣. لقطة مميزة: أقلب الشاشة الرئيسية وأوريهم التطبيقات.\n٤. ختام: إعلان موعد البث القادم والجوائز.\n\nتبغى أسوي لك عناوين جذابة للبث؟' },
    ]);
    const [input, setInput] = useState('');
    const send = (text?: string) => {
        const v = (text ?? input).trim();
        if (!v) return;
        setMsgs(m => [...m, { r: 'u', t: v }, { r: 'a', t: 'فكرة ممتازة! 👌\nخلني أرتبها لك:\n• عنوان مقترح: «جوال أبو سعد — تجربة آيفون 18 كاملة».\n• اقتراح هاشتاقات: #iABS #KICK #آيفون18.\n• أفضل وقت للنشر: ٩:٣٠ مساءً بتوقيت الرياض.' }]);
        setInput('');
    };
    return (
        <div className="aspv-page aspv-ai" style={{ background: t.bg, color: '#fff' }}>
            <div className="aspv-ai-top" style={{ paddingTop: 58 }}>
                <span><Ico n="menu" s={21} /><b style={{ background: `linear-gradient(90deg,#fff,${t.brand})`, WebkitBackgroundClip: 'text', color: 'transparent' }}>{t.name}</b></span>
                <span><Ico n="plus" s={21} /><Ico n="edit" s={20} /></span>
            </div>
            <div className="aspv-ai-chat">
                <div className="aspv-ai-intro" style={{ background: t.g }}><Ico n="star" s={26} /><h2>{t.greet}</h2><p>مساعدك الذكي للبث والتصميم والأفكار</p></div>
                {msgs.map((m, i) => m.r === 'u' ? (
                    <div key={i} className="aspv-ai-bubble user" style={{ background: app.id === 'claude' ? '#3a3834' : app.id === 'gemini' ? '#1e2545' : '#2f2f2f' }}>{m.t}</div>
                ) : (
                    <div key={i} className="aspv-ai-bubble ai"><span className="aspv-ai-mark" style={{ background: t.g }}><Ico n="star" s={15} /></span><p style={{ whiteSpace: 'pre-line' }}>{m.t}</p></div>
                ))}
            </div>
            <div className="aspv-ai-suggest">
                {['أعطني عناوين للبث', 'لخّص لي الخطة', 'أفكار للتصميم'].map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}
            </div>
            <div className="aspv-ai-input"><div><span>اسأل {t.name}...</span><Ico n="mic" s={19} /></div><button onClick={() => send()} style={{ background: t.brand, color: app.id === 'claude' ? '#1b1b18' : '#fff' }}><Ico n="send" s={18} /></button></div>
        </div>
    );
};

/* =====================================================================
   BROWSER / SAFARI / GOOGLE / CHROME
   ===================================================================== */
const BrowserScreen: React.FC<ScreenProps> = ({ app }) => {
    const favs = ['google', 'youtube', 'x', 'instagram', 'whatsapp', 'kick', 'gmail', 'google-maps'];
    if (app.id === 'safari') {
        return (
            <div className="aspv-page" style={{ background: '#f2f2f7', color: '#111' }}>
                <div className="aspv-saf-top" style={{ paddingTop: 58 }}>
                    <div className="aspv-saf-bar"><Ico n="lock" s={13} /><span>ابحث أو أدخل عنوان موقع</span><Ico n="more" s={17} /></div>
                </div>
                <div className="aspv-saf-favs">
                    <b>المفضلة</b>
                    <div>
                        {favs.map(id => <span key={id}><AppIcon app={APPS[id]} /><em>{APPS[id].name}</em></span>)}
                    </div>
                </div>
                <div className="aspv-saf-card">
                    <div className="aspv-saf-report"><b>تقرير الخصوصية</b><span>في آخر 7 أيام</span><h3>27</h3><p>متتبعاً تم منعه من تتبعك</p><div className="aspv-shield"><Ico n="lock" s={26} /></div></div>
                </div>
                <div className="aspv-saf-section"><b>اقتراحات Siri</b></div>
                {[['أخبار الرياض اليوم', 'صحيفة الرياض', GRADS[1]], ['نتائج مباريات اليوم', 'Sports', GRADS[4]]].map(([t, s, g]) => <div key={t} className="aspv-saf-sug"><Ph g={g} /><div><b>{t}</b><small>{s}</small></div><Ico n="chevron" s={16} /></div>)}
                <div className="aspv-saf-tool"><Ico n="back" s={22} /><Ico n="chevron" s={22} /><Ico n="send" s={21} /><Ico n="bookmark" s={21} /><Ico n="grid" s={21} /></div>
            </div>
        );
    }
    const google = app.id === 'google';
    return (
        <div className="aspv-page" style={{ background: '#fff', color: '#1f1f1f' }}>
            <div className="aspv-br-top" style={{ paddingTop: 58 }}>
                {google ? (
                    <div className="aspv-google-logo"><span style={{ color: '#4285f4' }}>G</span><span style={{ color: '#ea4335' }}>o</span><span style={{ color: '#fbbc05' }}>o</span><span style={{ color: '#4285f4' }}>g</span><span style={{ color: '#34a853' }}>l</span><span style={{ color: '#ea4335' }}>e</span></div>
                ) : (
                    <div className="aspv-br-addr"><Ico n="lock" s={13} /><span>google.com</span><Ico n="more" s={17} /></div>
                )}
                {google && <div className="aspv-br-search"><Ico n="search" s={18} style={{ color: '#4285f4' }} /><span>ابحث في Google</span><Ico n="mic" s={18} style={{ color: '#4285f4' }} /><Ico n="camera" s={18} style={{ color: '#ea4335' }} /></div>}
            </div>
            {!google && (
                <div className="aspv-br-shortcuts">
                    {favs.slice(0, 4).concat(['kick', 'youtube', 'whatsapp', 'x']).slice(0, 8).map((id, i) => <span key={`${id}${i}`}><AppIcon app={APPS[id]} /><em>{APPS[id].name}</em></span>)}
                </div>
            )}
            {google && (
                <div className="aspv-br-shortcuts">
                    {favs.slice(0, 4).map(id => <span key={id}><AppIcon app={APPS[id]} /><em>{APPS[id].name}</em></span>)}
                </div>
            )}
            <div className="aspv-br-discover">
                <b>{google ? 'اكتشف' : 'مقالات لك'}</b>
                {[['أفضل تطبيقات السعودية لعام 2026', 'تقنية الرياض · قبل ساعتين', 'linear-gradient(135deg,#1e3c72,#2a5298 55%,#00c8ff)'], ['كيف تصمم واجهة آيفون بالكود؟', 'iABS Tech · 5 ساعات', 'linear-gradient(135deg,#8e2de2,#4a00e0)'], ['موسم الرياض: دليلك الكامل', 'وجهات · أمس', 'linear-gradient(135deg,#f7971e,#ffd200)']].map(([t, s, g]) => (
                    <div key={t} className="aspv-br-post">
                        <Ph g={g}><span>{t.includes('آيفون') ? '📱' : t.includes('الرياض') ? '🎡' : '📰'}</span></Ph>
                        <div><small>{s}</small><b>{t}</b><span><Ico n="heart" s={13} /> 1.2K · <Ico n="comment" s={13} /> 84</span></div>
                    </div>
                ))}
            </div>
            <div className="aspv-saf-tool" style={{ background: '#fff', color: '#555' }}><Ico n="back" s={22} /><Ico n="chevron" s={22} /><Ico n="send" s={21} /><Ico n="bookmark" s={21} /><Ico n="grid" s={21} /></div>
        </div>
    );
};

export { DiscordScreen, SnapchatScreen, InstagramScreen, XScreen, TikTokScreen, ThreadsScreen, FacebookScreen, RedditScreen, LinkedInScreen, PinterestScreen, YouTubeScreen, NetflixScreen, ShahidScreen, PrimeScreen, TwitchScreen, KickScreen, RideScreen, StoreScreen, FoodScreen, FinanceScreen, TradingScreen, AIScreen, BrowserScreen };
