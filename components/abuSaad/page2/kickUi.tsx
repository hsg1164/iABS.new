import React, { useCallback, useEffect, useRef, useState } from 'react';
import { P1Icon } from '../page1/P1Kit';
import { fmtK } from './p2-real';
import type { KCat, KChannel, KClip, KLive, KVod } from './kickApi';
import { fetchChannelFull } from './kickApi';

export const Ico = P1Icon;

/* ============================ inline icons ============================ */
export const ExpandIcon: React.FC<{ s?: number }> = ({ s = 16 }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
);
export const VolumeOffIcon: React.FC<{ s?: number }> = ({ s = 17 }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6" />
    </svg>
);

/* ============================ helpers ============================ */
export const fmtShort = (sec: number) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`;
};

export const fmtNum = (n: number) => Math.max(0, Math.round(n || 0)).toLocaleString('en-US');

export const timeAgo = (iso?: string): string => {
    if (!iso) return '';
    const t = new Date(iso).getTime();
    if (!Number.isFinite(t)) return '';
    const diff = Math.max(0, (Date.now() - t) / 1000);
    const ar = (n: number, one: string, two: string, many: string) => n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${many}` : `${n} ${one}`;
    if (diff < 60) return 'الآن';
    if (diff < 3600) return `قبل ${ar(Math.floor(diff / 60), 'دقيقة', 'دقيقتين', 'دقائق')}`;
    if (diff < 86400) return `قبل ${ar(Math.floor(diff / 3600), 'ساعة', 'ساعتين', 'ساعات')}`;
    if (diff < 30 * 86400) return `قبل ${ar(Math.floor(diff / 86400), 'يوم', 'يومين', 'أيام')}`;
    if (diff < 365 * 86400) return `قبل ${ar(Math.floor(diff / (30 * 86400)), 'شهر', 'شهرين', 'أشهر')}`;
    return `قبل ${ar(Math.floor(diff / (365 * 86400)), 'سنة', 'سنتين', 'سنوات')}`;
};

export const fmtDate = (iso?: string): string => {
    if (!iso) return '';
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return '';
    try {
        return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Riyadh' });
    } catch {
        return d.toISOString().slice(0, 10);
    }
};

export const langLabel = (lang?: string): string => {
    const l = (lang || '').toLowerCase();
    if (l.startsWith('ar')) return 'العربية';
    if (l.startsWith('en')) return 'English';
    if (l.startsWith('fr')) return 'Français';
    if (l.startsWith('de')) return 'Deutsch';
    if (l.startsWith('es')) return 'Español';
    if (l.startsWith('pt')) return 'Português';
    if (l.startsWith('ja')) return '日本語';
    if (l.startsWith('ko')) return '한국어';
    return lang || '';
};

export const isArabicText = (s: string) => /[\u0600-\u06FF]/.test(s || '');

export const displayClipTitle = (c: KClip, fallbackChannel?: string): string => {
    const t = (c.title || '').trim();
    if (t && !/^[.\-_!?؟،,]+$/.test(t)) return t;
    return `لقطة من ${c.channelName || fallbackChannel || 'بث مباشر'}`;
};

export const liveUrl = (slug: string) => `https://kick.com/${encodeURIComponent(slug)}`;
export const chatUrl = (slug: string) => `https://kick.com/${encodeURIComponent(slug)}/chat`;
export const playerUrl = (slug: string) => `https://player.kick.com/${encodeURIComponent(slug)}?autoplay=true&muted=true`;

/* متابعات المستخدم محفوظة محلياً (iABS افتراضياً — قناته) */
const FOLLOW_KEY = 'kt2-following-v2';
export const loadFollows = (): Record<string, boolean> => {
    try {
        const raw = localStorage.getItem(FOLLOW_KEY);
        if (raw) {
            const o = JSON.parse(raw);
            if (o && typeof o === 'object') {
                const out: Record<string, boolean> = {};
                Object.keys(o).forEach(k => { if (o[k]) out[k] = true; });
                return out;
            }
        }
    } catch { /* ignore */ }
    return { iabs: true };
};
export const saveFollows = (m: Record<string, boolean>) => {
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(m)); } catch { /* ignore */ }
};

/* ============================ atoms ============================ */
export const Avatar: React.FC<{ src?: string; name?: string; size?: number; live?: boolean; className?: string }> = ({ src, name = 'K', size = 36, live, className }) => {
    const [broken, setBroken] = useState(false);
    useEffect(() => { setBroken(false); }, [src]);
    const letter = (name || 'K').trim().charAt(0).toUpperCase() || 'K';
    return (
        <span className={`kt2-av${live ? ' live' : ''} ${className || ''}`} style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.4)) }}>
            {src && !broken ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} /> : <b>{letter}</b>}
        </span>
    );
};

export const SmartImg: React.FC<{ src?: string; alt?: string; className?: string; fallbackIcon?: string; eager?: boolean }> = ({ src, alt = '', className, fallbackIcon = 'video', eager }) => {
    const [broken, setBroken] = useState(false);
    useEffect(() => { setBroken(false); }, [src]);
    if (!src || broken) {
        return <span className={`kt2-imgph ${className || ''}`}><Ico n={fallbackIcon} s={28} /></span>;
    }
    return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBroken(true)} />;
};

export const Spinner: React.FC<{ sm?: boolean }> = ({ sm }) => <span className={`kt2-spin${sm ? ' sm' : ''}`} aria-label="جاري التحميل" />;

export const ErrorBox: React.FC<{ title?: string; detail?: string; onRetry?: () => void }> = ({ title = 'تعذّر الاتصال بـ Kick', detail = 'تحقق من اتصالك ثم أعد المحاولة', onRetry }) => (
    <div className="kt2-errbox" role="alert">
        <span className="kt2-err-ico"><Ico n="info" s={24} /></span>
        <b>{title}</b>
        <small>{detail}</small>
        {onRetry ? <button className="kt2-retry-btn" onClick={onRetry}>إعادة المحاولة</button> : null}
    </div>
);

export const SkelCards: React.FC<{ n?: number; row?: boolean }> = ({ n = 3, row }) => (
    <div className={row ? 'kt2-hrow' : 'kt2-skel-col'}>
        {Array.from({ length: n }).map((_, i) => (
            <div key={i} className={`kt2-skel ${row ? 'kt2-skel-card' : 'kt2-skel-row'}`}>
                {row ? <><span className="kt2-skel-thumb" /><span className="kt2-skel-line w70" /><span className="kt2-skel-line w45" /></> : <><span className="kt2-skel-av" /><span className="kt2-skel-lines"><span className="kt2-skel-line w60" /><span className="kt2-skel-line w35" /></span></>}
            </div>
        ))}
    </div>
);

/* ============================ cards ============================ */
export const StreamCard: React.FC<{ s: KLive; full?: boolean; onOpen: () => void }> = ({ s, full, onOpen }) => (
    <button className={`kt2-scard${full ? ' full' : ''}`} onClick={onOpen} aria-label={`مشاهدة بث ${s.name}`}>
        <div className="kt2-sthumb">
            <SmartImg src={s.thumb} alt="" fallbackIcon="live" />
            <span className="kt2-live-badge"><i /> LIVE</span>
            <span className="kt2-vpill kt2-vpill-r"><Ico n="eye" s={11} /> {fmtK(s.viewers)}</span>
            {s.cat ? <span className="kt2-cat-pill" dir="auto">{s.cat}</span> : null}
        </div>
        <div className="kt2-smeta">
            <Avatar src={s.avatar} name={s.name} size={34} live />
            <div className="kt2-sinfo">
                <div className="kt2-sname-row">
                    <b>{s.name}</b>
                    {s.verified && <Ico n="verified" s={13} className="kt2-verif" />}
                    {s.mature && <span className="kt2-tag kt2-tag-18">18+</span>}
                </div>
                <span className="kt2-stitle" dir="auto">{s.title || 'بث مباشر'}</span>
                <span className="kt2-scat" dir="auto">{s.cat || 'Kick'}{s.lang ? ` · ${langLabel(s.lang)}` : ''}</span>
            </div>
        </div>
    </button>
);

export const CatCard: React.FC<{ c: KCat; onOpen: () => void }> = ({ c, onOpen }) => (
    <button className="kt2-catcard" onClick={onOpen} aria-label={`فئة ${c.name}`}>
        <SmartImg src={c.thumb} alt={c.name} fallbackIcon="tv" />
        <div className="kt2-catcard-shade" />
        {c.viewers > 0 ? <span className="kt2-vpill"><i /> {fmtK(c.viewers)}</span> : null}
        <span className="kt2-catcard-name" dir="auto">{c.name}</span>
    </button>
);

export const ClipCard: React.FC<{ c: KClip; channelName?: string; avatar?: string; onOpen: () => void; showChannel?: boolean }> = ({ c, channelName, avatar, onOpen, showChannel }) => {
    const sub = [
        showChannel || !c.creator ? (c.channelName || channelName || '') : '',
        c.creator ? `بواسطة ${c.creator}` : '',
        timeAgo(c.createdAt),
    ].filter(Boolean).join(' · ');
    return (
        <button className="kt2-ccard" onClick={onOpen} aria-label={`تشغيل لقطة ${displayClipTitle(c, channelName)}`}>
            <span className="kt2-cthumb">
                <SmartImg src={c.thumb} alt="" fallbackIcon="video" />
                <span className="kt2-vpill"><Ico n="eye" s={11} /> {fmtK(c.views)}</span>
                {c.duration ? <span className="kt2-dur-badge">{fmtShort(c.duration)}</span> : null}
                <span className="kt2-playbadge kt2-playbadge-sm"><Ico n="play" s={15} filled /></span>
            </span>
            <span className="kt2-cmeta">
                <b className="kt2-ctitle" dir="auto">{displayClipTitle(c, channelName)}</b>
                <span className="kt2-csub">
                    {avatar ? <Avatar src={avatar} name={c.channelName || channelName} size={16} /> : null}
                    <small>{sub}</small>
                </span>
            </span>
        </button>
    );
};

export const HClipCard: React.FC<{ c: KClip; channelName?: string; onOpen: () => void; showChannel?: boolean }> = ({ c, channelName, onOpen, showChannel }) => (
    <button className="kt2-hclip" onClick={onOpen} aria-label={`تشغيل لقطة ${displayClipTitle(c, channelName)}`}>
        <span className="kt2-hclip-thumb">
            <SmartImg src={c.thumb} alt="" fallbackIcon="video" />
            {c.duration ? <span className="kt2-dur-badge">{fmtShort(c.duration)}</span> : null}
            <span className="kt2-vpill"><Ico n="eye" s={11} /> {fmtK(c.views)}</span>
            <span className="kt2-playbadge kt2-playbadge-sm"><Ico n="play" s={14} filled /></span>
        </span>
        <b className="kt2-hclip-title" dir="auto">{displayClipTitle(c, channelName)}</b>
        <small className="kt2-hclip-sub" dir="auto">{showChannel ? (c.channelName || channelName || '') + ' · ' : ''}{c.creator ? `بواسطة ${c.creator}` : 'لقطة Kick'}{c.createdAt ? ` · ${timeAgo(c.createdAt)}` : ''}</small>
    </button>
);

export const HVodCard: React.FC<{ v: KVod; showChannel?: boolean; onOpen: () => void }> = ({ v, showChannel, onOpen }) => (
    <button className="kt2-hclip" onClick={onOpen} aria-label={`تشغيل فيديو ${v.title}`}>
        <span className="kt2-hclip-thumb">
            <SmartImg src={v.thumb} alt="" fallbackIcon="video" />
            {v.duration ? <span className="kt2-dur-badge">{fmtShort(v.duration)}</span> : null}
            <span className="kt2-vpill"><Ico n="eye" s={11} /> {fmtK(v.views)}</span>
            <span className="kt2-playbadge kt2-playbadge-sm"><Ico n="play" s={14} filled /></span>
        </span>
        <b className="kt2-hclip-title" dir="auto">{v.title || 'فيديو مسجّل'}</b>
        <small className="kt2-hclip-sub" dir="auto">{showChannel ? `${v.channelName} · ` : ''}{v.cat ? `${v.cat} · ` : ''}{timeAgo(v.startTime)}</small>
    </button>
);

export const ChannelRow: React.FC<{
    name: string; slug: string; avatar?: string; verified?: boolean; live?: boolean;
    sub?: string; right?: React.ReactNode; onOpen: () => void;
}> = ({ name, slug, avatar, verified, live, sub, right, onOpen }) => (
    <div
        className="kt2-chrow"
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}
    >
        <Avatar src={avatar} name={name} size={42} live={live} />
        <div className="kt2-chinfo">
            <div className="kt2-sname-row">
                <b>{name}</b>
                {verified && <Ico n="verified" s={13} className="kt2-verif" />}
                {live ? <span className="kt2-ch-live"><i /> LIVE</span> : null}
            </div>
            <small dir="auto">{sub || `@${slug}`}</small>
        </div>
        {right ?? <span className="kt2-ch-go" aria-hidden="true"><Ico n="chev-r" s={17} /></span>}
    </div>
);

/* ============================ channel data hook ============================ */
export const useChannelData = (slug: string | null | undefined) => {
    const [data, setData] = useState<KChannel | null>(null);
    const [loading, setLoading] = useState(!!slug);
    const [err, setErr] = useState<string | null>(null);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        if (!slug) { setData(null); setLoading(false); setErr(null); return; }
        let alive = true;
        setLoading(true);
        setErr(null);
        fetchChannelFull(slug)
            .then(d => { if (alive) { setData(d); setLoading(false); } })
            .catch(e => { if (alive) { setErr(String(e?.message || 'error')); setLoading(false); } });
        return () => { alive = false; };
    }, [slug, tick]);

    const reload = useCallback(() => setTick(t => t + 1), []);
    return { data, loading, err, reload };
};

/* ============================ HLS player ============================ */
type HlsPlayerProps = {
    src: string | null;
    loading?: boolean;
    errText?: string | null;
    onRetry?: () => void;
    fallbackUrl?: string;
    poster?: string;
    loop?: boolean;
    top?: React.ReactNode;
};

export const HlsPlayer: React.FC<HlsPlayerProps> = ({ src, loading, errText, onRetry, fallbackUrl, poster, loop, top }) => {
    const wrapRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(true);
    const [cur, setCur] = useState(0);
    const [dur, setDur] = useState(0);
    const [buffering, setBuffering] = useState(false);
    const [fatal, setFatal] = useState(false);
    const [retry, setRetry] = useState(0);

    /* load HLS through hls.js (CORS مفتوح لروابط clips/vod) */
    useEffect(() => {
        const video = videoRef.current;
        if (!video || !src) return;
        let dead = false;
        let hls: any = null;
        setFatal(false);
        setBuffering(true);
        setCur(0);
        setDur(0);
        video.muted = true;
        const start = () => {
            video.muted = true;
            const p = video.play();
            if (p && typeof p.catch === 'function') p.catch(() => { video.muted = true; video.play().catch(() => { /* autoplay blocked */ }); });
        };
        import('hls.js').then(({ default: Hls }) => {
            if (dead) return;
            if (Hls.isSupported()) {
                hls = new Hls({ maxBufferLength: 30 });
                hls.on(Hls.Events.MANIFEST_PARSED, start);
                hls.on(Hls.Events.ERROR, (_e: any, data: any) => {
                    if (!data || !data.fatal) return;
                    if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                        try { hls.recoverMediaError(); return; } catch { /* ignore */ }
                    }
                    setFatal(true); setBuffering(false);
                });
                hls.loadSource(src);
                hls.attachMedia(video);
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
                video.addEventListener('loadedmetadata', start, { once: true });
            } else {
                setFatal(true); setBuffering(false);
            }
        }).catch(() => { if (!dead) { setFatal(true); setBuffering(false); } });
        return () => {
            dead = true;
            try { if (hls) hls.destroy(); } catch { /* ignore */ }
        };
    }, [src, retry]);

    const togglePlay = () => {
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) { const p = v.play(); if (p && p.catch) p.catch(() => { /* ignore */ }); }
        else v.pause();
    };
    const toggleMute = () => {
        const v = videoRef.current;
        if (!v) return;
        v.muted = !v.muted;
        setMuted(v.muted);
    };
    const seek = (val: number) => {
        const v = videoRef.current;
        if (!v) return;
        try { v.currentTime = val; setCur(val); } catch { /* ignore */ }
    };
    const toggleFs = () => {
        const el = wrapRef.current as any;
        const v = videoRef.current as any;
        try {
            if (document.fullscreenElement) { document.exitFullscreen?.(); return; }
            if (el?.requestFullscreen) {
                el.requestFullscreen().catch(() => { try { v?.webkitEnterFullscreen?.(); } catch { /* ignore */ } });
            } else if (v?.webkitEnterFullscreen) {
                v.webkitEnterFullscreen();
            }
        } catch { /* ignore */ }
    };

    const err = !loading && (errText || fatal);
    const showSpinner = !!src && !err && (loading || buffering) && !playing;

    return (
        <div className="kt2-player" ref={wrapRef}>
            {poster ? <img src={poster} alt="" className="kt2-vposter" /> : null}
            {src ? (
                <video
                    key={src}
                    ref={videoRef}
                    className="kt2-video"
                    playsInline
                    muted={muted}
                    loop={loop}
                    autoPlay
                    preload="auto"
                    poster={poster}
                    onClick={togglePlay}
                    onTimeUpdate={e => setCur(e.currentTarget.currentTime)}
                    onDurationChange={e => { const d = e.currentTarget.duration; if (Number.isFinite(d) && d > 0) setDur(d); }}
                    onLoadedMetadata={e => { const d = e.currentTarget.duration; if (Number.isFinite(d) && d > 0) setDur(d); }}
                    onPlay={() => { setPlaying(true); setBuffering(false); }}
                    onPause={() => setPlaying(false)}
                    onWaiting={() => setBuffering(true)}
                    onPlaying={() => { setBuffering(false); setPlaying(true); }}
                    onCanPlay={() => setBuffering(false)}
                    onEnded={() => setPlaying(false)}
                    onVolumeChange={e => setMuted(e.currentTarget.muted)}
                    onError={() => { if (videoRef.current?.currentSrc) { setFatal(true); setBuffering(false); } }}
                />
            ) : null}

            {top}

            {err ? (
                <div className="kt2-perr" onClick={e => e.stopPropagation()}>
                    <span className="kt2-perr-ico"><Ico n="info" s={24} /></span>
                    <b>{typeof err === 'string' ? err : 'تعذّر تشغيل هذا الفيديو'}</b>
                    <small>قد يكون الرابط منتهياً من Kick أو حدث انقطاع في الشبكة</small>
                    <div className="kt2-perr-btns">
                        <button className="kt2-retry-btn sm" onClick={() => { setRetry(r => r + 1); onRetry?.(); }}>إعادة المحاولة</button>
                        {fallbackUrl ? <a className="kt2-ghost-btn sm" href={fallbackUrl} target="_blank" rel="noopener noreferrer">فتح على Kick</a> : null}
                    </div>
                </div>
            ) : null}

            {showSpinner || (loading && !src) ? (
                <div className="kt2-pbuf"><Spinner /></div>
            ) : null}

            {!playing && src && !err && !loading ? (
                <span className="kt2-paused"><Ico n="play" s={28} filled /></span>
            ) : null}

            {src && !err && !loading ? (
                <div className="kt2-pbot kt2-pbot-ov" onClick={e => e.stopPropagation()}>
                    <div className="kt2-seekrow">
                        <span className="kt2-time">{fmtShort(cur)}</span>
                        <input
                            className="kt2-seek"
                            type="range"
                            min={0}
                            max={Math.max(1, dur || 1)}
                            step={0.1}
                            value={Math.min(cur, Math.max(1, dur || 1))}
                            onChange={e => seek(Number(e.target.value))}
                            aria-label="التقدم في الفيديو"
                            style={{ ['--kt-p' as any]: `${dur ? Math.min(100, (cur / dur) * 100) : 0}%` }}
                        />
                        <span className="kt2-time">{dur ? fmtShort(dur) : '--:--'}</span>
                    </div>
                    <div className="kt2-pbrow">
                        <div className="kt2-p-left">
                            <button className="kt2-pbtn" aria-label={playing ? 'إيقاف' : 'تشغيل'} onClick={togglePlay}>
                                <Ico n={playing ? 'pause' : 'play'} s={16} filled />
                            </button>
                            <button className="kt2-pbtn" aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'} onClick={toggleMute}>
                                {muted ? <VolumeOffIcon /> : <Ico n="volume" s={17} />}
                            </button>
                        </div>
                        <div className="kt2-p-right">
                            <button className="kt2-pbtn" aria-label="ملء الشاشة" onClick={toggleFs}><ExpandIcon /></button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
};
