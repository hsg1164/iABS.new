import React, { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, P1Switch, useToast, P1Toast } from '../page1/P1Kit';
import './page5-a.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Notion (workspace · pages · blocks editor)
   ===================================================================== */
type BType = 'h1' | 'h2' | 'text' | 'todo' | 'bullet' | 'numbered' | 'quote' | 'callout' | 'divider' | 'code' | 'toggle';
type Block = { id: string; type: BType; text: string; done?: boolean };
type NPage = { id: string; icon: string; color: string; title: string; cover: string; fav: boolean; edited: number; blocks: Block[] };

const uid = () => Math.random().toString(36).slice(2, 9);
const mk = (type: BType, text = '', done?: boolean): Block => ({ id: uid(), type, text, done });

const TEMPLATES: { id: string; t: string; ic: string; s: string; color: string; blocks: Block[] }[] = [
    {
        id: 'todo', t: 'قائمة مهام', ic: 'check', s: 'نظّم يومك بسهولة', color: '#2383e2',
        blocks: [mk('h2', 'مهام اليوم'), mk('todo', 'تجديد الاستمارة'), mk('todo', 'مراجعة ميزانية الشهر'), mk('todo', 'الرد على رسائل العمل', true), mk('todo', 'التمرين 30 دقيقة')],
    },
    {
        id: 'weekly', t: 'خطة أسبوعية', ic: 'calendar', s: 'أهداف الأسبوع وأولوياته', color: '#0f9d58',
        blocks: [mk('callout', 'ركّز على 3 أولويات فقط هذا الأسبوع ✦'), mk('h2', 'الأولويات'), mk('numbered', 'إطلاق النسخة الجديدة من المشروع'), mk('numbered', '3 تمارين رياضية'), mk('numbered', 'قراءة 100 صفحة')],
    },
    {
        id: 'meeting', t: 'محضر اجتماع', ic: 'person', s: 'ملاحظات وقرارات ومهام', color: '#d9730d',
        blocks: [mk('h2', 'الحضور'), mk('bullet', 'أبو سعد · خالد · نورة'), mk('h2', 'القرارات'), mk('todo', 'اعتماد الميزانية'), mk('todo', 'إرسال العرض للعميل'), mk('quote', 'الاجتماع القادم: الأحد 10 صباحاً')],
    },
    {
        id: 'notes', t: 'ملاحظات سريعة', ic: 'notes', s: 'دوّن أي فكرة قبل أن تنساها', color: '#e03e3e',
        blocks: [mk('h1', 'ملاحظة سريعة'), mk('text', 'اكتب هنا…'), mk('divider'), mk('bullet', 'فكرة'), mk('code', 'console.log("hello")')],
    },
];

const DEFAULT_PAGES: NPage[] = [
    {
        id: 'home', icon: '🏠', color: '#2383e2', title: 'مساحة أبو سعد', cover: 'lin', fav: true, edited: Date.now() - 3600e3,
        blocks: [
            mk('callout', 'مرحباً بك في مساحتك! نظّم مهامك ومشاريعك وأفكارك في مكان واحد.'),
            mk('h2', 'ابدأ من هنا'),
            mk('todo', 'أضف مهمة جديدة', true),
            mk('todo', 'افتح قالب جاهز من القائمة الجانبية'),
            mk('todo', 'جرّب كتابة Block جديد'),
            mk('h2', 'مشاريع نشطة'),
            mk('bullet', 'خطة إطلاق التطبيق — قيد التنفيذ'),
            mk('bullet', 'ميزانية الربع الأول — مراجعة'),
            mk('bullet', 'أفكار محتوى — مسودة'),
            mk('quote', 'التركيز على 3 أولويات فقط يغيّر نتائجك.'),
        ],
    },
    {
        id: 'p2', icon: '📚', color: '#0f9d58', title: 'قائمة القراءة 2026', cover: 'grn', fav: true, edited: Date.now() - 86400e3 * 2,
        blocks: [
            mk('h2', 'كتب أنهيتها'), mk('todo', 'العادات الذرية', true), mk('todo', 'فن اللامبالاة', true), mk('todo', 'قوة التركيز', false),
            mk('h2', 'اقتباس'), mk('quote', 'لا تسأل ماذا ستقرأ، بل ماذا ستفعل بما قرأت.'),
        ],
    },
    {
        id: 'p3', icon: '💡', color: '#d9730d', title: 'أفكار مشاريع', cover: 'org', fav: false, edited: Date.now() - 86400e3 * 5,
        blocks: [
            mk('h2', 'أفكار'), mk('numbered', 'تطبيق لتتبع المصروفات'), mk('numbered', 'متجر إلكتروني للمنتجات المحلية'), mk('numbered', 'قناة تعليمية قصيرة'),
        ],
    },
    {
        id: 'p4', icon: '🧭', color: '#6940a5', title: 'خطة السفر · العلا', cover: 'pur', fav: false, edited: Date.now() - 86400e3 * 9,
        blocks: [
            mk('h2', 'المسار'), mk('bullet', 'اليوم 1: الوصول وجولة البلدة القديمة'), mk('bullet', 'اليوم 2: جبل الفيل ومرايا'), mk('bullet', 'اليوم 3: دادان والجبل الأحمر'),
            mk('callout', 'احجز تذاكر مرايا قبل الوصول بيوم على الأقل 🎫'),
        ],
    },
];

const LS_KEY = 'iabs-notion-v1';
const loadPages = (): NPage[] => {
    try {
        const raw = localStorage.getItem(LS_KEY);
        if (!raw) return DEFAULT_PAGES;
        const j = JSON.parse(raw);
        if (Array.isArray(j) && j.length && j[0].blocks) return j as NPage[];
    } catch { /* ignore */ }
    return DEFAULT_PAGES;
};

const BLOCK_MENU: { t: BType; l: string; ic: string; d: string }[] = [
    { t: 'text', l: 'نص', ic: 'notes', d: 'نص عادي' },
    { t: 'h1', l: 'عنوان 1', ic: 'textformat', d: 'عنوان كبير' },
    { t: 'h2', l: 'عنوان 2', ic: 'textformat', d: 'عنوان فرعي' },
    { t: 'todo', l: 'مهمة', ic: 'check', d: 'مربع إنجاز' },
    { t: 'bullet', l: 'قائمة نقطية', ic: 'list', d: 'نقاط' },
    { t: 'numbered', l: 'قائمة مرقمة', ic: 'list', d: 'ترقيم' },
    { t: 'quote', l: 'اقتباس', ic: 'comment', d: 'اقتباس مميز' },
    { t: 'callout', l: 'تنبيه', ic: 'megaphone', d: 'مربع ملاحظة' },
    { t: 'code', l: 'كود', ic: 'code', d: 'كتلة برمجية' },
    { t: 'toggle', l: 'قائمة قابلة للطي', ic: 'chev-r', d: 'عنصر قابل للطي' },
    { t: 'divider', l: 'فاصل', ic: 'minus', d: 'خط فاصل' },
];

const relTime = (ts: number) => {
    const d = Math.floor((Date.now() - ts) / 1000);
    if (d < 60) return 'الآن';
    if (d < 3600) return `قبل ${Math.floor(d / 60)} دقيقة`;
    if (d < 86400) return `قبل ${Math.floor(d / 3600)} ساعة`;
    return `قبل ${Math.floor(d / 86400)} يوم`;
};

const COVERS: Record<string, string> = {
    lin: 'linear-gradient(120deg,#1f6feb,#6ee7f9 55%,#a7f3d0)',
    grn: 'linear-gradient(120deg,#065f46,#34d399 60%,#bef264)',
    org: 'linear-gradient(120deg,#9a3412,#fb923c 55%,#fde68a)',
    pur: 'linear-gradient(120deg,#4c1d95,#8b5cf6 55%,#f0abfc)',
    blue: 'linear-gradient(120deg,#0c4a6e,#38bdf8 55%,#e0f2fe)',
    roze: 'linear-gradient(120deg,#831843,#fb7185 55%,#fecdd3)',
};

export const NotionApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [pages, setPages] = useState<NPage[]>(loadPages);
    const [pid, setPid] = useState<string>('home');
    const [side, setSide] = useState(false);
    const [q, setQ] = useState('');
    const [searching, setSearching] = useState(false);
    const [menu, setMenu] = useState<string | null>(null);
    const [slash, setSlash] = useState(false);
    const [props, setProps] = useState(false);
    const [tpl, setTpl] = useState(false);
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

    useEffect(() => { try { localStorage.setItem(LS_KEY, JSON.stringify(pages)); } catch { /* ignore */ } }, [pages]);

    const page = pages.find(p => p.id === pid) || pages[0];
    const favorites = pages.filter(p => p.fav);
    const others = pages.filter(p => !p.fav && p.id !== 'home');

    const upd = (fn: (p: NPage) => NPage, id = page.id) => {
        setPages(ps => ps.map(p => p.id === id ? { ...fn(p), edited: Date.now() } : p));
    };
    const updBlock = (bid: string, patch: Partial<Block>) => upd(p => ({ ...p, blocks: p.blocks.map(b => b.id === bid ? { ...b, ...patch } : b) }));
    const addBlock = (type: BType, afterId?: string) => {
        const nb = mk(type);
        upd(p => {
            if (!afterId) return { ...p, blocks: [...p.blocks, nb] };
            const i = p.blocks.findIndex(b => b.id === afterId);
            const arr = [...p.blocks]; arr.splice(i < 0 ? arr.length : i + 1, 0, nb); return { ...p, blocks: arr };
        });
        setMenu(false);
        setSlash(false);
        return nb.id;
    };
    const delBlock = (bid: string) => upd(p => {
        if (p.blocks.length <= 1) return p;
        return { ...p, blocks: p.blocks.filter(b => b.id !== bid) };
    });
    const moveBlock = (bid: string, dir: -1 | 1) => upd(p => {
        const i = p.blocks.findIndex(b => b.id === bid);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= p.blocks.length) return p;
        const arr = [...p.blocks]; [arr[i], arr[j]] = [arr[j], arr[i]];
        return { ...p, blocks: arr };
    });
    const duplicate = (bid: string) => upd(p => {
        const i = p.blocks.findIndex(b => b.id === bid);
        if (i < 0) return p;
        const arr = [...p.blocks]; arr.splice(i + 1, 0, { ...p.blocks[i], id: uid() });
        return { ...p, blocks: arr };
    });
    const newPage = (title = 'صفحة بلا عنوان', icon = '📄', color = '#2383e2', blocks?: Block[]) => {
        const np: NPage = { id: uid(), icon, color, title, cover: 'lin', fav: false, edited: Date.now(), blocks: blocks && blocks.length ? blocks.map(b => ({ ...b, id: uid() })) : [mk('text', '')] };
        setPages(ps => [...ps, np]);
        setPid(np.id); setSide(false); setTpl(false); setSlash(false);
        toast.show('تم إنشاء صفحة جديدة ✓');
        return np.id;
    };
    const deletePage = (id: string) => {
        if (pages.length <= 1) { toast.show('لا يمكن حذف الصفحة الأخيرة'); return; }
        const rest = pages.filter(p => p.id !== id);
        setPages(rest);
        if (pid === id) setPid(rest[0].id);
        setProps(false);
        toast.show('تم نقل الصفحة إلى المهملات');
    };

    const results = useMemo(() => {
        const s = q.trim();
        if (!s) return [];
        return pages.filter(p => p.title.includes(s) || p.blocks.some(b => b.text.includes(s)));
    }, [q, pages]);

    /* ============================================================ EDITOR */
    if (!searching) {
        return (
            <div className="aspv-page ap1 p5n">
                {/* top bar */}
                <header className="p5n-bar">
                    <button type="button" className="p5n-bbtn" onClick={() => setSide(true)} aria-label="القائمة"><Ico n="menu" s={20} /></button>
                    <div className="p5n-crumb" onClick={() => setSearching(true)}>
                        <span className="p5n-ws" style={{ background: '#111' }}>N</span>
                        <span>{page.title}</span>
                    </div>
                    <button type="button" className="p5n-btntxt" onClick={() => toast.show('تمت مشاركة الصفحة ✓')}>مشاركة</button>
                    <button type="button" className="p5n-bbtn" onClick={() => setProps(true)} aria-label="خيارات"><Ico n="sliders" s={19} /></button>
                </header>

                <div className="p5n-scroll">
                    {/* cover */}
                    <div className="p5n-cover" style={{ background: COVERS[page.cover] || COVERS.lin }} onClick={() => upd(p => { const ks = Object.keys(COVERS); return { ...p, cover: ks[(ks.indexOf(p.cover) + 1) % ks.length] }; })}>
                        <span>اضغط لتغيير الغلاف</span>
                    </div>
                    <div className="p5n-page">
                        <div className="p5n-emoji" style={{ background: page.color + '1f' }} onClick={() => upd(p => ({ ...p, icon: ['📄', '📝', '🚀', '💡', '📌', '🎯', '📊', '🌿', '☕', '✨'][Math.floor(Math.random() * 10)] }))}>{page.icon}</div>
                        <div className="p5n-titlewrap">
                            <textarea
                                className="p5n-title" rows={1} value={page.title} placeholder="بلا عنوان"
                                onChange={e => upd(p => ({ ...p, title: e.target.value.replace(/\n/g, ' ') }))}
                                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); (e.currentTarget as HTMLTextAreaElement).blur(); } }}
                            />
                            <div className="p5n-meta">
                                <button type="button" className={page.fav ? 'on' : ''} onClick={() => upd(p => ({ ...p, fav: !p.fav }))}><Ico n="star" s={14} filled={page.fav} /> {page.fav ? 'مضافة للمفضلة' : 'إضافة للمفضلة'}</button>
                                <span>آخر تعديل {relTime(page.edited)}</span>
                            </div>
                        </div>

                        <div className="p5n-blocks">
                            {page.blocks.map((b, i) => {
                                if (b.type === 'divider') return (
                                    <div key={b.id} className="p5n-brow p5n-bdivider" onMouseEnter={() => { }}>
                                        <div className="p5n-ctrl">
                                            <button type="button" aria-label="خيارات الكتلة" onClick={() => setMenu(menu === b.id ? null : b.id)}><Ico n="plus" s={15} /></button>
                                            <button type="button" aria-label="حذف" onClick={() => delBlock(b.id)}><Ico n="trash" s={14} /></button>
                                        </div>
                                        <hr />
                                    </div>
                                );
                                return (
                                    <div key={b.id} className={`p5n-brow p5n-b-${b.type}${b.done ? ' done' : ''}`}>
                                        <div className="p5n-ctrl">
                                            <button type="button" aria-label="إضافة كتلة" onClick={() => setMenu(menu === b.id ? null : b.id)}><Ico n="plus" s={15} /></button>
                                            <button type="button" aria-label="سحب" className="p5n-drag" onClick={() => setProps(true)}><Ico n="grid" s={13} /></button>
                                        </div>
                                        {b.type === 'todo' && <button type="button" className={`p5n-check${b.done ? ' on' : ''}`} onClick={() => updBlock(b.id, { done: !b.done })} aria-label="إنجاز">{b.done && <Ico n="check" s={12} />}</button>}
                                        {b.type === 'bullet' && <span className="p5n-dot" />}
                                        {b.type === 'numbered' && <span className="p5n-num">{i + 1}.</span>}
                                        {b.type === 'toggle' && <button type="button" className={`p5n-toggle${collapsed[b.id] ? '' : ' open'}`} onClick={() => setCollapsed(c => ({ ...c, [b.id]: !c[b.id] }))}><Ico n="chev-r" s={15} /></button>}
                                        {b.type === 'callout' && <span className="p5n-calloutic">💡</span>}
                                        {b.type === 'quote' && <span className="p5n-quotebar" />}
                                        <div
                                            className={`p5n-btxt p5n-t-${b.type}`}
                                            contentEditable
                                            suppressContentEditableWarning
                                            data-ph={b.type === 'h1' ? 'عنوان 1' : b.type === 'h2' ? 'عنوان 2' : b.type === 'code' ? 'اكتب الكود…' : b.type === 'quote' ? 'اقتباس…' : "اكتب '/' للأوامر…"}
                                            onBlur={e => { const t = e.currentTarget.innerText.replace(/\n$/, ''); if (t !== b.text) updBlock(b.id, { text: t }); }}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    const id = addBlock(b.type === 'todo' ? 'todo' : b.type === 'bullet' || b.type === 'numbered' ? b.type : 'text', b.id);
                                                    requestAnimationFrame(() => { const el = document.querySelector(`[data-blk="${id}"]`) as HTMLElement | null; el?.focus(); });
                                                } else if (e.key === 'Backspace' && (e.currentTarget.innerText || '').trim() === '' && page.blocks.length > 1) {
                                                    e.preventDefault(); delBlock(b.id);
                                                } else if (e.key === '/') { setSlash(true); }
                                            }}
                                            data-blk={b.id}
                                        >{b.text}</div>
                                        {!collapsed[b.id] && b.type === 'toggle' && <span className="p5n-toggled" onClick={() => updBlock(b.id, { text: b.text })} />}
                                        {b.type === 'code' && <button type="button" className="p5n-copy" onClick={() => { navigator.clipboard?.writeText(b.text).catch(() => { }); toast.show('تم نسخ الكود ✓'); }}><Ico n="copy" s={14} /></button>}
                                        {false && <span />}
                                    </div>
                                );
                            })}
                        </div>

                        <button type="button" className="p5n-addline" onClick={() => { const id = addBlock('text'); requestAnimationFrame(() => { const el = document.querySelector(`[data-blk="${id}"]`) as HTMLElement | null; el?.focus(); }); }}>
                            <Ico n="plus" s={16} /> إضافة كتلة جديدة
                        </button>
                        <button type="button" className="p5n-tplbtn" onClick={() => setTpl(true)}><Ico n="sparkle" s={15} /> استخدم قالباً جاهزاً</button>
                    </div>
                    <div className="p5n-foot">Notion · مساحة عمل شخصية</div>
                </div>

                {/* block menu */}
                {menu && (
                    <>
                        <div className="p5n-ov" onClick={() => setMenu(false)} />
                        <div className="p5n-menu">
                            <div className="p5n-menu-h">إضافة كتلة</div>
                            {BLOCK_MENU.map(m => (
                                <button type="button" key={m.t} onClick={() => {
                                    if (!menu) { addBlock(m.t); return; }
                                    const id = addBlock(m.t, menu);
                                    requestAnimationFrame(() => { const el = document.querySelector(`[data-blk="${id}"]`) as HTMLElement | null; el?.focus(); });
                                }}>
                                    <span><Ico n={m.ic} s={16} /></span><div><b>{m.l}</b><small>{m.d}</small></div>
                                </button>
                            ))}
                        </div>
                        {menu && (
                            <div className="p5n-blockacts">
                                <button type="button" onClick={() => { moveBlock(menu, -1); setMenu(false); }}><Ico n="chev-u" s={14} /> أعلى</button>
                                <button type="button" onClick={() => { moveBlock(menu, 1); setMenu(false); }}><Ico n="chev-d" s={14} /> أسفل</button>
                                <button type="button" onClick={() => { duplicate(menu); setMenu(false); }}><Ico n="copy" s={14} /> تكرار</button>
                                <button type="button" onClick={() => { delBlock(menu); setMenu(false); }}><Ico n="trash" s={14} /> حذف</button>
                            </div>
                        )}
                    </>
                )}
                {slash && (
                    <div className="p5n-slash">
                        {BLOCK_MENU.slice(0, 6).map(m => (
                            <button type="button" key={m.t} onClick={() => { addBlock(m.t); setSlash(false); }}>
                                <span><Ico n={m.ic} s={15} /></span>{m.l}
                            </button>
                        ))}
                    </div>
                )}
                
                {/* sidebar */}
                {side && (
                    <div className="p5n-sidewrap" onClick={() => setSide(false)}>
                        <aside className="p5n-side" onClick={e => e.stopPropagation()}>
                            <div className="p5n-wsrow">
                                <span className="p5n-ws" style={{ background: '#111' }}>N</span>
                                <div><b>مساحة أبو سعد</b><small>خطة مجانية</small></div>
                                <button type="button" onClick={() => setSide(false)}><Ico n="x" s={18} /></button>
                            </div>
                            <button type="button" className={`p5n-srow${pid === 'home' ? ' on' : ''}`} onClick={() => { setPid('home'); setSide(false); setSlash(false); }}><Ico n="home" s={17} /> الصفحة الرئيسية</button>
                            <button type="button" className="p5n-srow" onClick={() => { setSide(false); setSearching(true); setTimeout(() => { const el = document.getElementById('p5n-search'); el?.focus(); }, 30); }}><Ico n="search" s={17} /> بحث</button>
                            <button type="button" className="p5n-srow" onClick={() => { setSide(false); toast.show('صندوق الوارد فارغ ✓'); }}><Ico n="bell" s={17} /> صندوق الوارد <em>0</em></button>
                            <button type="button" className="p5n-srow" onClick={() => { setSide(false); toast.show('الإعدادات · مساحة شخصية · المظهر فاتح'); }}><Ico n="settings" s={17} /> الإعدادات</button>

                            <div className="p5n-ssec">المفضلة <button type="button" aria-label="إضافة صفحة" onClick={() => newPage()}><Ico n="plus" s={14} /></button></div>
                            {favorites.map(p => (
                                <button type="button" key={p.id} className={`p5n-spage${pid === p.id ? ' on' : ''}`} onClick={() => { setPid(p.id); setSide(false); setSlash(false); }}>
                                    <span>{p.icon}</span>{p.title}
                                </button>
                            ))}
                            <div className="p5n-ssec">الصفحات الخاصة <button type="button" aria-label="إضافة صفحة" onClick={() => newPage()}><Ico n="plus" s={14} /></button></div>
                            {others.map(p => (
                                <button type="button" key={p.id} className={`p5n-spage${pid === p.id ? ' on' : ''}`} onClick={() => { setPid(p.id); setSide(false); setSlash(false); }}>
                                    <span>{p.icon}</span>{p.title}
                                </button>
                            ))}
                            <div className="p5n-stpl">
                                <b>قوالب سريعة</b>
                                {TEMPLATES.map(t => (
                                    <button type="button" key={t.id} onClick={() => { newPage(t.t, t.ic, t.color, t.blocks); }}>
                                        <span style={{ background: t.color + '1c', color: t.color }}><Ico n={t.ic} s={15} /></span>{t.t}
                                    </button>
                                ))}
                            </div>
                        </aside>
                    </div>
                )}

                {/* properties sheet */}
                {props && (
                    <P1Sheet title="خيارات الصفحة" onClose={() => setProps(false)} className="ap1 p5n-sheet">
                        <div className="p5n-sheetbody">
                            <label className="p5n-lbl">أيقونة الصفحة</label>
                            <div className="p5n-icons">
                                {['📄', '📝', '🚀', '💡', '📌', '🎯', '📊', '🌿', '☕', '✨', '🏠', '📚'].map(ic => (
                                    <button type="button" key={ic} className={page.icon === ic ? 'on' : ''} onClick={() => upd(p => ({ ...p, icon: ic }))}>{ic}</button>
                                ))}
                            </div>
                            <label className="p5n-lbl">لون الصفحة</label>
                            <div className="p5n-colors">
                                {['#2383e2', '#0f9d58', '#d9730d', '#e03e3e', '#6940a5', '#0e7490'].map(c => (
                                    <button type="button" key={c} style={{ background: c }} className={page.color === c ? 'on' : ''} onClick={() => upd(p => ({ ...p, color: c }))} aria-label={c} />
                                ))}
                            </div>
                            <label className="p5n-lbl">الغلاف</label>
                            <div className="p5n-covers">
                                {Object.keys(COVERS).map(k => <button type="button" key={k} style={{ background: COVERS[k] }} className={page.cover === k ? 'on' : ''} onClick={() => upd(p => ({ ...p, cover: k }))} aria-label={k} />)}
                            </div>
                            <div className="p5n-prow"><span><Ico n="star" s={16} /> المفضلة</span><P1Switch on={page.fav} onChange={v => upd(p => ({ ...p, fav: v }))} /></div>
                            <button type="button" className="p5n-danger" onClick={() => deletePage(page.id)}><Ico n="trash" s={15} /> نقل إلى المهملات</button>
                        </div>
                    </P1Sheet>
                )}

                {/* templates sheet */}
                {tpl && (
                    <P1Sheet title="القوالب" onClose={() => setTpl(false)} className="ap1 p5n-sheet">
                        <div className="p5n-sheetbody">
                            {TEMPLATES.map(t => (
                                <button type="button" key={t.id} className="p5n-tplcard" onClick={() => newPage(t.t, t.ic, t.color, t.blocks)}>
                                    <span style={{ background: t.color + '1c', color: t.color }}><Ico n={t.ic} s={20} /></span>
                                    <div><b>{t.t}</b><small>{t.s} · {t.blocks.length} كتل</small></div>
                                    <Ico n="chev-l" s={16} />
                                </button>
                            ))}
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ SEARCH */
    return (
        <div className="aspv-page ap1 p5n">
            <header className="p5n-searchbar">
                <button type="button" className="p5n-bbtn" onClick={() => { setSearching(false); setQ(''); }} aria-label="رجوع"><Ico n="chev-r" s={21} /></button>
                <div className="p5n-searchin">
                    <Ico n="search" s={17} />
                    <input id="p5n-search" autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في الصفحات والمحتوى…" dir="rtl" />
                    {q && <button type="button" aria-label="مسح" onClick={() => setQ('')}><Ico n="x" s={15} /></button>}
                </div>
            </header>
            <div className="p5n-scroll">
                <div className="p5n-searchbody">
                    {!q.trim() ? (
                        <>
                            <div className="p5n-ssec" style={{ padding: '8px 2px' }}>صفحات مقترحة</div>
                            {pages.slice(0, 5).map(p => (
                                <button type="button" key={p.id} className="p5n-sresult" onClick={() => { setPid(p.id); setSearching(false); setQ(''); }}>
                                    <span className="p5n-resic">{p.icon}</span>
                                    <div><b>{p.title}</b><small>{p.blocks.filter(b => b.text).length} كتل · {relTime(p.edited)}</small></div>
                                    <Ico n="chev-l" s={15} />
                                </button>
                            ))}
                        </>
                    ) : results.length === 0 ? (
                        <div className="p5n-empty">
                            <span><Ico n="search" s={28} /></span>
                            <b>لا نتائج لـ «{q}»</b>
                            <small>جرّب كلمات أخرى أو أنشئ صفحة جديدة بهذا العنوان</small>
                            <button type="button" onClick={() => newPage(q, '📄', '#2383e2')}><Ico n="plus" s={15} /> إنشاء صفحة «{q}»</button>
                        </div>
                    ) : (
                        <>
                            <div className="p5n-ssec" style={{ padding: '8px 2px' }}>{results.length} نتيجة</div>
                            {results.map(p => {
                                const match = p.blocks.find(b => b.text.includes(q.trim()));
                                return (
                                    <button type="button" key={p.id} className="p5n-sresult" onClick={() => { setPid(p.id); setSearching(false); setQ(''); }}>
                                        <span className="p5n-resic">{p.icon}</span>
                                        <div><b>{p.title}</b><small>{match ? match.text.slice(0, 70) : `${p.blocks.length} كتل`}</small></div>
                                        <Ico n="chev-l" s={15} />
                                    </button>
                                );
                            })}
                        </>
                    )}
                </div>
            </div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};


