import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast, ph } from '../page1/P1Kit';
import { X_ME, X_FEED, LEVEL_ONE, fmtK, fmtN, timeAgo, type XProfile, type XPostReal } from './p2-real';
import { NEWS_FEED } from './p2-news';
import { PEOPLE, findPerson, personAvatar, personColors, personHandle, type Person } from './people';
import './page2-social.css';
import './page2-x.css';

type P = ScreenProps;
const Ico = P1Icon;

/* ---------- types ---------- */
type XP = { id: string; n: string; h: string; av?: string; from: string; to: string; v: boolean; t: string; w: string; r: number; l: number; vw: number; img?: string; imgs?: string[]; pin?: boolean; cat: 'sport' | 'riyadh' | 'asir' | 'levelone' | 'iabs'; mine?: boolean };

const ME = X_ME;
const ME_AV = ME.avatar || 'abu-saad/avatars/x-iabs.jpg';
const clean = (t: string) => t.replace(/https?:\/\/t\.co\/\w+/g, '').trim();

const CAT_COLOR: Record<string, [string, string]> = {
    Alhilal_FC: ['#1668e3', '#0b2f6b'], RiyadhSeason: ['#c8a24a', '#5b4413'],
    Level_One: ['#f97316', '#7c2d12'], ajel: ['#0ea5e9', '#0369a1'],
    VisitAseer: ['#10b981', '#065f46'], Spa_news: ['#15803d', '#052e16'],
};
const authorColor = (h: string): [string, string] => CAT_COLOR[h] || ['#f59e0b', '#7c2d12'];

/* ---------- real posts from the API ---------- */
const REAL: XP[] = X_FEED.map((p: XPostReal, i): XP => {
    const [from, to] = authorColor(p.handle);
    const isSport = /Alhilal|الهلال|المباراة|الدوري|الهلال x/.test(p.handle + ' ' + p.text);
    const isAsir = /أبها|عسير|سراة عبيدة/.test(p.text);
    return {
        id: 'r' + p.id, n: p.name, h: p.handle, from, to, v: true,
        t: clean(p.text), w: timeAgo(p.posted), r: p.comments, l: p.likes, vw: p.views,
        img: p.img || undefined, cat: (isAsir ? 'asir' : isSport ? 'sport' : 'riyadh') as XP['cat'], pin: i === 0,
    };
}).sort((a, b) => (b.l + b.vw / 100) - (a.l + a.vw / 100));

/* ---------- Saudi, Riyadh, Sport & Asir real news posts ---------- */
const NEWS_POSTS: XP[] = NEWS_FEED.slice(0, 14).map((n, idx) => {
    const cat: XP['cat'] = n.cat === 'sport' ? 'sport' : n.cat === 'asir' ? 'asir' : 'riyadh';
    const [from, to] = authorColor(n.handle);
    return {
        id: 'nw-' + n.id,
        n: n.name,
        h: n.handle === 'ajel' ? 'ajelnews' : n.handle,
        from,
        to,
        v: true,
        t: n.text.split('\n')[0],
        w: timeAgo(n.posted),
        r: 42 + idx * 17,
        l: 310 + idx * 95,
        vw: 18500 + idx * 6200,
        img: n.img || undefined,
        cat,
    };
});

/* ---------- Asir / Sarat Abidah / Abha regional posts ---------- */
const ASIR_POSTS: XP[] = [
    { id: 'as1', n: 'أخبار عسير وأبها', h: 'VisitAseer', from: '#10b981', to: '#065f46', v: true, cat: 'asir', t: 'أجواء ضبابية ساحرة اليوم في السودة وأبها ودرجات حرارة معتدلة 🌫️💚\n#عسير #أبها', w: 'قبل ٤ س', r: 84, l: 4210, vw: 112000, img: ph('taif') },
    { id: 'as2', n: 'سراة عبيدة الآن', h: 'SaratAbidah', from: '#059669', to: '#064e3b', v: true, cat: 'asir', t: 'سراة عبيدة: مشاهد جميلة لجبال السروات بعد أمطار الخير اليوم ⛰️🤍\n#سراة_عبيدة #عسير', w: 'قبل ٦ س', r: 53, l: 2890, vw: 74000, img: ph('sarawat') },
];

/* ---------- iABS + Level One (@Level_One) posts ---------- */
const MINE: XP[] = [
    { id: 'm1', n: ME.name, h: ME.handle, av: ME_AV, from: '#f59e0b', to: '#7c2d12', v: true, cat: 'iabs', mine: true, t: 'البث الليلة 🔴\nFiveM — MT RP\nمحيا القحطاني عسكري 🚔 وكمنجه وفارتولو وحميد واسحاق وأبا الحارث\n٩ مساءً · #StayOne', w: 'قبل ٢ س', r: 204, l: 8912, vw: 124000, img: ph('riyadh-night'), pin: true },
    { id: 'm2', n: ME.name, h: ME.handle, av: ME_AV, from: '#f59e0b', to: '#7c2d12', v: true, cat: 'iabs', mine: true, t: 'فلة لفل ون 🏰\nنقلنا للرياض والأجواء ما تنوصف مع الشباب كلهم 🧡\n#LevelOne #StayOne', w: 'أمس', r: 318, l: 11204, vw: 210000, imgs: [ph('boulevard'), ph('kafd'), ph('riyadh-night2'), ph('olaya')] },
    { id: 'm3', n: ME.name, h: ME.handle, av: ME_AV, from: '#f59e0b', to: '#7c2d12', v: true, cat: 'iabs', mine: true, t: 'النما مسيطر على البيت اليوم 🐜😂', w: 'قبل يومين', r: 145, l: 7820, vw: 138000, img: 'abu-saad/photos/photo/0fc7382d-a47e-433e-9e7d-10cae2cd9665.jpg' },
    { id: 'm4', n: ME.name, h: ME.handle, av: ME_AV, from: '#f59e0b', to: '#7c2d12', v: true, cat: 'iabs', mine: true, t: 'من سراة عبيدة وأبها إلى الرياض… الحمدلله على كل شي 🤍\n#StayOne', w: 'قبل ٣ أيام', r: 96, l: 6402, vw: 88000, img: ph('taif') },
    { id: 'm5', n: ME.name, h: ME.handle, av: ME_AV, from: '#f59e0b', to: '#7c2d12', v: true, cat: 'iabs', mine: true, t: '١٢٤ ألف متابع على كيك 👑\nملك القبول والاستمرارية.\nشكراً لكم كلكم 🤍', w: 'قبل أسبوع', r: 512, l: 18400, vw: 402000, img: ph('gaming-setup') },
];
const CLAN_POSTS: XP[] = [
    { id: 'l1-off', n: 'Level One | لفل ون', h: 'Level_One', av: 'abu-saad/photos/photo/HFsgR9GWQAAp00Z.png', from: '#f97316', to: '#7c2d12', v: true, cat: 'levelone', t: 'فلة لفل ون الرسمية بالرياض 🏰🧡\nأقوى صناع المحتوى والستريمرز في مكان واحد!\n@iABSq @uar @oFLaGx @vFiras3 @s6mito\n#LevelOne #StayOne', w: 'قبل ٣ س', r: 214, l: 9850, vw: 410000, img: 'abu-saad/photos/photo/G4njZA1XMAARc_L.png' },
    { id: 'c0', n: 'عبدالعزيز الشويعر | Azzz', h: 'uar', av: 'abu-saad/avatars/x-uar.jpg', from: '#f97316', to: '#7c2d12', v: true, cat: 'levelone', t: 'القادم أقوى بإذن الله مع عائلة @Level_One 🧡🚀', w: 'قبل ٥ س', r: 88, l: 4320, vw: 165000 },
    { id: 'c1', n: 'POWR SHoNgxBoNg', h: 'SHoNgxBoNgYT', av: 'abu-saad/avatars/x-SHoNgxBoNgYT.jpg', from: '#f97316', to: '#7c2d12', v: true, cat: 'levelone', t: 'كل التوفيق يا وحش 👏🔥', w: 'أمس', r: 96, l: 6420, vw: 320000 },
    { id: 'c2', n: 'POWR AbuSwe7l', h: 'ASwe7l', av: 'abu-saad/avatars/x-ASwe7l.jpg', from: '#f97316', to: '#7c2d12', v: true, cat: 'levelone', t: 'العائلة كلها في مكان واحد 🧡 @Level_One', w: 'أمس', r: 44, l: 3120, vw: 140000 },
    { id: 'c3', n: 'LVL1 Saad', h: '_lS3D', av: 'abu-saad/avatars/x-_lS3D.jpg', from: '#1d9bf0', to: '#0b2f6b', v: true, cat: 'levelone', t: 'بث يومي معكم على كيك، منورين 💙', w: 'قبل يومين', r: 38, l: 2870, vw: 96000 },
    { id: 'c9', n: 'oFLaG', h: 'oFLaGx', av: 'abu-saad/avatars/x-oFLaGx.jpg', from: '#8b5cf6', to: '#3b1d77', v: true, cat: 'levelone', t: 'TheGoat of Kick 💚 داخلين بث مع الشباب الليلة', w: 'قبل يومين', r: 35, l: 2640, vw: 82000 },
    { id: 'c10', n: 'Firas', h: 'vFiras3', av: 'abu-saad/avatars/x-vFiras3.jpg', from: '#0ea5e9', to: '#0369a1', v: true, cat: 'levelone', t: 'مساكم الله بالخير جميعاً 🤍 @Level_One', w: 'قبل يومين', r: 29, l: 2190, vw: 71000 },
    { id: 'c4', n: 'LVL1 ابو ملك', h: 'iMLKq1', av: 'abu-saad/avatars/x-iMLKq1.jpg', from: '#7c3aed', to: '#3b1d77', v: false, cat: 'levelone', t: 'كفو يا أبو سعد 👑 تستاهل كل خير', w: 'قبل يومين', r: 22, l: 1980, vw: 61000 },
    { id: 'c5', n: 'LVL1 AboMishal.', h: 't2iid', av: 'abu-saad/avatars/x-t2iid.jpg', from: '#0ea5e9', to: '#0c4a6e', v: false, cat: 'levelone', t: 'لا زلنا نكسر الأرقام 🚀 #StayOne', w: 'قبل ٣ أيام', r: 17, l: 1450, vw: 52000 },
    { id: 'c6', n: 'LVL1 KBK', h: 'Binn_karama', av: 'abu-saad/avatars/x-Binn_karama.jpg', from: '#ec4899', to: '#831843', v: true, cat: 'levelone', t: 'سناباتنا ما تفوت، تابعونا 👻', w: 'قبل ٣ أيام', r: 31, l: 2100, vw: 73000 },
    { id: 'c7', n: 'LVL1 Mishal', h: 'Cerveeee', av: 'abu-saad/avatars/x-Cerveeee.jpg', from: '#14b8a6', to: '#134e4a', v: true, cat: 'levelone', t: 'الليلة بث مع الشلة 🎮', w: 'قبل ٤ أيام', r: 15, l: 1320, vw: 40000 },
    { id: 'c8', n: 'LVL1 Harib', h: '7BH_0', av: 'abu-saad/avatars/x-7BH_0.jpg', from: '#22c55e', to: '#14532d', v: true, cat: 'levelone', t: 'الاستمرارية هي السر 👑', w: 'قبل ٤ أيام', r: 12, l: 990, vw: 31000 },
];
const ALL_SEED: XP[] = [...MINE, ...CLAN_POSTS.slice(0, 2), ...ASIR_POSTS, ...REAL, ...NEWS_POSTS, ...CLAN_POSTS.slice(2)];

const EXTRAS_BY_HANDLE: Record<string, { r: number; l: number; vw: number; t: string; w: string; tag: string }[]> = {
    RiyadhSeason: [
        { t: 'فعاليات نهاية الأسبوع في بوليفارد سيتي 🎡', w: 'قبل ٣ س', r: 245, l: 9400, vw: 410000, tag: 'الرياض' },
        { t: 'الحفل الغنائي الليلة في المملكة أرينا 🎤', w: 'قبل ٥ س', r: 180, l: 7300, vw: 320000, tag: 'الرياض' },
        { t: 'شتاء الديرة: أجواء عائلية ودخول مجاني ❄️', w: 'قبل ٨ س', r: 120, l: 5100, vw: 190000, tag: 'الرياض' },
    ],
    Alhilal_FC: [
        { t: 'الهلال x أبها — المملكة أرينا 💙', w: 'قبل يوم', r: 980, l: 18400, vw: 920000, tag: 'رياضة' },
        { t: 'قائمة الهلال في لقاء اليوم 📋💙', w: 'قبل يومين', r: 640, l: 11200, vw: 530000, tag: 'رياضة' },
        { t: 'الأزرق يتصدر الدوري 💙🔝', w: 'قبل ٣ أيام', r: 1320, l: 24300, vw: 1200000, tag: 'رياضة' },
    ],
    majeedzhrane: [
        { t: 'أبها هالسنة غير… الضباب والمدرجات شي ثاني 🌫️💚', w: 'قبل يوم', r: 64, l: 3800, vw: 120000, tag: 'أبها' },
        { t: 'سراة عبيدة: أرض الرجال والرجال أهلها 🤍', w: 'قبل ٣ أيام', r: 48, l: 2900, vw: 90000, tag: 'منطقته' },
    ],
};
const TRENDS = [
    { t: '#StayOne', c: '12.4K منشور', cat: 'محتوى · الرياض' }, { t: 'الهلال', c: '88K منشور', cat: 'رياضة · السعودية' },
    { t: 'موسم الرياض', c: '54K منشور', cat: 'ترفيه' }, { t: '#Kick', c: '31K منشور', cat: 'بث مباشر' },
    { t: 'أبها', c: '14.2K منشور', cat: 'عسير' }, { t: 'Level One', c: '6.8K منشور', cat: 'اتجاه في السعودية' },
];

/* ---------- per-post replies (each post has its own reply list) ---------- */
type XReplyItem = { n: string; h: string; from: string; to: string; t: string; w: string; l: number };

const hashStr = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const pick = <T,>(arr: T[], seed: number) => arr[seed % arr.length];

const REPLY_POOLS: Record<string, string[]> = {
    sport: ['الله يعطيهم العافية 💙', 'مباراة كبيرة والقادم أقوى 🔥', 'الهلال دايماً في القلب 💙👑', 'بالتوفيق اليوم 🙏', 'الأزرق ما يحتاج كلام 💙', 'حضور جميل في المملكة أرينا 🏟️', 'إن شاء الله الفوز 💙', 'أفضل فريق في آسيا 👑'],
    riyadh: ['أجواء الرياض ما تنوصف 🤍', 'أجمل فعاليات بالعالم 🎡', 'ودي أروح هالويكند 😍', 'الرياض غير هالسنة ✨', 'الله يرزقنا هالأجواء 🙏', 'شكراً موسم الرياض 🤍', 'روعة والله 🔥'],
    asir: ['يا زين عسير وأبها 🌫️💚', 'أجواء خيالية ماشاءالله 🤍', 'سراة عبيدة تستاهل كل خير ⛰️', 'الله يجعلها أمطار خير 🌧️', 'منورين يا أهل الجنوب 💚'],
    levelone: ['كفو يا وحش 👏🔥', 'منورين يا عائلة 🧡', 'Level One في القمة 🧡👑', 'تستاهل كل خير 🤍', 'استمر يا بطل 🚀', 'العائلة كلها فخر 🧡', 'الله يوفقكم 💙'],
    iabs: ['كفو يا أبو سعد 👑', 'تستاهل كل خير 🤍', 'منتظرين البث 🔴🔥', 'دايماً في القمة 👑', 'مبدع كالعادة ✨', 'الله يعطيك العافية 🧡', 'الشعب كلهم معك 💙', 'أفضل صانع محتوى 👑'],
    all: ['كفو 👏', 'ماشاءالله 🤍', 'تستاهل كل خير 👑', 'استمر 🔥', 'منور 💙', 'أحسنت ✨'],
};

const REPLY_USERS: { n: string; h: string; from: string; to: string }[] = [
    { n: 'iMSA3Dq', h: 'iMSA3Dq', from: '#334155', to: '#0f172a' },
    { n: 'inormal', h: 'inormal', from: '#0ea5e9', to: '#0369a1' },
    { n: 'LVL1 Saad', h: '_lS3D', from: '#1d9bf0', to: '#0b2f6b' },
    { n: 'LVL1 ابو ملك', h: 'iMLKq1', from: '#7c3aed', to: '#3b1d77' },
    { n: 'POWR AbuSwe7l', h: 'ASwe7l', from: '#f97316', to: '#7c2d12' },
    { n: 'oFLaG', h: 'oFLaGx', from: '#8b5cf6', to: '#3b1d77' },
    { n: 'Firas', h: 'vFiras3', from: '#0ea5e9', to: '#0369a1' },
    { n: 'LVL1 Mishal', h: 'Cerveeee', from: '#14b8a6', to: '#134e4a' },
    { n: 'LVL1 Harib', h: '7BH_0', from: '#22c55e', to: '#14532d' },
];
const REPLY_TIMES = ['الآن', '٢ د', '٥ د', '١٢ د', '٢٠ د', '٣٤ د', 'ساعة', '٣ س', 'أمس'];
const REPLY_TAIL = ['🔥', '💙', '🤍', '🧡', '👑', '👏'];

const repliesForPost = (p: XP): XReplyItem[] => {
    const seed = hashStr(p.id + '|' + p.h + '|' + p.t);
    const pool = [...(REPLY_POOLS[p.cat] || REPLY_POOLS.all), ...REPLY_POOLS.all];
    const count = 3 + (seed % 3); // 3 to 5 replies per post
    const users = [...REPLY_USERS].sort((a, b) => hashStr(a.h + p.id) - hashStr(b.h + p.id));
    return Array.from({ length: count }, (_, i) => {
        const u = users[i % users.length];
        const s2 = hashStr(p.id + i + u.h);
        let t = pick(pool, seed + i * 7 + (s2 % 5));
        if (/[?؟]/.test(p.t) && i === 0) t = 'سؤال مهم، وأنا أقول نعم 👍';
        if (i === 1 && s2 % 2 === 0) t = `@${p.h} ${t}`;
        else if (s2 % 3 === 0) t = `${t} ${pick(REPLY_TAIL, s2)}`;
        return { ...u, t, w: REPLY_TIMES[(seed + i * 3) % REPLY_TIMES.length], l: 3 + (s2 % 140) };
    });
};

/* ---------- profile content ---------- */
const extraToPosts = (handle: string): XP[] => (EXTRAS_BY_HANDLE[handle] || []).map((e, i) => {
    const [from, to] = authorColor(handle);
    return { id: handle + '-e' + i, n: handle === 'Alhilal_FC' ? 'نادي الهلال السعودي' : handle === 'RiyadhSeason' ? 'موسم الرياض | Riyadh Season' : 'عبدالمجيد الزهراني', h: handle, from, to, v: handle !== 'majeedzhrane', t: e.t, w: e.w, r: e.r, l: e.l, vw: e.vw, cat: 'riyadh' };
});

const BioText: React.FC<{ bio: string }> = ({ bio }) => (
    <p className="x-bio">{bio.split('\n').map((l, i) => <React.Fragment key={i}>{l.split(/(\s+)/).map((w, j) => /^[@#]\w/.test(w) || /https?:\/\/|\.(com|sa|app)\b/.test(w) || /[\w.]+@[\w.]+\.\w+/.test(w) ? <span key={j} className="x-link">{w}</span> : <React.Fragment key={j}>{w}</React.Fragment>)}<br /></React.Fragment>)}</p>
);

const PostCard: React.FC<{ p: XP; liked: boolean; reposted: boolean; onLike: () => void; onRepost: () => void; onOpen: () => void; onProfile: () => void; onShare: () => void; onViews?: () => void }> = ({ p, liked, reposted, onLike, onRepost, onOpen, onProfile, onShare, onViews }) => (
    <article className="x-post" onClick={onOpen}>
        <button className="x-post-av" onClick={e => { e.stopPropagation(); onProfile(); }} aria-label={`ملف ${p.n}`}><P1Avatar name={p.n.slice(0, 1)} from={p.from} to={p.to} size={42} img={p.av} /></button>
        <div className="x-main">
            <div className="x-top">
                <button className="x-name" onClick={e => { e.stopPropagation(); onProfile(); }}><b>{p.n}</b></button>
                {p.v && <Ico n="verified" s={14} className="ap2-verified" />}<span>@{p.h}</span><em>· {p.w}</em>
                {p.pin && <span className="x-pin"><Ico n="pin" s={11} /> مثبّت</span>}
            </div>
            <p className="x-text">{p.t}</p>
            {p.img && <div className="x-img"><img src={p.img} alt="" loading="lazy" /></div>}
            {p.imgs && <div className="x-pics">{p.imgs.map((x, i) => <img key={i} src={x} alt="" loading="lazy" />)}</div>}
            <div className="x-acts" onClick={e => e.stopPropagation()}>
                <button aria-label="تعليق" onClick={onOpen}><Ico n="comment" s={19} /><span>{fmtK(p.r)}</span></button>
                <button aria-label="إعادة نشر" className={reposted ? 'on green' : ''} onClick={onRepost}><Ico n="repost" s={19} /><span>{reposted ? fmtK(p.r + 1) : fmtK(p.r)}</span></button>
                <button aria-label="إعجاب" className={liked ? 'on pink' : ''} onClick={onLike}><Ico n="heart" s={19} /><span>{liked ? fmtK(p.l + 1) : fmtK(p.l)}</span></button>
                <button aria-label="مشاهدات" onClick={onViews}><Ico n="chart" s={19} /><span>{fmtK(p.vw)}</span></button>
                <button aria-label="مشاركة" onClick={onShare}><Ico n="share" s={18} /></button>
            </div>
        </div>
    </article>
);

/* ---------- profile view ---------- */
const XProfileView: React.FC<{ user: XProfile; me?: boolean; isFriend?: boolean; person?: Person | null; posts: XP[]; onBack: () => void; onToast: (m: string) => void }> = ({ user, me, isFriend, person, posts, onBack, onToast }) => {
    const [tab, setTab] = useState<'posts' | 'replies' | 'media' | 'likes'>('posts');
    const [follow, setFollow] = useState(!!me);
    const av = user.avatar || (me ? ME_AV : '') || (person ? personAvatar(person.handle) : '');
    const [from, to] = person ? personColors(person) : authorColor(user.handle);
    const fTxt = user.followers ? fmtK(user.followers) : '—';
    const myPosts = posts.filter(p => p.h === user.handle);
    const media = myPosts.flatMap(p => p.img ? [p.img] : p.imgs || []);
    const grid = media.length ? media : [ph('riyadh-night'), ph('kafd'), ph('boulevard'), ph('gaming-setup'), ph('hegra2'), ph('alula'), ph('jeddah'), ph('diriyah'), ph('camel')];
    const replies = [
        { n: 'iMSA3Dq', h: 'iMSA3Dq', t: `كفو يا @${user.handle} 👑`, w: '٢ س', l: 42 },
        { n: 'inormal', h: 'inormal', t: 'مستمرين #StayOne', w: '٤ س', l: 21 },
        { n: 'Level One', h: 'Level_One', t: `🧡 @${user.handle}`, w: 'أمس', l: 88 },
    ];
    return (
        <div className="aspv-page ap1 dark ap2 ap2-x x-profview">
            <header className="x-hd x-phead"><button aria-label="رجوع" onClick={onBack}><Ico n="chev-r" s={22} /></button><div className="x-ptitle"><b>{user.name}</b><small>{fmtN(user.posts)} منشور</small></div><button aria-label="بحث" onClick={() => onToast('بحث في X')}><Ico n="search" s={20} /></button></header>
            <div className="x-banner ap2-cover"><img src={ph(me ? 'riyadh-night' : 'kafd')} alt="" /></div>
            <div className="x-profhead">
                <P1Avatar name={user.name.slice(0, 1)} from={from} to={to} size={80} img={av} ring />
                <div className="x-pbtnrow">
                    <button className="ap2-btn" aria-label="المزيد" onClick={() => onToast('خيارات الحساب')}><Ico n="more" s={18} /></button>
                    <button className="ap2-btn" aria-label="رسالة" onClick={() => onToast('تم فتح الرسائل')}><Ico n="mail" s={18} /></button>
                    <button className={follow && !me ? 'ap2-btn x-follow' : 'ap2-pill'} onClick={() => { if (me) { onToast('تعديل الملف الشخصي'); return; } setFollow(f => !f); onToast(follow ? 'توقفت المتابعة' : `تتابع @${user.handle}`); }}>{me ? 'تعديل الملف' : follow ? 'أتابع ✓' : 'متابعة'}</button>
                </div>
            </div>
            <div className="ap2-body">
                <div className="x-pnames"><b>{user.name}</b>{user.verified && <Ico n="verified" s={16} className="ap2-verified" />}<span>@{user.handle}</span></div>
                {person && <span className={`x-pbadge${person.clan.startsWith('POWR') ? ' powr' : ''}`}>#{person.rank} · {person.clan} · {person.role}</span>}
                {!person && isFriend && <span className="x-pbadge">🧡 عضو Level One</span>}
                <BioText bio={user.bio} />
                <div className="x-pmeta"><span><Ico n="calendar" s={13} /> انضم {user.joined ? new Date(user.joined).getFullYear() : '—'}</span>{me && <span><Ico n="link" s={13} /> <i className="x-link">kick.com/iabs</i></span>}</div>
                <div className="x-pcounts"><b>{user.following ? fmtN(user.following) : '—'}<small>يتابع</small></b><b>{fTxt}<small>متابع</small></b></div>
                <div className="ap2-tabs x-ptabs"><button className={tab === 'posts' ? 'is-on' : ''} onClick={() => setTab('posts')}>المنشورات</button><button className={tab === 'replies' ? 'is-on' : ''} onClick={() => setTab('replies')}>الردود</button><button className={tab === 'media' ? 'is-on' : ''} onClick={() => setTab('media')}>الوسائط</button><button className={tab === 'likes' ? 'is-on' : ''} onClick={() => setTab('likes')}>أعجبني</button></div>
                {tab === 'posts' && (myPosts.length ? myPosts.map(p => <div key={p.id} className="x-post"><div className="x-main"><div className="x-top"><b>{p.n}</b>{p.v && <Ico n="verified" s={13} className="ap2-verified" />}<span>@{p.h}</span><em>· {p.w}</em></div><p className="x-text">{p.t}</p>{p.img && <div className="x-img"><img src={p.img} alt="" /></div>}{p.imgs && <div className="x-pics">{p.imgs.map((x, i) => <img key={i} src={x} alt="" />)}</div>}<div className="x-acts"><button onClick={() => onToast('فتح المنشور')}><Ico n="comment" s={19} /><span>{fmtK(p.r)}</span></button><button onClick={() => onToast('أُعيد النشر')}><Ico n="repost" s={19} /><span>{fmtK(p.r)}</span></button><button onClick={() => onToast('أعجبك المنشور')}><Ico n="heart" s={19} /><span>{fmtK(p.l)}</span></button><button onClick={() => onToast(`المشاهدات ${fmtN(p.vw)}`)}><Ico n="chart" s={19} /><span>{fmtK(p.vw)}</span></button></div></div></div>) : (
                    <div className="x-empty"><b>لا توجد منشورات متاحة حالياً</b><small>الحساب على X · {fTxt} متابع · {user.posts ? fmtN(user.posts) + ' منشور' : 'عضو في القائمة'}</small><button className="ap2-pill" onClick={() => onToast(`@${user.handle} على X`)}>فتح @{user.handle} في X</button></div>
                ))}
                {tab === 'replies' && replies.map((rp, i) => <div key={i} className="x-post"><P1Avatar name={rp.n.slice(0, 1)} from="#334155" to="#0f172a" size={38} /><div className="x-main"><div className="x-top"><b>{rp.n}</b><span>@{rp.h}</span><em>· {rp.w}</em></div><p className="x-text">{rp.t}</p><div className="x-acts"><button onClick={() => onToast('أعجبك الرد')}><Ico n="heart" s={18} /><span>{rp.l}</span></button><button onClick={() => onToast('رد')}><Ico n="reply" s={18} /></button></div></div></div>)}
                {tab === 'media' && <div className="x-mediagrid">{grid.map((x, i) => <button key={i} className="x-medcell" onClick={() => onToast('عرض الوسائط')}><img src={x} alt="" loading="lazy" /></button>)}</div>}
                {tab === 'likes' && <div className="x-empty"><b>الإعجابات</b><small>منشورات أعجب بها @{user.handle}</small></div>}
            </div>
        </div>
    );
};

/* ---------- feed ---------- */
export const XApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [feedTab, setFeedTab] = useState<'for' | 'following'>('for');
    const [cat, setCat] = useState<'all' | 'sport' | 'riyadh' | 'asir' | 'levelone' | 'iabs'>('all');
    const [liked, setLiked] = useState<Record<string, boolean>>({});
    const [reposted, setReposted] = useState<Record<string, boolean>>({});
    const [extra, setExtra] = useState<XP[]>([]);
    const [compose, setCompose] = useState(false);
    const [txt, setTxt] = useState('');
    const [draftImg, setDraftImg] = useState<string | undefined>(undefined);
    const [open, setOpen] = useState<XP | null>(null);
    const [extraReplies, setExtraReplies] = useState<Record<string, { n: string; h: string; t: string; w: string; l: number }[]>>({});
    const [profile, setProfile] = useState<XProfile | null>(null);
    const [search, setSearch] = useState('');
    const [notifFilter, setNotifFilter] = useState<'الكل' | 'متابعات' | 'إعجابات' | 'ردود' | 'إعادة نشر'>('الكل');
    const [msgFilter, setMsgFilter] = useState<'الكل' | 'معروف' | 'طلبات'>('الكل');
    const [chat] = useState<{ n: string; h: string; av?: string; from: string; to: string } | null>(null); // chat opening disabled
    const toast = useToast();
    const tabs = [{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'استكشاف', icon: 'search' }, { k: 'notifs', l: 'إشعارات', icon: 'bell' }, { k: 'msgs', l: 'رسائل', icon: 'mail' }];
    const posts = useMemo(() => [...extra, ...ALL_SEED], [extra]);

    const share = (p: XP) => { navigator.clipboard?.writeText(`https://x.com/${p.h}/status/${p.id.replace(/\D/g, '')}`).catch(() => { }); toast.show('تم نسخ رابط المنشور'); };
    const like = (id: string) => setLiked(l => ({ ...l, [id]: !l[id] }));
    const repost = (id: string) => { setReposted(r => ({ ...r, [id]: !r[id] })); toast.show(reposted[id] ? 'أُلغي إعادة النشر' : 'أعدت النشر 🔁'); };
    const personToProfile = (p: Person): XProfile => {
        const f = LEVEL_ONE.find(x => x.handle.toLowerCase() === personHandle(p).toLowerCase());
        return { handle: personHandle(p), name: p.name, bio: f?.bio || p.bio, followers: f?.followers || 0, following: f?.following || 0, posts: f?.posts || 0, verified: f?.verified ?? (p.clan.startsWith('Level One') || p.clan.startsWith('POWR')), joined: f?.joined || '2020-01-01T00:00:00.000Z', avatar: personAvatar(p.handle) || f?.avatar || '', url: `https://x.com/${personHandle(p)}` };
    };
    const openProfileOf = (h: string) => {
        if (h === ME.handle || h === 'iabsq') { setProfile(ME); return; }
        const person = findPerson(h);
        if (person) { setProfile(personToProfile(person)); return; }
        const found = LEVEL_ONE.find(f => f.handle === h);
        if (found) { setProfile(found); return; }
        const p = posts.find(x => x.h === h);
        if (p) setProfile({ handle: p.h, name: p.n, bio: p.h === 'Alhilal_FC' ? 'الحساب الرسمي لنادي الهلال السعودي 💙\n#الهلال' : p.h === 'RiyadhSeason' ? 'الحساب الرسمي لموسم الرياض 🇸🇦\n#موسم_الرياض' : p.h === 'majeedzhrane' ? 'كاتب ومهتم بالشأن السعودي' : '', followers: p.h === 'Alhilal_FC' ? 12800000 : p.h === 'RiyadhSeason' ? 6400000 : 182000, following: 312, posts: p.h === 'Alhilal_FC' ? 42130 : p.h === 'RiyadhSeason' ? 18940 : 4620, verified: true, joined: '2012-05-01T00:00:00.000Z', avatar: '', url: `https://x.com/${p.h}` });
    };
    const publish = () => {
        const t = txt.trim(); if (!t || t.length > 280) return;
        const np: XP = { id: 'n' + Date.now(), n: ME.name, h: ME.handle, av: ME_AV, from: '#f59e0b', to: '#7c2d12', v: true, cat: 'iabs', mine: true, t, img: draftImg, w: 'الآن', r: 0, l: 0, vw: 138 };
        setExtra(e => [np, ...e]); setTxt(''); setDraftImg(undefined); setCompose(false); setTab('home'); toast.show('تم نشر منشورك 🎉');
    };

    if (profile) {
        const isMe = profile.handle === ME.handle;
        const list = isMe ? posts.filter(p => p.h === ME.handle) : [...posts.filter(p => p.h === profile.handle), ...extraToPosts(profile.handle)];
        return <><XProfileView user={profile} me={isMe} isFriend={LEVEL_ONE.some(f => f.handle.toLowerCase() === profile.handle.toLowerCase())} person={findPerson(profile.handle)} posts={list} onBack={() => setProfile(null)} onToast={toast.show} /><P1Toast msg={toast.msg} /></>;
    }
    if (open) {
        const p = posts.find(x => x.id === open.id) || open;
        const replies = repliesForPost(p);
        return (
            <div className="aspv-page ap1 dark ap2 ap2-x x-postview">
                <header className="x-hd x-phead"><button aria-label="رجوع" onClick={() => setOpen(null)}><Ico n="chev-r" s={22} /></button><div className="x-ptitle"><b>المنشور</b></div><button aria-label="مشاركة" onClick={() => share(p)}><Ico n="share" s={19} /></button></header>
                <div className="ap2-body">
                    <XPDetail p={p} liked={!!liked[p.id]} reposted={!!reposted[p.id]} onLike={() => like(p.id)} onRepost={() => repost(p.id)} onShare={() => share(p)} onProfile={() => { setOpen(null); openProfileOf(p.h); }} />
                    <div className="x-replybox"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={36} img={ME_AV} /><ReplyInput onSend={(t) => { setExtraReplies(prev => ({ ...prev, [p.id]: [{ n: ME.name, h: ME.handle, t, w: 'الآن', l: 0 }, ...(prev[p.id] || [])] })); toast.show('تم إرسال ردك 💬'); }} /></div>
                    <div className="x-trendhead"><b>الردود</b><small>{fmtN(p.r + (extraReplies[p.id]?.length || 0))} رد</small></div>
                    {[...(extraReplies[p.id] || []), ...replies].map((rp, i) => (
                        <div key={i} className="x-post"><P1Avatar name={rp.n.slice(0, 1)} from={rp.from || '#334155'} to={rp.to || '#0f172a'} size={38} /><div className="x-main"><div className="x-top"><b>{rp.n}</b><span>@{rp.h}</span><em>· {rp.w}</em></div><p className="x-text">{rp.t}</p><div className="x-acts"><button onClick={() => toast.show('أعجبك الرد')}><Ico n="heart" s={18} /><span>{rp.l}</span></button><button onClick={() => toast.show('رد')}><Ico n="reply" s={18} /></button></div></div></div>
                    ))}
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    const sortedCats: { k: typeof cat; l: string }[] = [
        { k: 'all', l: 'لك' }, { k: 'sport', l: 'رياضة' }, { k: 'riyadh', l: 'الرياض' }, { k: 'asir', l: 'عسير وأبها' }, { k: 'levelone', l: 'لفل ون 🧡' }, { k: 'iabs', l: 'iABS 👑' },
    ];
    const feed = (feedTab === 'following'
        ? posts.filter(p => ['SHoNgxBoNgYT', 'iMSA3Dq', 'Level_One', 'uar', 'oFLaGx', 'vFiras3', 'Alhilal_FC', 'RiyadhSeason'].includes(p.h) || p.h === ME.handle)
        : posts
    ).filter(p => cat === 'all' || p.cat === cat);
    const q = search.trim().toLowerCase();
    const clan = PEOPLE.filter(p => !q || `${p.rank} ${p.name} ${p.handle} ${p.clan} ${p.role} ${p.bio}`.toLowerCase().includes(q));
    const foundPosts = q ? posts.filter(p => `${p.n} ${p.h} ${p.t}`.toLowerCase().includes(q)) : [];

    return (
        <div className="aspv-page ap1 dark ap2 ap2-x">
            {tab === 'home' && (<>
                <header className="x-hd"><button className="x-me-av" aria-label="ملفي الشخصي" onClick={() => setProfile(ME)}><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={34} img={ME_AV} /></button><span className="x-tabs"><button className={feedTab === 'for' ? 'on' : ''} onClick={() => setFeedTab('for')}>لك</button><button className={feedTab === 'following' ? 'on' : ''} onClick={() => setFeedTab('following')}>متابَع</button></span><button aria-label="بحث" onClick={() => setTab('search')}><Ico n="search" s={21} /></button></header>
                <div className="ap1-chips x-cats">{sortedCats.map(c => <button key={c.k} className={`ap1-chip${cat === c.k ? ' is-on' : ''}`} onClick={() => setCat(c.k)}>{c.l}</button>)}</div>
                <div className="ap2-body">
                    {feedTab === 'following' && <div className="x-followstrip">تتابع {fmtN(ME.following)} حساباً · <button onClick={() => setProfile(ME)}>@{ME.handle}</button> · <button onClick={() => setTab('search')}>اكتشف المزيد</button></div>}
                    {feed.map(p => <PostCard key={p.id} p={p} liked={!!liked[p.id]} reposted={!!reposted[p.id]} onLike={() => like(p.id)} onRepost={() => repost(p.id)} onOpen={() => setOpen(p)} onProfile={() => openProfileOf(p.h)} onShare={() => share(p)} onViews={() => toast.show(`${fmtN(p.vw)} مشاهدة`)} />)}
                    {!feed.length && <div className="x-empty"><b>لا توجد منشورات في هذا القسم</b><small>جرّب قسماً آخر</small></div>}
                </div>
                <button className="ap2-fab x-fab" aria-label="منشور جديد" onClick={() => setCompose(true)}><Ico n="compose" s={23} /></button>
            </>)}
            {tab === 'search' && (<>
                <header className="x-hd"><div className="x-search"><Ico n="search" s={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث في X" aria-label="بحث في X" />{search && <button aria-label="مسح" onClick={() => setSearch('')}><Ico n="x" s={14} /></button>}</div></header>
                <div className="ap2-body">
                    <button className="x-me-card" onClick={() => setProfile(ME)}><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={44} img={ME_AV} /><div><b>{ME.name} <Ico n="verified" s={13} className="ap2-verified" /></b><small>@{ME.handle} · {fmtK(ME.followers)} متابع · {fmtN(ME.posts)} منشور</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                    {!q && (<>
                        <div className="x-trendhead"><b>أبرز الأحداث</b><small>السعودية</small></div>
                        {TRENDS.map((t, i) => (
                            <button key={t.t} className="x-trend" onClick={() => setSearch(t.t.replace('#', ''))}><em>{t.cat} · رائج رقم {i + 1}</em><b>{t.t}</b><small>{t.c}</small></button>
                        ))}
                    </>)}
                    {q && <div className="x-trendhead"><b>منشورات «{search}»</b><small>{foundPosts.length} نتيجة</small></div>}
                    {q && foundPosts.slice(0, 6).map(p => <PostCard key={p.id} p={p} liked={!!liked[p.id]} reposted={!!reposted[p.id]} onLike={() => like(p.id)} onRepost={() => repost(p.id)} onOpen={() => setOpen(p)} onProfile={() => openProfileOf(p.h)} onShare={() => share(p)} />)}
                    <div className="x-trendhead"><b>عائلة Level One و POWR 🧡</b><small>القائمة الرسمية · {PEOPLE.length} شخصاً · بالترتيب</small></div>
                    {clan.map(p => {
                        const l1 = LEVEL_ONE.find(f => f.handle.toLowerCase() === personHandle(p).toLowerCase());
                        const [cf, ct] = personColors(p);
                        return (
                            <button key={p.rank} className="x-clanrow" onClick={() => setProfile(personToProfile(p))}>
                                <span className="x-clanrank">{p.rank}</span>
                                <P1Avatar name={p.name.slice(0, 1)} from={cf} to={ct} size={42} img={personAvatar(p.handle)} ring={!!personAvatar(p.handle)} />
                                <div>
                                    <b>{p.name} {l1?.verified && <Ico n="verified" s={13} className="ap2-verified" />}<span className={`x-clan-tag${p.clan.startsWith('POWR') ? ' powr' : p.clan.startsWith('Level One') ? '' : ' none'}`}>{p.clan}</span></b>
                                    <small>{p.handle}{l1 ? ` · ${fmtK(l1.followers)} متابع` : ''}</small>
                                    <p>{p.bio}</p>
                                </div>
                            </button>
                        );
                    })}
                    {!clan.length && !foundPosts.length && <div className="x-empty"><b>لا نتائج لـ «{search}»</b><small>جرّب اسم عضو أو حساب أو كلمة أخرى</small></div>}
                </div>
            </>)}
            {tab === 'notifs' && (<>
                <header className="x-hd"><span className="x-tabs single"><button className="on">الإشعارات</button></span><button aria-label="إعدادات" onClick={() => toast.show('إعدادات الإشعارات')}><Ico n="settings" s={20} /></button></header>
                <div className="ap2-body">
                    <div className="ap1-chips x-cats">{(['الكل', 'متابعات', 'إعجابات', 'ردود', 'إعادة نشر'] as const).map(c => <button key={c} className={`ap1-chip${notifFilter === c ? ' is-on' : ''}`} onClick={() => setNotifFilter(c)}>{c}</button>)}</div>
                    {[
                        { i: 'heart', kind: 'إعجابات', c: '#ff375f', t: 'أعجب iMSA3Dq بمنشورك', w: '٢ د', who: 'iMSA3Dq' },
                        { i: 'heart', kind: 'إعجابات', c: '#ff375f', t: 'أعجب inormal بمنشورك', w: '٨ د', who: 'inormal' },
                        { i: 'repost', kind: 'إعادة نشر', c: '#00ba7c', t: 'أعاد yousef1098 نشر منشورك', w: '٢٠ د' },
                        { i: 'person', kind: 'متابعات', c: '#1d9bf0', t: 'تابعك shaddoh', w: 'ساعة', who: 'shaddoh' },
                        { i: 'person', kind: 'متابعات', c: '#1d9bf0', t: 'تابعك POWR AbuSwe7l', w: 'ساعتان', who: 'ASwe7l' },
                        { i: 'comment', kind: 'ردود', c: '#1d9bf0', t: 'رد ireim على منشورك: «كفو 👑»', w: 'ساعتان' },
                        { i: 'at', kind: 'ردود', c: '#1d9bf0', t: 'أشار إليك @Level_One في منشور', w: 'أمس', who: 'uar' },
                    ].filter(n => notifFilter === 'الكل' || n.kind === notifFilter).map((n, i) => (
                        <button key={i} className="x-notif" onClick={() => n.who ? openProfileOf(n.who) : toast.show('فتح الإشعار')}><span style={{ color: n.c }}><Ico n={n.i} s={22} filled={n.i === 'heart' || n.i === 'person'} /></span><p>{n.t}<em>{n.w}</em></p></button>
                    ))}
                </div>
            </>)}
            {tab === 'msgs' && (<>
                <header className="x-hd"><span className="x-tabs single"><button className="on">الرسائل</button></span><button aria-label="رسالة جديدة" onClick={() => toast.show('الرسائل غير متاحة حالياً')}><Ico n="compose" s={20} /></button></header>
                <div className="ap2-body">
                    <div className="ap1-chips x-cats">{(['الكل', 'معروف', 'طلبات'] as const).map(c => <button key={c} className={`ap1-chip${msgFilter === c ? ' is-on' : ''}`} onClick={() => setMsgFilter(c)}>{c}</button>)}</div>
                    {[
                        { n: 'iMSA3Dq', h: 'iMSA3Dq', from: '#0ea5e9', to: '#6d28d9', w: '٢ د', t: 'شفت البث؟ 😂', req: false },
                        { n: 'POWR AbuSwe7l', h: 'ASwe7l', av: 'abu-saad/avatars/x-ASwe7l.jpg', from: '#f97316', to: '#7c2d12', w: '١٨ د', t: 'كفو يا أبو سعد 👑', req: false },
                        { n: 'LVL1 Saad', h: '_lS3D', av: 'abu-saad/avatars/x-_lS3D.jpg', from: '#1d9bf0', to: '#0b2f6b', w: 'ساعة', t: 'الليلة بث مشترك؟', req: false },
                        { n: 'oFLaG', h: 'oFLaGx', av: 'abu-saad/avatars/x-oFLaGx.jpg', from: '#8b5cf6', to: '#3b1d77', w: '٣ س', t: 'حياك فلة لفل ون اليوم 🧡', req: true },
                    ].filter(c => msgFilter === 'الكل' || (msgFilter === 'طلبات' ? c.req : !c.req)).map(c => (
                        <div key={c.h} className="x-msgrow"><P1Avatar name={c.n.slice(0, 1)} from={c.from} to={c.to} size={52} img={c.av} /><div><b>{c.n}</b><small>@{c.h} · {c.w}</small><p>{c.t}</p></div></div>
                    ))}
                </div>
            </>)}
            <P1TabBar dark items={tabs} value={tab} onChange={setTab} />
            {compose && (
                <P1Sheet title="منشور جديد" onClose={() => setCompose(false)} className="dark">
                    <div className="ap2-sheet-list">
                        <textarea className="x-compose" value={txt} onChange={e => setTxt(e.target.value)} placeholder="وش يحدث؟!" aria-label="نص المنشور" rows={4} autoFocus />
                        {draftImg && <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', maxHeight: 130 }}><img src={draftImg} alt="" style={{ width: '100%', objectFit: 'cover' }} /><button onClick={() => setDraftImg(undefined)} style={{ position: 'absolute', top: 6, left: 6, width: 26, height: 26, borderRadius: '50%', background: 'rgba(0,0,0,.65)', color: '#fff' }}>✕</button></div>}
                        <div className="x-compose-foot"><button aria-label="صورة" onClick={() => setDraftImg(d => d ? undefined : ph('riyadh-night'))}><Ico n="camera" s={20} /></button><span className="x-ccount" style={{ color: txt.length > 280 ? '#f4212e' : undefined }}>{280 - txt.length}</span><button className="ap2-pill" disabled={!txt.trim() || txt.length > 280} onClick={publish}>نشر</button></div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* ---------- post detail (uses same visual language) ---------- */
const XPDetail: React.FC<{ p: XP; liked: boolean; reposted: boolean; onLike: () => void; onRepost: () => void; onShare: () => void; onProfile: () => void }> = ({ p, liked, reposted, onLike, onRepost, onShare, onProfile }) => (
    <article className="x-post x-detail">
        <button className="x-post-av" onClick={onProfile} aria-label={`ملف ${p.n}`}><P1Avatar name={p.n.slice(0, 1)} from={p.from} to={p.to} size={46} img={p.av} /></button>
        <div className="x-main">
            <div className="x-top"><button className="x-name" onClick={onProfile}><b>{p.n}</b></button>{p.v && <Ico n="verified" s={14} className="ap2-verified" />}<span>@{p.h}</span></div>
            <p className="x-text x-detail-text">{p.t}</p>
            {p.img && <div className="x-img"><img src={p.img} alt="" /></div>}
            {p.imgs && <div className="x-pics">{p.imgs.map((x, i) => <img key={i} src={x} alt="" />)}</div>}
            <div className="x-detail-meta"><span>{p.w}</span><span>·</span><b>{fmtN(p.vw)}</b><span>مشاهدة</span></div>
            <div className="x-detail-stats"><span><b>{fmtK(p.r)}</b> رد</span><span><b>{fmtK(p.l)}</b> إعجاب</span><span><b>{fmtK(p.r)}</b> إعادة نشر</span></div>
            <div className="x-acts x-detail-acts"><button onClick={onLike} className={liked ? 'on pink' : ''}><Ico n="heart" s={20} /><span>إعجاب</span></button><button onClick={onRepost} className={reposted ? 'on green' : ''}><Ico n="repost" s={20} /><span>إعادة نشر</span></button><button onClick={onShare}><Ico n="share" s={20} /><span>مشاركة</span></button></div>
        </div>
    </article>
);

const ReplyInput: React.FC<{ onSend: (t: string) => void }> = ({ onSend }) => {
    const [v, setV] = useState('');
    const go = () => { const t = v.trim(); if (!t) return; setV(''); onSend(t); };
    return <div className="x-replyin"><input value={v} onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }} placeholder="اكتب رداً" aria-label="اكتب رداً" /><button className="ap2-pill" onClick={go} disabled={!v.trim()}>رد</button></div>;
};

/* ---------- X direct message chat ---------- */
const XChat: React.FC<{ user: { n: string; h: string; av?: string; from: string; to: string }; onBack: () => void }> = ({ user, onBack }) => {
    const [msgs, setMsgs] = useState([{ me: false, t: `هلا والله يا ${ME.name.split(' | ')[0]} 👋`, w: '٤:١٢ م' }, { me: true, t: 'هلا بك 🤍', w: '٤:١٣ م' }, { me: false, t: 'البث الليلة الساعة ٩؟', w: '٤:١٤ م' }]);
    const [v, setV] = useState('');
    const toast = useToast();
    const send = () => { const t = v.trim(); if (!t) return; setV(''); setMsgs(m => [...m, { me: true, t, w: 'الآن' }]); setTimeout(() => setMsgs(m => [...m, { me: false, t: 'تمام 👌', w: 'الآن' }]), 700); };
    return (
        <div className="aspv-page ap1 dark ap2 ap2-x x-chat">
            <header className="x-hd x-chd"><button aria-label="رجوع" onClick={onBack}><Ico n="chev-r" s={22} /></button><P1Avatar name={user.n.slice(0, 1)} from={user.from} to={user.to} size={34} img={user.av} /><div className="x-ptitle"><b>{user.n}</b><small>@{user.h}</small></div><button aria-label="اتصال" onClick={() => toast.show(`جاري الاتصال الصوتي مع @${user.h}...`)}><Ico n="phone" s={19} /></button></header>
            <div className="x-msgs">{msgs.map((m, i) => <div key={i} className={`x-msg${m.me ? ' me' : ''}`}>{m.t}<em>{m.w}</em></div>)}</div>
            <div className="x-replybox"><div className="x-replyin"><input value={v} onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} placeholder="ابدأ رسالة جديدة" aria-label="رسالة" /><button className="ap2-pill" onClick={send} disabled={!v.trim()}>إرسال</button></div></div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};
