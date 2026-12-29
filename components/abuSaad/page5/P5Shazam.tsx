import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Shazam (استماع · اكتشاف · مكتبتي · الأكثر بحثاً)
   ===================================================================== */
type Song = {
    id: string; title: string; artist: string; album: string; year: number; dur: number; grad: string; init: string; genre: string;
    lyrics: string[]; shazams: number; rank: number; trend: number;
};

const SONGS: Song[] = [
    { id: 's1', title: 'ليلة خميس', artist: 'محمد عبده', album: 'ليلة خميس', year: 1983, dur: 254, grad: 'linear-gradient(145deg, #78350f, #b45309 55%, #fbbf24)', init: 'ل', genre: 'خليجي', shazams: 128400, rank: 1, trend: 3, lyrics: ['ليلة خميس الليل برد', 'والناس في سكر وخدر', 'واللي حبيبي ما حضر', 'وشلون أبنسى ليلة خميس'] },
    { id: 's2', title: 'أرفض المسافة', artist: 'عبادي الجوهر', album: 'أرفض المسافة', year: 2007, dur: 312, grad: 'linear-gradient(145deg, #1e3a8a, #2563eb 55%, #60a5fa)', init: 'أ', genre: 'خليجي', shazams: 96200, rank: 2, trend: 1, lyrics: ['أرفض المسافة والسفر', 'وأرفض غيابك لو ساعة', 'قلبي على دربك سهر', 'والشوق فيني ما انقطع'] },
    { id: 's3', title: 'البارحة', artist: 'محمد عبده', album: 'البارحة', year: 1979, dur: 341, grad: 'linear-gradient(145deg, #3b0764, #7e22ce 55%, #e879f9)', init: 'ا', genre: 'خليجي', shazams: 87400, rank: 4, trend: 2, lyrics: ['البارحة يوم الخلايق نياما', 'بيحت من كثر البكا كل مكنون', 'قمت أتوجّد والقلم بالأماما', 'والدمع من عيني على الخد مرهون'] },
    { id: 's4', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', year: 2020, dur: 200, grad: 'linear-gradient(145deg, #7f1d1d, #dc2626 55%, #f97316)', init: 'B', genre: 'Pop', shazams: 2150000, rank: 3, trend: -1, lyrics: ["I've been tryna call", "I've been on my own for long enough", "Maybe you can show me how to love, maybe", "I'm going through withdrawals"] },
    { id: 's5', title: 'Shape of You', artist: 'Ed Sheeran', album: '÷ (Divide)', year: 2017, dur: 233, grad: 'linear-gradient(145deg, #7c2d12, #ea580c 50%, #facc15)', init: 'S', genre: 'Pop', shazams: 1840000, rank: 5, trend: 0, lyrics: ['The club isn\'t the best place to find a lover', 'So the bar is where I go', 'Me and my friends at the table doing shots', 'Drinking fast and then we talk slow'] },
    { id: 's6', title: 'As It Was', artist: 'Harry Styles', album: "Harry's House", year: 2022, dur: 167, grad: 'linear-gradient(145deg, #831843, #ec4899 55%, #fda4af)', init: 'A', genre: 'Pop', shazams: 1120000, rank: 6, trend: 4, lyrics: ['Holdin\' me back', 'Gravity\'s holdin\' me back', 'I want you to hold out the palm of your hand', 'Why don\'t we leave it at that?'] },
    { id: 's7', title: 'Flowers', artist: 'Miley Cyrus', album: 'Endless Summer Vacation', year: 2023, dur: 200, grad: 'linear-gradient(145deg, #164e63, #0891b2 55%, #67e8f9)', init: 'F', genre: 'Pop', shazams: 987000, rank: 7, trend: 2, lyrics: ['We were good, we were gold', 'Kinda dream that can\'t be sold', 'We were right \'til we weren\'t', 'Built a home and watched it burn'] },
    { id: 's8', title: 'Espresso', artist: 'Sabrina Carpenter', album: 'Short n\' Sweet', year: 2024, dur: 175, grad: 'linear-gradient(145deg, #581c87, #a855f7 55%, #f0abfc)', init: 'E', genre: 'Pop', shazams: 1240000, rank: 8, trend: 6, lyrics: ["Now he's thinkin' 'bout me every night, oh", "Is it that sweet? I guess so", "Say you can't sleep, baby, I know", "That's that me espresso"] },
];

const fmtNum = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(0)}K` : String(n);
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export const ShazamApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [tab, setTab] = useState<'home' | 'lib' | 'charts'>('home');
    const [state, setState] = useState<'idle' | 'listening' | 'found'>('idle');
    const [found, setFound] = useState<Song | null>(null);
    const [lib, setLib] = useState<Song[]>([SONGS[0], SONGS[3], SONGS[1]]);
    const [detail, setDetail] = useState<Song | null>(null);
    const [playing, setPlaying] = useState(false);
    const [pos, setPos] = useState(0);
    const [lyricOn, setLyricOn] = useState(true);
    const [q, setQ] = useState('');
    const [region, setRegion] = useState('السعودية');
    const [infoOpen, setInfoOpen] = useState(false);
    const timer = useRef<number | null>(null);

    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

    useEffect(() => {
        if (!playing || !detail) return;
        const iv = setInterval(() => setPos(p => { const nx = p + 0.5; if (nx >= Math.min(detail.dur, 30)) { setPlaying(false); return 0; } return nx; }), 500);
        return () => clearInterval(iv);
    }, [playing, detail]);

    const listen = () => {
        if (state === 'listening') return;
        setState('listening'); setFound(null);
        if (timer.current) clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
            const pool = SONGS.filter(s => !lib.some(l => l.id === s.id));
            const s = (pool.length ? pool : SONGS)[Math.floor(Math.random() * (pool.length ? pool.length : SONGS.length))];
            setFound(s); setState('found');
            setLib(ls => ls.some(l => l.id === s.id) ? ls : [s, ...ls]);
        }, 2800);
    };
    const closeFound = () => { setFound(null); setState('idle'); };
    const openSong = (s: Song) => { setDetail(s); setPos(0); setPlaying(false); setLyricOn(true); };
    const removeLib = (id: string) => { setLib(ls => ls.filter(s => s.id !== id)); toast.show('تمت الإزالة من مكتبتي'); if (detail && detail.id === id) { setDetail(null); setPlaying(false); } };

    const sorted = useMemo(() => {
        let l = [...SONGS].sort((a, b) => a.rank - b.rank);
        if (q.trim()) l = l.filter(s => s.title.toLowerCase().includes(q.trim().toLowerCase()) || s.artist.toLowerCase().includes(q.trim().toLowerCase()));
        return l.map((s, i) => ({ ...s, rank: region === 'السعودية' ? i + 1 : ((i + 3) % SONGS.length) + 1 }));
    }, [q, region]);

    /* ---------------- DETAIL / PLAYER ---------------- */
    if (detail) {
        const s = detail;
        const lineIdx = Math.floor((pos / 30) * s.lyrics.length);
        return (
            <div className="aspv-page ap1 p5sh player" style={{ background: `linear-gradient(180deg, ${s.grad.split(',').slice(1, 2).join(',').trim() || '#1e3a8a'} 0%, #0a0f24 62%)` }}>
                <header className="p5sh-top">
                    <button type="button" className="p5sh-icbtn" onClick={() => { setDetail(null); setPlaying(false); }} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <b>قيد التشغيل</b>
                    <button type="button" className="p5sh-icbtn" onClick={() => toast.show('خيارات: إضافة إلى قائمة · مشاركة · حذف')} aria-label="المزيد"><Ico n="sliders" s={18} /></button>
                </header>
                <div className="p5sh-pbody">
                    <div className="p5sh-art big" style={{ background: s.grad }}><span>{s.init}</span><i /><em>{s.genre}</em></div>
                    <div className="p5sh-ptitle"><h2>{s.title}</h2><p>{s.artist} · {s.album} ({s.year})</p></div>
                    <div className="p5sh-prog"><div><i style={{ width: `${(pos / 30) * 100}%` }} /></div><span dir="ltr">{fmtTime(pos)}</span><span dir="ltr">0:30</span></div>
                    <div className="p5sh-pctl">
                        <button type="button" onClick={() => toast.show('السابق')}><Ico n="prev" s={24} filled /></button>
                        <button type="button" className="play" onClick={() => { if (pos >= 30) setPos(0); setPlaying(p => !p); }}>{playing ? <Ico n="pause" s={30} filled /> : <Ico n="play" s={30} filled />}</button>
                        <button type="button" onClick={() => toast.show('التالي')}><Ico n="next" s={24} filled /></button>
                    </div>
                    <div className="p5sh-servs">
                        <button type="button" onClick={() => toast.show('جارٍ الفتح في Apple Music 🎵')}><span style={{ background: 'linear-gradient(135deg,#fa2d48,#fb5c74)' }}><Ico n="music" s={19} /></span>Apple Music</button>
                        <button type="button" onClick={() => toast.show('جارٍ الفتح في Spotify 🎧')}><span style={{ background: '#1db954' }}><Ico n="music" s={19} /></span>Spotify</button>
                        <button type="button" onClick={() => toast.show('تم نسخ رابط الأغنية ✓')}><span style={{ background: '#ef4444' }}><Ico n="video" s={19} /></span>YouTube</button>
                    </div>
                    <button type="button" className="p5sh-lyrictoggle" onClick={() => setLyricOn(l => !l)}><Ico n="textformat" s={15} /> الكلمات {lyricOn ? 'ظاهرة' : 'مخفية'}</button>
                    {lyricOn && (
                        <div className="p5sh-lyrics">
                            {s.lyrics.map((l, i) => <p key={i} className={i === lineIdx ? 'on' : i < lineIdx ? 'past' : ''}>{l}</p>)}
                        </div>
                    )}
                    <button type="button" className="p5sh-remove" onClick={() => removeLib(s.id)}><Ico n="trash" s={15} /> إزالة من مكتبتي</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------------- HOME / LIB / CHARTS ---------------- */
    return (
        <div className="aspv-page ap1 p5sh">
            <header className="p5sh-head">
                <div className="p5sh-brand"><span>Shazam</span></div>
                <button type="button" className="p5sh-icbtn" onClick={() => setInfoOpen(true)} aria-label="معلومة"><Ico n="info" s={19} /></button>
            </header>

            {tab !== 'home' && (
                <div className="p5sh-seg">
                    <button type="button" className={tab === 'lib' ? 'on' : ''} onClick={() => setTab('lib')}>مكتبتي {lib.length > 0 && <em>{lib.length}</em>}</button>
                    <button type="button" className={tab === 'charts' ? 'on' : ''} onClick={() => setTab('charts')}>الأكثر بحثاً</button>
                </div>
            )}

            <div className={`p5sh-scroll${tab === 'home' ? ' home' : ''}`}>
                {tab === 'home' && (
                    <>
                        <div className="p5sh-stage">
                            <div className="p5sh-waves">{Array.from({ length: 5 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.18}s` }} />)}</div>
                            <button type="button" className={`p5sh-btn${state === 'listening' ? ' listening' : ''}`} onClick={listen} aria-label="اكتشف الأغنية">
                                <span className="ring r1" /><span className="ring r2" /><span className="ring r3" />
                                <span className="core">
                                    <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><defs><linearGradient id="shg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2f8cff" /><stop offset="1" stopColor="#ff2d55" /></linearGradient></defs><circle cx="32" cy="32" r="28" fill="none" stroke="url(#shg)" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="118 58" /><path d="M40 22c-7-5-17 1-13 8 3 6 14 4 14 11 0 6-9 9-15 5" fill="none" stroke="#fff" strokeWidth="5.2" strokeLinecap="round" /></svg>
                                </span>
                            </button>
                            <h2>{state === 'listening' ? 'جارٍ الاستماع…' : state === 'found' ? 'وجدناها!' : 'اضغط لاكتشاف الأغنية'}</h2>
                            <p>{state === 'listening' ? 'قرّب هاتفك من مصدر الصوت' : state === 'found' ? 'تم التعرّف على الأغنية وحفظها في مكتبتك' : 'سيتم التعرّف على ما يُشغَّل حولك خلال ثوانٍ'}</p>
                        </div>

                        {found && state === 'found' && (
                            <div className="p5sh-found">
                                <div className="p5sh-art md" style={{ background: found.grad }}><span>{found.init}</span></div>
                                <div className="p5sh-foundinfo"><b>{found.title}</b><small>{found.artist} · {found.album}</small><em>{fmtNum(found.shazams)} مرة Shazam</em></div>
                                <div className="p5sh-foundacts">
                                    <button type="button" className="main" onClick={() => openSong(found)}><Ico n="play" s={17} filled /> تشغيل</button>
                                    <button type="button" onClick={() => { toast.show('تمت الإضافة إلى مكتبتك ✓'); setState('idle'); }}><Ico n="plus" s={17} /></button>
                                    <button type="button" onClick={() => toast.show('تمت المشاركة ✓')}><Ico n="share" s={17} /></button>
                                    <button type="button" onClick={closeFound} aria-label="إغلاق"><Ico n="x" s={17} /></button>
                                </div>
                            </div>
                        )}

                        <div className="p5sh-sec"><b>آخر ما اكتشفته</b><button type="button" onClick={() => setTab('lib')}>مكتبتي</button></div>
                        <div className="p5sh-hstrip">
                            {lib.slice(0, 5).map(s => (
                                <button type="button" key={s.id} className="p5sh-hcard" onClick={() => openSong(s)}><div className="p5sh-art sm" style={{ background: s.grad }}><span>{s.init}</span></div><b>{s.title}</b><small>{s.artist}</small></button>
                            ))}
                        </div>

                        <div className="p5sh-sec"><b>الأكثر بحثاً في السعودية</b><button type="button" onClick={() => setTab('charts')}>عرض الكل</button></div>
                        <div className="p5sh-chart">
                            {[...SONGS].sort((a, b) => a.rank - b.rank).slice(0, 5).map((s, i) => (
                                <button type="button" key={s.id} className="p5sh-chrow" onClick={() => openSong(s)}>
                                    <span className="rk">{i + 1}</span>
                                    <div className="p5sh-art xs" style={{ background: s.grad }}><span>{s.init}</span></div>
                                    <div className="inf"><b>{s.title}</b><small>{s.artist}</small></div>
                                    <span className={`tr${s.trend > 0 ? ' up' : s.trend < 0 ? ' down' : ''}`}>{s.trend > 0 ? '▲' : s.trend < 0 ? '▼' : '—'} {Math.abs(s.trend) || ''}</span>
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {tab === 'lib' && (
                    <>
                        <div className="p5sh-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في مكتبتك" dir="rtl" /></div>
                        {lib.length === 0 ? (
                            <div className="p5sh-empty"><span><Ico n="music" s={30} /></span><b>مكتبتك فارغة</b><small>اضغط زر Shazam لاكتشاف أغنية جديدة</small><button type="button" onClick={() => setTab('home')}>اكتشف الآن</button></div>
                        ) : (
                            <div className="p5sh-liblist">
                                {lib.filter(s => !q.trim() || s.title.includes(q.trim()) || s.artist.toLowerCase().includes(q.trim().toLowerCase())).map(s => (
                                    <div key={s.id} className="p5sh-librow">
                                        <button type="button" className="main" onClick={() => openSong(s)}>
                                            <div className="p5sh-art xs" style={{ background: s.grad }}><span>{s.init}</span></div>
                                            <div className="inf"><b>{s.title}</b><small>{s.artist} · {s.album}</small><em>{fmtNum(s.shazams)} Shazam · {s.genre}</em></div>
                                        </button>
                                        <button type="button" className="del" onClick={() => removeLib(s.id)} aria-label="حذف"><Ico n="trash" s={17} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <button type="button" className="p5sh-discover" onClick={() => { setTab('home'); }}><Ico n="sparkle" s={17} /> اكتشف أغنية جديدة</button>
                    </>
                )}

                {tab === 'charts' && (
                    <>
                        <div className="p5sh-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن أغنية أو فنان" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>
                        <div className="p5sh-regions">
                            {['السعودية', 'الإمارات', 'مصر', 'العالم'].map(r => <button type="button" key={r} className={region === r ? 'on' : ''} onClick={() => { setRegion(r); toast.show(`الأكثر بحثاً في ${r}`); }}>{r}</button>)}
                        </div>
                        <div className="p5sh-chart big">
                            {sorted.map((s) => (
                                <div key={s.id} className="p5sh-chrowwrap">
                                    <button type="button" className="p5sh-chrow" onClick={() => openSong(s)}>
                                        <span className="rk">{s.rank}</span>
                                        <div className="p5sh-art xs" style={{ background: s.grad }}><span>{s.init}</span></div>
                                        <div className="inf"><b>{s.title}</b><small>{s.artist} · {fmtNum(s.shazams)} Shazam</small></div>
                                        <span className={`tr${s.trend > 0 ? ' up' : s.trend < 0 ? ' down' : ''}`}>{s.trend > 0 ? '▲' : s.trend < 0 ? '▼' : '—'} {Math.abs(s.trend) || ''}</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                        {sorted.length === 0 && <div className="p5sh-empty"><Ico n="search" s={28} /><b>لا نتائج</b><small>جرّب اسماً آخر</small></div>}
                    </>
                )}
                <div className="p5sh-foot"><Ico n="music" s={12} /> Shazam · اكتشف الموسيقى من حولك</div>
            </div>

            {tab === 'home' && (
                <nav className="p5sh-nav">
                    <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}><Ico n="home" s={21} filled /><span>الرئيسية</span></button>
                    <button type="button" onClick={() => setTab('lib')}><Ico n="music" s={21} /><span>مكتبتي</span></button>
                    <button type="button" onClick={() => setTab('charts')}><Ico n="chart" s={21} /><span>الأكثر بحثاً</span></button>
                </nav>
            )}

            {infoOpen && (
                <P1Sheet title="حول Shazam" onClose={() => setInfoOpen(false)} className="ap1 p5sh-sheet">
                    <div className="p5sh-sheetbody">
                        <div className="p5sh-infocard"><span><Ico n="music" s={26} /></span><b>Shazam</b><small>الإصدار 17.2 · اكتشاف فوري للموسيقى</small></div>
                        {[['مكتبتي', `تحتوي على ${lib.length} أغنية محفوظة على جهازك`], ['الأكثر بحثاً', 'قوائم محدثة يومياً حسب الدولة'], ['الخصوصية', 'لا يتم تخزين أي تسجيل صوتي']].map(([t, s]) => (
                            <button type="button" key={t} className="p5sh-inforow" onClick={() => toast.show(`${t} · ${s}`)}><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
