import React, { useEffect, useMemo, useState } from 'react';
import { AppDef, APPS, AppIcon } from './apps';
import { ScreenProps, Ico, Av, BottomNav, Ph, Stars } from './AppScreens';
import { ShazamGlyph } from './AppleIcons';

const RIYADH = 'Asia/Riyadh';
const fmtRiyadh = (d: Date, opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: RIYADH, ...opt }).format(d);
const fmtEn = (d: Date, opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: RIYADH, ...opt }).format(d);
const hijri = (d: Date) => new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: RIYADH, day: 'numeric', month: 'long', year: 'numeric' }).format(d);

const StatusPad: React.FC<{ children?: React.ReactNode }> = ({ children }) => <div style={{ height: 54 }}>{children}</div>;

/* =====================================================================
   CLOCK
   ===================================================================== */
const ClockScreen: React.FC<ScreenProps> = ({ now }) => {
    const [tab, setTab] = useState<'world' | 'alarm' | 'stopwatch' | 'timer'>('world');
    const [alarms, setAlarms] = useState([
        { t: '05:10', n: 'الفجر', on: true }, { t: '06:40', n: 'الاستيقاظ', on: true },
        { t: '09:00', n: 'اجتماع iABS', on: false }, { t: '21:00', n: 'بداية البث 🔴', on: true },
    ]);
    const [swRun, setSwRun] = useState(false);
    const [swStart, setSwStart] = useState<number | null>(null);
    const [swAcc, setSwAcc] = useState(0);
    const [timerLeft, setTimerLeft] = useState(300);
    const [timerRun, setTimerRun] = useState(false);
    useEffect(() => { if (!timerRun) return; const id = setInterval(() => setTimerLeft(v => v > 0 ? v - 1 : 0), 1000); return () => clearInterval(id); }, [timerRun]);
    const swElapsed = (swAcc + (swRun && swStart ? Math.floor((now.getTime() - swStart) / 1000) : 0));
    const swText = `${String(Math.floor(swElapsed / 60)).padStart(2, '0')}:${String(swElapsed % 60).padStart(2, '0')}.${String(now.getMilliseconds()).slice(0, 1)}`;
    const tmText = `${String(Math.floor(timerLeft / 60)).padStart(2, '0')}:${String(timerLeft % 60).padStart(2, '0')}`;
    const hm = fmtEn(now, { hour: '2-digit', minute: '2-digit', hour12: false });
    const ss = fmtEn(now, { second: '2-digit' });
    const world = [
        { c: 'الرياض', off: 'اليوم', tz: RIYADH, flag: '🇸🇦' }, { c: 'مكة المكرمة', off: 'اليوم', tz: RIYADH, flag: '🕋' },
        { c: 'لندن', off: '-3 ساعات', tz: 'Europe/London', flag: '🇬🇧' }, { c: 'نيويورك', off: '-8 ساعات', tz: 'America/New_York', flag: '🇺🇸' },
        { c: 'طوكيو', off: '+6 ساعات', tz: 'Asia/Tokyo', flag: '🇯🇵' },
    ];
    return (
        <div className="aspv-page aspv-clock" style={{ background: '#000', color: '#fff' }}>
            {tab === 'world' && (
                <>
                    <div className="aspv-clock-head" style={{ paddingTop: 60 }}><h1>الساعة</h1></div>
                    <div className="aspv-clock-worlds">
                        {world.map((w, i) => {
                            const tzTime = new Intl.DateTimeFormat('en-GB', { timeZone: w.tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
                            const tzDate = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: w.tz, weekday: 'long', day: 'numeric', month: 'long' }).format(now);
                            const hh = Number(tzTime.slice(0, 2));
                            return (
                                <div key={w.c} className={`aspv-clock-world${i === 0 ? ' is-main' : ''}`}>
                                    <div><small>{w.off}</small><b>{w.c}</b><p>{tzDate}</p></div>
                                    <div className="aspv-clock-dial">
                                        {i === 0 && <span className="aspv-clock-ampm">{hh < 12 ? 'ص' : 'م'}</span>}
                                        <h2><span>{tzTime.slice(0, 2)}</span><span>{tzTime.slice(3)}</span></h2>
                                        <em>{w.flag}</em>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
            {tab === 'alarm' && (
                <>
                    <div className="aspv-clock-head" style={{ paddingTop: 60 }}><h1>المنبه</h1></div>
                    <div className="aspv-clock-alarms">
                        {alarms.map((a, i) => (
                            <div key={a.n} className={`aspv-clock-alarm${a.on ? '' : ' is-off'}`}>
                                <div><small>{a.on ? 'منبه' : 'متوقف'}</small><b>{a.t}</b><p>{a.n}</p></div>
                                <button className={`aspv-switch${a.on ? ' is-on' : ''}`} onClick={() => setAlarms(v => v.map((x, j) => j === i ? { ...x, on: !x.on } : x))} aria-label="تبديل"><i /></button>
                            </div>
                        ))}
                    </div>
                </>
            )}
            {tab === 'stopwatch' && (
                <div className="aspv-clock-sw" style={{ paddingTop: 70 }}>
                    <div className="aspv-clock-sw-num">{swText}</div>
                    <div className="aspv-clock-sw-btns">
                        <button className="lap" onClick={() => { setSwAcc(0); setSwRun(false); setSwStart(null); }}>تصفير</button>
                        <button className={swRun ? 'stop' : 'start'} onClick={() => { if (swRun) { setSwAcc(swElapsed); setSwStart(null); setSwRun(false); } else { setSwRun(true); setSwStart(now.getTime()); } }}>{swRun ? 'إيقاف' : 'بدء'}</button>
                    </div>
                    <div className="aspv-clock-sw-laps"><span><b>اللفة 1</b><em>{swText}</em></span><span><b>اللفة 2</b><em>00:12.4</em></span><span><b>اللفة 3</b><em>00:05.8</em></span></div>
                </div>
            )}
            {tab === 'timer' && (
                <div className="aspv-clock-sw" style={{ paddingTop: 70 }}>
                    <div className="aspv-clock-timer-ring">
                        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" fill="none" stroke="#2c2c2e" strokeWidth="6" /><circle cx="100" cy="100" r="88" fill="none" stroke="#ff9f0a" strokeWidth="6" strokeLinecap="round" strokeDasharray={553} strokeDashoffset={553 * (1 - timerLeft / 300)} transform="rotate(-90 100 100)" /></svg>
                        <div><small>مؤقت</small><b>{tmText}</b></div>
                    </div>
                    <div className="aspv-clock-sw-btns">
                        <button className="lap" onClick={() => { setTimerRun(false); setTimerLeft(300); }}>إلغاء</button>
                        <button className={timerRun ? 'stop' : 'start'} onClick={() => setTimerRun(v => !v)}>{timerRun ? 'إيقاف' : 'بدء'}</button>
                    </div>
                </div>
            )}
            <div className="aspv-clock-tabs">
                {([['world', 'الساعة'], ['alarm', 'المنبه'], ['stopwatch', 'الإيقاف'], ['timer', 'المؤقت']] as const).map(([k, l]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><Ico n={k === 'world' ? 'globe' : k === 'alarm' ? 'bell' : k === 'stopwatch' ? 'clock' : 'calendar'} s={21} /><em>{l}</em></button>
                ))}
            </div>
        </div>
    );
};

/* =====================================================================
   CALENDAR
   ===================================================================== */
const CalendarScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const isGoogle = app.id === 'google-calendar';
    const parts = useMemo(() => {
        const y = Number(fmtEn(now, { year: 'numeric' })); const m = Number(fmtEn(now, { month: 'numeric' })) - 1; const d = Number(fmtEn(now, { day: 'numeric' }));
        return { y, m, d };
    }, [now]);
    const [sel, setSel] = useState(parts.d);
    const first = new Date(Date.UTC(parts.y, parts.m, 1)).getUTCDay();
    const daysIn = new Date(Date.UTC(parts.y, parts.m + 1, 0)).getUTCDate();
    const monthName = fmtRiyadh(new Date(Date.UTC(parts.y, parts.m, 15)), { month: 'long', year: 'numeric' });
    const dayName = fmtRiyadh(now, { weekday: 'long' });
    const events = [
        { t: '09:30', n: 'اجتماع فريق iABS', c: '#0a84ff', d: 'متابعة إطلاق جوال أبو سعد' },
        { t: '12:20', n: 'صلاة الظهر', c: '#30d158', d: 'جامع الحي' },
        { t: '15:30', n: 'تسجيل مقطع الكيك 🎮', c: '#ff375f', d: 'استوديو iABS' },
        { t: '21:00', n: 'بث مباشر على كيك 🔴', c: '#ff9f0a', d: 'Kick · iabsq' },
    ];
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-cal-top" style={{ paddingTop: 56 }}>
                <div><small>{isGoogle ? 'Google Calendar' : 'التقويم'}</small><b>{monthName}</b></div>
                <span><Ico n="search" s={20} /><Av name="AS" size={32} from={isGoogle ? '#4285f4' : '#ff3b30'} to={isGoogle ? '#34a853' : '#ff9500'} /></span>
            </div>
            <div className="aspv-cal-daybar"><small>{dayName}</small><b>{fmtRiyadh(now, { day: 'numeric' })}</b><span>{fmtRiyadh(now, { month: 'long' })}</span></div>
            <div className="aspv-cal-card">
                <div className="aspv-cal-week">{['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'].map(d => <span key={d}>{d}</span>)}</div>
                <div className="aspv-cal-grid">
                    {Array.from({ length: first }).map((_, i) => <span key={`e${i}`} />)}
                    {Array.from({ length: daysIn }).map((_, i) => {
                        const day = i + 1; const isToday = day === parts.d; const isSel = day === sel;
                        return <button key={day} className={`${isToday ? 'is-today' : ''}${isSel ? ' is-sel' : ''}`} onClick={() => setSel(day)}><em>{day}</em>{[3, 8, 12, 17, 21, 26].includes(day) && <i />}</button>;
                    })}
                </div>
            </div>
            <div className="aspv-cal-sechead"><b>{sel === parts.d ? 'اليوم' : `${sel} ${monthName.split(' ')[0]}`}</b><span>{events.length} أحداث</span></div>
            <div className="aspv-cal-events">
                {events.map(e => (
                    <div key={e.n} className="aspv-cal-event" style={{ background: '#fff' }}>
                        <i style={{ background: e.c }} />
                        <div><b>{e.n}</b><small>{e.d}</small></div>
                        <time>{e.t}</time>
                    </div>
                ))}
            </div>
            <BottomNav bg="#fff" accent={isGoogle ? '#4285f4' : '#ff3b30'} items={[{ icon: 'calendar', label: 'التقويم', active: true }, icon2('search', 'بحث'), icon2('plus', 'إنشاء'), icon2('grid', 'العناصر')].map(x => typeof x === 'string' ? { icon: x, label: '' } : x as { icon: string; label: string })} />
        </div>
    );
};
const icon2 = (icon: string, label: string) => ({ icon, label });

/* =====================================================================
   PHOTOS
   ===================================================================== */
const PHOTO_TILES: { g: string; e: string; span?: string; label?: string }[] = [
    { g: 'linear-gradient(160deg,#ff9a44,#fc6076 55%,#5b247a)', e: '🌅', span: 'wide' },
    { g: 'linear-gradient(150deg,#0f2027,#203a43 50%,#2c5364)', e: '🌆' },
    { g: 'linear-gradient(140deg,#f7971e,#ffd200)', e: '🏜️' },
    { g: 'linear-gradient(150deg,#1e3c72,#2a5298 60%,#00c6ff)', e: '🎡' },
    { g: 'linear-gradient(140deg,#134e5e,#71b280)', e: '🌴' },
    { g: 'linear-gradient(150deg,#3a1c71,#d76d77 55%,#ffaf7b)', e: '☕' },
    { g: 'linear-gradient(150deg,#000428,#004e92)', e: '🚗', span: 'tall' },
    { g: 'linear-gradient(150deg,#42275a,#734b6d)', e: '🎮' },
    { g: 'linear-gradient(150deg,#ff512f,#dd2476)', e: '🍔' },
    { g: 'linear-gradient(150deg,#56ab2f,#a8e063)', e: '🌿' },
    { g: 'linear-gradient(150deg,#141e30,#243b55)', e: '🌙' },
    { g: 'linear-gradient(150deg,#ee9ca7,#ffdde1)', e: '🌸' },
    { g: 'linear-gradient(150deg,#8e2de2,#4a00e0)', e: '🎧' },
    { g: 'linear-gradient(150deg,#00b4db,#0083b0)', e: '🐬' },
    { g: 'linear-gradient(150deg,#f12711,#f5af19)', e: '🔥' },
    { g: 'linear-gradient(150deg,#232526,#414345)', e: '📱' },
];
const PhotosScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const google = app.id === 'google-photos';
    const [tab, setTab] = useState<'library' | 'collections'>('library');
    const [view, setView] = useState<'years' | 'months' | 'all'>('all');
    const cols = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return (
        <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
            <div className="aspv-ph-top" style={{ paddingTop: 56 }}>
                <div><h1>{google ? 'Google Photos' : 'الصور'}</h1><small>{google ? 'مكتبة الصور' : 'مكتبتك · 12,480 عنصر'}</small></div>
                <span><Ico n="search" s={21} /><Av name="AS" size={32} from={google ? '#4285f4' : '#ff9966'} to={google ? '#ea4335' : '#ff5e62'} /></span>
            </div>
            <div className="aspv-ph-tabs">
                <button className={tab === 'library' ? 'is-on' : ''} onClick={() => setTab('library')}>المكتبة</button>
                <button className={tab === 'collections' ? 'is-on' : ''} onClick={() => setTab('collections')}>الألبومات</button>
                <span className="aspv-ph-view">{['years', 'months', 'all'].map(v => <button key={v} className={view === v ? 'is-on' : ''} onClick={() => setView(v as 'all')}>{v === 'years' ? 'سنوات' : v === 'months' ? 'أشهر' : 'الكل'}</button>)}</span>
            </div>
            {tab === 'library' && (
                <>
                    <div className="aspv-ph-mem"><span className="aspv-ph-mem-art">🏙️</span><div><small>ذكرى · اليوم</small><b>ليلة الرياض 🌃</b><p>18 صورة · 2024</p></div><Ico n="chevron" s={18} /></div>
                    <div className="aspv-ph-grid">
                        {PHOTO_TILES.map((p, i) => (
                            <Ph key={i} g={p.g} className={`aspv-ph-tile${p.span ? ` span-${p.span}` : ''}`}>
                                <span>{p.e}</span>
                            </Ph>
                        ))}
                        <div className="aspv-ph-more"><b>+2,480</b><small>صورة</small></div>
                    </div>
                    <div className="aspv-ph-sec"><b>رحلات · {fmtRiyadh(now, { year: 'numeric' })}</b><span>عرض الكل</span></div>
                    <div className="aspv-ph-trips">{cols.slice(0, 4).map((c, i) => <div key={c} className="aspv-ph-trip"><Ph g={PHOTO_TILES[i + 3].g} /><b>{['الدرعية', 'العلا', 'جدة', 'أبها'][i]}</b><small>{(i + 1) * 34} صورة</small></div>)}</div>
                </>
            )}
            {tab === 'collections' && (
                <div className="aspv-ph-albums">
                    {[['العائلة', '2,480', PHOTO_TILES[0].g, '👨‍👩‍👧'], ['البث والألعاب', '860', PHOTO_TILES[7].g, '🎮'], ['السفر', '1,204', PHOTO_TILES[3].g, '✈️'], ['الطعام', '512', PHOTO_TILES[8].g, '🍔'], ['لقطات الشاشة', '4,180', PHOTO_TILES[15].g, '📱'], ['الرياض', '920', PHOTO_TILES[1].g, '🏙️']].map(([n, c, g, e]) => (
                        <div key={n} className="aspv-ph-album"><Ph g={g}><span>{e}</span></Ph><b>{n}</b><small>{c} عنصر</small></div>
                    ))}
                </div>
            )}
            {google ? (
                <BottomNav dark bg="#000" accent="#fff" items={[{ icon: 'home', label: 'الصور', active: true }, { icon: 'search', label: 'بحث' }, { icon: 'plus', label: 'إنشاء' }, { icon: 'user', label: 'مشاركة' }]} />
            ) : (
                <div className="aspv-ph-tabbar"><span className="is-on"><Ico n="grid" s={22} /><em>المكتبة</em></span><span><Ico n="search" s={22} /><em>لك</em></span><span><Ico n="user" s={22} /><em>الألبومات</em></span><span><Ico n="search" s={22} /><em>بحث</em></span></div>
            )}
        </div>
    );
};

/* =====================================================================
   CAMERA
   ===================================================================== */
const CameraScreen: React.FC<ScreenProps> = ({ now }) => {
    const [mode, setMode] = useState<'photo' | 'video' | 'portrait' | 'panorama'>('photo');
    const [zoom, setZoom] = useState<'0.5' | '1' | '2' | '5'>('1');
    const [shots, setShots] = useState(0);
    const [recording, setRecording] = useState(false);
    const [flash, setFlash] = useState(false);
    const [secs, setSecs] = useState(0);
    const [scene, setScene] = useState(0);
    useEffect(() => { if (!recording) return; const id = setInterval(() => setSecs(s => s + 1), 1000); return () => clearInterval(id); }, [recording]);
    const modes: ['photo' | 'video' | 'portrait' | 'panorama', string][] = [['photo', 'صورة'], ['video', 'فيديو'], ['portrait', 'بورتريه'], ['panorama', 'بانوراما']];
    const scenes = ['linear-gradient(170deg,#0b1e3d,#3b6ea5 45%,#f5b56b 82%,#2a1a12)', 'linear-gradient(170deg,#08131f,#11557a 48%,#ff8a5c 88%)', 'linear-gradient(170deg,#1d1135,#6c3082 50%,#ffb86b 92%)'];
    const snap = () => { setFlash(true); setShots(s => s + 1); setTimeout(() => setFlash(false), 160); if (mode === 'video') setRecording(r => !r); };
    return (
        <div className="aspv-page aspv-cam" style={{ background: '#000', color: '#fff' }}>
            <div className="aspv-cam-view" style={{ background: scenes[scene] }}>
                <div className="aspv-cam-sun" /><div className="aspv-cam-city" /><div className="aspv-cam-grain" />
                {flash && <div className="aspv-cam-flash" />}
                {recording && <div className="aspv-cam-rec"><i /> {String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</div>}
                <div className="aspv-cam-gridlines"><i /><i /><i /><i /></div>
            </div>
            <div className="aspv-cam-top" style={{ paddingTop: 56 }}>
                <button className="aspv-cam-pill" onClick={() => setFlash(f => !f)} style={flash ? { background: '#ffd60a', color: '#000' } : undefined}><Ico n="flash" s={15} /> {flash ? 'تلقائي' : 'إيقاف'}</button>
                <span className="aspv-cam-live"><Ico n="flash" s={14} /> {fmtEn(now, { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                <button className="aspv-cam-pill" onClick={() => setScene(s => (s + 1) % scenes.length)}><Ico n="camera" s={15} /> تبديل</button>
            </div>
            <div className="aspv-cam-zooms">{(['0.5', '1', '2', '5'] as const).map(z => <button key={z} className={zoom === z ? 'is-on' : ''} onClick={() => setZoom(z)}>{z === '0.5' ? '.5' : z === '1' ? '1x' : `${z}x`}</button>)}</div>
            <div className="aspv-cam-bottom">
                <div className="aspv-cam-modes">{modes.map(([m, l]) => <button key={m} className={mode === m ? 'is-on' : ''} onClick={() => { setMode(m); setRecording(false); setSecs(0); }}>{l}</button>)}</div>
                <div className="aspv-cam-controls">
                    <button className="aspv-cam-thumb"><Ph g={PHOTO_TILES[shots % PHOTO_TILES.length].g} /><span>{shots > 0 ? <b>{shots}</b> : null}</span></button>
                    <button className={`aspv-cam-shutter${mode === 'video' ? ' is-video' : ''}${recording ? ' is-rec' : ''}`} onClick={snap}><i /></button>
                    <button className="aspv-cam-flip" onClick={() => setScene(s => (s + 1) % scenes.length)}><Ico n="camera" s={22} /></button>
                </div>
            </div>
        </div>
    );
};

/* =====================================================================
   STOCKS
   ===================================================================== */
const STOCK_ROWS = [
    { s: 'TASI', n: 'تاسي — السوق السعودي', p: '11,842.60', c: '+1.24%', up: true, pts: [30, 28, 29, 25, 26, 22, 20, 21, 17, 16, 13, 11, 12, 8] },
    { s: '2222', n: 'أرامكو السعودية', p: '28.35', c: '+0.85%', up: true, pts: [28, 27, 28, 26, 27, 25, 24, 25, 23, 22, 21, 20, 19, 17] },
    { s: 'AAPL', n: 'Apple Inc.', p: '284.10', c: '+0.42%', up: true, pts: [30, 29, 30, 27, 28, 26, 25, 24, 25, 22, 21, 23, 20, 19] },
    { s: 'NVDA', n: 'NVIDIA Corp.', p: '192.64', c: '-1.18%', up: false, pts: [16, 18, 17, 20, 19, 22, 21, 25, 23, 26, 25, 28, 27, 30] },
    { s: 'BTC', n: 'Bitcoin USD', p: '342,580', c: '+2.84%', up: true, pts: [28, 26, 25, 27, 23, 22, 20, 21, 18, 17, 15, 14, 12, 9] },
    { s: 'ARAMCO', n: 'صندوق المؤشرات', p: '18.92', c: '-0.31%', up: false, pts: [20, 22, 21, 23, 24, 23, 25, 24, 26, 27, 25, 28, 27, 29] },
];
const StockChart: React.FC<{ pts: number[]; up: boolean }> = ({ pts, up }) => {
    const max = Math.max(...pts), min = Math.min(...pts);
    const d = pts.map((p, i) => `${(i / (pts.length - 1)) * 300},${70 - ((p - min) / (max - min || 1)) * 55}`).join(' L');
    const c = up ? '#30d158' : '#ff453a';
    return (
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" className="aspv-stk-svg">
            <defs><linearGradient id={`stkfill-${up ? 'u' : 'd'}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity="0.32" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
            <path d={`M${d} L300,80 L0,80 Z`} fill={`url(#stkfill-${up ? 'u' : 'd'})`} />
            <path d={`M${d}`} fill="none" stroke={c} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
    );
};
const StocksScreen: React.FC<ScreenProps> = ({ now }) => {
    const [sel, setSel] = useState(0);
    const rows = STOCK_ROWS;
    return (
        <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
            <div className="aspv-stk-top" style={{ paddingTop: 56 }}>
                <div><small>{fmtRiyadh(now, { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>الأسهم</h1></div>
                <span><Ico n="search" s={21} /><Ico n="more" s={21} /></span>
            </div>
            <div className="aspv-stk-hero">
                <div><small>{rows[sel].n}</small><h2>{rows[sel].p}</h2><span className={rows[sel].up ? 'up' : 'down'}>{rows[sel].up ? '▲' : '▼'} {rows[sel].c} اليوم</span></div>
                <StockChart key={sel} pts={rows[sel].pts} up={rows[sel].up} />
            </div>
            <div className="aspv-stk-list">
                {rows.map((r, i) => (
                    <button key={r.s} className={`aspv-stk-row${sel === i ? ' is-on' : ''}`} onClick={() => setSel(i)}>
                        <span className="aspv-stk-sym">{r.s.slice(0, 2)}</span>
                        <div><b>{r.s}</b><small>{r.n}</small></div>
                        <div className="aspv-stk-mini"><StockChart pts={r.pts} up={r.up} /></div>
                        <div className="aspv-stk-price"><b>{r.p}</b><span className={r.up ? 'up' : 'down'}>{r.c}</span></div>
                    </button>
                ))}
            </div>
            <div className="aspv-stk-news"><b>أخبار السوق</b><span>تاسي يغلق مرتفعاً 1.2% بدعم من قطاع الطاقة · قبل 12 د</span></div>
        </div>
    );
};

/* =====================================================================
   NEWS
   ===================================================================== */
const NewsScreen: React.FC<ScreenProps> = ({ now }) => {
    const [tab, setTab] = useState<'today' | 'following' | 'saved'>('today');
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-news-top" style={{ paddingTop: 56 }}>
                <div><small>{fmtRiyadh(now, { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>News</h1></div>
                <Av name="AS" size={34} from="#ff375f" to="#ff2d55" />
            </div>
            <div className="aspv-news-tabs">{([['today', 'اليوم'], ['following', 'أتابع'], ['saved', 'المحفوظة']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
            <div className="aspv-news-feature">
                <Ph g="linear-gradient(150deg,#071e3d,#1f4287 48%,#21e6c1)" className="aspv-news-feat-art"><span>⚽</span></Ph>
                <div className="aspv-news-feat-txt">
                    <span className="aspv-news-tag" style={{ background: '#ff375f' }}>رياضة</span>
                    <h2>الهلال يتأهل لنهائي كأس العالم للأندية بعد ليلة تاريخية</h2>
                    <p>هدف قاتل في الدقيقة 118 يكتب التاريخ السعودي من جديد…</p>
                    <small>الرياضية · قبل 35 دقيقة</small>
                </div>
            </div>
            <div className="aspv-news-sec"><b>الأبرز</b><span>لك</span></div>
            {[
                { t: 'إطلاق «جوال أبو سعد» — تجربة آيفون 18 كاملة داخل iABS', s: 'iABS News · قبل ساعة', e: '📱', g: 'linear-gradient(140deg,#1e3c72,#2a5298 55%,#ff2d55)', tag: 'تقنية' },
                { t: 'موسم الرياض يعلن مفاجآت جديدة لعام 2026', s: 'الرياض اليوم · قبل ساعتين', e: '🎡', g: 'linear-gradient(140deg,#f7971e,#ffd200 60%,#ff512f)', tag: 'ترفيه' },
                { t: 'أسعار النفط ترتفع وسط تفاؤل بأسواق آسيا', s: 'الاقتصادية · قبل 3 ساعات', e: '🛢️', g: 'linear-gradient(140deg,#0f2027,#2c5364 60%,#30d158)', tag: 'اقتصاد' },
            ].map(n => (
                <div key={n.t} className="aspv-news-card">
                    <Ph g={n.g}><span>{n.e}</span></Ph>
                    <div><small>{n.tag}</small><b>{n.t}</b><p>{n.s}</p></div>
                </div>
            ))}
            <div className="aspv-news-sec"><b>بودكاست</b></div>
            <div className="aspv-news-pods">
                {[['سوالف ريادية', 'حلقة 42 · 38 د', 'linear-gradient(135deg,#8e2de2,#4a00e0)'], ['تقنية بلا حدود', 'آخر أخبار الذكاء', 'linear-gradient(135deg,#f953c6,#b91d73)']].map(([t, s, g]) => (
                    <div key={t} className="aspv-news-pod"><Ph g={g}><Ico n="mic" s={24} /></Ph><b>{t}</b><small>{s}</small></div>
                ))}
            </div>
        </div>
    );
};

/* =====================================================================
   PODCASTS
   ===================================================================== */
const PodcastsScreen: React.FC<ScreenProps> = ({ now }) => {
    const [playing, setPlaying] = useState(false);
    const [ep, setEp] = useState(0);
    const episodes = [
        { t: 'كيف تبني محتوى ينتشر؟', c: 'سوالف iABS', d: '42 د', g: 'linear-gradient(135deg,#8e2de2,#4a00e0 60%,#00d2ff)', e: '🎙️' },
        { t: 'أسرار البث المباشر على كيك', c: 'استوديو 18', d: '55 د', g: 'linear-gradient(135deg,#0f2027,#11998e 60%,#53fc18)', e: '🎮' },
        { t: 'الرياض في 2030', c: 'بودكاست المدينة', d: '31 د', g: 'linear-gradient(135deg,#f7971e,#ffd200 65%,#ff512f)', e: '🏙️' },
        { t: 'تصميم الواجهات بالكود', c: 'iABS Tech', d: '28 د', g: 'linear-gradient(135deg,#1e3c72,#2a5298 60%,#00c6ff)', e: '💻' },
    ];
    const cur = episodes[ep];
    return (
        <div className="aspv-page" style={{ background: '#0d0a14', color: '#fff' }}>
            <div className="aspv-pod-top" style={{ paddingTop: 56 }}><div><small>استمع الآن</small><h1>Podcasts</h1></div><span><Ico n="search" s={21} /><Av name="AS" size={32} from="#9b4dff" to="#5e2bd9" /></span></div>
            <div className="aspv-pod-hero" style={{ background: cur.g }}>
                <Ph g="rgba(0,0,0,.18)" className="aspv-pod-cover"><span>{cur.e}</span></Ph>
                <div><small>حلقة جديدة</small><h2>{cur.t}</h2><p>{cur.c} · {cur.d}</p></div>
                <div className="aspv-pod-btns"><button onClick={() => setPlaying(p => !p)}><Ico n={playing ? 'pause' : 'play'} s={20} /> {playing ? 'إيقاف' : 'استمع'}</button><button className="ghost"><Ico n="plus" s={20} /></button></div>
            </div>
            <div className="aspv-pod-sec"><b>حلقات {cur.c}</b><span>الكل</span></div>
            <div className="aspv-pod-list">
                {episodes.map((e, i) => (
                    <button key={e.t} className={`aspv-pod-row${ep === i ? ' is-on' : ''}`} onClick={() => { setEp(i); setPlaying(true); }}>
                        <Ph g={e.g}><span>{e.e}</span></Ph>
                        <div><b>{e.t}</b><small>{e.c} · {e.d}</small></div>
                        <Ico n={ep === i && playing ? 'pause' : 'play'} s={17} />
                    </button>
                ))}
            </div>
            <div className="aspv-pod-sec"><b>فئات رائجة</b></div>
            <div className="aspv-pod-cats">{['أعمال', 'تقنية', 'رياضة', 'ثقافة', 'كوميدي', 'تاريخ'].map((c, i) => <span key={c} style={{ background: ['#3a1c71', '#0f4c5c', '#5f0f40', '#283618', '#7f4f24', '#1d3557'][i] }}>{c}</span>)}</div>
            <div className="aspv-pod-mini" style={{ paddingBottom: 84 }}>
                <Ph g={cur.g}><Ico n="mic" s={16} /></Ph>
                <div><b>{cur.t}</b><small>{cur.c}</small></div>
                <Ico n={playing ? 'pause' : 'play'} s={20} />
                <Ico n="download" s={19} />
            </div>
            <BottomNav dark bg="#1a1226" accent="#b06cff" items={[{ icon: 'home', label: 'استمع', active: true }, { icon: 'compass', label: 'تصفح' }, { icon: 'grid', label: 'المكتبة' }, { icon: 'search', label: 'بحث' }]} />
        </div>
    );
};

/* =====================================================================
   APP STORE
   ===================================================================== */
const AppStoreScreen: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'today' | 'games' | 'apps' | 'search'>('today');
    const [got, setGot] = useState<Record<string, boolean>>({});
    const groups = [
        { title: 'تطبيقات نحبها', ids: ['whatsapp', 'snapchat', 'tiktok', 'x', 'instagram', 'youtube'] },
        { title: 'أفضل التطبيقات السعودية', ids: ['hungerstation', 'jahez', 'stcpay', 'tawakkalna', 'absher', 'noon'] },
        { title: 'أدوات الذكاء الاصطناعي', ids: ['chatgpt', 'claude', 'gemini', 'notion', 'canva'] },
    ];
    return (
        <div className="aspv-page aspv-appstore" style={{ background: '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-as-top" style={{ paddingTop: 56 }}>
                <div><small>{fmtRiyadh(new Date(), { day: 'numeric', month: 'long' })}</small><h1>App Store</h1></div>
                <Av name="AS" size={34} from="#0a84ff" to="#5e5ce6" />
            </div>
            <div className="aspv-as-tabs">{([['today', 'اليوم'], ['games', 'ألعاب'], ['apps', 'تطبيقات'], ['search', 'بحث']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
            {tab === 'today' && (
                <>
                    <div className="aspv-as-feature">
                        <div className="aspv-as-feat-top"><small>تطبيق اليوم</small><span className="aspv-as-badge">اختيار المحررين</span></div>
                        <Ph g="linear-gradient(140deg,#0a0f24,#3b2a8f 48%,#ff2d55 110%)" className="aspv-as-feat-art">
                            <div className="aspv-as-feat-phone"><div><span>09:41</span><b>جوال أبو سعد</b></div></div>
                        </Ph>
                        <h2>جوال أبو سعد — تجربة آيفون 18 كاملة</h2>
                        <p>شاشة قفل ساحرة، خمس صفحات تطبيقات، ومركز تحكم كامل… كلها بين يديك.</p>
                        <div className="aspv-as-feat-foot"><span><Ico n="star" s={13} /> 4.9 · 12 ألف تقييم</span><button>احصل</button></div>
                    </div>
                    <div className="aspv-as-section"><b>قصة اليوم</b></div>
                    <div className="aspv-as-story"><span>🎨</span><div><small>قصة</small><b>كيف يغيّر التصميم الجيد حياتك اليومية؟</b><p>5 دقائق قراءة</p></div></div>
                </>
            )}
            {(tab === 'games' || tab === 'apps' || tab === 'search') && (
                <>
                    <div className="aspv-as-search"><Ico n="search" s={17} /><span>{tab === 'search' ? 'ابحث عن تطبيق أو لعبة' : tab === 'games' ? 'ألعاب رائجة' : 'أهم التطبيقات هذا الأسبوع'}</span><Ico n="mic" s={17} /></div>
                    {groups.map(g => (
                        <React.Fragment key={g.title}>
                            <div className="aspv-as-section"><b>{g.title}</b><span>عرض الكل</span></div>
                            <div className="aspv-as-list">
                                {g.ids.map(id => {
                                    const a = APPS[id]; if (!a) return null; const isGot = got[id];
                                    return (
                                        <div key={id} className="aspv-as-row">
                                            <AppIcon app={a} />
                                            <div><b>{a.name}</b><small>{a.keywords?.split(' ').slice(0, 3).join(' · ') || 'تطبيق مميز'}</small><span><Stars v="4.8" /> · مجاني</span></div>
                                            <button className={isGot ? 'is-got' : ''} onClick={() => setGot(v => ({ ...v, [id]: !v[id] }))}>{isGot ? 'فتح' : 'احصل'}</button>
                                        </div>
                                    );
                                })}
                            </div>
                        </React.Fragment>
                    ))}
                </>
            )}
            <BottomNav bg="#f9f9fb" accent="#0a84ff" items={[{ icon: 'today', label: 'اليوم', active: true }, { icon: 'grid', label: 'ألعاب' }, { icon: 'bag', label: 'تطبيقات' }, { icon: 'search', label: 'بحث' }]} />
        </div>
    );
};

/* =====================================================================
   HEALTH
   ===================================================================== */
const Ring: React.FC<{ size?: number; stroke?: number; pct: number; color: string; track?: string; children?: React.ReactNode }> = ({ size = 70, stroke = 8, pct, color, track = 'rgba(255,255,255,.12)', children }) => {
    const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
    return (
        <span className="aspv-ring" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, pct))} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></svg>
            {children && <span className="aspv-ring-in">{children}</span>}
        </span>
    );
};
const HealthScreen: React.FC<ScreenProps> = ({ now }) => (
    <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
        <div className="aspv-hl-top" style={{ paddingTop: 56 }}>
            <div><small>{fmtRiyadh(now, { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>الملخص</h1></div>
            <Av name="AS" size={36} from="#ff2d55" to="#ff375f" />
        </div>
        <div className="aspv-hl-card aspv-hl-rings">
            <div><small>نشاطك اليوم</small><h2>يوم رائع!</h2><p>أنجزت 82% من هدفك. استمر 👏</p></div>
            <div className="aspv-hl-rings-art">
                <Ring size={92} stroke={9} pct={0.82} color="#fa114f" /><Ring size={72} stroke={9} pct={0.64} color="#92e82a" /><Ring size={52} stroke={9} pct={0.48} color="#00e5ff" />
            </div>
            <div className="aspv-hl-legend"><span><i style={{ background: '#fa114f' }} />تحرك <b>420/500 سعرة</b></span><span><i style={{ background: '#92e82a' }} />تمرين <b>20/30 د</b></span><span><i style={{ background: '#00e5ff' }} />وقوف <b>9/12 س</b></span></div>
        </div>
        <div className="aspv-hl-grid">
            {[
                { t: 'الخطوات', v: '8,420', u: 'خطوة', c: '#ff9f0a', i: '🚶', sub: 'الهدف 10,000' },
                { t: 'معدل النبض', v: '72', u: 'نبضة/د', c: '#ff375f', i: '❤️', sub: 'المدى 58–104' },
                { t: 'النوم', v: '7س 12د', u: '', c: '#5e5ce6', i: '😴', sub: 'جودة جيدة' },
                { t: 'السعرات', v: '2,180', u: 'سعرة', c: '#30d158', i: '🔥', sub: 'نشطة: 640' },
            ].map(x => (
                <div key={x.t} className="aspv-hl-mini"><span style={{ background: `${x.c}22`, color: x.c }}>{x.i}</span><small>{x.t}</small><h3>{x.v} <em>{x.u}</em></h3><p>{x.sub}</p><div className="aspv-hl-bar" ><i style={{ background: x.c, width: '64%' }} /></div></div>
            ))}
        </div>
        <div className="aspv-hl-card aspv-hl-heart"><div><span className="aspv-hl-hic">❤️</span><div><small>تطبيق صحي · مستشفى iABS</small><b>معدل نبضك ضمن النطاق الطبيعي</b><p>آخر قراءة: {fmtEn(now, { hour: '2-digit', minute: '2-digit', hour12: false })}</p></div></div><Ico n="chevron" s={18} /></div>
        <div className="aspv-hl-card aspv-hl-steps"><div className="aspv-hl-sechead"><b>الخطوات — الأسبوع</b><span>8,420</span></div><div className="aspv-hl-bars">{[42, 68, 55, 82, 96, 61, 74].map((v, i) => <span key={i}><i style={{ height: `${v}%`, background: i === 4 ? '#ff9f0a' : 'rgba(255,159,10,.35)' }} /><em>{['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'][i]}</em></span>)}</div></div>
        <BottomNav dark bg="#111" accent="#ff375f" items={[{ icon: 'home', label: 'الملخص', active: true }, { icon: 'search', label: 'تصفح' }, { icon: 'send', label: 'شارك', }, { icon: 'user', label: 'الملف' }]} />
    </div>
);

/* =====================================================================
   SHORTCUTS
   ===================================================================== */
const ShortcutsScreen: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'all' | 'automation'>('all');
    const [ran, setRan] = useState<string | null>(null);
    const items = [
        { n: 'بث كيك السريع', d: 'يفتح كيك ويجهّز الإضاءة', e: '🎮', g: 'linear-gradient(135deg,#0f7a1c,#53fc18)', c: '#53fc18' },
        { n: 'وضع التصوير', d: 'يشغّل تركيز الكاميرا', e: '📸', g: 'linear-gradient(135deg,#1e3c72,#7b2ff7)', c: '#7b2ff7' },
        { n: 'اذكار الصباح', d: 'يعرض وردك اليومي', e: '📿', g: 'linear-gradient(135deg,#0f766e,#2dd4bf)', c: '#2dd4bf' },
        { n: 'روتين الرياض', d: 'طقس + طلبات + طريق', e: '🏙️', g: 'linear-gradient(135deg,#b45309,#fbbf24)', c: '#f59e0b' },
        { n: 'لاتقعد', d: 'تمرين سريع 7 دقائق', e: '🏃', g: 'linear-gradient(135deg,#9f1239,#fb7185)', c: '#fb7185' },
        { n: 'موسيقى العمل', d: 'يشغّل قائمة التركيز', e: '🎧', g: 'linear-gradient(135deg,#312e81,#818cf8)', c: '#818cf8' },
    ];
    const autos = [
        { n: 'عند الوصول للبيت', d: 'يشغّل الإضاءة الدافئة + واي فاي', e: '🏠', on: true },
        { n: 'عند بدء البث', d: 'وضع عدم الإزعاج + تركيز', e: '🔴', on: true },
        { n: 'الساعة 11 مساءً', d: 'وضع النوم + منبه', e: '🌙', on: false },
    ];
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-sc-top" style={{ paddingTop: 56 }}>
                <div><small>اختصاراتي</small><h1>Shortcuts</h1></div>
                <span><Ico n="plus" s={22} /><Ico n="more" s={21} /></span>
            </div>
            <div className="aspv-sc-tabs"><button className={tab === 'all' ? 'is-on' : ''} onClick={() => setTab('all')}>كل الاختصارات</button><button className={tab === 'automation' ? 'is-on' : ''} onClick={() => setTab('automation')}>الأتمتة</button></div>
            {tab === 'all' ? (
                <>
                    <div className="aspv-sc-search"><Ico n="search" s={17} /><span>بحث في الاختصارات</span><Ico n="mic" s={17} /></div>
                    <div className="aspv-sc-grid">
                        {items.map(it => (
                            <button key={it.n} className={`aspv-sc-card${ran === it.n ? ' is-ran' : ''}`} style={{ background: it.g }} onClick={() => { setRan(it.n); setTimeout(() => setRan(null), 1400); }}>
                                <span className="aspv-sc-emoji">{it.e}</span>
                                <b>{it.n}</b><small>{ran === it.n ? '✓ تم التشغيل' : it.d}</small>
                            </button>
                        ))}
                    </div>
                    <div className="aspv-sc-hint"><Ico n="star" s={16} /><span>اضغط على أي اختصار لتشغيله فوراً</span></div>
                </>
            ) : (
                <div className="aspv-sc-autos">
                    {autos.map((a, i) => <AutoRow key={a.n} {...a} />)}
                </div>
            )}
            {ran && <div className="aspv-sc-toast" style={{ bottom: 92 }}><Ico n="check" s={16} /> تم تشغيل اختصار «{ran}»</div>}
            <BottomNav bg="#fff" accent="#5e5ce6" items={[{ icon: 'grid', label: 'الاختصارات', active: true }, { icon: 'clock', label: 'الأتمتة' }, { icon: 'search', label: 'المكتبة' }]} />
        </div>
    );
};
/* =====================================================================
   MAIL / GMAIL
   ===================================================================== */
const MAILS = [
    { from: 'Kick', sub: 'تمت الموافقة على بثك القادم 🎉', prev: 'مرحباً iABS، تمت الموافقة على بث «جوال أبو سعد»…', time: '10:42', color: '#53fc18', ink: '#0b1a05', tag: 'الرئيسية', star: true, bold: true, body: 'مرحباً iABS،\n\nتمت الموافقة على بثك القادم «جوال أبو سعد — الكشف الكامل». يمكنك البدء في تجهيز المشهد وإشعار متابعيك الآن.\n\n• الوقت المقترح: 9:00 مساءً بتوقيت الرياض\n• الفئة: Just Chatting\n• المتوقعون: 1.2K\n\nبالتوفيق!\nفريق Kick' },
    { from: 'stc pay', sub: 'تمت عملية شراء بنجاح 💳', prev: 'تم خصم 86.50 ر.س من محفظتك لدى جاهز.', time: '09:15', color: '#6c2bd9', ink: '#fff', tag: 'الرئيسية', bold: true, body: 'مرحباً أبو سعد،\n\nتمت عملية شراء بنجاح\nالتاجر: جاهز\nالمبلغ: 86.50 ر.س\nالبطاقة: stc pay •••• 4821\n\nشكراً لاستخدامك stc pay.' },
    { from: 'App Store', sub: 'تطبيقك المفضل «Canva» متاح للتحديث', prev: 'إصدار جديد من Canva مع تحسينات في الأداء.', time: 'أمس', color: '#0a84ff', ink: '#fff', tag: 'العروض', bold: false, body: 'إصدار جديد من Canva متاح الآن.\n\nالجديد في هذا الإصدار:\n• أدوات تصميم أسرع\n• قوالب عربية جديدة\n• إصلاحات وتحسينات عامة' },
    { from: 'iABS Team', sub: 'خطة إطلاق «جوال أبو سعد» — النسخة النهائية', prev: 'مرفق جدول الحملة على منصات التواصل…', time: 'أمس', color: '#ff2d55', ink: '#fff', tag: 'الرئيسية', star: true, bold: false, body: 'فريق العمل،\n\nمرفق جدول الحملة النهائي لإطلاق قسم «جوال أبو سعد»:\n1. إطلاق الصفحة الرئيسية\n2. فيديو تشويقي على يوتيوب\n3. بث مباشر على كيك\n\nشكراً لجهودكم!' },
    { from: 'X', sub: 'أبو سعد، هناك 24 إشارة جديدة لك', prev: 'اقرأ ما يقوله الناس عنك على X…', time: 'أمس', color: '#000', ink: '#fff', tag: 'اجتماعي', bold: false, body: 'لديك 24 إشارة جديدة و 8 رسائل مباشرة على X.\n\nافتح التطبيق لمعرفة المزيد.' },
    { from: 'Noon', sub: 'طلبك #SA-82931 في الطريق 🚚', prev: 'يمكنك تتبع الشحنة من خلال حسابك.', time: 'أمس', color: '#feee00', ink: '#111', tag: 'العروض', bold: false, body: 'طلبك #SA-82931 في الطريق\n\nالمنتجات: سماعات لاسلكية\nالوصول المتوقع: اليوم قبل 9 مساءً\n\nشكراً لتسوقك مع نون.' },
];
const MailScreen: React.FC<ScreenProps> = ({ app }) => {
    const gmail = app.id === 'gmail';
    const [open, setOpen] = useState<number | null>(null);
    const [tag, setTag] = useState('الرئيسية');
    const [stars, setStars] = useState<Record<number, boolean>>({ 0: true, 3: true });
    const [unread, setUnread] = useState<Record<number, boolean>>({ 0: true, 1: true });
    const accent = gmail ? '#ea4335' : '#0a84ff';
    const list = MAILS.filter(m => m.tag === tag);
    if (open !== null) {
        const m = MAILS[open];
        return (
            <div className="aspv-page" style={{ background: '#fff', color: '#1c1c1e' }}>
                <div className="aspv-mail-detail-top" style={{ paddingTop: 56 }}>
                    <button onClick={() => setOpen(null)}><Ico n="back" s={22} /><span>الوارد</span></button>
                    <span><Ico n="trash" s={20} /><Ico n="mail" s={20} /><Ico n="more" s={20} /></span>
                </div>
                <div className="aspv-mail-detail">
                    <h2>{m.sub}</h2>
                    <div className="aspv-mail-from"><Av name={m.from.slice(0, 2)} size={40} from={m.color} to={m.color} /><div><b>{m.from}</b><small>إلى: أبو سعد</small></div><time>{m.time}</time></div>
                    <div className="aspv-mail-body">{m.body.split('\n').map((l, i) => <p key={i}>{l || '\u00A0'}</p>)}</div>
                </div>
                <div className="aspv-mail-detail-actions"><button onClick={() => setOpen(null)} style={{ background: accent, color: '#fff' }}><Ico n="back" s={17} /> رد</button><button><Ico n="send" s={17} /> إعادة توجيه</button></div>
            </div>
        );
    }
    return (
        <div className="aspv-page" style={{ background: gmail ? '#f6f8fc' : '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-mail-top" style={{ paddingTop: 56, background: gmail ? '#f6f8fc' : '#f2f2f7' }}>
                {gmail ? <b className="aspv-gmail-logo"><span style={{ color: '#4285f4' }}>G</span><span style={{ color: '#ea4335' }}>m</span><span style={{ color: '#fbbc04' }}>a</span><span style={{ color: '#4285f4' }}>i</span><span style={{ color: '#34a853' }}>l</span></b> : <div><small>أبو سعد</small><h1>البريد</h1></div>}
                <Av name="AS" size={34} from={gmail ? '#ea4335' : '#0a84ff'} to={gmail ? '#fbbc04' : '#5e5ce6'} />
            </div>
            <div className="aspv-mail-search"><Ico n="menu" s={19} style={{ opacity: 0.6 }} /><Ico n="search" s={18} /><span>بحث في البريد</span><Av name="AS" size={26} from={gmail ? '#ea4335' : '#0a84ff'} to={gmail ? '#fbbc04' : '#5e5ce6'} /></div>
            <div className="aspv-mail-chips">{['الرئيسية', 'اجتماعي', 'العروض'].map(t => <button key={t} className={tag === t ? 'is-on' : ''} style={tag === t ? (gmail ? { background: '#d3e3fd', color: '#041e49' } : { background: '#0a84ff', color: '#fff' }) : undefined} onClick={() => setTag(t)}>{t}{t === 'الرئيسية' ? ' 2' : ''}</button>)}</div>
            <div className="aspv-mail-list" style={{ background: gmail ? '#fff' : '#fff' }}>
                {list.map(m => {
                    const i = MAILS.indexOf(m);
                    const isUnread = unread[i];
                    return (
                        <div key={m.sub} className={`aspv-mail-row${isUnread ? ' is-unread' : ''}`} onClick={() => { setOpen(i); setUnread(u => ({ ...u, [i]: false })); }}>
                            <Av name={m.from.slice(0, 2)} size={42} from={m.color} to={m.color} />
                            <div className="aspv-mail-mid">
                                <div><b>{m.from}</b><time>{m.time}</time></div>
                                <strong>{m.sub}</strong>
                                <p>{m.prev}</p>
                            </div>
                            <button className={`aspv-mail-star${stars[i] ?? m.star ? ' is-on' : ''}`} onClick={e => { e.stopPropagation(); setStars(s => ({ ...s, [i]: !(s[i] ?? m.star) })); }}><Ico n="star" s={18} /></button>
                        </div>
                    );
                })}
            </div>
            <button className="aspv-fab" style={{ background: gmail ? '#c2e7ff' : accent, color: gmail ? '#001d35' : '#fff', right: 18, left: 'auto' }}><Ico n="edit" s={22} /></button>
            {gmail ? (
                <BottomNav bg="transparent" accent="#0a66c2" items={[{ icon: 'mail', label: 'البريد', active: true }, { icon: 'video', label: 'ميت' }]} />
            ) : null}
        </div>
    );
};

/* =====================================================================
   PHONE
   ===================================================================== */
const RECENTS = [
    { n: 'أبو سعد', t: 'اليوم 10:38', k: 'موبايل', g: ['#ff9966', '#ff5e62'], missed: false, out: true },
    { n: 'محمد', t: 'اليوم 09:12', k: 'موبايل', g: ['#43cea2', '#185a9d'], missed: true },
    { n: 'نورة', t: 'أمس 11:20', k: 'FaceTime', g: ['#ff5f9e', '#c9184a'] },
    { n: 'فريق iABS', t: 'أمس 08:05', k: 'موبايل', g: ['#8e2de2', '#4a00e0'], out: true },
    { n: 'خالد', t: 'أمس 06:47', k: 'موبايل', g: ['#f7971e', '#ffd200'], missed: true },
];
const PhoneScreen: React.FC<ScreenProps> = ({ now }) => {
    const [tab, setTab] = useState<'recents' | 'keypad' | 'contacts'>('keypad');
    const [num, setNum] = useState('');
    const [calling, setCalling] = useState(false);
    const [csec, setCsec] = useState(0);
    useEffect(() => { if (!calling) return; setCsec(0); const id = setInterval(() => setCsec(s => s + 1), 1000); return () => clearInterval(id); }, [calling]);
    const keys: [string, string][] = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
    const press = (k: string) => setNum(n => (n + k).slice(0, 16));
    const fmtNum = (n: string) => n.replace(/(\d{2})(\d{3})(\d{4})/, '$1 $2 $3');
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#111' }}>
            {calling && (
                <div className="aspv-call-overlay">
                    <div className="aspv-call-bg" />
                    <small>موبايل</small>
                    <h2>{num ? fmtNum(num) : 'أبو سعد'}</h2>
                    <p>{String(Math.floor(csec / 60)).padStart(2, '0')}:{String(csec % 60).padStart(2, '0')}</p>
                    <Av name={num ? 'AS' : 'أب'} size={96} from="#ff9966" to="#ff5e62" ring />
                    <div className="aspv-call-ctrls">
                        <span><i><Ico n="mic" s={22} /></i><em>كتم</em></span><span><i><Ico n="grid" s={22} /></i><em>مفاتيح</em></span><span><i><Ico n="volume" s={22} /></i><em>مكبر</em></span><span><i><Ico n="plus" s={22} /></i><em>إضافة</em></span>
                    </div>
                    <button className="aspv-call-end" onClick={() => setCalling(false)}><Ico n="phone" s={26} /></button>
                </div>
            )}
            <div className="aspv-phone-top" style={{ paddingTop: 56 }}>
                <h1>{tab === 'keypad' ? 'مفاتيح' : tab === 'recents' ? 'الأخيرة' : 'جهات الاتصال'}</h1>
                {tab === 'keypad' && <span><Ico n="plus" s={21} /><Ico n="edit" s={21} /></span>}
                {tab === 'recents' && <span><Ico n="edit" s={21} /></span>}
            </div>
            {tab === 'keypad' && (
                <>
                    <div className="aspv-phone-num"><span>{num ? fmtNum(num) : 'أدخل رقماً'}</span>{num && <button onClick={() => setNum(n => n.slice(0, -1))}><Ico n="close" s={15} /></button>}</div>
                    <div className="aspv-phone-pad">
                        {keys.map(([k, sub]) => <button key={k} onClick={() => press(k)}><b>{k}</b><small>{sub}</small></button>)}
                    </div>
                    <div className="aspv-phone-callrow">
                        <span />
                        <button className="aspv-phone-callbtn" onClick={() => setCalling(true)}><Ico n="phone" s={26} /></button>
                        <button className="aspv-phone-del" onClick={() => setNum('')}><Ico n="close" s={20} /></button>
                    </div>
                    <div className="aspv-phone-recentmini">
                        {RECENTS.slice(0, 2).map(r => <span key={r.n}><Ico n={r.missed ? 'phone' : 'phone'} s={14} style={r.missed ? { color: '#ff3b30' } : undefined} /><b>{r.n}</b><small>{r.t}</small></span>)}
                    </div>
                </>
            )}
            {tab === 'recents' && (
                <div className="aspv-phone-recents">
                    {RECENTS.map(r => (
                        <div key={r.n} className="aspv-phone-recent" onClick={() => { setNum('0551234567'); setCalling(true); }}>
                            <Av name={r.n.slice(0, 2)} size={42} from={r.g[0]} to={r.g[1]} />
                            <div><b style={r.missed ? { color: '#ff3b30' } : undefined}>{r.n} {r.out && <Ico n="phone" s={12} style={{ opacity: 0.5 }} />}</b><small>{r.k}</small></div>
                            <div className="aspv-phone-recent-end"><time style={r.missed ? { color: '#ff3b30' } : undefined}>{r.t}</time><Ico n="send" s={17} /></div>
                        </div>
                    ))}
                </div>
            )}
            {tab === 'contacts' && (
                <div className="aspv-phone-contacts">
                    <div className="aspv-phone-csearch"><Ico n="search" s={16} /><span>بحث</span></div>
                    {['أ', 'خ', 'ر', 'س', 'ف', 'م', 'ن'].map((l, i) => (
                        <div key={l}><b>{l}</b>{[['أمل', '055 221 8890'], ['أبو سعد', '055 123 4567'], ['خالد', '050 448 2210'], ['راكان', '053 987 4412'], ['سارة', '056 332 9011'], ['فهد', '054 889 0071'], ['محمد', '050 221 4432'], ['نورة', '058 119 2032']][i] && <span><Av name={(['أمل', 'أبو سعد', 'خالد', 'راكان', 'سارة', 'فهد', 'محمد', 'نورة'] as string[]).filter((_, j) => j % 7 === i || (i === 1 && j === 1))[0] || l} size={38} from={['#ff9966', '#43cea2', '#ff5f9e', '#8e2de2'][i % 4]} to={['#ff5e62', '#185a9d', '#c9184a', '#4a00e0'][i % 4]} /><em>{[['أمل', '055 221 8890'], ['أبو سعد', '055 123 4567'], ['خالد', '050 448 2210'], ['راكان', '053 987 4412'], ['سارة', '056 332 9011'], ['فهد', '054 889 0071'], ['محمد', '050 221 4432'], ['نورة', '058 119 2032']][i][0]}</em><small>{[['أمل', '055 221 8890'], ['أبو سعد', '055 123 4567'], ['خالد', '050 448 2210'], ['راكان', '053 987 4412'], ['سارة', '056 332 9011'], ['فهد', '054 889 0071'], ['محمد', '050 221 4432'], ['نورة', '058 119 2032']][i][1]}</small></span>}</div>
                    ))}
                </div>
            )}
            <div className="aspv-phone-tabs">
                {([['recents', 'الأخيرة', 'clock'], ['keypad', 'مفاتيح', 'grid'], ['contacts', 'جهات الاتصال', 'user']] as const).map(([k, l, ic]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><Ico n={ic} s={22} /><em>{l}</em></button>)}
            </div>
        </div>
    );
};

/* =====================================================================
   APPLE TV
   ===================================================================== */
const TVScreen: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState('الرئيسية');
    const rows = [
        { t: 'الأكثر مشاهدة', items: [['المهرب', 'فيلم · أكشن', 'linear-gradient(140deg,#1a0b2e,#7b2cbf 50%,#ff6d00)', '🎬'], ['ظلال الرياض', 'مسلسل · دراما', 'linear-gradient(140deg,#001d3d,#003566 55%,#ffc300)', '🌆'], ['المحيط', 'وثائقي', 'linear-gradient(140deg,#001427,#0077b6 55%,#00b4d8)', '🌊'], ['خط الطويل', 'كوميدي', 'linear-gradient(140deg,#3a0ca3,#7209b7 55%,#f72585)', '🤠']] },
        { t: 'Apple TV+', items: [['الأساس', 'مسلسل · 10 حلقات', 'linear-gradient(140deg,#0b090a,#660708 55%,#e5383b)', '🕵️'], ['نجم الشمال', 'مسلسل · تشويق', 'linear-gradient(140deg,#081c15,#1b4332 55%,#95d5b2)', '❄️'], ['ليلة القدر', 'فيلم قصير', 'linear-gradient(140deg,#10002b,#3c096c 55%,#e0aaff)', '🌙']] },
    ];
    return (
        <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
            <div className="aspv-tvtop" style={{ paddingTop: 56 }}>
                <b className="aspv-tv-logo"><AppleTV /> tv</b>
                <span><Ico n="search" s={21} /><Av name="AS" size={32} from="#ff9966" to="#ff5e62" /></span>
            </div>
            <div className="aspv-tv-tabs">{['الرئيسية', 'Apple TV+', 'أفلام', 'رياضة', 'أطفال'].map(t => <button key={t} className={tab === t ? 'is-on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
            <div className="aspv-tv-hero">
                <Ph g="linear-gradient(160deg,#0d1b2a,#1b263b 38%,#e63946 115%)">
                    <div className="aspv-tv-hero-art">🏎️</div>
                    <div className="aspv-tv-hero-txt"><small>فيلم Apple الأصلي</small><h2>خط النهاية</h2><p>سرعة، مجازفة، وحلم واحد لا يتوقف.</p><div><button className="play" style={{ background: '#fff', color: '#000' }}><Ico n="play" s={16} /> شاهد الآن</button><button className="ghost"><Ico n="plus" s={16} /> قائمتي</button></div></div>
                </Ph>
            </div>
            <div className="aspv-tv-upnext"><b>متابعة المشاهدة</b><div className="aspv-tv-upcard"><Ph g="linear-gradient(140deg,#03071e,#dc2f02 90%)"><span>🔥</span></Ph><div><b>الحرارة</b><small>الحلقة 4 · بقي 12 دقيقة</small><div className="aspv-tv-prog"><i style={{ width: '72%' }} /></div></div></div></div>
            {rows.map(r => (
                <React.Fragment key={r.t}>
                    <div className="aspv-tv-sec"><b>{r.t}</b><span>عرض الكل</span></div>
                    <div className="aspv-tv-row">{r.items.map(([n, d, g, e]) => <div key={n} className="aspv-tv-card"><Ph g={g}><span>{e}</span><i className="aspv-tv-new">جديد</i></Ph><b>{n}</b><small>{d}</small></div>)}</div>
                </React.Fragment>
            ))}
            <div style={{ height: 84 }} />
            <BottomNav dark bg="#0a0a0a" accent="#fff" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'play', label: 'Apple TV+' }, { icon: 'grid', label: 'المكتبة' }, { icon: 'search', label: 'بحث' }]} />
        </div>
    );
};
const AppleTV: React.FC = () => (
    <svg width="17" height="20" viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" /></svg>
);

/* =====================================================================
   VIDEO CALLS
   ===================================================================== */
const VideoCallScreen: React.FC<ScreenProps> = ({ app }) => {
    const variant = app.id === 'facetime' ? 'facetime' : app.id === 'zoom' ? 'zoom' : 'meet';
    const accent = variant === 'facetime' ? '#34c759' : variant === 'zoom' ? '#2d8cff' : '#00ac47';
    const [muted, setMuted] = useState(false);
    const [cam, setCam] = useState(true);
    const [sec, setSec] = useState(0);
    const [ended, setEnded] = useState(false);
    useEffect(() => { if (ended) return; const id = setInterval(() => setSec(s => s + 1), 1000); return () => clearInterval(id); }, [ended]);
    const people = [
        { n: 'أبو سعد', sub: 'أنت', g: 'linear-gradient(150deg,#ff9966,#ff5e62)', e: '🙂' },
        { n: 'محمد', sub: '', g: 'linear-gradient(150deg,#43cea2,#185a9d)', e: '🧔' },
        { n: 'نورة', sub: '', g: 'linear-gradient(150deg,#ff5f9e,#c9184a)', e: '👩' },
        { n: 'خالد', sub: '', g: 'linear-gradient(150deg,#f7971e,#ffd200)', e: '👨' },
    ];
    const mm = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    return (
        <div className="aspv-page aspv-vc" style={{ background: variant === 'facetime' ? '#0c0f0d' : variant === 'zoom' ? '#0b1220' : '#202124', color: '#fff' }}>
            <div className="aspv-vc-top" style={{ paddingTop: 56 }}>
                <span className={`aspv-vc-logo ${variant}`}>{variant === 'facetime' ? 'FaceTime' : variant === 'zoom' ? 'zoom' : 'Google Meet'}</span>
                <span className="aspv-vc-timer"><i /> {mm}</span>
                <Ico n="grid" s={20} />
            </div>
            <div className={`aspv-vc-grid n${people.length}`}>
                {people.map((p, i) => (
                    <div key={p.n} className={`aspv-vc-tile${i === 0 && variant === 'meet' ? ' is-self' : ''}`} style={{ background: p.g }}>
                        {i === 0 && !cam ? <div className="aspv-vc-camoff"><Ico n="video" s={26} /><span>الكاميرا مغلقة</span></div> : <span className="aspv-vc-face">{p.e}</span>}
                        <div className="aspv-vc-name">{i === 0 && muted ? <Ico n="mic" s={12} style={{ opacity: 0.8 }} /> : null}<span>{p.n}</span>{p.sub && <em> · {p.sub}</em>}</div>
                        {i === 1 && <span className="aspv-vc-speaking" style={{ borderColor: accent }} />}
                    </div>
                ))}
            </div>
            <div className="aspv-vc-bottom">
                <div className="aspv-vc-ctrls">
                    <button onClick={() => setMuted(m => !m)} className={muted ? 'is-off' : ''}><Ico n="mic" s={22} /><em>{muted ? 'إلغاء الكتم' : 'كتم'}</em></button>
                    <button onClick={() => setCam(c => !c)} className={!cam ? 'is-off' : ''}><Ico n="video" s={22} /><em>{cam ? 'إيقاف الفيديو' : 'تشغيل الفيديو'}</em></button>
                    <button><Ico n="user" s={22} /><em>مشاركة</em></button>
                    <button className="end" onClick={() => setEnded(true)}><Ico n="phone" s={24} /><em>إنهاء</em></button>
                </div>
            </div>
            {ended && (
                <div className="aspv-vc-ended">
                    <Av name="iA" size={66} from={app.brand} to={shadeHex(app.brand, 0.6)} />
                    <h2>انتهت المكالمة</h2>
                    <p>{app.name} · {mm}</p>
                    <button style={{ background: accent, color: variant === 'facetime' ? '#04220f' : '#fff' }} onClick={() => { setEnded(false); setSec(0); }}>إعادة الاتصال</button>
                </div>
            )}
        </div>
    );
};
export { ClockScreen, CalendarScreen, PhotosScreen, CameraScreen, StocksScreen, NewsScreen, PodcastsScreen, AppStoreScreen, HealthScreen, ShortcutsScreen, MailScreen, PhoneScreen, TVScreen, VideoCallScreen, WeatherScreen, CalculatorScreen, FilesScreen, VoiceMemosScreen, FitnessScreen, WalletScreen };

const AutoRow: React.FC<{ n: string; d: string; e: string; on: boolean }> = ({ n, d, e, on }) => {
    const [v, setV] = useState(on);
    return (
        <div className="aspv-sc-auto"><span>{e}</span><div><b>{n}</b><small>{d}</small></div><button className={`aspv-switch light${v ? ' is-on' : ''}`} onClick={() => setV(x => !x)} aria-label="تبديل"><i /></button></div>
    );
};
const shadeHex = (hex: string, f: number) => {
    const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return `rgb(${r},${g},${b})`;
};

/* =====================================================================
   WEATHER
   ===================================================================== */
const CITIES = [
    { n: 'الرياض', t: 31, c: 'مشمس', hi: 34, lo: 21, e: '☀️', wind: 12, hum: 18, g: 'linear-gradient(175deg,#1c5ba6 0%,#2e7dd1 42%,#f4a95a 100%)' },
    { n: 'مكة المكرمة', t: 34, c: 'صحو وحار', hi: 37, lo: 25, e: '🌤️', wind: 9, hum: 30, g: 'linear-gradient(175deg,#1d4e89 0%,#3b82c4 40%,#f6b26b 100%)' },
    { n: 'جدة', t: 29, c: 'غائم جزئياً', hi: 32, lo: 25, e: '⛅', wind: 18, hum: 64, g: 'linear-gradient(175deg,#335c81 0%,#6b9ac4 45%,#e8c49a 100%)' },
    { n: 'أبها', t: 19, c: 'أمطار خفيفة', hi: 22, lo: 13, e: '🌦️', wind: 14, hum: 72, g: 'linear-gradient(175deg,#243b55 0%,#4b6b8a 48%,#9fb8c8 100%)' },
];
const WeatherScreen: React.FC<ScreenProps> = ({ now }) => {
    const [ci, setCi] = useState(0);
    const [openList, setOpenList] = useState(false);
    const c = CITIES[ci];
    const hours = ['الآن', '11', '12', '1', '2', '3', '4', '5'];
    return (
        <div className="aspv-page aspv-wx" style={{ background: c.g, color: '#fff' }}>
            {openList && (
                <div className="aspv-wx-list">
                    <div className="aspv-wx-listhead"><b>الطقس</b><button onClick={() => setOpenList(false)}><Ico n="close" s={18} /></button></div>
                    {CITIES.map((x, i) => <button key={x.n} className={i === ci ? 'is-on' : ''} onClick={() => { setCi(i); setOpenList(false); }}><div><b>{x.n}</b><small>{x.c}</small></div><span>{x.t}° {x.e}</span></button>)}
                </div>
            )}
            <div className="aspv-wx-top" style={{ paddingTop: 58 }}>
                <button onClick={() => setOpenList(true)}><Ico n="search" s={19} /></button>
                <div style={{ textAlign: 'center' }}><b>{c.n}</b><small>{fmtEn(now, { hour: 'numeric', minute: '2-digit', hour12: true })}</small></div>
                <button onClick={() => setCi(i => (i + 1) % CITIES.length)}><Ico n="location" s={19} /></button>
            </div>
            <div className="aspv-wx-hero"><h2>{c.t}°</h2><b>{c.c}</b><p>العظمى {c.hi}° والصغرى {c.lo}°</p></div>
            <div className="aspv-wx-panel">
                <small>توقعات الساعة</small>
                <div className="aspv-wx-hours">
                    {hours.map((h, i) => <span key={h}><em>{h}</em><b>{['☀️', '☀️', '☀️', '🌤️', '🌤️', '☀️', '☀️', '🌙'][i]}</b><strong>{c.t + [0, 2, 3, 3, 2, 1, 0, -2][i]}°</strong></span>)}
                </div>
            </div>
            <div className="aspv-wx-panel">
                <small>توقعات 10 أيام</small>
                <div className="aspv-wx-days">
                    {['اليوم', 'الخميس', 'الجمعة', 'السبت', 'الأحد', 'الاثنين', 'الثلاثاء'].map((d, i) => (
                        <div key={d}><b>{d}</b><span>{['☀️', '☀️', '🌤️', '🌤️', '☀️', '☀️', '⛅'][i]}</span><em>{c.lo + (i % 3) - 1}°</em><i><u style={{ width: `${58 + (i * 7) % 28}%` }} /></i><strong>{c.hi + (i % 2) + Math.floor(i / 3)}°</strong></div>
                    ))}
                </div>
            </div>
            <div className="aspv-wx-tiles">
                <div><small>الرياح</small><b>{c.wind} كم/س</b><p>شمالية غربية</p></div>
                <div><small>الرطوبة</small><b>{c.hum}%</b><p>نقطة الندى 9°</p></div>
                <div><small>الأشعة فوق البنفسجية</small><b>7 مرتفع</b><p>استخدم واقي الشمس</p></div>
                <div><small>الرؤية</small><b>10 كم</b><p>واضحة تماماً</p></div>
            </div>
            <div className="aspv-wx-panel aspv-wx-sun"><div><small>الشروق</small><b>6:18</b></div><div className="aspv-wx-sunart"><i /></div><div><small>الغروب</small><b>17:02</b></div></div>
            <div style={{ height: 80 }} />
            <div className="aspv-wx-tabbar"><span><Ico n="map" s={21} /><em>الخريطة</em></span><span><Ico n="search" s={21} /><em>بحث</em></span><span><Ico n="grid" s={21} /><em>المدن</em></span></div>
        </div>
    );
};

/* =====================================================================
   CALCULATOR
   ===================================================================== */
const CalculatorScreen: React.FC<ScreenProps> = () => {
    const [disp, setDisp] = useState('0');
    const [acc, setAcc] = useState<number | null>(null);
    const [op, setOp] = useState<string | null>(null);
    const [fresh, setFresh] = useState(true);
    const [hist, setHist] = useState('');
    const fmt = (n: number) => { const s = String(parseFloat(n.toPrecision(11))); const [a, b] = s.split('.'); return Number(a).toLocaleString('en-US') + (b ? '.' + b : ''); };
    const calc = (a: number, b: number, o: string) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? (b === 0 ? NaN : a / b) : b;
    const digit = (d: string) => {
        if (fresh) { setDisp(d === '.' ? '0.' : d); setFresh(false); return; }
        if (d === '.' && disp.includes('.')) return;
        setDisp(disp === '0' && d !== '.' ? d : (disp.replace(/,/g, '') + d).slice(0, 12));
    };
    const operator = (o: string) => {
        const cur = Number(disp.replace(/,/g, ''));
        if (acc !== null && op && !fresh) { const r = calc(acc, cur, op); setAcc(r); setDisp(fmt(r)); } else { setAcc(cur); }
        setOp(o); setFresh(true); setHist(`${fmt(acc !== null && op && !fresh ? calc(acc, cur, op) : cur)} ${o}`);
    };
    const equals = () => {
        if (acc === null || !op) return; const cur = Number(disp.replace(/,/g, '')); const r = calc(acc, cur, op);
        setDisp(isNaN(r) ? 'خطأ' : fmt(r)); setHist(`${fmt(acc)} ${op} ${fmt(cur)} =`); setAcc(null); setOp(null); setFresh(true);
    };
    const clear = () => { setDisp('0'); setAcc(null); setOp(null); setFresh(true); setHist(''); };
    const neg = () => setDisp(d => d.startsWith('-') ? d.slice(1) : d === '0' ? d : '-' + d);
    const pct = () => setDisp(d => fmt(Number(d.replace(/,/g, '')) / 100));
    return (
        <div className="aspv-page aspv-calc" style={{ background: '#000', color: '#fff' }}>
            <div className="aspv-calc-display" style={{ paddingTop: 120 }}>
                <small>{hist}</small>
                <div className="aspv-calc-num" style={{ fontSize: disp.replace(/,/g, '').length > 8 ? 62 : 86 }}>{disp}</div>
            </div>
            <div className="aspv-calc-pad">
                {[['AC', 'gray'], ['+/−', 'gray'], ['%', 'gray'], ['÷', 'op'], ['7', 'num'], ['8', 'num'], ['9', 'num'], ['×', 'op'], ['4', 'num'], ['5', 'num'], ['6', 'num'], ['−', 'op'], ['1', 'num'], ['2', 'num'], ['3', 'num'], ['+', 'op'], ['0', 'num zero'], ['.', 'num'], ['=', 'op']].map(([k, cls]) => (
                    <button key={k} className={`aspv-calc-key ${cls}`} onClick={() => { if (k === 'AC') clear(); else if (k === '+/−') neg(); else if (k === '%') pct(); else if (k === '=') equals(); else if (['÷', '×', '−', '+'].includes(k)) operator(k); else digit(k); }}>{k === '+/−' ? <span>⁺∕₋</span> : k}</button>
                ))}
            </div>
        </div>
    );
};

/* =====================================================================
   FILES / DROPBOX
   ===================================================================== */
const FilesScreen: React.FC<ScreenProps> = ({ app }) => {
    const dropbox = app.id === 'dropbox';
    const [tab, setTab] = useState<'recents' | 'files' | 'shared'>('recents');
    const folders = [
        { n: 'مشروع جوال أبو سعد', c: '#0a84ff', e: '📁', count: '24 عنصر' }, { n: 'تصاميم iABS', c: '#af52de', e: '🎨', count: '18 عنصر' },
        { n: 'فيديوهات البث', c: '#ff3b30', e: '🎬', count: '9 عناصر' }, { n: 'مستندات', c: '#ff9500', e: '📄', count: '32 عنصر' },
    ];
    const files = [
        { n: 'خطة الإطلاق.pdf', s: '2.4 م.ب', d: 'اليوم 10:30', c: '#ff3b30', e: 'PDF' }, { n: 'واجهة-الرئيسية.fig', s: '18.2 م.ب', d: 'اليوم 09:12', c: '#a259ff', e: 'FIG' },
        { n: 'ميزانية-الحملة.xlsx', s: '1.1 م.ب', d: 'أمس 08:45', c: '#34c759', e: 'XLS' }, { n: 'عرض-المشروع.key', s: '12.8 م.ب', d: 'أمس 06:20', c: '#ff9500', e: 'KEY' },
        { n: 'أغنية-البث.mp3', s: '6.4 م.ب', d: 'أمس', c: '#af52de', e: 'MP3' },
    ];
    return (
        <div className="aspv-page" style={{ background: dropbox ? '#f5f8ff' : '#f2f2f7', color: '#111' }}>
            <div className="aspv-files-top" style={{ paddingTop: 56 }}>
                <div><small>{dropbox ? 'Dropbox' : 'تصفح'}</small><h1>{dropbox ? 'كل الملفات' : 'الملفات'}</h1></div>
                <span><Ico n="search" s={21} /><Ico n="more" s={21} /></span>
            </div>
            <div className="aspv-files-tabs">{([['recents', 'آخر العناصر'], ['files', 'تصفح'], ['shared', 'مشترك']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} style={tab === k ? { background: dropbox ? '#0061ff' : '#ff9500', color: '#fff' } : undefined} onClick={() => setTab(k)}>{l}</button>)}</div>
            {tab === 'recents' && (
                <>
                    <div className="aspv-files-storage"><div><b>{dropbox ? 'Dropbox Basic' : 'تخزين iCloud'}</b><span>32.4 جيجابايت من 50 جيجابايت</span></div><div className="aspv-files-bar"><i style={{ width: '64%', background: dropbox ? '#0061ff' : '#0a84ff' }} /></div></div>
                    <div className="aspv-files-sec"><b>آخر الملفات</b></div>
                    <div className="aspv-files-list">
                        {files.map(f => (
                            <div key={f.n} className="aspv-files-row"><span style={{ background: `${f.c}18`, color: f.c }}>{f.e}</span><div><b>{f.n}</b><small>{f.s} · {f.d}</small></div><Ico n="more" s={18} /></div>
                        ))}
                    </div>
                </>
            )}
            {tab === 'files' && (
                <>
                    <div className="aspv-files-sec"><b>المجلدات</b></div>
                    <div className="aspv-files-folders">{folders.map(f => <div key={f.n} className="aspv-files-folder"><span style={{ background: `${f.c}18`, color: f.c }}>{f.e}</span><b>{f.n}</b><small>{f.count}</small></div>)}</div>
                    <div className="aspv-files-sec"><b>ملفات</b></div>
                    <div className="aspv-files-list">{files.slice(0, 4).map(f => <div key={f.n} className="aspv-files-row"><span style={{ background: `${f.c}18`, color: f.c }}>{f.e}</span><div><b>{f.n}</b><small>{f.s} · {f.d}</small></div><Ico n="more" s={18} /></div>)}</div>
                </>
            )}
            {tab === 'shared' && (
                <div className="aspv-files-shared">
                    {[['فريق iABS', '4 أعضاء · 12 ملف', 'linear-gradient(135deg,#0a84ff,#5e5ce6)'], ['العائلة', '3 أعضاء · 24 صورة', 'linear-gradient(135deg,#ff9500,#ff375f)'], ['شركاء البث', '2 عضو · 6 ملفات', 'linear-gradient(135deg,#11998e,#38ef7d)']].map(([n, s, g]) => (
                        <div key={n} className="aspv-files-sharecard" style={{ background: g }}><Ico n="user" s={22} /><div><b>{n}</b><small>{s}</small></div><Ico n="chevron" s={18} /></div>
                    ))}
                </div>
            )}
            <BottomNav bg="#fff" accent={dropbox ? '#0061ff' : '#ff9500'} items={[{ icon: 'clock', label: 'آخر العناصر', active: true }, { icon: 'folder', label: 'تصفح' }, { icon: 'user', label: 'مشترك' }, { icon: 'search', label: 'بحث' }]} />
        </div>
    );
};

/* =====================================================================
   VOICE MEMOS
   ===================================================================== */
const VoiceMemosScreen: React.FC<ScreenProps> = () => {
    const [rec, setRec] = useState(false);
    const [sec, setSec] = useState(0);
    const [memos, setMemos] = useState([
        { t: 'فكرة بث — جوال أبو سعد', d: '00:42', when: 'اليوم 10:12', g: 'linear-gradient(90deg,#ff375f,#ff9f0a)' },
        { t: 'مقولة افتتاحية للبث', d: '00:18', when: 'أمس 09:40', g: 'linear-gradient(90deg,#5e5ce6,#0a84ff)' },
        { t: 'لحن البداية 🎵', d: '01:05', when: 'أمس 07:15', g: 'linear-gradient(90deg,#30d158,#ffd60a)' },
    ]);
    useEffect(() => { if (!rec) return; const id = setInterval(() => setSec(s => s + 1), 1000); return () => clearInterval(id); }, [rec]);
    const bars = [12, 26, 40, 22, 54, 68, 44, 30, 58, 74, 50, 34, 62, 80, 46, 24, 38, 60, 44, 28, 50, 70, 38, 20, 30, 52, 34, 18, 28, 44, 24, 14];
    return (
        <div className="aspv-page aspv-vm" style={{ background: '#111113', color: '#fff' }}>
            <div className="aspv-vm-top" style={{ paddingTop: 58 }}><div><small>التسجيلات</small><h1>المذكرات الصوتية</h1></div><span><Ico n="search" s={21} /><Ico n="settings" s={21} /></span></div>
            <div className="aspv-vm-wave">{bars.map((b, i) => <i key={i} style={{ height: `${rec ? 12 + ((i * 37 + sec * 13) % 78) : b}%` }} />)}</div>
            <div className="aspv-vm-stats"><span>{rec ? 'جارٍ التسجيل…' : 'اضغط للتسجيل'}</span><b>{String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}</b></div>
            <div className="aspv-vm-ctrls"><button><Ico n="more" s={22} /></button><button className={`aspv-vm-rec${rec ? ' is-on' : ''}`} onClick={() => { if (rec) { setMemos(m => [{ t: 'تسجيل جديد', d: `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`, when: 'الآن', g: 'linear-gradient(90deg,#ff375f,#ff9f0a)' }, ...m]); setSec(0); setRec(false); } else { setRec(true); setSec(0); } }}>{rec ? <i className="square" /> : <i />}</button><button><Ico n="edit" s={22} /></button></div>
            <div className="aspv-vm-list">
                {memos.map(m => (
                    <div key={m.t} className="aspv-vm-row"><div className="aspv-vm-cover" style={{ background: m.g }}><div>{bars.slice(0, 14).map((b, i) => <i key={i} style={{ height: `${b * 0.6}%` }} />)}</div></div><div><b>{m.t}</b><small>{m.d} · {m.when}</small></div><Ico n="play" s={19} /><Ico n="more" s={18} /></div>
                ))}
            </div>
        </div>
    );
};

/* =====================================================================
   FITNESS
   ===================================================================== */
const FitnessScreen: React.FC<ScreenProps> = ({ now }) => (
    <div className="aspv-page aspv-fit" style={{ background: '#000', color: '#fff' }}>
        <div className="aspv-fit-top" style={{ paddingTop: 56 }}><div><small>ملخص النشاط</small><h1>اللياقة</h1></div><Av name="AS" size={36} from="#fa2d55" to="#ff9f0a" /></div>
        <div className="aspv-fit-hero">
            <div className="aspv-fit-rings"><Ring size={118} stroke={12} pct={0.82} color="#fa114f" /><Ring size={90} stroke={12} pct={0.64} color="#92e82a" /><Ring size={62} stroke={12} pct={0.48} color="#00e5ff" /></div>
            <div><small>{fmtRiyadh(now, { weekday: 'long', day: 'numeric', month: 'long' })}</small><h2>استمر يا بطل 🔥</h2><p>أنجزت 82% من هدفك اليوم</p><div className="aspv-fit-legend"><span><i style={{ background: '#fa114f' }} />420/500 سعرة</span><span><i style={{ background: '#92e82a' }} />20/30 دقيقة</span><span><i style={{ background: '#00e5ff' }} />9/12 ساعة</span></div></div>
        </div>
        <div className="aspv-fit-sec"><b>تمرينات اليوم</b><span>عرض الكل</span></div>
        <div className="aspv-fit-cards">
            {[['مشي سريع', '32 دقيقة · 2.8 كم · 210 سعرة', '🚶', 'linear-gradient(135deg,#ff375f,#ff9f0a)'], ['تمارين وزن الجسم', '18 دقيقة · 140 سعرة', '💪', 'linear-gradient(135deg,#5e5ce6,#bf5af2)'], ['إطالة الصباح', '8 دقائق · 32 سعرة', '🧘', 'linear-gradient(135deg,#30d158,#64d2ff)']].map(([n, d, e, g]) => (
                <div key={n} className="aspv-fit-card"><span style={{ background: g }}>{e}</span><div><b>{n}</b><small>{d}</small></div><Ico n="chevron" s={17} /></div>
            ))}
        </div>
        <div className="aspv-fit-sec"><b>تحدي الشهر</b></div>
        <div className="aspv-fit-challenge" style={{ background: 'linear-gradient(135deg,#3a0ca3,#7209b7 55%,#f72585)' }}><div><small>تحدي نوفمبر</small><b>200 دقيقة نشاط</b><p>أنجزت 156 دقيقة — باقي 44 دقيقة</p></div><Ring size={62} stroke={7} pct={0.78} color="#fff"><b style={{ fontSize: 13 }}>78%</b></Ring></div>
        <BottomNav dark bg="#111" accent="#fa2d55" items={[{ icon: 'home', label: 'الملخص', active: true }, { icon: 'compass', label: 'التطبيقات' }, { icon: 'clock', label: 'السجل' }, { icon: 'user', label: 'مشاركة' }]} />
        <div style={{ height: 80 }} />
    </div>
);

/* =====================================================================
   WALLET
   ===================================================================== */
const WalletScreen: React.FC<ScreenProps> = ({ now }) => {
    const [card, setCard] = useState(1);
    const cards = [
        { n: 'Al Rajhi', l: 'mada', b: '•••• 4821', g: 'linear-gradient(135deg,#0b2a6b,#1f4e9c 55%,#f2b705)', c: '#f2b705' },
        { n: 'stc pay', l: 'stc pay', b: '•••• 9021', g: 'linear-gradient(135deg,#3d12cf,#6c2bd9 55%,#53fcb8)', c: '#53fcb8' },
        { n: 'SNB', l: 'mada', b: '•••• 1177', g: 'linear-gradient(135deg,#063b2a,#0d7a55 55%,#8fe3b0)', c: '#fff' },
    ];
    return (
        <div className="aspv-page" style={{ background: '#000', color: '#fff' }}>
            <div className="aspv-wl-top" style={{ paddingTop: 56 }}><div><small>محفظتي</small><h1>Wallet</h1></div><span><Ico n="plus" s={22} /><Ico n="more" s={21} /></span></div>
            <div className="aspv-wl-cards">
                {cards.map((c, i) => (
                    <div key={c.n} className={`aspv-wl-card${card === i ? ' is-on' : ''}`} style={{ background: c.g, top: 0, transform: `translateY(${i * 16}px) scale(${1 - (card === i ? 0 : 0.05)})` }} onClick={() => setCard(i)}>
                        <div className="aspv-wl-cardtop"><b>{c.n}</b><em>{c.l}</em></div>
                        <div className="aspv-wl-chip" />
                        <div className="aspv-wl-num">{c.b}</div>
                        <div className="aspv-wl-cardbot"><span>أبو سعد</span><span>12/29</span></div>
                    </div>
                ))}
            </div>
            <div className="aspv-wl-pay" style={{ marginTop: 88 }}>
                <div className="aspv-wl-ticket" style={{ background: 'linear-gradient(120deg,#1c1c1e,#2c2c2e)' }}><span>🎟️</span><div><small>تذكرة موسم الرياض</small><b>بوليفارد سيتي · 9:00 م</b></div><Ico n="chevron" s={18} /></div>
                <div className="aspv-wl-ticket" style={{ background: 'linear-gradient(120deg,#0a2540,#0d3b66)' }}><span>🎮</span><div><small>اشتراك كيك</small><b>iABS · متجدد شهرياً</b></div><Ico n="chevron" s={18} /></div>
            </div>
            <div className="aspv-wl-sec"><b>آخر العمليات</b><span>الكل</span></div>
            <div className="aspv-wl-tx">
                {[['☕', 'ستاربكس', 'اليوم · 10:24 ص', '-22.00'], ['🎮', 'كيك — اشتراك', 'أمس', '-45.00'], ['💸', 'تحويل من محمد', 'أمس', '+500.00'], ['🛒', 'نون', 'أمس', '-312.00']].map(([e, n, t, a]) => (
                    <div key={n} className="aspv-wl-txrow"><span>{e}</span><div><b>{n}</b><small>{t}</small></div><b style={{ color: a.startsWith('+') ? '#30d158' : '#fff' }}>{a} ر.س</b></div>
                ))}
            </div>
            <div style={{ height: 90 }} />
            <BottomNav dark bg="#111" accent="#0a84ff" items={[{ icon: 'wallet', label: 'المحفظة', active: true }, { icon: 'plus', label: 'إضافة' }, { icon: 'clock', label: 'السجل' }]} />
        </div>
    );
};

