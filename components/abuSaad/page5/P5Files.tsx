import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Files (تصفح · مواقع · معاينة · إدارة ملفات)
   ===================================================================== */
type FKind = 'folder' | 'image' | 'pdf' | 'doc' | 'zip' | 'video' | 'audio';
type FItem = { id: string; name: string; kind: FKind; parent: string; size: number; date: number; img?: string; color: string; shared?: string[]; starred?: boolean };

const MB = 1024 * 1024;
const KIND_COLOR: Record<FKind, string> = { folder: '#3b82f6', image: '#0ea5e9', pdf: '#ef4444', doc: '#2563eb', zip: '#64748b', video: '#7c3aed', audio: '#ec4899' };
const kindLabel: Record<FKind, string> = { folder: 'مجلد', image: 'صورة', pdf: 'مستند PDF', doc: 'مستند', zip: 'أرشيف مضغوط', video: 'فيديو', audio: 'تسجيل صوتي' };

const now = Date.now();
const INITIAL: FItem[] = [
    { id: 'icloud', name: 'iCloud Drive', kind: 'folder', parent: 'root', size: 0, date: now, color: '#3b82f6', starred: true },
    { id: 'phone', name: 'على iPhone', kind: 'folder', parent: 'root', size: 0, date: now, color: '#64748b' },
    { id: 'downloads', name: 'التنزيلات', kind: 'folder', parent: 'root', size: 0, date: now, color: '#0ea5e9' },
    { id: 'trash', name: 'المهملات', kind: 'folder', parent: 'root', size: 0, date: now, color: '#64748b' },
    { id: 'p-work', name: 'المشاريع', kind: 'folder', parent: 'icloud', size: 0, date: now - 3600e3, color: '#3b82f6' },
    { id: 'p-docs', name: 'المستندات', kind: 'folder', parent: 'icloud', size: 0, date: now - 86400e3, color: '#3b82f6' },
    { id: 'p-photos', name: 'الصور', kind: 'folder', parent: 'icloud', size: 0, date: now - 86400e3 * 2, color: '#3b82f6', shared: ['ن', 'خ'] },
    { id: 'f1', name: 'خطة-2026.pdf', kind: 'pdf', parent: 'icloud', size: 2.4 * MB, date: now - 1800e3, color: KIND_COLOR.pdf, starred: true },
    { id: 'f2', name: 'عرض-العميل.key', kind: 'doc', parent: 'icloud', size: 8.1 * MB, date: now - 3600e3 * 5, color: KIND_COLOR.doc, shared: ['ن', 'خ', 'س'] },
    { id: 'f3', name: 'ميزانية-الربع.xlsx', kind: 'doc', parent: 'p-docs', size: 640 * 1024, date: now - 86400e3, color: '#16a34a' },
    { id: 'f4', name: 'العقد-النهائي.pdf', kind: 'pdf', parent: 'p-docs', size: 1.1 * MB, date: now - 86400e3 * 3, color: KIND_COLOR.pdf },
    { id: 'f5', name: 'شعار-التطبيق.png', kind: 'image', parent: 'p-work', size: 480 * 1024, date: now - 7200e3, img: px('design', 0), color: KIND_COLOR.image },
    { id: 'f6', name: 'واجهة-الرئيسية.jpg', kind: 'image', parent: 'p-work', size: 3.2 * MB, date: now - 86400e3, img: px('laptop', 0), color: KIND_COLOR.image },
    { id: 'f7', name: 'خطة-الإطلاق.docx', kind: 'doc', parent: 'p-work', size: 96 * 1024, date: now - 86400e3 * 2, color: KIND_COLOR.doc },
    { id: 'f8', name: 'IMG_4821.jpg', kind: 'image', parent: 'p-photos', size: 3.2 * MB, date: now - 3600e3, img: px('dest', 0), color: KIND_COLOR.image, starred: true },
    { id: 'f9', name: 'IMG_4890.jpg', kind: 'image', parent: 'p-photos', size: 2.7 * MB, date: now - 86400e3, img: px('sky', 0), color: KIND_COLOR.image },
    { id: 'f10', name: 'IMG_4901.jpg', kind: 'image', parent: 'p-photos', size: 3.9 * MB, date: now - 86400e3 * 2, img: px('coffee', 0), color: KIND_COLOR.image, shared: ['ن'] },
    { id: 'f11', name: 'فيديو-الإطلاق.mp4', kind: 'video', parent: 'phone', size: 24.6 * MB, date: now - 86400e3, color: KIND_COLOR.video },
    { id: 'f12', name: 'مذكرة-صوتية.m4a', kind: 'audio', parent: 'phone', size: 1.4 * MB, date: now - 7200e3, color: KIND_COLOR.audio },
    { id: 'f13', name: 'أرشيف-الصور.zip', kind: 'zip', parent: 'downloads', size: 48.2 * MB, date: now - 86400e3 * 4, color: KIND_COLOR.zip },
    { id: 'f14', name: 'دليل-المستخدم.pdf', kind: 'pdf', parent: 'downloads', size: 4.6 * MB, date: now - 3600e3 * 2, color: KIND_COLOR.pdf },
];

const fmtSize = (b: number) => b === 0 ? '—' : b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
const fmtDate = (ts: number) => {
    const d = new Date(ts), n = new Date();
    const same = d.toDateString() === n.toDateString();
    if (same) return `اليوم ${d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' })}`;
    const y = new Date(n.getTime() - 86400e3);
    if (d.toDateString() === y.toDateString()) return 'أمس';
    return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { day: 'numeric', month: 'short' });
};

export const FilesApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [items, setItems] = useState<FItem[]>(INITIAL);
    const [tab, setTab] = useState<'recents' | 'shared' | 'browse'>('browse');
    const [stack, setStack] = useState<string[]>(['icloud']);
    const [q, setQ] = useState('');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [sort, setSort] = useState<'name' | 'date' | 'size' | 'kind'>('name');
    const [sortOpen, setSortOpen] = useState(false);
    const [sel, setSel] = useState<FItem | null>(null);
    const [newFolder, setNewFolder] = useState(false);
    const [folderName, setFolderName] = useState('');
    const [renaming, setRenaming] = useState<FItem | null>(null);
    const [renameVal, setRenameVal] = useState('');
    const [trashMode, setTrashMode] = useState(false);

    const curId = stack[stack.length - 1];
    const cur = items.find(i => i.id === curId);
    const sumSize = (id: string): number => items.filter(i => i.parent === id).reduce((s, i) => s + (i.kind === 'folder' ? sumSize(i.id) : i.size), 0);
    const countIn = (id: string): number => items.filter(i => i.parent === id).reduce((s, i) => s + (i.kind === 'folder' ? 1 + countIn(i.id) : 1), 0);

    const sortFn = (a: FItem, b: FItem) => {
        if ((a.kind === 'folder') !== (b.kind === 'folder')) return a.kind === 'folder' ? -1 : 1;
        if (sort === 'date') return b.date - a.date;
        if (sort === 'size') return b.size - a.size;
        if (sort === 'kind') return a.kind.localeCompare(b.kind);
        return a.name.localeCompare(b.name, 'ar');
    };

    const listing = useMemo(() => {
        if (tab === 'recents') return items.filter(i => i.kind !== 'folder' && i.parent !== 'trash').sort((a, b) => b.date - a.date);
        if (tab === 'shared') return items.filter(i => i.shared && i.shared.length > 0 && i.parent !== 'trash');
        let list = items.filter(i => i.parent === curId);
        if (q.trim()) list = items.filter(i => i.parent !== 'trash' && i.name.toLowerCase().includes(q.trim().toLowerCase()));
        return [...list].sort(sortFn);
    }, [items, tab, curId, q, sort]);

    const open = (it: FItem) => {
        if (it.kind === 'folder') {
            if (it.id === 'trash') setTrashMode(true);
            setStack(s => [...s, it.id]);
            setQ('');
        } else setSel(it);
    };
    const goBack = () => { setStack(s => s.length > 1 ? s.slice(0, -1) : s); if (curId === 'trash') setTrashMode(false); };
    const goRoot = (id: string) => { setTab('browse'); setTrashMode(id === 'trash'); setStack([id]); setQ(''); };

    const createFolder = () => {
        const n = folderName.trim(); if (!n) return;
        const nf: FItem = { id: 'd' + Date.now(), name: n, kind: 'folder', parent: curId === 'trash' ? 'icloud' : curId, size: 0, date: Date.now(), color: '#3b82f6' };
        setItems(xs => [nf, ...xs]); setFolderName(''); setNewFolder(false); setTab('browse'); toast.show(`تم إنشاء مجلد «${n}» ✓`);
    };
    const toggleStar = (it: FItem) => { setItems(xs => xs.map(x => x.id === it.id ? { ...x, starred: !x.starred } : x)); setSel(prev => prev ? { ...prev, starred: !prev.starred } : prev); };
    const doRename = () => {
        if (!renaming || !renameVal.trim()) { setRenaming(null); return; }
        setItems(xs => xs.map(x => x.id === renaming.id ? { ...x, name: renameVal.trim() } : x));
        setSel(prev => prev && prev.id === renaming.id ? { ...prev, name: renameVal.trim() } : prev);
        setRenaming(null); toast.show('تمت إعادة التسمية ✓');
    };
    const del = (it: FItem) => {
        if (it.parent === 'trash') {
            setItems(xs => xs.filter(x => x.id !== it.id && x.parent !== it.id));
            toast.show('تم الحذف نهائياً');
        } else {
            const move = (id: string): void => { setItems(xs => xs.map(x => x.id === id ? { ...x, parent: 'trash' } : x)); xsChildren(id).forEach(move); };
            const xsChildren = (id: string) => items.filter(x => x.parent === id);
            move(it.id); toast.show('تم النقل إلى المهملات');
        }
        setSel(null);
    };
    const dup = (it: FItem) => {
        const base = it.name.replace(/(\.[a-z0-9]+)$/i, '');
        const ext = it.name.match(/(\.[a-z0-9]+)$/i)?.[0] || '';
        setItems(xs => [...xs, { ...it, id: 'd' + Date.now(), name: `${base} copy${ext}`, date: Date.now() }]);
        setSel(null); toast.show('تم إنشاء نسخة ✓');
    };

    const previewItem = (it: FItem) => {
        if (it.kind === 'image' && it.img) return <img src={it.img} alt="" />;
        return <span className="p5fl-bigicon" style={{ background: it.color + '1c', color: it.color }}><Ico n={it.kind === 'folder' ? 'folder' : it.kind === 'zip' ? 'archive' : it.kind === 'video' ? 'video' : it.kind === 'audio' ? 'music' : 'file'} s={64} filled={it.kind === 'folder'} /></span>;
    };

    const Nav = (
        <nav className="p5fl-nav">
            <button type="button" className={tab === 'recents' ? 'on' : ''} onClick={() => { setTab('recents'); setQ(''); }}><Ico n="clock" s={21} filled={tab === 'recents'} /><span>الأخيرة</span></button>
            <button type="button" className={tab === 'shared' ? 'on' : ''} onClick={() => { setTab('shared'); setQ(''); }}><Ico n="share" s={21} /><span>المشتركة</span></button>
            <button type="button" className={tab === 'browse' ? 'on' : ''} onClick={() => { setTab('browse'); }}><Ico n="folder" s={21} filled={tab === 'browse'} /><span>التصفح</span></button>
        </nav>
    );

    const storageUsed = 38.4 + items.filter(i => i.parent !== 'trash').reduce((s, i) => s + (i.kind === 'folder' ? sumSize(i.id) : i.size), 0) / (1024 * MB);
    const storagePct = Math.min(100, Math.round((storageUsed / 50) * 100));

    const ItemIcon: React.FC<{ it: FItem }> = ({ it }) => (
        <span className={`p5fl-ic k-${it.kind}`} style={{ color: it.kind === 'folder' ? it.color : undefined }}>
            {it.kind === 'folder' ? <Ico n="folder" s={24} filled style={{ color: it.color }} />
                : it.kind === 'image' && it.img ? <img src={it.img} alt="" loading="lazy" />
                    : <Ico n={it.kind === 'zip' ? 'archive' : it.kind === 'video' ? 'video' : it.kind === 'audio' ? 'music' : 'file'} s={22} style={{ color: it.color }} />}
        </span>
    );

    return (
        <div className="aspv-page ap1 p5fl">
            <header className="p5fl-head">
                {tab === 'browse' && stack.length > 1 ? (
                    <button type="button" className="p5fl-hbtn" onClick={goBack} aria-label="رجوع"><Ico n="chev-r" s={21} /></button>
                ) : <span className="p5fl-ava"><Ico n="folder" s={18} filled /></span>}
                <div className="p5fl-title" onClick={() => { if (tab === 'browse') { setStack([curId === 'trash' ? 'icloud' : curId]); toast.show('قائمة المسارات السريعة'); } }}>
                    <b>{tab === 'recents' ? 'الأخيرة' : tab === 'shared' ? 'المشتركة معك' : cur && stack.length > 1 ? cur.name : 'تصفح'}</b>
                    <small>{tab === 'browse' && stack.length === 1 ? 'المواقع والتخزين' : `${listing.length} عنصر`}</small>
                </div>
                <button type="button" className="p5fl-hbtn" onClick={() => setNewFolder(true)} aria-label="مجلد جديد"><Ico n="plus" s={20} /></button>
                <button type="button" className="p5fl-hbtn" onClick={() => setSortOpen(true)} aria-label="ترتيب"><Ico n="sliders" s={19} /></button>
            </header>

            <div className="p5fl-scroll">
                <div className="p5fl-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder={tab === 'browse' && stack.length === 1 ? 'ابحث في iCloud Drive' : 'بحث'} dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>

                {/* locations root */}
                {tab === 'browse' && stack.length === 1 && !q && (
                    <>
                        <div className="p5fl-storage">
                            <div><b>تخزين iCloud</b><small>{storageUsed.toFixed(1)} GB من 50 GB مستخدمة</small></div>
                            <em>{storagePct}%</em>
                            <div className="p5fl-bar"><i style={{ width: `${storagePct}%` }} /></div>
                        </div>
                        <div className="p5fl-sec">المواقع</div>
                        <div className="p5fl-locs">
                            {items.filter(i => i.parent === 'root').map(loc => (
                                <button type="button" key={loc.id} className="p5fl-loc" onClick={() => goRoot(loc.id)}>
                                    <span style={{ background: loc.color + '18', color: loc.color }}><Ico n={loc.id === 'icloud' ? 'cloud' : loc.id === 'phone' ? 'phone' : loc.id === 'downloads' ? 'download' : 'trash'} s={22} /></span>
                                    <div><b>{loc.name}</b><small>{countIn(loc.id)} عنصر · {loc.id === 'trash' ? 'محذوف حديثاً' : loc.id === 'icloud' ? `${(sumSize(loc.id) / MB).toFixed(1)} MB` : `${(sumSize(loc.id) / MB).toFixed(1)} MB`}</small></div>
                                    <Ico n="chev-l" s={16} />
                                </button>
                            ))}
                        </div>
                        <div className="p5fl-sec">المفضلة</div>
                        <div className="p5fl-fav">
                            {items.filter(i => i.starred).map(it => (
                                <button type="button" key={it.id} className="p5fl-favcard" onClick={() => it.kind === 'folder' ? goRoot(it.id) : setSel(it)}>
                                    <ItemIcon it={it} /><b>{it.name}</b><small>{it.kind === 'folder' ? 'مجلد' : fmtSize(it.size)}</small>
                                </button>
                            ))}
                            {items.filter(i => i.starred && i.kind === 'file').length === 0 && <div className="p5fl-nofav">لا ملفات مفضلة بعد</div>}
                        </div>
                    </>
                )}

                {/* listing */}
                {(tab !== 'browse' || stack.length > 1 || q) && (
                    <>
                        {tab === 'browse' && cur && stack.length > 1 && (
                            <div className="p5fl-crumb"><Ico n="info" s={13} /> {cur.name} · {countIn(cur.id)} عنصر · {(sumSize(cur.id) / MB).toFixed(1)} MB</div>
                        )}
                        {listing.length === 0 ? (
                            <div className="p5fl-empty"><span><Ico n={q ? 'search' : 'folder'} s={30} /></span><b>{q ? `لا نتائج لـ «${q}»` : 'هذا المجلد فارغ'}</b><small>{q ? 'جرّب كلمة بحث أخرى' : 'اضغط + لإنشاء مجلد جديد'}</small></div>
                        ) : view === 'list' ? (
                            <div className="p5fl-list">
                                {listing.map((it, i) => (
                                    <div key={it.id} role="button" tabIndex={0} className="p5fl-item" onClick={() => open(it)} style={{ animationDelay: `${Math.min(i, 8) * 25}ms` }}>
                                        <ItemIcon it={it} />
                                        <div className="p5fl-info">
                                            <b>{it.name}</b>
                                            <small>{fmtDate(it.date)} · {it.kind === 'folder' ? `${countIn(it.id)} عنصر` : fmtSize(it.size)}</small>
                                            {it.shared && it.shared.length > 0 && <span className="p5fl-shared">{it.shared.slice(0, 3).map((s, x) => <P1Avatar key={x} name={s} size={16} from="#38bdf8" to="#2563eb" />)}<em>مشترك</em></span>}
                                        </div>
                                        {it.starred && <Ico n="star" s={14} filled style={{ color: '#f59e0b' }} />}
                                        {it.kind === 'folder' ? <Ico n="chev-l" s={16} /> : <button type="button" className="p5fl-dots" onClick={e => { e.stopPropagation(); setSel(it); }} aria-label="معلومات"><Ico n="info" s={17} /></button>}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p5fl-grid">
                                {listing.map((it, i) => (
                                    <button type="button" key={it.id} className="p5fl-gcard" onClick={() => open(it)} style={{ animationDelay: `${Math.min(i, 8) * 25}ms` }}>
                                        <span className="p5fl-gthumb">
                                            {it.kind === 'image' && it.img ? <img src={it.img} alt="" loading="lazy" /> : <ItemIcon it={it} />}
                                            {it.starred && <em><Ico n="star" s={11} filled /></em>}
                                        </span>
                                        <b>{it.name}</b><small>{it.kind === 'folder' ? `${countIn(it.id)} عنصر` : fmtSize(it.size)}</small>
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
                <div className="p5fl-foot"><Ico n="lock" s={12} /> {trashMode ? 'العناصر في المهملات تُحذف نهائياً' : 'الملفات متزامنة عبر iCloud'}</div>
            </div>
            {Nav}

            {/* sort sheet */}
            {sortOpen && (
                <P1Sheet title="الترتيب والعرض" onClose={() => setSortOpen(false)} className="ap1 p5fl-sheet">
                    <div className="p5fl-sheetbody">
                        <label className="p5fl-lbl">الترتيب حسب</label>
                        <div className="p5fl-opts">
                            {([['name', 'الاسم', 'textformat'], ['date', 'التاريخ', 'calendar'], ['size', 'الحجم', 'chart'], ['kind', 'النوع', 'file']] as const).map(([k, l, ic]) => (
                                <button type="button" key={k} className={sort === k ? 'on' : ''} onClick={() => { setSort(k); setSortOpen(false); }}><Ico n={ic} s={17} /><span>{l}</span>{sort === k && <Ico n="check" s={15} />}</button>
                            ))}
                        </div>
                        <label className="p5fl-lbl">طريقة العرض</label>
                        <div className="p5fl-seg">
                            <button type="button" className={view === 'list' ? 'on' : ''} onClick={() => { setView('list'); setSortOpen(false); }}><Ico n="list" s={17} /> قائمة</button>
                            <button type="button" className={view === 'grid' ? 'on' : ''} onClick={() => { setView('grid'); setSortOpen(false); }}><Ico n="grid" s={17} /> شبكة</button>
                        </div>
                    </div>
                </P1Sheet>
            )}

            {/* new folder */}
            {newFolder && (
                <P1Sheet title="مجلد جديد" onClose={() => setNewFolder(false)} className="ap1 p5fl-sheet">
                    <div className="p5fl-sheetbody">
                        <div className="p5fl-newic"><Ico n="folder" s={40} filled style={{ color: '#3b82f6' }} /></div>
                        <input className="p5fl-input" autoFocus value={folderName} onChange={e => setFolderName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') createFolder(); }} placeholder="اسم المجلد" dir="rtl" />
                        <button type="button" className="p5fl-primary" disabled={!folderName.trim()} onClick={createFolder}>إنشاء</button>
                    </div>
                </P1Sheet>
            )}

            {/* rename */}
            {renaming && (
                <P1Sheet title="إعادة تسمية" onClose={() => setRenaming(null)} className="ap1 p5fl-sheet">
                    <div className="p5fl-sheetbody">
                        <input className="p5fl-input" autoFocus value={renameVal} onChange={e => setRenameVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') doRename(); }} placeholder="الاسم الجديد" dir="rtl" />
                        <button type="button" className="p5fl-primary" disabled={!renameVal.trim()} onClick={doRename}>حفظ</button>
                    </div>
                </P1Sheet>
            )}

            {/* preview sheet */}
            {sel && (
                <P1Sheet title={sel.name} onClose={() => setSel(null)} className="ap1 p5fl-sheet">
                    <div className="p5fl-sheetbody">
                        <div className={`p5fl-prev k-${sel.kind}`}>{previewItem(sel)}</div>
                        <div className="p5fl-meta">
                            <div><small>النوع</small><b>{kindLabel[sel.kind]}</b></div>
                            <div><small>الحجم</small><b>{fmtSize(sel.size)}</b></div>
                            <div><small>التاريخ</small><b>{fmtDate(sel.date)}</b></div>
                        </div>
                        {sel.shared && sel.shared.length > 0 && (
                            <div className="p5fl-sharedrow"><div className="p5fl-savs">{sel.shared.map((s, i) => <P1Avatar key={i} name={s} size={28} from="#38bdf8" to="#2563eb" />)}</div><span>مشترك مع {sel.shared.length} أشخاص</span></div>
                        )}
                        <div className="p5fl-acts">
                            <button type="button" onClick={() => { toast.show('تم إنشاء رابط مشاركة ✓'); setItems(xs => xs.map(x => x.id === sel.id ? { ...x, shared: Array.from(new Set([...(x.shared || []), 'ن'])) } : x)); setSel({ ...sel, shared: sel.shared && sel.shared.length ? sel.shared : ['ن'] }); }}><span><Ico n="share" s={19} /></span>مشاركة</button>
                            <button type="button" onClick={() => toggleStar(sel)}><span><Ico n="star" s={19} filled={!!sel.starred} /></span>{sel.starred ? 'إزالة' : 'مفضلة'}</button>
                            <button type="button" onClick={() => { setRenaming(sel); setRenameVal(sel.name); }}><span><Ico n="edit" s={19} /></span>إعادة تسمية</button>
                            <button type="button" onClick={() => dup(sel)}><span><Ico n="copy" s={19} /></span>تكرار</button>
                        </div>
                        <button type="button" className="p5fl-danger" onClick={() => del(sel)}><Ico n="trash" s={15} /> {sel.parent === 'trash' ? 'حذف نهائي' : 'نقل إلى المهملات'}</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
