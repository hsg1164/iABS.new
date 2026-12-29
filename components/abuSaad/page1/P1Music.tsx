import React, { useEffect, useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Avatar, useToast, useNow } from './P1Kit';
import './page1-music.css';

/* =====================================================================
   APPLE MUSIC — استمع الآن • استكشف • الراديو • المكتبة • بحث + مشغّل
   ===================================================================== */
type Song = { id: string; t: string; ar: string; al: string; year: string; dur: number; c1: string; c2: string; genre: string; lyrics: string[] };
const SONGS: Song[] = [
    { id: 'amakin', t: 'الأماكن', ar: 'محمد عبده', al: 'الأماكن', year: '2005', dur: 342, c1: '#2b1a10', c2: '#c98a3a', genre: 'طرب', lyrics: ['الأماكن كلها مشتاقة لك', 'والعيون اللي انرسم فيها خيالك', 'والحنين اللي سرى بروحي وجالك', 'ما هو بس أنا حبيبي…'] },
    { id: 'khamis', t: 'ليلة خميس', ar: 'محمد عبده', al: 'ليلة خميس', year: '1983', dur: 404, c1: '#1a1230', c2: '#7a5cd6', genre: 'طرب', lyrics: ['ليلة خميس الليل برد', 'والسهر في عيون الناس', 'والهوى في وسط صدري', 'يا ليلة خميس…'] },
    { id: 'ham', t: 'فوق هام السحب', ar: 'محمد عبده', al: 'أغنية وطنية', year: '1984', dur: 268, c1: '#0f2a1a', c2: '#2f9e5a', genre: 'وطني', lyrics: ['فوق هام السحب وإن كنتي ثرى', 'فوق عالي الشهب يا أغلى ثرى', 'عزك الله وأعز بك يا وطني', '…'] },
    { id: 'zaman', t: 'زمان الصبا', ar: 'طلال مداح', al: 'زمان الصبا', year: '1974', dur: 310, c1: '#0f2a3a', c2: '#5ac8fa', genre: 'طرب', lyrics: ['زمان الصبا ولى…', 'يا ليت الشباب يعود يوماً', 'ونعيش طفولتنا من جديد', '…'] },
    { id: 'maqadir', t: 'مقادير', ar: 'طلال مداح', al: 'مقادير', year: '1978', dur: 386, c1: '#12203a', c2: '#4a6cf7', genre: 'طرب', lyrics: ['مقادير يا قلبي مع الأيام', 'والناس في الدنيا لها أقدار', '…'] },
    { id: 'wadani', t: 'وطني الحبيب', ar: 'طلال مداح', al: 'أغنية وطنية', year: '1981', dur: 278, c1: '#1a2a12', c2: '#7ab84a', genre: 'وطني', lyrics: ['وطني الحبيب وهل أحب سواه', 'رغم الوشاة وأعين الحساد', 'يا من رأى أرضاً تظلل بالمدى', '…'] },
    { id: 'allah', t: 'الله يعين', ar: 'عبادي الجوهر', al: 'الله يعين', year: '1992', dur: 322, c1: '#2a1220', c2: '#e05a7a', genre: 'طرب', lyrics: ['الله يعين من زعل', 'والله يعين من رضا', '…'] },
    { id: 'abshir', t: 'أبشر بعزك', ar: 'عبدالمجيد عبدالله', al: 'أبشر بعزك', year: '2003', dur: 305, c1: '#141c33', c2: '#5e5ce6', genre: 'خليجي', lyrics: ['أبشر بعزك لو يطول المشوار', 'يا من على العز الصعب ربيتك', '…'] },
    { id: 'baadahum', t: 'يا بعدهم', ar: 'خالد عبدالرحمن', al: 'يا بعدهم', year: '2004', dur: 294, c1: '#12281a', c2: '#30d158', genre: 'خليجي', lyrics: ['يا بعدهم يا بعد كل الناس', 'يا أغلى من سكن وسط قلبي', '…'] },
    { id: 'shabih', t: 'شبيه الريح', ar: 'راشد الماجد', al: 'شبيه الريح', year: '2002', dur: 330, c1: '#241238', c2: '#9b5de5', genre: 'خليجي', lyrics: ['شبيه الريح مرق وطار', 'وخلاني على الأسى أنتظر', '…'] },
];
type Playlist = { id: string; n: string; desc: string; ids: string[]; c1: string; c2: string };
const PLAYLISTS: Playlist[] = [
    { id: 'p1', n: 'أغاني سعودية خالدة', desc: 'أيون وأغانٍ من ذاكرة الوطن', ids: ['amakin', 'zaman', 'allah', 'maqadir', 'wadani', 'abshir'], c1: '#2b1a10', c2: '#d69a4a' },
    { id: 'p2', n: 'مساء الرياض', desc: 'طرب هادئ مع نسيم الليل', ids: ['amakin', 'khamis', 'shabih', 'allah'], c1: '#1a1230', c2: '#7a5cd6' },
    { id: 'p3', n: 'حماس اليوم', desc: 'أغاني وطنية ترفع الهمة', ids: ['ham', 'abshir', 'baadahum'], c1: '#0f2a1a', c2: '#2f9e5a' },
    { id: 'p4', n: 'صوت طلال', desc: 'أجمل ما غنّاه فنان الأرض', ids: ['zaman', 'maqadir', 'wadani'], c1: '#0f2a3a', c2: '#5ac8fa' },
    { id: 'p5', n: 'أفضل محمد عبده', desc: 'فنان العرب', ids: ['amakin', 'khamis', 'ham'], c1: '#3a2410', c2: '#e0a030' },
    { id: 'p6', n: 'خليجي جديد', desc: 'أحدث الأغاني الخليجية', ids: ['abshir', 'baadahum', 'shabih'], c1: '#241238', c2: '#ff375f' },
];
const ARTISTS = [
    { n: 'محمد عبده', g: 'فنان العرب', c1: '#3a2410', c2: '#d69a4a' }, { n: 'طلال مداح', g: 'الفن الأصيل', c1: '#0f2a3a', c2: '#5ac8fa' },
    { n: 'عبادي الجوهر', g: 'موسيقار العرب', c1: '#2a1220', c2: '#e05a7a' }, { n: 'راشد الماجد', g: 'أمير الطرب', c1: '#241238', c2: '#9b5de5' },
    { n: 'عبدالمجيد عبدالله', g: 'صوت خليجي أصيل', c1: '#141c33', c2: '#5e5ce6' }, { n: 'خالد عبدالرحمن', g: 'فنان الشباب', c1: '#12281a', c2: '#30d158' },
];
const STATIONS = [
    { n: 'إذاعة الرياض', f: '90.0 FM', d: 'البث المباشر — أخبار وبرامج من قلب العاصمة', c1: '#0a3a6a', c2: '#0a84ff' },
    { n: 'إذاعة القرآن الكريم', f: '96.0 FM', d: 'تلاوات عطرة وبرامج إسلامية من الرياض', c1: '#0f3a2a', c2: '#30d158' },
    { n: 'ألف ألف FM', f: '105.2 FM', d: 'أجواء شبابية وترفيهية وموسيقى', c1: '#3a1a3a', c2: '#ff375f' },
    { n: 'Apple Music 1', f: 'LIVE', d: 'بث عالمي مباشر على مدار الساعة', c1: '#1c1c1e', c2: '#ff9f0a' },
];
const GENRES = ['الكل', 'طرب', 'وطني', 'خليجي'];
const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const songOf = (id: string) => SONGS.find(s => s.id === id)!;

const MusicCover: React.FC<{ t: string; ar: string; c1: string; c2: string; className?: string }> = ({ t, ar, c1, c2, className }) => (
    <div className={`ap1-mu-cover ${className || ''}`} style={{ background: `radial-gradient(circle at 26% 18%, ${c2}, ${c1} 78%)` }}>
        <i /><b>{t}</b><small>{ar}</small><span className="ltr">Apple Music</span>
    </div>
);

const MusicApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'listen' | 'explore' | 'radio' | 'library' | 'search'>('listen');
    const [genre, setGenre] = useState('الكل');
    const [q, setQ] = useState('');
    const [favs, setFavs] = useState<Record<string, boolean>>({ amakin: true, wadani: true, maqadir: true });
    const [current, setCurrent] = useState<string | null>(null);
    const [queue, setQueue] = useState<string[]>([]);
    const [queueName, setQueueName] = useState('أغاني سعودية خالدة');
    const [playing, setPlaying] = useState(false);
    const [pos, setPos] = useState(0);
    const [shuffle, setShuffle] = useState(false);
    const [repeat, setRepeat] = useState<'off' | 'all' | 'one'>('off');
    const [full, setFull] = useState(false);
    const [lyricsOpen, setLyricsOpen] = useState(false);
    const [radioIdx, setRadioIdx] = useState<number | null>(null);
    const [radioProg, setRadioProg] = useState(0);
    const toast = useToast();
    const song = current ? songOf(current) : null;

    const playSong = (id: string, list?: string[], name?: string) => {
        setRadioIdx(null);
        if (list) { setQueue(list); if (name) setQueueName(name); }
        setCurrent(id); setPos(0); setPlaying(true); setRadioIdx(null);
    };
    const playList = (pl: Playlist, startId?: string) => playSong(startId || pl.ids[0], pl.ids, pl.n);
    const step = (dir: 1 | -1) => {
        if (!current) return;
        const list = queue.length ? queue : [current];
        if (shuffle && dir === 1) { const others = list.filter(x => x !== current); const pick = others[Math.floor(Math.random() * others.length)] || current; setCurrent(pick); setPos(0); return; }
        const i = list.indexOf(current);
        const ni = (i + dir + list.length) % list.length;
        setCurrent(list[ni]); setPos(0); setPlaying(true);
    };
    useEffect(() => {
        if (!playing || !song) return;
        const id = setInterval(() => setPos(p => {
            if (p + 1 >= song.dur) {
                if (repeat === 'one') return 0;
                const list = queue.length ? queue : [current!];
                const i = list.indexOf(current!);
                if (i === list.length - 1 && repeat === 'off') { setPlaying(false); return song.dur; }
                const next = list[(i + 1) % list.length];
                setCurrent(next); return 0;
            }
            return p + 1;
        }), 1000);
        return () => clearInterval(id);
    }, [playing, song, repeat, queue, current, shuffle]); // eslint-disable-line
    useEffect(() => {
        if (radioIdx === null) return;
        const id = setInterval(() => setRadioProg(p => (p >= 100 ? 0 : p + 0.5)), 400);
        return () => clearInterval(id);
    }, [radioIdx]);

    const playStation = (i: number) => {
        if (radioIdx === i) { setRadioIdx(null); return; }
        setRadioIdx(i); setRadioProg(0); setPlaying(false); setFull(false);
        toast.show(`جاري تشغيل ${STATIONS[i].n} ${STATIONS[i].f}`);
    };
    const shownPlaylists = genre === 'الكل' ? PLAYLISTS : genre === 'وطني' ? PLAYLISTS.filter(p => p.ids.every(id => songOf(id).genre === 'وطني')) : PLAYLISTS.filter(p => p.ids.some(id => songOf(id).genre === genre));
    const shownSongs = genre === 'الكل' ? SONGS : SONGS.filter(s => s.genre === genre);
    const searchSongs = q.trim() ? SONGS.filter(s => (s.t + s.ar + s.al + s.genre).includes(q.trim())) : [];
    const searchLists = q.trim() ? PLAYLISTS.filter(p => (p.n + p.desc).includes(q.trim())) : [];

    const songRow = (s: Song, list: string[], name: string) => (
        <button key={s.id} className={`ap1-mu-row${current === s.id ? ' is-on' : ''}`} onClick={() => playSong(s.id, list, name)}>
            <div className="ap1-mu-rowcover"><MusicCover t={s.t} ar={s.ar} c1={s.c1} c2={s.c2} /></div>
            <div className="ap1-mu-rowmain"><b>{s.t}</b><small>{s.ar} · {s.al}</small></div>
            {favs[s.id] && <P1Icon n="heart" s={13} filled style={{ color: '#fa2d48' }} />}
            <span className="ap1-mu-dur num">{mm(s.dur)}</span>
            <P1Icon n="more" s={16} className="ap1-mu-more" />
        </button>
    );

    return (
        <div className="aspv-page ap1 light ap1-mu">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <div>{tab === 'listen' && <span className="ap1-date">مساء الخير، أبو سعد</span>}<h1 className="ap1-h1">{tab === 'listen' ? 'استمع الآن' : tab === 'explore' ? 'استكشف' : tab === 'radio' ? 'الراديو' : tab === 'library' ? 'المكتبة' : 'بحث'}</h1></div>
                <div className="ap1-head-tools">
                    {tab !== 'search' && <button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button>}
                    <P1Avatar name="أ" from="#ff8a8a" to="#ff375f" size={34} />
                </div>
            </div>

            {tab === 'listen' && (
                <div className="ap1-mu-listen">
                    <div className="ap1-mu-hero">
                        <div className="ap1-mu-heroart"><MusicCover t="أغاني سعودية" ar="خالدة" c1="#2b1a10" c2="#d69a4a" /></div>
                        <div className="ap1-mu-herotxt">
                            <small>قائمة تشغيل</small>
                            <b>أغاني سعودية خالدة</b>
                            <p>أيون وأغانٍ من ذاكرة الوطن — محمد عبده، طلال مداح، عبادي الجوهر والمزيد.</p>
                            <div>
                                <button onClick={() => playList(PLAYLISTS[0])}><P1Icon n="play" s={14} filled /> تشغيل</button>
                                <button aria-label="مفضلة" onClick={() => { const all = PLAYLISTS[0].ids.every(id => favs[id]); setFavs(v => { const n = { ...v }; PLAYLISTS[0].ids.forEach(id => { n[id] = !all; }); return n; }); toast.show(all ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة'); }}><P1Icon n="heart" s={15} filled={PLAYLISTS[0].ids.every(id => favs[id])} /></button>
                                <button aria-label="المزيد" onClick={() => toast.show('أغاني سعودية خالدة · 6 أغاني · مشاركة القائمة')}><P1Icon n="more" s={15} /></button>
                            </div>
                        </div>
                    </div>
                    <div className="ap1-mu-sechead"><b>أحدث الأغاني</b><span>عرض الكل</span></div>
                    <div className="ap1-mu-songs">
                        {SONGS.slice(0, 8).map(s => (
                            <div key={s.id} className="ap1-mu-scard">
                                <button className="ap1-mu-scardart" onClick={() => playSong(s.id, SONGS.map(x => x.id), 'أحدث الأغاني')}><MusicCover t={s.t} ar={s.ar} c1={s.c1} c2={s.c2} /><span><P1Icon n={current === s.id && playing ? 'pause' : 'play'} s={15} filled /></span></button>
                                <div className="ap1-mu-scardtxt"><b>{s.t}</b><small>{s.ar}</small></div>
                            </div>
                        ))}
                    </div>
                    <div className="ap1-mu-sechead"><b>فنانون تحبهم</b><span>سعوديون</span></div>
                    <div className="ap1-mu-artists">
                        {ARTISTS.map(a => (
                            <button key={a.n} className="ap1-mu-artist" onClick={() => { const ids = SONGS.filter(s => s.ar === a.n).map(s => s.id); playSong(ids[0], ids, a.n); }}>
                                <span style={{ background: `radial-gradient(circle at 30% 25%, ${a.c2}, ${a.c1} 80%)` }}><b>{a.n.slice(0, 1)}</b></span>
                                <em>{a.n}</em><small>{a.g}</small>
                            </button>
                        ))}
                    </div>
                    <div className="ap1-mu-sechead"><b>قوائم مختارة لك</b><span>طرب</span></div>
                    <div className="ap1-mu-plrow">
                        {PLAYLISTS.slice(1, 5).map(p => (
                            <button key={p.id} className="ap1-mu-plcard" onClick={() => playList(p)}><div className="ap1-mu-plcover"><MusicCover t={p.n} ar={p.desc} c1={p.c1} c2={p.c2} /></div><b>{p.n}</b><small>{p.ids.length} أغانٍ</small></button>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'explore' && (
                <div className="ap1-mu-explore">
                    <div className="ap1-chips">{GENRES.map(g => <button key={g} className={`ap1-chip${genre === g ? ' is-on' : ''}`} onClick={() => setGenre(g)}>{g}</button>)}</div>
                    <div className="ap1-mu-sechead"><b>قوائم التشغيل</b><span>{shownPlaylists.length} قائمة</span></div>
                    <div className="ap1-mu-plgrid">
                        {shownPlaylists.map(p => (
                            <button key={p.id} className="ap1-mu-plgriditem" onClick={() => playList(p)}><div className="ap1-mu-plgridcover"><MusicCover t={p.n} ar={p.desc} c1={p.c1} c2={p.c2} /><span><P1Icon n="play" s={13} filled /></span></div><b>{p.n}</b><small>قائمة تشغيل</small></button>
                        ))}
                    </div>
                    <div className="ap1-mu-sechead"><b>الأغاني</b><span>جودة Lossless</span></div>
                    <div className="ap1-mu-rows">{shownSongs.map(s => songRow(s, shownSongs.map(x => x.id), 'استكشف'))}</div>
                </div>
            )}

            {tab === 'radio' && (
                <div className="ap1-mu-radio">
                    {STATIONS.map((st, i) => {
                        const on = radioIdx === i;
                        return (
                            <div key={st.n} className={`ap1-mu-station${on ? ' is-on' : ''}`} style={{ background: `linear-gradient(140deg, ${st.c1}, ${st.c2})` }}>
                                <div className="ap1-mu-sttop"><span>{st.f}</span><P1Icon n="radio" s={20} /></div>
                                <b>{st.n}</b><p>{st.d}</p>
                                {on && <div className="ap1-mu-stprog"><i style={{ width: `${radioProg}%` }} /></div>}
                                <button onClick={() => playStation(i)}><P1Icon n={on ? 'pause' : 'play'} s={15} filled /> {on ? 'إيقاف البث' : 'استمع للبث المباشر'}</button>
                            </div>
                        );
                    })}
                </div>
            )}

            {tab === 'library' && (
                <div className="ap1-mu-library">
                    <div className="ap1-mu-libgrid">
                        {[['قوائم التشغيل', 'list', PLAYLISTS.length.toString()], ['الأغاني', 'music', SONGS.length.toString()], ['الألبومات', 'library', '8'], ['الفنانون', 'person', ARTISTS.length.toString()]].map(([n, ic, c]) => (
                            <button key={n} className="ap1-mu-libcard" onClick={() => { if (n === 'الأغاني') setTab('explore'); }}><P1Icon n={ic} s={22} /><b>{n}</b><small className="num">{c}</small></button>
                        ))}
                    </div>
                    <div className="ap1-mu-sechead"><b>قوائم التشغيل</b><span>مثبتة</span></div>
                    <div className="ap1-mu-rows">
                        {PLAYLISTS.map(p => (
                            <button key={p.id} className="ap1-mu-row ap1-mu-plrowitem" onClick={() => playList(p)}>
                                <div className="ap1-mu-rowcover"><MusicCover t={p.n} ar="" c1={p.c1} c2={p.c2} /></div>
                                <div className="ap1-mu-rowmain"><b>{p.n}</b><small>قائمة تشغيل · {p.ids.length} أغانٍ</small></div>
                                <P1Icon n="chev-l" s={15} className="ap1-mu-more" />
                            </button>
                        ))}
                    </div>
                    <div className="ap1-mu-sechead"><b>الأغاني المفضلة</b><span>{Object.values(favs).filter(Boolean).length}</span></div>
                    <div className="ap1-mu-rows">{SONGS.filter(s => favs[s.id]).map(s => songRow(s, SONGS.filter(x => favs[x.id]).map(x => x.id), 'المفضلة'))}</div>
                </div>
            )}

            {tab === 'search' && (
                <div className="ap1-mu-searchview">
                    <div className="ap1-search"><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="الفنانون والأغاني وقوائم التشغيل" autoFocus /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>
                    {!q.trim() ? (
                        <>
                            <div className="ap1-mu-sechead"><b>فئات</b></div>
                            <div className="ap1-mu-genres">{GENRES.slice(1).concat(['قديم', 'حديث']).map((g, i) => <button key={g} style={{ background: ['#c98a3a', '#2f9e5a', '#7a5cd6', '#0a84ff', '#ff375f'][i] }} onClick={() => setQ(g)}><b>{g}</b></button>)}</div>
                            <div className="ap1-mu-sechead"><b>عمليات بحث رائجة</b></div>
                            <div className="ap1-chips">{['الأماكن', 'طلال مداح', 'فوق هام السحب', 'محمد عبده', 'مساء الرياض'].map(t => <button key={t} className="ap1-chip" onClick={() => setQ(t)}>{t}</button>)}</div>
                        </>
                    ) : (
                        <>
                            {searchSongs.length > 0 && <><div className="ap1-mu-sechead"><b>الأغاني</b><span className="num">{searchSongs.length}</span></div><div className="ap1-mu-rows">{searchSongs.map(s => songRow(s, searchSongs.map(x => x.id), `نتائج البحث`))}</div></>}
                            {searchLists.length > 0 && <><div className="ap1-mu-sechead"><b>قوائم التشغيل</b><span className="num">{searchLists.length}</span></div><div className="ap1-mu-rows">{searchLists.map(p => <button key={p.id} className="ap1-mu-row ap1-mu-plrowitem" onClick={() => playList(p)}><div className="ap1-mu-rowcover"><MusicCover t={p.n} ar="" c1={p.c1} c2={p.c2} /></div><div className="ap1-mu-rowmain"><b>{p.n}</b><small>{p.desc}</small></div></button>)}</div></>}
                            {searchSongs.length === 0 && searchLists.length === 0 && <div className="ap1-note-empty">لا توجد نتائج لـ «{q}»</div>}
                        </>
                    )}
                </div>
            )}

            {/* mini player */}
            {song && (
                <div className="ap1-mu-mini">
                    <button className="ap1-mu-minimain" onClick={() => setFull(true)}>
                        <div className="ap1-mu-minicover"><MusicCover t={song.t} ar="" c1={song.c1} c2={song.c2} /></div>
                        <div><b>{song.t}</b><small>{song.ar}</small></div>
                    </button>
                    <button onClick={() => { setPlaying(p => !p); setRadioIdx(null); }} aria-label="تشغيل">{playing ? <P1Icon n="pause" s={20} filled /> : <P1Icon n="play" s={20} filled />}</button>
                    <button onClick={() => step(1)} aria-label="التالي"><P1Icon n="next" s={20} filled /></button>
                    <div className="ap1-mu-miniprog"><i style={{ width: `${(pos / song.dur) * 100}%` }} /></div>
                </div>
            )}

            {/* full player */}
            {full && song && (
                <div className="ap1-mu-full ap1-fade-in" style={{ background: `linear-gradient(180deg, ${song.c2} 0%, ${song.c1} 46%, #08080a 100%)` }}>
                    <div className="ap1-mu-fulltop">
                        <button onClick={() => setFull(false)} aria-label="إغلاق"><P1Icon n="chev-d" s={22} /></button>
                        <div><small>قيد التشغيل من</small><b>{queueName}</b></div>
                        <button aria-label="المزيد" onClick={() => toast.show(`${song.al} · ${song.year}`)}><P1Icon n="more" s={21} /></button>
                    </div>
                    <div className="ap1-mu-fullart"><MusicCover className="big" t={song.t} ar={song.ar} c1={song.c1} c2={song.c2} /></div>
                    <div className="ap1-mu-fullinfo">
                        <div><b>{song.t}</b><small>{song.ar} · {song.al}</small></div>
                        <button className={favs[song.id] ? 'is-on' : ''} onClick={() => { setFavs(v => ({ ...v, [song.id]: !v[song.id] })); toast.show(favs[song.id] ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة'); }} aria-label="مفضلة"><P1Icon n="heart" s={22} filled={!!favs[song.id]} /></button>
                    </div>
                    <div className="ap1-mu-fullbar">
                        <div className="ap1-mu-fulltrack" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setPos(Math.max(0, Math.min(song.dur, ((r.right - e.clientX) / r.width) * song.dur))); }}><i style={{ width: `${(pos / song.dur) * 100}%` }} /></div>
                        <div className="ap1-mu-fulltimes num ltr"><span>{mm(pos)}</span><span>−{mm(song.dur - pos)}</span></div>
                    </div>
                    <div className="ap1-mu-fullctrls">
                        <button className={shuffle ? 'is-on' : ''} onClick={() => { setShuffle(v => !v); toast.show(shuffle ? 'التشغيل العشوائي متوقف' : 'التشغيل العشوائي مفعّل'); }} aria-label="عشوائي"><P1Icon n="shuffle" s={20} /></button>
                        <button onClick={() => step(-1)} aria-label="السابق"><P1Icon n="prev" s={28} filled /></button>
                        <button className="ap1-mu-bigplay" onClick={() => { setPlaying(p => !p); setRadioIdx(null); }} aria-label="تشغيل">{playing ? <P1Icon n="pause" s={34} filled /> : <P1Icon n="play" s={34} filled />}</button>
                        <button onClick={() => step(1)} aria-label="التالي"><P1Icon n="next" s={28} filled /></button>
                        <button className={repeat !== 'off' ? 'is-on' : ''} onClick={() => setRepeat(r => r === 'off' ? 'all' : r === 'all' ? 'one' : 'off')} aria-label="تكرار"><P1Icon n="repeat" s={20} /></button>
                    </div>
                    <div className="ap1-mu-fullvol"><P1Icon n="volume" s={15} /><i><em style={{ width: '72%' }} /></i><P1Icon n="volume" s={17} /></div>
                    <div className="ap1-mu-fulltools">
                        <button className={lyricsOpen ? 'is-on' : ''} onClick={() => setLyricsOpen(v => !v)}><P1Icon n="textformat" s={17} /><span>كلمات</span></button>
                        <button onClick={() => toast.show('البث على Apple TV')}><P1Icon n="tv" s={17} /><span>الهواء</span></button>
                        <button onClick={() => toast.show('إضافة إلى قائمة الانتظار')}><P1Icon n="list" s={17} /><span>القائمة</span></button>
                    </div>
                    {lyricsOpen && (
                        <div className="ap1-mu-lyrics">
                            <small>{song.t} — {song.ar}</small>
                            {song.lyrics.map((l, i) => <p key={i} className={i === 0 ? 'is-now' : ''}>{l}</p>)}
                            <em>الكلمات معروضة للعرض التوضيحي</em>
                        </div>
                    )}
                    {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
                </div>
            )}

            {toast.msg && !full && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar is-red">
                {([['listen', 'استمع الآن', 'play'], ['explore', 'استكشف', 'grid'], ['radio', 'الراديو', 'radio'], ['library', 'المكتبة', 'library'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={21} filled={tab === k && ic === 'play'} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

export { MusicApp };
