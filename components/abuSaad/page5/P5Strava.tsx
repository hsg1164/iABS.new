import React, { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Strava (feed · record · profile)
   ===================================================================== */
type Sport = 'run' | 'ride' | 'walk';
type Activity = {
    id: string; user: string; init: string; from: string; to: string; sport: Sport; title: string; dist: number;
    time: number; elev: number; pace: string; when: string; kudos: number; comments: number; kudosed: boolean; route: number; photo?: string; mine?: boolean;
};

const SPORTS: Record<Sport, { l: string; ic: string; c: string; kmh: number; cal: number }> = {
    run: { l: 'جري', ic: 'walk', c: '#fc4c02', kmh: 9.6, cal: 62 },
    ride: { l: 'دراجة', ic: 'wind', c: '#0ea5e9', kmh: 24, cal: 38 },
    walk: { l: 'مشي', ic: 'walk', c: '#22c55e', kmh: 5.2, cal: 48 },
};

const ROUTES = [
    'M20 110 C 55 40, 95 95, 130 62 S 195 25, 228 58 S 270 100, 292 48',
    'M18 70 C 60 110, 88 34, 140 58 S 200 96, 240 46 S 290 66, 300 110',
    'M22 44 C 70 70, 96 120, 150 92 S 214 24, 252 64 S 282 110, 298 88',
    'M20 96 C 70 36, 112 84, 152 56 S 222 74, 252 34 S 290 58, 302 100',
];

const fmtTime = (s: number) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const fmtDist = (km: number) => km >= 10 ? km.toFixed(1) : km.toFixed(2);

const RouteArt: React.FC<{ i: number; color?: string; trail?: number; big?: boolean }> = ({ i, color = '#fc4c02', trail, big }) => {
    const d = ROUTES[i % ROUTES.length];
    return (
        <svg className={`p5s-route${big ? ' big' : ''}`} viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <pattern id={`g${i}`} width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(100,116,139,.13)" strokeWidth=".6" /></pattern>
            </defs>
            <rect width="320" height="140" fill="#eef1f5" />
            <rect width="320" height="140" fill={`url(#g${i})`} />
            <path d="M0 98 C 60 88, 110 106, 180 96 S 270 84, 320 100" fill="none" stroke="#d7dde6" strokeWidth="7" strokeLinecap="round" />
            <path d="M84 0 C 96 40, 80 74, 94 140" fill="none" stroke="#dde3ea" strokeWidth="5" />
            <path d="M232 0 C 220 50, 240 86, 224 140" fill="none" stroke="#dde3ea" strokeWidth="5" />
            <path d="M52 60 C 84 28, 118 100, 162 70 S 208 40, 242 62" fill="none" stroke="#cfe9d6" strokeWidth="20" strokeLinecap="round" opacity=".65" />
            <path d={d} fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
            <path d={d} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={trail !== undefined ? 420 : undefined} strokeDashoffset={trail !== undefined ? 420 * (1 - Math.min(1, trail)) : undefined} />
            <circle cx="20" cy={i === 1 ? 70 : i === 2 ? 44 : i === 3 ? 96 : 110} r="5.5" fill="#22c55e" stroke="#fff" strokeWidth="2" />
        </svg>
    );
};

const INITIAL: Activity[] = [
    { id: 'a1', user: 'أبو سعد', init: 'أ', from: '#fc4c02', to: '#c2410c', sport: 'run', title: 'جري صباحي · ممشى حي النرجس', dist: 5.2, time: 32 * 60 + 14, elev: 48, pace: '6:12', when: 'اليوم · 6:40 ص', kudos: 14, comments: 3, kudosed: false, route: 0, mine: true },
    { id: 'a2', user: 'نورة العتيبي', init: 'ن', from: '#f472b6', to: '#db2777', sport: 'ride', title: 'دراجة · طريق وادي نمار', dist: 28.6, time: 68 * 60 + 45, elev: 212, pace: '24.9 كم/س', when: 'أمس · 5:15 م', kudos: 32, comments: 6, kudosed: true, route: 1, photo: px('wind', 0) },
    { id: 'a3', user: 'خالد', init: 'خ', from: '#38bdf8', to: '#2563eb', sport: 'run', title: 'جري · متنزه الملك عبدالله', dist: 8.0, time: 46 * 60 + 2, elev: 74, pace: '5:45', when: 'أمس · 6:10 ص', kudos: 21, comments: 2, kudosed: false, route: 2 },
    { id: 'a4', user: 'سارة', init: 'س', from: '#a78bfa', to: '#7c3aed', sport: 'walk', title: 'مشي مسائي مع العائلة', dist: 3.4, time: 38 * 60 + 20, elev: 18, pace: '5.4 كم/س', when: 'منذ يومين', kudos: 9, comments: 1, kudosed: false, route: 3 },
];

export const StravaApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [tab, setTab] = useState<'feed' | 'rec' | 'me'>('feed');
    const [acts, setActs] = useState<Activity[]>(INITIAL);
    const [detail, setDetail] = useState<Activity | null>(null);
    const [sport, setSport] = useState<Sport>('run');
    const [recState, setRecState] = useState<'idle' | 'live' | 'paused' | 'done'>('idle');
    const [secs, setSecs] = useState(0);
    const [doneAct, setDoneAct] = useState<Activity | null>(null);
    const [goal, setGoal] = useState(40);

    useEffect(() => {
        if (recState !== 'live') return;
        const iv = setInterval(() => setSecs(s => s + 1), 1000);
        return () => clearInterval(iv);
    }, [recState]);

    const sp = SPORTS[sport];
    const liveDist = (secs / 3600) * sp.kmh;
    const livePace = sport === 'run' ? `${Math.floor((secs / Math.max(liveDist, 0.01)) / 60)}:${String(Math.floor((secs / Math.max(liveDist, 0.01)) % 60)).padStart(2, '0')}` : `${sp.kmh.toFixed(1)} كم/س`;
    const liveCal = Math.round(secs / 60 * sp.cal);

    const startRec = () => { setSecs(0); setRecState('live'); toast.show('بدأ التسجيل — بالتوفيق!'); };
    const finishRec = () => {
        const dist = Math.max(0.05, liveDist);
        const na: Activity = { id: 'a' + Date.now(), user: 'أبو سعد', init: 'أ', from: '#fc4c02', to: '#c2410c', sport, title: `${sp.l} · ${sport === 'run' ? 'جري حر' : sport === 'ride' ? 'جولة دراجة' : 'مشي'}`.replace(`${sp.l} · `, ''), dist, time: secs, elev: Math.round(dist * (sport === 'ride' ? 8 : 9)), pace: livePace, when: 'الآن', kudos: 0, comments: 0, kudosed: false, route: Math.floor(Math.random() * 4), mine: true, photo: px(sport === 'ride' ? 'wind' : sport === 'walk' ? 'walk' : 'run', 0) };
        setDoneAct(na); setRecState('done');
    };
    const saveRec = () => {
        if (doneAct) { setActs(as => [doneAct, ...as]); setDetail(doneAct); }
        setDoneAct(null); setRecState('idle'); setSecs(0); setTab('feed'); toast.show('تم حفظ النشاط في ملفك ✓');
    };
    const discardRec = () => { setDoneAct(null); setRecState('idle'); setSecs(0); toast.show('تم تجاهل النشاط'); };
    const toggleKudos = (id: string) => setActs(as => as.map(a => a.id === id ? { ...a, kudosed: !a.kudosed, kudos: a.kudos + (a.kudosed ? -1 : 1) } : a));
    const curDetail = detail ? (acts.find(a => a.id === detail.id) || detail) : null;

    const week = useMemo(() => {
        const mineList = acts.filter(a => a.mine);
        const dist = mineList.reduce((s, a) => s + a.dist, 0);
        const time = mineList.reduce((s, a) => s + a.time, 0);
        const elev = mineList.reduce((s, a) => s + a.elev, 0);
        return { dist, time, elev, count: mineList.length };
    }, [acts]);
    const goalPct = Math.min(100, Math.round((week.dist / goal) * 100));

    const ActivityCard: React.FC<{ a: Activity }> = ({ a }) => {
        const s = SPORTS[a.sport];
        return (
            <div className="p5s-act">
                <div className="p5s-acthead">
                    <P1Avatar name={a.init} size={34} from={a.from} to={a.to} />
                    <div><b>{a.user}</b><small>{a.when}</small></div>
                    <span className="p5s-sport" style={{ background: s.c + '1a', color: s.c }}><Ico n={s.ic} s={14} /> {s.l}</span>
                </div>
                <button type="button" className="p5s-acttitle" onClick={() => setDetail(a)}>{a.title}</button>
                <button type="button" className="p5s-mapbtn" onClick={() => setDetail(a)} aria-label="عرض النشاط">
                    <RouteArt i={a.route} color={s.c} />
                    {a.photo && <img className="p5s-actphoto" src={a.photo} alt="" loading="lazy" />}
                </button>
                <div className="p5s-astats">
                    <div><small>المسافة</small><b>{fmtDist(a.dist)} <em>كم</em></b></div>
                    <div><small>{a.sport === 'run' ? 'السرعة' : 'السرعة'}</small><b>{a.pace}</b></div>
                    <div><small>الوقت</small><b>{fmtTime(a.time)}</b></div>
                    <div><small>الصعود</small><b>{a.elev} <em>م</em></b></div>
                </div>
                <div className="p5s-acts">
                    <button type="button" className={a.kudosed ? 'on' : ''} onClick={() => toggleKudos(a.id)}><Ico n="like" s={17} filled={a.kudosed} /> {a.kudos} إعجاب</button>
                    <button type="button" onClick={() => setDetail(a)}><Ico n="comment" s={17} /> {a.comments} تعليق</button>
                    <button type="button" onClick={() => toast.show('تم نسخ رابط النشاط ✓')}><Ico n="share" s={17} /> مشاركة</button>
                </div>
            </div>
        );
    };

    const Nav = (
        <nav className="p5s-nav">
            <button type="button" className={tab === 'feed' ? 'on' : ''} onClick={() => { setTab('feed'); setDetail(null); }}><Ico n="home" s={21} filled={tab === 'feed'} /><span>الرئيسية</span></button>
            <button type="button" className={tab === 'rec' ? 'on' : ''} onClick={() => { setTab('rec'); setDetail(null); }}><Ico n="record" s={21} /><span>تسجيل</span></button>
            <button type="button" className={tab === 'me' ? 'on' : ''} onClick={() => { setTab('me'); setDetail(null); }}><Ico n="person" s={21} filled={tab === 'me'} /><span>أنت</span></button>
        </nav>
    );

    /* ============================================================ DETAIL */
    if (curDetail) {
        const a = curDetail; const s = SPORTS[a.sport];
        const kmPace = a.time / a.dist;
        const splits = Array.from({ length: Math.min(6, Math.max(1, Math.ceil(a.dist))) }, (_, i) => {
            const v = Math.round(kmPace + Math.sin(i * 1.3 + a.route) * 14);
            return { km: i + 1, sec: v };
        });
        const maxSec = Math.max(...splits.map(x => x.sec));
        return (
            <div className="aspv-page ap1 p5s">
                <header className="p5s-dtop">
                    <button type="button" className="p5s-icbtn" onClick={() => setDetail(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <b>تفاصيل النشاط</b>
                    <button type="button" className="p5s-icbtn" onClick={() => toast.show('تمت مشاركة النشاط ✓')} aria-label="مشاركة"><Ico n="share" s={18} /></button>
                </header>
                <div className="p5s-scroll">
                    <div className="p5s-dhero">
                        <P1Avatar name={a.init} size={40} from={a.from} to={a.to} />
                        <div><b>{a.user}</b><small>{a.when}</small></div>
                        <span className="p5s-sport" style={{ background: s.c + '1a', color: s.c }}><Ico n={s.ic} s={14} /> {s.l}</span>
                    </div>
                    <h2 className="p5s-dtitle">{a.title}</h2>
                    <div className="p5s-dmap"><RouteArt i={a.route} color={s.c} big /></div>
                    <div className="p5s-dstats">
                        <div><small>المسافة</small><b>{fmtDist(a.dist)}</b><em>كم</em></div>
                        <div><small>الوقت</small><b>{fmtTime(a.time)}</b><em>ساعة</em></div>
                        <div><small>معدل السرعة</small><b>{a.pace}</b><em>لكل كم</em></div>
                        <div><small>السعرات</small><b>{Math.round(a.time / 60 * s.cal)}</b><em>كالوري</em></div>
                        <div><small>الصعود</small><b>{a.elev}</b><em>متر</em></div>
                        <div><small>متوسط النبض</small><b>{a.sport === 'ride' ? 138 : 152}</b><em>نبضة/د</em></div>
                    </div>
                    <div className="p5s-sec">التقسيمات (لكل كم)</div>
                    <div className="p5s-splits">
                        {splits.map(sp2 => (
                            <div key={sp2.km}><span>كم {sp2.km}</span><div><i style={{ width: `${Math.round(sp2.sec / maxSec * 100)}%`, background: s.c }} /></div><em>{Math.floor(sp2.sec / 60)}:{String(sp2.sec % 60).padStart(2, '0')}</em></div>
                        ))}
                    </div>
                    <div className="p5s-dacts">
                        <button type="button" className={a.kudosed ? 'on' : ''} onClick={() => toggleKudos(a.id)}><Ico n="like" s={18} filled={a.kudosed} /> {a.kudos} إعجاب</button>
                        <button type="button" onClick={() => toast.show(`${a.comments} تعليقات على النشاط`)}><Ico n="comment" s={18} /> {a.comments}</button>
                        {a.mine && <button type="button" className="del" onClick={() => { setActs(xs => xs.filter(x => x.id !== a.id)); setDetail(null); toast.show('تم حذف النشاط'); }}><Ico n="trash" s={18} /> حذف</button>}
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ RECORD */
    if (tab === 'rec') {
        return (
            <div className="aspv-page ap1 p5s">
                <header className="p5s-head"><h2>تسجيل نشاط</h2><button type="button" className="p5s-icbtn" onClick={() => toast.show('الإعدادات: GPS دقيق · صوت كل كيلومتر')}><Ico n="settings" s={19} /></button></header>
                <div className="p5s-scroll rec">
                    <div className="p5s-sports">
                        {(Object.keys(SPORTS) as Sport[]).map(k => (
                            <button type="button" key={k} disabled={recState === 'live' || recState === 'paused'} className={sport === k ? 'on' : ''} style={{ borderColor: sport === k ? SPORTS[k].c : undefined, background: sport === k ? SPORTS[k].c + '14' : undefined }} onClick={() => setSport(k)}>
                                <span style={{ background: SPORTS[k].c + '1e', color: SPORTS[k].c }}><Ico n={SPORTS[k].ic} s={20} /></span>{SPORTS[k].l}
                            </button>
                        ))}
                    </div>

                    {recState === 'idle' && (
                        <>
                            <div className="p5s-gps"><Ico n="pin" s={15} /> GPS جاهز · إشارة ممتازة · الرياض</div>
                            <div className="p5s-recwrap">
                                <div className="p5s-recring"><button type="button" className="p5s-recstart" onClick={startRec} aria-label="ابدأ"><Ico n="play" s={34} filled /></button></div>
                                <p>اضغط للبدء · سيتم تتبع مسارك وسرعتك لحظياً</p>
                            </div>
                            <div className="p5s-goalcard">
                                <div><b>هدفك الأسبوعي</b><small>{week.dist.toFixed(1)} من {goal} كم</small></div>
                                <em>{goalPct}%</em>
                                <div className="p5s-goalbar"><i style={{ width: `${goalPct}%` }} /></div>
                            </div>
                        </>
                    )}

                    {(recState === 'live' || recState === 'paused') && (
                        <>
                            <div className="p5s-livemap">
                                <RouteArt i={0} color={sp.c} trail={(secs % 60) / 60} big />
                                {recState === 'paused' && <span className="p5s-paused">متوقف مؤقتاً</span>}
                            </div>
                            <div className="p5s-livetimer" style={{ color: sp.c }} dir="ltr">{fmtTime(secs)}</div>
                            <div className="p5s-livestats">
                                <div><b>{fmtDist(liveDist)}</b><small>كم</small></div>
                                <div><b>{livePace}</b><small>{sport === 'run' ? 'السرعة/كم' : 'السرعة'}</small></div>
                                <div><b>{liveCal}</b><small>كالوري</small></div>
                            </div>
                            <div className="p5s-livebtns">
                                {recState === 'live'
                                    ? <button type="button" className="pause" onClick={() => setRecState('paused')}><Ico n="pause" s={22} filled /> إيقاف مؤقت</button>
                                    : <button type="button" className="resume" onClick={() => setRecState('live')}><Ico n="play" s={22} filled /> متابعة</button>}
                                <button type="button" className="finish" onClick={finishRec}><Ico n="stop" s={20} filled /> إنهاء</button>
                            </div>
                        </>
                    )}

                    {recState === 'done' && doneAct && (
                        <div className="p5s-donecard">
                            <span className="ok"><Ico n="check" s={26} /></span>
                            <b>أحسنت! انتهى النشاط</b>
                            <small>{sp.l} · {fmtDist(doneAct.dist)} كم · {fmtTime(doneAct.time)}</small>
                            <div className="p5s-donestats">
                                <div><b>{fmtDist(doneAct.dist)}</b><small>كم</small></div>
                                <div><b>{doneAct.pace}</b><small>السرعة</small></div>
                                <div><b>{liveCal}</b><small>كالوري</small></div>
                            </div>
                            <button type="button" className="p5s-savebtn" onClick={saveRec}><Ico n="check" s={17} /> حفظ النشاط</button>
                            <button type="button" className="p5s-discard" onClick={discardRec}>تجاهل</button>
                        </div>
                    )}
                </div>
                {Nav}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ PROFILE */
    if (tab === 'me') {
        const mine = acts.filter(a => a.mine);
        return (
            <div className="aspv-page ap1 p5s">
                <header className="p5s-head"><h2>ملفي</h2><button type="button" className="p5s-icbtn" onClick={() => toast.show('الإعدادات: الحساب · الخصوصية · الأجهزة')}><Ico n="settings" s={19} /></button></header>
                <div className="p5s-scroll">
                    <div className="p5s-prof">
                        <P1Avatar name="أ" size={72} from="#fc4c02" to="#c2410c" />
                        <h2>أبو سعد</h2>
                        <small>الرياض، السعودية · عضو منذ 2024</small>
                        <div className="p5s-follow"><b>128</b><small>متابع</small><i /><b>96</b><small>يتابع</small></div>
                    </div>
                    <div className="p5s-goalcard">
                        <div><b>الهدف الأسبوعي</b><small>{week.dist.toFixed(1)} من {goal} كم</small></div>
                        <em>{goalPct}%</em>
                        <div className="p5s-goalbar"><i style={{ width: `${goalPct}%` }} /></div>
                        <button type="button" onClick={() => { setGoal(g => g === 40 ? 60 : g === 60 ? 25 : 40); toast.show('تم تحديث الهدف الأسبوعي'); }}>تعديل الهدف</button>
                    </div>
                    <div className="p5s-weekstats">
                        <div><b>{week.dist.toFixed(1)}</b><small>كم هذا الأسبوع</small></div>
                        <div><b>{Math.round(week.time / 60)}</b><small>دقيقة نشاط</small></div>
                        <div><b>{week.elev}</b><small>متر صعود</small></div>
                    </div>
                    <div className="p5s-sec">الإنجازات</div>
                    <div className="p5s-badges">
                        {[['🔥', 'سلسلة 7 أيام', 'أكملت أسبوعاً متواصلاً'], ['🏃', 'أول 10 كم', 'أفضل مسافة 10.4 كم'], ['⚡', 'أسرع 5 كم', '26:48'], ['⛰️', 'متسلق', '500 م صعود']].map(([e, t, s]) => (
                            <button type="button" key={t} onClick={() => toast.show(`${t} · ${s}`)}><span>{e}</span><b>{t}</b><small>{s}</small></button>
                        ))}
                    </div>
                    <div className="p5s-sec">أنشطتي <small>{mine.length}</small></div>
                    {mine.map(a => (
                        <button type="button" key={a.id} className="p5s-mini" onClick={() => setDetail(a)}>
                            <span style={{ background: SPORTS[a.sport].c + '1a', color: SPORTS[a.sport].c }}><Ico n={SPORTS[a.sport].ic} s={18} /></span>
                            <div><b>{a.title}</b><small>{a.when} · {fmtDist(a.dist)} كم · {fmtTime(a.time)}</small></div>
                            <Ico n="chev-l" s={15} />
                        </button>
                    ))}
                    {mine.length === 0 && <div className="p5s-empty"><Ico n="walk" s={28} /><b>لا أنشطة بعد</b><small>سجّل أول نشاط لك من تبويب تسجيل</small></div>}
                </div>
                {Nav}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ FEED */
    return (
        <div className="aspv-page ap1 p5s">
            <header className="p5s-head feed">
                <div className="p5s-brand"><span><Ico n="fire" s={17} filled /></span><h2>Strava</h2></div>
                <button type="button" className="p5s-icbtn" onClick={() => toast.show('3 إشعارات: نورة وخالد أعجبا بنشاطك')} aria-label="الإشعارات"><Ico n="bell" s={19} /><em /></button>
            </header>
            <div className="p5s-scroll">
                <div className="p5s-week">
                    <div className="p5s-weekhead"><div><small>نشاطك هذا الأسبوع</small><b>{week.dist.toFixed(1)} <em>كم</em></b></div><span>{goalPct}% من الهدف</span></div>
                    <div className="p5s-goalbar"><i style={{ width: `${goalPct}%` }} /></div>
                    <div className="p5s-weekrow">
                        <div><Ico n="clock" s={14} /><b>{Math.floor(week.time / 60)}</b><small>دقيقة</small></div>
                        <div><Ico n="chart" s={14} /><b>{week.count}</b><small>نشاط</small></div>
                        <div><Ico n="flag" s={14} /><b>{week.elev}</b><small>صعود</small></div>
                    </div>
                </div>
                <div className="p5s-sec">أحدث الأنشطة</div>
                {acts.map(a => <ActivityCard key={a.id} a={a} />)}
                <div className="p5s-foot">Strava · كل حركة تُحسب</div>
            </div>
            {Nav}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
