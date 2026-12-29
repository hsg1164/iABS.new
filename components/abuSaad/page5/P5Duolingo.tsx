import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-duo.css';

const Ico = P1Icon;

const UkFlag: React.FC<{ big?: boolean }> = ({ big }) => (
    <svg className={`p5duo-flag${big ? ' big' : ''}`} viewBox="0 0 60 36" aria-hidden="true">
        <rect width="60" height="36" fill="#012169" />
        <path d="M0 0 L60 36 M60 0 L0 36" stroke="#fff" strokeWidth="9" />
        <path d="M0 0 L60 36 M60 0 L0 36" stroke="#c8102e" strokeWidth="4" />
        <path d="M30 0 V36 M0 18 H60" stroke="#fff" strokeWidth="13" />
        <path d="M30 0 V36 M0 18 H60" stroke="#c8102e" strokeWidth="7" />
    </svg>
);

/* =====================================================================
   Curriculum — real English lessons with vocab, sentences & exercises
   ===================================================================== */
type Vocab = { en: string; ar: string; emoji: string; sent: string[]; sentAr: string; fill?: [string, string] };
type Lesson = { id: string; title: string; sub: string; icon: string; vocab: Vocab[] };
type Unit = { id: string; title: string; desc: string; color: string; lessons: Lesson[] };

const UNITS: Unit[] = [
    {
        id: 'u1', title: 'الوحدة 1', desc: 'الأساسيات: التحيات والتعريف بالنفس', color: '#58cc02', lessons: [
            { id: 'l1', title: 'التحيات', sub: 'قل مرحباً بالإنجليزية', icon: '👋', vocab: [
                { en: 'hello', ar: 'مرحباً', emoji: '👋', sent: ['Hello', 'my', 'friend'], sentAr: 'مرحباً يا صديقي' },
                { en: 'goodbye', ar: 'إلى اللقاء', emoji: '🙋', sent: ['Goodbye', 'and', 'see', 'you'], sentAr: 'إلى اللقاء وأراك لاحقاً' },
                { en: 'please', ar: 'من فضلك', emoji: '🙏', sent: ['Water', 'please'], sentAr: 'ماء من فضلك' },
                { en: 'thank you', ar: 'شكراً لك', emoji: '💚', sent: ['Thank', 'you', 'very', 'much'], sentAr: 'شكراً جزيلاً' },
            ] },
            { id: 'l2', title: 'الأشخاص', sub: 'الضمائر الأساسية', icon: '🧑', vocab: [
                { en: 'I', ar: 'أنا', emoji: '🙋‍♂️', sent: ['I', 'am', 'a', 'student'], sentAr: 'أنا طالب' },
                { en: 'you', ar: 'أنت', emoji: '👉', sent: ['You', 'are', 'my', 'friend'], sentAr: 'أنت صديقي' },
                { en: 'he', ar: 'هو', emoji: '👨', sent: ['He', 'is', 'a', 'teacher'], sentAr: 'هو معلم' },
                { en: 'she', ar: 'هي', emoji: '👩', sent: ['She', 'is', 'my', 'sister'], sentAr: 'هي أختي' },
            ] },
            { id: 'l3', title: 'الأفعال', sub: 'أفعال يومية مهمة', icon: '📖', vocab: [
                { en: 'read', ar: 'يقرأ', emoji: '📖', sent: ['I', 'read', 'a', 'book'], sentAr: 'أنا أقرأ كتاباً', fill: ['I ___ a book every night.', 'read'] },
                { en: 'write', ar: 'يكتب', emoji: '✍️', sent: ['She', 'can', 'write', 'well'], sentAr: 'هي تستطيع الكتابة جيداً', fill: ['She can ___ very well.', 'write'] },
                { en: 'speak', ar: 'يتحدث', emoji: '🗣️', sent: ['We', 'speak', 'English'], sentAr: 'نحن نتحدث الإنجليزية', fill: ['We ___ English every day.', 'speak'] },
                { en: 'learn', ar: 'يتعلّم', emoji: '🎓', sent: ['I', 'learn', 'English', 'daily'], sentAr: 'أتعلّم الإنجليزية يومياً', fill: ['I ___ English every day.', 'learn'] },
            ] },
            { id: 'l4', title: 'الطعام والشراب', sub: 'في المقهى والمطعم', icon: '☕', vocab: [
                { en: 'water', ar: 'ماء', emoji: '💧', sent: ['I', 'drink', 'water'], sentAr: 'أشرب الماء' },
                { en: 'coffee', ar: 'قهوة', emoji: '☕', sent: ['She', 'likes', 'coffee'], sentAr: 'هي تحب القهوة' },
                { en: 'bread', ar: 'خبز', emoji: '🍞', sent: ['We', 'eat', 'bread'], sentAr: 'نحن نأكل الخبز' },
                { en: 'milk', ar: 'حليب', emoji: '🥛', sent: ['The', 'milk', 'is', 'cold'], sentAr: 'الحليب بارد' },
            ] },
            { id: 'l5', title: 'العائلة', sub: 'تحدّث عن عائلتك', icon: '👨‍👩‍👧', vocab: [
                { en: 'family', ar: 'عائلة', emoji: '👨‍👩‍👧', sent: ['My', 'family', 'is', 'big'], sentAr: 'عائلتي كبيرة' },
                { en: 'mother', ar: 'أم', emoji: '👩', sent: ['My', 'mother', 'is', 'kind'], sentAr: 'أمي طيبة' },
                { en: 'father', ar: 'أب', emoji: '👨', sent: ['My', 'father', 'works', 'hard'], sentAr: 'أبي يعمل بجد' },
                { en: 'brother', ar: 'أخ', emoji: '👦', sent: ['This', 'is', 'my', 'brother'], sentAr: 'هذا أخي' },
            ] },
        ],
    },
    {
        id: 'u2', title: 'الوحدة 2', desc: 'الحياة اليومية: السفر والعمل', color: '#1cb0f6', lessons: [
            { id: 'l6', title: 'السفر', sub: 'في المطار والفندق', icon: '✈️', vocab: [
                { en: 'airport', ar: 'مطار', emoji: '🛫', sent: ['The', 'airport', 'is', 'near'], sentAr: 'المطار قريب' },
                { en: 'ticket', ar: 'تذكرة', emoji: '🎫', sent: ['I', 'need', 'a', 'ticket'], sentAr: 'أحتاج تذكرة', fill: ['I need a ___ for the flight.', 'ticket'] },
                { en: 'hotel', ar: 'فندق', emoji: '🏨', sent: ['The', 'hotel', 'is', 'clean'], sentAr: 'الفندق نظيف' },
                { en: 'city', ar: 'مدينة', emoji: '🏙️', sent: ['Riyadh', 'is', 'a', 'beautiful', 'city'], sentAr: 'الرياض مدينة جميلة' },
            ] },
            { id: 'l7', title: 'العمل', sub: 'مفردات المكتب', icon: '💼', vocab: [
                { en: 'office', ar: 'مكتب', emoji: '🏢', sent: ['I', 'work', 'in', 'an', 'office'], sentAr: 'أعمل في مكتب' },
                { en: 'meeting', ar: 'اجتماع', emoji: '📅', sent: ['The', 'meeting', 'is', 'at', 'nine'], sentAr: 'الاجتماع الساعة التاسعة', fill: ['The ___ starts at 9.', 'meeting'] },
                { en: 'computer', ar: 'حاسوب', emoji: '💻', sent: ['My', 'computer', 'is', 'fast'], sentAr: 'حاسوبي سريع' },
                { en: 'email', ar: 'بريد إلكتروني', emoji: '📧', sent: ['I', 'sent', 'an', 'email'], sentAr: 'أرسلت بريداً إلكترونياً' },
            ] },
            { id: 'l8', title: 'الألوان', sub: 'أضف وصفاً لإطلالتك', icon: '🎨', vocab: [
                { en: 'red', ar: 'أحمر', emoji: '🔴', sent: ['The', 'car', 'is', 'red'], sentAr: 'السيارة حمراء' },
                { en: 'blue', ar: 'أزرق', emoji: '🔵', sent: ['The', 'sky', 'is', 'blue'], sentAr: 'السماء زرقاء' },
                { en: 'green', ar: 'أخضر', emoji: '🟢', sent: ['The', 'tree', 'is', 'green'], sentAr: 'الشجرة خضراء' },
                { en: 'black', ar: 'أسود', emoji: '⚫', sent: ['I', 'like', 'the', 'black', 'phone'], sentAr: 'أحب الهاتف الأسود' },
            ] },
            { id: 'l9', title: 'الطقس والوقت', sub: 'تحدّث عن يومك', icon: '⛅', vocab: [
                { en: 'today', ar: 'اليوم', emoji: '📆', sent: ['Today', 'is', 'a', 'good', 'day'], sentAr: 'اليوم يوم جميل' },
                { en: 'morning', ar: 'صباح', emoji: '🌅', sent: ['Good', 'morning'], sentAr: 'صباح الخير' },
                { en: 'night', ar: 'ليل', emoji: '🌙', sent: ['The', 'night', 'is', 'calm'], sentAr: 'الليل هادئ' },
                { en: 'hot', ar: 'حار', emoji: '🔥', sent: ['The', 'weather', 'is', 'hot'], sentAr: 'الجو حار', fill: ['The weather is ___ in summer.', 'hot'] },
            ] },
        ],
    },
];

type Q =
    | { kind: 'mcq'; prompt: string; big: string; audio?: string; options: string[]; answer: number; hint: string; sub?: string }
    | { kind: 'listen'; prompt: string; audio: string; options: string[]; answer: number; hint: string }
    | { kind: 'build'; prompt: string; tokens: string[]; answer: string[]; hint: string; audio?: string }
    | { kind: 'fill'; prompt: string; before: string; after: string; options: string[]; answer: number; hint: string };

function shuffle<T>(a: T[]): T[] { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildQuestions(lesson: Lesson, pool: Vocab[]): Q[] {
    const v = lesson.vocab;
    const wrongAr = () => pool.filter(x => x.ar !== '').map(x => x.ar);
    const pickWrong = (correct: string, n: number, from: string[]) => {
        const others = shuffle(Array.from(new Set(from.filter(x => x !== correct))));
        return others.slice(0, n);
    };
    const qs: Q[] = [];
    const allAr = pool.map(x => x.ar);
    const allEn = pool.map(x => x.en);
    // 1) meaning en -> ar
    qs.push({ kind: 'mcq', prompt: 'ما معنى هذه الكلمة؟', big: v[0].emoji, sub: v[0].en, audio: v[0].en, options: shuffle([v[0].ar, ...pickWrong(v[0].ar, 3, allAr)]), answer: 0, hint: `${v[0].en} = ${v[0].ar}` });
    // 2) meaning ar -> en
    qs.push({ kind: 'mcq', prompt: `اختر الترجمة الإنجليزية لكلمة «${v[1].ar}»`, big: v[1].emoji, options: shuffle([v[1].en, ...pickWrong(v[1].en, 3, allEn)]), answer: 0, hint: `${v[1].ar} = ${v[1].en}` });
    // 3) listening
    qs.push({ kind: 'listen', prompt: 'استمع واختر المعنى الصحيح', audio: v[2].en, options: shuffle([v[2].ar, ...pickWrong(v[2].ar, 3, allAr)]), answer: 0, hint: `${v[2].en} = ${v[2].ar}` });
    // 4) build sentence 0
    qs.push({ kind: 'build', prompt: `ترجم هذه الجملة إلى الإنجليزية`, tokens: shuffle([...v[0].sent, ...(v[3].sent.slice(0, 2))]), answer: v[0].sent, hint: v[0].sentAr, audio: v[0].sent.join(' ') });
    // 5) fill in the blank (from vocab with fill or generated from sentence)
    const f = v.find(x => x.fill) || { fill: ['I ___ ' + v[2].en + '.', v[2].en] as [string, string], en: v[2].en, ar: v[2].ar };
    const [fsent, fword] = (f as Vocab).fill as [string, string];
    const [before, after] = fsent.split('___');
    const fopts = shuffle([fword, ...pickWrong(fword, 3, allEn)]);
    qs.push({ kind: 'fill', prompt: 'أكمل الجملة بالكلمة الصحيحة', before: before || '', after: after || '', options: fopts, answer: 0, hint: `${(f as Vocab).en} = ${(f as Vocab).ar}` });
    // 6) meaning word 4
    qs.push({ kind: 'mcq', prompt: 'اختر المعنى الصحيح', big: v[3].emoji, sub: v[3].en, audio: v[3].en, options: shuffle([v[3].ar, ...pickWrong(v[3].ar, 3, allAr)]), answer: 0, hint: `${v[3].en} = ${v[3].ar}` });
    // 7) build sentence 3
    qs.push({ kind: 'build', prompt: 'رتّب الكلمات لتكوين جملة صحيحة', tokens: shuffle([...v[3].sent, ...v[1].sent.slice(0, 2)].slice(0, Math.min(7, v[3].sent.length + 2))), answer: v[3].sent, hint: v[3].sentAr, audio: v[3].sent.join(' ') });
    // 8) listening word 1
    qs.push({ kind: 'listen', prompt: 'استمع مرة أخرى واختر الكلمة التي سمعتها', audio: v[1].en, options: shuffle([v[1].en, ...pickWrong(v[1].en, 3, allEn)]), answer: 0, hint: `${v[1].en} = ${v[1].ar}` });
    // fix answer indices after shuffle
    return qs.map(q => {
        if (q.kind === 'mcq' || q.kind === 'listen' || q.kind === 'fill') {
            const correct = q.kind === 'fill'
                ? ((f as Vocab).fill as [string, string])[1]
                : q.kind === 'listen'
                    ? (q.prompt.includes('سمعتها') ? v[1].en : v[2].ar)
                    : (q.prompt.includes('الإنجليزية') ? v[1].en : q.prompt.includes('المعنى الصحيح') ? v[3].ar : v[0].ar);
            return { ...q, answer: Math.max(0, q.options.indexOf(correct)) };
        }
        return q;
    });
}

const ALL_VOCAB = UNITS.flatMap(u => u.lessons.flatMap(l => l.vocab));

function speakEn(text: string, rate = 0.88) {
    try {
        const sy = window.speechSynthesis;
        if (!sy) return;
        sy.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = rate;
        const v = sy.getVoices().find(x => /en[-_]US/i.test(x.lang) && /Google|Samantha|Aria|Jenny|Zira/i.test(x.name)) || sy.getVoices().find(x => /en/i.test(x.lang));
        if (v) u.voice = v;
        sy.speak(u);
    } catch { /* audio not available */ }
}

type Save = { xp: number; streak: number; hearts: number; done: string[]; gems: number; lastDay: string };

const loadSave = (): Save => {
    try {
        const raw = localStorage.getItem('iabs-duo-v2');
        if (raw) {
            const s = JSON.parse(raw) as Save;
            const today = new Date().toISOString().slice(0, 10);
            let { xp, streak, hearts, done, gems, lastDay } = s;
            if (lastDay !== today) {
                const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
                if (lastDay !== y) streak = 0;
                hearts = 5;
                lastDay = today;
            }
            return { xp: xp || 0, streak: streak || 0, hearts: Math.min(5, hearts ?? 5), done: done || [], gems: gems ?? 120, lastDay };
        }
    } catch { /* ignore */ }
    return { xp: 120, streak: 7, hearts: 5, done: [], gems: 120, lastDay: new Date().toISOString().slice(0, 10) };
};

/* =====================================================================
   Main app
   ===================================================================== */
type Tab = 'learn' | 'practice' | 'league' | 'me';
type Screen = { k: 'tabs' } | { k: 'lesson'; lesson: Lesson; unit: Unit; review?: boolean } | { k: 'done'; xp: number; acc: number; secs: number; lesson: Lesson; review?: boolean };

const DuolingoApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [save, setSave] = useState<Save>(loadSave);
    const [tab, setTab] = useState<Tab>('learn');
    const [nav, setNav] = useState<Screen>({ k: 'tabs' });
    const [sheet, setSheet] = useState<'hearts' | 'gems' | 'course' | 'streak' | null>(null);
    const [card, setCard] = useState<number | null>(null);
    const [flip, setFlip] = useState(false);
    const [cardIdx, setCardIdx] = useState(0);

    useEffect(() => { try { localStorage.setItem('iabs-duo-v2', JSON.stringify(save)); } catch { /* ignore */ } }, [save]);

    const openLesson = (lesson: Lesson, unit: Unit, review = false) => {
        if (!review && save.hearts <= 0) { setSheet('hearts'); return; }
        setNav({ k: 'lesson', lesson, unit, review });
    };

    const finishLesson = (xp: number, acc: number, secs: number, lesson: Lesson, review?: boolean) => {
        setSave(s => {
            let done = s.done;
            if (!review && !done.includes(lesson.id)) done = [...done, lesson.id];
            const today = new Date().toISOString().slice(0, 10);
            const y = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
            const streak = s.streak === 0 ? 1 : (s.lastDay === today || s.lastDay === y ? s.streak : 1);
            return { ...s, xp: s.xp + xp, done, streak, gems: s.gems + (review ? 2 : 5), lastDay: today };
        });
        setNav({ k: 'done', xp, acc, secs, lesson, review });
    };

    if (nav.k === 'lesson') {
        return <LessonPlayer key={nav.lesson.id + (nav.review ? '-r' : '')} lesson={nav.lesson} review={nav.review} hearts={save.hearts}
            onLoseHeart={() => setSave(s => ({ ...s, hearts: Math.max(0, s.hearts - 1) }))}
            onRefillHearts={() => setSave(s => ({ ...s, hearts: 5 }))}
            onQuit={() => setNav({ k: 'tabs' })}
            onDone={(xp, acc, secs) => finishLesson(xp, acc, secs, nav.lesson, nav.review)} />;
    }
    if (nav.k === 'done') {
        return (
            <div className="aspv-page ap1 light p5duo p5duo-done">
                <div className="p5duo-donewrap">
                    <div className="p5duo-doneowl">🦉</div>
                    <h1>أحسنت! درس مكتمل 🎉</h1>
                    <p>{nav.review ? 'مراجعة ممتازة!' : `أكملت درس «${nav.lesson.title}»`}</p>
                    <div className="p5duo-reward">
                        <div><small>إجمالي XP</small><b>{nav.xp}</b></div>
                        <div><small>الدقة</small><b>{nav.acc}%</b></div>
                        <div><small>الوقت</small><b>{Math.floor(nav.secs / 60)}:{String(nav.secs % 60).padStart(2, '0')}</b></div>
                    </div>
                    <div className="p5duo-streakbar"><Ico n="fire" s={18} filled /><b>سلسلة {save.streak} أيام</b><span>استمر غداً لتحافظ عليها!</span></div>
                    <button className="p5duo-cta" onClick={() => setNav({ k: 'tabs' })}>متابعة</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    const nextLesson = UNITS.flatMap(u => u.lessons).find(l => !save.done.includes(l.id));
    const curUnit = UNITS.find(u => u.lessons.some(l => l.id === nextLesson?.id)) || UNITS[0];

    const vocab = ALL_VOCAB[cardIdx % ALL_VOCAB.length];

    return (
        <div className="aspv-page ap1 light p5duo">
            {tab === 'learn' && (
                <>
                    <header className="p5duo-top">
                        <button className="p5duo-stat" onClick={() => setSheet('course')}><UkFlag /><em>الإنجليزية</em></button>
                        <button className="p5duo-stat fire" onClick={() => setSheet('streak')}><Ico n="fire" s={19} filled /><b>{save.streak}</b></button>
                        <button className="p5duo-stat gem" onClick={() => setSheet('gems')}><i className="p5duo-gem" /><b>{save.gems}</b></button>
                        <button className="p5duo-stat heart" onClick={() => setSheet('hearts')}><Ico n="heart" s={19} filled /><b>{save.hearts}</b></button>
                    </header>
                    <div className="p5duo-scroll">
                        <div className="p5duo-banner" style={{ background: curUnit.color }}>
                            <div><small>{curUnit.title}</small><b>{curUnit.desc}</b></div>
                            <button onClick={() => toast.show('دليل الوحدة: ' + curUnit.lessons.map(l => l.title).join(' · '))}>دليل الوحدة</button>
                        </div>
                        <div className="p5duo-path">
                            {UNITS.map((u, ui) => (
                                <React.Fragment key={u.id}>
                                    {ui > 0 && (
                                        <div className="p5duo-unitsep" style={{ background: u.color }}>
                                            <small>{u.title}</small><b>{u.desc}</b>
                                        </div>
                                    )}
                                    {ui === 0 && <div className="p5duo-guide"><div className="p5duo-guideowl">🦉</div><div className="p5duo-bubble"><b>اختر درساً وابدأ التعلّم!</b><small>كل درس يمنحك XP ويقرّبك من الطلاقة</small></div></div>}
                                    <div className="p5duo-nodes">
                                        {u.lessons.map(l => {
                                            const done = save.done.includes(l.id);
                                            const isCur = nextLesson?.id === l.id;
                                            const prevDone = save.done.includes(u.lessons[u.lessons.findIndex(x => x.id === l.id) - 1]?.id || '');
                                            const unitOpen = ui === 0 || UNITS[ui - 1].lessons.every(x => save.done.includes(x.id));
                                            const unlocked = done || isCur || prevDone || (u.lessons[0].id === l.id && unitOpen);
                                            return (
                                                <div key={l.id} className={`p5duo-node ${done ? 'done' : isCur ? 'cur' : unlocked ? 'open' : 'locked'}`} style={{ ['--uc' as string]: u.color }}>
                                                    {isCur && <div className="p5duo-startbubble">ابدأ الدرس <Ico n="chev-d" s={14} /></div>}
                                                    <button aria-label={l.title} onClick={() => { if (unlocked) openLesson(l, u); else toast.show('أكمل الدروس السابقة أولاً 🔒'); }}>
                                                        <span className="p5duo-nodeic">{done ? <Ico n="star" s={26} filled /> : unlocked ? l.icon : <Ico n="lock" s={22} />}</span>
                                                        <em>{l.title}</em>
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <div className="p5duo-trophy"><span>🏆</span><b>صندوق الجوائز</b><small>أكمل وحدة كاملة لفتحه</small></div>
                                </React.Fragment>
                            ))}
                            <div className="p5duo-pathfoot">استمر! وصلت إلى {save.done.length} من {UNITS.reduce((a, u) => a + u.lessons.length, 0)} دروس ✨</div>
                        </div>
                    </div>
                </>
            )}

            {tab === 'practice' && (
                <div className="p5duo-tabwrap">
                    <header className="p5duo-tabhead"><h2>التمرين</h2><span>راجع ما تعلّمته</span></header>
                    <div className="p5duo-scroll">
                        <div className="p5duo-flashwrap">
                            <div className={`p5duo-flash${flip ? ' flip' : ''}`} onClick={() => setFlip(f => !f)} key={cardIdx + (flip ? 'b' : 'a')}>
                                <small>{flip ? 'المعنى' : 'الكلمة'}</small>
                                <b>{flip ? vocab.ar : vocab.en}</b>
                                <span>{flip ? vocab.sent.join(' ') : vocab.emoji}</span>
                                <em>اضغط لقلب البطاقة</em>
                            </div>
                            <div className="p5duo-flashrow">
                                <button onClick={() => { setFlip(false); setCardIdx(i => (i + ALL_VOCAB.length - 1) % ALL_VOCAB.length); }}>السابقة</button>
                                <button onClick={() => speakEn(vocab.en)}><Ico n="volume" s={19} /> استمع</button>
                                <button onClick={() => { setFlip(false); setCardIdx(i => (i + 1) % ALL_VOCAB.length); }}>التالية</button>
                            </div>
                        </div>
                        <div className="p5duo-tabsec"><b>تمارين سريعة</b><small>5 XP لكل تمرين</small></div>
                        <div className="p5duo-practice">
                            <button onClick={() => { const l = nextLesson || UNITS[1].lessons[0]; openLesson(l, UNITS.find(u => u.lessons.includes(l))!, true); }}><span style={{ background: '#d7ffb8', color: '#3f8f00' }}>🔁</span><div><b>مراجعة الكلمات</b><small>اختبر نفسك في كل ما تعلمته</small></div><Ico n="chev-l" s={17} /></button>
                            <button onClick={() => speakEn(ALL_VOCAB.slice(0, 6).map(v => v.en).join('. '))}><span style={{ background: '#ddf4ff', color: '#1cb0f6' }}>🎧</span><div><b>تدريب الاستماع</b><small>استمع إلى الكلمات الأساسية</small></div><Ico n="chev-l" s={17} /></button>
                            <button onClick={() => setCard(0)}><span style={{ background: '#fff0f0', color: '#ff4b4b' }}>🃏</span><div><b>بطاقات المفردات</b><small>{ALL_VOCAB.length} بطاقة تفاعلية</small></div><Ico n="chev-l" s={17} /></button>
                        </div>
                    </div>
                </div>
            )}

            {tab === 'league' && (
                <div className="p5duo-tabwrap">
                    <header className="p5duo-tabhead"><h2>الدوري</h2><span>دوري الزمرد</span></header>
                    <div className="p5duo-scroll">
                        <div className="p5duo-leaguehero"><span>🥇</span><div><b>دوري الزمرد</b><small>أفضل 10 يترقّون للدوري التالي</small></div></div>
                        <div className="p5duo-leaguelist">
                            {[['سارة', 480, '👩'], ['خالد', 420, '👨'], ['أبو سعد', save.xp, '👑'], ['نورة', 310, '👧'], ['فيصل', 260, '🧑'], ['ريم', 210, '👩‍🦰'], ['عبدالله', 180, '👦'], ['لمى', 140, '👧'], ['يوسف', 95, '👨'], ['هيا', 60, '👩']]
                                .sort((a, b) => (b[1] as number) - (a[1] as number))
                                .map(([n, x, e], i) => (
                                    <div key={n as string} className={`p5duo-lrow${n === 'أبو سعد' ? ' me' : ''}`}>
                                        <em>{i + 1}</em><span>{e}</span><b>{n}</b><small>{x} XP</small>
                                    </div>
                                ))}
                        </div>
                        <p className="p5duo-leaguefoot">ينتهي الدوري خلال 3 أيام · اجمع XP لتتقدم!</p>
                    </div>
                </div>
            )}

            {tab === 'me' && (
                <div className="p5duo-tabwrap">
                    <header className="p5duo-tabhead"><h2>الملف الشخصي</h2><span>أبو سعد</span></header>
                    <div className="p5duo-scroll">
                        <div className="p5duo-profilehead">
                            <div className="p5duo-avatar">🦉</div>
                            <div><b>أبو سعد</b><small>انضم في ديسمبر 2026</small></div>
                        </div>
                        <div className="p5duo-statsgrid">
                            <div><Ico n="fire" s={22} filled /><b>{save.streak}</b><small>أيام متتالية</small></div>
                            <div><Ico n="sparkle" s={22} /><b>{save.xp}</b><small>إجمالي XP</small></div>
                            <div><Ico n="trophy" s={22} /><b>الزمرد</b><small>الدوري الحالي</small></div>
                            <div><Ico n="book" s={22} /><b>{save.done.length}/{UNITS.reduce((a, u) => a + u.lessons.length, 0)}</b><small>دروس مكتملة</small></div>
                        </div>
                        <div className="p5duo-tabsec"><b>الإنجازات</b><small>2 مفتوحة</small></div>
                        <div className="p5duo-badges">
                            <div><span>🔥</span><b>سلسلة 7 أيام</b></div>
                            <div><span>📚</span><b>أول درس</b></div>
                            <div className="locked"><span>🏆</span><b>وحدة كاملة</b></div>
                            <div className="locked"><span>🎯</span><b>دقة 100%</b></div>
                        </div>
                        <div className="p5duo-links">
                            <button onClick={() => toast.show('إعدادات الحساب')}><Ico n="settings" s={18} /> الإعدادات</button>
                            <button onClick={() => toast.show('تم إرسال الدعوة')}><Ico n="user-plus" s={18} /> ادعُ صديقاً</button>
                            <button onClick={() => { setSave(s => ({ ...s, hearts: 5 })); toast.show('تمت إعادة تعبئة القلوب ✓'); }}><Ico n="heart" s={18} /> إعادة تعبئة القلوب</button>
                        </div>
                    </div>
                </div>
            )}

            <nav className="p5duo-nav">
                {([['learn', 'تعلّم', 'book'], ['practice', 'تمرين', 'puzzle'], ['league', 'الدوري', 'trophy'], ['me', 'الملف', 'person']] as [Tab, string, string][]).map(([k, l, i]) => (
                    <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Ico n={i} s={23} filled={tab === k} /><span>{l}</span></button>
                ))}
            </nav>

            {sheet && (
                <P1Sheet title={sheet === 'hearts' ? 'القلوب' : sheet === 'gems' ? 'الجواهر' : sheet === 'course' ? 'الدورة' : 'السلسلة'} onClose={() => setSheet(null)} className="ap1 light p5duo-sheet">
                    <div className="p5duo-sheetbody">
                        {sheet === 'hearts' && (<>
                            <div className="p5duo-sheethero heart"><Ico n="heart" s={44} filled /><b>{save.hearts} / 5 قلوب</b><p>كل خطأ يخسرك قلباً. تُعاد القلوب تلقائياً كل يوم، أو أكمل درساً للمراجعة لاستعادتها.</p></div>
                            <button className="p5duo-cta" onClick={() => { setSave(s => ({ ...s, hearts: 5 })); setSheet(null); toast.show('تمت تعبئة القلوب ✓'); }}>إعادة تعبئة الآن (مجاناً)</button>
                            <button className="p5duo-cta ghost" onClick={() => setSheet(null)}>لاحقاً</button>
                        </>)}
                        {sheet === 'gems' && (<>
                            <div className="p5duo-sheethero gem"><i className="p5duo-gem big" /><b>{save.gems} جوهرة</b><p>اجمع الجواهر بإكمال الدروس والمراجعة اليومية.</p></div>
                            <button className="p5duo-cta" onClick={() => { setSave(s => ({ ...s, gems: s.gems + 10 })); toast.show('ربحت 10 جواهر ✓'); }}>احصل على 10 جواهر مجاناً</button>
                        </>)}
                        {sheet === 'streak' && (<>
                            <div className="p5duo-sheethero fire"><Ico n="fire" s={44} filled /><b>{save.streak} أيام متتالية</b><p>أكمل درساً واحداً كل يوم للحفاظ على سلسلتك.</p></div>
                            <div className="p5duo-week">{['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map((d, i) => <span key={i} className={i <= 4 ? 'on' : ''}>{i <= 4 ? <Ico n="fire" s={16} filled /> : d}</span>)}</div>
                        </>)}
                        {sheet === 'course' && (<>
                            <div className="p5duo-sheethero"><UkFlag big /><b>الإنجليزية من العربية</b><p>دورتان و{save.done.length} دروس مكتملة. يمكنك التبديل بين الدورات من هنا.</p></div>
                            <button className="p5duo-cta" onClick={() => setSheet(null)}>متابعة دورة الإنجليزية</button>
                        </>)}
                    </div>
                </P1Sheet>
            )}

            {card !== null && (
                <P1Sheet title="بطاقات المفردات" onClose={() => setCard(null)} className="ap1 light p5duo-sheet">
                    <div className="p5duo-sheetbody">
                        <div className={`p5duo-flash big${flip ? ' flip' : ''}`} onClick={() => setFlip(f => !f)} key={card + (flip ? 'b' : 'a')}>
                            <small>{flip ? 'المعنى' : 'الكلمة'}</small><b>{flip ? vocab.ar : vocab.en}</b><span>{flip ? vocab.sent.join(' ') : vocab.emoji}</span><em>اضغط لقلب البطاقة</em>
                        </div>
                        <button className="p5duo-cta" onClick={() => speakEn(vocab.en)}><Ico n="volume" s={18} /> استمع للنطق</button>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   Lesson player — quiz engine with hearts, correction & XP
   ===================================================================== */
const LessonPlayer: React.FC<{ lesson: Lesson; review?: boolean; hearts: number; onLoseHeart: () => void; onRefillHearts: () => void; onQuit: () => void; onDone: (xp: number, acc: number, secs: number) => void }> = ({ lesson, review, hearts, onLoseHeart, onRefillHearts, onQuit, onDone }) => {
    const [qs] = useState<Q[]>(() => buildQuestions(lesson, ALL_VOCAB));
    const [idx, setIdx] = useState(0);
    const [picked, setPicked] = useState<number | null>(null);
    const [pickedTokens, setPickedTokens] = useState<number[]>([]);
    const [bank, setBank] = useState<number[]>([]);
    const [state, setState] = useState<'idle' | 'wrong' | 'right'>('idle');
    const [wrongCount, setWrongCount] = useState(0);
    const [correctCount, setCorrectCount] = useState(0);
    const [localHearts, setLocalHearts] = useState(hearts);
    const [outOfHearts, setOutOfHearts] = useState(false);
    const [quitAsk, setQuitAsk] = useState(false);
    const startRef = useRef(Date.now());
    const q = qs[Math.min(idx, qs.length - 1)];
    const progress = Math.round(((idx + (state !== 'idle' ? 1 : 0)) / qs.length) * 100);

    useEffect(() => {
        if (q.kind === 'build') setBank(shuffle(q.tokens.map((_, i) => i)));
        setPicked(null); setPickedTokens([]); setState('idle');
        if ((q.kind === 'listen') || (q.kind === 'mcq' && q.audio)) {
            const t = window.setTimeout(() => { if (q.kind === 'listen') speakEn(q.audio); else if (q.audio) speakEn(q.audio); }, 380);
            return () => window.clearTimeout(t);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [idx]);

    const answerOf = useCallback((): number | null => {
        if (q.kind === 'build') {
            const built = pickedTokens.map(i => q.tokens[i]).join(' ').trim().toLowerCase();
            return built === q.answer.join(' ').toLowerCase() ? 1 : 0;
        }
        if (picked === null) return null;
        return picked === q.answer ? 1 : 0;
    }, [q, picked, pickedTokens]);

    const canCheck = q.kind === 'build' ? pickedTokens.length > 0 : picked !== null;

    const check = () => {
        if (!canCheck || state !== 'idle') return;
        const ok = answerOf() === 1;
        if (ok) {
            setState('right'); setCorrectCount(c => c + 1);
            if (q.kind === 'build' && q.audio) speakEn(q.audio);
        } else {
            setState('wrong'); setWrongCount(w => w + 1);
            setLocalHearts(h => Math.max(0, h - 1));
            onLoseHeart();
        }
    };

    const next = () => {
        if (idx + 1 >= qs.length) {
            const secs = Math.max(1, Math.round((Date.now() - startRef.current) / 1000));
            const acc = Math.round((correctCount / qs.length) * 100);
            const xp = review ? Math.max(5, Math.round(correctCount * 2)) : Math.round((correctCount / qs.length) * 20);
            onDone(xp, acc, secs);
            return;
        }
        if (state === 'wrong' && localHearts <= 0) { setOutOfHearts(true); return; }
        setIdx(i => i + 1);
    };

    const skip = () => { if (state === 'idle') { setState('wrong'); setWrongCount(w => w + 1); setLocalHearts(h => Math.max(0, h - 1)); onLoseHeart(); } };

    if (outOfHearts) {
        return (
            <div className="aspv-page ap1 light p5duo p5duo-lesson">
                <div className="p5duo-heartout">
                    <div className="p5duo-sad">💔</div>
                    <h2>نفدت القلوب!</h2>
                    <p>لا تقلق، يمكنك إعادة تعبئة القلوب والمحاولة مرة أخرى.</p>
                    <button className="p5duo-cta" onClick={() => { onRefillHearts(); setLocalHearts(5); setOutOfHearts(false); setState('idle'); setPicked(null); setPickedTokens([]); }}><Ico n="heart" s={18} filled /> إعادة المحاولة بـ 5 قلوب</button>
                    <button className="p5duo-cta ghost" onClick={onQuit}>العودة للرئيسية</button>
                </div>
            </div>
        );
    }

    const rightAnswerText = q.kind === 'build' ? q.answer.join(' ') : q.options[q.answer];

    return (
        <div className={`aspv-page ap1 light p5duo p5duo-lesson${state !== 'idle' ? ' is-' + state : ''}`}>
            <header className="p5duo-lhead">
                <button aria-label="إغلاق" className="p5duo-lx" onClick={() => setQuitAsk(true)}><Ico n="x" s={22} sw={2.4} /></button>
                <div className="p5duo-lbar"><i style={{ width: `${Math.max(4, progress)}%` }} /></div>
                <div className="p5duo-lhearts"><Ico n="heart" s={20} filled /><b>{localHearts}</b></div>
            </header>

            <div className="p5duo-qwrap" key={idx}>
                <h2 className="p5duo-prompt">{q.prompt}</h2>

                {q.kind === 'mcq' && (
                    <>
                        <div className="p5duo-bigword">
                            <span className="p5duo-bigemoji">{q.big}</span>
                            {q.sub && <b dir="ltr">{q.sub}</b>}
                            {q.audio && <button className="p5duo-audio" onClick={() => speakEn(q.audio!)}><Ico n="volume" s={20} /> استمع</button>}
                        </div>
                        <div className="p5duo-opts">
                            {q.options.map((o, i) => (
                                <button key={o + i} dir={/^[\x00-\x7F\s]+$/.test(o) ? 'ltr' : 'rtl'} className={`p5duo-opt${picked === i ? ' sel' : ''}${state !== 'idle' && i === q.answer ? ' right' : ''}${state === 'wrong' && picked === i ? ' wrong' : ''}`} onClick={() => { if (state === 'idle') setPicked(i); }}>{o}</button>
                            ))}
                        </div>
                    </>
                )}

                {q.kind === 'listen' && (
                    <>
                        <button className="p5duo-speaker" onClick={() => speakEn(q.audio)}><span><Ico n="volume" s={36} /></span><em>اضغط للاستماع</em></button>
                        <div className="p5duo-opts">
                            {q.options.map((o, i) => (
                                <button key={o + i} className={`p5duo-opt${picked === i ? ' sel' : ''}${state !== 'idle' && i === q.answer ? ' right' : ''}${state === 'wrong' && picked === i ? ' wrong' : ''}`} onClick={() => { if (state === 'idle') setPicked(i); }}>{o}</button>
                            ))}
                        </div>
                    </>
                )}

                {q.kind === 'fill' && (
                    <>
                        <div className="p5duo-fill" dir="ltr">
                            <span>{q.before}</span>
                            <span className={`p5duo-blank${state !== 'idle' ? (state === 'right' ? ' right' : ' wrong') : ''}`}>{picked !== null && state === 'idle' ? q.options[picked] : state === 'wrong' ? q.options[picked as number] : state === 'right' ? q.options[q.answer] : '?'}</span>
                            <span>{q.after}</span>
                        </div>
                        <div className="p5duo-opts">
                            {q.options.map((o, i) => (
                                <button key={o + i} dir="ltr" className={`p5duo-opt${picked === i ? ' sel' : ''}${state !== 'idle' && i === q.answer ? ' right' : ''}${state === 'wrong' && picked === i ? ' wrong' : ''}`} onClick={() => { if (state === 'idle') setPicked(i); }}>{o}</button>
                            ))}
                        </div>
                    </>
                )}

                {q.kind === 'build' && (
                    <>
                        <div className="p5duo-buildarea">
                            {pickedTokens.length === 0 && <span className="p5duo-buildph">اضغط على الكلمات بالترتيب الصحيح</span>}
                            {pickedTokens.map((ti, k) => (
                                <button key={k} className="p5duo-tok in" dir="ltr" onClick={() => { if (state === 'idle') setPickedTokens(p => p.filter((_, x) => x !== k)); }}>{q.tokens[ti]}</button>
                            ))}
                        </div>
                        <div className="p5duo-bank">
                            {bank.map(bi => {
                                const used = pickedTokens.includes(bi);
                                return <button key={bi} className={`p5duo-tok${used ? ' used' : ''}`} dir="ltr" disabled={used || state !== 'idle'} onClick={() => { setPickedTokens(p => [...p, bi]); }}>{q.tokens[bi]}</button>;
                            })}
                        </div>
                    </>
                )}
            </div>

            <footer className={`p5duo-foot${state !== 'idle' ? ' ' + state : ''}`}>
                {state === 'idle' ? (
                    <div className="p5duo-footrow">
                        <button className="p5duo-skip" onClick={skip}>تخطّي</button>
                        <button className={`p5duo-cta${canCheck ? '' : ' off'}`} disabled={!canCheck} onClick={check}>تحقّق</button>
                    </div>
                ) : (
                    <div className="p5duo-feedback">
                        <div className="p5duo-fbmsg">
                            <span>{state === 'right' ? '✓' : '✕'}</span>
                            <div>
                                <b>{state === 'right' ? ['أحسنت!', 'ممتاز!', 'رائع جداً!'][idx % 3] : 'الإجابة الصحيحة'}</b>
                                {state === 'wrong' && <p dir={/^[\x00-\x7F\s]+$/.test(rightAnswerText) ? 'ltr' : 'rtl'}>{rightAnswerText}</p>}
                                <small>{q.hint}</small>
                            </div>
                        </div>
                        <button className={`p5duo-cta ${state}`} onClick={next}>{idx + 1 >= qs.length ? 'إنهاء الدرس' : 'متابعة'}</button>
                    </div>
                )}
            </footer>

            {quitAsk && (
                <P1Sheet title="إنهاء الدرس؟" onClose={() => setQuitAsk(false)} className="ap1 light p5duo-sheet">
                    <div className="p5duo-sheetbody">
                        <p className="p5duo-quitp">إذا غادرت الآن ستفقد تقدّمك في هذا الدرس.</p>
                        <button className="p5duo-cta" onClick={onQuit}>إنهاء الدرس</button>
                        <button className="p5duo-cta ghost" onClick={() => setQuitAsk(false)}>متابعة التعلّم</button>
                    </div>
                </P1Sheet>
            )}
        </div>
    );
};

export default DuolingoApp;
