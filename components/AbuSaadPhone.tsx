import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APPS, ALL_APP_LIST, PAGE_APPS, DOCK_APPS, PAGE_LABELS, AppDef, AppIcon } from './abuSaad/apps';
import { AppScreen } from './abuSaad/AppScreen';
import { Ico } from './abuSaad/AppScreens';
import { VirtualKeyboard } from './abuSaad/VirtualKeyboard';
import { useAlarmWatcher, useRinging, stopRinging, snoozeRinging, triggerTestAlarm, installAudioUnlock } from './abuSaad/alarms';
import { generateIncomingWaPush, playWaNotifSound, setPendingWaChat, type WaPushItem } from './abuSaad/page2/p2-wa-ai';
import GameCall, { type GameCallMode, type GameCallReason } from './abuSaad/game/GameCall';
import './AbuSaadPhone.css';

const VIEW_W = 390;
const VIEW_H = 844;
const DEVICE_W = 414;
const DEVICE_H = 868;
const MAX_PAGE = PAGE_APPS.length - 1;
const TZ = 'Asia/Riyadh';

/* مكالمة شونق: ترن مرة واحدة لكل نسخة/تحديث — أي تحديث جديد يصفّر الجوال ويعيد اتصال شونق */
declare const __APP_BUILD_ID__: string | undefined;
const APP_BUILD_ID = (() => {
    try {
        // في التطوير كل تحميل/تحديث HMR يعتبر نسخة جديدة عشان الجوال يترست
        if (import.meta.env.DEV) return `dev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        return typeof __APP_BUILD_ID__ !== 'undefined' ? String(__APP_BUILD_ID__) : 'prod';
    } catch {
        return 'prod';
    }
})();
const SHONG_RANG_KEY = 'iabs-abu-saad-shong-rang-v2';
const shongAlreadyRang = () => {
    try { return window.localStorage.getItem(SHONG_RANG_KEY) === APP_BUILD_ID; } catch { return false; }
};
const markShongRang = () => {
    try { window.localStorage.setItem(SHONG_RANG_KEY, APP_BUILD_ID); } catch { /* ignore */ }
};
const clearShongRang = () => {
    try { window.localStorage.removeItem(SHONG_RANG_KEY); } catch { /* ignore */ }
};

type PrayerState = { fajr: string; dhuhr: string; asr: string; maghrib: string; isha: string };
const PRAYER_ITEMS: { key: keyof PrayerState; label: string }[] = [
    { key: 'fajr', label: 'الفجر' },
    { key: 'dhuhr', label: 'الظهر' },
    { key: 'asr', label: 'العصر' },
    { key: 'maghrib', label: 'المغرب' },
    { key: 'isha', label: 'العشاء' },
];

/* مواقيت صلاة الرياض (أم القرى) — حساب محلي دقيق بخطوط الطول/العرض يعمل حتى بدون إنترنت:
   الفجر 18.5°، العشاء بعد المغرب بـ 90 دقيقة، العصر (مذهب الشافعي) */
function calcRiyadhPrayerTimes(now = new Date()): PrayerState {
    const LAT = 24.7136, LNG = 46.6753, TZ = 3;
    const rad = (d: number) => d * Math.PI / 180;
    const deg = (r: number) => r * 180 / Math.PI;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
    const get = (t: string) => Number(parts.find(p => p.type === t)?.value || 0);
    const jd = Date.UTC(get('year'), get('month') - 1, get('day')) / 86400000 + 2440587.5;
    const d = jd - 2451545;
    const g = rad((357.529 + 0.98560028 * d) % 360);
    const q = (280.459 + 0.98564736 * d) % 360;
    const L = rad((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360);
    const e = rad(23.439 - 0.00000036 * d);
    const dec = Math.asin(Math.sin(e) * Math.sin(L));
    const ra = deg(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L))) / 15;
    const eqT = (((q / 15 - ra + 12) % 24) + 24) % 24 - 12;
    const noon = 12 + TZ - LNG / 15 - eqT;
    const hourAngle = (alt: number) => deg(Math.acos((Math.sin(rad(alt)) - Math.sin(rad(LAT)) * Math.sin(dec)) / (Math.cos(rad(LAT)) * Math.cos(dec)))) / 15;
    const asrAlt = deg(Math.atan(1 / (1 + Math.tan(Math.abs(rad(LAT) - dec)))));
    const asr = noon + hourAngle(asrAlt);
    const maghrib = noon + hourAngle(-0.833);
    const fmt = (h: number) => {
        let m = Math.round(h * 60); m = ((m % 1440) + 1440) % 1440;
        return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    };
    return { fajr: fmt(noon - hourAngle(-18.5)), dhuhr: fmt(noon), asr: fmt(asr), maghrib: fmt(maghrib), isha: fmt(maghrib + 1.5) };
}

const fmtTime = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);

const fmtLockDate = (d: Date) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
const to12 = (t: string) => {
    const [hRaw, m] = t.split(':').map(Number);
    const h = Number.isFinite(hRaw) ? hRaw : 12;
    return { h: String(h % 12 || 12), m: String(Number.isFinite(m) ? m : 0).padStart(2, '0'), ap: h < 12 ? 'ص' : 'م' };
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ============================ tiny status glyphs ============================ */
const SignalGlyph: React.FC<{ off?: boolean }> = ({ off }) => (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" style={off ? { opacity: 0.32 } : undefined} aria-hidden="true">
        <rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="6" width="3" height="6" rx="1" /><rect x="10" y="3.5" width="3" height="8.5" rx="1" /><rect x="15" y="1" width="3" height="11" rx="1" />
    </svg>
);
const PlaneGlyph: React.FC = () => (
    <svg width="15" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
);
const WifiGlyph: React.FC = () => (
    <svg width="17" height="13" viewBox="0 0 24 18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
        <path d="M2.5 6.5a14 14 0 0 1 19 0" /><path d="M6 10.2a9 9 0 0 1 12 0" /><path d="M9.4 13.8a4.2 4.2 0 0 1 5.2 0" /><circle cx="12" cy="17" r="1.2" fill="currentColor" stroke="none" />
    </svg>
);
const BatteryGlyph: React.FC<{ pct: number }> = ({ pct }) => (
    <svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true">
        <rect x="0.8" y="0.8" width="23" height="12.4" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
        <rect x="2.6" y="2.6" width={Math.max(1.5, 19.4 * clamp(pct, 0, 100) / 100)} height="8.8" rx="2.2" fill="currentColor" />
        <path d="M25.6 4.6c1.2.3 1.9 1.2 1.9 2.4s-.7 2.1-1.9 2.4z" fill="currentColor" fillOpacity="0.55" />
    </svg>
);

/* ============================ mini battery ring ============================ */
const MiniRing: React.FC<{ pct: number; color: string; size?: number }> = ({ pct, color, size = 24 }) => {
    const r = (size - 4) / 2; const c = 2 * Math.PI * r;
    return (
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="2.6" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - clamp(pct, 0, 100) / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        </svg>
    );
};

/* ============================ home screen pieces ============================ */
const AppBadge: React.FC<{ app: AppDef }> = ({ app }) => app.badge ? <span className="asp-app-badge">{app.badge}</span> : null;

const HomeApp: React.FC<{ app: AppDef; now: Date; onOpen: (id: string, ev: React.MouseEvent | React.PointerEvent) => void }> = React.memo(({ app, now, onOpen }) => (
    <button className="asp-app" onClick={(e) => onOpen(app.id, e)} aria-label={`فتح ${app.name}`} title={app.ar || app.name}>
        <span className="asp-app-icon"><AppIcon app={app} now={now} /><AppBadge app={app} /></span>
        <span className="asp-app-label" dir="auto">{app.ar || app.name}</span>
    </button>
));
HomeApp.displayName = 'HomeApp';

const DockApp: React.FC<{ app: AppDef; now: Date; onOpen: (id: string, ev: React.MouseEvent | React.PointerEvent) => void }> = React.memo(({ app, now, onOpen }) => (
    <button className="asp-dock-app" onClick={(e) => onOpen(app.id, e)} aria-label={`فتح ${app.name}`}>
        <span className="asp-app-icon"><AppIcon app={app} now={now} /><AppBadge app={app} /></span>
    </button>
));
DockApp.displayName = 'DockApp';

const BatteriesWidget: React.FC<{ now: Date }> = ({ now }) => {
    const devices: { name: string; pct: number; color: string }[] = [
        { name: 'iPhone 18 Pro', pct: 100, color: '#ffffff' },
        { name: 'Apple Watch', pct: 64, color: '#30d158' },
        { name: 'AirPods Pro', pct: 47, color: '#ffd60a' },
    ];
    return (
        <div className="asp-widget asp-bat-widget">
            <div className="asp-bat-head">
                <span className="asp-bat-title"><i className="asp-bat-glyph"><b /></i> البطاريات</span>
                <em>100%</em>
            </div>
            <div className="asp-bat-rows">
                {devices.map(d => (
                    <div key={d.name} className="asp-bat-row">
                        <MiniRing pct={d.pct} color={d.color} size={20} />
                        <b>{d.name}</b>
                        <em>{d.pct}%</em>
                    </div>
                ))}
            </div>
            <div className="asp-bat-foot"><span>{fmtTime(now)}</span><i>iPhone 18 Pro</i></div>
        </div>
    );
};

/* ============================ lock screen ============================ */
const LockScreen: React.FC<{
    now: Date; timeHM: string; mode: 'lock' | 'home'; dragY: number; flashlight: boolean; prayer: PrayerState;
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void; onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void; onPointerCancel: () => void;
    onTorch: () => void; onCamera: (e: React.MouseEvent) => void;
}> = ({ now, timeHM, mode, dragY, flashlight, prayer, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onTorch, onCamera }) => {
    const dragging = dragY !== 0 && mode === 'lock';
    const [hhRaw, mm] = timeHM.split(':');
    const hh24 = Number(hhRaw);
    const clock = timeHM;
    const nowMin = (Number.isFinite(hh24) ? hh24 : 0) * 60 + (Number(mm) || 0);
    const nextIdx = PRAYER_ITEMS.findIndex(p => { const [h, m] = prayer[p.key].split(':').map(Number); return h * 60 + m > nowMin; });
    const nextKey = PRAYER_ITEMS[nextIdx >= 0 ? nextIdx : 0].key;
    const prayerAria = `مواقيت الصلاة في الرياض، السعودية — ${PRAYER_ITEMS.map(p => `${p.label} ${to12(prayer[p.key]).h}:${to12(prayer[p.key]).m} ${to12(prayer[p.key]).ap}`).join('، ')}`;
    return (
        <div
            className={`asp-layer asp-lock ${mode === 'lock' ? 'is-active' : 'is-gone'}${flashlight ? ' is-torch' : ''}`}
            style={mode === 'lock' ? { transform: `translate3d(0, ${dragY}px, 0)`, opacity: 1 - clamp(Math.abs(Math.min(dragY, 0)) / 1100, 0, 0.45), transition: dragging ? 'none' : 'transform .52s cubic-bezier(.2,.86,.26,1), opacity .4s ease' } : undefined}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerCancel}
            aria-hidden={mode !== 'lock'}
        >
            <div className="asp-lock-bg" aria-hidden="true">
                <img className="asp-lock-wall" src="/abu-saad/lock-bg.jpg" alt="" draggable={false} />
                <i className="asp-lock-grain" />
            </div>
            <div className="asp-lock-content">
                <span className="asp-lock-carrier">stc ksa</span>
                <div className="asp-lock-date">{fmtLockDate(now)}</div>
                <div className="asp-lock-clock" aria-label={`الوقت الآن ${timeHM} بتوقيت الرياض`}>{clock}</div>
                <div className="asp-lock-widgets">
                    <div className="asp-lock-w asp-lock-dua-card" role="img" aria-label="رَبِّ اغْفِرْ لِي">
                        <img className="asp-lock-dua" src="/abu-saad/dua.png" alt="رَبِّ اغْفِرْ لِي" draggable={false} />
                    </div>
                    <div className="asp-lock-w asp-lock-prayer-card" role="group" aria-label={prayerAria} data-city="الرياض" data-country="السعودية">
                        <div className="asp-lock-w-head">
                            <span className="asp-lock-prayer-title"><Ico n="moon" s={12} filled /><span>مواقيت الصلاة</span></span>
                            <span className="asp-lock-prayer-city"><i aria-hidden="true" />السعودية · الرياض</span>
                        </div>
                        <div className="asp-lock-prayer-grid">
                            {PRAYER_ITEMS.map(p => (
                                <div key={p.key} className={`asp-lock-prayer${p.key === nextKey ? ' is-next' : ''}`} data-prayer={p.key}>
                                    <em>{p.label}</em>
                                    <b>{prayer[p.key]}</b>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="asp-lock-bottom">
                    <button className={`asp-lock-round${flashlight ? ' is-on' : ''}`} onClick={(e) => { e.stopPropagation(); onTorch(); }} aria-label="تشغيل الكشاف" aria-pressed={flashlight}>
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateY(1.6px)' }} aria-hidden="true">
                            <path fillRule="evenodd" clipRule="evenodd" d="M9.3 2.5h5.4c.8 0 1.4.6 1.4 1.4v1.7c0 .6-.3 1.1-.9 1.5l-.8.6v11.2c0 1.4-1.1 2.6-2.6 2.6h-.4c-1.4 0-2.6-1.1-2.6-2.6V7.7l-.8-.6c-.6-.4-.9-.9-.9-1.5V3.9c0-.8.6-1.4 1.4-1.4ZM12 4a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z" />
                        </svg>
                    </button>
                    <button className="asp-lock-round" onClick={(e) => { e.stopPropagation(); onCamera(e); }} aria-label="فتح الكاميرا">
                        <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" style={{ transform: 'translateY(2.4px)' }} aria-hidden="true">
                            <path fillRule="evenodd" clipRule="evenodd" d="M8.9 5.6 10 4.1c.3-.4.7-.6 1.2-.6h1.6c.5 0 .9.2 1.2.6l1.1 1.5h3.8c1.2 0 2.1.9 2.1 2.1v9.6c0 1.2-.9 2.1-2.1 2.1H4.1c-1.2 0-2.1-.9-2.1-2.1V7.7c0-1.2.9-2.1 2.1-2.1h4.8ZM12 8.8a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Zm0 1.8a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z" />
                        </svg>
                    </button>
                </div>
                <div className="asp-lock-hint" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
                    <span>اسحب للأعلى للفتح</span>
                </div>
            </div>
        </div>
    );
};

/* ============================ control center ============================ */
type FocusMode = 'none' | 'dnd' | 'work' | 'home' | 'gaming';
const FOCUS_MODES: { id: Exclude<FocusMode, 'none'>; emoji: string; label: string }[] = [
    { id: 'dnd', emoji: '🌙', label: 'عدم الإزعاج' },
    { id: 'work', emoji: '💼', label: 'العمل' },
    { id: 'home', emoji: '🏠', label: 'المنزل' },
    { id: 'gaming', emoji: '🎮', label: 'الألعاب' },
];
const CC_TRACKS = [
    { title: 'طاقة البث', artist: 'iABS · 2026', grad: 'linear-gradient(140deg, #ff2d55, #ff9500 55%, #ffd60a)', emoji: '🎧' },
    { title: 'ليالي الرياض', artist: 'iABS Studio', grad: 'linear-gradient(140deg, #5e5ce6, #0a84ff 60%, #64d2ff)', emoji: '🌃' },
    { title: 'أجواء الخليج', artist: 'Chill Mix', grad: 'linear-gradient(140deg, #30d158, #00c7be 60%, #5ac8fa)', emoji: '🎵' },
    { title: 'سهرة الخميس', artist: 'Lo-Fi Beats', grad: 'linear-gradient(140deg, #bf5af2, #ff375f 60%, #ff9f0a)', emoji: '✨' },
];

type CCProps = {
    onClose: () => void;
    onLockPhone: () => void;
    brightness: number; setBrightness: (v: number) => void;
    volume: number; setVolume: (v: number) => void;
    wifi: boolean; setWifi: (v: boolean) => void;
    cellular: boolean; setCellular: (v: boolean) => void;
    bt: boolean; setBt: (v: boolean) => void;
    air: boolean; setAir: (v: boolean) => void;
    focus: FocusMode; setFocus: (v: FocusMode) => void;
    rotationLock: boolean; setRotationLock: (v: boolean) => void;
    flashlight: boolean; onTorch: () => void;
    onOpenApp: (id: string) => void;
    playing: boolean; setPlaying: (v: boolean) => void;
    trackIdx: number; setTrackIdx: (v: number) => void;
};
const Slider: React.FC<{ value: number; onChange: (v: number) => void; icon: string; label: string }> = ({ value, onChange, icon, label }) => {
    const [active, setActive] = useState(false);
    const upd = (e: React.PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); onChange(clamp((r.bottom - e.clientY) / r.height, 0.04, 1)); };
    const pct = Math.round(value * 100);
    return (
        <div className={`asp-cc-mod asp-cc-slider${active ? ' is-dragging' : ''}`} role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setActive(true); upd(e); }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) upd(e); }}
            onPointerUp={() => setActive(false)}
            onPointerCancel={() => setActive(false)}>
            <div className="asp-cc-slider-fill" style={{ height: `${value * 100}%` }} />
            <span className="asp-cc-slider-pct">{pct}%</span>
            <span className="asp-cc-slider-ic">
                {icon === 'volume' && pct <= 6
                    ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></svg>
                    : <Ico n={icon} s={22} filled={icon === 'flash'} />}
            </span>
        </div>
    );
};
const ControlCenter: React.FC<CCProps> = (p) => {
    const track = CC_TRACKS[p.trackIdx % CC_TRACKS.length];
    const activeFocus = FOCUS_MODES.find(f => f.id === p.focus);
    const netLabel = p.air ? 'وضع الطيران' : p.wifi ? 'Wi-Fi متصل' : p.cellular ? '5G متصل' : 'لا يوجد اتصال';
    const netDot = p.air ? '#ff9f0a' : p.wifi ? '#0a84ff' : p.cellular ? '#30d158' : '#ff453a';

    return (
        <div className="asp-cc" role="dialog" aria-label="مركز التحكم">
            <div className="asp-cc-head">
                <div className="asp-cc-head-title">
                    <span>مركز التحكم</span>
                    <span className="asp-cc-net-pill"><i style={{ background: netDot }} />{netLabel}</span>
                </div>
                <div className="asp-cc-head-actions">
                    <button onClick={p.onLockPhone} aria-label="قفل الشاشة" title="قفل الشاشة">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04" /></svg>
                    </button>
                    <button onClick={p.onClose} aria-label="إغلاق مركز التحكم" title="إغلاق"><Ico n="close" s={14} /></button>
                </div>
            </div>

            <div className="asp-cc-grid">
                <div className="asp-cc-mod asp-cc-conn">
                    <div className="asp-cc-conn-title">
                        <span>الشبكات</span>
                        <em>{p.air ? 'AIR' : p.cellular ? 'iABS 5G' : 'OFF'}</em>
                    </div>
                    <div className="asp-cc-conn-grid">
                        <button className={p.air ? 'is-on orange' : ''} onClick={() => p.setAir(!p.air)} aria-label="وضع الطيران" aria-pressed={p.air} title="وضع الطيران">
                            <Ico n="plane" s={19} filled />
                        </button>
                        <button className={!p.air && p.cellular ? 'is-on green' : ''} onClick={() => { if (p.air) { p.setAir(false); p.setCellular(true); } else p.setCellular(!p.cellular); }} aria-label="بيانات الجوال" aria-pressed={!p.air && p.cellular} title="بيانات الجوال">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="14" width="3" height="6" rx="1" /><rect x="8" y="10" width="3" height="10" rx="1" /><rect x="13" y="6" width="3" height="14" rx="1" /><rect x="18" y="3" width="3" height="17" rx="1" /></svg>
                        </button>
                        <button className={!p.air && p.wifi ? 'is-on blue' : ''} onClick={() => { if (p.air) { p.setAir(false); p.setWifi(true); } else p.setWifi(!p.wifi); }} aria-label="Wi-Fi" aria-pressed={!p.air && p.wifi} title="Wi-Fi">
                            <Ico n="wifi" s={19} />
                        </button>
                        <button className={!p.air && p.bt ? 'is-on blue' : ''} onClick={() => p.setBt(!p.bt)} aria-label="Bluetooth" aria-pressed={!p.air && p.bt} title="Bluetooth">
                            <Ico n="bluetooth" s={19} />
                        </button>
                    </div>
                    <div className="asp-cc-conn-links">
                        <span>{p.air ? 'وضع الطيران مفعّل' : (!p.wifi && !p.cellular) ? 'الإنترنت مغلق' : p.bt ? 'Bluetooth متصل' : 'Bluetooth متوقف'}</span>
                    </div>
                </div>

                <div className="asp-cc-mod asp-cc-music">
                    <div className="asp-cc-music-top">
                        <div className="asp-cc-music-art" style={{ background: track.grad }}><span>{track.emoji}</span></div>
                        <div className={`asp-cc-eq${p.playing && p.volume > 0.06 ? ' is-playing' : ''}`} aria-hidden="true">
                            <i /><i /><i />
                        </div>
                    </div>
                    <div className="asp-cc-music-info">
                        <small>{p.playing ? 'قيد التشغيل' : 'متوقف مؤقتاً'}</small>
                        <b>{track.title}</b>
                        <em>{track.artist}</em>
                    </div>
                    <div className="asp-cc-music-ctrls">
                        <button onClick={() => p.setTrackIdx((p.trackIdx - 1 + CC_TRACKS.length) % CC_TRACKS.length)} aria-label="السابق"><Ico n="play" s={16} style={{ transform: 'scaleX(-1)' }} /></button>
                        <button className="main" onClick={() => p.setPlaying(!p.playing)} aria-label={p.playing ? 'إيقاف مؤقت' : 'تشغيل'}><Ico n={p.playing ? 'pause' : 'play'} s={18} /></button>
                        <button onClick={() => p.setTrackIdx((p.trackIdx + 1) % CC_TRACKS.length)} aria-label="التالي"><Ico n="play" s={16} /></button>
                    </div>
                </div>

                <button className={`asp-cc-mod asp-cc-toggle${p.rotationLock ? ' is-on red' : ''}`} onClick={() => p.setRotationLock(!p.rotationLock)} aria-pressed={p.rotationLock} aria-label="قفل الاتجاه">
                    <Ico n="lock" s={20} />
                    <span>قفل الاتجاه</span>
                </button>

                <button className={`asp-cc-mod asp-cc-toggle${p.focus !== 'none' ? ' is-on' : ''}`} onClick={() => p.setFocus(p.focus === 'none' ? 'dnd' : 'none')} aria-pressed={p.focus !== 'none'}>
                    <Ico n="moon" s={20} />
                    <span>{activeFocus ? activeFocus.label : 'التركيز'}</span>
                </button>

                <Slider value={p.volume} onChange={p.setVolume} icon="volume" label="مستوى الصوت" />
                <Slider value={p.brightness} onChange={p.setBrightness} icon="sun" label="السطوع" />

                <div className="asp-cc-mod asp-cc-focus">
                    <div>
                        <small>{activeFocus ? 'وضع التركيز النشط' : 'وضع التركيز'}</small>
                        <b>{activeFocus ? `${activeFocus.emoji} ${activeFocus.label}` : 'اختر وضعاً'}</b>
                    </div>
                    <div className="asp-cc-focus-pills">
                        {FOCUS_MODES.map(m => (
                            <button key={m.id} className={p.focus === m.id ? 'is-on' : ''} onClick={() => p.setFocus(p.focus === m.id ? 'none' : m.id)} aria-label={m.label} title={m.label}>
                                {m.emoji}
                            </button>
                        ))}
                    </div>
                </div>

                <button className={`asp-cc-mod asp-cc-mini${p.flashlight ? ' is-on yellow' : ''}`} onClick={p.onTorch} aria-pressed={p.flashlight}>
                    <Ico n="flash" s={20} filled /><span>الكشاف</span>
                </button>
                <button className="asp-cc-mod asp-cc-mini" onClick={() => p.onOpenApp('camera')}>
                    <Ico n="camera" s={20} /><span>الكاميرا</span>
                </button>
                <button className="asp-cc-mod asp-cc-mini" onClick={() => p.onOpenApp('calculator')}>
                    <span className="asp-cc-mini-emoji">🧮</span><span>الحاسبة</span>
                </button>
                <button className="asp-cc-mod asp-cc-mini" onClick={() => p.onOpenApp('clock')}>
                    <Ico n="clock" s={20} /><span>الساعة</span>
                </button>
            </div>
            <button className="asp-cc-close" onClick={p.onClose}>إغلاق مركز التحكم</button>
        </div>
    );
};

/* ============================ offline / airplane screen ============================ */
const OFFLINE_APPS = new Set([
    'camera', 'photos', 'clock', 'calculator', 'notes', 'reminders', 'calendar',
    'settings', 'files', 'voice-memos', 'contacts', 'journal', 'freeform',
    'books', 'health', 'fitness', 'wallet', 'aladhan'
]);

const OfflineScreen: React.FC<{
    app: AppDef; air: boolean; wifi: boolean; cellular: boolean;
    onOpenCC: () => void; onEnableWifi: () => void;
}> = ({ app, air, onOpenCC, onEnableWifi }) => (
    <div className="asp-offline">
        <div className="asp-offline-card">
            <div className={`asp-offline-ic${air ? ' is-air' : ''}`}>
                {air ? <Ico n="plane" s={32} filled /> : <Ico n="wifi" s={32} />}
            </div>
            <h3>{air ? 'وضع الطيران قيد التشغيل' : 'لا يوجد اتصال بالإنترنت'}</h3>
            <p>
                {air
                    ? `أوقف وضع الطيران أو شغّل Wi‑Fi لتتمكن من استخدام «${app.ar || app.name}».`
                    : `قم بتشغيل Wi‑Fi أو بيانات الجوال للاتصال بالشبكة واستخدام «${app.ar || app.name}».`}
            </p>
            <div className="asp-offline-actions">
                <button className="asp-offline-btn primary" onClick={onEnableWifi}>
                    {air ? 'إيقاف وضع الطيران وتشغيل Wi‑Fi' : 'تشغيل Wi‑Fi'}
                </button>
                <button className="asp-offline-btn" onClick={onOpenCC}>فتح مركز التحكم</button>
            </div>
        </div>
    </div>
);

/* ============================ search overlay ============================ */
const SUGGESTED = ['whatsapp', 'kick', 'instagram', 'youtube', 'snapchat', 'tiktok', 'x', 'google', 'hungerstation', 'jahez', 'stcpay', 'gemini'];
const SearchOverlay: React.FC<{ now: Date; onClose: () => void; onPick: (id: string, e: React.MouseEvent) => void }> = ({ now, onClose, onPick }) => {
    const [q, setQ] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    useEffect(() => { const t = setTimeout(() => inputRef.current?.focus(), 120); return () => clearTimeout(t); }, []);
    const query = q.trim().toLowerCase();
    const results = useMemo(() => {
        if (!query) return [];
        return ALL_APP_LIST.filter(a => `${a.name} ${a.ar || ''} ${a.keywords || ''} ${a.screen}`.toLowerCase().includes(query));
    }, [query]);
    const ids = query ? results.map(a => a.id) : SUGGESTED;
    return (
        <div className="asp-search" role="dialog" aria-label="بحث">
            <div className="asp-search-top" style={{ paddingTop: 58 }}>
                <div className="asp-search-bar">
                    <Ico n="search" s={18} />
                    <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن تطبيق أو لعبة" aria-label="بحث في التطبيقات" inputMode="search" enterKeyHint="search" />
                    {q && <button className="asp-search-clear" onClick={() => setQ('')} aria-label="مسح البحث"><Ico n="close" s={12} /></button>}
                    <Ico n="mic" s={18} style={{ opacity: 0.65 }} />
                </div>
                <button className="asp-search-cancel" onClick={onClose}>إلغاء</button>
            </div>
            <div className="asp-search-body">
                <div className="asp-search-head"><b>{query ? `نتائج البحث (${results.length})` : 'اقتراحات Siri'}</b>{!query && <span>التطبيقات</span>}</div>
                {query && results.length === 0 ? (
                    <div className="asp-search-empty"><span>🔍</span><b>لا توجد نتائج لـ «{q}»</b><p>جرّب اسم تطبيق آخر مثل: واتساب، كيك، جاهز، خرائط…</p></div>
                ) : (
                    <div className="asp-search-grid">
                        {ids.map(id => {
                            const a = APPS[id]; if (!a) return null;
                            return (
                                <button key={id} className="asp-search-app" onClick={(e) => onPick(id, e)} aria-label={`فتح ${a.name}`}>
                                    <span className="asp-search-ic"><AppIcon app={a} now={now} /></span>
                                    <em>{a.ar || a.name}</em>
                                    {query && a.keywords && <small>{a.keywords.split(' ').slice(0, 2).join(' · ')}</small>}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

/* ============================ main component ============================ */
const AlarmRingOverlay: React.FC<{ now: Date }> = ({ now }) => {
    const ring = useRinging();
    if (!ring) return null;
    const { alarm, snoozed } = ring;
    const h12 = alarm.h % 12 === 0 ? 12 : alarm.h % 12;
    const t = `${String(h12).padStart(2, '0')}:${String(alarm.m).padStart(2, '0')} ${alarm.h >= 12 ? 'م' : 'ص'}`;
    return (
        <div className="asp-alarm-ring" role="alertdialog" aria-label={`منبه ${alarm.label}`}>
            <div className="asp-alarm-ring-top">
                <span className="asp-alarm-ring-bell"><Ico n="bell" s={22} /></span>
                <small>المنبه</small>
                <b className="num">{t}</b>
                <em>{snoozed ? 'تأجيل — ' : ''}{alarm.label}</em>
                <span className="asp-alarm-ring-now num">{fmtTime(now)}</span>
            </div>
            <div className="asp-alarm-ring-actions">
                <button type="button" className="asp-alarm-btn is-snooze" onClick={() => snoozeRinging(9)}>
                    <b>تأجيل</b><small>9 دقائق</small>
                </button>
                <button type="button" className="asp-alarm-btn is-stop" onClick={stopRinging}>
                    <b>إيقاف</b><small>إيقاف المنبه</small>
                </button>
            </div>
        </div>
    );
};

type Phase = 'closed' | 'opening' | 'open' | 'closing';
/* just past the 520ms / 360ms CSS animations in AbuSaadPhone.css so the
   final frame always paints before the phase class is removed */
const APP_OPEN_MS = 540;
const APP_CLOSE_MS = 380;
export default function AbuSaadPhone() {
    const [now, setNow] = useState<Date>(() => new Date());
    useEffect(() => {
        /* tick exactly on the minute boundary (no per-second re-render of the whole phone tree);
           alarms run on their own independent watcher */
        let id = 0;
        const schedule = () => {
            const d = new Date();
            const wait = 60000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 30;
            id = window.setTimeout(() => { setNow(new Date()); schedule(); }, wait);
        };
        schedule();
        return () => window.clearTimeout(id);
    }, []);
    useAlarmWatcher();
    useEffect(() => installAudioUnlock(), []);
    useEffect(() => {
        const w = window as unknown as { __abuSaadAlarm?: () => void };
        w.__abuSaadAlarm = () => triggerTestAlarm();
        return () => { delete w.__abuSaadAlarm; };
    }, []);

    const [mode, setMode] = useState<'lock' | 'home'>('lock');
    const [page, setPage] = useState(0);
    const [dragY, setDragY] = useState(0);
    const [dragX, setDragX] = useState(0);
    const [flashlight, setFlashlight] = useState(false);
    const [prayer, setPrayer] = useState<PrayerState>(() => calcRiyadhPrayerTimes(new Date()));

    const [activeId, setActiveId] = useState<string | null>(null);
    const [phase, setPhase] = useState<Phase>('closed');
    const [origin, setOrigin] = useState({ x: VIEW_W / 2, y: VIEW_H / 2 });
    const [ccOpen, setCcOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [cc, setCc] = useState({
        brightness: 0.85,
        volume: 0.6,
        wifi: true,
        cellular: true,
        bt: true,
        air: false,
        focus: 'none' as FocusMode,
        rotationLock: false,
    });
    const [ccPlaying, setCcPlaying] = useState(true);
    const [ccTrackIdx, setCcTrackIdx] = useState(0);
    const [waNotifs, setWaNotifs] = useState<(WaPushItem & { uid: string })[]>([]);
    const waPushTimer = useRef<number | null>(null);
    const [isSwiping, setIsSwiping] = useState(false);
    const [gameCall, setGameCall] = useState<{ mode: GameCallMode; id: number } | null>(null);
    const [ringReset, setRingReset] = useState(0);
    const [fastRing, setFastRing] = useState(false);

    const [scale, setScale] = useState(1);
    const fitRef = useRef<HTMLDivElement>(null);
    const screenRef = useRef<HTMLDivElement>(null);
    const appScrollRef = useRef<HTMLDivElement>(null);
    const lockDrag = useRef<{ y: number } | null>(null);
    const pageDrag = useRef<{ x: number; y: number; axis: 'x' | 'y' | null; dx: number; t: number; captured: boolean } | null>(null);
    const appDrag = useRef<{ x: number; y: number; scrollYEl: HTMLElement | null; startTop: number; scrollXEl: HTMLElement | null; startLeft: number; axis: 'x' | 'y' | null; moved: boolean } | null>(null);
    const appSuppressClick = useRef(false);
    const wheelLockRef = useRef(0);
    const movedRef = useRef(false);
    const gestureRef = useRef<{ kind: 'top' | 'bottom'; x: number; y: number } | null>(null);
    const gestureAtRef = useRef(0);
    const homeActionRef = useRef<() => void>(() => {});
    const uiStateRef = useRef({ ccOpen: false, searchOpen: false, activeId: null as string | null });

    const activeApp = activeId ? APPS[activeId] : null;
    const timeHM = fmtTime(now);

    /* responsive scale of the fixed 414×868 device (fits both width and height) */
    useEffect(() => {
        const el = fitRef.current; if (!el) return;
        const area = el.parentElement ?? el;
        const measure = () => {
            const r = area.getBoundingClientRect();
            const w = r.width - 6;
            const h = r.height - 4;
            if (w <= 0 || h <= 0) return;
            const next = clamp(Math.min(1, w / DEVICE_W, h / DEVICE_H), 0.3, 1);
            setScale(prev => (Math.abs(prev - next) > 0.0025 ? next : prev));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(area);
        window.addEventListener('orientationchange', measure);
        return () => { ro.disconnect(); window.removeEventListener('orientationchange', measure); };
    }, []);

    /* live prayer times for Riyadh (graceful offline fallback) */
    useEffect(() => {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        fetch('https://api.aladhan.com/v1/timingsByCity?city=Riyadh&country=SA&method=4', { signal: ctrl.signal })
            .then(r => r.ok ? r.json() : Promise.reject(new Error('bad status')))
            .then(j => {
                const t = j?.data?.timings; if (!t?.Dhuhr) return;
                const cut = (v: unknown, fb: string) => typeof v === 'string' ? v.slice(0, 5) : fb;
                setPrayer({ fajr: cut(t.Fajr, '05:10'), dhuhr: cut(t.Dhuhr, '12:21'), asr: cut(t.Asr, '15:33'), maghrib: cut(t.Maghrib, '17:02'), isha: cut(t.Isha, '18:31') });
            })
            .catch(() => { /* keep fallback times */ })
            .finally(() => clearTimeout(timer));
        return () => { ctrl.abort(); clearTimeout(timer); };
    }, []);

    /* كل ما يفتح جوال أبو سعد: شونق يتصل عليه مرة واحدة لكل نسخة/تحديث — وبعد التحديث يرجع الجوال ويترست الاتصال */
    useEffect(() => {
        if (shongAlreadyRang()) return undefined;
        const override = (window as unknown as { __ABU_SAAD_FIRST_RING_MS__?: unknown }).__ABU_SAAD_FIRST_RING_MS__;
        const delay = fastRing ? 900 : (typeof override === 'number' && override >= 0 ? override : 60_000);
        const t = window.setTimeout(() => {
            if (shongAlreadyRang()) return;
            markShongRang();
            setFastRing(false);
            setGameCall(prev => prev ?? { mode: 'incoming', id: Date.now() });
        }, delay);
        return () => window.clearTimeout(t);
    }, [ringReset, fastRing]);

    /* بعد أي تحديث (HMR/بناء جديد): صفّر الجوال وأعد اتصال شونق تلقائياً */
    useEffect(() => {
        const hot = (import.meta as unknown as {
            hot?: { on?: (e: string, cb: () => void) => void; off?: (e: string, cb: () => void) => void };
        }).hot;
        const resetPhone = () => {
            clearShongRang();
            setGameCall(null);
            setActiveId(null);
            setPhase('closed');
            setCcOpen(false);
            setSearchOpen(false);
            setMode('lock');
            setDragY(0);
            setDragX(0);
            setFastRing(true);
            setRingReset(v => v + 1);
        };
        hot?.on?.('vite:afterUpdate', resetPhone);
        window.addEventListener('iabs-app-updated', resetPhone);
        return () => {
            hot?.off?.('vite:afterUpdate', resetPhone);
            window.removeEventListener('iabs-app-updated', resetPhone);
        };
    }, []);

    /* الاتصال بشونق من تطبيق الهاتف (جهات الاتصال / المفضلة / الأخيرة) */
    useEffect(() => {
        const onOutgoing = () => {
            setGameCall({ mode: 'outgoing', id: Date.now() });
        };
        window.addEventListener('abu-saad-game-call', onOutgoing);
        return () => window.removeEventListener('abu-saad-game-call', onOutgoing);
    }, []);

    const closeGameCall = useCallback((_reason: GameCallReason) => {
        markShongRang();
        setGameCall(null);
    }, []);

    /* every app starts at the very top */
    useEffect(() => { if (appScrollRef.current) appScrollRef.current.scrollTop = 0; }, [activeId]);

    /* app open / close phases (timers mirror CSS animations, robust in reduced motion) */
    useEffect(() => {
        if (phase === 'opening') { const t = setTimeout(() => setPhase(p => p === 'opening' ? 'open' : p), APP_OPEN_MS); return () => clearTimeout(t); }
        if (phase === 'closing') { const t = setTimeout(() => { setActiveId(null); setPhase('closed'); }, APP_CLOSE_MS); return () => clearTimeout(t); }
    }, [phase, activeId]);

    /* keep page inside range */
    useEffect(() => { if (page < 0) setPage(0); if (page > MAX_PAGE) setPage(MAX_PAGE); }, [page]);

    const unlock = useCallback(() => { setDragY(0); lockDrag.current = null; setMode('home'); }, []);

    useEffect(() => {
        const onMove = (e: PointerEvent) => {
            const d = appDrag.current;
            if (!d) return;
            const inv = scale > 0 ? 1 / scale : 1;
            const dx = (e.clientX - d.x) * inv;
            const dy = (e.clientY - d.y) * inv;
            if (!d.axis) {
                if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
                d.axis = Math.abs(dy) >= Math.abs(dx) || !d.scrollXEl ? 'y' : 'x';
                d.moved = true;
                appSuppressClick.current = true;
                appScrollRef.current?.classList.add('is-dragging');
                try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
            }
            if (d.axis === 'y' && d.scrollYEl) {
                d.scrollYEl.scrollTop = d.startTop - dy;
            } else if (d.axis === 'x' && d.scrollXEl) {
                d.scrollXEl.scrollLeft = d.startLeft - dx;
            }
        };
        const onUp = () => {
            if (!appDrag.current) return;
            const wasMoved = appDrag.current.moved;
            appDrag.current = null;
            appScrollRef.current?.classList.remove('is-dragging');
            if (wasMoved) {
                window.setTimeout(() => { appSuppressClick.current = false; }, 80);
            }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        };
    }, [scale]);

    const openApp = useCallback((id: string, ev?: React.MouseEvent | React.PointerEvent) => {
        const app = APPS[id]; if (!app) return;
        let ox = VIEW_W / 2, oy = VIEW_H / 2;
        const sr = screenRef.current?.getBoundingClientRect();
        const tr = (ev?.currentTarget as HTMLElement | null)?.getBoundingClientRect();
        if (sr && tr && sr.width > 0) {
            const k = VIEW_W / sr.width;
            ox = clamp((tr.left + tr.width / 2 - sr.left) * k, 10, VIEW_W - 10);
            oy = clamp((tr.top + tr.height / 2 - sr.top) * k, 10, VIEW_H - 10);
        }
        window.dispatchEvent(new CustomEvent('asp-vk-dismiss'));
        setOrigin({ x: ox, y: oy });
        setActiveId(id);
        setPhase('opening');
        setMode('home');
        setCcOpen(false); setSearchOpen(false);
        setDragX(0); setDragY(0);
    }, []);

    // Incoming live WhatsApp push notifications every ~3 minutes (stays visible 14s, stacked up to 3)
    useEffect(() => {
        const scheduleNext = (delayMs: number) => {
            if (waPushTimer.current) window.clearTimeout(waPushTimer.current);
            waPushTimer.current = window.setTimeout(() => {
                const activeWaChat = activeId === 'whatsapp'
                    ? (window as unknown as { __iabsWaActiveChatId?: string | null }).__iabsWaActiveChatId
                    : null;
                const item = generateIncomingWaPush(activeWaChat);
                if (item) {
                    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
                    setWaNotifs(prev => [{ ...item, uid }, ...prev].slice(0, 3));
                    if (cc.focus === 'none') playWaNotifSound();
                    window.setTimeout(() => {
                        setWaNotifs(prev => prev.filter(n => n.uid !== uid));
                    }, 14000);
                }
                // Next notification in ~3 minutes (180s ± 10s)
                scheduleNext(170000 + Math.floor(Math.random() * 20000));
            }, delayMs);
        };
        scheduleNext(180000);
        return () => { if (waPushTimer.current) window.clearTimeout(waPushTimer.current); };
    }, [activeId, cc.focus]);

    const openWaNotification = (item: WaPushItem & { uid: string }) => {
        setWaNotifs(prev => prev.filter(n => n.uid !== item.uid));
        setPendingWaChat(item.chatId);
        if (activeId === 'whatsapp') {
            setMode('home');
            setCcOpen(false);
            setSearchOpen(false);
            window.dispatchEvent(new CustomEvent('iabs-wa-open-chat', { detail: item.chatId }));
        } else {
            openApp('whatsapp');
        }
    };

    const closeApp = useCallback(() => {
        if (!activeId) return;
        window.dispatchEvent(new CustomEvent('asp-vk-dismiss'));
        setPhase(p => (p === 'closing' ? p : 'closing'));
    }, [activeId]);

    const handleOpenFromHome = useCallback((id: string, ev: React.MouseEvent | React.PointerEvent) => {
        if (movedRef.current) return;
        openApp(id, ev);
    }, [openApp]);

    const handleHomebar = useCallback(() => {
        if (ccOpen) { setCcOpen(false); return; }
        if (searchOpen) { setSearchOpen(false); return; }
        if (activeId) { closeApp(); return; }
        if (mode === 'lock') { unlock(); return; }
        if (page !== 0) setPage(0);
    }, [ccOpen, searchOpen, activeId, closeApp, mode, unlock, page]);

    /* keep refs fresh for the global touch-edge gestures */
    useEffect(() => {
        homeActionRef.current = handleHomebar;
        uiStateRef.current = { ccOpen, searchOpen, activeId };
    });

    /* real-iPhone edge gestures: pull down from the top-right for Control Center, swipe up from the bottom edge to go home */
    useEffect(() => {
        const localPoint = (e: PointerEvent) => {
            const sr = screenRef.current?.getBoundingClientRect();
            if (!sr || sr.width <= 0) return null;
            const k = VIEW_W / sr.width;
            return { x: (e.clientX - sr.left) * k, y: (e.clientY - sr.top) * k };
        };
        const onDown = (e: PointerEvent) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            if (gestureRef.current) return;
            /* the on-screen keyboard owns its touches (typing / backspace repeat) */
            if (e.target instanceof Element && e.target.closest('.asp-vk')) return;
            /* the call overlay (شونق) owns the whole screen while it is open */
            if (screenRef.current?.querySelector('.agc-root')) return;
            const p = localPoint(e); if (!p) return;
            if (p.x < 0 || p.x > VIEW_W || p.y < 0 || p.y > VIEW_H) return;
            if (p.y <= 58 && p.x >= VIEW_W * 0.52) {
                gestureRef.current = { kind: 'top', x: p.x, y: p.y };
            } else if (p.y >= VIEW_H - 38) {
                gestureRef.current = { kind: 'bottom', x: p.x, y: p.y };
            }
        };
        const onMove = (e: PointerEvent) => {
            const g = gestureRef.current; if (!g) return;
            const p = localPoint(e); if (!p) return;
            const dx = p.x - g.x; const dy = p.y - g.y;
            if (g.kind === 'top') {
                if (dy > 32 && dy > Math.abs(dx) * 1.15) {
                    gestureRef.current = null;
                    gestureAtRef.current = performance.now();
                    const ui = uiStateRef.current;
                    if (!ui.ccOpen && !ui.searchOpen) { setSearchOpen(false); setCcOpen(true); }
                } else if (Math.abs(dx) > 36 && Math.abs(dx) > dy) {
                    gestureRef.current = null;
                }
            } else if (g.kind === 'bottom') {
                if (dy < -28 && Math.abs(dy) > Math.abs(dx) * 1.15) {
                    gestureRef.current = null;
                    gestureAtRef.current = performance.now();
                    homeActionRef.current();
                } else if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                    gestureRef.current = null;
                }
            }
        };
        const onUp = () => { gestureRef.current = null; };
        /* swallow the synthetic click that follows a completed swipe */
        const onClickCapture = (e: MouseEvent) => {
            if (performance.now() - gestureAtRef.current < 420) {
                e.preventDefault();
                e.stopPropagation();
            }
        };
        window.addEventListener('pointerdown', onDown, true);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerup', onUp, true);
        window.addEventListener('pointercancel', onUp, true);
        window.addEventListener('click', onClickCapture, true);
        return () => {
            window.removeEventListener('pointerdown', onDown, true);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp, true);
            window.removeEventListener('pointercancel', onUp, true);
            window.removeEventListener('click', onClickCapture, true);
        };
    }, []);

    /* escape / arrow keys for accessibility */
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (screenRef.current?.querySelector('.agc-root')) return;
            if (e.key === 'Escape') {
                if (searchOpen) setSearchOpen(false);
                else if (ccOpen) setCcOpen(false);
                else if (activeId) closeApp();
            } else if (mode === 'home' && !activeId && !ccOpen && !searchOpen) {
                if (e.key === 'ArrowLeft') setPage(p => Math.min(MAX_PAGE, p + 1));
                if (e.key === 'ArrowRight') setPage(p => Math.max(0, p - 1));
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [searchOpen, ccOpen, activeId, closeApp, mode]);

    /* lock screen swipe gesture (scale-aware: drag follows the finger 1:1) */
    const onLockDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if ((e.target as HTMLElement).closest('button, .asp-lock-hint')) return;
        if (mode !== 'lock') return;
        lockDrag.current = { y: e.clientY };
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
    };
    const onLockMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!lockDrag.current) return;
        const dy = (e.clientY - lockDrag.current.y) / scale;
        setDragY(dy < 0 ? Math.max(dy, -VIEW_H) : Math.min(dy * 0.2, 46));
    };
    const endLockDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
        if (!lockDrag.current) return;
        const dy = e ? (e.clientY - lockDrag.current.y) / scale : 0;
        lockDrag.current = null;
        if (dy < -56) unlock(); else setDragY(0);
    };

    /* home pages swipe gesture (scale-aware, pointer-captured, velocity flick + wheel) */
    const onPagesDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if ((e.target as HTMLElement).closest('.asp-dock, .asp-searchpill, .asp-page-dots')) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        pageDrag.current = { x: e.clientX, y: e.clientY, axis: null, dx: 0, t: performance.now(), captured: false };
        movedRef.current = false;
    };
    const onPagesMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const d = pageDrag.current; if (!d) return;
        const invScale = scale > 0 ? 1 / scale : 1;
        const dx = (e.clientX - d.x) * invScale;
        const dy = (e.clientY - d.y) * invScale;
        if (!d.axis) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            d.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
            if (d.axis === 'x' && !d.captured) {
                d.captured = true;
                setIsSwiping(true);
                try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
            }
        }
        if (d.axis !== 'x') return;
        movedRef.current = true;
        let val = dx;
        if ((page === 0 && val > 0) || (page === MAX_PAGE && val < 0)) val *= 0.28;
        d.dx = val;
        setDragX(val);
    };
    const onPagesUp = (e?: React.PointerEvent<HTMLDivElement>) => {
        const d = pageDrag.current;
        if (!d) return;
        pageDrag.current = null;
        if (d.captured && e) {
            try { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* noop */ }
        }
        if (d.axis === 'x') {
            const dt = Math.max(16, performance.now() - d.t);
            const vx = d.dx / dt;
            if ((d.dx < -44 || vx < -0.35) && page < MAX_PAGE) setPage(p => Math.min(MAX_PAGE, p + 1));
            else if ((d.dx > 44 || vx > 0.35) && page > 0) setPage(p => Math.max(0, p - 1));
        }
        setIsSwiping(false);
        setDragX(0);
        if (movedRef.current) setTimeout(() => { movedRef.current = false; }, 40);
    };
    const onPagesWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 18) return;
        const nowTs = performance.now();
        if (nowTs - wheelLockRef.current < 340) return;
        wheelLockRef.current = nowTs;
        if (e.deltaX > 0 && page < MAX_PAGE) setPage(p => Math.min(MAX_PAGE, p + 1));
        else if (e.deltaX < 0 && page > 0) setPage(p => Math.max(0, p - 1));
    };

    const toggleCC = () => { setSearchOpen(false); setCcOpen(v => !v); };
    const openSearch = () => { setMode('home'); setCcOpen(false); setActiveId(null); setPhase('closed'); setSearchOpen(true); };
    const pickSearch = (id: string, ev: React.MouseEvent) => { openApp(id, ev); };
    const toggleTorch = () => setFlashlight(v => !v);
    const lockCamera = (ev: React.MouseEvent) => { setFlashlight(false); openApp('camera', ev); };
    const lockPhoneNow = () => { setCcOpen(false); setSearchOpen(false); setActiveId(null); setPhase('closed'); setMode('lock'); };

    const hasInternet = !cc.air && (cc.wifi || cc.cellular);
    const appBlocked = useMemo(() => {
        if (!activeApp) return false;
        if (OFFLINE_APPS.has(activeApp.id)) return false;
        if (activeApp.id === 'phone') return cc.air || !cc.cellular;
        if (activeApp.id === 'messages') return cc.air || (!cc.cellular && !cc.wifi);
        return !hasInternet;
    }, [activeApp, cc.air, cc.cellular, cc.wifi, hasInternet]);

    const statusDark = !!activeApp?.statusDark && !appBlocked && !ccOpen && !searchOpen;
    const battery = mode === 'lock' && !ccOpen ? 34 : 100;

    return (
        <div className="asp-wrap">
            <div className="asp-ambient" aria-hidden="true"><i /><i /><i /></div>
            <div className="asp-layout">
                {/* ================= PHONE ================= */}
                <div className="asp-phone-area">
                    <div className="asp-phone-fit" ref={fitRef} style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }}>
                        <div className="asp-device" style={{ width: DEVICE_W, height: DEVICE_H, zoom: scale }}>
                            <span className="asp-btn asp-btn-action" aria-hidden="true" /><span className="asp-btn asp-btn-volup" aria-hidden="true" /><span className="asp-btn asp-btn-voldown" aria-hidden="true" />
                            <span className="asp-btn asp-btn-power" aria-hidden="true" /><span className="asp-btn asp-btn-cam" aria-hidden="true" /><span className="asp-btn asp-btn-mm" aria-hidden="true" />
                            <div className="asp-frame">
                                <div className="asp-screen" ref={screenRef}>
                                    {/* ---------- HOME ---------- */}
                                    <div className={`asp-layer asp-home${mode === 'lock' ? ' is-locked' : ''}${activeId ? ' is-behind' : ''}${activeId && phase === 'closing' ? ' is-leaving' : ''}${searchOpen || ccOpen ? ' is-dim' : ''}`}>
                                        <div className="asp-home-bg" aria-hidden="true">
                                            <img className="asp-lock-wall asp-home-wall" src="/abu-saad/lock-bg.jpg" alt="" draggable={false} />
                                            <i className="asp-home-scrim" />
                                            <i className="asp-lock-grain" />
                                        </div>
                                        <div className="asp-pages-view" onPointerDown={onPagesDown} onPointerMove={onPagesMove} onPointerUp={onPagesUp} onPointerCancel={onPagesUp} onLostPointerCapture={() => onPagesUp()} onWheel={onPagesWheel} onDragStart={(e) => e.preventDefault()}>
                                            <div className="asp-pages-track" style={{ transform: `translate3d(${-page * VIEW_W + dragX}px, 0, 0)`, transition: isSwiping ? 'none' : 'transform .52s cubic-bezier(.2,.86,.26,1)' }}>
                                                {PAGE_APPS.map((ids, pi) => (
                                                    <section key={pi} className="asp-page" aria-label={PAGE_LABELS[pi]} aria-hidden={page !== pi}>
                                                        {pi === 0 ? (
                                                            <div className="asp-grid asp-grid-home">
                                                                <BatteriesWidget now={now} />
                                                                {ids.map(id => <HomeApp key={id} app={APPS[id]} now={now} onOpen={handleOpenFromHome} />)}
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="asp-page-tag"><span>{PAGE_LABELS[pi]}</span><em>{String(pi + 1).padStart(2, '0')}</em></div>
                                                                <div className="asp-grid">
                                                                    {ids.map(id => <HomeApp key={id} app={APPS[id]} now={now} onOpen={handleOpenFromHome} />)}
                                                                </div>
                                                            </>
                                                        )}
                                                    </section>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="asp-page-dots" role="tablist" aria-label="صفحات الشاشة الرئيسية">
                                            <button type="button" className="asp-page-arrow" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} aria-label="الصفحة السابقة">‹</button>
                                            {PAGE_APPS.map((_, i) => <button key={i} role="tab" aria-selected={page === i} aria-label={`الصفحة ${i + 1} — ${PAGE_LABELS[i]}`} className={page === i ? 'is-on' : ''} onClick={() => setPage(i)} />)}
                                            <button type="button" className="asp-page-arrow" onClick={() => setPage(p => Math.min(MAX_PAGE, p + 1))} disabled={page === MAX_PAGE} aria-label="الصفحة التالية">›</button>
                                        </div>
                                        <button className="asp-searchpill" onClick={openSearch}><Ico n="search" s={14} /><span>بحث</span></button>
                                        <div className="asp-dock">
                                            {DOCK_APPS.map(id => <DockApp key={id} app={APPS[id]} now={now} onOpen={handleOpenFromHome} />)}
                                        </div>
                                    </div>

                                    {/* ---------- LOCK ---------- */}
                                    <LockScreen now={now} timeHM={timeHM} mode={mode} dragY={dragY} flashlight={flashlight} prayer={prayer}
                                        onPointerDown={onLockDown} onPointerMove={onLockMove} onPointerUp={endLockDrag} onPointerCancel={() => { lockDrag.current = null; setDragY(0); }}
                                        onTorch={toggleTorch} onCamera={lockCamera} />

                                    {/* ---------- APP ---------- */}
                                    {activeApp && (
                                        <div key={activeId} className={`asp-app-layer${phase === 'opening' ? ' is-opening' : ''}${phase === 'closing' ? ' is-closing' : ''}`} role="dialog" aria-label={activeApp.name}>
                                            <div className="asp-app-anim" style={{ '--asp-dx': `${origin.x - VIEW_W / 2}px`, '--asp-dy': `${origin.y - VIEW_H / 2}px` } as React.CSSProperties}>
                                            <div
                                                className="asp-app-scroll"
                                                ref={appScrollRef}
                                                onDragStart={e => e.preventDefault()}
                                                onPointerDownCapture={e => {
                                                    if (e.pointerType !== 'mouse' || e.button !== 0) return;
                                                    const target = e.target as HTMLElement | null;
                                                    if (!target || target.closest('input, textarea, select, [contenteditable]')) return;
                                                    let el: HTMLElement | null = target;
                                                    let scrollYEl: HTMLElement | null = null;
                                                    let scrollXEl: HTMLElement | null = null;
                                                    const root = appScrollRef.current;
                                                    while (el && el !== root?.parentElement) {
                                                        const st = window.getComputedStyle(el);
                                                        const minOverflow = el === root ? 2 : 24;
                                                        if (!scrollYEl && (st.overflowY === 'auto' || st.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + minOverflow) {
                                                            scrollYEl = el;
                                                        }
                                                        if (!scrollXEl && (st.overflowX === 'auto' || st.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 12) {
                                                            scrollXEl = el;
                                                        }
                                                        el = el.parentElement;
                                                    }
                                                    if (!scrollYEl && root && root.scrollHeight > root.clientHeight + 2) scrollYEl = root;
                                                    if (!scrollYEl && !scrollXEl) return;
                                                    appDrag.current = {
                                                        x: e.clientX,
                                                        y: e.clientY,
                                                        scrollYEl,
                                                        startTop: scrollYEl ? scrollYEl.scrollTop : 0,
                                                        scrollXEl,
                                                        startLeft: scrollXEl ? scrollXEl.scrollLeft : 0,
                                                        axis: null,
                                                        moved: false,
                                                    };
                                                    appSuppressClick.current = false;
                                                }}
                                                onClickCapture={e => {
                                                    if (appSuppressClick.current) {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        appSuppressClick.current = false;
                                                    }
                                                }}
                                            >
                                                {appBlocked
                                                    ? <OfflineScreen app={activeApp} air={cc.air} wifi={cc.wifi} cellular={cc.cellular} onOpenCC={() => setCcOpen(true)} onEnableWifi={() => setCc(p => ({ ...p, air: false, wifi: true }))} />
                                                    : <AppScreen app={activeApp} now={now} />}
                                            </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ---------- TORCH BEAM ---------- */}
                                    {flashlight && <div className="asp-torch" aria-hidden="true" />}

                                    {/* ---------- CONTROL CENTER ---------- */}
                                    {ccOpen && (
                                        <ControlCenter
                                            onClose={() => setCcOpen(false)}
                                            onLockPhone={lockPhoneNow}
                                            brightness={cc.brightness} setBrightness={v => setCc(p => ({ ...p, brightness: v }))}
                                            volume={cc.volume} setVolume={v => setCc(p => ({ ...p, volume: v }))}
                                            wifi={cc.wifi} setWifi={v => setCc(p => ({ ...p, wifi: v }))}
                                            cellular={cc.cellular} setCellular={v => setCc(p => ({ ...p, cellular: v }))}
                                            bt={cc.bt} setBt={v => setCc(p => ({ ...p, bt: v }))}
                                            air={cc.air} setAir={v => setCc(p => ({ ...p, air: v, ...(v ? { wifi: false } : {}) }))}
                                            focus={cc.focus} setFocus={v => setCc(p => ({ ...p, focus: v }))}
                                            rotationLock={cc.rotationLock} setRotationLock={v => setCc(p => ({ ...p, rotationLock: v }))}
                                            flashlight={flashlight} onTorch={toggleTorch}
                                            onOpenApp={(id) => { setCcOpen(false); openApp(id); }}
                                            playing={ccPlaying} setPlaying={setCcPlaying}
                                            trackIdx={ccTrackIdx} setTrackIdx={setCcTrackIdx}
                                        />
                                    )}

                                    {/* ---------- SEARCH ---------- */}
                                    {searchOpen && <SearchOverlay now={now} onClose={() => setSearchOpen(false)} onPick={pickSearch} />}

                                    {/* ---------- ALARM RINGING (above everything) ---------- */}
                                    <AlarmRingOverlay now={now} />

                                    {/* ---------- INCOMING WHATSAPP NOTIFICATIONS ---------- */}
                                    {waNotifs.length > 0 && (
                                        <div className="asp-wanotif-stack">
                                            {waNotifs.map(item => (
                                                <div
                                                    key={item.uid}
                                                    className="asp-wanotif"
                                                    role="button"
                                                    tabIndex={0}
                                                    onClick={() => openWaNotification(item)}
                                                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') openWaNotification(item); }}
                                                >
                                                    <div className="asp-wanotif-av">
                                                        <img src={item.avatar} alt={item.title} />
                                                        <span className="asp-wanotif-badge" aria-hidden="true">
                                                            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.2C6.4 3.2 2 6.9 2 11.6c0 2.4 1.2 4.6 3.2 6.1L4.3 21l3.8-1.8c1.2.4 2.5.6 3.9.6 5.6 0 10-3.7 10-8.2S17.6 3.2 12 3.2z" /></svg>
                                                        </span>
                                                    </div>
                                                    <div className="asp-wanotif-body">
                                                        <div className="asp-wanotif-top">
                                                            <b>{item.title}</b>
                                                            <span>الآن</span>
                                                        </div>
                                                        <p>{item.text}</p>
                                                    </div>
                                                    <button
                                                        className="asp-wanotif-x"
                                                        aria-label="إغلاق الإشعار"
                                                        onClick={e => { e.stopPropagation(); setWaNotifs(prev => prev.filter(n => n.uid !== item.uid)); }}
                                                    >×</button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* ---------- CALL FROM SHONG (لعبة أبو سعد — دعوة قصر باور) ---------- */}
                                    {gameCall && (
                                        <GameCall mode={gameCall.mode} clock={timeHM} onClose={closeGameCall} />
                                    )}

                                    {/* ---------- EDGE GESTURE SURFACE (top-right pull for Control Center) ---------- */}
                                    <div className="asp-gesture-top" aria-hidden="true" />

                                    {/* ---------- STATUS BAR / ISLAND / BRIGHTNESS / GLARE / HOME BAR ---------- */}
                                    <div className={`asp-status${statusDark ? ' is-dark' : ''}${mode === 'lock' && !ccOpen ? ' is-lockbar' : ''}`}>
                                        <span className="asp-status-time">
                                            {timeHM}
                                            {cc.focus !== 'none' && <i className="asp-status-focus" title="التركيز مفعّل"><Ico n="moon" s={11} filled /></i>}
                                        </span>
                                        <button className="asp-status-right" onClick={toggleCC} aria-label="فتح مركز التحكم" title="مركز التحكم">
                                            {cc.air ? (
                                                <PlaneGlyph />
                                            ) : (
                                                <>
                                                    <SignalGlyph off={!cc.cellular} />
                                                    {cc.wifi ? <WifiGlyph /> : cc.cellular ? <span className="asp-status-5g">5G</span> : null}
                                                </>
                                            )}
                                            <span className="asp-status-bat"><BatteryGlyph pct={battery} /><em>{battery}</em></span>
                                        </button>
                                    </div>
                                    <div className={`asp-island${mode === 'lock' ? ' is-hidden' : ''}`} aria-hidden="true"><i /></div>
                                    <div className="asp-brightness-dim" style={{ opacity: clamp((1 - cc.brightness) * 0.78, 0, 0.78) }} aria-hidden="true" />
                                    <div className="asp-glare" aria-hidden="true" />
                                    <button className={`asp-homebar${mode === 'lock' ? ' is-lock' : ''}`} onClick={handleHomebar} aria-label={activeId ? 'إغلاق التطبيق' : mode === 'lock' ? 'فتح الجوال' : 'الشريط الرئيسي'} title="الشريط الرئيسي"><i /></button>

                                    {/* ---------- ON-SCREEN KEYBOARD (replaces the native one) ---------- */}
                                    <VirtualKeyboard screenRef={screenRef} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
