import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Voice Memos (تسجيل · مشغل · بحث · إعادة تسمية)
   ===================================================================== */
type Memo = { id: string; title: string; dur: number; date: number; folder: string; fav: boolean; bars: number[]; location?: string; transcribed?: string };

const BARS = (seed: number) => Array.from({ length: 42 }, (_, i) => 22 + Math.round(Math.abs(Math.sin(i * 0.7 + seed) * 58) + Math.abs(Math.cos(i * 1.9 + seed * 2) * 16)));

const seed = (): Memo[] => {
    const n = Date.now();
    return [
        { id: 'm1', title: 'فكرة تطبيق جديدة', dur: 47, date: n - 1000 * 60 * 24, folder: 'أفكار', fav: true, bars: BARS(1), location: 'الرياض', transcribed: 'فكرة تطبيق يساعد على تنظيم المهام اليومية مع تذكيرات ذكية وواجهة بسيطة جداً…' },
        { id: 'm2', title: 'اجتماع الفريق — ملخص', dur: 186, date: n - 3600e3 * 5, folder: 'عمل', fav: false, bars: BARS(2), location: 'الرياض' },
        { id: 'm3', title: 'قائمة المشتريات', dur: 22, date: n - 86400e3, folder: 'شخصي', fav: false, bars: BARS(3), transcribed: 'حليب، خبز، قهوة، فواكه، ماء…' },
        { id: 'm4', title: 'ملاحظة سريعة', dur: 11, date: n - 86400e3 * 2, folder: 'شخصي', fav: true, bars: BARS(4) },
        { id: 'm5', title: 'تسجيل المحاضرة', dur: 1520, date: n - 86400e3 * 4, folder: 'دراسة', fav: false, bars: BARS(5), transcribed: 'نتحدث اليوم عن أساسيات تحليل البيانات وخطوات جمع المعلومات…' },
    ];
};

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const dayTxt = (ts: number) => {
    const d = new Date(ts), n = new Date();
    const dd = Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400e3);
    const t = d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
    if (dd === 0) return `اليوم ${t}`;
    if (dd === 1) return `أمس ${t}`;
    return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
};

export const VoiceMemosApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [memos, setMemos] = useState<Memo[]>(seed);
    const [q, setQ] = useState('');
    const [folder, setFolder] = useState('الكل');
    const [cur, setCur] = useState<Memo | null>(null);
    const [playing, setPlaying] = useState(false);
    const [pos, setPos] = useState(0);
    const [rate, setRate] = useState(1);
    const [recState, setRecState] = useState<'idle' | 'rec' | 'paused' | 'review'>('idle');
    const [recSec, setRecSec] = useState(0);
    const [recBars, setRecBars] = useState<number[]>(() => Array.from({ length: 42 }, () => 14));
    const [recPos, setRecPos] = useState(0);
    const [renaming, setRenaming] = useState<Memo | null>(null);
    const [rname, setRname] = useState('');
    const [trim, setTrim] = useState(false);
    const [trimA, setTrimA] = useState(0);
    const [trimB, setTrimB] = useState(100);
    const [folderPick, setFolderPick] = useState(false);
    const [moveTarget, setMoveTarget] = useState<Memo | null>(null);
    const tickRef = useRef<number | null>(null);

    /* playback timer */
    useEffect(() => {
        if (!playing || !cur) return;
        const iv = setInterval(() => {
            setPos(p => {
                const nx = p + 0.25 * rate;
                if (nx >= cur.dur) { setPlaying(false); return 0; }
                return nx;
            });
        }, 250);
        return () => clearInterval(iv);
    }, [playing, cur, rate]);

    /* recording timer */
    useEffect(() => {
        if (recState !== 'rec' && recState !== 'paused') return;
        const iv = setInterval(() => {
            if (recState === 'rec') {
                setRecSec(s => s + 1);
                setRecBars(bs => [...bs.slice(1), 18 + Math.round(Math.random() * 76)]);
            }
        }, recState === 'rec' ? 1000 : 999999);
        return () => clearInterval(iv);
    }, [recState]);

    /* review playback */
    useEffect(() => {
        if (recState !== 'review') return;
        const iv = setInterval(() => setRecPos(p => p >= recSec ? 0 : p + 0.25), 250);
        return () => clearInterval(iv);
    }, [recState, recSec]);

    const folders = useMemo(() => ['الكل', ...Array.from(new Set(memos.map(m => m.folder)))], [memos]);
    const list = useMemo(() => {
        let l = [...memos].sort((a, b) => b.date - a.date);
        if (folder !== 'الكل') l = l.filter(m => m.folder === folder);
        if (q.trim()) l = l.filter(m => m.title.includes(q.trim()) || (m.transcribed || '').includes(q.trim()));
        return l;
    }, [memos, q, folder]);
    const totalDur = memos.reduce((s, m) => s + m.dur, 0);

    const openMemo = (m: Memo) => { setCur(m); setPos(0); setPlaying(false); setRate(1); setTrim(false); };
    const closeMemo = () => { setCur(null); setPlaying(false); setPos(0); };

    const startRec = () => { setRecSec(0); setRecPos(0); setRecBars(Array.from({ length: 42 }, () => 14)); setRecState('rec'); };
    const stopRec = () => { if (recSec < 1) setRecSec(1); setRecState('review'); setRecPos(0); };
    const saveRec = () => {
        const m: Memo = {
            id: 'm' + Date.now(), title: `تسجيل جديد ${memos.filter(x => x.title.startsWith('تسجيل جديد')).length + 1}`, dur: Math.max(1, recSec),
            date: Date.now(), folder: folder === 'الكل' ? 'تسجيلاتي' : folder, fav: false, bars: BARS(Date.now() % 100), location: 'الرياض',
        };
        setMemos(ms => [m, ...ms]); setRecState('idle'); setRecSec(0); toast.show('تم حفظ التسجيل ✓');
    };
    const discardRec = () => { setRecState('idle'); setRecSec(0); setRecPos(0); toast.show('تم تجاهل التسجيل'); };

    const toggleFav = (id: string) => { setMemos(ms => ms.map(m => m.id === id ? { ...m, fav: !m.fav } : m)); setCur(c => c && c.id === id ? { ...c, fav: !c.fav } : c); };
    const rename = () => {
        if (!renaming || !rname.trim()) { setRenaming(null); return; }
        setMemos(ms => ms.map(m => m.id === renaming.id ? { ...m, title: rname.trim() } : m));
        setCur(c => c && c.id === renaming.id ? { ...c, title: rname.trim() } : c);
        setRenaming(null); toast.show('تمت إعادة التسمية ✓');
    };
    const del = (id: string) => { setMemos(ms => ms.filter(m => m.id !== id)); if (cur && cur.id === id) closeMemo(); toast.show('تم حذف التسجيل'); };
    const moveTo = (f: string) => { if (!moveTarget) return; setMemos(ms => ms.map(m => m.id === moveTarget.id ? { ...m, folder: f } : m)); setCur(c => c && c.id === moveTarget.id ? { ...c, folder: f } : c); setMoveTarget(null); setFolderPick(false); toast.show(`تم النقل إلى مجلد «${f}» ✓`); };
    const applyTrim = () => {
        if (!cur) return;
        const dur = Math.max(1, Math.round(cur.dur * (trimB - trimA) / 100));
        setMemos(ms => ms.map(m => m.id === cur.id ? { ...m, dur, bars: m.bars.slice(Math.floor(m.bars.length * trimA / 100), Math.max(1, Math.floor(m.bars.length * trimB / 100))) } : m));
        setCur(c => c ? { ...c, dur, bars: c.bars.slice(Math.floor(c.bars.length * trimA / 100), Math.max(1, Math.floor(c.bars.length * trimB / 100))) } : c);
        setTrim(false); setPos(0); toast.show(`تم قص التسجيل إلى ${fmt(dur)} ✓`);
    };

    const WaveBars: React.FC<{ bars: number[]; playPct?: number; small?: boolean; active?: boolean }> = ({ bars, playPct = 0, small, active }) => (
        <div className={`p5v-wave${small ? ' sm' : ''}${active ? ' active' : ''}`} aria-hidden="true">
            {bars.map((b, i) => <i key={i} style={{ height: `${Math.max(10, b)}%` }} className={(i / bars.length) * 100 < playPct ? 'on' : ''} />)}
        </div>
    );

    /* ============================================================ RECORDER */
    if (recState !== 'idle') {
        return (
            <div className="aspv-page ap1 p5v rec">
                <header className="p5v-top">
                    <button type="button" className="p5v-tbtn" onClick={() => { if (recState === 'review') discardRec(); else if (recState === 'rec' || recState === 'paused') { setRecState('review'); setRecPos(0); if (recSec < 1) setRecSec(1); } }}>إلغاء</button>
                    <b>{recState === 'review' ? 'مراجعة التسجيل' : 'تسجيل جديد'}</b>
                    {recState === 'review' ? <button type="button" className="p5v-done" onClick={saveRec}>حفظ</button> : <span className="p5v-sp" />}
                </header>
                <div className="p5v-recstage">
                    <div className="p5v-rectime" dir="ltr">{fmt(recState === 'review' ? recPos : recSec)}</div>
                    <small>{recState === 'rec' ? '● جارٍ التسجيل…' : recState === 'paused' ? 'متوقف مؤقتاً' : `المدة الكلية ${fmt(recSec)}`}</small>
                    <div className="p5v-bigwave">
                        <WaveBars bars={recState === 'review' ? BARS(7) : recBars} playPct={recState === 'review' ? (recPos / Math.max(recSec, 1)) * 100 : 100} active={recState === 'rec'} />
                    </div>
                    <div className="p5v-meta">
                        <span><Ico n="mic" s={14} /> ميكروفون iPhone</span>
                        <span><Ico n="pin" s={14} /> الرياض</span>
                        <span><Ico n="chart" s={14} /> {recState === 'rec' ? 'يفرغ الصوت' : 'صوت واضح'}</span>
                    </div>
                </div>
                {recState === 'review' ? (
                    <div className="p5v-recacts">
                        <button type="button" onClick={() => setRecPos(0)}><span><Ico n="refresh" s={20} /></span>إعادة</button>
                        <button type="button" onClick={() => setRecPos(p => p > 0 ? 0 : p)}><span><Ico n={recPos > 0 ? 'play' : 'pause'} s={22} filled /></span>مراجعة</button>
                        <button type="button" className="main" onClick={saveRec}><span><Ico n="check" s={22} /></span>حفظ</button>
                    </div>
                ) : (
                    <div className="p5v-recacts">
                        <button type="button" onClick={() => { setRecState('paused'); }} disabled={recState === 'paused'}><span><Ico n="pause" s={22} filled /></span>إيقاف مؤقت</button>
                        <button type="button" className="recdot" onClick={stopRec}><span><Ico n="stop" s={26} filled /></span>إنهاء</button>
                        <button type="button" onClick={() => { setRecState('rec'); }} disabled={recState === 'rec'}><span><Ico n="mic" s={22} /></span>متابعة</button>
                    </div>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ PLAYER */
    if (cur) {
        const pct = (pos / cur.dur) * 100;
        return (
            <div className="aspv-page ap1 p5v player">
                <header className="p5v-top">
                    <button type="button" className="p5v-tbtn" onClick={closeMemo}><Ico n="chev-r" s={21} /></button>
                    <b className="p5v-ptitle" onClick={() => { setRenaming(cur); setRname(cur.title); }}>{cur.title}</b>
                    <button type="button" className="p5v-tbtn" onClick={() => { setRenaming(cur); setRname(cur.title); }}>تعديل</button>
                </header>
                <div className="p5v-playerbody">
                    <div className="p5v-pmeta"><span>{dayTxt(cur.date)}</span><i /><span>{cur.folder}</span>{cur.location && <><i /><span>{cur.location}</span></>}</div>
                    <div className="p5v-wavewrap" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; setPos(Math.max(0, Math.min(cur.dur, (1 - x) * cur.dur))); }}>
                        <WaveBars bars={cur.bars} playPct={pct} active={playing} />
                    </div>
                    <div className="p5v-times" dir="ltr"><span>{fmt(pos)}</span><span>-{fmt(Math.max(0, cur.dur - pos))}</span></div>
                    <div className="p5v-controls">
                        <button type="button" className="p5v-rr" onClick={() => setPos(p => Math.max(0, p - 15))}><Ico n="repeat" s={20} /><small>15</small></button>
                        <button type="button" className="p5v-playbtn" onClick={() => setPlaying(p => !p)} aria-label={playing ? 'إيقاف' : 'تشغيل'}>{playing ? <Ico n="pause" s={30} filled /> : <Ico n="play" s={30} filled />}</button>
                        <button type="button" className="p5v-rr" onClick={() => setPos(p => Math.min(cur.dur, p + 15))}><Ico n="refresh" s={20} /><small>15</small></button>
                    </div>
                    <button type="button" className="p5v-rate" onClick={() => { const r = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1; setRate(r); toast.show(`سرعة التشغيل ${r}×`); }}>{rate}×</button>
                    {cur.transcribed && (
                        <div className="p5v-transcript">
                            <div><Ico n="textformat" s={14} /> النص المفرّغ</div>
                            <p>{cur.transcribed}</p>
                        </div>
                    )}
                    {trim && (
                        <div className="p5v-trim">
                            <div className="p5v-trimhead"><b>قص التسجيل</b><small>{fmt(Math.round(cur.dur * trimA / 100))} → {fmt(Math.round(cur.dur * trimB / 100))}</small></div>
                            <div className="p5v-trimbars">
                                {cur.bars.map((b, i) => <i key={i} className={i / cur.bars.length * 100 >= trimA && i / cur.bars.length * 100 <= trimB ? 'on' : ''} style={{ height: `${Math.max(10, b)}%` }} />)}
                            </div>
                            <label>البداية <input type="range" min={0} max={90} value={trimA} onChange={e => setTrimA(Math.min(+e.target.value, trimB - 5))} /></label>
                            <label>النهاية <input type="range" min={10} max={100} value={trimB} onChange={e => setTrimB(Math.max(+e.target.value, trimA + 5))} /></label>
                            <div className="p5v-trimacts"><button type="button" onClick={() => setTrim(false)}>إلغاء</button><button type="button" className="ok" onClick={applyTrim}>حفظ القص</button></div>
                        </div>
                    )}
                </div>
                <div className="p5v-pactions">
                    <button type="button" className={cur.fav ? 'on' : ''} onClick={() => toggleFav(cur.id)}><span><Ico n="star" s={20} filled={cur.fav} /></span>مفضلة</button>
                    <button type="button" onClick={() => setTrim(t => !t)}><span><Ico n="crop" s={20} /></span>قص</button>
                    <button type="button" onClick={() => { setMoveTarget(cur); setFolderPick(true); }}><span><Ico n="folder" s={20} /></span>نقل</button>
                    <button type="button" onClick={() => toast.show('تمت مشاركة التسجيل ✓')}><span><Ico n="share" s={20} /></span>مشاركة</button>
                    <button type="button" className="del" onClick={() => del(cur.id)}><span><Ico n="trash" s={20} /></span>حذف</button>
                </div>
                {renaming && (
                    <P1Sheet title="إعادة التسمية" onClose={() => setRenaming(null)} className="ap1 p5v-sheet">
                        <div className="p5v-sheetbody">
                            <input className="p5v-input" autoFocus value={rname} onChange={e => setRname(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') rename(); }} dir="rtl" />
                            <button type="button" className="p5v-primary" disabled={!rname.trim()} onClick={rename}>حفظ</button>
                        </div>
                    </P1Sheet>
                )}
                {folderPick && (
                    <P1Sheet title="نقل إلى مجلد" onClose={() => { setFolderPick(false); setMoveTarget(null); }} className="ap1 p5v-sheet">
                        <div className="p5v-sheetbody">
                            {Array.from(new Set(['تسجيلاتي', 'أفكار', 'عمل', 'شخصي', 'دراسة', ...memos.map(m => m.folder)])).map(f => (
                                <button type="button" key={f} className={`p5v-frow${moveTarget?.folder === f ? ' on' : ''}`} onClick={() => moveTo(f)}>
                                    <span><Ico n="folder" s={19} filled /></span><b>{f}</b><small>{memos.filter(m => m.folder === f).length} تسجيل</small>{moveTarget?.folder === f && <Ico n="check" s={16} />}
                                </button>
                            ))}
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ LIST */
    return (
        <div className="aspv-page ap1 p5v">
            <header className="p5v-head">
                <div><h2>تسجيلات صوتية</h2><small>{memos.length} تسجيل · {Math.ceil(totalDur / 60)} دقيقة</small></div>
                <button type="button" className="p5v-hbtn" onClick={() => toast.show(`${memos.filter(m => m.fav).length} تسجيلات مفضلة · ${folders.length - 1} مجلدات`)} aria-label="معلومة"><Ico n="info" s={19} /></button>
            </header>
            <div className="p5v-scroll">
                <div className="p5v-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في التسجيلات" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>
                <div className="p5v-folders">
                    {folders.map(f => <button type="button" key={f} className={folder === f ? 'on' : ''} onClick={() => setFolder(f)}>{f}<em>{f === 'الكل' ? memos.length : memos.filter(m => m.folder === f).length}</em></button>)}
                </div>
                {list.length === 0 ? (
                    <div className="p5v-empty"><span><Ico n="mic" s={30} /></span><b>{q ? 'لا نتائج مطابقة' : 'لا تسجيلات في هذا المجلد'}</b><small>اضغط زر التسجيل الأحمر لتسجيل ملاحظة صوتية</small></div>
                ) : (
                    <div className="p5v-list">
                        {list.map((m, i) => (
                            <div key={m.id} role="button" tabIndex={0} className="p5v-row" style={{ animationDelay: `${Math.min(i, 7) * 35}ms` }} onClick={() => openMemo(m)}>
                                <div className="p5v-rowmain">
                                    <b>{m.title}</b>
                                    <small>{dayTxt(m.date)} · {fmt(m.dur)}</small>
                                    <div className="p5v-miniwave"><WaveBars bars={m.bars.slice(0, 30)} small /></div>
                                </div>
                                <button type="button" className={`p5v-fav${m.fav ? ' on' : ''}`} onClick={e => { e.stopPropagation(); toggleFav(m.id); }} aria-label="مفضلة"><Ico n="star" s={18} filled={m.fav} /></button>
                                <button type="button" className="p5v-more" onClick={e => { e.stopPropagation(); setRenaming(m); setRname(m.title); }} aria-label="خيارات"><Ico n="edit" s={17} /></button>
                            </div>
                        ))}
                    </div>
                )}
                <div className="p5v-foot"><Ico n="lock" s={12} /> التسجيلات محفوظة على جهازك</div>
            </div>
            <footer className="p5v-bar">
                <div className="p5v-barring"><button type="button" className="p5v-recbtn" onClick={startRec} aria-label="بدء التسجيل"><span><Ico n="mic" s={26} /></span></button></div>
            </footer>

            {renaming && (
                <P1Sheet title="إعادة التسمية" onClose={() => setRenaming(null)} className="ap1 p5v-sheet">
                    <div className="p5v-sheetbody">
                        <input className="p5v-input" autoFocus value={rname} onChange={e => setRname(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') rename(); }} dir="rtl" />
                        <button type="button" className="p5v-primary" disabled={!rname.trim()} onClick={rename}>حفظ</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
