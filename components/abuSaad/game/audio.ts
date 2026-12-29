// ============================================================
//  Abu Saad — "دعوة قصر باور" · voice playback + WebAudio SFX
//  - Plays the detected recording of each line (voiceFiles.json:
//    any audio file inside the line's folder), then falls back to
//    probing /abu-saad/game/voice/<folder>/voice.<ext>
//  - Falls back silently (returns "missing") when no recording yet
//  - Synthesises ringtone / UI sounds so the game feels alive
//    even before any recording is added
// ============================================================

import voiceLevels from './voiceLevels.json';

export type PlayResult = 'played' | 'skipped' | 'missing' | 'blocked' | 'stopped';
export type SfxKind = 'correct' | 'wrong' | 'select' | 'warn' | 'connect' | 'end' | 'block' | 'pop';

/* measured loudness compensation: شونق recordings are much quieter than أبو سعد's,
   so every line is lifted to the same target loudness (see voiceLevels.json). */
const LEVELS = voiceLevels as Record<string, number>;
const DEFAULT_GAIN: Record<'shong' | 'abu' | 'ring', number> = { shong: 3.6, abu: 1, ring: 2.45 };
function gainForLine(id: string): number {
    const g = LEVELS[id];
    if (typeof g === 'number' && g > 0) return g;
    if (id === 'ring') return DEFAULT_GAIN.ring;
    if (id.startsWith('s')) return DEFAULT_GAIN.shong;
    return DEFAULT_GAIN.abu;
}

const EXTS = ['mp3', 'm4a', 'wav', 'ogg', 'webm', 'opus'];

const BASE = (() => {
    const b = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
    return `${b.replace(/\/+$/, '')}/abu-saad/game/voice/`;
})();

function silentWavDataUrl(): string {
    // tiny valid WAV (0.03s of silence) used to unlock the audio element inside a user gesture
    const sampleRate = 8000;
    const samples = Math.floor(sampleRate * 0.03);
    const buffer = new ArrayBuffer(44 + samples * 2);
    const view = new DataView(buffer);
    const writeStr = (off: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF'); view.setUint32(4, 36 + samples * 2, true); writeStr(8, 'WAVE');
    writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    writeStr(36, 'data'); view.setUint32(40, samples * 2, true);
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return `data:audio/wav;base64,${btoa(binary)}`;
}

interface CurrentPlay {
    token: number;
    skip: () => void;
    stop: () => void;
}

export class CallAudio {
    private voiceEl: HTMLAudioElement | null = null;
    private ringEl: HTMLAudioElement | null = null;
    private ctx: AudioContext | null = null;
    private current: CurrentPlay | null = null;
    private token = 0;
    private extCache = new Map<string, string>();
    private folderOf: (id: string) => string;
    private fileOf: (id: string) => string | undefined;
    private muted = false;

    private ringPlaying = false;
    private ringProbeToken = 0;
    private ringSrcExt: string | null = null;
    private synthTimer: number | null = null;
    private silentUrl: string | null = null;

    /* WebAudio boost graph (gain per line + safety limiter) */
    private voiceGain: GainNode | null = null;
    private voiceSrc: MediaElementAudioSourceNode | null = null;
    private ringGain: GainNode | null = null;
    private ringSrc: MediaElementAudioSourceNode | null = null;
    private voiceLevel = 1;
    private ringLevel = DEFAULT_GAIN.ring;

    /** route a media element through gain → limiter → destination (falls back to direct output) */
    private attachGain(el: HTMLAudioElement, kind: 'voice' | 'ring'): GainNode | null {
        const ctx = this.ensureCtx();
        if (!ctx) return null;
        const existing = kind === 'voice' ? this.voiceGain : this.ringGain;
        const existingSrc = kind === 'voice' ? this.voiceSrc : this.ringSrc;
        if (existing && existingSrc) return existing;
        try {
            const src = ctx.createMediaElementSource(el);
            const gain = ctx.createGain();
            gain.gain.value = 0.0001;
            const limiter = ctx.createDynamicsCompressor();
            limiter.threshold.value = -2.5;
            limiter.knee.value = 4;
            limiter.ratio.value = 14;
            limiter.attack.value = 0.003;
            limiter.release.value = 0.12;
            src.connect(gain);
            gain.connect(limiter);
            limiter.connect(ctx.destination);
            if (kind === 'voice') { this.voiceSrc = src; this.voiceGain = gain; }
            else { this.ringSrc = src; this.ringGain = gain; }
            return gain;
        } catch {
            return null;
        }
    }

    private applyVoiceGain(level: number) {
        this.voiceLevel = level;
        const g = this.voiceGain?.gain;
        if (g) g.value = this.muted ? 0.0001 : level;
    }

    private applyRingGain() {
        this.ringLevel = DEFAULT_GAIN.ring;
        const g = this.ringGain?.gain;
        if (g) g.value = this.muted ? 0.0001 : this.ringLevel;
    }

    constructor(folders: Record<string, string>, files: Record<string, string> = {}) {
        this.folderOf = (id) => folders[id] || id;
        this.fileOf = (id) => files[id] || undefined;
    }

    /* ------------------------- lifecycle ------------------------- */
    setMuted(m: boolean) {
        this.muted = m;
        if (this.voiceEl) this.voiceEl.muted = m;
        if (this.ringEl) this.ringEl.muted = m;
        if (this.voiceGain) this.voiceGain.gain.value = m ? 0.0001 : this.voiceLevel;
        if (this.ringGain) this.ringGain.gain.value = m ? 0.0001 : this.ringLevel;
        if (m) this.stopRing();
    }

    destroy() {
        this.stopLine('stopped');
        this.stopRing();
        try { this.voiceEl?.pause(); } catch { /* noop */ }
        try { this.ringEl?.pause(); } catch { /* noop */ }
        try { this.voiceSrc?.disconnect(); } catch { /* noop */ }
        try { this.ringSrc?.disconnect(); } catch { /* noop */ }
        try { this.voiceGain?.disconnect(); } catch { /* noop */ }
        try { this.ringGain?.disconnect(); } catch { /* noop */ }
        try { if (this.ctx && this.ctx.state !== 'closed') void this.ctx.close(); } catch { /* noop */ }
        this.ctx = null;
    }

    /** call inside a user gesture (click) to unlock audio on iOS/Safari */
    unlock() {
        this.ensureCtx();
        const el = this.ensureVoiceEl();
        // don't overwrite a line that is already loading/playing
        if (this.current) return;
        try {
            if (!this.silentUrl) this.silentUrl = silentWavDataUrl();
            el.muted = true;
            el.src = this.silentUrl;
            const p = el.play();
            const done = () => {
                // only clean up if the element still holds the silent clip
                if (el.getAttribute('src') === this.silentUrl) {
                    try { el.pause(); } catch { /* noop */ }
                }
                el.muted = this.muted;
            };
            if (p && typeof p.then === 'function') p.then(done).catch(done); else done();
        } catch { /* noop */ }
    }

    private ensureVoiceEl(): HTMLAudioElement {
        if (!this.voiceEl) {
            this.voiceEl = new Audio();
            this.voiceEl.preload = 'auto';
            this.voiceEl.setAttribute('playsinline', 'true');
            this.attachGain(this.voiceEl, 'voice');
        }
        this.voiceEl.muted = this.muted;
        return this.voiceEl;
    }

    private ensureRingEl(): HTMLAudioElement {
        if (!this.ringEl) {
            this.ringEl = new Audio();
            this.ringEl.preload = 'auto';
            this.ringEl.loop = true;
            this.attachGain(this.ringEl, 'ring');
            this.applyRingGain();
        }
        this.ringEl.muted = this.muted;
        return this.ringEl;
    }

    private ensureCtx(): AudioContext | null {
        try {
            if (!this.ctx) {
                const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
                if (!AC) return null;
                this.ctx = new AC();
            }
            if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => { /* noop */ });
            return this.ctx;
        } catch {
            return null;
        }
    }

    private url(folder: string, ext: string): string {
        return `${BASE}${encodeURIComponent(folder)}/voice.${ext}`;
    }

    /** relative path from voiceFiles.json ("<folder>/<file>") → full encoded URL */
    private fileUrl(rel: string): string {
        return `${BASE}${rel.split('/').map(encodeURIComponent).join('/')}`;
    }

    /* ------------------------- probing ------------------------- */
    private attemptUrl(url: string, el: HTMLAudioElement, loop: boolean, timeoutMs: number): Promise<boolean> {
        return new Promise((resolve) => {
            let done = false;
            const finish = (ok: boolean) => {
                if (done) return;
                done = true;
                el.removeEventListener('canplay', onOk);
                el.removeEventListener('loadeddata', onOk);
                el.removeEventListener('error', onErr);
                window.clearTimeout(timer);
                resolve(ok);
            };
            const onOk = () => finish(true);
            const onErr = () => finish(false);
            const timer = window.setTimeout(() => finish(false), timeoutMs);
            el.addEventListener('canplay', onOk);
            el.addEventListener('loadeddata', onOk);
            el.addEventListener('error', onErr);
            el.loop = loop;
            try { el.pause(); } catch { /* noop */ }
            el.src = url;
            try { el.load(); } catch { /* noop */ }
        });
    }

    /* ------------------------- voice lines ------------------------- */
    stopLine(reason: 'stopped' | 'skipped' = 'stopped') {
        const c = this.current;
        if (!c) return;
        if (reason === 'skipped') c.skip(); else c.stop();
    }

    skip() {
        this.stopLine('skipped');
    }

    /** plays one recorded line if it exists; resolves when finished / skipped / missing */
    playLine(lineId: string): Promise<PlayResult> {
        this.stopLine('stopped');
        const token = ++this.token;
        const folder = this.folderOf(lineId);
        const el = this.ensureVoiceEl();
        el.muted = this.muted;
        this.applyVoiceGain(gainForLine(lineId));

        return new Promise<PlayResult>((resolve) => {
            let finished = false;
            const onEnded = () => finish('played');
            const onPlayError = () => finish('missing');
            const finish = (r: PlayResult) => {
                if (finished) return;
                finished = true;
                el.removeEventListener('ended', onEnded);
                el.removeEventListener('error', onPlayError);
                if (r !== 'played') { try { el.pause(); } catch { /* noop */ } }
                if (this.current && this.current.token === token) this.current = null;
                resolve(r);
            };
            this.current = { token, skip: () => finish('skipped'), stop: () => finish('stopped') };

            void (async () => {
                /* 1) the recording detected in this line's folder (any filename) */
                const file = this.fileOf(lineId);
                if (file) {
                    const ready = await this.attemptUrl(this.fileUrl(file), el, false, 2600);
                    if (finished || token !== this.token) return;
                    if (ready) {
                        let played = false;
                        try {
                            await el.play();
                            played = true;
                        } catch (err) {
                            if ((err as DOMException | undefined)?.name === 'NotAllowedError') { finish('blocked'); return; }
                        }
                        if (finished || token !== this.token) { try { el.pause(); } catch { /* noop */ } return; }
                        if (played) {
                            el.addEventListener('ended', onEnded);
                            el.addEventListener('error', onPlayError);
                            return;
                        }
                    }
                }
                /* 2) conventional voice.<ext> probing (covers manually renamed / newly added files) */
                const cached = this.extCache.get(lineId);
                const order = cached ? [cached, ...EXTS.filter(e => e !== cached)] : EXTS;
                for (const ext of order) {
                    if (finished || token !== this.token) return;
                    const ready = await this.attemptUrl(this.url(folder, ext), el, false, 2600);
                    if (finished || token !== this.token) return;
                    if (!ready) continue;
                    try {
                        await el.play();
                    } catch (err) {
                        const name = (err as DOMException | undefined)?.name;
                        if (name === 'NotAllowedError') { finish('blocked'); return; }
                        continue;
                    }
                    if (finished || token !== this.token) { try { el.pause(); } catch { /* noop */ } return; }
                    this.extCache.set(lineId, ext);
                    el.addEventListener('ended', onEnded);
                    el.addEventListener('error', onPlayError);
                    return;
                }
                finish('missing');
            })();
        });
    }

    /* ------------------------- ringtone ------------------------- */
    startRing() {
        if (this.muted || this.ringPlaying) return;
        this.ringPlaying = true;
        this.ringProbeToken += 1;
        this.ensureCtx();
        this.ensureRingEl();
        this.applyRingGain();
        this.startSynthRing();          // instant fallback ringtone
        void this.tryRecordedRing(this.ringProbeToken);
    }

    stopRing() {
        this.ringPlaying = false;
        this.ringProbeToken += 1;
        this.stopSynthRing();
        try { this.ringEl?.pause(); } catch { /* noop */ }
    }

    private async tryRecordedRing(probeToken: number) {
        const el = this.ensureRingEl();
        const urls: string[] = [];
        const file = this.fileOf('ring');
        if (file) urls.push(this.fileUrl(file));
        const folder = this.folderOf('ring');
        const order = this.ringSrcExt ? [this.ringSrcExt, ...EXTS.filter(e => e !== this.ringSrcExt)] : EXTS;
        for (const ext of order) urls.push(this.url(folder, ext));
        for (const u of urls) {
            if (probeToken !== this.ringProbeToken || !this.ringPlaying) return;
            const ready = await this.attemptUrl(u, el, true, 1600);
            if (probeToken !== this.ringProbeToken || !this.ringPlaying) return;
            if (!ready) continue;
            try {
                await el.play();
                if (probeToken !== this.ringProbeToken || !this.ringPlaying) { try { el.pause(); } catch { /* noop */ } return; }
                this.stopSynthRing();
            } catch { /* keep synth */ }
            return;
        }
    }

    private startSynthRing() {
        this.stopSynthRing();
        this.ringPattern();
        this.synthTimer = window.setInterval(() => this.ringPattern(), 2600);
    }

    private stopSynthRing() {
        if (this.synthTimer !== null) {
            window.clearInterval(this.synthTimer);
            this.synthTimer = null;
        }
    }

    private ringPattern() {
        const ctx = this.ensureCtx();
        if (!ctx || this.muted) return;
        const t = ctx.currentTime + 0.03;
        this.ringTrill(ctx, t);
        this.ringTrill(ctx, t + 0.72);
    }

    private ringTrill(ctx: AudioContext, t: number) {
        try {
            const master = ctx.createGain();
            master.gain.setValueAtTime(0.0001, t);
            master.gain.exponentialRampToValueAtTime(0.085, t + 0.04);
            master.gain.setValueAtTime(0.085, t + 0.4);
            master.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
            master.connect(ctx.destination);

            const o1 = ctx.createOscillator();
            o1.type = 'triangle'; o1.frequency.setValueAtTime(880, t);
            const g1 = ctx.createGain(); g1.gain.value = 0.55;
            o1.connect(g1).connect(master);

            const o2 = ctx.createOscillator();
            o2.type = 'sine'; o2.frequency.setValueAtTime(1318.5, t);
            const g2 = ctx.createGain(); g2.gain.value = 0.2;
            o2.connect(g2).connect(master);

            const lfo = ctx.createOscillator();
            lfo.type = 'sine'; lfo.frequency.setValueAtTime(20, t);
            const lg = ctx.createGain(); lg.gain.value = 0.045;
            lfo.connect(lg).connect(master.gain);

            o1.start(t); o2.start(t); lfo.start(t);
            o1.stop(t + 0.6); o2.stop(t + 0.6); lfo.stop(t + 0.6);
        } catch { /* noop */ }
    }

    /* ------------------------- SFX ------------------------- */
    private tone(ctx: AudioContext, freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.09, endFreq?: number) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, at);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), at + dur);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol, at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        osc.connect(g).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + dur + 0.03);
    }

    sfx(kind: SfxKind) {
        if (this.muted) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + 0.015;
        try {
            switch (kind) {
                case 'correct':
                    this.tone(ctx, 659.3, t, 0.16, 'triangle', 0.1);
                    this.tone(ctx, 880, t + 0.09, 0.18, 'triangle', 0.1);
                    this.tone(ctx, 1318.5, t + 0.18, 0.3, 'sine', 0.085);
                    break;
                case 'wrong':
                    this.tone(ctx, 196, t, 0.24, 'sawtooth', 0.055, 130);
                    this.tone(ctx, 155.6, t + 0.14, 0.3, 'sawtooth', 0.05, 98);
                    break;
                case 'select':
                    this.tone(ctx, 520, t, 0.07, 'triangle', 0.06, 640);
                    break;
                case 'warn':
                    this.tone(ctx, 466.2, t, 0.18, 'square', 0.045);
                    this.tone(ctx, 466.2, t + 0.26, 0.18, 'square', 0.045);
                    break;
                case 'connect':
                    this.tone(ctx, 523.3, t, 0.14, 'triangle', 0.07);
                    this.tone(ctx, 784, t + 0.12, 0.22, 'triangle', 0.07);
                    break;
                case 'end':
                    this.tone(ctx, 440, t, 0.2, 'triangle', 0.07, 392);
                    this.tone(ctx, 329.6, t + 0.16, 0.26, 'triangle', 0.06, 261.6);
                    break;
                case 'block':
                    this.tone(ctx, 123.5, t, 0.34, 'sawtooth', 0.06);
                    this.tone(ctx, 98, t + 0.22, 0.5, 'sawtooth', 0.06, 73.4);
                    break;
                case 'pop':
                    this.tone(ctx, 740, t, 0.07, 'sine', 0.05, 980);
                    break;
            }
        } catch { /* noop */ }
    }
}
