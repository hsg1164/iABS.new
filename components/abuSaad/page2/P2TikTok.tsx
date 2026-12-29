import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon as Ico, P1Avatar, P1Sheet, P1Toast, useToast } from '../page1/P1Kit';
import { TT_ME, fmtK, timeAgo } from './p2-real';
import { TT_CLIPS, TT_ACCOUNTS, TT_SECTIONS, type TTClip } from './p2-tiktok';
import './page2-tiktok.css';

type P = ScreenProps;
type View = 'feed' | 'explore' | 'friends' | 'inbox' | 'profile';
type FeedMode = 'foryou' | 'following';

const A = (h: string) => TT_ACCOUNTS[h] || TT_ACCOUNTS.iabsq;

/* deterministic comments per clip so every clip has its own comments */
const C_USERS = ['iMSA3Dq', 'inormal', 'yousef1098', 'maryamqa', 'SHoNgxBoNgYT', 'ASwe7l', 'LvL1Saad', 'oFLaG', 'lS3D'];
const C_POOL: Record<string, string[]> = {
    iabs: ['يا وحش 😂🔥', 'كفو يا ابو سعد 👑', 'هذا المقطع ما ينمل منه', 'أفضل صانع محتوى 🤍', 'منتظرين الفلوق 🎬', '😂😂😂😂', 'والله إبداع 👏', 'كل يوم تنزل شي جديد 🔥', 'قلبي على أبو سعد ❤️', 'صوتك يضحك 😂'],
    visitsaudi: ['يا زين السعودية 🤎', 'وجهة جديدة للقائمة ✨', 'ما شاء الله تبارك الله', 'أجواء خيالية 😍', 'أبي أروح لها الحين 🚗', 'السعودية غير 🤎', 'تصوير رهيب 👌'],
    riyadhseason: ['موسم الرياض ما يفوّت 🔥', 'أجواء رهيبة 🎉', 'الحفلات صارت أقرب 😍', 'الله يعطيهم العافية 👏', 'ليلة ما تتنسي ✨', 'كل سنة أحلى 🎶'],
    default: ['ما شاء الله 🔥', 'حلو 😍', 'أول مرة أشوف هذا المكان', 'كفو 👏', 'مقطع يستاهل الإعجاب ❤️'],
};
const C_TIMES = ['قبل دقيقتين', 'قبل ٨ د', 'قبل ٢٥ د', 'قبل ساعة', 'قبل ٣ س', 'أمس', 'قبل يومين'];

function h32(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function commentsFor(c: TTClip) {
    const pool = C_POOL[c.handle] || C_POOL.iabs;
    const seed = h32(c.id);
    const names = [...C_USERS].sort((a, b) => h32(a + c.id) - h32(b + c.id));
    const n = 3 + (seed % 3);
    return Array.from({ length: n }, (_, i) => {
        const name = names[i];
        const text = pool[(seed + i * 7) % pool.length];
        const likes = 2 + ((seed * (i + 3)) % 64);
        return { n: name, t: text, w: C_TIMES[(seed + i * 3) % C_TIMES.length], l: likes, from: ['#6366f1', '#0ea5e9', '#f59e0b', '#ec4899', '#22c55e'][i % 5], to: ['#312e81', '#0c4a6e', '#7c2d12', '#831843', '#14532d'][i % 5] };
    });
}

const ACCOUNT_META: Record<string, { name: string; handle: string; verified: boolean; followers: number; from: string; to: string; avatar?: string }> = {
    iabsq: { name: TT_ME.name, handle: 'iabsq', verified: true, followers: TT_ME.followers, from: '#f59e0b', to: '#7c2d12', avatar: TT_ME.avatar },
    visitsaudi: { name: A('visitsaudi').name, handle: 'visitsaudi', verified: true, followers: A('visitsaudi').followers, from: '#0ea5e9', to: '#065f46' },
    riyadhseason: { name: A('riyadhseason').name, handle: 'riyadhseason', verified: true, followers: A('riyadhseason').followers, from: '#f43f5e', to: '#4c1d95' },
};
const accMeta = (h: string) => ACCOUNT_META[h] || ACCOUNT_META.iabsq;

/* ---------------- feed ---------------- */
const TTFeed: React.FC<{
    queue: TTClip[]; idx: number; setIdx: React.Dispatch<React.SetStateAction<number>>;
    mode: FeedMode; setMode: (m: FeedMode) => void;
    onExplore: () => void; onProfile: () => void;
}> = ({ queue, idx, setIdx, mode, setMode, onExplore, onProfile }) => {
    const toast = useToast();
    const v = queue[Math.min(idx, queue.length - 1)] || TT_CLIPS[0];
    const videoRef = useRef<HTMLVideoElement>(null);
    const [muted, setMuted] = useState(true);
    const [paused, setPaused] = useState(false);
    const [prog, setProg] = useState(0);
    const [liked, setLiked] = useState<Record<string, boolean>>({});
    const [saved, setSaved] = useState<Record<string, boolean>>({});
    const [comOpen, setComOpen] = useState(false);
    const [comTxt, setComTxt] = useState('');
    const [extraCom, setExtraCom] = useState<Record<string, { n: string; t: string; w: string; l: number }[]>>({});
    const touchY = useRef<number | null>(null);
    const wheelAt = useRef(0);
    const userPaused = useRef(false);

    const next = () => setIdx(i => (i + 1) % queue.length);
    const prev = () => setIdx(i => (i - 1 + queue.length) % queue.length);

    useEffect(() => {
        const el = videoRef.current;
        if (!el) return;
        el.muted = muted;
        userPaused.current = false;
        setPaused(false);
        setProg(0);
        const p = el.play();
        if (p && p.catch) p.catch(() => { });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [v.id, queue]);

    useEffect(() => { if (videoRef.current) videoRef.current.muted = muted; }, [muted]);

    const togglePlay = () => {
        const el = videoRef.current;
        if (!el) return;
        if (el.paused) { el.play().catch(() => { }); userPaused.current = false; setPaused(false); }
        else { el.pause(); userPaused.current = true; setPaused(true); }
    };

    const m = accMeta(v.handle);
    const coms = commentsFor(v);
    const mine = extraCom[v.id] || [];
    const isLiked = !!liked[v.id];
    const isSaved = !!saved[v.id];

    return (
        <>
            <div
                className="tt-feed"
                onTouchStart={e => { touchY.current = e.touches[0].clientY; }}
                onTouchEnd={e => {
                    if (touchY.current == null) return;
                    const dy = e.changedTouches[0].clientY - touchY.current;
                    touchY.current = null;
                    if (dy < -70) next(); else if (dy > 70) prev();
                }}
                onWheel={e => {
                    const now = Date.now();
                    if (now - wheelAt.current < 650) return;
                    if (Math.abs(e.deltaY) < 24) return;
                    wheelAt.current = now;
                    if (e.deltaY > 0) next(); else prev();
                }}
            >
                <video
                    key={v.id}
                    ref={videoRef}
                    className="tt-video"
                    src={v.src}
                    poster={v.thumb}
                    playsInline
                    autoPlay
                    muted
                    preload="auto"
                    onClick={togglePlay}
                    onCanPlay={e => { const el = e.currentTarget; if (el.paused && !userPaused.current) { el.muted = muted; el.play().catch(() => { }); } }}
                    onEnded={next}
                    onTimeUpdate={e => { const el = e.currentTarget; if (el.duration) setProg(Math.min(1, el.currentTime / el.duration)); }}
                />
                <header className="tt-top">
                    <button aria-label="بث مباشر" onClick={() => toast.show('لا يوجد بث مباشر الآن')}><Ico n="live" s={23} /></button>
                    <div className="tt-tabs">
                        <button className={mode === 'foryou' ? 'on' : ''} onClick={() => setMode('foryou')}>لك</button>
                        <button className={mode === 'following' ? 'on' : ''} onClick={() => setMode('following')}>متابَع</button>
                    </div>
                    <button aria-label="بحث" onClick={onExplore}><Ico n="search" s={22} /></button>
                </header>
                <button className="tt-mute" aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} onClick={() => setMuted(x => !x)}>
                    <Ico n="volume" s={17} />
                    {muted ? <s /> : null}
                </button>
                {paused && <div className="tt-pause"><Ico n="play" s={40} /></div>}
                <div className="tt-side">
                    <button className="tt-avwrap" aria-label={`ملف ${m.handle}`} onClick={onProfile}>
                        <P1Avatar name={m.name.slice(0, 1)} from={m.from} to={m.to} size={48} img={m.avatar} ring />
                    </button>
                    <button aria-label="إعجاب" className={isLiked ? 'on' : ''} onClick={() => setLiked(l => ({ ...l, [v.id]: !l[v.id] }))}>
                        <Ico n="heart" s={31} /><em>{fmtK(v.likes + (isLiked ? 1 : 0))}</em>
                    </button>
                    <button aria-label="تعليق" onClick={() => setComOpen(true)}>
                        <Ico n="comment" s={30} /><em>{fmtK(v.comments)}</em>
                    </button>
                    <button aria-label="حفظ" className={isSaved ? 'on' : ''} onClick={() => { setSaved(s => ({ ...s, [v.id]: !s[v.id] })); toast.show(isSaved ? 'أُزيل من المفضلة' : 'تم الحفظ في المفضلة'); }}>
                        <Ico n="bookmark" s={29} /><em>{fmtK(v.saves || v.shares)}</em>
                    </button>
                    <button aria-label="مشاركة" onClick={() => toast.show('تم نسخ رابط المقطع')}>
                        <Ico n="share" s={29} /><em>{fmtK(v.shares)}</em>
                    </button>
                    <span className="tt-disc"><img src={v.thumb || TT_ME.avatar} alt="" /></span>
                </div>
                <div className="tt-info">
                    <b>@{m.handle} {m.verified ? <Ico n="verified" s={14} className="ap2-verified" /> : null}</b>
                    {v.text ? <p>{v.text}</p> : null}
                    <span className="tt-mus"><Ico n="music" s={13} /> {v.music}{v.artist && v.artist !== v.handle ? ` · ${v.artist}` : ''}</span>
                    <span><Ico n="play" s={12} /> {fmtK(v.views)} مشاهدة · {timeAgo(v.posted)}</span>
                </div>
                <div className="tt-prog"><i style={{ width: `${prog * 100}%` }} /></div>
            </div>

            {comOpen && (
                <P1Sheet title={`${fmtK(v.comments)} تعليق`} onClose={() => setComOpen(false)} className="dark tt-comsheet">
                    <div className="ap2-sheet-list">
                        <p className="ig-compost"><b>@{m.handle}</b> {v.text || v.music}</p>
                        {[...coms, ...mine].map((c, i) => (
                            <div key={i} className="ig-com">
                                <P1Avatar name={c.n.slice(0, 1)} from={(c as any).from || '#6366f1'} to={(c as any).to || '#312e81'} size={36} />
                                <div><b>{c.n} <em>{c.w}</em></b><p>{c.t}</p></div>
                                <button aria-label="إعجاب" onClick={() => toast.show('أعجبك التعليق')}><Ico n="heart" s={16} /><em>{c.l}</em></button>
                            </div>
                        ))}
                        <div className="ig-comin">
                            <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={32} img={TT_ME.avatar || undefined} />
                            <input value={comTxt} onChange={e => setComTxt(e.target.value)} placeholder="أضف تعليقاً…" aria-label="أضف تعليقاً" />
                            <button className="ap2-pill" disabled={!comTxt.trim()} onClick={() => { const t = comTxt.trim(); setExtraCom(x => ({ ...x, [v.id]: [...(x[v.id] || []), { n: 'iabsq', t, w: 'الآن', l: 0 }] })); setComTxt(''); toast.show('تم نشر تعليقك'); }}>نشر</button>
                        </div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </>
    );
};

/* ---------------- main app ---------------- */
export const TikTokApp: React.FC<P> = () => {
    const [view, setView] = useState<View>('feed');
    const [mode, setMode] = useState<FeedMode>('foryou');
    const [idx, setIdx] = useState(0);
    const [ptab, setPtab] = useState<'videos' | 'liked' | 'fav'>('videos');
    const [query, setQuery] = useState('');
    const [cat, setCat] = useState('الكل');
    const [sortBy, setSortBy] = useState<'views' | 'new' | 'short'>('views');
    const [following, setFollowing] = useState<Record<string, boolean>>({ iabsq: true });
    const toast = useToast();

    const forYou = useMemo(() => {
        const byViews = [...TT_CLIPS].sort((a, b) => b.views - a.views);
        const mine = byViews.filter(c => c.handle === 'iabsq');
        const rest = byViews.filter(c => c.handle !== 'iabsq');
        const out: TTClip[] = [];
        let i = 0, j = 0;
        while (i < mine.length || j < rest.length) {
            for (let k = 0; k < 2 && i < mine.length; k++) out.push(mine[i++]);
            if (j < rest.length) out.push(rest[j++]);
        }
        return out;
    }, []);
    const followList = useMemo(() => [...TT_CLIPS.filter(c => c.handle === 'iabsq')].sort((a, b) => (a.posted < b.posted ? 1 : -1)), []);
    const queue = mode === 'following' ? followList : forYou;

    const openClip = (c: TTClip) => {
        const q = c.handle === 'iabsq' ? followList : queue;
        const m2: FeedMode = c.handle === 'iabsq' ? 'following' : 'foryou';
        setMode(m2);
        const qi = Math.max(0, (m2 === 'following' ? followList : forYou).findIndex(x => x.id === c.id));
        setIdx(qi);
        setView('feed');
    };

    const cats = useMemo(() => ['الكل', ...TT_SECTIONS.map(s => s.k)], []);
    const list = useMemo(() => {
        let out = TT_CLIPS.filter(c => (cat === 'الكل' || c.cat === cat));
        const q = query.trim();
        if (q) out = out.filter(c => (c.text + ' ' + c.handle + ' ' + c.music + ' ' + c.author).includes(q));
        if (sortBy === 'views') out.sort((a, b) => b.views - a.views);
        else if (sortBy === 'new') out.sort((a, b) => (a.posted < b.posted ? 1 : -1));
        else out.sort((a, b) => a.dur - b.dur);
        return out;
    }, [cat, query, sortBy]);

    const go = (v: View) => { setView(v); };
    const iabsClips = useMemo(() => TT_CLIPS.filter(c => c.handle === 'iabsq'), []);

    return (
        <div className="aspv-page ap1 dark ap2 ap2-tt">
            {view === 'feed' && (
                <TTFeed queue={queue} idx={idx} setIdx={setIdx} mode={mode} setMode={m2 => { setMode(m2); setIdx(0); }} onExplore={() => go('explore')} onProfile={() => go('profile')} />
            )}

            {view === 'explore' && (
                <div className="tt-scr">
                    <header className="tt-bar">
                        <button className="tt-back" aria-label="رجوع" onClick={() => go('feed')}><Ico n="chev-r" s={22} /></button>
                        <div className="tt-searchbox">
                            <Ico n="search" s={17} />
                            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن مقاطع أو أصوات" aria-label="بحث" />
                            {query ? <button aria-label="مسح" onClick={() => setQuery('')}><Ico n="x" s={15} /></button> : null}
                        </div>
                    </header>
                    <div className="tt-scroll">
                        <div className="tt-sechead2"><b>الأقسام</b><small>{TT_CLIPS.length} مقطع حقيقي</small></div>
                        <div className="tt-secs">
                            {TT_SECTIONS.map(s => (
                                <button key={s.k} className={`tt-sec${cat === s.k ? ' on' : ''}`} onClick={() => setCat(cat === s.k ? 'الكل' : s.k)}>
                                    <em>{s.e}</em>{s.k}<small>{TT_CLIPS.filter(c => c.cat === s.k).length}</small>
                                </button>
                            ))}
                        </div>
                        <div className="tt-sechead2"><b>المقاطع {cat !== 'الكل' ? `· ${cat}` : ''}</b></div>
                        <div className="tt-chiprow">
                            {cats.map(c => <button key={c} className={`tt-chip${cat === c ? ' on' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
                        </div>
                        <div className="tt-chiprow">
                            {([['views', 'الأكثر مشاهدة'], ['new', 'الأحدث'], ['short', 'الأقصر']] as const).map(([k, l]) => (
                                <button key={k} className={`tt-chip${sortBy === k ? ' on' : ''}`} onClick={() => setSortBy(k)}>{l}</button>
                            ))}
                        </div>
                        <div className="tt-grid">
                            {list.map(c => (
                                <button key={c.id} className="tt-cell" onClick={() => openClip(c)}>
                                    <img src={c.thumb} alt="" loading="lazy" />
                                    <i>@{c.handle}</i>
                                    <span><Ico n="play" s={12} />{fmtK(c.views)}</span>
                                </button>
                            ))}
                        </div>
                        {list.length === 0 && <div className="tt-empty">لا توجد مقاطع تطابق بحثك</div>}
                    </div>
                </div>
            )}

            {view === 'friends' && (
                <div className="tt-scr">
                    <header className="tt-bar"><h1>الأصدقاء</h1><button className="tt-back" aria-label="بحث" onClick={() => go('explore')}><Ico n="search" s={21} /></button></header>
                    <div className="tt-scroll">
                        <div className="tt-sect">حسابات سعودية مقترحة</div>
                        {Object.keys(TT_ACCOUNTS).map(h => {
                            const m = accMeta(h);
                            const cnt = TT_CLIPS.filter(c => c.handle === h).length;
                            const on = !!following[h];
                            return (
                                <div key={h} className="tt-sug">
                                    <P1Avatar name={m.name.slice(0, 1)} from={m.from} to={m.to} size={52} img={m.avatar} />
                                    <div>
                                        <b>{m.name} {m.verified ? <Ico n="verified" s={13} className="ap2-verified" /> : null}</b>
                                        <small>@{h} · {m.followers ? `${fmtK(m.followers)} متابع` : 'حساب رسمي سعودي'}</small>
                                        <p>{cnt} مقطع على تيك توك</p>
                                    </div>
                                    <button className={`tt-follow${on ? ' on' : ''}`} onClick={() => { setFollowing(f => ({ ...f, [h]: !f[h] })); toast.show(on ? `تم إلغاء متابعة @${h}` : `تتابع @${h}`); }}>{on ? 'تتابع' : 'متابعة'}</button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {view === 'inbox' && (
                <div className="tt-scr">
                    <header className="tt-bar"><h1>الوارد</h1></header>
                    <div className="tt-scroll">
                        <div className="tt-sect">النشاط</div>
                        {[
                            { n: 'iMSA3Dq', from: '#0ea5e9', to: '#6d28d9', t: 'أعجب بمقطعك وأرسل لك تعليقاً 😂', w: 'قبل دقيقتين', u: 2 },
                            { n: 'inormal', from: '#f59e0b', to: '#b45309', t: 'بدأ بمتابعتك', w: 'قبل ١٥ د', u: 1 },
                            { n: 'TikTok', from: '#fe2c55', to: '#111827', t: 'مبروك! مقاطعك وصلت أكثر من ١٠٠ ألف مشاهدة', w: 'قبل ساعة', u: 0 },
                            { n: 'riyadhseason', from: '#f43f5e', to: '#4c1d95', t: 'رد على تعليقك: حياك في موسم الرياض 🎉', w: 'قبل ٣ س', u: 0 },
                        ].map(m2 => (
                            <div key={m2.n} className="tt-inrow">
                                <P1Avatar name={m2.n.slice(0, 1)} from={m2.from} to={m2.to} size={48} />
                                <div><b>{m2.n}</b><p>{m2.t}</p></div>
                                <em>{m2.w}</em>{m2.u ? <b className="tt-badge">{m2.u}</b> : null}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {view === 'profile' && (
                <div className="tt-scr">
                    <header className="tt-bar"><h1>الملف الشخصي</h1><button className="tt-back" aria-label="القائمة" onClick={() => toast.show('إعدادات تيك توك (@iabsq)')}><Ico n="menu" s={22} /></button></header>
                    <div className="tt-scroll">
                        <div className="tt-prof">
                            <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={88} img={TT_ME.avatar || undefined} />
                            <b>{TT_ME.name} <Ico n="verified" s={15} className="ap2-verified" /></b>
                            <small>@{TT_ME.handle}</small>
                            <div className="tt-stats">
                                <span><b>{iabsClips.length}</b><small>مقطع</small></span>
                                <span><b>{fmtK(TT_ME.followers)}</b><small>متابع</small></span>
                                <span><b>{fmtK(TT_ME.likes)}</b><small>إعجاب</small></span>
                            </div>
                            <p>{TT_ME.bio}</p>
                            <div className="tt-pbtns">
                                <button className="ap2-pill" onClick={() => toast.show('تتابع iabsq')}>متابعة</button>
                                <button className="ap2-btn" aria-label="مشاركة" onClick={() => toast.show('تم نسخ رابط tiktok.com/@iabsq')}><Ico n="share" s={17} /></button>
                            </div>
                        </div>
                        <div className="tt-ptabs">
                            <button className={ptab === 'videos' ? 'is-on' : ''} onClick={() => setPtab('videos')}><Ico n="grid" s={15} /> المقاطع</button>
                            <button className={ptab === 'liked' ? 'is-on' : ''} onClick={() => setPtab('liked')}><Ico n="heart" s={15} /> إعجاب</button>
                            <button className={ptab === 'fav' ? 'is-on' : ''} onClick={() => setPtab('fav')}><Ico n="bookmark" s={15} /> المفضلة</button>
                        </div>
                        {ptab === 'fav' ? <div className="tt-empty">لا توجد مقاطع مفضلة بعد</div> : (
                            <div className="tt-grid">
                                {(ptab === 'videos' ? iabsClips : [...TT_CLIPS].sort((a, b) => b.likes - a.likes).slice(0, 12)).map(c => (
                                    <button key={c.id} className="tt-cell" onClick={() => openClip(c)}>
                                        <img src={c.thumb} alt="" loading="lazy" />
                                        <span><Ico n="play" s={12} />{fmtK(c.views)}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <nav className="tt-tabbar">
                <button className={view === 'feed' ? 'on' : ''} onClick={() => go('feed')}><Ico n="home" s={21} /><em>الرئيسية</em></button>
                <button className={view === 'friends' ? 'on' : ''} onClick={() => go('friends')}><Ico n="user-plus" s={21} /><em>الأصدقاء</em></button>
                <button className="tt-plus" aria-label="إنشاء" onClick={() => toast.show('سجّل مقطعاً')}><span><Ico n="plus" s={20} /></span></button>
                <button className={view === 'inbox' ? 'on' : ''} onClick={() => go('inbox')}><Ico n="message" s={21} /><em>الوارد</em><b className="tt-badge">3</b></button>
                <button className={view === 'profile' ? 'on' : ''} onClick={() => go('profile')}><Ico n="person" s={21} /><em>الملف</em></button>
            </nav>
            <P1Toast msg={toast.msg} />
        </div>
    );
};
