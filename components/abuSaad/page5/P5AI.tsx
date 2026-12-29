import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { askAssistantApp, speakSaudiText, transcribeWa } from '../page2/p2-wa-ai';
import './page5-ai.css';

const Ico = P1Icon;

/* =====================================================================
   Local "AI" engine — keyword-aware replies with optional reasoning trace
   ===================================================================== */
type Reply = { think?: string; text: string; follow?: string[] };

const enWord: Record<string, string> = {
    book: 'كتاب', water: 'ماء', coffee: 'قهوة', morning: 'صباح', night: 'ليل', friend: 'صديق', city: 'مدينة',
    house: 'منزل', school: 'مدرسة', work: 'عمل', family: 'عائلة', food: 'طعام', travel: 'سفر', happy: 'سعيد',
    learn: 'يتعلّم', read: 'يقرأ', write: 'يكتب', speak: 'يتحدث', listen: 'يستمع', run: 'يجري', walk: 'يمشي',
    car: 'سيارة', phone: 'هاتف', time: 'وقت', day: 'يوم', good: 'جيد', beautiful: 'جميل', big: 'كبير', small: 'صغير',
};

function enReply(q: string): Reply | null {
    const m = q.match(/ترجم|translate|معنى|meaning|كلمة|word/i);
    if (!m) return null;
    const found = Object.keys(enWord).find(w => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`, 'i').test(q));
    if (found) {
        return {
            text: `كلمة **${found}** تعني «${enWord[found]}» بالعربية.\n\nمثال:\n• I read a ${found} every night.\n  أقرأ ${enWord[found]} كل ليلة.\n\nهل تريد مثالاً آخر أو جملة تستخدمها في محادثة؟`,
            follow: ['أعطني 3 جمل بكلمة ' + found, 'كيف أستخدمها في سؤال؟'],
        };
    }
    return {
        text: `يمكنني مساعدتك في الترجمة بين العربية والإنجليزية ✨\n\nاكتب الكلمة الإنجليزية وسأشرح معناها مع أمثلة، مثل:\n• **book** → كتاب\n• **morning** → صباح\n• **travel** → سفر\n\nأو اكتب جملة كاملة لأترجمها وأوضح قواعدها.`,
        follow: ['معنى كلمة book', 'ترجم: I love learning English'],
    };
}

function replyFor(q: string, variant: 'gpt' | 'claude'): Reply {
    const t = q.trim();
    const low = t.toLowerCase();
    if (/^(سلام|مرحبا|هلا|السلام|hi|hello|hey)/.test(low)) {
        return {
            think: 'المستخدم يلقي تحية. سأرد بترحيب دافئ وأعرض المساعدة في أكثر من مجال: الكتابة، البرمجة، التخطيط، الترجمة.',
            text: `أهلاً وسهلاً أبا سعد 👋\n\nكيف أقدر أساعدك اليوم؟ أقدر معك في:\n• كتابة وصياغة الرسائل والتقارير\n• شرح أفكار البرمجة وحل المشكلات\n• الترجمة والتعلّم والتدريب على الإنجليزية\n• تخطيط السفر والميزانية والمشتريات\n\nاسألني بأي أسلوب يناسبك.`,
            follow: ['خطة يوم مثالية للتركيز', 'علّمني 5 كلمات إنجليزية جديدة'],
        };
    }
    const en = enReply(t);
    if (en) return en;
    if (/من أنت|who are you|عرف بنفسك/.test(low)) {
        return {
            think: 'سؤال تعريفي. سأعرّف بنفسي باختصار دون مبالغة، ثم أذكر أمثلة عملية لما يمكنني فعله.',
            text: `أنا مساعدك الذكي داخل هاتف iABS 🤖\n\nأعمل محلياً على جهازك، وأجيب بالعربية والإنجليزية. أستطيع تلخيص النصوص، كتابة الرسائل، شرح المفاهيم، توليد الأفكار، إعداد قوائم المهام، والترجمة.\n\nجرّب أن تطلب مني شيئاً محدداً — كلما كان الطلب أوضح كانت النتيجة أفضل.`,
            follow: ['لخص لي فوائد القراءة اليومية', 'اكتب رسالة شكر لمعلم'],
        };
    }
    if (/إنجليزي|انجليزي|english|لغه|لغة/.test(low)) {
        return {
            think: 'طلب تعلّم إنجليزية. سأقدّم درساً مصغراً: 5 كلمات + جملة تطبيقية + سؤال للمستخدم.',
            text: `درس مصغّر في الإنجليزية 🇬🇧\n\n1) **improve** — يُحسّن\n   I want to improve my English.\n2) **practice** — يتدرّب / تدريب\n   Practice makes perfect.\n3) **confident** — واثق\n   Speak slowly and stay confident.\n4) **habit** — عادة\n   Reading is a daily habit.\n5) **fluent** — طليق\n   She is fluent in three languages.\n\n🎯 مهمة سريعة: كوّن جملة باستخدام كلمة **habit** ثم أرسلها لي لأصححها.`,
            follow: ['صحح جملتي', 'كلمات جديدة عن العمل'],
        };
    }
    if (/برمج|كود|react|javascript|python|programming/.test(low)) {
        return {
            think: 'طلب تقني. سأعطي مثالاً عملياً مختصراً مع شرح الخطوات بدل التنظير.',
            text: `إليك مثالاً عملياً في JavaScript — دالة تنسيق السعر بالريال:\n\n\`\`\`js\nconst riyal = (n) =>\n  new Intl.NumberFormat('ar-SA', {\n    style: 'currency', currency: 'SAR',\n  }).format(n);\n\nconsole.log(riyal(1250)); // ١٬٢٥٠٫٠٠ ر.س\n\`\`\`\n\n💡 الفكرة: استخدام \`Intl\` يتجنب كتابة منطق يدوي للتنسيق ويدعم العربية تلقائياً.\n\nما الذي تريد بناءه؟ أستطيع اقتراح بنية المشروع أو شرح أي سطر.`,
            follow: ['اشرح لي React hooks', 'أعطني فكرة مشروع صغير'],
        };
    }
    if (/سفر|رحلة|إجازة|العلا|أبها|riyadh|travel/.test(low)) {
        return {
            think: 'طلب تخطيط سفر. سأقترح برنامجاً عملياً مقسّماً على الأيام مع نصائح مختصرة.',
            text: `برنامج 3 أيام مقترح في **أبها** 🌿\n\n📅 اليوم الأول — الوصول والمدينة\n• الوصول ظهراً والسكن في فندق قرب السودة\n• جولة المساء في ممشى الضباب\n\n📅 اليوم الثاني — الطبيعة\n• منتزه السودة وجسر الضباب صباحاً\n• قرية المقصورة التراثية عصراً\n• عشاء في مطعم جبلي\n\n📅 اليوم الثالث — الطريق\n• زيارة الشلالات ثم الجبل الأخضر\n• التوجه إلى أحد أسواق العسل\n\n💡 نصائح: احجز الشاليه قبل 5 أيام على الأقل في الإجازات، وخذ جاكيت خفيفاً لأن الحرارة تنخفض ليلاً.`,
            follow: ['جدول 3 أيام في الرياض', 'ميزانية رحلة عائلية'],
        };
    }
    if (/لعبة|ألعاب|game|gaming/.test(low)) {
        return {
            text: `ألعاب تستحق التجربة هذا العام 🎮\n\n• **لعبة استراتيجية与经济**: ممتازة للجلسات القصيرة\n• **مغامرات عالم مفتوح**: قصصية وتستغرق 40+ ساعة\n• **ألعاب عائلية**: مناسبة للجمعات وتدعم لاعبين على نفس الجهاز\n• **ألعاب سرعة**: تحديات زمنية ولوحات صدارة\n\nأخبرني بنوع جهازك (PS5 / Xbox / PC) والميزانية وسأرشّح لك 3 ألعاب بدقة.`,
        };
    }
    if (/قهوة|طبخ|أكل|وصفة|food/.test(low)) {
        return {
            text: `وصفة سريعة: **لاتيه مثلج منزلي** ☕\n\nالمكونات:\n• 2 ملعقة قهوة إسبريسو مطحونة\n• 200 مل حليب بارد\n• ثلج + سكر حسب الرغبة\n\nالطريقة:\n1. حضّر الإسبريسو (60 مل) واتركه يبرد دقيقتين.\n2. اخفق الحليب قليلاً حتى يتشكل رغوة خفيفة.\n3. املأ الكوب ثلجاً ثم أضف الحليب والإسبريسو.\n\nوزّعها على طبقات لفنجان يشبه المقاهي.`,
            follow: ['وصفة كيكة سهلة', 'خطة وجبات أسبوعية'],
        };
    }
    if (/رياضة|جري|تمرين|وزن|لياقة/.test(low)) {
        return {
            think: 'طلب رياضي. سأقسم الإجابة إلى خطة أسبوعية + قواعد تغذية بسيطة.',
            text: `خطة مبتدئين للنشاط البدني 🏃‍♂️\n\n📆 الأسبوع:\n• السبت: مشي سريع 30 دقيقة\n• الاثنين: تمارين وزن الجسم 20 دقيقة (قرفصاء، ضغط، بلانك)\n• الأربعاء: جري خفيف/تبديل مشي 25 دقيقة\n• الجمعة: تمدد وموبيلتي 15 دقيقة\n\n💧 القواعد الذهبية:\n• النوم 7–8 ساعات\n• شرب الماء قبل الشعور بالعطش\n• زيادة الأوزان تدريجياً لا أكثر من 10% أسبوعياً\n\nاستمر 3 أسابيع قبل قياس الفرق.`,
            follow: ['خطة تمارين للمنزل', 'وجبة بعد التمرين'],
        };
    }
    if (/خطة|يوم|تنظيم|وقت|مهمة|سنة|هدف/.test(low)) {
        return {
            think: 'المستخدم يريد تنظيماً. سأبني جدولاً واقعياً بأوقات محددة مع قواعد للتركيز.',
            text: `خطة يوم مركّز 🎯\n\n🌅 5:30 — استيقاظ + ماء + تمدد قصير\n📖 6:00 — أهم مهمة (تركيز عميق بدون جوال)\n🍳 8:00 — فطور ومتابعة الرسائل\n💼 9:00 — عمل/دراسة بجلسات 50 دقيقة + 10 راحة\n🕌 12:30 — صلاة وغداء ومرح\n🧠 14:00 — مهام خفيفة واجتماعات\n🏃 17:00 — رياضة 30 دقيقة\n🍽️ 19:30 — عشاء عائلي\n🌙 22:30 — قراءة 20 دقيقة ونوم\n\nالقاعدة الأهم: **مهمة واحدة صعبة أول اليوم**، والباقي يتبعها.`,
            follow: ['حوّلها إلى قائمة مهام', 'كيف أتخلص من التسويف؟'],
        };
    }
    if (/شكر|ممتاز|رائع|thanks|thank/.test(low)) {
        return { text: 'العفو يا أبا سعد 🌟 سعيد بأن الفكرة أفادتك. جاهز لأي خطوة تالية تريدها.' };
    }
    if (variant === 'claude' && /وثيقة|مقال|نص|تلخيص|اكتب/.test(low)) {
        return {
            think: 'يفضّل المستخدم مساعدة كتابية. سأقترح هيكلاً من ثلاث نقاط مع نبرة واضحة، ثم أعرض إنشاء مسودة كاملة.',
            text: `إليك مسودة أولية للمقدمة:\n\n«في عالم يتغير بوتيرة متسارعة، لم يعد التعلّم المستمر خياراً بل ضرورة. ومن هنا تأتي أهمية بناء عادة القراءة اليومية، فهي تمرين ذهني منخفض التكلفة وعالي الأثر…»\n\nيمكنني الآن:\n• توسيع كل فكرة إلى فقرة\n• تغيير النبرة (رسمية / ودّية / إخبارية)\n• إضافة أمثلة وأرقام\n\nما الاتجاه الذي تفضّله؟`,
            follow: ['وسّعها إلى مقال كامل', 'اجعلها أقصر'],
        };
    }
    return {
        think: 'الطلب عام. سأقسّم الإجابة إلى نقاط واضحة، ثم أطرح خطوة عملية تالية، مع ترك الباب لتفاصيل أكثر.',
        text: `فكرة جيدة! إليك خلاصة سريعة حول «${t.length > 60 ? t.slice(0, 60) + '…' : t}»:\n\n1️⃣ **الأساس** — ابدأ بتحديد الهدف بدقة: ما النتيجة التي تريد رؤيتها بعد أسبوع؟\n2️⃣ **الخطوات** — قسّم الهدف إلى 3 مهام صغيرة يمكن إنجازها فعلاً خلال اليوم.\n3️⃣ **القياس** — حدد علامة واضحة للنجاح (رقم أو إنجاز ملموس) وراجعه مساءً.\n\nهل تريد أن أحوّل هذا إلى قائمة مهام جاهزة، أم تفضّل أن أشرح نقطة محددة بعمق أكبر؟`,
        follow: ['حوّل الفكرة إلى خطة', 'أعطني مثالاً عملياً'],
    };
}

function withFormat(text: string): React.ReactNode[] {
    const out: React.ReactNode[] = [];
    const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|```[\s\S]*?```)/g);
    parts.forEach((p, i) => {
        if (!p) return;
        if (p.startsWith('```')) {
            const body = p.replace(/^```\w*\n?/, '').replace(/```$/, '');
            out.push(<pre key={i} className="p5ai-code" dir="ltr"><code>{body}</code></pre>);
        } else if (p.startsWith('**') && p.endsWith('**')) {
            out.push(<b key={i}>{p.slice(2, -2)}</b>);
        } else if (p.startsWith('`') && p.endsWith('`')) {
            out.push(<code key={i} className="p5ai-inline" dir="ltr">{p.slice(1, -1)}</code>);
        } else {
            out.push(<React.Fragment key={i}>{p}</React.Fragment>);
        }
    });
    return out;
}

type Msg = { id: number; role: 'user' | 'assistant'; text: string; think?: string; full?: string; time: string };

const timeNow = () => new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date());

const GPT_MODELS = [
    { id: 'gpt', name: 'ChatGPT 5.2', sub: 'الأسرع · مناسب لمعظم المهام', badge: 'جديد', premium: false },
    { id: 'thinking', name: 'ChatGPT 5.2 Thinking', sub: 'تفكير أعمق للمسائل المعقدة', premium: false },
    { id: 'pro', name: 'ChatGPT 5.2 Pro', sub: 'أقوى النماذج · وصول كامل', premium: true },
    { id: 'mini', name: 'ChatGPT 4o mini', sub: 'خفيف وسريع للأسئلة القصيرة', premium: false },
];
const CLAUDE_MODELS = [
    { id: 'sonnet', name: 'Claude Sonnet 4.5', sub: 'الأكثر ذكاءً للاستخدام اليومي', premium: false },
    { id: 'opus', name: 'Claude Opus 4.1', sub: 'تحليل عميق ومهام طويلة', premium: true },
    { id: 'haiku', name: 'Claude Haiku 4.5', sub: 'سريع وموجز', premium: false },
];

const SEED_CHATS: { id: number; title: string; msgs: Msg[] }[] = [
    { id: 1, title: 'خطة سفر إلى أبها', msgs: [
        { id: 11, role: 'user', text: 'أعطني برنامجاً لرحلة 3 أيام في أبها', time: '10:14' },
        { id: 12, role: 'assistant', text: 'برنامج 3 أيام مقترح في **أبها** 🌿\n\n📅 اليوم الأول — الوصول والمدينة\n• السكن في فندق قرب السودة\n• جولة المساء في ممشى الضباب\n\n📅 اليوم الثاني — الطبيعة\n• منتزه السودة وجسر الضباب صباحاً\n• قرية المقصورة التراثية عصراً\n\n📅 اليوم الثالث — الطريق\n• الشلالات ثم الجبل الأخضر\n• سوق العسل قبل المغادرة\n\n💡 احجز الشاليه مبكراً وخذ جاكيت خفيفاً.', think: 'خطة الرحلة: توزيع الأيام على 3 محاور — الوصول والمدينة، الطبيعة، ثم الطريق. مع مراعاة الطقس البارد ليلاً.', time: '10:15' },
    ] },
    { id: 2, title: 'تعلّم الإنجليزية', msgs: [
        { id: 21, role: 'user', text: 'علّمني كلمات إنجليزية جديدة', time: 'أمس' },
        { id: 22, role: 'assistant', text: 'درس مصغّر في الإنجليزية 🇬🇧\n\n1) **improve** — يُحسّن\n2) **practice** — يتدرّب\n3) **confident** — واثق\n4) **habit** — عادة\n5) **fluent** — طليق\n\n🎯 كوّن جملة بكلمة **habit** وأرسلها لي.', time: 'أمس' },
    ] },
    { id: 3, title: 'تنظيم يوم مزدحم', msgs: [
        { id: 31, role: 'user', text: 'أريد تنظيم يومي بشكل أفضل', time: 'الاثنين' },
        { id: 32, role: 'assistant', text: 'خطة يوم مركّز 🎯\n\n🌅 5:30 — استيقاظ وتمدد\n📖 6:00 — أهم مهمة بدون جوال\n💼 9:00 — جلسات 50 دقيقة + راحة 10\n🏃 17:00 — رياضة 30 دقيقة\n🌙 22:30 — قراءة ونوم مبكر\n\nالقاعدة الأهم: مهمة واحدة صعبة أول اليوم.', time: 'الاثنين' },
    ] },
];

const AIScreen: React.FC<ScreenProps & { variant: 'gpt' | 'claude' }> = ({ variant }) => {
    const isGpt = variant === 'gpt';
    const toast = useToast();
    const [drawer, setDrawer] = useState(false);
    const [modelSheet, setModelSheet] = useState(false);
    const [plusSheet, setPlusSheet] = useState(false);
    const [voice, setVoice] = useState(false);
    const [liveStage, setLiveStage] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
    const [liveSub, setLiveSub] = useState('');
    const [liveMuted, setLiveMuted] = useState(false);
    const [convs, setConvs] = useState<{ id: number; title: string; msgs: Msg[] }[]>(() => {
        try {
            const raw = localStorage.getItem(`iabs_ai_convs_v1_${variant}`);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch { /* ignore */ }
        return SEED_CHATS;
    });
    const [curId, setCurId] = useState<number>(0);
    const [msgs, setMsgs] = useState<Msg[]>([]);
    const [input, setInput] = useState('');
    const [busy, setBusy] = useState(false);
    const [thinkOpen, setThinkOpen] = useState<Record<number, boolean>>({});
    const [liked, setLiked] = useState<Record<number, 1 | -1>>({});
    const [model, setModel] = useState(isGpt ? 'gpt' : 'sonnet');
    const [search, setSearch] = useState('');
    const [speaking, setSpeaking] = useState<number | null>(null);
    const idRef = useRef(100);
    const timers = useRef<number[]>([]);
    const endRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const msgsRef = useRef<Msg[]>(msgs);
    msgsRef.current = msgs;
    const alive = useRef(true);
    const stopSpeakRef = useRef<(() => void) | null>(null);
    const liveRecRef = useRef<MediaRecorder | null>(null);
    const liveStreamRef = useRef<MediaStream | null>(null);
    const liveChunksRef = useRef<Blob[]>([]);
    const liveCancelRef = useRef(false);
    const liveVadTimerRef = useRef<number | null>(null);
    const liveAudioCtxRef = useRef<AudioContext | null>(null);
    const models: { id: string; name: string; sub: string; badge?: string; premium: boolean }[] = isGpt ? GPT_MODELS : CLAUDE_MODELS;
    const curModel = models.find(m => m.id === model) || models[0];

    useEffect(() => {
        try { localStorage.setItem(`iabs_ai_convs_v1_${variant}`, JSON.stringify(convs.slice(0, 20))); } catch { /* ignore */ }
    }, [convs, variant]);

    useEffect(() => () => {
        alive.current = false;
        timers.current.forEach(t => window.clearTimeout(t));
        stopSpeakRef.current?.();
        liveCancelRef.current = true;
        try { if (liveRecRef.current && liveRecRef.current.state !== 'inactive') liveRecRef.current.stop(); } catch { /* ignore */ }
        liveStreamRef.current?.getTracks().forEach(t => t.stop());
    }, []);
    useEffect(() => {
        const el = scrollRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [msgs.length, msgs[msgs.length - 1]?.text]);

    const stopStream = () => {
        timers.current.forEach(t => window.clearTimeout(t));
        timers.current = [];
        setMsgs(m => m.map(x => x.full && x.text !== x.full ? { ...x, text: x.full, full: undefined } : x));
        setBusy(false);
    };

    const newChat = () => { stopStream(); setCurId(0); setMsgs([]); setDrawer(false); toast.show(isGpt ? 'محادثة جديدة' : 'New chat'); };

    const openConv = (id: number) => {
        stopStream();
        const c = convs.find(x => x.id === id);
        if (!c) return;
        setCurId(id);
        setMsgs(c.msgs.map(m => ({ ...m })));
        setDrawer(false);
    };

    const streamAssistantReply = useCallback((aid: number, finalText: string, think?: string) => {
        setMsgs(m => m.map(x => x.id === aid ? { ...x, text: '', think, full: finalText } : x));
        if (think) setThinkOpen(o => ({ ...o, [aid]: false }));
        let i = 0;
        const step = () => {
            i = Math.min(finalText.length, i + 4);
            setMsgs(m => m.map(x => x.id === aid ? { ...x, text: finalText.slice(0, i) } : x));
            if (i < finalText.length) {
                timers.current.push(window.setTimeout(step, 12));
            } else {
                setMsgs(m => m.map(x => x.id === aid ? { ...x, text: finalText, full: undefined } : x));
                setBusy(false);
            }
        };
        step();
    }, []);

    const send = useCallback(async (raw?: string) => {
        const text = (raw ?? input).trim();
        if (!text || busy) return;
        const uid = ++idRef.current;
        const userMsg: Msg = { id: uid, role: 'user', text, time: timeNow() };
        const historyForApi = [...msgsRef.current, userMsg].map(m => ({ role: m.role, content: m.text }));
        const aid = ++idRef.current;
        setMsgs(m => [...m, userMsg, { id: aid, role: 'assistant', text: '', full: '', time: timeNow() }]);
        setInput('');
        if (inputRef.current) inputRef.current.style.height = 'auto';
        setBusy(true);

        try {
            const replyText = await askAssistantApp({ variant, modelName: curModel.name, history: historyForApi });
            if (!alive.current) return;
            streamAssistantReply(aid, replyText);
        } catch {
            if (!alive.current) return;
            const rep = replyFor(text, variant);
            streamAssistantReply(aid, rep.text, rep.think);
        }
    }, [input, busy, variant, curModel.name, streamAssistantReply]);

    const stopLiveAudio = () => {
        stopSpeakRef.current?.();
        stopSpeakRef.current = null;
        liveCancelRef.current = true;
        if (liveVadTimerRef.current) { window.clearInterval(liveVadTimerRef.current); liveVadTimerRef.current = null; }
        try { liveAudioCtxRef.current?.close(); } catch { /* ignore */ }
        liveAudioCtxRef.current = null;
        try { if (liveRecRef.current && liveRecRef.current.state !== 'inactive') liveRecRef.current.stop(); } catch { /* ignore */ }
        liveStreamRef.current?.getTracks().forEach(t => t.stop());
        liveStreamRef.current = null;
    };

    const closeVoice = () => {
        stopLiveAudio();
        setVoice(false);
        setLiveStage('idle');
        setLiveSub('');
    };

    const startLiveListen = async () => {
        stopSpeakRef.current?.();
        if (liveStage === 'thinking') return;
        if (liveStage === 'listening') {
            try { if (liveRecRef.current && liveRecRef.current.state !== 'inactive') liveRecRef.current.stop(); } catch { /* ignore */ }
            return;
        }
        if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
            toast.show('المتصفح لا يدعم الميكروفون 🎙️');
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
            liveStreamRef.current = stream;
            const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => {
                try { return MediaRecorder.isTypeSupported(m); } catch { return false; }
            }) || '';
            const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
            liveRecRef.current = mr;
            liveChunksRef.current = [];
            liveCancelRef.current = false;
            mr.ondataavailable = e => { if (e.data && e.data.size > 0) liveChunksRef.current.push(e.data); };
            mr.onstop = async () => {
                const cancelled = liveCancelRef.current;
                const type = mr.mimeType || mime || 'audio/webm';
                if (liveVadTimerRef.current) { window.clearInterval(liveVadTimerRef.current); liveVadTimerRef.current = null; }
                try { liveAudioCtxRef.current?.close(); } catch { /* ignore */ }
                liveAudioCtxRef.current = null;
                liveStreamRef.current?.getTracks().forEach(t => t.stop());
                liveStreamRef.current = null;
                if (cancelled || !alive.current) return;
                const blob = new Blob(liveChunksRef.current, { type });
                liveChunksRef.current = [];
                if (blob.size < 600) {
                    setLiveStage('idle');
                    setLiveSub('ما سمعت صوت، اضغط المايك وتكلم');
                    return;
                }
                const ext = /mp4|m4a|aac/i.test(type) ? 'mp4' : /ogg/i.test(type) ? 'ogg' : 'webm';
                setLiveStage('thinking');
                setLiveSub('جاري فهم كلامك…');
                try {
                    const spoken = (await transcribeWa(blob, `live.${ext}`, { autoLang: true })).trim();
                    if (!spoken || !alive.current) {
                        setLiveStage('idle');
                        setLiveSub('ما سمعت كلام واضح، جرب مرة ثانية');
                        return;
                    }
                    setLiveSub(`أنت: «${spoken}»`);
                    const uid = ++idRef.current;
                    const userMsg: Msg = { id: uid, role: 'user', text: spoken, time: timeNow() };
                    const historyForApi = [...msgsRef.current, userMsg].map(m => ({ role: m.role, content: m.text }));
                    setMsgs(m => [...m, userMsg]);
                    const reply = await askAssistantApp({ variant, modelName: curModel.name, history: historyForApi, liveVoice: true });
                    if (!alive.current) return;
                    const aid = ++idRef.current;
                    setMsgs(m => [...m, { id: aid, role: 'assistant', text: reply, time: timeNow() }]);
                    setLiveSub(reply);
                    if (liveMuted) {
                        setLiveStage('idle');
                    } else {
                        setLiveStage('speaking');
                        stopSpeakRef.current = speakSaudiText(reply, variant, () => {
                            if (alive.current) setLiveStage('idle');
                        });
                    }
                } catch {
                    if (alive.current) {
                        setLiveStage('idle');
                        setLiveSub('تعذر الاتصال، اضغط المايك وحاول مرة ثانية');
                    }
                }
            };
            mr.start();
            setLiveStage('listening');
            setLiveSub('أسمعك الآن… تكلم وبيرسل تلقائياً إذا سكت');

            // Auto-silence detection (VAD): send automatically ~1.1s after user finishes speaking
            try {
                const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
                if (AC) {
                    const ctx = new AC();
                    liveAudioCtxRef.current = ctx;
                    const src = ctx.createMediaStreamSource(stream);
                    const analyser = ctx.createAnalyser();
                    analyser.fftSize = 512;
                    src.connect(analyser);
                    const data = new Uint8Array(analyser.frequencyBinCount);
                    let heardSpeech = false;
                    let silentMs = 0;
                    const startedAt = Date.now();
                    liveVadTimerRef.current = window.setInterval(() => {
                        if (mr.state !== 'recording') return;
                        analyser.getByteTimeDomainData(data);
                        let peak = 0;
                        for (let i = 0; i < data.length; i++) {
                            const v = Math.abs(data[i] - 128);
                            if (v > peak) peak = v;
                        }
                        if (peak > 8) {
                            heardSpeech = true;
                            silentMs = 0;
                        } else if (heardSpeech) {
                            silentMs += 150;
                            if (silentMs >= 1100 && Date.now() - startedAt > 600) {
                                mr.stop();
                            }
                        } else if (Date.now() - startedAt > 12000) {
                            mr.stop();
                        }
                    }, 150);
                }
            } catch { /* manual tap-to-stop still works */ }
        } catch {
            setLiveStage('idle');
            toast.show('اسمح للمتصفح باستخدام الميكروفون 🎙️');
        }
    };

    const startVoice = () => {
        setPlusSheet(false);
        setVoice(true);
        setLiveStage('idle');
        setLiveSub(isGpt ? 'اضغط المايك وتكلم مع ChatGPT لايف' : 'اضغط المايك وتكلم مع Claude لايف');
    };

    const speak = (m: Msg) => {
        if (speaking === m.id) {
            stopSpeakRef.current?.();
            setSpeaking(null);
            return;
        }
        setSpeaking(m.id);
        toast.show('جاري القراءة بصوت سعودي');
        stopSpeakRef.current = speakSaudiText(m.text, variant, () => {
            if (alive.current) setSpeaking(null);
        });
    };

    const copy = (m: Msg) => {
        try { navigator.clipboard?.writeText(m.text); toast.show('تم النسخ ✓'); } catch { toast.show('تعذّر النسخ'); }
    };

    const filteredConvs = useMemo(() => {
        const s = search.trim();
        return convs.filter(c => !s || c.title.includes(s) || c.msgs.some(m => m.text.includes(s)));
    }, [convs, search]);

    const suggestions = isGpt
        ? [{ t: 'خطة يوم مثالية للتركيز', s: 'تنظيم الوقت', i: 'clock' }, { t: 'علّمني 5 كلمات إنجليزية', s: 'تعلّم اللغات', i: 'translate' }, { t: 'أفكار لمشروع صغير', s: 'أعمال', i: 'briefcase' }, { t: 'برنامج رحلة 3 أيام', s: 'سفر', i: 'plane' }]
        : [{ t: 'اكتب مسودة مقال قصير', s: 'كتابة', i: 'pen' }, { t: 'حوّل فكرتي إلى خطة عملية', s: 'تحليل', i: 'chart' }, { t: 'لخّص لي هذا الموضوع ببساطة', s: 'تلخيص', i: 'file' }, { t: 'اقترح تحسينات لتصميم تطبيق', s: 'تصميم', i: 'grid' }];

    return (
        <div className={`aspv-page ap1 ${isGpt ? 'dark' : 'light'} p5ai ${isGpt ? 'p5ai--gpt' : 'p5ai--claude'}${msgs.length ? ' has-chat' : ''}`}>
            {/* header */}
            <header className="p5ai-hd">
                <button aria-label="القائمة الجانبية" className="p5ai-hbtn" onClick={() => setDrawer(true)}>
                    {isGpt ? <span className="p5ai-burger"><i /><i /></span> : <Ico n="menu" s={22} />}
                </button>
                <button className="p5ai-model" onClick={() => setModelSheet(true)}>
                    <span>{curModel.name}</span>
                    <Ico n="chev-d" s={14} />
                </button>
                <div className="p5ai-hdr-acts">
                    <button aria-label="محادثة صوتية لايف" className="p5ai-livebtn" onClick={startVoice}><Ico n="mic" s={14} /><span>Live</span></button>
                    <button aria-label="محادثة جديدة" className="p5ai-hbtn" onClick={newChat}><Ico n={isGpt ? 'compose' : 'plus'} s={20} /></button>
                </div>
            </header>

            {/* messages or welcome */}
            <div className="p5ai-scroll" ref={scrollRef} onClick={() => { if (msgs.length) return; }}>
                {!msgs.length ? (
                    <div className="p5ai-welcome">
                        <div className="p5ai-logo">
                            {isGpt ? (
                                <svg width="46" height="46" viewBox="0 0 24 24" fill="none"><path d="M12 2.4a9.6 9.6 0 1 0 0 19.2 9.6 9.6 0 0 0 0-19.2zm0 3.3a6.3 6.3 0 1 1 0 12.6 6.3 6.3 0 0 1 0-12.6zm0 2.6a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4z" fill="currentColor" opacity=".92" /><path d="M12 2.4v3.3M21.6 12h-3.3M12 21.6v-3.3M2.4 12h3.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                            ) : (
                                <svg width="44" height="44" viewBox="0 0 24 24" fill="none"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5z" fill="#D97757" /><path d="M18.5 15.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9.9-2.6z" fill="#D97757" opacity=".8" /></svg>
                            )}
                        </div>
                        <h1>{isGpt ? 'صباح الخير، أبو سعد' : 'How can I help you today?'}</h1>
                        <p>{isGpt ? 'بماذا يمكنني مساعدتك اليوم؟' : curModel.name}</p>
                        <div className="p5ai-sugs">
                            {suggestions.map((s, i) => (
                                <button key={s.t} style={{ animationDelay: `${i * 60}ms` }} onClick={() => send(s.t)}>
                                    <span><Ico n={s.i} s={18} /></span>
                                    <div><b>{s.t}</b><small>{s.s}</small></div>
                                    <Ico n="chev-l" s={15} />
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="p5ai-thread">
                        {msgs.map(m => m.role === 'user' ? (
                            <div key={m.id} className="p5ai-umsg"><div><p>{m.text}</p></div><small>{m.time}</small></div>
                        ) : (
                            <div key={m.id} className="p5ai-amsg">
                                {!isGpt && <div className="p5ai-cmark"><svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9L12 2.5z" fill="currentColor" /></svg></div>}
                                <div className="p5ai-abody">
                                    {m.think && (
                                        <div className={`p5ai-think${thinkOpen[m.id] ? ' open' : ''}`}>
                                            <button onClick={() => setThinkOpen(o => ({ ...o, [m.id]: !o[m.id] }))}>
                                                <span className="p5ai-tbrain"><Ico n={isGpt ? 'sparkle' : 'bot'} s={14} /></span>
                                                <em>{m.full === undefined ? (isGpt ? 'فكّر لثوانٍ' : 'Thinking') : (isGpt ? 'جاري التفكير…' : 'Thinking…')}</em>
                                                <Ico n="chev-d" s={13} />
                                            </button>
                                            <p>{m.think}</p>
                                        </div>
                                    )}
                                    {m.text ? (
                                        <div className="p5ai-text">{withFormat(m.text)}{m.full !== undefined && <span className="p5ai-caret" />}</div>
                                    ) : (
                                        <div className="p5ai-typing"><i /><i /><i /></div>
                                    )}
                                    {m.full === undefined && m.text && (
                                        <>
                                            <div className="p5ai-acts">
                                                <button aria-label="نسخ" onClick={() => copy(m)}><Ico n="copy" s={16} /></button>
                                                <button aria-label="إعجاب" className={liked[m.id] === 1 ? 'on' : ''} onClick={() => { setLiked(l => ({ ...l, [m.id]: l[m.id] === 1 ? 0 as never : 1 })); toast.show('شكراً على تقييمك'); }}><Ico n="like" s={16} filled={liked[m.id] === 1} /></button>
                                                <button aria-label="عدم إعجاب" className={liked[m.id] === -1 ? 'on' : ''} onClick={() => { setLiked(l => ({ ...l, [m.id]: l[m.id] === -1 ? 0 as never : -1 })); toast.show('سنستخدم تقييمك للتحسين'); }}><Ico n="chat" s={16} /></button>
                                                <button aria-label="قراءة بصوت" className={speaking === m.id ? 'on' : ''} onClick={() => speak(m)}><Ico n={speaking === m.id ? 'pause' : 'volume'} s={16} /></button>
                                                <button aria-label="إعادة التوليد" onClick={() => { if (!busy) { const lastUser = [...msgs].reverse().find(x => x.role === 'user'); if (lastUser) { setMsgs(list => list.filter(x => x.id !== m.id)); void send(lastUser.text); } } }}><Ico n="refresh" s={16} /></button>
                                            </div>
                                            {m.id === msgs[msgs.length - 1].id && (
                                                <div className="p5ai-follow">
                                                    {(isGpt ? ['أعطني المزيد من التفاصيل', 'حوّل الإجابة إلى قائمة'] : ['وسّع الفكرة أكثر', 'اجعل الأسلوب أبسط']).map(f => (
                                                        <button key={f} onClick={() => send(f)}>{f}</button>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={endRef} />
                    </div>
                )}
            </div>

            {/* composer */}
            <div className="p5ai-composerwrap">
                <div className="p5ai-composer">
                    <button aria-label="إضافة" className="p5ai-plus" onClick={() => setPlusSheet(true)}><Ico n="plus" s={20} /></button>
                    <textarea
                        ref={inputRef} rows={1} value={input}
                        onChange={e => { setInput(e.target.value); const el = e.target; el.style.height = 'auto'; el.style.height = Math.min(110, el.scrollHeight) + 'px'; }}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                        placeholder={isGpt ? 'اسأل أي شيء' : 'Reply to Claude…'}
                        aria-label="اكتب رسالتك"
                    />
                    {input.trim() ? (
                        <button aria-label="إرسال" className="p5ai-send" onClick={() => send()}><Ico n="chev-u" s={19} sw={2.6} /></button>
                    ) : (
                        <button aria-label="الوضع الصوتي" className="p5ai-mic" onClick={startVoice}><Ico n="mic" s={19} /></button>
                    )}
                </div>
                <div className="p5ai-foot">
                    {isGpt ? <><button onClick={() => setModelSheet(true)}>{curModel.name} <Ico n="chev-u" s={11} /></button><span>قد يخطئ ChatGPT · تحقّق من المعلومات المهمة</span></> : <><span>{curModel.name}</span><span>Claude can make mistakes. Please double-check responses.</span></>}
                </div>
            </div>

            {/* sidebar drawer */}
            {drawer && (
                <div className="p5ai-drawwrap">
                    <div className="p5ai-dim" onClick={() => setDrawer(false)} />
                    <aside className="p5ai-drawer">
                        <div className="p5ai-dhead">
                            <b>{isGpt ? 'ChatGPT' : 'Claude'}</b>
                            <button aria-label="إغلاق" onClick={() => setDrawer(false)}><Ico n="x" s={18} /></button>
                        </div>
                        <div className="p5ai-dsearch"><Ico n="search" s={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث في المحادثات" aria-label="بحث في المحادثات" /></div>
                        <button className="p5ai-newchat" onClick={newChat}><Ico n="compose" s={18} /> محادثة جديدة</button>
                        {isGpt && (
                            <div className="p5ai-dnav">
                                <button onClick={() => { toast.show('مكتبة الصور'); setDrawer(false); }}><Ico n="camera" s={18} /> الصور</button>
                                <button onClick={() => { toast.show('المشاريع'); setDrawer(false); }}><Ico n="folder" s={18} /> المشاريع</button>
                                <button onClick={() => { toast.show('استكشاف GPTs'); setDrawer(false); }}><Ico n="grid" s={18} /> استكشاف GPTs</button>
                            </div>
                        )}
                        <div className="p5ai-dsec">المحادثات</div>
                        <div className="p5ai-dlist">
                            {filteredConvs.map(c => (
                                <button key={c.id} className={curId === c.id ? 'on' : ''} onClick={() => openConv(c.id)}>
                                    <Ico n="message" s={16} /><span>{c.title}</span>
                                </button>
                            ))}
                            {curId === 0 && msgs.length > 0 && <button className="on" onClick={() => setDrawer(false)}><Ico n="message" s={16} /><span>{msgs.find(m => m.role === 'user')?.text.slice(0, 26) || 'محادثة جديدة'}…</span></button>}
                            {!filteredConvs.length && <div className="p5ai-dempty">لا توجد نتائج</div>}
                        </div>
                        <div className="p5ai-dfoot">
                            <P1Avatar name="أ" from="#f59e0b" to="#b45309" size={38} />
                            <div><b>أبو سعد</b><small>{isGpt ? 'Plus · iabs@gmail.com' : 'Max plan'}</small></div>
                            <Ico n="settings" s={18} />
                        </div>
                    </aside>
                </div>
            )}

            {/* model picker */}
            {modelSheet && (
                <P1Sheet title={isGpt ? 'اختر النموذج' : 'Select model'} onClose={() => setModelSheet(false)} className={`ap1 ${isGpt ? 'dark' : 'light'} p5ai-sheet`}>
                    <div className="p5ai-modellist">
                        {models.map(m => (
                            <button key={m.id} className={model === m.id ? 'on' : ''} onClick={() => { setModel(m.id); setModelSheet(false); toast.show('تم التبديل إلى ' + m.name); }}>
                                <span className="p5ai-mic2"><Ico n={isGpt ? 'sparkle' : 'bot'} s={19} /></span>
                                <div><b>{m.name}{m.badge && <em>{m.badge}</em>}</b><small>{m.sub}</small></div>
                                {m.premium && <i>Pro</i>}
                                {model === m.id && <Ico n="check" s={18} />}
                            </button>
                        ))}
                    </div>
                </P1Sheet>
            )}

            {/* plus actions */}
            {plusSheet && (
                <P1Sheet title="إضافة إلى المحادثة" onClose={() => setPlusSheet(false)} className={`ap1 ${isGpt ? 'dark' : 'light'} p5ai-sheet`}>
                    <div className="p5ai-pluslist">
                        {[['camera', 'الكاميرا', 'التقط صورة لشرحها'], ['book', 'الصور والمكتبة', 'اختر صورة من جهازك'], ['file', 'الملفات', 'ارفع مستنداً لتحليله'], ['mic', 'الوضع الصوتي', 'تحدث مع المساعد']].map(([i, t, s]) => (
                            <button key={t} onClick={() => { if (t === 'الوضع الصوتي') startVoice(); else { setPlusSheet(false); toast.show(t + ' · قريباً'); } }}>
                                <span><Ico n={i} s={19} /></span><div><b>{t}</b><small>{s}</small></div>
                            </button>
                        ))}
                    </div>
                </P1Sheet>
            )}

            {/* live voice overlay */}
            {voice && (
                <div className={`p5ai-voice p5ai-voice--${variant} is-${liveStage}`}>
                    <div className="p5ai-vtop">
                        <span>{isGpt ? 'ChatGPT Live' : 'Claude Live'}</span>
                        <button aria-label="إغلاق" onClick={closeVoice}><Ico n="x" s={18} /></button>
                    </div>
                    <div className="p5ai-orbwrap" onClick={startLiveListen}>
                        <span className="p5ai-orb o1" /><span className="p5ai-orb o2" /><span className="p5ai-orb o3" />
                        <span className="p5ai-orbcore">{isGpt ? 'G' : 'C'}</span>
                    </div>
                    <div className="p5ai-vbars">{Array.from({ length: 24 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.06}s`, height: `${10 + ((i * 37) % 28)}px` }} />)}</div>
                    <p className="p5ai-vtext" dir="auto">
                        {liveStage === 'listening' ? 'أسمعك الآن…' : liveStage === 'thinking' ? 'يفكر في الرد…' : liveStage === 'speaking' ? 'يتكلم الآن…' : 'جاهز للمحادثة الصوتية'}
                    </p>
                    {liveSub ? <div className="p5ai-vsub" dir="auto">{liveSub}</div> : null}
                    <div className="p5ai-vctrls">
                        <button
                            aria-label="مكبر الصوت"
                            className={liveMuted ? 'muted' : ''}
                            onClick={() => { setLiveMuted(m => !m); if (!liveMuted) stopSpeakRef.current?.(); toast.show(liveMuted ? 'تم تشغيل الصوت' : 'تم كتم الصوت'); }}
                        >
                            <Ico n="volume" s={20} />
                        </button>
                        <button
                            aria-label={liveStage === 'listening' ? 'إرسال الصوت' : 'تحدث الآن'}
                            className={`talk${liveStage === 'listening' ? ' active' : ''}`}
                            onClick={startLiveListen}
                        >
                            <Ico n="mic" s={24} />
                        </button>
                        <button aria-label="إنهاء" className="red" onClick={closeVoice}><Ico n="x" s={22} /></button>
                    </div>
                    <small>{liveStage === 'listening' ? 'اضغط المايك لإرسال كلامك' : 'اضغط المايك وتكلم بصوتك · الرد صوتي سعودي مباشر'}</small>
                </div>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const ChatGptApp: React.FC<ScreenProps> = (p) => <AIScreen {...p} variant="gpt" />;
export const ClaudeApp: React.FC<ScreenProps> = (p) => <AIScreen {...p} variant="claude" />;
