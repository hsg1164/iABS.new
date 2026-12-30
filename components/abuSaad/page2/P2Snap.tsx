import React, { useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, useToast, P1Toast, ph, rTime } from '../page1/P1Kit';
import { LEVEL_ONE, fmtK } from './p2-real';
import { PEOPLE, personAvatar, personColors, personHandle, type Person } from './people';
import { askChatAI, loadAiChat, saveAiChat } from './p2-chat-ai';
import './page2-social.css';
import './page2-snap.css';

type P = ScreenProps;
const Ico = P1Icon;

/* ---------- photo library (real photos) ---------- */
const GALLERY: string[] = [
    'riyadh-night', 'riyadh-night2', 'kafd', 'kafd2', 'boulevard', 'riyadhseason', 'olaya', 'diriyah',
    'alulaar', 'hegra2', 'taif', 'jeddah', 'jeddah2', 'jeddah3', 'haram2', 'nabawi', 'camel', 'sarawat',
    'gaming-setup', 'kabsa2', 'coffee', 'food-coffee', 'sport-stadium', 'riyadh2', 'ulra',
].map(ph).concat([
    'abu-saad/photos/photo/photo4.png', 'abu-saad/photos/photo/photo5.png', 'abu-saad/photos/photo/photo6.png',
    'abu-saad/photos/photo/photo7.png', 'abu-saad/photos/photo/photo8.png', 'abu-saad/photos/photo/photo9.png',
    'abu-saad/photos/photo/photo10.png', 'abu-saad/photos/photo/photo11.png', 'abu-saad/photos/photo/photo12.png',
    'abu-saad/photos/photo/photo13.png', 'abu-saad/photos/photo/G4njZA1XMAARc_L.png', 'abu-saad/photos/photo/G9rMKKZXwAAZ_me.png',
    'abu-saad/photos/photo/HBiR8pMWQAARBPh.png', 'abu-saad/photos/photo/HFsgR9GWQAAp00Z.png', 'abu-saad/photos/photo/HUoQd7_WoAAcbUH.png',
    'abu-saad/photos/photo/HWkJ-gjWkAAPaTx.png', 'abu-saad/photos/photo/HXOmTFIWgAADam0.png', 'abu-saad/photos/photo/HXWgNHLWAAA0-o1.png',
    'abu-saad/photos/photo/0fc7382d-a47e-433e-9e7d-10cae2cd9665.jpg', 'abu-saad/photos/photo/106bb4f5-2b3e-47e4-8bd4-e103ac15224b.jpg',
    'abu-saad/photos/photo/4ce8a878-1f18-4bdd-a143-f86d07c642b1.jpg', 'abu-saad/photos/photo/7465f934-7856-4ba6-8b21-3ef1d1d0ba00.jpg',
    'abu-saad/photos/photo/86d519f5-bf52-42a8-92e5-8b3050235561.jpg', 'abu-saad/photos/photo/89598459-d07a-4486-8a70-5c24a8fed63b.jpg',
    'abu-saad/photos/photo/8cc5d4ed-1d9e-4c1c-9948-3688e5062dc1.jpg', 'abu-saad/photos/photo/943bc937-dbe2-4274-96c3-ae7a9a9daf35.jpg',
]);

/* ---------- lenses: css filter + emoji overlay ---------- */
type Lens = { n: string; e: string; f: string; big?: boolean };
const LENSES: Lens[] = [
    { n: 'لا عدسة', e: '', f: 'none' },
    { n: 'النما 🐜', e: '🐜', f: 'saturate(1.15) contrast(1.05)' },
    { n: 'التاج 👑', e: '👑', f: 'sepia(.22) saturate(1.35) contrast(1.05)', big: true },
    { n: 'جيمر 🎮', e: '🎮', f: 'hue-rotate(-14deg) saturate(1.25)' },
    { n: 'قمر 🌙', e: '🌙', f: 'grayscale(.35) brightness(1.06) contrast(1.05)' },
    { n: 'رياضي ⚽', e: '⚽', f: 'contrast(1.1) saturate(1.3)' },
    { n: 'بنفسجي 💜', e: '💜', f: 'hue-rotate(240deg) saturate(1.2)' },
    { n: 'أبيض وأسود 🖤', e: '🖤', f: 'grayscale(1) contrast(1.12)' },
    { n: 'دفء 🔥', e: '🔥', f: 'sepia(.4) saturate(1.4)' },
    { n: 'حالم ✨', e: '✨', f: 'blur(.6px) brightness(1.08) saturate(1.15)' },
    { n: 'ريترو 📼', e: '📼', f: 'sepia(.6) contrast(.95) saturate(.8)' },
];

/* ---------- geofilters ---------- */
const GEOS = [
    { c: 'الرياض', s: 'بوليفارد سيتي', e: '🌆' },
    { c: 'الرياض', s: 'المملكة أرينا', e: '🏟️' },
    { c: 'الرياض', s: 'مركز الملك عبدالله المالي', e: '🏙️' },
    { c: 'أبها', s: 'السودة', e: '⛰️' },
    { c: 'سراة عبيدة', s: 'سراة عبيدة', e: '🏡' },
    { c: 'جدة', s: 'كورنيش جدة', e: '🌊' },
    { c: 'العلا', s: 'مدائن صالح', e: '🏜️' },
    { c: 'مكة المكرمة', s: 'الحرم المكي', e: '🕋' },
];

/* ---------- friends (real Level One handles) ---------- */
const av = (h: string) => `abu-saad/avatars/x-${h}.jpg`;
type Friend = { n: string; h: string; img: string; from: string; to: string; streak: number; score: string; on?: boolean; notes: string[] };
const byHandle = (h: string) => LEVEL_ONE.find(x => x.handle === h);
const FRIENDS: Friend[] = [
    { n: 'iABS 👑', h: 'iabsq', img: 'abu-saad/avatars/x-iabs.jpg', from: '#f59e0b', to: '#7c2d12', streak: 0, score: '428,910', on: true, notes: ['أفضل صديق', 'الشلة'] },
    { n: 'POWR SHoNgxBoNg', h: 'SHoNgxBoNgYT', img: av('SHoNgxBoNgYT'), from: '#f97316', to: '#7c2d12', streak: 148, score: '1,240,500', on: true, notes: ['POWR'] },
    { n: 'POWR AbuSwe7l', h: 'ASwe7l', img: av('ASwe7l'), from: '#f97316', to: '#7c2d12', streak: 74, score: '512,300', on: true, notes: ['POWR', 'الشلة'] },
    { n: 'LVL1 Saad', h: '_lS3D', img: av('_lS3D'), from: '#1d9bf0', to: '#0b2f6b', streak: 62, score: '184,320', on: true, notes: ['لفل ون'] },
    { n: 'LVL1 KBK', h: 'Binn_karama', img: av('Binn_karama'), from: '#ec4899', to: '#831843', streak: 41, score: '96,140', notes: ['لفل ون'] },
    { n: 'LVL1 AboMishal.', h: 't2iid', img: av('t2iid'), from: '#0ea5e9', to: '#0c4a6e', streak: 28, score: '92,140', notes: ['لفل ون'] },
    { n: 'LVL1 ابو ملك', h: 'iMLKq1', img: av('iMLKq1'), from: '#7c3aed', to: '#3b1d77', streak: 22, score: '77,600', notes: ['لفل ون'] },
    { n: 'LVL1 xPrO', h: 'xxpro77', img: av('xxpro77'), from: '#22c55e', to: '#14532d', streak: 15, score: '51,870', notes: ['لفل ون'] },
    { n: 'LVL1 Mishal', h: 'Cerveeee', img: av('Cerveeee'), from: '#14b8a6', to: '#134e4a', streak: 12, score: '44,210', notes: ['لفل ون'] },
    { n: 'LVL1 Harib', h: '7BH_0', img: av('7BH_0'), from: '#22c55e', to: '#14532d', streak: 9, score: '33,410', notes: ['لفل ون'] },
    { n: 'LVL1 MoJx', h: 'iM0Jx', img: av('iM0Jx'), from: '#6366f1', to: '#312e81', streak: 7, score: '28,050', notes: ['لفل ون'] },
    { n: 'LVL1 FAISAL', h: 'xiuui_', img: av('xiuui_'), from: '#0ea5e9', to: '#0c4a6e', streak: 4, score: '19,300', notes: ['لفل ون'] },
    { n: 'oFLaG', h: 'oFLaGx', img: av('oFLaGx'), from: '#8b5cf6', to: '#3b1d77', streak: 54, score: '215,400', on: true, notes: ['لفل ون'] },
    { n: 'Firas', h: 'vFiras3', img: av('vFiras3'), from: '#0ea5e9', to: '#0369a1', streak: 38, score: '142,800', on: true, notes: ['لفل ون'] },
    { n: 'LVL1 S6MITO', h: 's6mito', img: av('s6mito'), from: '#f59e0b', to: '#78350f', streak: 31, score: '118,900', notes: ['لفل ون'] },
    { n: 'Azzz | عبدالعزيز', h: 'uar', img: av('uar'), from: '#f97316', to: '#7c2d12', streak: 89, score: '490,200', on: true, notes: ['الرئيس التنفيذي'] },
    { n: 'POWR JASER', h: 'POWR_JASER', img: av('POWR_JASER'), from: '#ea580c', to: '#7c2d12', streak: 64, score: '620,100', notes: ['POWR'] },
    { n: 'POWR EAGLE', h: 'iEagleee', img: av('iEagleee'), from: '#dc2626', to: '#7f1d1d', streak: 47, score: '340,750', notes: ['POWR'] },
    { n: 'Ali Al-Hashemi', h: 'xlxwi', img: av('xlxwi'), from: '#eab308', to: '#713f12', streak: 29, score: '164,300', on: true, notes: ['لفل ون'] },
    { n: 'LVL1 xEiD', h: '2ennd', img: av('2ennd'), from: '#10b981', to: '#064e3b', streak: 25, score: '129,400', notes: ['لفل ون'] },
];

/* ---------- stories: real creators, real photos as snaps ---------- */
type Snap = { img: string; cap: string; w: string; lens?: number; geo?: string; vid?: string };
type Story = { f: Friend; snaps: Snap[] };
const STORY_DEFS: { h: string; snaps: Snap[] }[] = [
    { h: 'iabsq', snaps: [
        { img: ph('riyadh-night'), cap: 'الليلة بث 🔴 FiveM — MT RP · #StayOne', w: 'قبل ٢٠ د', lens: 2, geo: 'الرياض · بوليفارد سيتي' },
        { img: ph('gaming-setup'), cap: 'تجهيزات البث 🎮 منوّريـن', w: 'قبل ساعتين', geo: 'الرياض' },
        { img: ph('riyadhseason'), cap: 'أجواء موسم الرياض 🎡', w: 'قبل ٤ س', lens: 8, geo: 'الرياض' },
    ] },
    { h: 'SHoNgxBoNgYT', snaps: [
        { img: ph('sport-stadium'), cap: 'المباراة الليلة 🔥 منوّرين', w: 'قبل ٣٠ د', geo: 'الرياض · المملكة أرينا' },
        { img: ph('gaming-setup'), cap: 'بث مباشر على Kick 🎮', w: 'قبل ٣ س', lens: 3 },
    ] },
    { h: 'ASwe7l', snaps: [
        { img: ph('boulevard'), cap: 'ليلة موسم الرياض 🎡', w: 'قبل ساعة', lens: 1, geo: 'الرياض · بوليفارد وورلد' },
    ] },
    { h: '_lS3D', snaps: [
        { img: ph('kafd'), cap: 'الرياض بالليل شي ثاني 🌃💙', w: 'قبل ٤٠ د', lens: 4, geo: 'الرياض · كافد' },
        { img: ph('coffee'), cap: 'قهوة العصر ☕', w: 'قبل ٣ س' },
    ] },
    { h: 'Binn_karama', snaps: [
        { img: ph('kabsa2'), cap: 'عشا الليلة 😋 كبسة نجد', w: 'قبل ١٥ د', lens: 8 },
        { img: ph('riyadh-night2'), cap: 'طالعين البث 🎮', w: 'قبل ساعتين', geo: 'الرياض' },
    ] },
    { h: 't2iid', snaps: [
        { img: ph('jeddah'), cap: 'أجواء جدة 🌊', w: 'قبل ٥٠ د', lens: 5, geo: 'جدة · الكورنيش' },
    ] },
    { h: 'iMLKq1', snaps: [
        { img: ph('taif'), cap: 'أبها والضباب 🌫️💚', w: 'قبل ساعة', lens: 4, geo: 'أبها · السودة' },
        { img: ph('camel'), cap: 'تراثنا 🤍', w: 'قبل ٤ س', lens: 0 },
    ] },
    { h: 'xxpro77', snaps: [
        { img: ph('hegra2'), cap: 'العلا تستاهل الزيارة 🏜️', w: 'قبل ساعتين', lens: 6, geo: 'العلا · مدائن صالح' },
    ] },
    { h: '7BH_0', snaps: [
        { img: ph('haram2'), cap: 'اللهم لك الحمد 🤍', w: 'قبل ٣ س', geo: 'مكة المكرمة' },
    ] },
    { h: 'Cerveeee', snaps: [
        { img: ph('diriyah'), cap: 'الدرعية التاريخية 🏛️', w: 'قبل ساعة', lens: 10, geo: 'الرياض · الدرعية' },
    ] },
    { h: 'oFLaGx', snaps: [
        { img: 'abu-saad/photos/photo/G4njZA1XMAARc_L.png', cap: 'أجواء فلة لفل ون 🏰🧡', w: 'قبل ٢٥ د', lens: 2, geo: 'الرياض' },
    ] },
    { h: 'vFiras3', snaps: [
        { img: ph('olaya'), cap: 'طلعة شباب لفل ون بالرياض 🌃', w: 'قبل ساعة', lens: 8, geo: 'الرياض · العليا' },
    ] },
    { h: 's6mito', snaps: [
        { img: 'abu-saad/photos/photo/0fc7382d-a47e-433e-9e7d-10cae2cd9665.jpg', cap: 'النما مسوي فيها مدير البيت 🐜😂', w: 'قبل ٢ س', lens: 1 },
    ] },
    { h: 'uar', snaps: [
        { img: 'abu-saad/photos/photo/HFsgR9GWQAAp00Z.png', cap: 'Level One 🧡 قادم بقوة', w: 'قبل ٤ س', geo: 'الرياض' },
    ] },
    { h: 'POWR_JASER', snaps: [
        { img: ph('riyadhseason'), cap: 'موسم الرياض مع الشباب 🎡', w: 'قبل ٣ س', lens: 8, geo: 'الرياض' },
    ] },
    { h: 'xlxwi', snaps: [
        { img: ph('gaming-setup'), cap: 'بث الليلة MT RP 🔥', w: 'قبل ٤٥ د', lens: 3, geo: 'الرياض' },
    ] },
];
const STORIES: Story[] = STORY_DEFS.map(d => ({ f: FRIENDS.find(f => f.h === d.h) || FRIENDS[1], snaps: d.snaps }));
const friendByHandle = (h: string) => FRIENDS.find(f => f.h === h) || FRIENDS[1];
const friendFromPerson = (p: Person): Friend => { const [from, to] = personColors(p); return { n: p.name, h: personHandle(p), img: personAvatar(p.handle), from, to, streak: 0, score: '—', notes: [p.clan], on: false }; };

const SPOTS = [
    { n: 'بوليفارد سيتي', d: '٤ أصدقاء', x: '58%', y: '46%', img: 'boulevard', h: 'iabsq' },
    { n: 'المملكة أرينا', d: '٢ صديق', x: '30%', y: '34%', img: 'sport-stadium', h: 'SHoNgxBoNgYT' },
    { n: 'برج المملكة', d: '٣ أصدقاء', x: '44%', y: '62%', img: 'olaya', h: 'ASwe7l' },
    { n: 'كافد', d: 'صديقان', x: '72%', y: '28%', img: 'kafd', h: '_lS3D' },
    { n: 'السودة · أبها', d: 'صديق', x: '18%', y: '70%', img: 'taif', h: 'iMLKq1' },
];

/* ---------- Snapchat app ---------- */
export const SnapApp: React.FC<P> = () => {
    const [tab, setTab] = useState<'cam' | 'chat' | 'map' | 'spot' | 'stories'>('cam');
    const [src, setSrc] = useState(ph('riyadh-night'));
    const [lens, setLens] = useState(0);
    const [front, setFront] = useState(false);
    const [geoOn, setGeoOn] = useState(true);
    const [geoIdx, setGeoIdx] = useState(0);
    const [sheet, setSheet] = useState<'gallery' | 'geo' | 'send' | 'memories' | 'search' | null>(null);
    const [cap, setCap] = useState<{ src: string; lens: number; geo: string | null } | null>(null);
    const [myMemories, setMyMemories] = useState<{ src: string; lens: number; geo: string | null; w: string }[]>([
        { src: ph('gaming-setup'), lens: 3, geo: 'الرياض', w: 'أمس' },
        { src: ph('kafd'), lens: 4, geo: 'الرياض · كافد', w: 'قبل يومين' },
    ]);
    const [myStory, setMyStory] = useState<Snap[]>([]);
    const [viewing, setViewing] = useState<{ story: Story; idx: number; mine?: boolean } | null>(null);
    const [sendTo, setSendTo] = useState<Record<string, boolean>>({});
    const [chatWith, setChatWith] = useState<Friend | null>(null);
    const [likedSpot, setLikedSpot] = useState<Record<number, boolean>>({});
    const emptyStory: Story = { f: { ...FRIENDS[0], n: 'قصتك', h: 'me' }, snaps: [] };
    const toast = useToast();
    const L = LENSES[lens];
    const geo = GEOS[geoIdx];

    const openStory = (story: Story, idx = 0) => { if (!story.snaps.length) { toast.show('ما عندك قصص بعد — صوّر سناب وأضفه لقصتك 👻'); return; } setViewing({ story, idx }); };
    const advance = (dir: number) => setViewing(v => {
        if (!v) return v;
        const n = v.idx + dir;
        if (n < 0) return v;
        if (n >= v.story.snaps.length) return null;
        return { ...v, idx: n };
    });
    const shoot = () => setCap({ src, lens, geo: geoOn ? `${geo.c} · ${geo.s}` : null });
    const saveMemory = () => { if (!cap) return; setMyMemories(m => [{ ...cap, w: 'الآن' }, ...m]); toast.show('حُفظ في الذكريات 👻'); setCap(null); };
    const addStory = () => {
        if (!cap) return;
        const s: Snap = { img: cap.src, cap: cap.geo ? `📍 ${cap.geo}` : 'سناب جديد 👻', w: 'الآن', lens: cap.lens, geo: cap.geo || undefined };
        setMyStory(m => [...m, s]); setCap(null); toast.show('أُضيفت إلى قصتك ✨'); setTab('cam');
    };
    const sendSnap = () => {
        const names = Object.keys(sendTo).filter(k => sendTo[k]);
        if (!names.length) { toast.show('اختر صديقاً أولاً'); return; }
        setSendTo({}); setSheet(null); setCap(null); toast.show(`أُرسل السناب إلى ${names.length} ${names.length === 1 ? 'صديق' : 'أصدقاء'} 👻`);
    };

    /* ===== story viewer overlay ===== */
    if (viewing) {
        const snap = viewing.story.snaps[viewing.idx];
        const sl = LENSES[snap.lens || 0];
        return (
            <div className="aspv-page ap1 dark ap2 ap2-sc scx sc-viewer">
                <div className="scv-media">
                    <img src={snap.img} alt="" style={{ filter: sl.f }} />
                    {sl.e && <span className={`scv-emoji${sl.big ? ' big' : ''}`}>{sl.e}</span>}
                    <div className="scv-bars">{viewing.story.snaps.map((_, i) => <i key={i} className={i <= viewing.idx ? 'on' : ''} />)}</div>
                    <header className="scv-hd">
                        <P1Avatar name={viewing.story.f.n.slice(0, 1)} from={viewing.story.f.from} to={viewing.story.f.to} size={34} img={viewing.story.f.img} />
                        <div><b>{viewing.story.f.n}</b><small>{snap.w}</small></div>
                        <button aria-label="إغلاق" onClick={() => setViewing(null)}><Ico n="x" s={20} /></button>
                    </header>
                    <button className="scv-nav left" aria-label="السابق" onClick={() => advance(-1)} />
                    <button className="scv-nav right" aria-label="التالي" onClick={() => advance(1)} />
                    <div className="scv-foot">
                        <p>{snap.cap}</p>
                        {snap.geo && <span className="scv-geo"><Ico n="pin" s={12} /> {snap.geo}</span>}
                        <div className="scv-reply"><input placeholder={`رد على ${viewing.story.f.n}`} aria-label="رد" onKeyDown={e => { if (e.key === 'Enter') { (e.target as HTMLInputElement).value = ''; toast.show('أُرسل ردك 👻'); } }} /><button aria-label="إرسال" onClick={() => toast.show('أرسلت ❤️')}><Ico n="heart" s={19} filled /></button><button aria-label="مشاركة" onClick={() => toast.show('تم نسخ رابط القصة')}><Ico n="share" s={18} /></button></div>
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ===== chat conversation ===== */
    if (chatWith) {
        return <ScChat friend={chatWith} onBack={() => setChatWith(null)} onStory={() => { const s = STORIES.find(x => x.f.h === chatWith.h); if (s) openStory(s); else toast.show('لا توجد قصة حالياً'); }} toast={toast.show} />;
    }

    const myStoryCard: Story = { f: myStory.length ? { ...FRIENDS[0], n: 'قصتي', h: 'me' } : { ...FRIENDS[0], n: 'إضافة إلى قصتي', h: 'me' }, snaps: myStory.length ? myStory.map(s => ({ img: s.img, cap: s.cap, w: s.w, lens: s.lens, geo: s.geo })) : [] };

    return (
        <div className="aspv-page ap1 dark ap2 ap2-sc scx">
            {/* ================= CAMERA ================= */}
            {tab === 'cam' && (
                <div className="sc-cam">
                    <div className="sc-view">
                        <img src={src} alt="" style={{ filter: L.f, transform: front ? 'scaleX(-1)' : 'none' }} />
                        {L.e && <span className={`sc-view-emoji${L.big ? ' big' : ''}`}>{L.e}</span>}
                    </div>
                    <header className="sc-hd">
                        <button aria-label="ملفي" onClick={() => { setTab('stories'); toast.show('قصصي 👻'); }}><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={34} img="abu-saad/avatars/x-iabs.jpg" /></button>
                        <span className="sc-hd-title">snapchat</span>
                        <button aria-label="بحث العدسات" onClick={() => setSheet('search')}><Ico n="search" s={20} /></button>
                        <button aria-label="إعدادات" onClick={() => { setSheet('memories'); toast.show('الذكريات والأرشيف'); }}><Ico n="settings" s={20} /></button>
                    </header>
                    <div className="sc-lens-tag">{L.n}{geoOn ? ` · ${geo.c}` : ''}</div>
                    <div className="sc-cam-side">
                        <button aria-label="تبديل الكاميرا" onClick={() => { setFront(f => !f); setSrc(front ? ph('riyadh-night') : ph('kafd')); toast.show(front ? 'الكاميرا الخلفية' : 'الكاميرا الأمامية'); }}><Ico n="refresh" s={20} /></button>
                        <button aria-label="الموقع" className={geoOn ? 'on' : ''} onClick={() => { setGeoOn(g => !g); toast.show(geoOn ? 'أُوقف الموقع الجغرافي' : `الموقع: ${geo.c} · ${geo.s}`); }}><Ico n="pin" s={20} /></button>
                        <button aria-label="تغيير الموقع" onClick={() => setSheet('geo')}><Ico n="globe" s={20} /></button>
                        <button aria-label="الذكريات" onClick={() => setSheet('memories')}><Ico n="photos" s={20} /></button>
                    </div>
                    {geoOn && <div className="sc-geo-strip"><span>{geo.e}</span><b>{geo.c}</b><small>{geo.s}</small></div>}
                    <div className="sc-lenses">
                        {LENSES.map((l, i) => <button key={i} className={lens === i ? 'on' : ''} onClick={() => setLens(i)} aria-label={l.n}>{l.e || '⦸'}</button>)}
                    </div>
                    <div className="sc-bottom">
                        <button className="sc-pick" aria-label="إضافة صورة" onClick={() => setSheet('gallery')}><Ico n="photos" s={20} /><em>إضافة صورة</em></button>
                        <button className="sc-shoot" aria-label="تصوير" onClick={shoot}><span /></button>
                        <button className="sc-pick" aria-label="كاميرا وهمية" onClick={() => { setFront(f => !f); setSrc(front ? ph('riyadh-night') : 'abu-saad/photos/photo/86d519f5-bf52-42a8-92e5-8b3050235561.jpg'); toast.show(front ? 'كاميرا خلفية وهمية 📸' : 'كاميرا أمامية وهمية 🤳'); }}><Ico n="camera" s={20} /><em>كاميرا وهمية</em></button>
                    </div>
                </div>
            )}

            {/* ================= STORIES ================= */}
            {tab === 'stories' && (<>
                <div className="sc-chat-head"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={36} img="abu-saad/avatars/x-iabs.jpg" /><span>القصص</span><span className="ap1-head-tools"><button className="ap1-icbtn sc-ic" aria-label="بحث" onClick={() => setSheet('search')}><Ico n="search" s={21} /></button><button className="ap1-icbtn sc-ic" aria-label="إضافة" onClick={() => setTab('cam')}><Ico n="camera" s={21} /></button></span></div>
                <div className="ap2-body">
                    <button className="sc-myrow" onClick={() => openStory(myStoryCard)}>
                        <span className={`sc-myring${myStory.length ? ' has' : ''}`}><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={54} img="abu-saad/avatars/x-iabs.jpg" /><i><Ico n="plus" s={12} /></i></span>
                        <div className="sc-main"><b>قصتي</b><small>{myStory.length ? `${myStory.length} سنابات · آخرها الآن` : 'اضغط لإضافة سناب'}</small></div>
                        {myStory.length ? <b className="sc-count">{myStory.length}</b> : null}
                    </button>
                    <div className="sc-sec">القصص · Level One و POWR 🧡</div>
                    <div className="sc-storygrid">
                        {STORIES.map(s => (
                            <button key={s.f.h} className="sc-storycard ap2-cover" onClick={() => openStory(s)}>
                                <img src={s.snaps[0].img} alt="" loading="lazy" />
                                <span className="sc-storycard-ring"><P1Avatar name={s.f.n.slice(0, 1)} from={s.f.from} to={s.f.to} size={40} img={s.f.img} /></span>
                                <em>{s.f.n}</em>
                                <small>{s.snaps.length} سناب · {s.snaps[0].w}</small>
                            </button>
                        ))}
                    </div>
                </div>
            </>)}

            {/* ================= CHAT ================= */}
            {tab === 'chat' && (<>
                <div className="sc-chat-head"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={36} img="abu-saad/avatars/x-iabs.jpg" /><span>الدردشة</span><span className="ap1-head-tools"><button className="ap1-icbtn sc-ic" aria-label="بحث" onClick={() => setSheet('search')}><Ico n="search" s={21} /></button><button className="ap1-icbtn sc-ic" aria-label="إضافة" onClick={() => toast.show('إضافة أصدقاء من جهات الاتصال')}><Ico n="user-plus" s={21} /></button></span></div>
                <div className="ap2-body">
                    <div className="sc-strip">
                        {STORIES.slice(0, 8).map(s => <button key={s.f.h} className="sc-stripitem" onClick={() => openStory(s)}><span className="sc-storyring"><P1Avatar name={s.f.n.slice(0, 1)} from={s.f.from} to={s.f.to} size={48} img={s.f.img} /></span><em>{s.f.n.split(' ').slice(-1)[0]}</em></button>)}
                    </div>
                    <div className="sc-sec">الأصدقاء · {FRIENDS.length}</div>
                    {FRIENDS.map(f => {
                        const hasStory = STORIES.some(s => s.f.h === f.h);
                        return (
                            <div key={f.h} className="sc-row">
                                <button className="sc-rowmain" onClick={() => setChatWith(f)}>
                                    <span className="sc-avwrap"><P1Avatar name={f.n.slice(0, 1)} from={f.from} to={f.to} size={48} img={f.img} />{f.on && <i className="sc-on" />}</span>
                                    <div className="sc-main"><b>{f.n}</b><small>{f.notes.join(' · ')} · {f.score} نقطة</small></div>
                                    {f.streak > 0 && <em className="sc-streak">🔥 {f.streak}</em>}
                                </button>
                                {hasStory && <button className="sc-rowstory" aria-label={`قصة ${f.n}`} onClick={() => openStory(STORIES.find(s => s.f.h === f.h)!)}><Ico n="circle" s={18} /></button>}
                            </div>
                        );
                    })}
                </div>
            </>)}

            {/* ================= MAP ================= */}
            {tab === 'map' && (
                <div className="sc-map">
                    <img src={ph('riyadh2')} alt="" className="sc-map-bg" />
                    <header className="sc-map-hd">
                        <button className="sc-map-pill" onClick={() => setSheet('geo')}><Ico n="pin" s={14} /> {geo.c} · {geo.s}</button>
                        <div className="sc-map-tools"><button aria-label="تحديث الموقع" onClick={() => { setGeoIdx(i => (i + 1) % GEOS.length); const g = GEOS[(geoIdx + 1) % GEOS.length]; toast.show(`تم تحديث موقعك: ${g.c} · ${g.s}`); }}><Ico n="refresh" s={19} /></button><button aria-label="بحث" onClick={() => toast.show('ابحث عن أصدقائك على الخريطة')}><Ico n="search" s={19} /></button></div>
                    </header>
                    {SPOTS.map(s => (
                        <button key={s.n} className="sc-pin" style={{ left: s.x, top: s.y }} onClick={() => { const st = STORIES.find(x => x.f.h === s.h); if (st) openStory(st); }}>
                            <P1Avatar name="أ" from="#8b5cf6" to="#4c1d95" size={30} img={friendByHandle(s.h).img} /><span className="sc-pin-dot" />
                            <div className="sc-pin-card"><b>{s.n}</b><small>{s.d}</small></div>
                        </button>
                    ))}
                    <div className="sc-map-me"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={40} img="abu-saad/avatars/x-iabs.jpg" ring /><small>أنت هنا · {geo.c}</small></div>
                    <div className="sc-map-card">
                        <div className="sc-map-cardhd"><b>الأماكن القريبة</b><span>{geo.c}</span></div>
                        <div className="sc-map-places">
                            {SPOTS.map(s => <button key={s.n} onClick={() => toast.show(`${s.n} · ${s.d}`)}><img src={ph(s.img)} alt="" /><em>{s.n}</em></button>)}
                        </div>
                    </div>
                </div>
            )}

            {/* ================= SPOTLIGHT ================= */}
            {tab === 'spot' && (<>
                <div className="sc-chat-head"><span>سبوتلايت</span><span className="ap1-head-tools"><button className="ap1-icbtn sc-ic" aria-label="بحث" onClick={() => tab === 'spot' ? setSheet('gallery') : null}><Ico n="search" s={21} /></button></span></div>
                <div className="sc-spot">
                    {[
                        { img: 'boulevard', n: '@iabsq', t: 'أجواء موسم الرياض 🎡 #StayOne', v: 124000, c: 3214 },
                        { img: 'abu-saad/photos/photo/0fc7382d-a47e-433e-9e7d-10cae2cd9665.jpg', raw: true, n: '@iabsq', t: 'النما قطو أبو سعد 🐜😂', v: 185000, c: 4120 },
                        { img: 'abu-saad/photos/photo/G4njZA1XMAARc_L.png', raw: true, n: '@Level_One', t: 'كواليس فلة لفل ون بالرياض 🏰🧡', v: 310000, c: 6820 },
                        { img: 'alulaar', n: '@SHoNgxBoNgYT', t: 'العلا تستاهل الزيارة 🏜️', v: 89000, c: 1982 },
                        { img: 'kabsa2', n: '@ASwe7l', t: 'كبسة نجد 😋', v: 56000, c: 904 },
                        { img: 'gaming-setup', n: '@iabsq', t: 'لما يشتغل البث على Kick 🎮', v: 210000, c: 5402 },
                    ].map((s, i) => (
                        <div key={i} className="sc-spotcard ap2-cover"><img src={s.raw ? s.img : ph(s.img)} alt="" /><div className="sc-spotinfo"><b>{s.n}</b><p>{s.t}</p></div>
                            <div className="sc-spotacts"><button className={likedSpot[i] ? 'on' : ''} aria-label="إعجاب" onClick={() => setLikedSpot(l => ({ ...l, [i]: !l[i] }))}><Ico n="heart" s={20} filled /><em>{fmtK(s.v + (likedSpot[i] ? 1 : 0))}</em></button><button aria-label="تعليق" onClick={() => toast.show(`التعليقات · ${fmtK(s.c)}`)}><Ico n="comment" s={20} /><em>{fmtK(s.c)}</em></button><button aria-label="مشاركة" onClick={() => toast.show('تم نسخ رابط المقطع')}><Ico n="share" s={19} /><em>مشاركة</em></button></div>
                        </div>
                    ))}
                </div>
            </>)}

            {/* ================= CAPTURE PREVIEW ================= */}
            {cap && (
                <div className="sc-cap">
                    <div className="sc-cap-media">
                        <img src={cap.src} alt="" style={{ filter: LENSES[cap.lens].f }} />
                        {LENSES[cap.lens].e && <span className={`sc-view-emoji${LENSES[cap.lens].big ? ' big' : ''}`}>{LENSES[cap.lens].e}</span>}
                        {cap.geo && <span className="sc-cap-geo"><Ico n="pin" s={13} /> {cap.geo}</span>}
                    </div>
                    <div className="sc-cap-top"><button aria-label="إعادة" onClick={() => setCap(null)}><Ico n="x" s={22} /></button><button aria-label="تعديل" onClick={() => setLens(l => (l + 1) % LENSES.length)}><Ico n="wand" s={20} /></button></div>
                    <div className="sc-cap-btns">
                        <button className="sc-cap-main" onClick={() => setSheet('send')}><Ico n="send" s={18} /> إرسال إلى</button>
                        <button onClick={addStory}><Ico n="plusc" s={20} /><em>قصتي</em></button>
                        <button onClick={saveMemory}><Ico n="download" s={20} /><em>حفظ</em></button>
                        <button onClick={() => { setCap(null); setTab('stories'); }}><Ico n="photos" s={20} /><em>القصص</em></button>
                    </div>
                </div>
            )}

            {/* ================= SHEETS ================= */}
            {sheet === 'gallery' && (
                <div className="sc-sheet-wrap" onClick={() => setSheet(null)}>
                    <div className="sc-sheet" onClick={e => e.stopPropagation()}>
                        <div className="sc-sheet-hd"><b>اختر صورة من المعرض</b><button aria-label="إغلاق" onClick={() => setSheet(null)}><Ico n="x" s={20} /></button></div>
                        <div className="sc-gal">
                            {GALLERY.map(g => <button key={g} className={src === g ? 'on' : ''} onClick={() => { setSrc(g); setLens(0); setSheet(null); toast.show('جاهز — اختر عدسة وصوّر 👻'); }}><img src={g} alt="" loading="lazy" /></button>)}
                        </div>
                    </div>
                </div>
            )}
            {sheet === 'geo' && (
                <div className="sc-sheet-wrap" onClick={() => setSheet(null)}>
                    <div className="sc-sheet" onClick={e => e.stopPropagation()}>
                        <div className="sc-sheet-hd"><b>الموقع الجغرافي</b><button aria-label="إغلاق" onClick={() => setSheet(null)}><Ico n="x" s={20} /></button></div>
                        <div className="sc-geolist">
                            {GEOS.map((g, i) => <button key={i} className={geoIdx === i && geoOn ? 'on' : ''} onClick={() => { setGeoIdx(i); setGeoOn(true); setSheet(null); toast.show(`الموقع: ${g.c} · ${g.s}`); }}><span>{g.e}</span><div><b>{g.c}</b><small>{g.s}</small></div>{geoIdx === i && geoOn && <Ico n="check" s={18} />}</button>)}
                            <button className={!geoOn ? 'on' : ''} onClick={() => { setGeoOn(false); setSheet(null); toast.show('أُوقف الموقع الجغرافي'); }}><span>🚫</span><div><b>بدون موقع</b><small>إخفاء الفلتر الجغرافي</small></div>{!geoOn && <Ico n="check" s={18} />}</button>
                        </div>
                    </div>
                </div>
            )}
            {sheet === 'memories' && (
                <div className="sc-sheet-wrap" onClick={() => setSheet(null)}>
                    <div className="sc-sheet" onClick={e => e.stopPropagation()}>
                        <div className="sc-sheet-hd"><b>الذكريات · {myMemories.length}</b><button aria-label="إغلاق" onClick={() => setSheet(null)}><Ico n="x" s={20} /></button></div>
                        <div className="sc-mems">
                            {myMemories.map((m, i) => <button key={i} onClick={() => { setSrc(m.src); setLens(m.lens); if (m.geo) { setGeoOn(true); } setSheet(null); toast.show('صورة من الذكريات'); }}><img src={m.src} alt="" style={{ filter: LENSES[m.lens].f }} /><span>{m.w}{m.geo ? ' · ' + m.geo : ''}</span></button>)}
                        </div>
                    </div>
                </div>
            )}
            {sheet === 'send' && cap && (
                <div className="sc-sheet-wrap" onClick={() => setSheet(null)}>
                    <div className="sc-sheet" onClick={e => e.stopPropagation()}>
                        <div className="sc-sheet-hd"><b>إرسال إلى</b><button aria-label="إغلاق" onClick={() => setSheet(null)}><Ico n="x" s={20} /></button></div>
                        <div className="sc-sendlist">
                            {FRIENDS.map(f => <button key={f.h} className={sendTo[f.h] ? 'on' : ''} onClick={() => setSendTo(s => ({ ...s, [f.h]: !s[f.h] }))}><P1Avatar name={f.n.slice(0, 1)} from={f.from} to={f.to} size={42} img={f.img} /><div><b>{f.n}</b><small>@{f.h} · {f.score} نقطة</small></div><i className="sc-check">{sendTo[f.h] && <Ico n="check" s={15} />}</i></button>)}
                        </div>
                        <button className="sc-sendbtn" disabled={!Object.values(sendTo).some(Boolean)} onClick={sendSnap}>إرسال ({Object.values(sendTo).filter(Boolean).length})</button>
                    </div>
                </div>
            )}
            {sheet === 'search' && (
                <div className="sc-sheet-wrap" onClick={() => setSheet(null)}>
                    <div className="sc-sheet" onClick={e => e.stopPropagation()}>
                        <div className="sc-sheet-hd"><b>عدسات وصنّاع محتوى</b><button aria-label="إغلاق" onClick={() => setSheet(null)}><Ico n="x" s={20} /></button></div>
                        <div className="sc-lensgrid">{LENSES.map((l, i) => <button key={i} className={lens === i ? 'on' : ''} onClick={() => { setLens(i); setSheet(null); setTab('cam'); toast.show('العدسة: ' + l.n); }}><span>{l.e || '⦸'}</span><em>{l.n}</em></button>)}</div>
                        <div className="sc-sec">صنّاع المحتوى · Level One و POWR ({PEOPLE.length})</div>
                        <div className="sc-sendlist sc-peoplelist">{PEOPLE.map(p => { const [cf, ct] = personColors(p); return <button key={p.rank} onClick={() => { setSheet(null); setChatWith(friendFromPerson(p)); }}><span className="sc-prank">{p.rank}</span><P1Avatar name={p.name.slice(0, 1)} from={cf} to={ct} size={42} img={personAvatar(p.handle)} /><div><b>{p.name} <em className={`x-clan-tag${p.clan.startsWith('POWR') ? ' powr' : p.clan.startsWith('Level One') ? '' : ' none'}`}>{p.clan}</em></b><small>{p.handle} · {p.role}</small></div></button>; })}</div>
                    </div>
                </div>
            )}

            {/* ================= TAB BAR ================= */}
            <div className="sc-tabbar">
                <button className={tab === 'map' ? 'on' : ''} onClick={() => setTab('map')}><Ico n="pin" s={21} /><em>الخريطة</em></button>
                <button className={tab === 'chat' ? 'on' : ''} onClick={() => setTab('chat')}><Ico n="message" s={21} /><em>الدردشة</em><b className="ap2-badge">3</b></button>
                <button className={`sc-tab-cam${tab === 'cam' ? ' on' : ''}`} onClick={() => { setTab('cam'); setCap(null); }} aria-label="الكاميرا"><Ico n="camera" s={23} /></button>
                <button className={tab === 'spot' ? 'on' : ''} onClick={() => setTab('spot')}><Ico n="play" s={21} /><em>سبوتلايت</em></button>
                <button className={tab === 'stories' ? 'on' : ''} onClick={() => setTab('stories')}><Ico n="photos" s={21} /><em>القصص</em>{myStory.length ? <b className="ap2-badge">{myStory.length}</b> : null}</button>
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* ---------- friend chat ---------- */
type ScMsg = { me?: boolean; t: string; w: string; img?: string; snap?: boolean };
const SC_SEED: ScMsg[] = [
    { t: 'هلا والله 👋', w: '٤:١٠ م' },
    { me: true, t: 'هلا فيك 🤍', w: '٤:١١ م' },
    { t: 'البث الليلة الساعة ٩؟', w: '٤:١٢ م' },
    { me: true, t: 'أكيد، جهزت القصة الجديدة 😂', w: '٤:١٣ م' },
];

const ScChat: React.FC<{ friend: Friend; onBack: () => void; onStory: () => void; toast: (m: string) => void }> = ({ friend, onBack, onStory, toast }) => {
    const chatKey = `sc-${friend.h}`;
    const [msgs, setMsgs] = useState<ScMsg[]>(() => {
        const stored = loadAiChat(chatKey, SC_SEED.map(m => ({ me: m.me, text: m.t, time: m.w, img: m.img, snap: m.snap })));
        return stored.map(m => ({ me: m.me, t: m.text, w: m.time || '', img: m.img, snap: m.snap }));
    });
    const [v, setV] = useState('');
    const [typing, setTyping] = useState(false);
    const busy = useRef(false);
    const persist = (arr: ScMsg[]) => saveAiChat(chatKey, arr.map(m => ({ me: m.me, text: m.t, time: m.w, img: m.img, snap: m.snap })));
    const send = () => {
        const t = v.trim();
        if (!t || busy.current) return;
        setV('');
        const next: ScMsg[] = [...msgs, { me: true, t, w: rTime(new Date()) }];
        setMsgs(next);
        persist(next);
        busy.current = true;
        setTyping(true);
        const about = `صديقك في سناب شات${friend.notes?.length ? ` · ${friend.notes.join(' · ')}` : ''}`;
        askChatAI({
            name: friend.n.replace(/\s*👑\s*/g, ''),
            about,
            platform: 'Snapchat',
            history: next.map(m => ({ me: m.me, text: m.t, snap: m.snap })),
        })
            .then(reply => {
                const after: ScMsg[] = [...next, { t: reply, w: rTime(new Date()) }];
                setMsgs(after);
                persist(after);
            })
            .catch(() => {
                const after: ScMsg[] = [...next, { t: '⚠️ تعذّر الاتصال بالذكاء الاصطناعي الآن، أعد إرسال رسالتك بعد لحظة.', w: rTime(new Date()) }];
                setMsgs(after);
                persist(after);
            })
            .finally(() => { busy.current = false; setTyping(false); });
    };
    const snapBack = () => {
        const img = GALLERY[Math.floor(Math.random() * 8)];
        const after: ScMsg[] = [...msgs, { me: true, t: 'سناب', w: rTime(new Date()), img, snap: true }];
        setMsgs(after);
        persist(after);
        toast('أرسلت سناب 👻');
    };
    return (
        <div className="aspv-page ap1 dark ap2 ap2-sc scx sc-chatview">
            <header className="sc-chd">
                <button aria-label="رجوع" onClick={onBack}><Ico n="chev-r" s={22} /></button>
                <P1Avatar name={friend.n.slice(0, 1)} from={friend.from} to={friend.to} size={38} img={friend.img} />
                <div><b>{friend.n}</b><small>{typing ? 'يكتب…' : `@${friend.h}${friend.streak ? ` · 🔥 ${friend.streak}` : ''}`}</small></div>
                <button aria-label="قصة" onClick={onStory}><Ico n="circle" s={19} /></button>
                <button aria-label="مكالمة" onClick={() => toast('جاري الاتصال…')}><Ico n="phone" s={19} /></button>
            </header>
            <div className="sc-msgs">
                <div className="sc-day">اليوم</div>
                <div className="sc-streakbar">🔥 {friend.streak || 0} يوم متتالي · {friend.score} نقطة</div>
                {msgs.map((m, i) => (
                    <div key={i} className={`sc-b${m.me ? ' me' : ''}${m.snap ? ' snap' : ''}`}>
                        {m.img && <img src={m.img} alt="" />}
                        {m.img ? <span>سناب · اضغط للمشاهدة</span> : m.t}
                        <em>{m.w}</em>
                    </div>
                ))}
                {typing && <div className="sc-b is-typing" aria-label="يكتب"><i /><i /><i /></div>}
            </div>
            <div className="sc-input">
                <button aria-label="سناب" onClick={snapBack}><Ico n="camera" s={20} /></button>
                <input value={v} onChange={e => setV(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} placeholder="أرسل دردشة" aria-label="أرسل دردشة" />
                <button aria-label="إرسال" onClick={send}><Ico n={v.trim() ? 'send' : 'heart'} s={19} /></button>
            </div>
        </div>
    );
};
