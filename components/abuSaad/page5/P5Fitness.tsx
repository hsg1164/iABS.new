import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Fitness (حلقات النشاط · تمارين · أهداف)
   ===================================================================== */
type Workout = { id: string; type: string; ic: string; color: string; title: string; dur: number; cal: number; dist?: number; time: string; img: string; route?: string };
type Day = { d: string; move: number; ex: number; stand: number; today?: boolean };

const C = 2 * Math.PI;
const Ring: React.FC<{ size: number; move: number; ex: number; stand: number; thick?: number }> = ({ size, move, ex, stand, thick = 11 }) => {
    const r1 = 43, r2 = 32, r3 = 21;
    const ring = (r: number, pct: number, color: string, k: number) => {
        const c = 2 * Math.PI * r;
        return <circle key={k} cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth={thick} strokeLinecap="round" strokeDasharray={`${Math.min(1, pct) * c} ${c}`} transform="rotate(-90 50 50)" />;
    };
    return (
        <svg viewBox="0 0 100 100" width={size} height={size} className="p5ft-ring">
            <circle cx="50" cy="50" r={r1} fill="none" stroke="rgba(250,17,79,.2)" strokeWidth={thick} />
            <circle cx="50" cy="50" r={r2} fill="none" stroke="rgba(146,232,42,.2)" strokeWidth={thick} />
            <circle cx="50" cy="50" r={r3} fill="none" stroke="rgba(30,234,239,.2)" strokeWidth={thick} />
            {ring(r1, move, '#fa114f', 1)}{ring(r2, ex, '#92e82a', 2)}{ring(r3, stand, '#1eeaef', 3)}
        </svg>
    );
};

const INIT_WORKOUTS: Workout[] = [
    { id: 'w1', type: 'run', ic: 'walk', color: '#fa114f', title: 'جري في الهواء الطلق', dur: 32, cal: 342, dist: 5.2, time: 'اليوم · 6:40 ص', img: px('run', 0) },
    { id: 'w2', type: 'strength', ic: 'chart', color: '#a855f7', title: 'تدريب قوة تقليدي', dur: 45, cal: 286, time: 'أمس · 5:20 م', img: px('gym', 0) },
    { id: 'w3', type: 'yoga', ic: 'heart', color: '#22c55e', title: 'يوغا وتمدد', dur: 20, cal: 84, time: 'أمس · 7:05 ص', img: px('yoga', 0) },
    { id: 'w4', type: 'walk', ic: 'walk', color: '#0ea5e9', title: 'مشي سريع', dur: 38, cal: 196, dist: 3.4, time: 'الاثنين · 8:10 م', img: px('hike', 0) },
];

const TYPES = [
    { k: 'run', l: 'جري', ic: 'walk', color: '#fa114f', img: 'run', perMin: 11 },
    { k: 'walk', l: 'مشي', ic: 'walk', color: '#0ea5e9', img: 'hike', perMin: 5.5 },
    { k: 'strength', l: 'قوة', ic: 'chart', color: '#a855f7', img: 'gym', perMin: 6.5 },
    { k: 'yoga', l: 'يوغا', ic: 'heart', color: '#22c55e', img: 'yoga', perMin: 4.2 },
    { k: 'cycle', l: 'دراجة', ic: 'wind', color: '#f59e0b', img: 'bicycle', perMin: 8.5 },
];

const DAYS: Day[] = [
    { d: 'س', move: 0.82, ex: 0.7, stand: 0.75 }, { d: 'ح', move: 1.05, ex: 1, stand: 1 }, { d: 'ن', move: 0.64, ex: 0.5, stand: 0.8 },
    { d: 'ث', move: 1.18, ex: 1.1, stand: 1 }, { d: 'ر', move: 0.9, ex: 0.8, stand: 0.9 }, { d: 'خ', move: 1.0, ex: 0.9, stand: 1 }, { d: 'ج', move: 0.72, ex: 0.6, stand: 0.7 },
];

export const FitnessApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [goals, setGoals] = useState({ move: 520, ex: 30, stand: 12 });
    const [move, setMove] = useState(486);
    const [ex, setEx] = useState(34);
    const [stand, setStand] = useState(11);
    const [workouts, setWorkouts] = useState<Workout[]>(INIT_WORKOUTS);
    const [addOpen, setAddOpen] = useState(false);
    const [goalOpen, setGoalOpen] = useState(false);
    const [gMove, setGMove] = useState(520); const [gEx, setGEx] = useState(30); const [gStand, setGStand] = useState(12);
    const [wType, setWType] = useState('run');
    const [wDur, setWDur] = useState(30);
    const [detail, setDetail] = useState<Workout | null>(null);
    const [tab, setTab] = useState<'summary' | 'workouts' | 'trends'>('summary');

    const t = TYPES.find(x => x.k === wType) || TYPES[0];
    const estCal = Math.round(wDur * t.perMin);
    const pMove = move / goals.move, pEx = ex / goals.ex, pStand = stand / goals.stand;

    const addWorkout = () => {
        const nw: Workout = {
            id: 'w' + Date.now(), type: t.k, ic: t.ic, color: t.color, title: `${t.l} · تمرين جديد`, dur: wDur, cal: estCal,
            dist: t.k === 'run' || t.k === 'walk' || t.k === 'cycle' ? +(wDur / 60 * (t.k === 'cycle' ? 22 : t.k === 'run' ? 9.5 : 5.4)).toFixed(1) : undefined,
            time: 'الآن', img: px(t.img, 0),
        };
        setWorkouts(ws => [nw, ...ws]); setMove(m => m + estCal); setEx(e => e + wDur); setStand(s => Math.min(goals.stand, s + Math.max(1, Math.round(wDur / 12))));
        setAddOpen(false); setTab('summary'); toast.show(`تمت إضافة التمرين · +${estCal} سعرة ✓`);
    };
    const saveGoals = () => { setGoals({ move: gMove, ex: gEx, stand: gStand }); setGoalOpen(false); toast.show('تم تحديث أهدافك اليومية ✓'); };

    const week = useMemo(() => DAYS.map((d, i) => i === 6 ? { ...d, move: pMove, ex: pEx, stand: pStand, today: true } : d), [pMove, pEx, pStand]);
    const totals = workouts.reduce((s, w) => ({ dur: s.dur + w.dur, cal: s.cal + w.cal, dist: s.dist + (w.dist || 0) }), { dur: 0, cal: 0, dist: 0 });

    /* ---------------- DETAIL ---------------- */
    if (detail) {
        const w = detail;
        return (
            <div className="aspv-page ap1 p5ft">
                <header className="p5ft-top">
                    <button type="button" className="p5ft-icbtn" onClick={() => setDetail(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <b>تفاصيل التمرين</b>
                    <button type="button" className="p5ft-icbtn" onClick={() => toast.show('تمت مشاركة التمرين ✓')} aria-label="مشاركة"><Ico n="share" s={18} /></button>
                </header>
                <div className="p5ft-scroll">
                    <div className="p5ft-dhero" style={{ backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.15), rgba(0,0,0,.72)), url(${w.img})` }}>
                        <span style={{ background: w.color }}><Ico n={w.ic} s={20} /></span>
                        <div><b>{w.title}</b><small>{w.time}</small></div>
                    </div>
                    <div className="p5ft-dstats">
                        <div><b>{w.dur}</b><small>دقيقة</small></div>
                        <div><b>{w.cal}</b><small>سعرة نشطة</small></div>
                        <div><b>{w.dist ? w.dist : '—'}</b><small>{w.dist ? 'كم' : 'المسافة'}</small></div>
                    </div>
                    <div className="p5ft-dcard">
                        <div className="p5ft-drow"><span><Ico n="heart" s={17} /></span><div><b>متوسط النبض</b><small>{w.type === 'yoga' ? '98' : w.type === 'strength' ? '124' : '148'} نبضة/دقيقة</small></div><em>{w.type === 'yoga' ? 'هادئ' : 'نشط'}</em></div>
                        <div className="p5ft-drow"><span><Ico n="fire" s={17} /></span><div><b>السعرات المحروقة</b><small>{w.cal} سعرة نشطة · {Math.round(w.cal * 1.18)} إجمالية</small></div></div>
                        <div className="p5ft-drow"><span><Ico n="clock" s={17} /></span><div><b>المدة</b><small>{w.dur} دقيقة · {Math.round(w.dur * 0.82)} دقيقة نشطة</small></div></div>
                        <div className="p5ft-drow"><span><Ico n="chart" s={17} /></span><div><b>الشدة</b><small>{w.type === 'yoga' ? 'خفيفة' : w.type === 'walk' ? 'متوسطة' : 'عالية'}</small></div></div>
                    </div>
                    <button type="button" className="p5ft-danger" onClick={() => { setWorkouts(ws => ws.filter(x => x.id !== w.id)); setDetail(null); toast.show('تم حذف التمرين'); }}><Ico n="trash" s={15} /> حذف التمرين</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 p5ft">
            <header className="p5ft-head">
                <div><h2>{tab === 'summary' ? 'الملخص' : tab === 'workouts' ? 'التمارين' : 'الاتجاهات'}</h2><small>{new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</small></div>
                <button type="button" className="p5ft-icbtn" onClick={() => { setGMove(goals.move); setGEx(goals.ex); setGStand(goals.stand); setGoalOpen(true); }} aria-label="تعديل الأهداف"><Ico n="sliders" s={19} /></button>
                <button type="button" className="p5ft-addbtn" onClick={() => setAddOpen(true)} aria-label="إضافة تمرين"><Ico n="plus" s={20} /></button>
            </header>

            <div className="p5ft-scroll">
                {tab === 'summary' && (
                    <>
                        <div className="p5ft-hero">
                            <Ring size={150} move={pMove} ex={pEx} stand={pStand} />
                            <div className="p5ft-legend">
                                <div><small>الحركة</small><b style={{ color: '#fa114f' }}>{move}<em>/{goals.move}</em></b><span>سعرة</span></div>
                                <div><small>التمرين</small><b style={{ color: '#92e82a' }}>{ex}<em>/{goals.ex}</em></b><span>دقيقة</span></div>
                                <div><small>الوقوف</small><b style={{ color: '#1eeaef' }}>{stand}<em>/{goals.stand}</em></b><span>ساعة</span></div>
                            </div>
                        </div>

                        <div className="p5ft-week">
                            {week.map((d, i) => (
                                <div key={i} className={`p5ft-day${d.today ? ' today' : ''}`}>
                                    <span>{d.d}</span>
                                    <Ring size={34} move={d.move} ex={d.ex} stand={d.stand} thick={13} />
                                </div>
                            ))}
                        </div>

                        <div className="p5ft-sec"><b>اليوم</b><small>آخر تحديث الآن</small></div>
                        <div className="p5ft-cards">
                            <button type="button" className="p5ft-card" onClick={() => { setGMove(goals.move); setGoalOpen(true); }}>
                                <span className="ic" style={{ background: 'rgba(250,17,79,.12)', color: '#fa114f' }}><Ico n="fire" s={19} /></span>
                                <div><small>الحركة</small><b>{move} <em>/ {goals.move} سعرة</em></b><div className="p5ft-bar"><i style={{ width: `${Math.min(100, pMove * 100)}%`, background: '#fa114f' }} /></div></div>
                                <em>{Math.round(pMove * 100)}%</em>
                            </button>
                            <button type="button" className="p5ft-card" onClick={() => { setGEx(goals.ex); setGoalOpen(true); }}>
                                <span className="ic" style={{ background: 'rgba(146,232,42,.14)', color: '#5bb800' }}><Ico n="clock" s={19} /></span>
                                <div><small>التمرين</small><b>{ex} <em>/ {goals.ex} دقيقة</em></b><div className="p5ft-bar"><i style={{ width: `${Math.min(100, pEx * 100)}%`, background: '#92e82a' }} /></div></div>
                                <em>{Math.round(pEx * 100)}%</em>
                            </button>
                            <button type="button" className="p5ft-card" onClick={() => { setGStand(goals.stand); setGoalOpen(true); }}>
                                <span className="ic" style={{ background: 'rgba(30,234,239,.14)', color: '#0891b2' }}><Ico n="sun" s={19} /></span>
                                <div><small>الوقوف</small><b>{stand} <em>/ {goals.stand} ساعة</em></b><div className="p5ft-bar"><i style={{ width: `${Math.min(100, pStand * 100)}%`, background: '#1eeaef' }} /></div></div>
                                <em>{Math.round(pStand * 100)}%</em>
                            </button>
                        </div>

                        <div className="p5ft-sec"><b>تمارين اليوم</b><button type="button" onClick={() => setTab('workouts')}>عرض الكل</button></div>
                        {workouts.slice(0, 2).map(w => (
                            <button type="button" key={w.id} className="p5ft-wrow" onClick={() => setDetail(w)}>
                                <span className="thumb" style={{ backgroundImage: `url(${w.img})` }}><i style={{ background: w.color }}><Ico n={w.ic} s={16} /></i></span>
                                <div><b>{w.title}</b><small>{w.time} · {w.dur} دقيقة · {w.cal} سعرة</small></div>
                                <Ico n="chev-l" s={16} />
                            </button>
                        ))}
                    </>
                )}

                {tab === 'workouts' && (
                    <>
                        <div className="p5ft-totals">
                            <div><b>{totals.dur}</b><small>دقيقة</small></div>
                            <div><b>{totals.cal}</b><small>سعرة</small></div>
                            <div><b>{totals.dist.toFixed(1)}</b><small>كم</small></div>
                            <div><b>{workouts.length}</b><small>تمرين</small></div>
                        </div>
                        <div className="p5ft-sec"><b>سجل التمارين</b><small>{workouts.length} تمرين</small></div>
                        {workouts.map(w => (
                            <button type="button" key={w.id} className="p5ft-wrow" onClick={() => setDetail(w)}>
                                <span className="thumb" style={{ backgroundImage: `url(${w.img})` }}><i style={{ background: w.color }}><Ico n={w.ic} s={16} /></i></span>
                                <div><b>{w.title}</b><small>{w.time} · {w.dur} دقيقة · {w.cal} سعرة{w.dist ? ` · ${w.dist} كم` : ''}</small></div>
                                <Ico n="chev-l" s={16} />
                            </button>
                        ))}
                        <button type="button" className="p5ft-primary" onClick={() => setAddOpen(true)}><Ico n="plus" s={17} /> إضافة تمرين</button>
                    </>
                )}

                {tab === 'trends' && (
                    <>
                        <div className="p5ft-trendcard">
                            <div className="p5ft-trendhead"><b>الحركة · آخر 7 أيام</b><em>+12% عن الأسبوع الماضي</em></div>
                            <div className="p5ft-bars">
                                {week.map((d, i) => <div key={i}><span style={{ height: `${Math.min(100, d.move * 80)}%`, background: d.today ? '#fa114f' : 'rgba(250,17,79,.35)' }} /><small>{d.d}</small></div>)}
                            </div>
                            <div className="p5ft-trendfoot"><span>المتوسط اليومي <b>{Math.round(week.reduce((s, d) => s + d.move, 0) / 7 * goals.move)}</b> سعرة</span><span>الأفضل <b>{Math.round(Math.max(...week.map(d => d.move)) * goals.move)}</b></span></div>
                        </div>
                        <div className="p5ft-sec"><b>الإنجازات</b><small>هذا الشهر</small></div>
                        <div className="p5ft-badges">
                            {[['🔥', 'سلسلة 7 أيام', 'أكملت حلقاتك 7 أيام متتالية', '#fa114f'], ['🏃', 'أسرع 5 كم', '26:48 · أفضل من 82% من المستخدمين', '#f59e0b'], ['💪', '100 تمرين', 'وصلت إلى 100 تمرين مسجل', '#a855f7'], ['🌅', 'نشاط الصباح', '10 تمارين قبل الساعة 8 ص', '#0ea5e9']].map(([e, t2, s, c]) => (
                                <button type="button" key={t2} onClick={() => toast.show(`${t2} · ${s}`)}><span style={{ background: c + '1a' }}>{e}</span><b>{t2}</b><small>{s}</small></button>
                            ))}
                        </div>
                        <div className="p5ft-sec"><b>أهدافك</b></div>
                        <div className="p5ft-goalrow"><span>الحركة</span><b>{goals.move} سعرة</b><span>التمرين</span><b>{goals.ex} دقيقة</b><span>الوقوف</span><b>{goals.stand} ساعة</b></div>
                        <button type="button" className="p5ft-ghost" onClick={() => { setGMove(goals.move); setGEx(goals.ex); setGStand(goals.stand); setGoalOpen(true); }}><Ico n="sliders" s={16} /> تعديل الأهداف</button>
                    </>
                )}
                <div className="p5ft-foot"><Ico n="heart" s={12} /> Fitness · حلقاتك تُحدَّث تلقائياً</div>
            </div>

            <nav className="p5ft-nav">
                <button type="button" className={tab === 'summary' ? 'on' : ''} onClick={() => setTab('summary')}><Ico n="home" s={21} filled={tab === 'summary'} /><span>الملخص</span></button>
                <button type="button" className={tab === 'workouts' ? 'on' : ''} onClick={() => setTab('workouts')}><Ico n="chart" s={21} filled={tab === 'workouts'} /><span>التمارين</span></button>
                <button type="button" className={tab === 'trends' ? 'on' : ''} onClick={() => setTab('trends')}><Ico n="fire" s={21} filled={tab === 'trends'} /><span>الاتجاهات</span></button>
            </nav>

            {addOpen && (
                <P1Sheet title="إضافة تمرين" onClose={() => setAddOpen(false)} className="ap1 p5ft-sheet">
                    <div className="p5ft-sheetbody">
                        <div className="p5ft-types">
                            {TYPES.map(x => (
                                <button type="button" key={x.k} className={wType === x.k ? 'on' : ''} style={{ borderColor: wType === x.k ? x.color : undefined, background: wType === x.k ? x.color + '14' : undefined }} onClick={() => setWType(x.k)}>
                                    <span style={{ background: x.color + '1e', color: x.color }}><Ico n={x.ic} s={19} /></span>{x.l}
                                </button>
                            ))}
                        </div>
                        <div className="p5ft-durpick">
                            <div><b>المدة</b><em>{wDur} دقيقة</em></div>
                            <input type="range" min={5} max={120} step={5} value={wDur} onChange={e => setWDur(+e.target.value)} />
                            <div className="p5ft-quick">{([15, 30, 45, 60] as const).map(v => <button type="button" key={v} className={wDur === v ? 'on' : ''} onClick={() => setWDur(v)}>{v} د</button>)}</div>
                        </div>
                        <div className="p5ft-est"><Ico n="fire" s={16} /> السعرات المقدّرة <b>{estCal}</b> سعرة</div>
                        <button type="button" className="p5ft-primary" onClick={addWorkout}><Ico n="check" s={17} /> حفظ التمرين</button>
                    </div>
                </P1Sheet>
            )}

            {goalOpen && (
                <P1Sheet title="أهدافك اليومية" onClose={() => setGoalOpen(false)} className="ap1 p5ft-sheet">
                    <div className="p5ft-sheetbody">
                        <label className="p5ft-glabel"><span style={{ color: '#fa114f' }}>الحركة (سعرة)</span><b>{gMove}</b><input type="range" min={200} max={1000} step={20} value={gMove} onChange={e => setGMove(+e.target.value)} /></label>
                        <label className="p5ft-glabel"><span style={{ color: '#5bb800' }}>التمرين (دقيقة)</span><b>{gEx}</b><input type="range" min={10} max={90} step={5} value={gEx} onChange={e => setGEx(+e.target.value)} /></label>
                        <label className="p5ft-glabel"><span style={{ color: '#0891b2' }}>الوقوف (ساعة)</span><b>{gStand}</b><input type="range" min={6} max={16} value={gStand} onChange={e => setGStand(+e.target.value)} /></label>
                        <button type="button" className="p5ft-primary" onClick={saveGoals}>حفظ الأهداف</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
