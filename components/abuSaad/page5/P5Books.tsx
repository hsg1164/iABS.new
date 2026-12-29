import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Books (أكمل القراءة · المكتبة · المتجر · القارئ)
   ===================================================================== */
type Book = {
    id: string; title: string; author: string; cat: string; pages: number; rating: number; ratings: number; price: number;
    grad: string; fg: string; desc: string; status: 'reading' | 'want' | 'done' | 'sample'; progress: number; img?: string; excerpt: string[];
};

const CHAPTERS = (title: string, lines: string[]): string[] => {
    const out: string[] = [];
    lines.forEach((l, i) => out.push(l));
    return out.length ? out : [title];
};

const INITIAL: Book[] = [
    {
        id: 'b1', title: 'رحلة إلى المستقبل', author: 'سلمان الدوسري', cat: 'تطوير الذات', pages: 248, rating: 4.8, ratings: 3240, price: 49, grad: 'linear-gradient(150deg, #0f172a 0%, #1e3a8a 55%, #0ea5e9 100%)', fg: '#fff',
        desc: 'كتاب يستكشف كيف يمكن للتكنولوجيا أن تعيد تشكيل حياتنا اليومية، وكيف نستعد للمهارات التي سيحتاجها جيل الغد. أسلوب عملي مليء بالأمثلة والقصص الملهمة.',
        status: 'reading', progress: 38, img: px('dest', 0),
        excerpt: [
            'لم يكن المستقبل يوماً بعيداً كما نتصوره. إنه يتسلل إلى حياتنا كل صباح، في تطبيق نفتحه، أو فكرة تطرق بابنا، أو قرار صغير نتخذه اليوم فيغيّر مسار السنوات القادمة.',
            'في عام 1995 كان أحد أصدقائي يعمل في مكتب صغير لبيع أجهزة الحاسوب. كان الناس يسألونه: ولماذا أحتاج إلى جهاز في منزلي؟ وكان يبتسم ويقول: جرّب شهراً واحداً، ثم أخبرني كيف كان العالم قبله.',
            'هذا الكتاب ليس عن الأجهزة، بل عن العقلية. عن القدرة على رؤية الفرصة قبل أن يراها الجميع، وعن الشجاعة اللازمة لتعلّم شيء جديد بينما لا يزال العالم يخبرك أن الوقت متأخر.',
            'الفصل الأول: ثلاث مهارات لا تفقد قيمتها. أولاً: القدرة على التعلم المستمر. ثانياً: مهارات التواصل مع البشر. ثالثاً: القدرة على البقاء هادئاً حين يختلط الضجيج بالحقيقة.',
            'في نهاية كل فصل ستجد تمريناً عملياً لا يستغرق أكثر من عشر دقائق. لا تقرأ الكتاب كله في جلسة واحدة؛ اقرأ فصلاً، ثم طبّق. فالمعرفة التي لا تتحول إلى سلوك تبقى مجرد معلومة.',
            'المستقبل لا ينتظر أحداً، لكنه يرحّب بمن يستعد له. والسؤال ليس هل سيتغير العالم، بل هل ستكون أنت من يفهم التغيير قبل أن يفرض نفسه عليك.',
        ],
    },
    {
        id: 'b2', title: 'أسرار التركيز', author: 'نورة العتيبي', cat: 'تطوير الذات', pages: 196, rating: 4.6, ratings: 2180, price: 39, grad: 'linear-gradient(150deg, #f59e0b 0%, #ea580c 60%, #9a3412 100%)', fg: '#fff',
        desc: 'دليل عملي لاستعادة انتباهك في عالم مليء بالإشعارات، مع تمارين يومية لبناء عادة التركيز العميق.',
        status: 'reading', progress: 72,
        excerpt: [
            'انتباهك هو أغلى ما تملك. في كل مرة تقطع عملك لترد على إشعار صغير، أنت تدفع ثمن ذلك مرتين: مرة بالوقت، ومرة بالطاقة الذهنية التي تحتاجها للعودة إلى ما كنت تفعله.',
            'يقول الباحثون إن العودة إلى التركيز الكامل بعد مقاطعة واحدة قد تستغرق أكثر من عشرين دقيقة. عشرون دقيقة! بينما الإشعار نفسه لم يأخذ منك سوى ثانيتين.',
            'جرّب اليوم تجربة بسيطة: ضع هاتفك في غرفة أخرى لمدة خمس وأربعين دقيقة، واكتب على ورقة ما تريد إنجازه. ستكتشف أن أهم ما ستفتقده ليس الاتصال بالعالم، بل عادة لمس الشاشة بدون سبب.',
            'الفصل الثاني: قاعدة الدقائق الخمس. حين تشعر بالتشتت، لا تحاول إنهاء المهمة كلها. قل لنفسك: سأعمل خمس دقائق فقط. غالباً ستستمر بعدها لأن أصعب خطوة هي البداية.',
            'التركيز ليس موهبة يولد بها قليل من الناس، بل عضلة تتقوى بالتكرار، وتضعف بالإهمال. ابدأ صغيراً، وكن لطيفاً مع نفسك حين تشرد، ثم أعدها بلطف إلى مهمتها.',
        ],
    },
    {
        id: 'b3', title: 'حديقة العقول', author: 'خالد الحربي', cat: 'روايات', pages: 312, rating: 4.5, ratings: 1670, price: 45, grad: 'linear-gradient(150deg, #064e3b 0%, #047857 55%, #34d399 100%)', fg: '#fff',
        desc: 'رواية عن مدينة صغيرة يقرر أهلها إنشاء حديقة عامة، فتتكشف قصصهم وأسرارهم بين الأشجار.',
        status: 'want', progress: 0,
        excerpt: [
            'في الجهة الشرقية من المدينة القديمة، حيث تنتهي الأزقة وتبدأ الحقول، كانت هناك أرض خالية يسميها الأهالي «أرض الحكايات». لا أحد يتذكر من زرع أول شجرة فيها، ولا متى بدأ الناس يجلسون على حجارتها.',
            'جاءت الفكرة في يوم جمعة هادئ. وقف أبو ماجد أمام المصلين وقال: لماذا لا نزرع هنا حديقة يجلس فيها أطفالنا بدلاً من الرمال؟ ابتسم البعض، ورأى آخرون أن الحلم أكبر من المدينة.',
            'لكن الأفكار الصغيرة التي تُقال بصوت عالٍ لها خاصية عجيبة: تنتقل من صدر إلى صدر، حتى تصبح قراراً لا يمكن التراجع عنه.',
            'مرت الأشهر، وزرع الناس ما يستطيعون. من أحضر شتلة، ومن أحضر ماءً، ومن لم يجد شيئاً أحضر وقتَه. وفي الربيع الأول، صارت الأرض خضراء.',
            'هذه الرواية عن تلك الحدائق التي نزرعها دون أن نعرف من سيجلس تحتها، وعن القرار الصغير الذي يغيّر وجه مدينة كاملة.',
        ],
    },
    {
        id: 'b4', title: 'اقتصاد بلا تعقيد', author: 'ريم القحطاني', cat: 'أعمال', pages: 224, rating: 4.7, ratings: 2890, price: 55, grad: 'linear-gradient(150deg, #1f2937 0%, #374151 50%, #f59e0b 100%)', fg: '#fff',
        desc: 'شرح مبسط لأهم مفاهيم الاقتصاد والاستثمار للأفراد، بلغة يومية وأمثلة من السوق السعودي.',
        status: 'done', progress: 100,
        excerpt: [
            'الاقتصاد ليس أرقاماً في نشرات الأخبار، بل قراراتك اليومية: كيف تصرف، وكيف تدخر، وكيف تقرر أن تشتري الآن أو تنتظر.',
            'القاعدة الأولى: التضخم ليس عدواً شخصياً. إنه ببساطة ارتفاع الأسعار مع الزمن. إن لم تتحرك أموالك، فإنها تفقد قيمتها بهدوء.',
            'الفصل الثاني: الفائدة المركبة. المبلغ الذي تدخره اليوم يكبر بعامل الزمن. والزمن، كما يقولون، هو أفضل صديق للمستثمر الصبور وأسوأ عدو للمستعجل.',
            'في الأسواق دائماً مواسم صعود وهبوط. قليلٌ من الناس من يصبر في الهبوط، وقليلهم من لا يتحمس كثيراً في الصعود. هؤلاء هم من يكسبون على المدى الطويل.',
            'هذا الكتاب ليس توصية استثمارية، بل دعوة لتسأل أسئلة أفضل قبل أن توقّع أي قرار مالي.',
        ],
    },
    {
        id: 'b5', title: 'ليلة في الصحراء', author: 'فهد العنزي', cat: 'روايات', pages: 276, rating: 4.4, ratings: 980, price: 42, grad: 'linear-gradient(150deg, #431407 0%, #9a3412 50%, #fbbf24 100%)', fg: '#fff',
        desc: 'رحلة ثلاثة أصدقاء في رمال الربع الخالي، وليلة واحدة تغيّر كل شيء.',
        status: 'want', progress: 0,
        excerpt: [
            'توقفت السيارة قبل منتصف الليل. قال سالم: انظروا، لا شيء هنا سوى النجوم. ضحك خالد قائلاً: نحتاج نجوماً خفيفة الوزن، لا سماءً تزن ألف طن.',
            'في الصحراء يسمع الإنسان صوته بوضوح مختلف. صارت لهم عادة أن يسأل أحدهم: لو عدت عشر سنوات للوراء، ما الذي لن تفعله؟',
            'لم يكن أحد يعرف أن هذه الليلة تحديداً ستصبح القصة التي يروونها لكل من يلتقي بهم بعد ذلك.',
            'قبل الفجر شعر الجميع أن الرمال الباردة أصبحت مكاناً يشبه البيت. وأن ما كان يبدو مخيفاً في النهار صار في الليل صديقاً.',
        ],
    },
    {
        id: 'b6', title: 'أبجديات الإبداع', author: 'ليان المطيري', cat: 'تطوير الذات', pages: 184, rating: 4.3, ratings: 1320, price: 35, grad: 'linear-gradient(150deg, #4c1d95 0%, #7c3aed 55%, #ec4899 100%)', fg: '#fff',
        desc: 'عشر عادات يومية بسيطة تساعدك على توليد أفكار جديدة وتحويلها إلى مشاريع حقيقية.',
        status: 'want', progress: 0,
        excerpt: [
            'الإبداع ليس ومضة تأتي من الفراغ، بل نتيجة ربط أشياء تعرفها بأشياء لم تجرّبها بعد.',
            'العادة الأولى: دوّن الأفكار قبل أن تنساها. افعلها كل يوم لمدة أسبوع، ستكتشف أن لديك أفكاراً كثيرة تقتلعها ببساطة لأنها لم تجد مكاناً للبقاء.',
            'العادة الثالثة: ابدأ بخمس دقائق فقط. معظم الأفكار تموت في لحظة التفكير في حجمها النهائي.',
        ],
    },
    {
        id: 'b7', title: 'سفراء الصباح', author: 'عبدالله الزهراني', cat: 'أدب', pages: 160, rating: 4.6, ratings: 760, price: 30, grad: 'linear-gradient(150deg, #78350f 0%, #b45309 55%, #fde68a 100%)', fg: '#3b2107',
        desc: 'مقالات أدبية قصيرة عن المدن، والمقاهي، والتفاصيل الصغيرة التي تصنع يومنا.',
        status: 'done', progress: 100,
        excerpt: [
            'المدينة لا تشبه صورتها القديمة. الشارع نفسه، والمقهى نفسه، لكن الناس رحلوا أو كبروا، ولم يبقَ من الأصوات إلا صدى.',
            'للمساء لون خاص في الرياض حين ينخفض الضوء فوق أسطح المنازل. يصبح الهواء أرق، والكلام أهدأ، والوقت كأنه يمشي على أطراف أصابعه.',
        ],
    },
    {
        id: 'b8', title: 'عقول ذكية.. آلات أذكى', author: 'منى الشهري', cat: 'تقنية', pages: 290, rating: 4.5, ratings: 1540, price: 58, grad: 'linear-gradient(150deg, #0c4a6e 0%, #0284c7 50%, #22d3ee 100%)', fg: '#fff',
        desc: 'مدخل مبسط لعالم الذكاء الاصطناعي، كيف يعمل، وأثره في التعليم والعمل والحياة.',
        status: 'sample', progress: 12,
        excerpt: [
            'عندما تسأل نموذجاً لغوياً سؤالاً، فأنت لا تسأل آلة تفكر، بل آلة تتنبأ. ومع ذلك، فإن هذه القدرة على التنبؤ بالكلمة التالية فتحت باباً لم يتوقعه كثيرون.',
            'الفصل الأول: من الأنماط إلى الفهم. يتعلم النظام من ملايين الأمثلة ليصبح قادراً على التعميم. تماماً كما يتعلم الطفل أن القطة تبقى قطة حتى لو كانت بلون آخر.',
            'المشكلة ليست في الآلة ولا في الإنسان، بل في اللحظة التي نعتمد فيها على الآلة دون أن نراجع. أدوات الذكاء الاصطناعي تقترح، وأنت تقرر.',
            'المهارة الأهم في السنوات القادمة ستكون: القدرة على صياغة السؤال الصحيح. فالإجابة الجيدة لا تأتي إلا من سؤال جيد.',
        ],
    },
];

const fmt = (n: number) => n.toLocaleString('en-US');

export const BooksApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [books, setBooks] = useState<Book[]>(INITIAL);
    const [tab, setTab] = useState<'home' | 'library' | 'store'>('home');
    const [filter, setFilter] = useState<'all' | 'reading' | 'want' | 'done' | 'sample'>('all');
    const [q, setQ] = useState('');
    const [detailId, setDetailId] = useState<string | null>(null);
    const [readerId, setReaderId] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [fontSize, setFontSize] = useState(18);
    const [theme, setTheme] = useState<'light' | 'sepia' | 'dark'>('light');
    const [bookmarks, setBookmarks] = useState<Record<string, number[]>>({});
    const [shelfOpen, setShelfOpen] = useState(false);

    const book = useMemo(() => books.find(b => b.id === detailId) || null, [books, detailId]);
    const reader = useMemo(() => books.find(b => b.id === readerId) || null, [books, readerId]);
    const reading = books.filter(b => b.status === 'reading').sort((a, b) => b.progress - a.progress);
    const current = reading[0];

    const upd = (id: string, p: Partial<Book>) => setBooks(bs => bs.map(b => b.id === id ? { ...b, ...p } : b));

    const openReader = (b: Book) => {
        const start = b.progress > 0 ? Math.min(b.excerpt.length - 1, Math.max(0, Math.round((b.progress / 100) * b.excerpt.length))) : 0;
        setPage(start); setReaderId(b.id);
        if (b.status === 'want' || b.status === 'sample') upd(b.id, { status: 'reading', progress: b.status === 'sample' ? 12 : 2 });
    };
    const closeReader = () => {
        if (reader) {
            const pct = Math.round(((page + 1) / reader.excerpt.length) * 100);
            if (reader.progress < pct && reader.status !== 'done') upd(reader.id, { progress: pct });
            toast.show(`تم حفظ موضع القراءة · ${Math.round(reader.progress < pct ? pct : reader.progress)}%`);
        }
        setReaderId(null);
    };
    const turn = (dir: 1 | -1) => {
        if (!reader) return;
        const np = page + dir;
        if (np < 0) { toast.show('هذه أول صفحة في الكتاب'); return; }
        if (np >= reader.excerpt.length) { upd(reader.id, { status: 'done', progress: 100 }); toast.show('أحسنت! أنهيت الكتاب ✓'); setReaderId(null); return; }
        setPage(np);
        const pct = Math.round(((np + 1) / reader.excerpt.length) * 100);
        upd(reader.id, { progress: Math.min(100, Math.max(reader.progress, pct)) });
    };
    const toggleBookmark = () => {
        if (!reader) return;
        setBookmarks(m => { const cur = m[reader.id] || []; const has = cur.includes(page); return { ...m, [reader.id]: has ? cur.filter(p => p !== page) : [...cur, page] }; });
        toast.show((bookmarks[reader.id] || []).includes(page) ? 'تمت إزالة العلامة' : 'تم وضع علامة القراءة ✓');
    };
    const addToShelf = (b: Book) => {
        if (b.status === 'want' || b.status === 'sample') { upd(b.id, { status: 'want' }); toast.show('تمت الإضافة إلى قائمة «أريد قراءتها» ✓'); }
        else toast.show('الكتاب موجود في مكتبتك');
    };

    const filtered = useMemo(() => {
        let list = [...books];
        if (tab === 'store') list = list.filter(b => !q.trim() || b.title.includes(q.trim()) || b.author.includes(q.trim()) || b.cat.includes(q.trim()));
        if (tab === 'library') {
            if (filter === 'reading') list = list.filter(b => b.status === 'reading');
            else if (filter === 'want') list = list.filter(b => b.status === 'want');
            else if (filter === 'done') list = list.filter(b => b.status === 'done');
            else if (filter === 'sample') list = list.filter(b => b.status === 'sample');
            if (q.trim()) list = list.filter(b => b.title.includes(q.trim()) || b.author.includes(q.trim()));
        }
        return list;
    }, [books, tab, filter, q]);

    /* ============================================================ READER */
    if (reader) {
        const marks = bookmarks[reader.id] || [];
        return (
            <div className={`aspv-page ap1 p5bk reader t-${theme}`}>
                <header className="p5bk-rtop">
                    <button type="button" className="p5bk-rbtn" onClick={closeReader} aria-label="إغلاق"><Ico n="x" s={20} /></button>
                    <div className="p5bk-rtitle"><b>{reader.title}</b><small>{reader.author}</small></div>
                    <button type="button" className="p5bk-rbtn" onClick={() => { setTheme(t => t === 'light' ? 'sepia' : t === 'sepia' ? 'dark' : 'light'); toast.show(theme === 'light' ? 'الوضع الدافئ' : theme === 'sepia' ? 'الوضع الليلي' : 'الوضع النهاري'); }} aria-label="السمة"><Ico n={theme === 'dark' ? 'moon' : 'sun'} s={19} /></button>
                    <button type="button" className="p5bk-rbtn" onClick={() => toast.show('إعدادات القارئ: الخطوط · الترجمة · القارئ الصوتي')} aria-label="خط"><Ico n="textformat" s={19} /></button>
                </header>
                <div className="p5bk-rstage" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); turn((e.clientX - r.left) < r.width / 2 ? 1 : -1); }}>
                    <article className="p5bk-rpage" style={{ fontSize }}>
                        <div className="p5bk-rhead"><span>{reader.title}</span><span>الفصل {page + 1}</span></div>
                        <p>{reader.excerpt[page]}</p>
                        <div className="p5bk-rmark">{marks.includes(page) && <Ico n="bookmark" s={16} filled />}</div>
                        <div className="p5bk-rfoot"><span>صفحة {page + 1} من {reader.excerpt.length}</span><span>{Math.round(((page + 1) / reader.excerpt.length) * 100)}%</span></div>
                    </article>
                </div>
                <div className="p5bk-rprog"><i style={{ width: `${((page + 1) / reader.excerpt.length) * 100}%` }} /></div>
                <div className="p5bk-rbar">
                    <button type="button" onClick={() => setFontSize(f => Math.max(14, f - 1))} aria-label="تصغير الخط"><span className="sm">A</span></button>
                    <button type="button" className={marks.includes(page) ? 'on' : ''} onClick={toggleBookmark} aria-label="علامة"><Ico n="bookmark" s={20} filled={marks.includes(page)} /></button>
                    <button type="button" onClick={() => toast.show(`استمع إلى: ${reader.title}`)} aria-label="استماع"><Ico n="volume" s={20} /></button>
                    <button type="button" onClick={() => toast.show('تمت مشاركة الاقتباس ✓')} aria-label="اقتباس"><Ico n="share" s={20} /></button>
                    <button type="button" onClick={() => setFontSize(f => Math.min(26, f + 1))} aria-label="تكبير الخط"><span className="lg">A</span></button>
                </div>
                <button type="button" className="p5bk-rnext" onClick={() => turn(1)}>الصفحة التالية <Ico n="chev-l" s={16} /></button>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ DETAIL */
    if (book) {
        return (
            <div className="aspv-page ap1 p5bk">
                <header className="p5bk-top">
                    <button type="button" className="p5bk-icbtn" onClick={() => setDetailId(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <b>تفاصيل الكتاب</b>
                    <button type="button" className="p5bk-icbtn" onClick={() => toast.show('تمت مشاركة الكتاب ✓')} aria-label="مشاركة"><Ico n="share" s={18} /></button>
                </header>
                <div className="p5bk-scroll">
                    <div className="p5bk-dhero">
                        <div className="p5bk-cover lg" style={{ background: book.grad, color: book.fg }}>
                            {book.img && <img src={book.img} alt="" />}
                            <div className="p5bk-ctint" />
                            <b>{book.title}</b><small>{book.author}</small>
                        </div>
                        <div className="p5bk-dinfo">
                            <h2>{book.title}</h2>
                            <p>{book.author} · {book.cat}</p>
                            <div className="p5bk-stars"><span>{'★'.repeat(Math.round(book.rating))}{'☆'.repeat(5 - Math.round(book.rating))}</span><b>{book.rating}</b><small>({fmt(book.ratings)} تقييم)</small></div>
                            <div className="p5bk-dmeta"><span>{book.pages} صفحة</span><i /><span>{book.price} ر.س</span><i /><span>{book.status === 'done' ? 'مقروء' : book.status === 'reading' ? `قيد القراءة ${book.progress}%` : book.status === 'sample' ? 'عيّنة' : 'في قائمة القراءة'}</span></div>
                        </div>
                    </div>
                    {book.status === 'reading' && (
                        <div className="p5bk-progcard">
                            <div><b>تقدم القراءة</b><em>{book.progress}%</em></div>
                            <input type="range" min={0} max={100} value={book.progress} onChange={e => upd(book.id, { progress: +e.target.value, status: +e.target.value >= 100 ? 'done' : 'reading' })} />
                            <small>{Math.round(book.pages * book.progress / 100)} من {book.pages} صفحة · متبقٍ {Math.max(1, Math.ceil((100 - book.progress) / 100 * book.pages / 12))} دقيقة</small>
                        </div>
                    )}
                    <div className="p5bk-dacts">
                        <button type="button" className="main" onClick={() => openReader(book)}><Ico n="book" s={18} /> {book.status === 'reading' ? 'أكمل القراءة' : book.status === 'done' ? 'أعد القراءة' : book.status === 'sample' ? 'اقرأ العيّنة' : 'اقرأ الآن'}</button>
                        <button type="button" onClick={() => addToShelf(book)}><span><Ico n="plus" s={18} /></span>مكتبتي</button>
                        <button type="button" onClick={() => { navigator.clipboard?.writeText(book.title).catch(() => { }); toast.show('تم نسخ اسم الكتاب ✓'); }}><span><Ico n="copy" s={18} /></span>نسخ</button>
                    </div>
                    <div className="p5bk-sec"><b>نبذة عن الكتاب</b></div>
                    <p className="p5bk-ddesc">{book.desc}</p>
                    <div className="p5bk-sec"><b>مقتطف</b><small>الفصل الأول</small></div>
                    <blockquote className="p5bk-quote">{book.excerpt[0]}</blockquote>
                    <div className="p5bk-sec"><b>كتب مشابهة</b></div>
                    <div className="p5bk-hstrip">
                        {books.filter(b => b.id !== book.id && (b.cat === book.cat || b.cat === 'روايات')).slice(0, 4).map(b => (
                            <button type="button" key={b.id} className="p5bk-hbook" onClick={() => { setDetailId(b.id); window.scrollTo(0, 0); }}>
                                <div className="p5bk-cover sm" style={{ background: b.grad, color: b.fg }}><b>{b.title}</b><small>{b.author}</small></div>
                                <span>{b.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ HOME / LIBRARY / STORE */
    const Nav = (
        <nav className="p5bk-nav">
            <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => { setTab('home'); setQ(''); }}><Ico n="home" s={21} filled={tab === 'home'} /><span>الرئيسية</span></button>
            <button type="button" className={tab === 'library' ? 'on' : ''} onClick={() => { setTab('library'); setQ(''); }}><Ico n="library" s={21} filled={tab === 'library'} /><span>المكتبة</span></button>
            <button type="button" className={tab === 'store' ? 'on' : ''} onClick={() => { setTab('store'); setQ(''); }}><Ico n="bag" s={21} filled={tab === 'store'} /><span>المتجر</span></button>
        </nav>
    );

    return (
        <div className="aspv-page ap1 p5bk">
            <header className="p5bk-head">
                <h2>{tab === 'home' ? 'الرئيسية' : tab === 'library' ? 'مكتبتي' : 'المتجر'}</h2>
                <button type="button" className="p5bk-icbtn" onClick={() => setShelfOpen(true)} aria-label="الحساب"><Ico n="person" s={19} /></button>
            </header>

            <div className="p5bk-scroll">
                {(tab === 'library' || tab === 'store') && (
                    <div className="p5bk-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder={tab === 'library' ? 'ابحث في مكتبتك' : 'ابحث عن كتاب أو مؤلف'} dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>
                )}

                {tab === 'home' && (
                    <>
                        {current && (
                            <div className="p5bk-now">
                                <div className="p5bk-nowhead"><b>أكمل القراءة</b><small>وقتك المقترح اليوم: 20 دقيقة</small></div>
                                <button type="button" className="p5bk-nowcard" onClick={() => setDetailId(current.id)}>
                                    <div className="p5bk-cover md" style={{ background: current.grad, color: current.fg }}><b>{current.title}</b><small>{current.author}</small></div>
                                    <div className="p5bk-nowinfo">
                                        <b>{current.title}</b>
                                        <small>{current.author}</small>
                                        <p>{current.excerpt[Math.min(current.excerpt.length - 1, Math.round((current.progress / 100) * current.excerpt.length))].slice(0, 88)}…</p>
                                        <div className="p5bk-nowbar"><i style={{ width: `${current.progress}%` }} /></div>
                                        <em>{current.progress}% · متبقٍ {Math.ceil((100 - current.progress) / 100 * current.pages / 12)} دقيقة</em>
                                    </div>
                                </button>
                                <button type="button" className="p5bk-primary" onClick={() => openReader(current)}><Ico n="book" s={17} /> متابعة القراءة</button>
                            </div>
                        )}

                        <div className="p5bk-sec"><b>اكتشف كتباً جديدة</b><button type="button" onClick={() => { setTab('store'); setQ(''); }}>عرض الكل</button></div>
                        <div className="p5bk-hstrip">
                            {books.filter(b => b.status !== 'reading' && b.status !== 'done').map(b => (
                                <button type="button" key={b.id} className="p5bk-hbook" onClick={() => setDetailId(b.id)}>
                                    <div className="p5bk-cover sm" style={{ background: b.grad, color: b.fg }}>{b.img && <img src={b.img} alt="" loading="lazy" />}<div className="p5bk-ctint" /><b>{b.title}</b><small>{b.author}</small></div>
                                    <span>{b.title}</span>
                                    <em>{b.rating} ★ · {b.price} ر.س</em>
                                </button>
                            ))}
                        </div>

                        <div className="p5bk-sec"><b>فئات</b></div>
                        <div className="p5bk-cats">
                            {Array.from(new Set(books.map(b => b.cat))).map((c, i) => (
                                <button type="button" key={c} onClick={() => { setTab('store'); setQ(c); }} style={{ background: ['#eef2ff', '#fef3c7', '#dcfce7', '#fce7f3', '#e0f2fe'][i % 5] }}><b>{c}</b><span>{books.filter(b => b.cat === c).length} كتب</span></button>
                            ))}
                        </div>

                        <div className="p5bk-sec"><b>مقترحات لك</b><small>بناءً على قراءاتك</small></div>
                        <div className="p5bk-recos">
                            {books.filter(b => b.status === 'want').slice(0, 4).map(b => (
                                <button type="button" key={b.id} className="p5bk-reco" onClick={() => setDetailId(b.id)}>
                                    <div className="p5bk-cover xs" style={{ background: b.grad, color: b.fg }}><b>{b.title}</b></div>
                                    <div><b>{b.title}</b><small>{b.author} · {b.cat}</small><em>★ {b.rating} · {b.price} ر.س</em></div>
                                    <Ico n="chev-l" s={15} />
                                </button>
                            ))}
                        </div>
                        <div className="p5bk-foot"><Ico n="book" s={12} /> Books · مكتبتك تُزامن عبر iCloud</div>
                    </>
                )}

                {tab === 'library' && (
                    <>
                        <div className="p5bk-tabs">
                            {([['all', 'الكل'], ['reading', 'أقرأ حالياً'], ['want', 'أريد قراءتها'], ['done', 'مقروءة'], ['sample', 'عينات']] as const).map(([k, l]) => (
                                <button type="button" key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>{l}</button>
                            ))}
                        </div>
                        <div className="p5bk-shelf">
                            <div className="p5bk-shelfstats"><span>الكتب <b>{books.filter(b => b.status !== 'sample').length}</b></span><span>المقروءة <b>{books.filter(b => b.status === 'done').length}</b></span><span>الأهداف <b>{books.filter(b => b.status === 'done').length} من 12</b></span></div>
                        </div>
                        {filtered.length === 0 ? (
                            <div className="p5bk-empty"><span><Ico n="library" s={30} /></span><b>لا كتب في هذه القائمة</b><small>اكتشف كتاباً جديداً من المتجر وأضفه إلى مكتبتك</small><button type="button" onClick={() => { setTab('store'); setFilter('all'); }}>تصفح المتجر</button></div>
                        ) : (
                            <div className="p5bk-grid">
                                {filtered.map(b => (
                                    <button type="button" key={b.id} className="p5bk-card" onClick={() => setDetailId(b.id)}>
                                        <div className="p5bk-cover sm" style={{ background: b.grad, color: b.fg }}>{b.img && <img src={b.img} alt="" loading="lazy" />}<div className="p5bk-ctint" /><b>{b.title}</b><small>{b.author}</small></div>
                                        <b>{b.title}</b><small>{b.author}</small>
                                        {b.status === 'reading' && <div className="p5bk-cardbar"><i style={{ width: `${b.progress}%` }} /><em>{b.progress}%</em></div>}
                                        {b.status === 'done' && <span className="p5bk-tag done">مقروء</span>}
                                        {b.status === 'want' && <span className="p5bk-tag">في قائمة القراءة</span>}
                                        {b.status === 'sample' && <span className="p5bk-tag sample">عيّنة</span>}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {tab === 'store' && (
                    <>
                        <div className="p5bk-feature">
                            <div className="p5bk-cover md" style={{ background: books[7].grad, color: books[7].fg }}><b>{books[7].title}</b><small>{books[7].author}</small></div>
                            <div><em>كتاب الأسبوع</em><b>{books[7].title}</b><small>{books[7].desc}</small><button type="button" onClick={() => setDetailId(books[7].id)}>عرض التفاصيل</button></div>
                        </div>
                        <div className="p5bk-sec"><b>{q.trim() ? `نتائج «${q.trim()}»` : 'الأكثر مبيعاً'}</b><small>{filtered.length} كتاب</small></div>
                        <div className="p5bk-storelist">
                            {filtered.map((b, i) => (
                                <button type="button" key={b.id} className="p5bk-storerow" onClick={() => setDetailId(b.id)}>
                                    <span className="rank">{i + 1}</span>
                                    <div className="p5bk-cover xs" style={{ background: b.grad, color: b.fg }}><b>{b.title}</b></div>
                                    <div className="info"><b>{b.title}</b><small>{b.author} · {b.cat}</small><em>★ {b.rating} · {fmt(b.ratings)} تقييم</em></div>
                                    <span className="buy">{b.price} <small>ر.س</small></span>
                                </button>
                            ))}
                            {filtered.length === 0 && <div className="p5bk-empty"><Ico n="search" s={28} /><b>لا نتائج</b><small>جرّب كلمة بحث أخرى</small></div>}
                        </div>
                    </>
                )}
            </div>
            {Nav}

            {shelfOpen && (
                <P1Sheet title="حسابي" onClose={() => setShelfOpen(false)} className="ap1 p5bk-sheet">
                    <div className="p5bk-sheetbody">
                        <div className="p5bk-acc"><span>أ</span><div><b>أبو سعد</b><small>abosaad@icloud.com</small><em>عضوية القراءة · 4 كتب هذا العام</em></div></div>
                        {[['إشعارات القراءة', 'bell', 'تذكير يومي 9 مساءً'], ['الشراء والاشتراكات', 'card', 'Apple Pay · Visa •••• 1042'], ['الخصوصية', 'lock', 'المكتبة خاصة ومزامنة'], ['المساعدة', 'info', 'الأسئلة الشائعة والدعم']].map(([t, ic, s]) => (
                            <button type="button" key={t} className="p5bk-srow" onClick={() => { setShelfOpen(false); toast.show(`${t} · ${s}`); }}><span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
