// ============================================================
//  Abu Saad — "دعوة قصر باور" · pure game engine
//  كل النصوص والفروع تجي من callScript.json (المصدر الوحيد)
// ============================================================
import raw from './callScript.json';

export type Speaker = 'shong' | 'abu' | 'sfx';

export interface ScriptLine {
    speaker: Speaker;
    section: string;
    tone: string;
    text: string;
    optional?: boolean;
}

export type SubChoiceKind = 'fix' | 'hangup' | 'stubborn' | 'insult' | 'block' | 'sorry' | 'drop' | 'stay';

export interface SubChoice {
    id: string;
    kind: SubChoiceKind;
    line: string;
    reaction?: string[];
    go?: string;
    promptLine?: string;
    note?: string;
}

export type RecoveryKind = 'fix' | 'stubborn' | 'hangup' | 'block' | 'drop' | 'lastchance';

export interface RecoveryOption {
    id: string;
    kind: RecoveryKind;
    line: string;
    reaction?: string[];
    go?: string;
    promptLine?: string;
    note?: string;
    choices?: SubChoice[];
}

export interface MainOption {
    id: string;
    kind: 'correct' | 'wrong';
    severity?: 'soft' | 'harsh';
    line: string;
    reaction?: string[];
    go?: string;
    promptLine?: string;
    recovery?: RecoveryOption[];
}

export interface Question {
    id: string;
    title: string;
    prompt: string;
    options: MainOption[];
}

export interface EndingDef {
    min: number;
    max: number;
    type: 'success' | 'warn' | 'block';
    title: string;
    tag: string;
    lines: string[];
    desc: string;
    epilogue?: string;
    note?: string;
}

export interface CallScript {
    meta: {
        id: string; title: string; series: string; caller: string; callerAlias: string;
        callerHandle: string; player: string; maxScore: number; totalQuestions: number;
    };
    lines: Record<string, ScriptLine>;
    questions: Question[];
    lastChance: { id: string; kind: SubChoiceKind; line: string }[];
    endings: Record<string, EndingDef>;
}

export const script = raw as unknown as CallScript;

/* ------------------------------ types ------------------------------ */
export type Stage = 'cover' | 'ringing' | 'inCall' | 'ended';
export type Step = 'none' | 'playing' | 'options' | 'recovery' | 'lastChance' | 'ended';
export type ResultMark = 'pending' | 'correct' | 'recovered' | 'failed';
export type EndingType = 'success' | 'warn' | 'block' | 'hangup';

export interface ChoiceView {
    id: string;
    line: string;
    text: string;
}

export interface EndingInfo {
    key: string;
    type: EndingType;
    title: string;
    tag: string;
    desc: string;
    epilogue?: string;
    note?: string;
}

interface LastChanceCtx {
    choices: SubChoice[];
    go?: string;
    promptLine?: string;
}

type Pending =
    | { t: 'question'; q: string; prompt?: string }
    | { t: 'mainOptions'; q: number }
    | { t: 'recovery'; q: number; optId: string }
    | { t: 'lastChance'; choices: SubChoice[]; go?: string; promptLine?: string }
    | { t: 'tier' }
    | { t: 'ending'; ending: EndingInfo };

export interface GameState {
    stage: Stage;
    step: Step;
    qIndex: number;
    score: number;
    anger: number;              // 0..4
    warned: boolean;
    consecutiveWrong: number;
    queue: string[];            // line ids waiting to be played (current = queue[0])
    lineSeq: number;            // bumped every time a new line becomes current
    pending: Pending | null;
    choices: ChoiceView[];
    lc: LastChanceCtx | null;
    selectedOptionId: string | null;
    results: ResultMark[];
    ending: EndingInfo | null;
    declines: number;
    stepCount: number;
}

export type GameAction =
    | { type: 'RING' }
    | { type: 'DECLINE' }
    | { type: 'ACCEPT' }
    | { type: 'RESTART' }
    | { type: 'HOME' }
    | { type: 'LINE_DONE'; lineSeq: number }
    | { type: 'CHOOSE'; id: string };

/* ------------------------------ helpers ------------------------------ */
export const lineText = (id: string): string => script.lines[id]?.text ?? '';
export const lineOf = (id: string): ScriptLine | undefined => script.lines[id];
export const questionById = (id: string): Question | undefined => script.questions.find(q => q.id === id);
const questionIndex = (id: string): number => Math.max(0, script.questions.findIndex(q => q.id === id));

export function shuffle<T>(arr: T[]): T[] {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export function arabicDigits(n: number | string): string {
    const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(n).replace(/\d/g, d => map[Number(d)]);
}

export function formatClock(totalSeconds: number): string {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const ANGER_LABELS = ['هادي', 'متضايق', 'منزعج', 'معصب', 'على وشك الانفجار!'];
export function angerLabel(anger: number): string {
    return ANGER_LABELS[Math.max(0, Math.min(4, anger))];
}

const emptyResults = (): ResultMark[] => script.questions.map(() => 'pending');

function enqueue(s: GameState, ids: string[]) {
    const clean = ids.filter(Boolean);
    if (!clean.length) return;
    if (s.queue.length === 0) s.lineSeq += 1;
    s.queue.push(...clean);
}

function nextAfter(go: string | undefined, promptLine?: string): Pending {
    if (!go || go === 'finish') return { t: 'tier' };
    return { t: 'question', q: go, prompt: promptLine };
}

function hangupEnding(note?: string): EndingInfo {
    return {
        key: 'hangup',
        type: 'hangup',
        title: 'انقطعت المكالمة',
        tag: '📴 انتهت المكالمة',
        desc: 'شونق سكّر الخط قبل ما تكمل الدعوة… وضاعت فرصة التصوير في قصر باور.',
        note,
        epilogue: 'بكرة الساعة ٧، قصر باور يستقبل شونق والشباب… وأبو سعد خارج الصورة. تقدر تعيد المكالمة من البداية وتغيّر النهاية.',
    };
}

function blockedEnding(note?: string): EndingInfo {
    return {
        key: 'blocked',
        type: 'block',
        title: 'تم حظرك',
        tag: '🚫 الرقم محظور',
        desc: 'شونق أنهى المكالمة وحظر رقم أبو سعد فورًا.',
        note,
        epilogue: 'ما عاد فيه اتصال ثاني… الحظر يعني الحظر. جرّب تعيد المكالمة من البداية وتعدّل أسلوبك مع أبو شايع.',
    };
}

function pickTier(score: number): { key: string } & EndingDef {
    for (const [key, def] of Object.entries(script.endings)) {
        if (score >= def.min && score <= def.max) return { key, ...def };
    }
    const fallbackKey = Object.keys(script.endings)[0];
    return { key: fallbackKey, ...script.endings[fallbackKey] };
}

/* ------------------------------ settle ------------------------------ */
function settle(s: GameState) {
    let guard = 0;
    while (s.queue.length === 0 && s.pending && s.stage === 'inCall' && guard++ < 30) {
        const p = s.pending;
        s.pending = null;
        switch (p.t) {
            case 'question': {
                const qi = questionIndex(p.q);
                s.qIndex = qi;
                s.step = 'playing';
                enqueue(s, [p.prompt || script.questions[qi].prompt]);
                s.pending = { t: 'mainOptions', q: qi };
                break;
            }
            case 'mainOptions': {
                s.qIndex = p.q;
                s.step = 'options';
                s.selectedOptionId = null;
                s.lc = null;
                s.choices = shuffle(script.questions[p.q].options.map(o => ({ id: o.id, line: o.line, text: lineText(o.line) })));
                s.stepCount += 1;
                break;
            }
            case 'recovery': {
                s.qIndex = p.q;
                const main = script.questions[p.q].options.find(o => o.id === p.optId);
                s.step = 'recovery';
                s.choices = shuffle((main?.recovery || []).map(o => ({ id: o.id, line: o.line, text: lineText(o.line) })));
                s.stepCount += 1;
                break;
            }
            case 'lastChance': {
                s.step = 'lastChance';
                s.lc = { choices: p.choices, go: p.go, promptLine: p.promptLine };
                s.choices = shuffle(p.choices.map(o => ({ id: o.id, line: o.line, text: lineText(o.line) })));
                s.stepCount += 1;
                break;
            }
            case 'tier': {
                const def = pickTier(s.score);
                s.lc = null;
                if (def.type === 'block') {
                    s.results = s.results.map(r => (r === 'correct' ? r : 'failed'));
                }
                enqueue(s, def.lines);
                s.pending = {
                    t: 'ending',
                    ending: {
                        key: def.key, type: def.type, title: def.title, tag: def.tag,
                        desc: def.desc, epilogue: def.epilogue, note: def.note,
                    },
                };
                break;
            }
            case 'ending': {
                s.ending = p.ending;
                s.stage = 'ended';
                s.step = 'ended';
                s.choices = [];
                s.lc = null;
                s.pending = null;
                break;
            }
        }
    }
}

/* ------------------------------ init ------------------------------ */
export function initialGame(): GameState {
    return {
        stage: 'cover', step: 'none', qIndex: -1, score: 0, anger: 0, warned: false, consecutiveWrong: 0,
        queue: [], lineSeq: 0, pending: null, choices: [], lc: null, selectedOptionId: null,
        results: emptyResults(), ending: null, declines: 0, stepCount: 0,
    };
}

function ringingState(declines = 0): GameState {
    return { ...initialGame(), stage: 'ringing', declines };
}

function callState(): GameState {
    const s: GameState = { ...initialGame(), stage: 'inCall', step: 'playing', qIndex: 0 };
    enqueue(s, ['s01', 'p01']);
    s.pending = { t: 'question', q: script.questions[0].id };
    return s;
}

/* ------------------------------ reducer ------------------------------ */
export function gameReducer(state: GameState, action: GameAction): GameState {
    switch (action.type) {
        case 'RING':
            return ringingState(0);
        case 'RESTART':
            return ringingState(0);
        case 'HOME':
            return initialGame();
        case 'DECLINE':
            if (state.stage !== 'ringing') return state;
            return { ...state, declines: Math.min(9, state.declines + 1) };
        case 'ACCEPT': {
            const s = callState();
            settle(s);
            return s;
        }
        case 'LINE_DONE': {
            if (state.stage !== 'inCall' || !state.queue.length || action.lineSeq !== state.lineSeq) return state;
            const s: GameState = { ...state, queue: state.queue.slice(1), lineSeq: state.lineSeq + 1 };
            settle(s);
            return s;
        }
        case 'CHOOSE':
            return choose(state, action.id);
        default:
            return state;
    }
}

function choose(state: GameState, id: string): GameState {
    if (state.stage !== 'inCall' || state.step === 'playing' || state.step === 'ended') return state;
    const s: GameState = { ...state, choices: [], lc: state.lc, results: state.results.slice() };

    if (s.step === 'options') {
        const q = script.questions[s.qIndex];
        const opt = q?.options.find(o => o.id === id);
        if (!opt) return state;
        s.step = 'playing';
        s.selectedOptionId = opt.id;
        enqueue(s, [opt.line, ...(opt.reaction || [])]);

        if (opt.kind === 'correct') {
            s.score = Math.min(script.meta.maxScore, s.score + 1);
            s.anger = Math.max(0, s.anger - 1);
            s.consecutiveWrong = 0;
            s.results[s.qIndex] = 'correct';
            s.pending = nextAfter(opt.go, opt.promptLine);
        } else {
            const harsh = opt.severity === 'harsh';
            const wasWarned = s.warned;
            s.anger = Math.min(4, s.anger + (harsh ? 2 : 1));
            s.consecutiveWrong += 1;
            s.results[s.qIndex] = 'recovered';
            if (wasWarned) {
                // تكرر الخطأ بعد التحذير → حظر فوري
                s.results[s.qIndex] = 'failed';
                enqueue(s, ['s_block']);
                s.pending = {
                    t: 'ending',
                    ending: blockedEnding('بعد ما حذّرك شونق ومنحك فرصة أخيرة، كررت نفس الأسلوب… فأنهى المكالمة وحظرك فورًا.'),
                };
            } else if (s.anger >= 4) {
                // وصلت عصبية شونق للحد الأقصى → حظر فوري
                s.results[s.qIndex] = 'failed';
                enqueue(s, ['s_block']);
                s.pending = {
                    t: 'ending',
                    ending: blockedEnding('ردودك المتكررة رفعت عصبية شونق للحد الأقصى… فأنهى المكالمة وحظرك على طول.'),
                };
            } else {
                // إذا وصلت العصبية ٣ → تحذير أخير قبل خيارات التصحيح
                if (s.anger >= 3) {
                    s.warned = true;
                    enqueue(s, ['s_warn']);
                }
                s.pending = { t: 'recovery', q: s.qIndex, optId: opt.id };
            }
        }
        settle(s);
        return s;
    }

    if (s.step === 'recovery') {
        const q = script.questions[s.qIndex];
        const main = q?.options.find(o => o.id === s.selectedOptionId);
        const rec = main?.recovery?.find(r => r.id === id);
        if (!rec) return state;
        s.step = 'playing';
        s.lc = null;
        enqueue(s, [rec.line, ...(rec.reaction || [])]);

        switch (rec.kind) {
            case 'fix': {
                // الاعتذار يهدّي الوضع ويكمّل المكالمة، لكنه لا يمسح التحذير السابق ولا يمنح نقطة
                s.anger = Math.max(0, s.anger - 1);
                s.consecutiveWrong = 0;
                s.pending = nextAfter(rec.go, rec.promptLine);
                break;
            }
            case 'stubborn': {
                // عناد → تحذير أخير ثم «آخر فرصة»
                s.anger = Math.min(4, s.anger + 1);
                s.warned = true;
                s.consecutiveWrong += 1;
                enqueue(s, ['s_warn']);
                s.pending = {
                    t: 'lastChance',
                    choices: script.lastChance.map(c => ({ id: c.id, kind: c.kind, line: c.line })),
                    go: rec.go,
                    promptLine: rec.promptLine,
                };
                break;
            }
            case 'lastchance': {
                // خيار آخر فرصة مخصص داخل الموقف (مثل عناد التفاعل الأول)
                s.warned = true;
                s.consecutiveWrong += 1;
                enqueue(s, ['s_warn']);
                s.pending = { t: 'lastChance', choices: rec.choices || [], go: rec.go, promptLine: rec.promptLine };
                break;
            }
            case 'hangup': {
                s.results[s.qIndex] = 'failed';
                s.pending = { t: 'ending', ending: hangupEnding(rec.note) };
                break;
            }
            case 'block': {
                s.results[s.qIndex] = 'failed';
                s.pending = { t: 'ending', ending: blockedEnding(rec.note) };
                break;
            }
            case 'drop': {
                s.results[s.qIndex] = 'failed';
                if (s.warned) {
                    enqueue(s, ['s_block']);
                    s.pending = {
                        t: 'ending',
                        ending: blockedEnding(`${rec.note || ''} ولأنك كررت الاستفزاز بعد التحذير، تحوّل الإنهاء إلى حظر فوري.`.trim()),
                    };
                } else {
                    s.pending = { t: 'ending', ending: hangupEnding(rec.note) };
                }
                break;
            }
        }
        settle(s);
        return s;
    }

    if (s.step === 'lastChance' && s.lc) {
        const ctx = s.lc;
        const ch = ctx.choices.find(c => c.id === id);
        if (!ch) return state;
        s.step = 'playing';
        s.lc = null;
        enqueue(s, [ch.line, ...(ch.reaction || [])]);

        switch (ch.kind) {
            case 'sorry': {
                enqueue(s, ['s_lc_accept']);
                s.warned = true;
                s.anger = Math.max(0, s.anger - 1);
                s.consecutiveWrong = 0;
                s.pending = nextAfter(ctx.go, ctx.promptLine);
                break;
            }
            case 'fix': {
                s.anger = Math.max(0, s.anger - 1);
                s.consecutiveWrong = 0;
                s.pending = nextAfter(ch.go ?? ctx.go, ch.promptLine ?? ctx.promptLine);
                break;
            }
            case 'hangup': {
                s.results[s.qIndex] = 'failed';
                s.pending = { t: 'ending', ending: hangupEnding(ch.note) };
                break;
            }
            case 'stubborn': {
                s.results[s.qIndex] = 'failed';
                enqueue(s, ['s_block']);
                s.pending = {
                    t: 'ending',
                    ending: blockedEnding('بعد ما حذّرك شونق ومنحك آخر فرصة، اخترت العناد بدل الاعتذار… فأنهى المكالمة وحظرك فورًا.'),
                };
                break;
            }
            case 'insult': {
                s.results[s.qIndex] = 'failed';
                enqueue(s, ['s_block_insult']);
                s.pending = { t: 'ending', ending: blockedEnding('ردّيت على شونق بإهانة مباشرة في آخر فرصة… فحظرك على الفور.') };
                break;
            }
            case 'block': {
                s.results[s.qIndex] = 'failed';
                s.pending = { t: 'ending', ending: blockedEnding(ch.note) };
                break;
            }
            case 'drop': {
                s.results[s.qIndex] = 'failed';
                if (s.warned) {
                    enqueue(s, ['s_block']);
                    s.pending = { t: 'ending', ending: blockedEnding(`${ch.note || ''} ولأنك كررت الاستفزاز بعد التحذير، تحوّل الإنهاء إلى حظر فوري.`.trim()) };
                } else {
                    s.pending = { t: 'ending', ending: hangupEnding(ch.note) };
                }
                break;
            }
            default: {
                // unknown / staying: continue calmly
                s.pending = nextAfter(ch.go ?? ctx.go, ch.promptLine ?? ctx.promptLine);
            }
        }
        settle(s);
        return s;
    }

    return state;
}

/* ------------------------------ misc ------------------------------ */
/** milliseconds to keep a caption on screen when there is no audio file */
export function readingDelay(text: string): number {
    const words = text.trim().split(/\s+/).length;
    return Math.max(1500, Math.min(6000, 900 + words * 250));
}

export const RESULT_LABELS: Record<ResultMark, string> = {
    pending: 'ما وصلنا لهذا الموقف',
    correct: 'إجابة صحيحة من أول مرة',
    recovered: 'خطأ وتم تداركه بدون نقطة',
    failed: 'انتهت عنده المكالمة',
};
