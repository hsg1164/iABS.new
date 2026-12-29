import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Sheet, useNow, useToast, rTime, rFmt, hijri, riyadhParts } from './P1Kit';
import { useAlarms, playTimerChime, unlockAudio } from '../alarms';
import './page1-clockcal.css';

/* =====================================================================
   CLOCK — العالم • المنبه • ساعة الإيقاف • المؤقت
   ===================================================================== */
type WorldCity = { id: string; n: string; tz: string; c: string };
const CITIES: WorldCity[] = [
    { id: 'ruh', n: 'الرياض', tz: 'Asia/Riyadh', c: 'SA' },
    { id: 'jed', n: 'جدة', tz: 'Asia/Riyadh', c: 'SA' },
    { id: 'mak', n: 'مكة المكرمة', tz: 'Asia/Riyadh', c: 'SA' },
    { id: 'dxb', n: 'دبي', tz: 'Asia/Dubai', c: 'AE' },
    { id: 'doh', n: 'الدوحة', tz: 'Asia/Qatar', c: 'QA' },
    { id: 'kwi', n: 'الكويت', tz: 'Asia/Kuwait', c: 'KW' },
    { id: 'cai', n: 'القاهرة', tz: 'Africa/Cairo', c: 'EG' },
    { id: 'ist', n: 'إسطنبول', tz: 'Europe/Istanbul', c: 'TR' },
    { id: 'lon', n: 'لندن', tz: 'Europe/London', c: 'GB' },
    { id: 'par', n: 'باريس', tz: 'Europe/Paris', c: 'FR' },
    { id: 'nyc', n: 'نيويورك', tz: 'America/New_York', c: 'US' },
    { id: 'tok', n: 'طوكيو', tz: 'Asia/Tokyo', c: 'JP' },
    { id: 'kl', n: 'كوالالمبور', tz: 'Asia/Kuala_Lumpur', c: 'MY' },
    { id: 'syd', n: 'سيدني', tz: 'Australia/Sydney', c: 'AU' },
];
const tzParts = (d: Date, tz: string) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(d);
    const g = (t: string) => Number(p.find(x => x.type === t)?.value ?? 0);
    return { h: g('hour'), m: g('minute'), s: g('second') };
};
const tzDay = (d: Date, tz: string) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const tzOffsetMin = (d: Date, tz: string) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    const g = (t: string) => Number(p.find(x => x.type === t)?.value ?? 0);
    const asUTC = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
    return Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000);
};

const AnalogFace: React.FC<{ h: number; m: number; s: number; size?: number }> = ({ h, m, s, size = 78 }) => {
    const ha = ((h % 12) + m / 60) * 30, ma = (m + s / 60) * 6, sa = s * 6;
    return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="ap1-clk-face" aria-hidden="true">
            <circle cx="50" cy="50" r="49" fill="#1c1c1e" stroke="#3a3a3c" strokeWidth="1.2" />
            {Array.from({ length: 60 }, (_, i) => (
                <line key={i} x1="50" y1="4.5" x2="50" y2={i % 5 === 0 ? 11 : 7.5} stroke="#fff" strokeWidth={i % 5 === 0 ? 2.2 : 0.8} opacity={i % 5 === 0 ? 0.95 : 0.4} transform={`rotate(${i * 6} 50 50)`} />
            ))}
            <line x1="50" y1="53" x2="50" y2="27" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" transform={`rotate(${ha} 50 50)`} />
            <line x1="50" y1="54" x2="50" y2="15" stroke="#fff" strokeWidth="3" strokeLinecap="round" transform={`rotate(${ma} 50 50)`} />
            <line x1="50" y1="58" x2="50" y2="10" stroke="#ff9f0a" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${sa} 50 50)`} />
            <circle cx="50" cy="50" r="2.6" fill="#ff9f0a" />
        </svg>
    );
};

const ClockApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'world' | 'alarm' | 'stopwatch' | 'timer'>('world');
    const [worldIds, setWorldIds] = useState<string[]>(['ruh', 'mak', 'dxb', 'lon', 'nyc', 'tok']);
    const [addOpen, setAddOpen] = useState(false);
    const [alarms, setAlarms] = useAlarms();
    const [newOpen, setNewOpen] = useState(false);
    const [nh, setNh] = useState(6); const [nm, setNm] = useState(30); const [nl, setNl] = useState('');
    // stopwatch
    const [swRun, setSwRun] = useState(false);
    const [swElapsed, setSwElapsed] = useState(0);
    const swBase = useRef(0); const swStart = useRef(0);
    const [laps, setLaps] = useState<number[]>([]);
    // timer
    const [tmTotal, setTmTotal] = useState(300);
    const [tmLeft, setTmLeft] = useState(300);
    const [tmRun, setTmRun] = useState(false);
    const [tmDone, setTmDone] = useState(false);
    const timerEnd = useRef(0);
    useEffect(() => {
        if (!swRun) return;
        const id = setInterval(() => setSwElapsed(swBase.current + (Date.now() - swStart.current)), 31);
        return () => clearInterval(id);
    }, [swRun]);
    useEffect(() => {
        if (!tmRun) return;
        timerEnd.current = Date.now() + tmLeft * 1000;
        const id = setInterval(() => {
            const left = Math.max(0, Math.round((timerEnd.current - Date.now()) / 1000));
            setTmLeft(left);
            if (left <= 0) { setTmRun(false); setTmDone(true); playTimerChime(); }
        }, 250);
        return () => clearInterval(id);
    }, [tmRun]); // eslint-disable-line
    const swTxt = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}.${String(Math.floor((ms % 1000) / 10)).padStart(2, '0')}`;
    const tmTxt = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const todayR = tzDay(now, 'Asia/Riyadh');
    const world = CITIES.filter(c => worldIds.includes(c.id));

    return (
        <div className="aspv-page ap1 dark ap1-clk">
            {tab === 'world' && (
                <>
                    <div className="ap1-clk-top">
                        <h1>العالم</h1>
                        <button className="ap1-icbtn" aria-label="إضافة مدينة" onClick={() => setAddOpen(true)}><P1Icon n="plus" s={22} /></button>
                    </div>
                    <div className="ap1-clk-world">
                        {world.map(c => {
                            const p = tzParts(now, c.tz);
                            const day = tzDay(now, c.tz);
                            const diff = Math.round((tzOffsetMin(now, c.tz) - 180) / 60);
                            const rel = day === todayR ? 'اليوم' : day > todayR ? 'غداً' : 'أمس';
                            const sub = c.tz === 'Asia/Riyadh' && c.id === 'ruh' ? 'التوقيت المحلي' : `${rel}، ${diff === 0 ? 'نفس الوقت' : diff > 0 ? `+${diff} ${diff === 1 ? 'ساعة' : diff === 2 ? 'ساعتان' : 'ساعات'}` : `${diff} ${diff === -1 ? 'ساعة' : 'ساعات'}`}`;
                            return (
                                <div key={c.id} className="ap1-clk-city">
                                    <AnalogFace h={p.h} m={p.m} s={p.s} />
                                    <div className="ap1-clk-citytxt">
                                        <b>{c.n}</b>
                                        <small>{sub}</small>
                                    </div>
                                    <div className="ap1-clk-citytime num ltr">{rTime(now, c.tz)}</div>
                                </div>
                            );
                        })}
                        <p className="ap1-clk-foot">التوقيت المعروض بتوقيت الرياض (GMT+3)</p>
                    </div>
                </>
            )}

            {tab === 'alarm' && (
                <>
                    <div className="ap1-clk-top">
                        <h1>المنبه</h1>
                        <button className="ap1-icbtn" aria-label="إضافة منبه" onClick={() => { setNewOpen(true); setNl(''); setNh(6); setNm(30); }}><P1Icon n="plus" s={22} /></button>
                    </div>
                    <div className="ap1-clk-alarms">
                        {alarms.length === 0 && <p className="ap1-clk-foot">لا توجد منبهات — اضغط + لإضافة منبه</p>}
                        {alarms.map(a => (
                            <div key={a.id} className={`ap1-clk-alarm${a.on ? '' : ' is-off'}`}>
                                <div className="ap1-clk-alarmtxt">
                                    <b className="num">{String(a.h % 12 === 0 ? 12 : a.h % 12).padStart(2, '0')}:{String(a.m).padStart(2, '0')} <em>{a.h >= 12 ? 'م' : 'ص'}</em></b>
                                    <small>{a.label} · {a.repeat}</small>
                                </div>
                                <button type="button" role="switch" aria-checked={a.on} className={`ap1-switch${a.on ? ' is-on' : ''}`} style={a.on ? { background: '#ff9f0a' } : undefined} onClick={() => setAlarms(v => v.map(x => x.id === a.id ? { ...x, on: !x.on } : x))}><i /></button>
                            </div>
                        ))}
                        <p className="ap1-clk-foot">عند تفعيل المنبه سيعمل حتى في وضع الصامت</p>
                    </div>
                </>
            )}

            {tab === 'stopwatch' && (
                <div className="ap1-clk-sw">
                    <div className="ap1-clk-swtime num ltr">{swTxt(swElapsed)}</div>
                    <div className="ap1-clk-swbtns">
                        <button className="ap1-clk-round is-dim" onClick={() => { if (swRun) { setLaps(v => [swElapsed, ...v]); } else { setSwElapsed(0); swBase.current = 0; setLaps([]); } }}>{swRun ? 'لفة' : 'تصفير'}</button>
                        <button className={`ap1-clk-round${swRun ? ' is-red' : ' is-green'}`} onClick={() => { if (swRun) { swBase.current = swElapsed; setSwRun(false); } else { if (swElapsed === 0) setLaps([]); swBase.current = swElapsed; swStart.current = Date.now(); setSwRun(true); } }}>{swRun ? 'إيقاف' : swElapsed > 0 ? 'متابعة' : 'تشغيل'}</button>
                    </div>
                    {laps.length > 0 && (
                        <div className="ap1-clk-laps">
                            {laps.map((t, i) => {
                                const prev = laps[i + 1] ?? 0;
                                const diff = t - prev;
                                return <div key={i} className="ap1-clk-lap"><b>لفة {laps.length - i}</b><span className="num ltr">{swTxt(diff)}</span><span className="num ltr" style={{ color: '#8e8e93' }}>{swTxt(t)}</span></div>;
                            })}
                            <p className="ap1-clk-foot" style={{ paddingTop: 8 }}>{laps.length} لفة مسجلة</p>
                        </div>
                    )}
                </div>
            )}

            {tab === 'timer' && (
                <div className="ap1-clk-timer">
                    <div className="ap1-clk-ring" style={{ background: `conic-gradient(#ff9f0a ${tmTotal ? ((tmTotal - tmLeft) / tmTotal) * 360 : 0}deg, #2c2c2e 0deg)` }}>
                        <div className="ap1-clk-ring-in">
                            <span className="num ltr">{tmTxt(tmLeft)}</span>
                            <small>{tmRun ? 'قيد التشغيل' : tmLeft === 0 ? 'انتهى الوقت' : 'عند الانتهاء'}</small>
                        </div>
                    </div>
                    <div className="ap1-chips ap1-clk-presets">
                        {[60, 180, 300, 600, 900, 1500].map(s => <button key={s} className={`ap1-chip${tmTotal === s ? ' is-on' : ''}`} onClick={() => { setTmRun(false); setTmTotal(s); setTmLeft(s); setTmDone(false); }}>{s < 60 ? `${s} ث` : s < 600 ? `${s / 60} د` : `${s / 60} دقيقة`}</button>)}
                    </div>
                    <div className="ap1-clk-swbtns">
                        <button className="ap1-clk-round is-dim" onClick={() => { setTmRun(false); setTmLeft(tmTotal); setTmDone(false); }}>إلغاء</button>
                        <button className={`ap1-clk-round${tmRun ? ' is-orange' : ' is-dim'}`} onClick={() => { unlockAudio(); if (tmRun) { setTmRun(false); } else { if (tmLeft === 0) setTmLeft(tmTotal); setTmDone(false); setTmRun(true); } }}>{tmRun ? 'إيقاف مؤقت' : 'بدء'}</button>
                    </div>
                    <p className="ap1-clk-foot">التطبيق يعمل في الخلفية ويصدر تنبيهاً عند انتهاء الوقت</p>
                </div>
            )}

            {addOpen && (
                <P1Sheet onClose={() => setAddOpen(false)} title="اختر مدينة" className="dark">
                    <div className="ap1-clk-addlist">
                        {CITIES.map(c => {
                            const on = worldIds.includes(c.id);
                            return (
                                <button key={c.id} className="ap1-clk-addrow" onClick={() => setWorldIds(v => on ? v.filter(x => x !== c.id) : [...v, c.id])}>
                                    <div><b>{c.n}</b><small>{rTime(now, c.tz)} · {on ? 'مضافة' : 'إضافة'}</small></div>
                                    <span className={on ? 'is-on' : ''}><P1Icon n={on ? 'check' : 'plus'} s={15} /></span>
                                </button>
                            );
                        })}
                    </div>
                </P1Sheet>
            )}
            {newOpen && (
                <P1Sheet onClose={() => setNewOpen(false)} title="إضافة منبه" className="dark">
                    <div className="ap1-clk-newtime">
                        <div><small>الساعة</small><div className="ap1-clk-stepper"><button onClick={() => setNh(h => (h + 23) % 24)}>−</button><b className="num">{String(nh).padStart(2, '0')}</b><button onClick={() => setNh(h => (h + 1) % 24)}>+</button></div></div>
                        <em>:</em>
                        <div><small>الدقيقة</small><div className="ap1-clk-stepper"><button onClick={() => setNm(m => (m + 59) % 60)}>−</button><b className="num">{String(nm).padStart(2, '0')}</b><button onClick={() => setNm(m => (m + 1) % 60)}>+</button></div></div>
                    </div>
                    <div className="ap1-clk-newlabel"><input value={nl} onChange={e => setNl(e.target.value)} placeholder="التسمية (مثال: صلاة الفجر)" /></div>
                    <div className="ap1-sheet-pad"><button className="ap1-btn-primary" onClick={() => { unlockAudio(); setAlarms(v => [...v, { id: Date.now(), h: nh, m: nm, label: nl.trim() || 'منبه', on: true, repeat: 'مرة واحدة' }]); setNewOpen(false); }}>حفظ المنبه</button></div>
                </P1Sheet>
            )}
            {tmDone && (
                <P1Sheet onClose={() => setTmDone(false)} className="dark" title="انتهى المؤقت">
                    <div className="ap1-clk-done">
                        <P1Icon n="alarm" s={44} />
                        <b>انتهى الوقت!</b>
                        <small>المدة: {tmTxt(tmTotal)}</small>
                        <button className="ap1-btn-primary" onClick={() => { setTmDone(false); setTmLeft(tmTotal); }}>إيقاف</button>
                    </div>
                </P1Sheet>
            )}

            <nav className="ap1-tabbar is-dark" style={{ '--ap1-blue': '#ff9f0a' } as React.CSSProperties}>
                {([['world', 'العالم', 'globe'], ['alarm', 'المنبه', 'alarm'], ['stopwatch', 'ساعة الإيقاف', 'stopwatch'], ['timer', 'المؤقت', 'timer']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={23} filled={tab === k} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

/* =====================================================================
   CALENDAR — الشهر • اليوم • التقويمات • البحث + إضافة حدث
   ===================================================================== */
type CalEvent = { id: string; title: string; time: string; end: string; cal: CalKey; place: string };
type CalKey = 'work' | 'family' | 'holiday' | 'study' | 'health';
const CALMETA: Record<CalKey, { n: string; c: string }> = {
    work: { n: 'العمل', c: '#0a84ff' },
    family: { n: 'العائلة', c: '#ff9f0a' },
    holiday: { n: 'الأعياد والمناسبات', c: '#ff375f' },
    study: { n: 'الدراسة', c: '#30d158' },
    health: { n: 'الصحة', c: '#af52de' },
};
// events keyed by offset from today (Riyadh)
const OFFSET_EVENTS: { off: number; ev: CalEvent }[] = [
    { off: 0, ev: { id: 'e1', title: 'تصوير محتوى iABS — استوديو الرياض', time: '10:00 ص', end: '12:00 م', cal: 'work', place: 'استوديو iABS — الرياض' } },
    { off: 0, ev: { id: 'e2', title: 'صلاة الظهر', time: '12:15 م', end: '12:45 م', cal: 'family', place: 'جامع الحي — الرياض' } },
    { off: 0, ev: { id: 'e3', title: 'مراجعة المودات مع inormal والفريق', time: '4:30 م', end: '5:30 م', cal: 'work', place: 'عن بُعد — Discord' } },
    { off: 0, ev: { id: 'e4', title: 'تمرين النادي', time: '8:00 م', end: '9:00 م', cal: 'health', place: 'نادي حطين، الرياض' } },
    { off: 0, ev: { id: 'e5', title: 'بث MT RP على Kick — #StayOne', time: '10:00 م', end: '12:00 ص', cal: 'work', place: 'Kick — قناة iABS' } },
    { off: 1, ev: { id: 'e6', title: 'تسجيل حلقة Just Chatting مع iMSA3Dq', time: '6:00 م', end: '8:00 م', cal: 'work', place: 'الرياض' } },
    { off: 2, ev: { id: 'e7', title: 'غداء عائلي في بيت الوالد', time: '1:30 م', end: '3:30 م', cal: 'family', place: 'سراة عبيدة — أبها' } },
    { off: 4, ev: { id: 'e9', title: 'رحلة إلى الدرعية', time: '7:00 ص', end: '8:00 م', cal: 'family', place: 'حي الطريف، الدرعية' } },
    { off: 6, ev: { id: 'e10', title: 'قضية جديدة في MT RP — محيا القحطاني', time: '9:00 م', end: '11:00 م', cal: 'work', place: 'سيرفر MT RP' } },
    { off: -1, ev: { id: 'e11', title: 'بث Just Chatting مع iMSA3Dq', time: '9:00 م', end: '11:00 م', cal: 'work', place: 'Kick — قناة iABS' } },
    { off: -2, ev: { id: 'e12', title: 'مباراة الهلال والنصر', time: '9:00 م', end: '11:00 م', cal: 'family', place: 'المملكة أرينا' } },
    { off: 8, ev: { id: 'e13', title: 'إجازة نهاية الأسبوع', time: 'طوال اليوم', end: '', cal: 'holiday', place: 'الرياض' } },
];
const MONTH_NAMES = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WEEK_AR = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
const dateKey = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const riyadhDateKey = (d: Date) => tzDay(d, 'Asia/Riyadh');
const hijriDay = (k: string) => {
    const dt = new Date(k + 'T09:00:00Z');
    try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { timeZone: 'Asia/Riyadh', day: 'numeric' }).format(dt); } catch { return ''; }
};
const hijriMonthTitle = (k: string) => {
    const dt = new Date(k + 'T09:00:00Z');
    try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { timeZone: 'Asia/Riyadh', month: 'long', year: 'numeric' }).format(dt); } catch { return ''; }
};

const CalendarApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const today = riyadhParts(now);
    const todayKey = riyadhDateKey(now);
    const [view, setView] = useState<'month' | 'day' | 'cals' | 'search'>('month');
    const [ym, setYm] = useState({ y: today.y, m: today.m });
    const [sel, setSel] = useState(todayKey);
    const [extra, setExtra] = useState<(CalEvent & { k: string })[]>([]);
    const [calOn, setCalOn] = useState<Record<CalKey, boolean>>({ work: true, family: true, holiday: true, study: true, health: true });
    const [addOpen, setAddOpen] = useState(false);
    const [ne, setNe] = useState({ title: '', hour: 9, min: 0, cal: 'work' as CalKey, place: '' });
    const [q, setQ] = useState('');
    const toast = useToast();

    const eventsByDay = useMemo<Record<string, CalEvent[]>>(() => {
        const map: Record<string, CalEvent[]> = {};
        const base = new Date(todayKey + 'T09:00:00Z').getTime();
        OFFSET_EVENTS.forEach(({ off, ev }) => {
            const k = riyadhDateKey(new Date(base + off * 86400000));
            (map[k] = map[k] || []).push(ev);
        });
        extra.forEach(ev => { (map[ev.k] = map[ev.k] || []).push(ev); });
        return map;
    }, [todayKey, extra]);
    const evsOf = (k: string) => (eventsByDay[k] || []).filter(e => calOn[e.cal]);
    const parseT = (s: string) => { const m = s.match(/(\d+):(\d+)\s*([صم])/); if (!m) return 0; let h = Number(m[1]) % 12; if (m[3] === 'م') h += 12; return h * 60 + Number(m[2]); };
    const sortedEvs = (k: string) => [...evsOf(k)].sort((a, b) => parseT(a.time) - parseT(b.time));

    const grid = useMemo(() => {
        const first = new Date(Date.UTC(ym.y, ym.m - 1, 1, 9));
        const startWd = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Riyadh', weekday: 'short' }).format(first);
        const wdIdx = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(startWd);
        const daysInMonth = new Date(Date.UTC(ym.y, ym.m, 0)).getUTCDate();
        const cells: { d: number; k: string; inMonth: boolean }[] = [];
        const prevDays = new Date(Date.UTC(ym.y, ym.m - 1, 0)).getUTCDate();
        for (let i = 0; i < wdIdx; i++) {
            const d = prevDays - wdIdx + i + 1;
            const pm = ym.m === 1 ? 12 : ym.m - 1, py = ym.m === 1 ? ym.y - 1 : ym.y;
            cells.push({ d, k: dateKey(py, pm, d), inMonth: false });
        }
        for (let d = 1; d <= daysInMonth; d++) cells.push({ d, k: dateKey(ym.y, ym.m, d), inMonth: true });
        while (cells.length % 7 !== 0) {
            const nm = ym.m === 12 ? 1 : ym.m + 1, ny = ym.m === 12 ? ym.y + 1 : ym.y;
            cells.push({ d: cells.length - wdIdx - daysInMonth + 1, k: dateKey(ny, nm, cells.length - wdIdx - daysInMonth + 1), inMonth: false });
        }
        return cells;
    }, [ym]);

    const monthFirstKey = dateKey(ym.y, ym.m, 1);
    const hijriTitle = hijriMonthTitle(dateKey(ym.y, ym.m, 15));
    const selParts = sel.split('-').map(Number);
    const selDate = new Date(Date.UTC(selParts[0], selParts[1] - 1, selParts[2], 9));
    const selWd = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { timeZone: 'Asia/Riyadh', weekday: 'long' }).format(selDate);
    const selGreg = `${selParts[2]} ${MONTH_NAMES[selParts[1] - 1]} ${selParts[0]}`;
    const selHij = hijri(selDate);
    const shiftMonth = (d: number) => setYm(v => { const m = v.m + d; return m < 1 ? { y: v.y - 1, m: 12 } : m > 12 ? { y: v.y + 1, m: 1 } : { y: v.y, m }; });
    const goToday = () => { setYm({ y: today.y, m: today.m }); setSel(todayKey); setView('day'); };

    const allSearch = (Object.keys(eventsByDay) as string[]).flatMap(k => (eventsByDay[k] || []).filter(e => calOn[e.cal]).map(e => ({ k, e }))).filter(x => (x.e.title + x.e.place + x.e.cal).includes(q.trim()));
    const nextEvent = sortedEvs(todayKey)[0];

    return (
        <div className="aspv-page ap1 light ap1-cal">
            {view === 'month' && (
                <>
                    <div className="ap1-cal-top">
                        <button className="ap1-cal-today" onClick={goToday}>اليوم</button>
                        <div className="ap1-cal-title"><b>{MONTH_NAMES[ym.m - 1]} {ym.y}</b><small>{hijriTitle}</small></div>
                        <div className="ap1-cal-topbtns"><button onClick={() => setView('search')} aria-label="بحث"><P1Icon n="search" s={19} /></button><button onClick={() => setAddOpen(true)} aria-label="إضافة حدث"><P1Icon n="plus" s={21} /></button></div>
                    </div>
                    <div className="ap1-cal-weeknav">
                        <button onClick={() => shiftMonth(-1)} aria-label="الشهر السابق"><P1Icon n="chev-r" s={18} /></button>
                        <div className="ap1-cal-weeks">{WEEK_AR.map(w => <span key={w}>{w}</span>)}</div>
                        <button onClick={() => shiftMonth(1)} aria-label="الشهر التالي"><P1Icon n="chev-l" s={18} /></button>
                    </div>
                    <div className="ap1-cal-grid">
                        {grid.map(c => {
                            const evs = evsOf(c.k);
                            const isToday = c.k === todayKey, isSel = c.k === sel;
                            return (
                                <button key={c.k} className={`ap1-cal-cell${c.inMonth ? '' : ' is-dim'}${isToday ? ' is-today' : ''}${isSel ? ' is-sel' : ''}`} onClick={() => { setSel(c.k); setView('day'); }}>
                                    <span className="num">{c.d}</span>
                                    <small className="num">{hijriDay(c.k)}</small>
                                    <i className="ap1-cal-dots">{evs.slice(0, 3).map((e, i) => <em key={i} style={{ background: CALMETA[e.cal].c }} />)}</i>
                                </button>
                            );
                        })}
                    </div>
                    <div className="ap1-cal-below">
                        <div className="ap1-cal-belowhead"><b>{MONTH_NAMES[ym.m - 1]} {ym.y}</b><button onClick={goToday}>الذهاب إلى اليوم</button></div>
                        {allMonthSummary(grid, eventsByDay, calOn).map(({ k, evs }) => (
                            <button key={k} className="ap1-cal-sumrow" onClick={() => { setSel(k); setView('day'); }}>
                                <span className="ap1-cal-sumdate"><b className="num">{Number(k.split('-')[2])}</b><small>{WEEK_AR[new Date(k + 'T09:00:00Z').getUTCDay()]}</small></span>
                                <div>{evs.map(e => <span key={e.id} className="ap1-cal-sumitem"><i style={{ background: CALMETA[e.cal].c }} /><b>{e.title}</b><small>{e.time}</small></span>)}</div>
                            </button>
                        ))}
                        {allMonthSummary(grid, eventsByDay, calOn).length === 0 && <div className="ap1-note-empty">لا توجد أحداث في هذا الشهر</div>}
                    </div>
                </>
            )}

            {view === 'day' && (
                <>
                    <div className="ap1-cal-top">
                        <button className="ap1-cal-today" onClick={() => setView('month')}>الشهر</button>
                        <div className="ap1-cal-title"><b>{selWd}</b><small>{selGreg}</small></div>
                        <div className="ap1-cal-topbtns"><button onClick={() => setView('search')} aria-label="بحث"><P1Icon n="search" s={19} /></button><button onClick={() => setAddOpen(true)} aria-label="إضافة حدث"><P1Icon n="plus" s={21} /></button></div>
                    </div>
                    <div className="ap1-cal-daystrip">
                        {[-2, -1, 0, 1, 2, 3, 4].map(off => {
                            const base = new Date(todayKey + 'T09:00:00Z').getTime();
                            const dt = new Date(base + off * 86400000);
                            const k = riyadhDateKey(dt);
                            const wd = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', { timeZone: 'Asia/Riyadh', weekday: 'short' }).format(dt);
                            return <button key={k} className={`ap1-cal-stripday${k === sel ? ' is-sel' : ''}${k === todayKey ? ' is-today' : ''}`} onClick={() => setSel(k)}><small>{wd}</small><b className="num">{Number(k.split('-')[2])}</b><i>{evsOf(k).length > 0 ? <em /> : null}</i></button>;
                        })}
                    </div>
                    <div className="ap1-cal-dayhead">
                        <div><b>{selWd}، {selGreg}</b><small>{selHij}</small></div>
                        {sel === todayKey && nextEvent && <span>الحدث التالي: {nextEvent.title} · {nextEvent.time}</span>}
                    </div>
                    <div className="ap1-cal-agenda">
                        {sortedEvs(sel).map(e => (
                            <div key={e.id} className="ap1-cal-ev">
                                <div className="ap1-cal-evtime"><b>{e.time}</b>{e.end && <small>{e.end}</small>}</div>
                                <div className="ap1-cal-evbody" style={{ borderRightColor: CALMETA[e.cal].c }}>
                                    <b>{e.title}</b>
                                    <small><P1Icon n="clock" s={11} /> {e.time}{e.end ? ' – ' + e.end : ''}</small>
                                    <small><P1Icon n="pin" s={11} /> {e.place}</small>
                                    <span style={{ background: CALMETA[e.cal].c }}>{CALMETA[e.cal].n}</span>
                                </div>
                            </div>
                        ))}
                        {sortedEvs(sel).length === 0 && (
                            <div className="ap1-cal-empty"><P1Icon n="calendar" s={34} /><b>لا توجد أحداث</b><small>يومك خالٍ في التقويمات المفعّلة</small></div>
                        )}
                        <button className="ap1-cal-addrow" onClick={() => setAddOpen(true)}><P1Icon n="plus" s={16} /><span>أضف حدثاً جديداً في هذا اليوم</span></button>
                    </div>
                </>
            )}

            {view === 'cals' && (
                <>
                    <div className="ap1-cal-top">
                        <button className="ap1-cal-today" onClick={() => setView('month')}>تم</button>
                        <div className="ap1-cal-title"><b>التقويمات</b><small>iCloud · التزامن مفعّل</small></div>
                        <button className="ap1-cal-plusonly" onClick={() => setAddOpen(true)} aria-label="إضافة حدث"><P1Icon n="plus" s={21} /></button>
                    </div>
                    <div className="ap1-cal-account"><P1AvatarMini /><div><b>تقويم iCloud</b><small>abusaad@icloud.com</small></div><span>حساب رئيسي</span></div>
                    <div className="ap1-cal-calgroup">
                        <small>تقويماتي</small>
                        {(Object.keys(CALMETA) as CalKey[]).map(k => (
                            <div key={k} className="ap1-cal-calrow">
                                <span className="ap1-cal-dot" style={{ background: CALMETA[k].c }} />
                                <div><b>{CALMETA[k].n}</b><small>{k === 'work' ? '5 أحداث هذا الشهر' : k === 'family' ? '4 أحداث هذا الشهر' : k === 'holiday' ? 'إجازات ومواسم' : k === 'study' ? 'حدثان' : 'حدثان'}</small></div>
                                <button type="button" role="switch" aria-checked={calOn[k]} className={`ap1-switch${calOn[k] ? ' is-on' : ''}`} onClick={() => setCalOn(v => ({ ...v, [k]: !v[k] }))}><i /></button>
                            </div>
                        ))}
                    </div>
                    <div className="ap1-cal-calgroup">
                        <small>تقويمات أخرى</small>
                        {[['أعياد الميلاد', '#5e5ce6'], ['العطل الرسمية السعودية', '#ff9500'], ['مواعيد العمل', '#64d2ff']].map(([n, c]) => (
                            <div key={n} className="ap1-cal-calrow"><span className="ap1-cal-dot" style={{ background: c }} /><div><b>{n}</b><small>تقويم للقراءة فقط</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        ))}
                    </div>
                    <div className="ap1-cal-calgroup">
                        <div className="ap1-cal-calrow"><span className="ap1-cal-ical">i</span><div><b>إضافة تقويم</b><small>تقويم مشترك أو لنك iCal</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                    </div>
                </>
            )}

            {view === 'search' && (
                <>
                    <div className="ap1-cal-top">
                        <button className="ap1-cal-today" onClick={() => setView('month')}>رجوع</button>
                        <div className="ap1-cal-title"><b>البحث</b><small>في جميع التقويمات</small></div>
                        <span style={{ width: 40 }} />
                    </div>
                    <div className="ap1-search" style={{ margin: '8px 16px 12px' }}><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في الأحداث" autoFocus /></div>
                    <div className="ap1-cal-results">
                        {!q.trim() && ['اجتماع', 'صلاة', 'الرياض', 'مستشفى'].map(t => <button key={t} className="ap1-chip" onClick={() => setQ(t)}>{t}</button>)}
                        {q.trim() && allSearch.filter(x => (x.e.title + x.e.place + CALMETA[x.e.cal].n).includes(q.trim())).sort((a, b) => a.k.localeCompare(b.k)).map(({ k, e }) => (
                            <button key={e.id} className="ap1-cal-resrow" onClick={() => { setSel(k); setView('day'); }}><span style={{ background: CALMETA[e.cal].c }} /><div><b>{e.title}</b><small>{Number(k.split('-')[2])} {MONTH_NAMES[Number(k.split('-')[1]) - 1]} · {e.time} · {e.place}</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        ))}
                        {q.trim() && allSearch.filter(x => (x.e.title + x.e.place + CALMETA[x.e.cal].n).includes(q.trim())).length === 0 && <div className="ap1-note-empty">لا توجد نتائج</div>}
                    </div>
                </>
            )}

            {addOpen && (
                <P1Sheet onClose={() => setAddOpen(false)} title="حدث جديد">
                    <div className="ap1-cal-form">
                        <input className="ap1-cal-titlein" value={ne.title} onChange={e => setNe(v => ({ ...v, title: e.target.value }))} placeholder="العنوان" />
                        <div className="ap1-cal-frow"><small>التاريخ</small><b>{selWd}، {selGreg}</b></div>
                        <div className="ap1-cal-frow"><small>الوقت</small><div className="ap1-cal-timesel"><select value={ne.hour} onChange={e => setNe(v => ({ ...v, hour: Number(e.target.value) }))}>{Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i % 12 === 0 ? 12 : i % 12).padStart(2, '0')} {i >= 12 ? 'م' : 'ص'}</option>)}</select><em>:</em><select value={ne.min} onChange={e => setNe(v => ({ ...v, min: Number(e.target.value) }))}>{[0, 15, 30, 45].map(m => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}</select></div></div>
                        <div className="ap1-cal-frow"><small>التقويم</small><div className="ap1-cal-calsel">{(Object.keys(CALMETA) as CalKey[]).map(k => <button key={k} className={ne.cal === k ? 'is-on' : ''} style={ne.cal === k ? { background: CALMETA[k].c, color: '#fff' } : undefined} onClick={() => setNe(v => ({ ...v, cal: k }))}><i style={{ background: CALMETA[k].c }} />{CALMETA[k].n}</button>)}</div></div>
                        <input className="ap1-cal-placein" value={ne.place} onChange={e => setNe(v => ({ ...v, place: e.target.value }))} placeholder="الموقع أو ملاحظة (اختياري)" />
                    </div>
                    <div className="ap1-sheet-pad"><button className="ap1-btn-primary" onClick={() => {
                        if (!ne.title.trim()) { toast.show('اكتب عنوان الحدث'); return; }
                        const h = ne.hour % 12 === 0 ? 12 : ne.hour % 12;
                        const ev: CalEvent & { k: string } = { k: sel, id: 'x' + Date.now(), title: ne.title.trim(), time: `${h}:${String(ne.min).padStart(2, '0')} ${ne.hour >= 12 ? 'م' : 'ص'}`, end: '', cal: ne.cal, place: ne.place.trim() || 'الرياض' };
                        setExtra(v => [...v, ev]); setNe({ title: '', hour: 9, min: 0, cal: 'work', place: '' }); setAddOpen(false); toast.show('تمت إضافة الحدث');
                    }}>إضافة الحدث</button></div>
                </P1Sheet>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}

            <nav className="ap1-tabbar is-red">
                {([['day', 'اليوم', 'calendar'], ['month', 'الشهر', 'grid'], ['cals', 'التقويمات', 'list'], ['search', 'بحث', 'search']] as [typeof view, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={view === k || (k === 'month' && view === 'month') ? 'is-on' : ''} onClick={() => setView(k)}><P1Icon n={ic} s={22} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};
const P1AvatarMini: React.FC = () => <span className="ap1-cal-av">أ</span>;
function allMonthSummary(grid: { d: number; k: string; inMonth: boolean }[], map: Record<string, CalEvent[]>, calOn: Record<CalKey, boolean>) {
    return grid.filter(c => c.inMonth).map(c => ({ k: c.k, evs: (map[c.k] || []).filter(e => calOn[e.cal]) })).filter(x => x.evs.length > 0);
}

export { ClockApp, CalendarApp };
