import React, { useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast, useNow, rTime, ph } from '../page1/P1Kit';
import './page2-audiocall.css';

type P = ScreenProps;
const Ico = P1Icon;

/* =====================================================================
   Shared music data (Saudi classics)
   ===================================================================== */
type Song = { t: string; a: string; al: string; d: string; p: string };
const SONGS: Song[] = [
    { t: 'الرسايل', a: 'محمد عبده', al: 'أغاني خالدة', d: '4:12', p: 'riyadh-night' },
    { t: 'الأماكن', a: 'محمد عبده', al: 'الأماكن', d: '5:48', p: 'kafd' },
    { t: 'زمان الصبا', a: 'طلال مداح', al: 'أغاني طلال', d: '6:05', p: 'hegra2' },
    { t: 'الليلة', a: 'عبادي الجوهر', al: 'الليلة', d: '5:22', p: 'jeddah' },
    { t: 'كلي حلا', a: 'عبدالمجيد عبدالله', al: 'كلي حلا', d: '4:36', p: 'boulevard' },
    { t: 'أعتذر', a: 'خالد عبدالرحمن', al: 'أعتذر', d: '5:02', p: 'alula' },
    { t: 'سامريات', a: 'راشد الماجد', al: 'سامريات', d: '5:55', p: 'diriyah' },
    { t: 'أبعاد كنتم', a: 'طلال مداح', al: 'ذكرى', d: '4:48', p: 'poster-city' },
    { t: 'يا مرحبا', a: 'محمد عبده', al: 'الرمش', d: '3:58', p: 'taif' },
];

/* full-screen player shared by Spotify / Anghami / SoundCloud (accent via CSS var) */
const FullPlayer: React.FC<{ song: Song; onClose: () => void; accent: string; label: string }> = ({ song, onClose, accent, label }) => {
    const [playing, setPlaying] = useState(true);
    const [liked, setLiked] = useState(false);
    const [shuf, setShuf] = useState(false);
    const [rep, setRep] = useState(false);
    const [idx, setIdx] = useState(() => Math.max(0, SONGS.findIndex(s => s.t === song.t)));
    const [pct, setPct] = useState(34);
    const toast = useToast();
    const cur = SONGS[idx] || song;
    return (
        <div className="mu-full" style={{ ['--mu-accent' as string]: accent }}>
            <header className="mu-full-hd"><button aria-label="إغلاق المشغل" onClick={onClose}><Ico n="chev-d" s={22} /></button><span><small>{label}</small><b>{cur.al}</b></span><button aria-label="المزيد" onClick={() => toast.show(`${cur.t} — ${cur.a}`)}><Ico n="more" s={20} /></button></header>
            <div className="mu-cover"><img src={ph(cur.p)} alt="" /></div>
            <div className="mu-full-info"><div><b>{cur.t}</b><small>{cur.a}</small></div><button aria-label="إعجاب" className={liked ? 'on' : ''} onClick={() => { setLiked(l => !l); toast.show(liked ? 'أُزيل من المفضلة' : 'أُضيف للمفضلة ❤️'); }}><Ico n="heart" s={23} /></button></div>
            <div className="mu-prog" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPct(Math.round(((r.right - e.clientX) / r.width) * 100)); }}>
                <i style={{ width: `${pct}%` }} /><b style={{ right: `${pct}%` }} />
            </div>
            <div className="mu-times"><span>1:24</span><span>-{cur.d}</span></div>
            <div className="mu-ctrls">
                <button aria-label="عشوائي" style={shuf ? { color: accent } : undefined} onClick={() => { setShuf(s => !s); toast.show(shuf ? 'إيقاف التشغيل العشوائي' : 'تفعيل التشغيل العشوائي 🔀'); }}><Ico n="shuffle" s={21} /></button>
                <button aria-label="السابق" onClick={() => setIdx(i => (i - 1 + SONGS.length) % SONGS.length)}><Ico n="prev" s={28} /></button>
                <button className="mu-play" aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'} onClick={() => setPlaying(p => !p)}><Ico n={playing ? 'pause' : 'play'} s={30} /></button>
                <button aria-label="التالي" onClick={() => setIdx(i => (i + 1) % SONGS.length)}><Ico n="next" s={28} /></button>
                <button aria-label="تكرار" style={rep ? { color: accent } : undefined} onClick={() => { setRep(r => !r); toast.show(rep ? 'إيقاف التكرار' : 'تفعيل التكرار 🔁'); }}><Ico n="repeat" s={21} /></button>
            </div>
            <div className="mu-full-foot"><button aria-label="الجهاز" onClick={() => toast.show('متصل بـ AirPods Pro 🎧')}><Ico n="tv" s={19} /></button><button aria-label="قائمة الانتظار" onClick={() => toast.show(`قائمة الانتظار: ${SONGS.length} أغنية`)}><Ico n="list" s={19} /></button></div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   1) Spotify
   ===================================================================== */
export const SpotifyApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [playing, setPlaying] = useState<Song | null>(null);
    const [q, setQ] = useState('');
    const toast = useToast();
    const now = useNow();
    const hour = Number(rTime(now).slice(0, 2));
    const greet = hour >= 5 && hour < 12 ? 'صباح الخير' : hour >= 12 && hour < 17 ? 'مساء الخير' : 'مساء الخير';
    const quick = [
        { t: 'أغاني الإعجاب', p: 'prod-headphones', s: 'قائمة التشغيل' }, { t: 'Daily Mix 1', p: 'riyadh-night', s: 'محمد عبده، طلال مداح…' },
        { t: 'Daily Mix 2', p: 'kafd', s: 'عبادي الجوهر، راشد الماجد…' }, { t: 'بث الليلة 🔥', p: 'gaming-setup', s: 'قائمة التشغيل' },
        { t: 'أفضل العرب', p: 'hegra2', s: 'قائمة التشغيل' }, { t: 'بودكاست فنجان', p: 'coffee', s: 'بودكاست' },
    ];
    const mixes = [{ t: 'Mix 1', d: 'محمد عبده، طلال مداح، عبادي الجوهر وأكثر', p: 'riyadh-night' }, { t: 'Mix 2', d: 'عبدالمجيد عبدالله، راشد الماجد، خالد عبدالرحمن', p: 'kafd' }, { t: 'Mix 3', d: 'أغاني خليجية هادئة', p: 'hegra2' }, { t: 'Mix 4', d: 'طرب أصيل', p: 'diriyah' }];
    const searchList = SONGS.filter(s => !q.trim() || `${s.t} ${s.a} ${s.al}`.includes(q.trim()));
    return (
        <div className="aspv-page ap1 dark ap2 ap2-sp">
            {tab === 'home' && (<>
                <header className="sp-hd"><div><small>{greet}</small><b>أبو سعد 👑</b></div><span className="ap1-head-tools"><button className="ap1-icbtn sp-ic" aria-label="إشعارات" onClick={() => toast.show('إصدارات جديدة من فنانيك المفضلين 🔔')}><Ico n="bell" s={21} /></button><button className="ap1-icbtn sp-ic" aria-label="إعدادات" onClick={() => setTab('library')}><Ico n="settings" s={21} /></button></span></header>
                <div className="ap1-chips">{['الكل', 'موسيقى', 'بودكاست', 'قوائم التشغيل', 'عربي', 'خليجي'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                <div className="ap2-body">
                    <div className="sp-quick">{quick.map(x => (
                        <button key={x.t} className="sp-qcard" onClick={() => { setPlaying(SONGS[0]); }}>
                            <span><img src={ph(x.p)} alt="" /></span><div><b>{x.t}</b><small>{x.s}</small></div>
                        </button>
                    ))}</div>
                    <div className="sp-shelf-head"><b>أعدها لك</b></div>
                    <div className="ap2-hrow">{mixes.map(mx => (
                        <button key={mx.t} className="sp-mix" onClick={() => setPlaying(SONGS[1])}>
                            <span><img src={ph(mx.p)} alt="" /><em>{mx.t}</em></span><b>{mx.t}</b><small>{mx.d}</small>
                        </button>
                    ))}</div>
                    <div className="sp-shelf-head"><b>مقاطع شائعة الآن</b><span>عرض الكل</span></div>
                    {SONGS.slice(0, 5).map((s, i) => (
                        <button key={s.t} className="sp-song" onClick={() => setPlaying(s)}>
                            <span className="sp-simg"><img src={ph(s.p)} alt="" /></span>
                            <div><b>{s.t}</b><small>{s.a}</small></div><em className="sp-dur">{s.d}</em>
                            {i === 0 && <span className="sp-eq"><i /><i /><i /></span>}
                        </button>
                    ))}
                    <div className="sp-shelf-head"><b>فنانون سعوديون</b></div>
                    <div className="ap2-hrow">{['محمد عبده', 'طلال مداح', 'عبادي الجوهر', 'عبدالمجيد عبدالله', 'راشد الماجد'].map((a, i) => (
                        <button key={a} className="sp-artist" onClick={() => setPlaying(SONGS[i])}><P1Avatar name={a.slice(0, 1)} from={['#f59e0b', '#0ea5e9', '#22c55e', '#ec4899', '#8b5cf6'][i]} to="#111827" size={92} /><b>{a}</b><small>فنان</small></button>
                    ))}</div>
                    <div className="sp-shelf-head"><b>بودكاست</b></div>
                    <div className="ap2-hrow">{[{ t: 'فنجان', p: 'coffee', d: 'حلقات جديدة كل أحد' }, { t: 'سوالف بزنس', p: 'poster-city', d: 'ريادة أعمال' }, { t: 'بث الليلة', p: 'gaming-setup', d: 'iABS · حلقة 24' }].map(x => (
                        <button key={x.t} className="sp-pod" onClick={() => setPlaying({ t: x.t, a: 'بودكاست', al: x.t, d: '38:10', p: x.p })}><span><img src={ph(x.p)} alt="" /><em><Ico n="play" s={16} filled /></em></span><b>{x.t}</b><small>{x.d}</small></button>
                    ))}</div>
                </div>
            </>)}
            {tab === 'search' && (<>
                <header className="sp-hd"><div><b>بحث</b></div></header>
                <div className="ap1-search sp-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="وش تبي تسمع؟" aria-label="بحث في Spotify" /></div>
                <div className="ap2-body">
                    {q.trim() ? searchList.map(s => (
                        <button key={s.t} className="sp-song" onClick={() => setPlaying(s)}><span className="sp-simg"><img src={ph(s.p)} alt="" /></span><div><b>{s.t}</b><small>{s.a} · {s.al}</small></div><em className="sp-dur">{s.d}</em></button>
                    )) : (<>
                        <div className="sp-shelf-head"><b>تصفّح الكل</b></div>
                        <div className="sp-browse">{[['خليجي', 'hegra2'], ['عربي', 'riyadh-night'], ['طرب', 'diriyah'], ['بودكاست', 'coffee'], ['شيلات', 'camel'], ['هجولة', 'boulevard'], ['هادئة', 'jeddah'], ['رياضة', 'sport-stadium']].map(([t, p]) => (
                            <button key={t} className="sp-bcard" style={{ backgroundImage: `linear-gradient(160deg, rgba(0,0,0,.15), rgba(0,0,0,.72)), url(${ph(p)})` }} onClick={() => setQ(t)}><b>{t}</b></button>
                        ))}</div>
                    </>)}
                </div>
            </>)}
            {tab === 'library' && (<>
                <header className="sp-hd"><div><b>مكتبتك</b></div><span className="ap1-head-tools"><button className="ap1-icbtn sp-ic" aria-label="بحث" onClick={() => setTab('search')}><Ico n="search" s={21} /></button><button className="ap1-icbtn sp-ic" aria-label="إضافة" onClick={() => toast.show('تم إنشاء قائمة تشغيل جديدة 🎵')}><Ico n="plus" s={22} /></button></span></header>
                <div className="ap1-chips">{['قوائم التشغيل', 'الفنانون', 'الألبومات', 'البودكاست'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                <div className="ap2-body">
                    {[{ t: 'أغاني الإعجاب', s: 'قائمة تشغيل · 234 أغنية', p: 'prod-headphones', pin: true }, { t: 'بث الليلة 🔥', s: 'قائمة تشغيل · 40 أغنية · iABS', p: 'gaming-setup', pin: true }, { t: 'أفضل العرب', s: 'قائمة تشغيل · 120 أغنية', p: 'hegra2' }, { t: 'طرب خالد', s: 'قائمة تشغيل · 56 أغنية', p: 'diriyah' }, { t: 'فنجان', s: 'بودكاست · 312 حلقة', p: 'coffee' }, { t: 'سوالف بزنس', s: 'بودكاست · 198 حلقة', p: 'poster-city' }, { t: 'محمد عبده', s: 'فنان · 2.4M شهري', p: 'kafd', round: true }, { t: 'طلال مداح', s: 'فنان · 1.9M شهري', p: 'hegra2', round: true }].map(l => (
                        <button key={l.t} className="sp-librow" onClick={() => setPlaying(SONGS[0])}><span className={`sp-libimg${l.round ? ' round' : ''}`}><img src={ph(l.p)} alt="" /></span><div><b>{l.t}{l.pin && <Ico n="pin" s={12} />}</b><small>{l.s}</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                    ))}
                </div>
            </>)}
            {playing && !playing.t.includes('فنجان') && !playing.t.includes('سوالف') && !playing.t.includes('بث') && (<button className="sp-mini" onClick={() => setPlaying(playing)}><span><img src={ph(playing.p)} alt="" /></span><div><b>{playing.t}</b><small>{playing.a}</small></div><Ico n="play" s={20} filled /></button>)}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'library', l: 'مكتبتك', icon: 'library' }]} value={tab} onChange={setTab} />
            {playing && <FullPlayer song={playing} onClose={() => setPlaying(null)} accent="#1db954" label="قيد التشغيل من Spotify" />}
            {!playing && <P1Toast msg={toast.msg} />}
        </div>
    );
};

/* =====================================================================
   2) Anghami
   ===================================================================== */
export const AnghamiApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [playing, setPlaying] = useState<Song | null>(null);
    const [chip, setChip] = useState('خليجي');
    const toast = useToast();
    const albums = [{ t: 'أغاني خالدة', a: 'محمد عبده', p: 'riyadh-night' }, { t: 'ذكرى', a: 'طلال مداح', p: 'hegra2' }, { t: 'الليلة', a: 'عبادي الجوهر', p: 'jeddah' }, { t: 'كلي حلا', a: 'عبدالمجيد عبدالله', p: 'boulevard' }, { t: 'سامريات', a: 'راشد الماجد', p: 'diriyah' }, { t: 'أعتذر', a: 'خالد عبدالرحمن', p: 'alula' }];
    return (
        <div className="aspv-page ap1 dark ap2 ap2-an">
            {tab === 'home' && (<>
                <header className="an-hd"><span className="an-logo">anghami</span><span className="ap1-head-tools"><button className="ap1-icbtn an-ic" aria-label="بحث" onClick={() => setTab('search')}><Ico n="search" s={21} /></button><button className="ap1-icbtn an-ic" aria-label="حسابي"><P1Avatar name="أ" from="#a64dff" to="#4c1d95" size={28} /></button></span></header>
                <div className="ap2-body">
                    <div className="an-hero"><img src={ph('riyadh-night')} alt="" /><div><em>أنغامي ترند</em><b>ليلة طرب مع محمد عبده</b><button className="ap2-pill" onClick={() => setPlaying(SONGS[0])}><Ico n="play" s={15} filled /> استمع الآن</button></div></div>
                    <div className="ap1-chips">{['خليجي', 'عربي', 'شيلات', 'مهرجانات', 'بودكاست', 'راديو'].map(c => <button key={c} className={`ap1-chip${chip === c ? ' is-on' : ''}`} onClick={() => setChip(c)}>{c}</button>)}</div>
                    <div className="an-shelf-head"><b>أغاني {chip} تهمّك</b><span>الكل</span></div>
                    <div className="an-songs">{SONGS.slice(0, 6).map((s, i) => (
                        <button key={s.t} className="an-song" onClick={() => setPlaying(s)}><span className="an-num">{i + 1}</span><span className="an-simg"><img src={ph(s.p)} alt="" /></span><div><b>{s.t}</b><small>{s.a}</small></div><em>{s.d}</em></button>
                    ))}</div>
                    <div className="an-shelf-head"><b>ألبومات</b><span>الكل</span></div>
                    <div className="ap2-hrow">{albums.map(a => <button key={a.t} className="an-album" onClick={() => setPlaying(SONGS.find(s => s.al === a.t) || SONGS[2])}><span><img src={ph(a.p)} alt="" /><em><Ico n="play" s={15} filled /></em></span><b>{a.t}</b><small>{a.a}</small></button>)}</div>
                    <div className="an-shelf-head"><b>مقترح لك</b></div>
                    <div className="ap2-hrow">{['أغاني الثمانينات', 'طرب أصيل', 'أجواء السهرة', 'أغاني الطريق', 'صباح الخير'].map((t, i) => <button key={t} className="an-mix" onClick={() => setPlaying(SONGS[i])}><span style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.05), rgba(40,10,70,.75)), url(${ph(['taif', 'hegra2', 'kafd', 'poster-city', 'coffee'][i])})` }} /><b>{t}</b></button>)}</div>
                </div>
            </>)}
            {tab === 'radio' && (<>
                <header className="an-hd"><span className="an-title">راديو أنغامي</span></header>
                <div className="ap2-body">
                    {[{ t: 'راديو أنغامي الخليجي', d: 'أغاني خليجية على مدار الساعة', l: 'LIVE' }, { t: 'راديو الطرب', d: 'كلاسيكيات عربية', l: 'LIVE' }, { t: 'راديو الرياض 90.0 FM', d: 'بث مباشر من الرياض', l: 'FM 90.0' }, { t: 'راديو الشيلات', d: 'شيلات وأهازيج', l: 'LIVE' }].map((r, i) => (
                        <button key={r.t} className="an-radiorow" onClick={() => { setPlaying({ t: r.t, a: 'راديو أنغامي', al: r.t, d: 'مباشر', p: ['riyadh-night', 'hegra2', 'kafd', 'camel'][i] }); toast.show('جاري بث ' + r.t); }}><span className="an-radioimg"><img src={ph(['riyadh-night', 'hegra2', 'kafd', 'camel'][i])} alt="" /><em>{r.l}</em></span><div><b>{r.t}</b><small>{r.d}</small></div><span className="an-radio-play"><Ico n="play" s={18} filled /></span></button>
                    ))}
                </div>
            </>)}
            {tab === 'search' && (<>
                <header className="an-hd"><span className="an-title">بحث</span></header>
                <div className="ap1-search an-search"><Ico n="search" s={17} /><input placeholder="فنان، أغنية، ألبوم…" aria-label="بحث في أنغامي" /></div>
                <div className="ap2-body">
                    <div className="an-shelf-head"><b>الأكثر بحثاً</b></div>
                    <div className="ap1-chips">{['محمد عبده', 'طلال مداح', 'عبادي الجوهر', 'راشد الماجد', 'شيلات', 'راديو'].map(c => <span key={c} className="ap1-chip">{c}</span>)}</div>
                    {SONGS.map(s => <button key={s.t} className="an-song" onClick={() => setPlaying(s)}><span className="an-simg"><img src={ph(s.p)} alt="" /></span><div><b>{s.t}</b><small>{s.a}</small></div><em>{s.d}</em></button>)}
                </div>
            </>)}
            {tab === 'me' && (<>
                <header className="an-hd"><span className="an-title">حسابي</span></header>
                <div className="ap2-body">
                    <div className="an-prof"><P1Avatar name="أ" from="#a64dff" to="#4c1d95" size={66} /><div><b>أبو سعد 👑</b><small>عضوية Anghami Plus</small></div><span className="an-plus">PLUS</span></div>
                    {[['heart', 'أغاني الإعجاب', '124 أغنية'], ['clock', 'شُغّلت مؤخراً', '48 أغنية'], ['list', 'قوائم التشغيل', '9 قوائم'], ['download', 'التنزيلات', '36 أغنية'], ['bell', 'الإشعارات', ''], ['settings', 'الإعدادات', '']].map(([i, t, v]) => (
                        <button key={t} className="an-merow" onClick={() => toast.show(t)}><span><Ico n={i} s={19} /></span><b>{t}</b><em>{v}</em><Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                    ))}
                </div>
            </>)}
            {tab === 'home' && <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'radio', l: 'راديو', icon: 'radio' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />}
            {playing && <FullPlayer song={playing} onClose={() => setPlaying(null)} accent="#a64dff" label="قيد التشغيل من أنغامي" />}
            {!playing && <P1Toast msg={toast.msg} />}
        </div>
    );
};

/* =====================================================================
   3) SoundCloud
   ===================================================================== */
const SC_FEED = [
    { u: 'iABS 👑', av: 'أ', c: '#f59e0b', t: 'بث الليلة #24 — ردة فعل الشات على محيا العسكري 😂', tag: 'بودكاست', p: 'gaming-setup', d: '42:18', plays: '12.4K', likes: '940', bars: [5, 9, 14, 8, 18, 12, 6, 16, 20, 10, 7, 15, 11, 4, 17, 9, 13, 6, 19, 8, 12, 16, 7, 14, 9, 5, 18, 11, 6, 13] },
    { u: 'inormal', av: 'i', c: '#f59e0b', t: 'ريمكس: طاقة البث (iABS Anthem)', tag: 'ريمكس', p: 'riyadh-night', d: '3:12', plays: '8.2K', likes: '512', bars: [8, 12, 6, 16, 20, 14, 9, 11, 5, 18, 13, 7, 15, 10, 4, 19, 12, 8, 16, 6, 14, 9, 17, 11, 5, 13, 7, 18, 10, 6] },
    { u: 'yousef1098', av: 's', c: '#6366f1', t: 'سوالف الشلة — حلقة 12 ضيف الحلقة: iMSA3Dq', tag: 'بودكاست', p: 'coffee', d: '56:40', plays: '3.4K', likes: '210', bars: [6, 10, 15, 7, 12, 19, 8, 14, 5, 11, 17, 9, 13, 6, 20, 8, 15, 10, 4, 18, 7, 12, 16, 9, 5, 14, 8, 11, 19, 7] },
    { u: 'Kick', av: 'K', c: '#53fc18', t: 'أفضل لحظات الأسبوع على Kick', tag: 'مجموعة', p: 'poster-city', d: '18:04', plays: '24K', likes: '1.2K', bars: [10, 6, 14, 18, 8, 12, 5, 16, 11, 7, 19, 9, 13, 4, 17, 8, 15, 10, 6, 20, 12, 7, 14, 9, 5, 18, 11, 8, 16, 6] },
];
export const SoundCloudApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [playing, setPlaying] = useState<typeof SC_FEED[number] | null>(null);
    const [n, setN] = useState(0);
    const toast = useToast();
    if (playing) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-sc2">
                <header className="ap2-tabs is-dark sc2-top"><button onClick={() => setPlaying(null)} className="is-on"><Ico n="chev-r" s={18} /></button><b>قيد التشغيل</b></header>
                <div className="ap2-body">
                    <div className="sc2-cover"><img src={ph(playing.p)} alt="" /></div>
                    <div className="sc2-ptitle"><b>{playing.t}</b><small>{playing.u} · {playing.plays} تشغيل</small></div>
                    <div className="sc2-wave big" onClick={() => setN(Math.floor(Math.random() * playing.bars.length))}>{playing.bars.map((b, i) => <i key={i} className={i <= n ? 'on' : ''} style={{ height: `${b * 4}px` }} />)}</div>
                    <div className="sc2-ptimes"><span>0:{String(n * 4).padStart(2, '0')}</span><span>{playing.d}</span></div>
                    <div className="sc2-pctrls"><button aria-label="السابق" onClick={() => { const i = SC_FEED.indexOf(playing); setPlaying(SC_FEED[(i - 1 + SC_FEED.length) % SC_FEED.length]); }}><Ico n="prev" s={26} /></button><button className="sc2-pplay" aria-label="تشغيل/إيقاف" onClick={() => toast.show('تبديل التشغيل 🎵')}><Ico n="pause" s={28} /></button><button aria-label="التالي" onClick={() => { const i = SC_FEED.indexOf(playing); setPlaying(SC_FEED[(i + 1) % SC_FEED.length]); }}><Ico n="next" s={26} /></button></div>
                    <div className="sc2-pacts"><button onClick={() => toast.show('أعجبك ❤️')}><Ico n="heart" s={19} />{playing.likes}</button><button onClick={() => toast.show('أُعيد النشر')}><Ico n="repost" s={19} />إعادة نشر</button><button onClick={() => toast.show('تمت المشاركة')}><Ico n="share" s={18} />مشاركة</button></div>
                    <div className="sc2-comments"><b className="ap2-h3">التعليقات</b>{[['inormal', 'إبداع 👏', '0:42'], ['ireim', '😂😂😂', '1:15'], ['maryamqa', 'أفضل حلقة 🔥', '2:03']].map(([u, t, w]) => <div key={u} className="sc2-com"><P1Avatar name={(u as string).slice(0, 1)} from="#334155" to="#0f172a" size={30} /><div><small>{u} · {w}</small><p>{t}</p></div></div>)}</div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-sc2">
            <header className="sc2-hd"><span className="sc2-logo"><svg width="30" height="20" viewBox="0 0 30 20" aria-hidden="true"><path d="M1 15h2v4H1zM4 12h2v7H4zM7 10h2v9H7zM10 9h2v10h-2zM13 9h2v10h-2z" fill="#ff5500" /><path d="M16.5 19V8.5c.8-.5 1.9-.8 3-.8 2.9 0 5.3 2.2 5.5 5 .5-.2 1-.3 1.5-.3 1.9 0 3.5 1.6 3.5 3.5S28.4 19 26.5 19z" fill="#ff5500" /></svg></span><span className="ap1-head-tools"><button className="ap1-icbtn sc2-ic" aria-label="بحث" onClick={() => setTab('search')}><Ico n="search" s={21} /></button><button className="ap1-icbtn sc2-ic" aria-label="رسائل" onClick={() => toast.show('لا توجد رسائل جديدة')}><Ico n="mail" s={21} /></button></span></header>
            {tab === 'home' && (
                <div className="ap2-body">
                    <div className="ap1-chips">{['لك', 'متابَع', 'إعادة نشر', 'موسيقى', 'بودكاست'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                    {SC_FEED.map((f, i) => (
                        <article key={i} className="sc2-post">
                            <header><P1Avatar name={f.av} from={f.c} to="#111827" size={40} /><div><b>{f.u}</b><small>نشر منذ {['٢ س', '٥ س', 'أمس', 'أمس'][i]}</small></div><button aria-label="المزيد" onClick={() => toast.show(f.t)}><Ico n="more" s={18} /></button></header>
                            <div className="sc2-ptag"><span style={{ background: '#ff5500' }}><Ico n="play" s={18} filled /></span><div><b>{f.t}</b><small>{f.tag} · {f.d}</small></div></div>
                            <div className="sc2-wave" onClick={() => { setPlaying(f); setN(4); }}>{f.bars.map((b, k) => <i key={k} className={k < 8 ? 'on' : ''} style={{ height: `${b * 1.7}px` }} />)}</div>
                            <div className="sc2-acts"><span onClick={() => { setPlaying(f); setN(4); }}><Ico n="play" s={15} filled />{f.plays} تشغيل</span><button onClick={() => toast.show('أعجبك ❤️')}><Ico n="heart" s={16} />{f.likes}</button><button onClick={() => toast.show('أُعيد النشر')}><Ico n="repost" s={16} />إعادة نشر</button><button onClick={() => toast.show('تمت المشاركة')}><Ico n="share" s={15} />مشاركة</button></div>
                        </article>
                    ))}
                </div>
            )}
            {tab === 'search' && (<>
                <div className="ap1-search sc2-search"><Ico n="search" s={17} /><input placeholder="ابحث عن مسارات أو أشخاص" aria-label="بحث في SoundCloud" /></div>
                <div className="ap2-body">
                    <div className="sc2-sec">فنانون مقترحون</div>
                    {SC_FEED.map(f => <div key={f.u} className="sc2-artist"><P1Avatar name={f.av} from={f.c} to="#111827" size={48} /><div><b>{f.u}</b><small>{(120 + f.plays.length * 7) + 'K'} متابع</small></div><button className="ap2-pill" onClick={() => toast.show('تتابع ' + f.u)}>متابعة</button></div>)}
                    <div className="sc2-sec">مسارات رائجة</div>
                    {SC_FEED.map((f, i) => <button key={i} className="sc2-trow" onClick={() => setPlaying(f)}><span><img src={ph(f.p)} alt="" /></span><div><b>{f.t}</b><small>{f.u} · {f.plays}</small></div><Ico n="play" s={18} filled /></button>)}
                </div>
            </>)}
            {tab === 'lib' && (
                <div className="ap2-body">
                    <div className="sc2-sec">مكتبتك</div>
                    {['أغاني الإعجاب', 'قائمة البث', 'التنزيلات', 'تاريخ الاستماع', 'القوائم التي أنشأتها'].map((t, i) => <button key={t} className="an-merow" onClick={() => toast.show(t)}><span><Ico n={['heart', 'list', 'download', 'clock', 'folder'][i]} s={19} /></span><b>{t}</b><Ico n="chev-l" s={16} className="ap1-chevr" /></button>)}
                </div>
            )}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'lib', l: 'مكتبتك', icon: 'library' }]} value={tab} onChange={setTab} />
            {tab === 'home' && <button className="sc2-mini" onClick={() => { setPlaying(SC_FEED[0]); setN(5); }}><span><img src={ph(SC_FEED[0].p)} alt="" /></span><div><b>{SC_FEED[0].t}</b><small>{SC_FEED[0].u}</small></div><Ico n="play" s={19} filled /></button>}
        </div>
    );
};

/* =====================================================================
   4) Zoom
   ===================================================================== */
const ZM_MEETING = [
    { n: 'أبو سعد (أنت)', p: 'gaming-setup', mic: true }, { n: 'iMSA3Dq', p: 'riyadh-night', mic: false },
    { n: 'inormal', p: 'kafd', mic: true }, { n: 'yousef1098', p: 'boulevard', mic: true },
];
export const ZoomApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [inMeet, setInMeet] = useState(false);
    const [muted, setMuted] = useState(false);
    const [video, setVideo] = useState(true);
    const [sharing, setSharing] = useState(false);
    const [join, setJoin] = useState('');
    const toast = useToast();
    if (inMeet) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-zm zm-meet">
                <div className="zm-grid">
                    {ZM_MEETING.map((m, i) => (
                        <div key={m.n} className={`zm-tile ap2-cover${i === 0 && !video ? ' off' : ''}`}>
                            {i === 0 && !video ? <P1Avatar name="م" from="#2d8cff" to="#0b3b8c" size={62} /> : <img src={ph(m.p)} alt="" />}
                            <span className="zm-name">{m.n} {!m.mic && <Ico n="mic" s={11} style={{ opacity: .5 }} />}</span>
                        </div>
                    ))}
                    {sharing && <div className="zm-share"><span><Ico n="external" s={16} /> أنت تشارك الشاشة</span></div>}
                </div>
                <div className="zm-top"><span className="zm-rec"><i /> تسجيل</span><b>اجتماع فريق iABS</b><em>42:15</em></div>
                <div className="zm-ctrls">
                    <button className={muted ? 'red' : ''} onClick={() => { setMuted(m => !m); toast.show(muted ? 'تم فتح الميكروفون' : 'تم كتم الميكروفون'); }}><Ico n="mic" s={21} /><em>{muted ? 'إلغاء الكتم' : 'كتم'}</em></button>
                    <button className={!video ? 'red' : ''} onClick={() => setVideo(v => !v)}><Ico n="video" s={21} /><em>{video ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}</em></button>
                    <button className={sharing ? 'on' : ''} onClick={() => { setSharing(s => !s); toast.show(sharing ? 'إيقاف المشاركة' : 'بدأت مشاركة الشاشة'); }}><Ico n="external" s={20} /><em>مشاركة</em></button>
                    <button onClick={() => toast.show('4 مشاركين')}><Ico n="person" s={21} /><em>مشاركون</em></button>
                    <button className="zm-end" onClick={() => { setInMeet(false); toast.show('انتهى الاجتماع'); }}><Ico n="phone" s={20} style={{ transform: 'rotate(135deg)' }} /><em>مغادرة</em></button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-zm">
            <header className="zm-hd"><span className="zm-logo">zoom</span><span className="ap1-head-tools"><button className="ap1-icbtn zm-ic" aria-label="بحث" onClick={() => setTab('meetings')}><Ico n="search" s={21} /></button><button className="ap1-icbtn zm-ic" aria-label="إعدادات" onClick={() => setTab('more')}><Ico n="settings" s={21} /></button></span></header>
            {tab === 'home' && (
                <div className="ap2-body">
                    <button className="zm-new" onClick={() => setInMeet(true)}><Ico n="video" s={20} /><span><b>اجتماع جديد</b><small>ابدأ اجتماعًا فوريًا بجودة HD</small></span><Ico n="chev-l" s={18} /></button>
                    <div className="zm-join"><span className="zm-jic"><Ico n="plus" s={19} /></span><input value={join} onChange={e => setJoin(e.target.value)} placeholder="أدخل رقم الاجتماع" aria-label="رقم الاجتماع" inputMode="numeric" /><button disabled={!join.trim()} onClick={() => { setInMeet(true); setJoin(''); }}>انضمام</button></div>
                    <div className="zm-actions">{([['calendar', 'التقويم'], ['external', 'مشاركة الشاشة'], ['mail', 'البريد']] as [string, string][]).map(([i, t]) => <button key={t} onClick={() => t === 'التقويم' ? setTab('meetings') : toast.show(t)}><span><Ico n={i} s={21} /></span><em>{t}</em></button>)}</div>
                    <div className="zm-sec">الاجتماعات القادمة <span>عرض الكل</span></div>
                    <button className="zm-meetcard" onClick={() => setInMeet(true)}><span className="zm-mtime"><b>9:00</b><em>ص</em></span><div><b>اجتماع فريق iABS اليوم</b><small>المعرّف: 942 118 2040 · كلمة المرور: StayOne</small><small><Ico n="person" s={12} /> 6 مشاركين · 30 دقيقة</small></div></button>
                    <div className="zm-sec">الاجتماعات الأخيرة</div>
                    {[{ t: 'اجتماع فريق الإدارة', w: 'أمس 10:00 ص', d: '45 د' }, { t: 'اجتماع المحتوى', w: 'أمس 8:30 م', d: '30 د' }, { t: 'جلسة تخطيط iABS', w: 'الاثنين', d: 'ساعة' }].map(m => (
                        <button key={m.t} className="zm-lastrow" onClick={() => setInMeet(true)}><span><Ico n="video" s={18} /></span><div><b>{m.t}</b><small>{m.w} · {m.d}</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                    ))}
                </div>
            )}
            {tab === 'meetings' && (
                <div className="ap2-body">
                    <div className="zm-sec">الاجتماعات <span>2 اجتماع</span></div>
                    <button className="zm-meetcard" onClick={() => setInMeet(true)}><span className="zm-mtime"><b>9:00</b><em>ص</em></span><div><b>اجتماع فريق iABS اليوم</b><small>اليوم · 30 دقيقة · المعرّف: 942 118 2040</small></div></button>
                    <button className="zm-meetcard" onClick={() => setInMeet(true)}><span className="zm-mtime"><b>11:30</b><em>ص</em></span><div><b>مراجعة خطة المحتوى</b><small>غدًا · 45 دقيقة</small></div></button>
                    <div className="zm-sec">كل الاجتماعات</div>
                    <div className="ap2-empty"><Ico n="calendar" s={28} /><b>لا توجد اجتماعات أخرى</b><p>الاجتماعات المجدولة ستظهر هنا.</p></div>
                </div>
            )}
            {tab === 'more' && (
                <div className="ap2-body">
                    <div className="zm-prof"><P1Avatar name="م" from="#2d8cff" to="#0b3b8c" size={60} /><div><b>محمد القحطاني</b><small>iABS@zoom · خطة مجانية</small></div><span className="zm-pro">PRO</span></div>
                    {([['person', 'ملفي الشخصي'], ['keypad', 'الإشعارات'], ['moon', 'المظهر الداكن'], ['mail', 'الرسائل'], ['shield', 'الأمان والخصوصية'], ['settings', 'الإعدادات']] as [string, string][]).map(([i, t]) => (
                        <button key={t} className="zm-merow" onClick={() => toast.show(t)}><span><Ico n={i} s={19} /></span><b>{t}</b><Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                    ))}
                </div>
            )}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'meetings', l: 'الاجتماعات', icon: 'calendar' }, { k: 'more', l: 'المزيد', icon: 'more' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   5) FaceTime
   ===================================================================== */
const FT_CALLS = [
    { n: 'iMSA3Dq 🤍', k: 'فيديو', w: 'اليوم ٤:٠٢ م', d: '12 د', missed: false, p: 'gaming-setup', c: '#0ea5e9' },
    { n: 'أمي ❤️', k: 'فيديو', w: 'اليوم ١:١٥ م', d: '28 د', missed: false, p: 'kabsa2', c: '#ec4899' },
    { n: 'inormal', k: 'صوت', w: 'اليوم ١١:٠٠ ص', d: '4 د', missed: false, p: 'riyadh-night', c: '#f59e0b' },
    { n: 'شلة الكيك', k: 'فيديو', w: 'أمس ٩:٣٠ م', d: '42 د', missed: false, p: 'boulevard', c: '#22c55e' },
    { n: 'maryamqa', k: 'فيديو', w: 'أمس ٧:١٢ م', d: '', missed: true, p: 'kafd', c: '#ec4899' },
];
export const FaceTimeApp: React.FC<P> = () => {
    const [call, setCall] = useState<typeof FT_CALLS[number] | null>(null);
    const [muted, setMuted] = useState(false);
    const [cam, setCam] = useState(true);
    const [speaker, setSpeaker] = useState(true);
    const toast = useToast();
    const now = useNow();
    if (call) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-ft ft-call">
                <div className="ft-remote">{cam ? <img src={ph(call.p)} alt="" /> : <P1Avatar name={call.n.slice(0, 1)} from={call.c} to="#111827" size={96} />}<div className="ft-rt"><b>{call.n}</b><small>{rTime(now)} · {call.k === 'صوت' ? 'مكالمة صوتية' : 'FaceTime'}</small></div></div>
                <div className="ft-self"><img src={ph('gaming-setup')} alt="" /><span><Ico n={muted ? 'mic' : 'mic'} s={11} /> أنت</span></div>
                <div className="ft-ctrls">
                    <div className="ft-crow">
                        <button className={muted ? 'on' : ''} onClick={() => setMuted(m => !m)}><Ico n="mic" s={22} /><em>{muted ? 'إلغاء الكتم' : 'كتم'}</em></button>
                        <button className={!cam ? 'on' : ''} onClick={() => setCam(c => !c)}><Ico n="video" s={22} /><em>{cam ? 'إيقاف' : 'تشغيل'}</em></button>
                        <button className={speaker ? 'on' : ''} onClick={() => setSpeaker(s => !s)}><Ico n="volume" s={22} /><em>مكبر الصوت</em></button>
                        <button onClick={() => toast.show('التأثيرات: لا شيء')}><Ico n="sparkle" s={22} /><em>تأثيرات</em></button>
                        <button className="ft-flip" onClick={() => toast.show('الكاميرا الأمامية')}><Ico n="refresh" s={22} /><em>تبديل</em></button>
                    </div>
                    <button className="ft-end" onClick={() => { setCall(null); toast.show('انتهت مكالمة FaceTime'); }} aria-label="إنهاء المكالمة"><Ico n="phone" s={26} style={{ transform: 'rotate(135deg)' }} /></button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 light ap2 ap2-ft">
            <div className="ap1-head"><span className="ap1-h1">FaceTime</span><span className="ap1-head-tools"><button className="ap1-icbtn" aria-label="مكالمة جديدة" onClick={() => toast.show('اختر جهة اتصال')}><Ico n="plus" s={22} /></button></span></div>
            <div className="ap2-body">
                <button className="ft-link" onClick={() => toast.show('تم إنشاء رابط FaceTime ونسخه')}><span><Ico n="link" s={20} /></span><div><b>إنشاء رابط</b><small>ادعُ أصدقاءك إلى مكالمة FaceTime</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                <div className="ap1-group-title">المكالمات الأخيرة</div>
                <div className="ap1-group">
                    {FT_CALLS.map(c => (
                        <button key={c.n} className="ft-row" onClick={() => setCall(c)}>
                            <P1Avatar name={c.n.slice(0, 1)} from={c.c} to="#111827" size={44} />
                            <div className="ft-main"><b className={c.missed ? 'missed' : ''}>{c.n}</b><small>{c.k} · {c.w}{c.d ? ` · ${c.d}` : ''}</small></div>
                            <span className="ft-ic"><Ico n="video" s={20} /></span>
                        </button>
                    ))}
                </div>
                <div className="ap1-group-title">المفضلة</div>
                <div className="ap1-group">
                    {[{ n: 'iMSA3Dq 🤍', c: '#0ea5e9' }, { n: 'أمي ❤️', c: '#ec4899' }, { n: 'inormal', c: '#f59e0b' }].map(f => (
                        <button key={f.n} className="ft-row" onClick={() => setCall({ n: f.n, k: 'فيديو', w: 'الآن', d: '', missed: false, p: 'riyadh-night', c: f.c })}>
                            <P1Avatar name={f.n.slice(0, 1)} from={f.c} to="#111827" size={44} />
                            <div className="ft-main"><b>{f.n}</b><small>FaceTime</small></div>
                            <span className="ft-ic ft-green"><Ico n="video" s={20} /></span>
                        </button>
                    ))}
                </div>
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};
