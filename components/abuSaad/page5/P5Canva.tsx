import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px, pxLen } from '../pages/media';
import './page5-canva.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Canva (templates · design editor · export)
   ===================================================================== */
type CTpl = { id: string; title: string; cat: string; img: string; w: number; h: number; titleText: string; subText: string; badge: string; bg: string; accent: string; font: string; layout: 'photo' | 'split' | 'bold' | 'frame' };
type Tpl = { id: string; cat: string; title: string; img: string; titleText: string; subText: string; badge: string; bg: string; accent: string; font: string; layout: CTpl['layout'] };

const CATS = ['كل القوالب', 'إنستقرام', 'ستوري', 'عرض تقديمي', 'شعار', 'منشور', 'فيديو'];

const mkTpls = (): Tpl[] => {
    const defs: [string, string, string, string, string, string, string, string, CTpl['layout'], string][] = [
        ['عرض منتج جديد', 'إنستقرام', 'fashion', '#8b5cf6', '#f5f3ff', 'جديدنا وصل', 'تشكيلة 2026', 'إطلاق حصري', 'photo', 'Bold'],
        ['عرض خاص 50%', 'إنستقرام', 'shoes', '#e11d48', '#fff1f2', 'خصم 50%', 'لفترة محدودة', 'عروض الجمعة', 'bold', 'Black'],
        ['قهوة الصباح', 'منشور', 'coffee', '#92400e', '#fef3c7', 'صباحك غير', 'قهوة مختصة', 'منذ 2019', 'split', 'Serif'],
        ['وجبة اليوم', 'إنستقرام', 'burger', '#ea580c', '#fff7ed', 'وجبة اليوم', 'برجر لحم طازج', 'خصم 20%', 'photo', 'Bold'],
        ['ليلة سعيدة', 'ستوري', 'sky', '#1e3a8a', '#e0e7ff', 'ليلة هادئة', 'تحت النجوم', 'اسحب للأعلى', 'frame', 'Serif'],
        ['برومو السفر', 'ستوري', 'dest', '#0d9488', '#ccfbf1', 'اكتشف العالم', 'عروض سفر تبدأ من 999 ر.س', 'احجز الآن', 'photo', 'Bold'],
        ['خطة عمل 2026', 'عرض تقديمي', 'office', '#0f172a', '#f8fafc', 'خطة العمل', 'ملخص تنفيذي · الربع الأول', '12 شريحة', 'split', 'Black'],
        ['هوية العلامة', 'عرض تقديمي', 'design', '#4f46e5', '#eef2ff', 'هويتنا البصرية', 'الألوان · الخطوط · الاستخدام', 'دليل العلامة', 'bold', 'Bold'],
        ['شعار مقهى', 'شعار', 'coffee2', '#78350f', '#fef9c3', 'حبة', 'محمصة مختصة', 'EST. 2024', 'frame', 'Serif'],
        ['شعار تقنية', 'شعار', 'laptop', '#0f766e', '#ecfeff', 'نبض', 'حلول رقمية', 'TECH', 'split', 'Black'],
        ['صيف بلا حدود', 'منشور', 'resort', '#0284c7', '#e0f2fe', 'صيف 2026', 'وجهتك القادمة', 'عرض محدود', 'photo', 'Bold'],
        ['أزياء الخريف', 'إنستقرام', 'mensfashion', '#57534e', '#f5f5f4', 'تشكيلة الخريف', 'أناقة كل يوم', 'NEW', 'split', 'Serif'],
        ['تخفيضات المتجر', 'منشور', 'bag', '#be123c', '#ffe4e6', 'تخفيضات', 'حتى 70% على كل شيء', '3 أيام فقط', 'bold', 'Black'],
        ['مشروع جديد', 'ستوري', 'art', '#7c3aed', '#ede9fe', 'فكرة اليوم', 'شاركنا إبداعك', 'اسحب للأعلى', 'frame', 'Bold'],
        ['طاولة الطعام', 'منشور', 'kitchen', '#166534', '#dcfce7', 'وصفة اليوم', 'طبق صحي وسريع', '15 دقيقة', 'photo', 'Serif'],
        ['إعلان تطبيق', 'إنستقرام', 'laptop', '#2563eb', '#dbeafe', 'حمّل التطبيق', 'تجربة أسرع وأذكى', 'جديد', 'bold', 'Black'],
    ];
    return defs.map((d, i) => ({
        id: 't' + i, cat: d[1], title: d[0], img: px(d[2] as Parameters<typeof px>[0], i % Math.max(1, pxLen(d[2] as Parameters<typeof px>[0]))),
        accent: d[3], bg: d[4], titleText: d[5], subText: d[6], badge: d[7], layout: d[8], font: d[9],
    }));
};

const FONTS = ['Bold', 'Black', 'Serif', 'Rounded', 'Mono'];
const BG_COLORS = ['#8b5cf6', '#e11d48', '#0d9488', '#0f172a', '#ea580c', '#2563eb', '#fafafa', '#fef3c7'];
const STICKERS = ['✨', '🔥', '⭐', '❤️', '🎉', '👑', '☕', '🛍️', '📸', '💡', '🚀', '🌿'];
const SIZES: Record<string, { w: number; h: number; label: string }> = {
    ig: { w: 300, h: 300, label: 'منشور إنستقرام · 1:1' },
    story: { w: 210, h: 374, label: 'ستوري · 9:16' },
    pres: { w: 360, h: 203, label: 'عرض تقديمي · 16:9' },
    logo: { w: 280, h: 280, label: 'شعار · 1:1' },
};

export const CanvaApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const tpls = useMemo(mkTpls, []);
    const [tab, setTab] = useState<'home' | 'tpl' | 'projects' | 'me'>('home');
    const [cat, setCat] = useState('كل القوالب');
    const [q, setQ] = useState('');
    const [tpl, setTpl] = useState<Tpl | null>(null);
    const [title, setTitle] = useState('');
    const [sub, setSub] = useState('');
    const [badge, setBadge] = useState('');
    const [bg, setBg] = useState('#8b5cf6');
    const [bgColor, setBgColor] = useState('#f5f3ff');
    const [font, setFont] = useState('Bold');
    const [layout, setLayout] = useState<Tpl['layout']>('photo');
    const [tool, setTool] = useState<'tpl' | 'text' | 'colors' | 'elements' | 'size'>('tpl');
    const [stickers, setStickers] = useState<string[]>([]);
    const [sizeKey, setSizeKey] = useState('ig');
    const [img, setImg] = useState('');
    const [saved, setSaved] = useState<{ id: string; title: string; tpl: Tpl; titleText: string; subText: string; badge: string; bg: string; bgColor: string; font: string; layout: Tpl['layout']; img: string }[]>([]);
    const [exportOpen, setExportOpen] = useState(false);
    const [exported, setExported] = useState<string | null>(null);
    const [createOpen, setCreateOpen] = useState(false);

    const filtered = tpls.filter(t => (cat === 'كل القوالب' || t.cat === cat) && (!q.trim() || t.title.includes(q.trim()) || t.subText.includes(q.trim())));

    const openTpl = (t: Tpl) => {
        setTpl(t); setTitle(t.titleText); setSub(t.subText); setBadge(t.badge); setBg(t.accent); setBgColor(t.bg); setFont(t.font); setLayout(t.layout); setImg(t.img); setStickers(t.layout === 'photo' ? [] : []); setTool('tpl'); setExported(null);
        if (t.cat === 'ستوري') setSizeKey('story'); else if (t.cat === 'عرض تقديمي') setSizeKey('pres'); else if (t.cat === 'شعار') setSizeKey('logo'); else setSizeKey('ig');
    };

    const saveDesign = (silent = false) => {
        if (!tpl) return;
        const d = { id: 'p' + Date.now(), title: title || tpl.title, tpl, titleText: title, subText: sub, badge, bg, bgColor, font, layout, img };
        setSaved(ps => [d, ...ps.filter(p => p.title !== d.title || p.tpl.id !== tpl.id)].slice(0, 8));
        if (!silent) toast.show('تم حفظ التصميم في مشاريعك ✓');
    };
    const doExport = (fmt: 'PNG' | 'JPG' | 'PDF') => {
        saveDesign(true);
        setExportOpen(false);
        setExported(fmt);
        toast.show(`تم تصدير التصميم بصيغة ${fmt} ✓`);
        setTimeout(() => setExported(null), 2600);
    };

    const TplCard: React.FC<{ t: Tpl; i: number }> = ({ t, i }) => (
        <button type="button" className="p5c-card" onClick={() => openTpl(t)} style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
            <div className={`p5c-prev l-${t.layout}`} style={{ background: t.bg }}>
                {t.layout === 'split' ? (<>
                    <div className="p5c-splittxt" style={{ color: '#fff' }}><em style={{ background: t.accent }}>{t.badge}</em><b className={`f-${t.font}`}>{t.titleText}</b><small>{t.subText}</small></div>
                    <img src={t.img} alt="" loading="lazy" />
                </>) : (<>
                    {t.layout !== 'bold' && <img src={t.img} alt="" loading="lazy" />}
                    {t.layout === 'bold' && <span className="p5c-bigc" style={{ color: t.accent }} />}
                    <div className="p5c-ov">
                        <em>{t.badge}</em><b className={`f-${t.font}`}>{t.titleText}</b><small>{t.subText}</small>
                    </div>
                </>)}
            </div>
            <span className="p5c-cardt">{t.title}</span>
            <small>{t.cat}</small>
        </button>
    );

    const bottomNav = (
        <nav className="p5c-nav">
            <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => { setTab('home'); setTpl(null); }}><Ico n="home" s={21} filled={tab === 'home'} /><span>الرئيسية</span></button>
            <button type="button" className={tab === 'tpl' ? 'on' : ''} onClick={() => { setTab('tpl'); setTpl(null); }}><Ico n="grid" s={21} filled={tab === 'tpl'} /><span>القوالب</span></button>
            <button type="button" className={tab === 'projects' ? 'on' : ''} onClick={() => { setTab('projects'); setTpl(null); }}><Ico n="folder" s={21} filled={tab === 'projects'} /><span>مشاريعي</span></button>
            <button type="button" className={tab === 'me' ? 'on' : ''} onClick={() => { setTab('me'); setTpl(null); }}><Ico n="person" s={21} filled={tab === 'me'} /><span>حسابي</span></button>
        </nav>
    );

    /* ============================================================ EDITOR */
    if (tpl) {
        const sz = SIZES[sizeKey] || SIZES.ig;
        return (
            <div className="aspv-page ap1 p5c p5c-editor">
                <header className="p5c-etop">
                    <button type="button" className="p5c-eic" onClick={() => { setTpl(null); }} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <div className="p5c-ename"><b>{title || tpl.title}</b><small>تم الحفظ تلقائياً · {sz.label.split('·')[1]}</small></div>
                    <button type="button" className="p5c-eic" onClick={() => { saveDesign(); }} aria-label="حفظ"><Ico n="check" s={19} /></button>
                    <button type="button" className="p5c-expbtn" onClick={() => setExportOpen(true)}><Ico n="share" s={15} /> تصدير</button>
                </header>
                <div className="p5c-estage">
                    <div className="p5c-artboard" style={{ width: sz.w, height: sz.h, background: bgColor }}>
                        {layout !== 'bold' && layout !== 'split' && img && <img className="p5c-bgimg" src={img} alt="" />}
                        {layout === 'bold' && <span className="p5c-boldshape" style={{ background: `linear-gradient(140deg, ${bg}, ${bgColor}00)` }} />}
                        {layout === 'split' && <>{img && <img className="p5c-splitimg" src={img} alt="" />}<div className="p5c-splitpanel" style={{ background: bgColor }} /></>}
                        <div className={`p5c-art-ov l-${layout}`} style={{ background: layout === 'photo' ? 'linear-gradient(180deg, transparent 30%, rgba(0,0,0,.78))' : 'transparent' }}>
                            <em className={`f-${font}`} style={{ background: layout === 'split' || layout === 'bold' ? bg : 'rgba(255,255,255,.18)' }}>{badge}</em>
                            <b className={`f-${font}`} style={{ color: layout === 'photo' ? '#fff' : layout === 'frame' ? bg : layout === 'bold' ? bg : bgColor === '#fafafa' || bgColor === '#fef3c7' ? bg : bgColor }}>{title}</b>
                            <small style={{ color: layout === 'photo' ? 'rgba(255,255,255,.85)' : layout === 'frame' ? bg : bgColor === '#fafafa' || bgColor === '#fef3c7' ? bg : bgColor }}>{sub}</small>
                        </div>
                        {layout === 'frame' && <span className="p5c-frame" style={{ borderColor: bg }} />}
                        {stickers.length > 0 && <div className="p5c-stickers">{stickers.map((s, i) => <span key={i} style={{ left: `${12 + i * 17}%`, transform: `rotate(${i * 9 - 12}deg)` }}>{s}</span>)}</div>}
                        <span className="p5c-watermark">Canva</span>
                    </div>
                    {exported && <div className="p5c-exported"><Ico n="check" s={16} /> تم التصدير {exported} ✓</div>}
                </div>

                {/* tool panel */}
                <div className="p5c-panel">
                    {tool === 'tpl' && (
                        <div className="p5c-tplstrip">
                            {tpls.filter(t => t.cat === tpl.cat || t.cat === 'منشور').slice(0, 9).map(t => (
                                <button type="button" key={t.id} onClick={() => openTpl(t)} className={`p5c-tplmini l-${t.layout}`} style={{ background: t.bg }}>
                                    {t.layout !== 'bold' && <img src={t.img} alt="" loading="lazy" />}
                                    <span>{t.titleText}</span>
                                </button>
                            ))}
                        </div>
                    )}
                    {tool === 'text' && (
                        <div className="p5c-toolbody">
                            <label className="p5c-lbl">العنوان الرئيسي</label>
                            <input className="p5c-input" value={title} onChange={e => setTitle(e.target.value)} dir="rtl" placeholder="اكتب العنوان…" />
                            <label className="p5c-lbl">النص الفرعي</label>
                            <input className="p5c-input" value={sub} onChange={e => setSub(e.target.value)} dir="rtl" placeholder="اكتب النص الفرعي…" />
                            <label className="p5c-lbl">الشارة</label>
                            <input className="p5c-input" value={badge} onChange={e => setBadge(e.target.value)} dir="rtl" placeholder="مثال: جديد" />
                            <label className="p5c-lbl">الخط</label>
                            <div className="p5c-chiprow">{FONTS.map(f => <button type="button" key={f} className={`f-${f}${font === f ? ' on' : ''}`} onClick={() => setFont(f)} style={{ fontFamily: f === 'Serif' ? 'Georgia, serif' : f === 'Mono' ? 'monospace' : f === 'Rounded' ? 'ui-rounded, sans-serif' : 'inherit' }}>{f === 'Black' ? 'Extra Bold' : f}</button>)}</div>
                            <label className="p5c-lbl">التخطيط</label>
                            <div className="p5c-chiprow">{([['photo', 'صورة'], ['split', 'مقسّم'], ['bold', 'جرافيك'], ['frame', 'إطار']] as const).map(([k, l]) => <button type="button" key={k} className={layout === k ? 'on' : ''} onClick={() => setLayout(k)}>{l}</button>)}</div>
                        </div>
                    )}
                    {tool === 'colors' && (
                        <div className="p5c-toolbody">
                            <label className="p5c-lbl">لون العلامة</label>
                            <div className="p5c-swatches">{BG_COLORS.map(c => <button type="button" key={c} style={{ background: c }} className={bg === c ? 'on' : ''} onClick={() => setBg(c)} aria-label={c} />)}</div>
                            <label className="p5c-lbl">لون الخلفية</label>
                            <div className="p5c-swatches">{['#f5f3ff', '#fff1f2', '#fef3c7', '#ecfeff', '#f0fdf4', '#f8fafc', '#111827', '#1e1b4b'].map(c => <button type="button" key={c} style={{ background: c }} className={bgColor === c ? 'on' : ''} onClick={() => setBgColor(c)} aria-label={c} />)}</div>
                            <label className="p5c-lbl">صورة الخلفية</label>
                            <button type="button" className="p5c-ghost" onClick={() => { const keys = ['fashion', 'coffee', 'sky', 'dest', 'design', 'bag', 'resort', 'art'] as const; const k = keys[Math.floor(Math.random() * keys.length)]; setImg(px(k, Math.floor(Math.random() * Math.max(1, pxLen(k))))); toast.show('تم تغيير صورة الخلفية ✓'); }}><Ico n="refresh" s={15} /> تغيير الصورة</button>
                        </div>
                    )}
                    {tool === 'elements' && (
                        <div className="p5c-toolbody">
                            <label className="p5c-lbl">الملصقات</label>
                            <div className="p5c-stickgrid">{STICKERS.map(s => <button type="button" key={s} onClick={() => setStickers(st => st.includes(s) ? st.filter(x => x !== s) : [...st, s])} className={stickers.includes(s) ? 'on' : ''}>{s}</button>)}</div>
                            <button type="button" className="p5c-ghost" onClick={() => setStickers([])}><Ico n="trash" s={15} /> مسح الملصقات</button>
                        </div>
                    )}
                    {tool === 'size' && (
                        <div className="p5c-toolbody">
                            <label className="p5c-lbl">مقاس التصميم (Resize)</label>
                            {Object.entries(SIZES).map(([k, v]) => (
                                <button type="button" key={k} className={`p5c-sizerow${sizeKey === k ? ' on' : ''}`} onClick={() => { setSizeKey(k); toast.show(`تم تغيير المقاس: ${v.label}`); }}>
                                    <span style={{ width: v.w / 9, height: v.h / 9 }} /><div><b>{v.label.split('·')[0]}</b><small>{v.label.split('·')[1]}</small></div>{sizeKey === k && <Ico n="check" s={16} />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* bottom toolbar */}
                <div className="p5c-tools">
                    {([['tpl', 'القوالب', 'grid'], ['text', 'نص', 'textformat'], ['colors', 'ألوان', 'drop'], ['elements', 'عناصر', 'sparkle'], ['size', 'مقاس', 'crop']] as const).map(([k, l, ic]) => (
                        <button type="button" key={k} className={tool === k ? 'on' : ''} onClick={() => setTool(k)}><Ico n={ic} s={19} /><span>{l}</span></button>
                    ))}
                </div>

                {exportOpen && (
                    <P1Sheet title="تصدير التصميم" onClose={() => setExportOpen(false)} className="ap1 p5c-sheet">
                        <div className="p5c-sheetbody">
                            <div className="p5c-exprev" style={{ background: bgColor }}>{img && <img src={img} alt="" />}<b style={{ color: '#fff' }}>{title}</b></div>
                            <label className="p5c-lbl">الصيغة</label>
                            <div className="p5c-exfmts">
                                {([['PNG', 'جودة عالية · خلفية شفافة', 'favorite'], ['JPG', 'أصغر حجماً · مشاركة سريعة', 'share'], ['PDF', 'للطباعة · جودة احترافية', 'file']] as const).map(([f, d, ic]) => (
                                    <button type="button" key={f} onClick={() => doExport(f)}><span><Ico n={ic} s={19} /></span><div><b>{f}</b><small>{d}</small></div><Ico n="download" s={17} /></button>
                                ))}
                            </div>
                            <button type="button" className="p5c-primary" onClick={() => { saveDesign(); setExportOpen(false); }}><Ico n="folder" s={16} /> حفظ في مشاريعي</button>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ PROJECTS / ME / TEMPLATES / HOME */
    const grid = (
        <div className="p5c-grid">
            {filtered.map((t, i) => <TplCard key={t.id} t={t} i={i} />)}
            {filtered.length === 0 && <div className="p5c-empty"><Ico n="search" s={28} /><b>لا قوالب مطابقة</b><small>جرّب بحثاً آخر أو اختر فئة مختلفة</small></div>}
        </div>
    );

    if (tab === 'tpl') {
        return (
            <div className="aspv-page ap1 p5c">
                <header className="p5c-head"><h2>القوالب</h2><button type="button" className="p5c-hbtn" onClick={() => setCreateOpen(true)}><Ico n="plus" s={20} /></button></header>
                <div className="p5c-scroll">
                    <div className="p5c-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن قالب" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={15} /></button>}</div>
                    <div className="p5c-cats">{CATS.map(c => <button type="button" key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
                    <div className="p5c-sec"><b>{cat}</b><small>{filtered.length} قالب</small></div>
                    {grid}
                </div>
                {bottomNav}
                {createOpen && renderCreate()}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    if (tab === 'projects') {
        return (
            <div className="aspv-page ap1 p5c">
                <header className="p5c-head"><h2>مشاريعي</h2><button type="button" className="p5c-hbtn" onClick={() => setCreateOpen(true)}><Ico n="plus" s={20} /></button></header>
                <div className="p5c-scroll">
                    {saved.length === 0 ? (
                        <div className="p5c-empty tall"><span><Ico n="folder" s={34} /></span><b>لا تصاميم محفوظة بعد</b><small>افتح أي قالب وعدّله ثم اضغط حفظ أو تصدير</small><button type="button" className="p5c-primary" onClick={() => setTab('tpl')}><Ico n="grid" s={16} /> استعرض القوالب</button></div>
                    ) : (
                        <>
                            <div className="p5c-sec"><b>تصاميمي</b><small>{saved.length} تصميم</small></div>
                            <div className="p5c-grid">
                                {saved.map(d => (
                                    <button type="button" key={d.id} className="p5c-card" onClick={() => openTpl({ ...d.tpl, titleText: d.titleText, subText: d.subText, badge: d.badge, accent: d.bg, bg: d.bgColor, font: d.font, layout: d.layout, img: d.img })}>
                                        <div className={`p5c-prev l-${d.layout}`} style={{ background: d.bg }}>
                                            {d.layout !== 'bold' && d.img && <img src={d.img} alt="" loading="lazy" />}
                                            <div className="p5c-ov"><em>{d.badge}</em><b className={`f-${d.font}`}>{d.titleText}</b><small>{d.subText}</small></div>
                                        </div>
                                        <span className="p5c-cardt">{d.title}</span><small>محفوظ · {d.font}</small>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
                {bottomNav}
                {createOpen && renderCreate()}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    if (tab === 'me') {
        return (
            <div className="aspv-page ap1 p5c">
                <header className="p5c-head"><h2>حسابي</h2><button type="button" className="p5c-hbtn" onClick={() => toast.show('الإعدادات · الحساب الشخصي')}><Ico n="settings" s={19} /></button></header>
                <div className="p5c-scroll">
                    <div className="p5c-prof">
                        <span className="p5c-ava">أ</span>
                        <div><b>أبو سعد</b><small>abu.saad@gmail.com</small><em>Canva Pro ✦</em></div>
                    </div>
                    <div className="p5c-quick">
                        <button type="button" onClick={() => setTab('projects')}><span style={{ background: '#8b5cf622', color: '#8b5cf6' }}><Ico n="folder" s={19} /></span><b>{saved.length}</b><small>تصاميمي</small></button>
                        <button type="button" onClick={() => setTab('tpl')}><span style={{ background: '#0d948822', color: '#0d9488' }}><Ico n="grid" s={19} /></span><b>16</b><small>قوالب</small></button>
                        <button type="button" onClick={() => toast.show('المجلدات المشتركة · فريق iABS (4 أعضاء)')}><span style={{ background: '#ea580c22', color: '#ea580c' }}><Ico n="person" s={19} /></span><b>4</b><small>أعضاء الفريق</small></button>
                    </div>
                    <div className="p5c-sec"><b>الإعدادات</b></div>
                    <div className="p5c-rows">
                        {[['إعدادات الحساب', 'person', 'الاسم · البريد · كلمة المرور'], ['الاشتراك', 'sparkle', 'Canva Pro · نشط'], ['تنزيل التطبيق', 'download', 'iOS · iPadOS'], ['المساعدة والدعم', 'info', 'مركز المساعدة']].map(([t, ic, s]) => (
                            <button type="button" key={t} onClick={() => toast.show(`${t} · ${s}`)}><span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                </div>
                {bottomNav}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* HOME */
    return (
        <div className="aspv-page ap1 p5c">
            <header className="p5c-head">
                <div className="p5c-brand"><span><Ico n="sparkle" s={16} /></span><h2>Canva</h2></div>
                <button type="button" className="p5c-hbtn" onClick={() => toast.show('الإشعارات · 3 قوالب جديدة تناسب بحثك')}><Ico n="bell" s={19} /></button>
                <button type="button" className="p5c-hbtn" onClick={() => { setTab('me'); }}><span className="p5c-ava sm">أ</span></button>
            </header>
            <div className="p5c-scroll">
                <div className="p5c-hero">
                    <div><h2>ماذا ستصمّم اليوم؟</h2><small>ابدأ من قالب واحصل على نتيجة احترافية بدقائق</small></div>
                    <button type="button" onClick={() => setCreateOpen(true)}><Ico n="plus" s={20} /></button>
                </div>
                <div className="p5c-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن قوالب، منشورات، عروض…" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={15} /></button>}</div>
                <div className="p5c-cats">{['كل القوالب', 'إنستقرام', 'ستوري', 'عرض تقديمي', 'شعار'].map(c => <button type="button" key={c} className={cat === c ? 'on' : ''} onClick={() => { setCat(c); setTab('tpl'); }}>{c}</button>)}</div>
                {saved.length > 0 && (<>
                    <div className="p5c-sec"><b>تابع التعديل</b><button type="button" onClick={() => setTab('projects')}>الكل</button></div>
                    <div className="p5c-hstrip">
                        {saved.slice(0, 5).map(d => (
                            <button type="button" key={d.id} className="p5c-hcard" onClick={() => openTpl({ ...d.tpl, titleText: d.titleText, subText: d.subText, badge: d.badge, accent: d.bg, bg: d.bgColor, font: d.font, layout: d.layout, img: d.img })}>
                                <div className={`p5c-prev l-${d.layout}`} style={{ background: d.bg }}>{d.layout !== 'bold' && d.img && <img src={d.img} alt="" />}<div className="p5c-ov"><b className={`f-${d.font}`}>{d.titleText}</b></div></div>
                                <span>{d.title}</span>
                            </button>
                        ))}
                    </div>
                </>)}
                <div className="p5c-sec"><b>مقترح لك</b><button type="button" onClick={() => { setCat('كل القوالب'); setQ(''); setTab('tpl'); }}>عرض الكل</button></div>
                <div className="p5c-grid">{tpls.slice(0, 6).map((t, i) => <TplCard key={t.id} t={t} i={i} />)}</div>
                <div className="p5c-sec"><b>الأكثر استخداماً</b></div>
                <div className="p5c-grid">{tpls.slice(6, 12).map((t, i) => <TplCard key={t.id} t={t} i={i} />)}</div>
            </div>
            {bottomNav}
            {createOpen && renderCreate()}
            <P1Toast msg={toast.msg} />
        </div>
    );

    function renderCreate() {
        const FORMATS: { k: string; l: string; d: string; icon: string; c: string; tplId: string }[] = [
            { k: 'ig', l: 'منشور إنستقرام', d: '1080 × 1080 · مربع', icon: 'grid', c: '#e1306c', tplId: 't0' },
            { k: 'story', l: 'ستوري', d: '1080 × 1920 · عمودي', icon: 'camera', c: '#8b5cf6', tplId: 't4' },
            { k: 'pres', l: 'عرض تقديمي', d: '1920 × 1080 · 16:9', icon: 'tv', c: '#f97316', tplId: 't6' },
            { k: 'logo', l: 'شعار', d: '500 × 500 · مربع', icon: 'sparkle', c: '#0d9488', tplId: 't8' },
        ];
        return (
            <P1Sheet title="إنشاء تصميم" onClose={() => setCreateOpen(false)} className="ap1 p5c-sheet">
                <div className="p5c-sheetbody">
                    {SavedEmpty()}
                    {FORMATS.map(f => (
                        <button type="button" key={f.k} className="p5c-fmt" onClick={() => { setCreateOpen(false); setTab('home'); const t = tpls.find(x => x.id === f.tplId) || tpls[0]; openTpl(t); setSizeKey(f.k); toast.show(`ابدأ تصميم: ${f.l}`); }}>
                            <span style={{ background: f.c + '1f', color: f.c }}><Ico n={f.icon} s={20} /></span>
                            <div><b>{f.l}</b><small>{f.d}</small></div>
                            <Ico n="chev-l" s={16} />
                        </button>
                    ))}
                </div>
            </P1Sheet>
        );
    }
    function SavedEmpty() { return saved.length > 0 ? <div className="p5c-savednote"><Ico n="check" s={14} /> لديك {saved.length} تصميم محفوظ في مشاريعك</div> : null; }
};


