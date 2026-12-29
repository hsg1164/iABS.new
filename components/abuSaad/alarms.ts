import { useEffect, useState } from 'react';

/* =====================================================================
   Shared alarm store + real ringtone engine (Web Audio API)
   Used by ClockApp (P1) and the phone shell (AbuSaadPhone) so alarms ring
   even while the Clock app is closed / phone is locked.
   ===================================================================== */

export type Alarm = { id: number; h: number; m: number; label: string; on: boolean; repeat: string };

export const ALARMS_KEY = 'abu-saad:alarms:v1';

export const INIT_ALARMS: Alarm[] = [
    { id: 1, h: 5, m: 30, label: 'صلاة الفجر', on: true, repeat: 'كل يوم' },
    { id: 2, h: 6, m: 45, label: 'تمرين النادي', on: false, repeat: 'أحد – خميس' },
    { id: 3, h: 9, m: 30, label: 'تصوير محتوى iABS', on: false, repeat: 'أحد – خميس' },
    { id: 4, h: 12, m: 15, label: 'صلاة الظهر', on: true, repeat: 'كل يوم' },
    { id: 5, h: 16, m: 0, label: 'اجتماع فريق iABS + المودات', on: false, repeat: 'الأحد' },
    { id: 6, h: 21, m: 30, label: 'بث MT RP على Kick 👑 #StayOne', on: true, repeat: 'يومياً' },
];

const TZ = 'Asia/Riyadh';

const load = (): Alarm[] => {
    try {
        const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(ALARMS_KEY) : null;
        if (!raw) return INIT_ALARMS.map(a => ({ ...a }));
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed.filter(a => a && typeof a.h === 'number' && typeof a.m === 'number');
    } catch { /* ignore corrupted storage */ }
    return INIT_ALARMS.map(a => ({ ...a }));
};

let alarms: Alarm[] = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

export const getAlarms = () => alarms;
export const setAlarms = (updater: Alarm[] | ((prev: Alarm[]) => Alarm[])) => {
    alarms = typeof updater === 'function' ? (updater as (p: Alarm[]) => Alarm[])(alarms) : updater;
    try { localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms)); } catch { /* storage full / private mode */ }
    emit();
};

export const useAlarms = (): [Alarm[], (u: Alarm[] | ((p: Alarm[]) => Alarm[])) => void] => {
    const [val, setVal] = useState<Alarm[]>(alarms);
    useEffect(() => {
        const l = () => setVal(alarms);
        listeners.add(l);
        l();
        return () => { listeners.delete(l); };
    }, []);
    return [val, setAlarms];
};

/* ---------------- ringtone engine ---------------- */
type RingingState = { alarm: Alarm; since: number; snoozed?: boolean } | null;
let ringing: RingingState = null;
const ringListeners = new Set<() => void>();
const emitRing = () => ringListeners.forEach(l => l());

export const getRinging = () => ringing;
export const useRinging = (): RingingState => {
    const [val, setVal] = useState<RingingState>(ringing);
    useEffect(() => {
        const l = () => setVal(ringing);
        ringListeners.add(l);
        l();
        return () => { ringListeners.delete(l); };
    }, []);
    return val;
};

let ctx: AudioContext | null = null;
const getCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        if (!ctx) ctx = new AC();
        return ctx;
    } catch { return null; }
};

export const unlockAudio = () => {
    const c = getCtx();
    if (c && c.state === 'suspended') c.resume().catch(() => { /* needs gesture */ });
};

/** Attach global one-time gesture listeners so the AudioContext is unlocked as soon as the user interacts. */
export const installAudioUnlock = () => {
    if (typeof window === 'undefined') return () => {};
    const onGesture = () => unlockAudio();
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
    window.addEventListener('touchstart', onGesture, { passive: true });
    return () => {
        window.removeEventListener('pointerdown', onGesture);
        window.removeEventListener('keydown', onGesture);
        window.removeEventListener('touchstart', onGesture);
    };
};

const tone = (freq: number, start: number, dur: number, vol = 0.22, type: OscillatorType = 'sine') => {
    const c = getCtx(); if (!c) return;
    const t0 = c.currentTime + start;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
};

/** Alarm pattern: bright three-note marimba-ish loop (repeats every 1.4s while ringing). */
export const playAlarmPattern = () => {
    const c = getCtx();
    if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => { /* noop */ });
    const notes: [number, number, number][] = [
        [880, 0, 0.22], [1174.66, 0.18, 0.22], [1318.51, 0.36, 0.28],
        [880, 0.72, 0.22], [1174.66, 0.9, 0.22], [1567.98, 1.08, 0.3],
    ];
    notes.forEach(([f, s, d]) => {
        tone(f, s, d, 0.25, 'sine');
        tone(f * 2, s, d * 0.6, 0.06, 'triangle');
    });
};

/** Short chime used when the timer finishes. */
export const playTimerChime = () => {
    const c = getCtx(); if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => { /* noop */ });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.18, 0.5, 0.28, 'sine'));
};

let loopId: ReturnType<typeof setInterval> | null = null;
let buzzId: ReturnType<typeof setInterval> | null = null;
const startLoop = () => {
    playAlarmPattern();
    try { navigator.vibrate?.([400, 200, 400]); } catch { /* unsupported */ }
    if (!loopId) loopId = setInterval(playAlarmPattern, 1500);
};
const stopLoop = () => {
    if (loopId) { clearInterval(loopId); loopId = null; }
    if (buzzId) { clearInterval(buzzId); buzzId = null; }
    try { navigator.vibrate?.(0); } catch { /* noop */ }
};

const fire = (alarm: Alarm, snoozed = false) => {
    ringing = { alarm, since: Date.now(), snoozed };
    emitRing();
    startLoop();
};

export const stopRinging = () => {
    if (!ringing) return;
    ringing = null;
    stopLoop();
    emitRing();
};

export const snoozeRinging = (minutes = 9) => {
    if (!ringing) return;
    const alarm = ringing.alarm;
    stopRinging();
    snoozes.push({ alarm, until: Date.now() + minutes * 60_000 });
};

/* Snoozed alarms (kept in memory, fire once when due) */
let snoozes: { alarm: Alarm; until: number }[] = [];
const fired = new Map<string, string>();

const riyadhNow = (d: Date) => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
    const g = (t: string) => parts.find(x => x.type === t)?.value ?? '';
    return { key: `${g('year')}-${g('month')}-${g('day')}`, h: Number(g('hour')), m: Number(g('minute')) };
};

const tick = () => {
    const d = new Date();
    const p = riyadhNow(d);
    // due snoozes first
    const due = snoozes.find(s => d.getTime() >= s.until);
    if (due) {
        snoozes = snoozes.filter(s => s !== due);
        fire(due.alarm, true);
        return;
    }
    if (ringing) return;
    for (const a of alarms) {
        if (!a.on) continue;
        if (a.h !== p.h || a.m !== p.m) continue;
        const k = `${a.id}:${p.key}:${a.h}:${a.m}`;
        if (fired.get(String(a.id)) === `${p.key}:${a.h}:${a.m}`) continue;
        fired.set(String(a.id), `${p.key}:${a.h}:${a.m}`);
        void k;
        fire(a);
        break;
    }
};

/** Mount once in the phone shell: watches the clock every second across all screens. */
export const useAlarmWatcher = () => {
    useEffect(() => {
        installAudioUnlock();
        tick();
        const id = setInterval(tick, 500);
        return () => { clearInterval(id); stopLoop(); };
    }, []);
};

/** Debug/test helper (exposed on window in dev by the phone shell). */
export const triggerTestAlarm = (label = 'تجربة المنبه') => {
    fired.clear();
    unlockAudio();
    fire({ id: -1, h: new Date().getHours(), m: new Date().getMinutes(), label, on: true, repeat: 'مرة واحدة' });
};
