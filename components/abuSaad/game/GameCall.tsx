import React, { useCallback, useEffect, useRef, useState } from 'react';
import './GameCall.css';
import voiceFolders from './voiceFolders.json';
import voiceFiles from './voiceFiles.json';
import {
    RESULT_LABELS,
    angerLabel,
    arabicDigits,
    formatClock,
    gameReducer,
    initialGame,
    lineOf,
    lineText,
    readingDelay,
    script,
    type GameAction,
    type GameState,
    type Speaker,
} from './engine';
import { CallAudio, type PlayResult, type SfxKind } from './audio';

/* ============================================================
   GameCall — «لعبة أبو سعد: دعوة قصر باور» كمكالمة واردة/صادرة
   داخل شاشة جوال أبو سعد نفسها — بتصميم مكالمات iOS 26 (Liquid Glass).
   ============================================================ */

export type GameCallMode = 'incoming' | 'outgoing';
export type GameCallReason = 'declined' | 'ended' | 'done';

type Props = {
    mode: GameCallMode;
    clock: string;
    onClose: (reason: GameCallReason) => void;
};

/* ------------------------------ icons ------------------------------ */
type IconProps = { className?: string };

const PhoneCallGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
    </svg>
);
const PhoneOffGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.956.956 0 0 1-.29-.7c0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28a11.27 11.27 0 0 0-2.67-1.85.996.996 0 0 1-.56-.9v-3.1C15.15 9.25 13.6 9 12 9Z" />
    </svg>
);
const SpeakerGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5H4Z" fill="currentColor" stroke="none" />
        <path d="M15.4 9.2a4.2 4.2 0 0 1 0 5.6M18 6.6a8 8 0 0 1 0 10.8" />
    </svg>
);
const MuteGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6M4 4l16 16" />
    </svg>
);
const LogGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 6.5h14M5 11.5h14M5 16.5h9" />
    </svg>
);
const MoreGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="5.5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="18.5" cy="12" r="1.9" />
    </svg>
);
const SkipGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4.5 6v12l8.5-6-8.5-6ZM14.5 6v12l8-6-8-6Z" />
    </svg>
);
const ClockGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 1.8" />
    </svg>
);
const MessageGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 4.2c-4.7 0-8.5 3.1-8.5 6.9 0 1.9.9 3.6 2.4 4.8-.3 1.1-.9 2.1-1.8 2.9-.3.2-.1.7.3.6 2-.3 3.6-1 4.8-1.8.9.2 1.8.4 2.8.4 4.7 0 8.5-3.1 8.5-6.9S16.7 4.2 12 4.2Z" />
    </svg>
);
const CloseGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6 6 18" />
    </svg>
);
const RestartGlyph: React.FC<IconProps> = ({ className }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" />
    </svg>
);

const Wave: React.FC<{ live?: boolean }> = ({ live }) => (
    <span className={`agc-wave${live ? ' is-live' : ''}`} aria-hidden="true"><i /><i /><i /><i /><i /></span>
);

/* ------------------------------ constants ------------------------------ */
const MAX_SCORE = script.meta.maxScore;
const WAIT_AFTER_AUDIO_MS = 420;
const WAIT_AFTER_TEXT_MS = 160;

const SPEAKER_LABEL: Record<Speaker, string> = { shong: 'شونق', abu: 'أنت — أبو سعد', sfx: 'مؤثر صوتي' };

type KindTone = 'good' | 'bad' | 'neutral';
const KIND_META: Record<string, { label: string; icon: string; tone: KindTone }> = {
    fix: { label: 'تهدئة الموقف', icon: '🤝', tone: 'good' },
    sorry: { label: 'اعتذار', icon: '🤝', tone: 'good' },
    stubborn: { label: 'عناد', icon: '😤', tone: 'bad' },
    hangup: { label: 'انسحاب', icon: '📴', tone: 'neutral' },
    block: { label: 'إهانة', icon: '🚫', tone: 'bad' },
    drop: { label: 'استفزاز', icon: '⚠️', tone: 'bad' },
    insult: { label: 'إهانة', icon: '🚫', tone: 'bad' },
    lastchance: { label: 'خيار أخير', icon: '🔀', tone: 'neutral' },
};

type AudioMode = 'idle' | 'checking' | 'recorded' | 'text' | 'skipped';

const MODE_LABEL: Record<AudioMode, string> = {
    idle: '',
    checking: '⏳ جارٍ التحقق…',
    recorded: '🎙️ صوت مسجّل',
    text: '📝 نص — بدون تسجيل',
    skipped: '⏭ تم التخطي',
};

type TranscriptEntry = { seq: number; id: string; speaker: Speaker; text: string };

/* ------------------------------ helpers ------------------------------ */
function optionKindOf(state: GameState, id: string): string | undefined {
    if (state.step === 'recovery') {
        const q = script.questions[state.qIndex];
        const main = q?.options.find(o => o.id === state.selectedOptionId);
        return main?.recovery?.find(r => r.id === id)?.kind;
    }
    if (state.step === 'lastChance') {
        return state.lc?.choices.find(c => c.id === id)?.kind;
    }
    return undefined;
}

function sfxForChoice(state: GameState, id: string): SfxKind {
    if (state.step === 'options') {
        const opt = script.questions[state.qIndex]?.options.find(o => o.id === id);
        return opt?.kind === 'correct' ? 'correct' : 'wrong';
    }
    const kind = optionKindOf(state, id);
    if (kind === 'fix' || kind === 'sorry') return 'correct';
    if (kind === 'hangup') return 'end';
    return 'wrong';
}

const freshRinging = (): GameState => gameReducer(initialGame(), { type: 'RING' });

/* ------------------------------ component ------------------------------ */
export default function GameCall({ mode, clock, onClose }: Props) {
    const [state, setState] = useState<GameState>(freshRinging);
    const [audio] = useState(() => new CallAudio(voiceFolders as Record<string, string>, voiceFiles as Record<string, string>));
    const [connecting, setConnecting] = useState(mode === 'outgoing');
    const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
    const [lastLine, setLastLine] = useState<TranscriptEntry | null>(null);
    const [audioMode, setAudioMode] = useState<AudioMode>('idle');
    const [speaking, setSpeaking] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [muted, setMuted] = useState(false);
    const [speakerOn, setSpeakerOn] = useState(false);
    const [logOpen, setLogOpen] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const [confirmEnd, setConfirmEnd] = useState(false);
    const [toast, setToast] = useState('');

    const stateRef = useRef(state);
    const handledSeq = useRef(0);
    const skipRef = useRef<() => void>(() => { /* noop */ });
    const chooseRef = useRef<(id: string) => void>(() => { /* noop */ });
    const logEndRef = useRef<HTMLDivElement | null>(null);
    const midRef = useRef<HTMLDivElement | null>(null);
    const toastTimer = useRef(0);

    const send = useCallback((action: GameAction) => {
        setState(prev => gameReducer(prev, action));
    }, []);

    useEffect(() => { stateRef.current = state; }, [state]);

    const showToast = useCallback((msg: string) => {
        setToast(msg);
        window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => setToast(''), 2600);
    }, []);

    /* audio lifecycle */
    useEffect(() => () => {
        audio.destroy();
        window.clearTimeout(toastTimer.current);
    }, [audio]);
    useEffect(() => { audio.setMuted(muted); }, [muted, audio]);

    /* ringtone while the incoming call is ringing (not for outgoing "connecting") */
    useEffect(() => {
        if (state.stage === 'ringing' && mode === 'incoming') {
            audio.startRing();
            return () => { audio.stopRing(); };
        }
        audio.stopRing();
        return undefined;
    }, [state.stage, mode, audio]);

    /* outgoing call: brief connecting state, then شونق answers */
    useEffect(() => {
        if (mode !== 'outgoing' || !connecting) return undefined;
        const t = window.setTimeout(() => {
            setConnecting(false);
            audio.sfx('connect');
            handledSeq.current = 0;
            send({ type: 'ACCEPT' });
        }, 750);
        return () => window.clearTimeout(t);
    }, [mode, connecting, audio, send]);

    /* call timer */
    useEffect(() => {
        if (state.stage !== 'inCall') return undefined;
        const startedAt = performance.now();
        setElapsed(0);
        const iv = window.setInterval(() => {
            setElapsed(Math.floor((performance.now() - startedAt) / 1000));
        }, 500);
        return () => window.clearInterval(iv);
    }, [state.stage]);

    /* ending sfx */
    useEffect(() => {
        if (state.stage !== 'ended' || !state.ending) return;
        audio.stopLine('stopped');
        audio.stopRing();
        audio.sfx(state.ending.type === 'block' ? 'block' : 'end');
        setSpeaking(false);
        setLogOpen(false);
        setMoreOpen(false);
        setConfirmEnd(false);
    }, [state.stage, state.ending, audio]);

    /* line playback: recording when available, readable text fallback otherwise */
    useEffect(() => {
        if (state.stage !== 'inCall') return undefined;
        const id = state.queue[0];
        if (!id) return undefined;
        const seq = state.lineSeq;
        if (handledSeq.current === seq) return undefined;
        handledSeq.current = seq;

        const def = lineOf(id);
        const text = lineText(id);
        const speaker: Speaker = def?.speaker ?? 'shong';
        const entry: TranscriptEntry = { seq, id, speaker, text };

        let cancelled = false;
        let doneTimer = 0;
        let textTimer = 0;

        setAudioMode('checking');
        setSpeaking(true);
        setLastLine(entry);
        setTranscript(prev => [...prev, entry]);
        if (midRef.current) midRef.current.scrollTop = 0;

        const advance = (ms: number) => {
            if (cancelled) return;
            window.clearTimeout(doneTimer);
            doneTimer = window.setTimeout(() => {
                if (!cancelled) send({ type: 'LINE_DONE', lineSeq: seq });
            }, ms);
        };

        skipRef.current = () => {
            if (cancelled) return;
            window.clearTimeout(doneTimer);
            window.clearTimeout(textTimer);
            audio.stopLine('skipped');
            advance(0);
        };

        const startedAt = performance.now();
        void (async () => {
            if (id === 's_warn' || id === 's_block_insult') audio.sfx('warn');
            const result: PlayResult = await audio.playLine(id);
            if (cancelled) return;
            if (result === 'played') {
                setAudioMode('recorded');
                setSpeaking(false);
                advance(WAIT_AFTER_AUDIO_MS);
                return;
            }
            if (result === 'skipped') {
                setAudioMode('skipped');
                setSpeaking(false);
                advance(WAIT_AFTER_TEXT_MS);
                return;
            }
            if (result === 'stopped') return;
            // no recording yet (or autoplay blocked): keep the caption for a readable duration
            setAudioMode('text');
            const elapsedMs = performance.now() - startedAt;
            const remain = Math.max(800, readingDelay(text) - elapsedMs * 0.7);
            textTimer = window.setTimeout(() => {
                if (cancelled) return;
                setSpeaking(false);
                advance(WAIT_AFTER_TEXT_MS);
            }, remain);
        })();

        return () => {
            cancelled = true;
            window.clearTimeout(doneTimer);
            window.clearTimeout(textTimer);
        };
    }, [state.lineSeq, state.stage, audio, send]);

    /* auto-scroll call log */
    useEffect(() => {
        if (logOpen) logEndRef.current?.scrollIntoView({ block: 'nearest' });
    }, [transcript, logOpen]);

    /* ------------------------------ actions ------------------------------ */
    const acceptCall = () => {
        audio.unlock();
        audio.stopRing();
        audio.sfx('connect');
        setToast('');
        handledSeq.current = 0;
        send({ type: 'ACCEPT' });
    };

    const declineCall = () => {
        audio.unlock();
        audio.stopRing();
        audio.sfx('pop');
        onClose('declined');
    };

    const cancelOutgoing = () => {
        audio.stopRing();
        audio.sfx('pop');
        onClose('declined');
    };

    const confirmHangup = () => {
        audio.unlock();
        audio.stopLine('stopped');
        audio.stopRing();
        audio.sfx('end');
        onClose('ended');
    };

    const restartCall = () => {
        audio.unlock();
        audio.stopRing();
        audio.sfx('connect');
        handledSeq.current = 0;
        setTranscript([]);
        setLastLine(null);
        setLogOpen(false);
        setMoreOpen(false);
        setConfirmEnd(false);
        setAudioMode('idle');
        setSpeaking(false);
        setToast('');
        send({ type: 'ACCEPT' });
    };

    const closeEnded = () => {
        audio.sfx('select');
        onClose('done');
    };

    const toggleMute = () => {
        const next = !muted;
        setMuted(next);
        audio.setMuted(next);
        if (!next) {
            audio.unlock();
            if (stateRef.current.stage === 'ringing' && mode === 'incoming') audio.startRing();
        }
    };

    const toggleSpeaker = () => {
        audio.unlock();
        setSpeakerOn(v => !v);
        audio.sfx('select');
    };

    const choose = (id: string) => {
        const current = stateRef.current;
        if (current.stage !== 'inCall') return;
        if (current.step !== 'options' && current.step !== 'recovery' && current.step !== 'lastChance') return;
        audio.unlock();
        audio.sfx(sfxForChoice(current, id));
        setLogOpen(false);
        setMoreOpen(false);
        setConfirmEnd(false);
        send({ type: 'CHOOSE', id });
    };

    useEffect(() => { chooseRef.current = choose; });

    /* keyboard: 1/2/3 choose, space skip, esc closes sheets */
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
            const t = e.target as HTMLElement | null;
            if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
            const st = stateRef.current;
            if (e.key === 'Escape') {
                setLogOpen(false); setMoreOpen(false); setConfirmEnd(false);
                return;
            }
            if (st.stage !== 'inCall') return;
            const selectable = st.step === 'options' || st.step === 'recovery' || st.step === 'lastChance';
            if (selectable) {
                const n = Number(e.key);
                if (n >= 1 && n <= 3 && st.choices[n - 1]) {
                    e.preventDefault();
                    chooseRef.current(st.choices[n - 1].id);
                }
                return;
            }
            if ((e.key === ' ' || e.code === 'Space') && st.queue.length) {
                e.preventDefault();
                skipRef.current?.();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const skipLine = () => { skipRef.current?.(); };

    /* ------------------------------ derived ------------------------------ */
    const currentId = state.queue[0] ?? null;
    const currentDef = currentId ? lineOf(currentId) : undefined;
    const displaySpeaker: Speaker = currentDef?.speaker ?? lastLine?.speaker ?? 'shong';
    const displayText = currentId ? lineText(currentId) : (lastLine?.text ?? '');
    const lineLive = Boolean(currentId) && speaking;
    const waitingChoice = state.step === 'options' || state.step === 'recovery' || state.step === 'lastChance';
    const ending = state.ending;
    const sheetOpen = logOpen || moreOpen;

    /* ------------------------------ render ------------------------------ */
    return (
        <div
            className="agc-root"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label="مكالمة شونق — لعبة أبو سعد: دعوة قصر باور"
            data-stage={state.stage}
            data-step={state.step}
            data-q={state.qIndex}
            data-score={state.score}
            data-anger={state.anger}
            data-warned={state.warned ? '1' : '0'}
            data-ending={ending?.key ?? ''}
            data-mode={mode}
            data-connecting={connecting ? '1' : '0'}
            data-audio={audioMode}
        >
            <div className="agc-bg" aria-hidden="true">
                <i className="agc-blob agc-blob-1" /><i className="agc-blob agc-blob-2" /><i className="agc-blob agc-blob-3" />
                <b className="agc-grain" />
            </div>

            {/* simulated status bar + island (the call screen covers the phone chrome) */}
            <div className="agc-status" aria-hidden="true">
                <span className="agc-status-time">{clock}</span>
                <span className="agc-status-island"><i /></span>
                <span className="agc-status-right">
                    <svg width="17" height="11" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="6" width="3" height="6" rx="1" /><rect x="10" y="3.5" width="3" height="8.5" rx="1" /><rect x="15" y="1" width="3" height="11" rx="1" /></svg>
                    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true"><path d="M8 11.2 5.7 8.8a3.3 3.3 0 0 1 4.6 0L8 11.2ZM8 7.4c-1.4 0-2.7.5-3.7 1.5L2.9 7.5A7.2 7.2 0 0 1 8 5.3c1.9 0 3.7.8 5.1 2.2l-1.4 1.4A5.2 5.2 0 0 0 8 7.4ZM8 3.3c-2.6 0-5 1-6.8 2.8L0 4.8A11.3 11.3 0 0 1 8 1.2c3.1 0 5.9 1.2 8 3.6L14.8 6A9.3 9.3 0 0 0 8 3.3Z" /></svg>
                    <svg width="25" height="12" viewBox="0 0 28 14" aria-hidden="true"><rect x="0.8" y="0.8" width="23" height="12.4" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" /><rect x="2.6" y="2.6" width="16" height="8.8" rx="2.2" fill="currentColor" /><path d="M25.6 4.6c1.2.3 1.9 1.2 1.9 2.4s-.7 2.1-1.9 2.4z" fill="currentColor" fillOpacity="0.55" /></svg>
                </span>
            </div>

            {/* ============================ INCOMING ============================ */}
            {state.stage === 'ringing' && mode === 'incoming' && (
                <section className="agc-screen agc-incoming" aria-label="مكالمة واردة من شونق">
                    <div className="agc-inc-top">
                        <span className="agc-inc-tag"><i aria-hidden="true" />مكالمة واردة · قصر باور</span>
                        <span className="agc-inc-net">STC · 5G</span>
                    </div>

                    <div className="agc-inc-main">
                        <div className="agc-inc-avatar" aria-hidden="true">
                            <i className="agc-ping" /><i className="agc-ping agc-ping-2" />
                            <span className="agc-inc-ring"><b>ش</b></span>
                        </div>
                        <h2 className="agc-inc-name">شونق</h2>
                        <p className="agc-inc-alias">«أبو شايع» · <span dir="ltr">@SHoNgxBoNgYT</span></p>
                        <span className="agc-inc-sub">مكالمة صوتية · جوال أبو سعد</span>
                        <div className="agc-inc-wave" aria-hidden="true">
                            {Array.from({ length: 20 }).map((_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.11}s` }} />)}
                        </div>
                        <p className="agc-inc-hint">شونق يبي يكلمك بموضوع مهم… عن تصوير في قصر باور 🏰</p>
                    </div>

                    {toast && <div className="agc-toast" role="status">{toast}</div>}

                    <div className="agc-inc-aux">
                        <button type="button" className="agc-aux-btn agc-remind" onClick={() => showToast('شونق ينتظر ردّك… لا تخليه يطول 🤙')}>
                            <span className="agc-aux-circle"><ClockGlyph /></span>
                            <em>تذكيري</em>
                        </button>
                        <button type="button" className="agc-aux-btn agc-message" onClick={() => showToast('شونق يبي يكلمك بصوت — ردّ عليه 📞')}>
                            <span className="agc-aux-circle"><MessageGlyph /></span>
                            <em>رسالة</em>
                        </button>
                    </div>

                    <div className="agc-inc-actions">
                        <button type="button" className="agc-round-btn is-decline agc-decline" onClick={declineCall}>
                            <span className="agc-round-circle"><PhoneOffGlyph /></span>
                            <span>رفض</span>
                        </button>
                        <button type="button" className="agc-round-btn is-accept agc-accept" onClick={acceptCall}>
                            <span className="agc-round-circle"><PhoneCallGlyph /></span>
                            <span>ردّ</span>
                        </button>
                    </div>
                    <p className="agc-inc-foot">💡 شونق هو نفسه «أبو شايع» — ناديه بهالاسم داخل المكالمة</p>
                </section>
            )}

            {/* ============================ OUTGOING / CONNECTING ============================ */}
            {state.stage === 'ringing' && mode === 'outgoing' && (
                <section className="agc-screen agc-connecting" aria-label="جاري الاتصال بشونق">
                    <div className="agc-inc-top">
                        <span className="agc-inc-tag"><i aria-hidden="true" />مكالمة صادرة · قصر باور</span>
                        <span className="agc-inc-net">STC · 5G</span>
                    </div>
                    <div className="agc-inc-main">
                        <div className="agc-inc-avatar" aria-hidden="true">
                            <i className="agc-ping" /><i className="agc-ping agc-ping-2" />
                            <span className="agc-inc-ring"><b>ش</b></span>
                        </div>
                        <h2 className="agc-inc-name">شونق</h2>
                        <p className="agc-inc-alias">«أبو شايع» · <span dir="ltr">@SHoNgxBoNgYT</span></p>
                        <span className="agc-inc-sub agc-connecting-txt">جارٍ الاتصال…</span>
                        <div className="agc-inc-wave" aria-hidden="true">
                            {Array.from({ length: 20 }).map((_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.11}s` }} />)}
                        </div>
                    </div>
                    <div className="agc-inc-actions agc-inc-actions-single">
                        <button type="button" className="agc-round-btn is-decline agc-cancel-outgoing" onClick={cancelOutgoing}>
                            <span className="agc-round-circle"><PhoneOffGlyph /></span>
                            <span>إلغاء</span>
                        </button>
                    </div>
                </section>
            )}

            {/* ============================ IN CALL ============================ */}
            {state.stage === 'inCall' && (
                <section className="agc-screen agc-call" aria-label="المكالمة جارية مع شونق">
                    {/* iOS 26 call header: timer + caller */}
                    <div className="agc-hero">
                        <div className="agc-hero-timer">
                            <i className="agc-live-dot" aria-hidden="true" />
                            <span>{formatClock(elapsed)}</span>
                        </div>
                        <h2 className="agc-hero-name">شونق</h2>
                        <p className="agc-hero-sub">«أبو شايع» · قصر باور 🏰</p>
                    </div>

                    {/* compact glass HUD: score + mood */}
                    <div className="agc-hud">
                        <span className="agc-pill agc-score-pill" role="status" aria-label={`نقاطك ${state.score} من ${MAX_SCORE}`}>
                            <i className="agc-resdots" aria-hidden="true">
                                {state.results.map((r, i) => (
                                    <i key={i} className={`agc-resdot is-${r}`} title={`${script.questions[i].title}: ${RESULT_LABELS[r]}`} />
                                ))}
                            </i>
                            <b>{arabicDigits(state.score)}</b><span>/{arabicDigits(MAX_SCORE)}</span>
                        </span>
                        <span className={`agc-pill agc-mood-pill is-level-${state.anger}`} aria-label={`مزاج شونق: ${angerLabel(state.anger)}`}>
                            <span className="agc-mood-label">مزاج شونق</span>
                            <b>{angerLabel(state.anger)}</b>
                            <i className="agc-anger-bars" aria-hidden="true">
                                {[0, 1, 2, 3, 4].map(i => <i key={i} className={i < state.anger ? 'is-on' : ''} />)}
                            </i>
                        </span>
                    </div>

                    <div className="agc-mid" ref={midRef}>
                        <div className="agc-mid-in">
                            {/* caption — glass card like iOS 26 "Hold This Call?" */}
                            <div className={`agc-caption spk-${displaySpeaker}${lineLive ? ' is-live' : ''}${waitingChoice ? ' is-waiting' : ''}`}>
                                <div className="agc-caption-head">
                                    <span className="agc-spk">
                                        <span className={`agc-who-dot${lineLive && displaySpeaker === 'shong' ? ' is-talking' : ''}`} aria-hidden="true">ش</span>
                                        <Wave live={lineLive} />
                                        {SPEAKER_LABEL[displaySpeaker]}
                                        {lineLive ? ' يتكلم…' : ''}
                                    </span>
                                    <span className="agc-caption-tools">
                                        <span className={`agc-audio-chip mode-${audioMode}`}>{MODE_LABEL[audioMode]}</span>
                                    </span>
                                </div>
                                <div className="agc-caption-body" key={lastLine?.seq ?? 0}>
                                    <p className="agc-caption-text" aria-live="polite">{displayText || '…'}</p>
                                </div>
                                {!waitingChoice && (
                                    <div className="agc-caption-foot">
                                        <span className="agc-turn-quiet">«تخطي» أو مسافة (Space) لتسريع الكلام</span>
                                        {currentId && <span className="agc-caption-dots" aria-hidden="true"><i /><i /><i /></span>}
                                    </div>
                                )}
                            </div>

                            {waitingChoice && state.choices.length > 0 && (
                                <div className={`agc-choices is-${state.step}`} role="group" aria-label="خيارات الرد">
                                    <div className="agc-choices-head">
                                        <h3>
                                            {state.step === 'options' && 'وش ترد على شونق؟'}
                                            {state.step === 'recovery' && 'شونق زعل… وش تسوي الحين؟'}
                                            {state.step === 'lastChance' && 'آخر فرصة!'}
                                        </h3>
                                        <span>
                                            {state.step === 'options' && 'اختر ردك — الترتيب يتغيّر كل مرة'}
                                            {state.step === 'recovery' && 'تهدئة بدون نقطة · عناد = حظر'}
                                            {state.step === 'lastChance' && 'اختر كلمتك الأخيرة'}
                                        </span>
                                    </div>

                                    <div className="agc-choice-list">
                                        {state.choices.map((c, i) => {
                                            const kind = optionKindOf(state, c.id);
                                            const meta = kind ? KIND_META[kind] : undefined;
                                            const showTag = meta && state.step !== 'options';
                                            return (
                                                <button
                                                    type="button"
                                                    key={c.id}
                                                    className="agc-choice"
                                                    data-choice-id={c.id}
                                                    onClick={() => choose(c.id)}
                                                    style={{ animationDelay: `${i * 55}ms` }}
                                                >
                                                    <span className="agc-choice-letter" aria-hidden="true">{arabicDigits(i + 1)}</span>
                                                    <span className="agc-choice-body">
                                                        {showTag && meta && (
                                                            <span className={`agc-choice-tag tone-${meta.tone}`}>
                                                                <span aria-hidden="true">{meta.icon}</span>{meta.label}
                                                            </span>
                                                        )}
                                                        <span className="agc-choice-text">{c.text}</span>
                                                    </span>
                                                    <span className="agc-choice-arrow" aria-hidden="true">
                                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 6 8.5 12l6 6" /></svg>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* iOS 26 "Hold This Call?"-style warning card */}
                    {state.warned && (
                        <div className="agc-hold-banner" role="note">
                            <div className="agc-hold-copy">
                                <b>⚠️ آخر تحذير من شونق</b>
                                <span>أي خطأ ثاني في موقف أساسي يعني إنهاء المكالمة والحظر فورًا.</span>
                            </div>
                            <span className="agc-hold-chip">حظر</span>
                        </div>
                    )}

                    {toast && <div className="agc-toast agc-toast-call" role="status">{toast}</div>}

                    {/* iOS 26 call pad: 2 rows × 3 glass buttons */}
                    <div className="agc-pad" role="group" aria-label="أزرار المكالمة">
                        <button type="button" className={`agc-pad-btn agc-speaker${speakerOn ? ' is-on' : ''}`} onClick={toggleSpeaker} aria-pressed={speakerOn}>
                            <span className="agc-pad-circle"><SpeakerGlyph /></span>
                            <em>مكبر الصوت</em>
                        </button>
                        <button type="button" className={`agc-pad-btn agc-mute${muted ? ' is-on' : ''}`} onClick={toggleMute} aria-pressed={muted}>
                            <span className="agc-pad-circle"><MuteGlyph /></span>
                            <em>{muted ? 'إلغاء الكتم' : 'كتم'}</em>
                        </button>
                        <button type="button" className="agc-pad-btn agc-log-toggle" onClick={() => { setMoreOpen(false); setLogOpen(true); }} aria-label="فتح سجل المكالمة">
                            <span className="agc-pad-circle"><LogGlyph /></span>
                            <em>السجل</em>
                        </button>

                        <button type="button" className="agc-pad-btn agc-more-toggle" onClick={() => { setLogOpen(false); setMoreOpen(true); }} aria-label="خيارات إضافية">
                            <span className="agc-pad-circle"><MoreGlyph /></span>
                            <em>المزيد</em>
                        </button>
                        <button type="button" className="agc-pad-btn agc-end agc-end-call" onClick={() => setConfirmEnd(true)} aria-label="إنهاء المكالمة">
                            <span className="agc-pad-circle agc-end-circle"><PhoneOffGlyph /></span>
                            <em>إنهاء</em>
                        </button>
                        <button type="button" className={`agc-pad-btn agc-skip${currentId ? '' : ' is-off'}`} onClick={skipLine} disabled={!currentId} aria-label="تخطي الجملة الحالية">
                            <span className="agc-pad-circle"><SkipGlyph /></span>
                            <em>تخطي</em>
                        </button>
                    </div>

                    {/* sheet backdrop (log + more) */}
                    <button
                        type="button"
                        className={`agc-sheet-backdrop${sheetOpen ? ' is-open' : ''}`}
                        aria-label="إغلاق"
                        tabIndex={sheetOpen ? 0 : -1}
                        onClick={() => { setLogOpen(false); setMoreOpen(false); }}
                    />

                    {/* call log drawer */}
                    <aside className={`agc-log agc-glass-sheet${logOpen ? ' is-open' : ''}`} aria-label="سجل المكالمة">
                        <div className="agc-log-head">
                            <div>
                                <h3>سجل المكالمة</h3>
                                <span>{arabicDigits(transcript.length)} جملة</span>
                            </div>
                            <button type="button" className="agc-log-close" onClick={() => setLogOpen(false)} aria-label="إغلاق السجل">
                                <CloseGlyph />
                            </button>
                        </div>
                        <div className="agc-log-list">
                            {transcript.map(t => (
                                <div key={t.seq} className={`agc-log-item spk-${t.speaker}`}>
                                    <span className="agc-log-spk">{SPEAKER_LABEL[t.speaker]}</span>
                                    <p>{t.text}</p>
                                </div>
                            ))}
                            <div ref={logEndRef} />
                        </div>
                    </aside>

                    {/* more options sheet */}
                    <aside className={`agc-more agc-glass-sheet${moreOpen ? ' is-open' : ''}`} aria-label="خيارات إضافية">
                        <div className="agc-log-head">
                            <div>
                                <h3>خيارات إضافية</h3>
                                <span>مكالمة شونق — قصر باور</span>
                            </div>
                            <button type="button" className="agc-log-close" onClick={() => setMoreOpen(false)} aria-label="إغلاق الخيارات">
                                <CloseGlyph />
                            </button>
                        </div>
                        <div className="agc-more-list">
                            <button type="button" className="agc-more-item" onClick={() => { setMoreOpen(false); setLogOpen(true); }}>
                                <span className="agc-more-ic"><LogGlyph /></span>
                                <span><b>سجل المكالمة</b><em>كل اللي انقال في المكالمة</em></span>
                            </button>
                            <button type="button" className="agc-more-item" onClick={restartCall}>
                                <span className="agc-more-ic"><RestartGlyph /></span>
                                <span><b>إعادة المكالمة من البداية</b><em>تبدأ من جديد مع شونق</em></span>
                            </button>
                            <button type="button" className="agc-more-item is-quiet" onClick={() => setMoreOpen(false)}>
                                <span className="agc-more-ic"><CloseGlyph /></span>
                                <span><b>إلغاء</b></span>
                            </button>
                        </div>
                    </aside>

                    {/* confirm hang up */}
                    {confirmEnd && (
                        <div className="agc-confirm" role="alertdialog" aria-label="تأكيد إنهاء المكالمة">
                            <div className="agc-confirm-card">
                                <span className="agc-confirm-ic" aria-hidden="true">📴</span>
                                <h3>تبي تسكّر الخط؟</h3>
                                <p>إذا سكّرت المكالمة الحين راح تخسر تقدمك مع شونق.</p>
                                <div className="agc-confirm-actions">
                                    <button type="button" className="is-cancel agc-confirm-no" onClick={() => setConfirmEnd(false)}>متابعة المكالمة</button>
                                    <button type="button" className="is-end agc-confirm-yes" onClick={confirmHangup}>إنهاء المكالمة</button>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            )}

            {/* ============================ ENDED ============================ */}
            {state.stage === 'ended' && ending && (
                <section className={`agc-screen agc-incoming agc-ended is-${ending.type}`} aria-labelledby="agc-end-title">
                    <div className="agc-inc-top">
                        <span className="agc-inc-tag"><i aria-hidden="true" />مكالمة صوتية</span>
                        <span className="agc-inc-net">STC · 5G</span>
                    </div>

                    <div className="agc-inc-main">
                        <div className="agc-inc-avatar" aria-hidden="true">
                            <span className="agc-end-ring"><b>ش</b></span>
                        </div>
                        <h2 id="agc-end-title" className="agc-inc-name">شونق</h2>
                        <p className="agc-end-status">
                            <span>انتهت المكالمة</span>
                            {elapsed > 0 && (
                                <>
                                    <i aria-hidden="true">·</i>
                                    <span dir="ltr">{formatClock(elapsed)}</span>
                                </>
                            )}
                        </p>
                    </div>

                    <div className="agc-inc-actions agc-inc-actions-single">
                        <button type="button" className="agc-round-btn is-decline agc-close-ended" onClick={closeEnded}>
                            <span className="agc-round-circle"><PhoneOffGlyph /></span>
                            <span>إغلاق</span>
                        </button>
                    </div>
                </section>
            )}

            <div className="agc-home-indicator" aria-hidden="true" />
        </div>
    );
}
