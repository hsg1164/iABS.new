import React, { useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-a.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Dropbox (files · folders · transfer)
   ===================================================================== */
type DEntry = {
    id: string; name: string; kind: 'folder' | 'image' | 'doc' | 'pdf' | 'zip' | 'video';
    size: string; bytes: number; modified: string; starred?: boolean; shared?: boolean; img?: string; parent: string; color?: string;
};

let seq = 0;
const eid = () => 'd' + (++seq);
const UID_KEY = 'iabs-dropbox-v1';

const FOLDER_COLORS: Record<string, string> = { root: '#0061ff', Design: '#a855f7', Photos: '#f97316', Work: '#0ea5e9', Archive: '#64748b' };

const INITIAL: DEntry[] = [
    { id: 'f-design', name: 'التصاميم', kind: 'folder', size: '—', bytes: 0, modified: 'اليوم', parent: 'root' },
    { id: 'f-photos', name: 'الصور', kind: 'folder', size: '—', bytes: 0, modified: 'أمس', parent: 'root' },
    { id: 'f-work', name: 'العمل', kind: 'folder', size: '—', bytes: 0, modified: 'أمس', parent: 'root' },
    { id: 'f-docs', name: 'المستندات', kind: 'folder', size: '—', bytes: 0, modified: 'منذ 3 أيام', parent: 'root' },
    { id: 'd1', name: 'خطة-المشروع-2026.pdf', kind: 'pdf', size: '2.4 MB', bytes: 2400000, modified: 'اليوم', parent: 'root', color: '#ef4444', starred: true, shared: true },
    { id: 'd2', name: 'عرض-العميل.pptx', kind: 'doc', size: '8.1 MB', bytes: 8100000, modified: 'أمس', parent: 'root', color: '#f97316', shared: true },
    { id: 'd3', name: 'IMG_4821.jpg', kind: 'image', size: '3.2 MB', bytes: 3200000, modified: 'أمس', parent: 'root', img: px('dest', 0) },
    { id: 'd4', name: 'IMG_4822.jpg', kind: 'image', size: '2.9 MB', bytes: 2900000, modified: 'أمس', parent: 'root', img: px('dest', 1) },
    { id: 'd5', name: 'صور-المنتجات.jpg', kind: 'image', size: '1.8 MB', bytes: 1800000, modified: 'اليوم', parent: 'f-photos', img: px('fashion', 0) },
    { id: 'd6', name: 'غلاف-الحملة.jpg', kind: 'image', size: '2.1 MB', bytes: 2100000, modified: 'أمس', parent: 'f-photos', img: px('design', 1) },
    { id: 'd7', name: 'شعار-نهائي.png', kind: 'image', size: '640 KB', bytes: 640000, modified: 'اليوم', parent: 'f-design', img: px('design', 0), starred: true },
    { id: 'd8', name: 'هوية-بصرية.pdf', kind: 'pdf', size: '12.4 MB', bytes: 12400000, modified: 'أمس', parent: 'f-design', color: '#ef4444' },
    { id: 'd9', name: 'موك-اب-الواجهة.jpg', kind: 'image', size: '4.5 MB', bytes: 4500000, modified: 'اليوم', parent: 'f-design', img: px('laptop', 0) },
    { id: 'd10', name: 'تقرير-المبيعات-Q4.pdf', kind: 'pdf', size: '3.7 MB', bytes: 3700000, modified: 'أمس', parent: 'f-work', color: '#ef4444', shared: true },
    { id: 'd11', name: 'محضر-الاجتماع.docx', kind: 'doc', size: '96 KB', bytes: 96000, modified: 'أمس', parent: 'f-work', color: '#2563eb' },
    { id: 'd12', name: 'أرشيف-كامل.zip', kind: 'zip', size: '48.2 MB', bytes: 48200000, modified: 'منذ أسبوع', parent: 'f-docs', color: '#64748b' },
    { id: 'd13', name: 'العقد-النهائي.pdf', kind: 'pdf', size: '1.1 MB', bytes: 1100000, modified: 'منذ يومين', parent: 'f-docs', color: '#ef4444', starred: true },
    { id: 'd14', name: 'مقدمة-الفيديو.mp4', kind: 'video', size: '24.6 MB', bytes: 24600000, modified: 'منذ 3 أيام', parent: 'root', color: '#7c3aed' },
];

const loadEntries = (): DEntry[] => {
    try { const raw = localStorage.getItem(UID_KEY); if (raw) { const j = JSON.parse(raw); if (Array.isArray(j) && j.length) return j as DEntry[]; } } catch { /* ignore */ }
    return INITIAL;
};

const KIND_ICON: Record<string, string> = { pdf: 'file', doc: 'file', zip: 'archive', video: 'video', image: 'eye', folder: 'folder' };

export const DropboxApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [entries, setEntries] = useState<DEntry[]>(loadEntries);
    const [folder, setFolder] = useState('root');
    const [tab, setTab] = useState<'files' | 'starred' | 'shared' | 'account'>('files');
    const [view, setView] = useState<'list' | 'grid'>('list');
    const [q, setQ] = useState('');
    const [sel, setSel] = useState<DEntry | null>(null);
    const [newFolder, setNewFolder] = useState(false);
    const [fname, setFname] = useState('');
    const [uploading, setUploading] = useState<number | null>(null);
    const [sort, setSort] = useState<'name' | 'size' | 'date'>('name');
    const fileRef = useRef<HTMLInputElement | null>(null);

    const save = (next: DEntry[]) => { setEntries(next); try { localStorage.setItem(UID_KEY, JSON.stringify(next)); } catch { /* ignore */ } };

    const allFolders = entries.filter(e => e.kind === 'folder');
    const currentFolder = allFolders.find(f => f.id === folder);
    const path: DEntry[] = [];
    { let cur = currentFolder; let guard = 0; while (cur && guard++ < 8) { path.unshift(cur); cur = allFolders.find(f => f.id === cur!.parent); } }

    const inFolder = entries.filter(e => e.parent === folder);
    let list: DEntry[];
    if (tab === 'starred') list = entries.filter(e => e.starred);
    else if (tab === 'shared') list = entries.filter(e => e.shared);
    else list = inFolder;
    if (q.trim()) list = entries.filter(e => e.name.toLowerCase().includes(q.trim().toLowerCase()));
    if (tab === 'files' || tab === 'starred' || tab === 'shared') {
        list = [...list].sort((a, b) => {
            if ((a.kind === 'folder') !== (b.kind === 'folder')) return a.kind === 'folder' ? -1 : 1;
            if (sort === 'size') return b.bytes - a.bytes;
            if (sort === 'date') return 0;
            return a.name.localeCompare(b.name, 'ar');
        });
    }

    const usedBytes = entries.reduce((s, e) => s + (e.bytes || 0), 0) + 168 * 1024 * 1024;
    const quota = 2 * 1024 * 1024 * 1024;
    const usedGB = (usedBytes / (1024 * 1024 * 1024)).toFixed(1);
    const pct = Math.min(100, Math.round((usedBytes / quota) * 100));

    const open = (e: DEntry) => { if (e.kind === 'folder') { setFolder(e.id); setTab('files'); setQ(''); } else setSel(e); };
    const toggleStar = (id: string) => save(entries.map(e => e.id === id ? { ...e, starred: !e.starred } : e));
    const remove = (id: string) => {
        const e = entries.find(x => x.id === id); if (!e) return;
        save(entries.filter(x => x.id !== id && x.parent !== id));
        setSel(null);
        toast.show(`تم حذف «${e.name}»`);
    };
    const createFolder = () => {
        const n = fname.trim(); if (!n) return;
        if (entries.some(e => e.parent === folder && e.name === n)) { toast.show('يوجد مجلد بنفس الاسم'); return; }
        const nf: DEntry = { id: eid(), name: n, kind: 'folder', size: '—', bytes: 0, modified: 'الآن', parent: folder };
        save([nf, ...entries]); setFname(''); setNewFolder(false); setTab('files'); toast.show(`تم إنشاء مجلد «${n}» ✓`);
    };
    const pickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files && e.target.files[0]; if (!f) return;
        const ext = (f.name.split('.').pop() || '').toLowerCase();
        const kind: DEntry['kind'] = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? 'image' : ext === 'pdf' ? 'pdf' : ['zip', 'rar', '7z'].includes(ext) ? 'zip' : ['mp4', 'mov', 'webm'].includes(ext) ? 'video' : 'doc';
        const mb = f.size / (1024 * 1024);
        const size = mb > 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`;
        const entry: DEntry = { id: eid(), name: f.name, kind, size, bytes: f.size, modified: 'الآن', parent: folder, color: kind === 'pdf' ? '#ef4444' : kind === 'doc' ? '#2563eb' : '#7c3aed', img: kind === 'image' && typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(f) : undefined };
        setUploading(0);
        let p = 0;
        const iv = setInterval(() => {
            p += 12 + Math.random() * 16;
            if (p >= 100) { clearInterval(iv); setUploading(null); save([entry, ...entries]); toast.show(`تم رفع «${f.name}» ✓`); }
            else setUploading(Math.round(p));
        }, 140);
        e.target.value = '';
    };

    const TimeAgo = ({ e }: { e: DEntry }) => <small>{e.modified}</small>;

    const TabBar = (
        <nav className="p5d-nav">
            <button type="button" className={tab === 'files' ? 'on' : ''} onClick={() => { setTab('files'); setQ(''); }}><Ico n="folder" s={21} filled={tab === 'files'} /><span>الملفات</span></button>
            <button type="button" className={tab === 'starred' ? 'on' : ''} onClick={() => { setTab('starred'); setQ(''); }}><Ico n="star" s={21} filled={tab === 'starred'} /><span>المميزة</span></button>
            <button type="button" className={tab === 'shared' ? 'on' : ''} onClick={() => { setTab('shared'); setQ(''); }}><Ico n="share" s={21} /><span>المشاركة</span></button>
            <button type="button" className={tab === 'account' ? 'on' : ''} onClick={() => { setTab('account'); setQ(''); }}><Ico n="person" s={21} filled={tab === 'account'} /><span>الحساب</span></button>
        </nav>
    );

    /* ============================================================ ACCOUNT */
    if (tab === 'account') {
        return (
            <div className="aspv-page ap1 p5d">
                <header className="p5d-head"><h2>الحساب</h2><button type="button" className="p5d-hbtn" onClick={() => toast.show('الإعدادات · الإشعارات مفعّلة')}><Ico n="settings" s={19} /></button></header>
                <div className="p5d-scroll">
                    <div className="p5d-profcard">
                        <div className="p5d-ava">أ</div>
                        <div><b>أبو سعد</b><small>abu.saad@dropbox.com</small></div>
                        <span className="p5d-plan">Plus</span>
                    </div>
                    <div className="p5d-storage">
                        <div className="p5d-storhead"><b>التخزين</b><small>{usedGB} GB من 2 TB</small></div>
                        <div className="p5d-bar"><i style={{ width: `${Math.max(pct, 6)}%` }} /></div>
                        <div className="p5d-legend"><span><i className="a" /> ملفاتك</span><span><i className="b" /> مساحة متبقية</span></div>
                        <button type="button" className="p5d-upgrade" onClick={() => toast.show('خطة Plus · 2 TB مقابل 11.99$ شهرياً')}><Ico n="sparkle" s={15} /> ترقية إلى Professional</button>
                    </div>
                    <div className="p5d-sec">الإعدادات السريعة</div>
                    <div className="p5d-rows">
                        {[['المزامنة الذكية', 'refresh', 'تلقائي على Wi-Fi فقط'], ['كاميرا أبلس', 'camera', 'رفع تلقائي للصور'], ['الأمان', 'shield', 'التحقق بخطوتين مفعّل'], ['الإشعارات', 'bell', 'كل التحديثات'], ['إدارة الأجهزة', 'laptop', '3 أجهزة متصلة']].map(([t, ic, s]) => (
                            <button type="button" key={t} onClick={() => toast.show(`${t} · ${s}`)}><span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                    <button type="button" className="p5d-logout" onClick={() => toast.show('تم تسجيل الخروج تجريبياً')}>تسجيل الخروج</button>
                </div>
                {TabBar}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 p5d">
            <header className="p5d-head">
                {tab === 'files' && currentFolder ? (
                    <button type="button" className="p5d-back" onClick={() => setFolder(currentFolder.parent)}><Ico n="chev-r" s={21} /></button>
                ) : (
                    <span className="p5d-logo" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="#0061ff"><path d="M6 2 0 6l6 4 6-4zM18 2l-6 4 6 4 6-4zM0 14l6 4 6-4-6-4zM18 10l-6 4 6 4 6-4zM6 19.5l6 4 6-4-6-4z" /></svg></span>
                )}
                <div className="p5d-title">
                    <b>{tab === 'files' ? (currentFolder ? currentFolder.name : 'كل الملفات') : tab === 'starred' ? 'المميزة بنجمة' : 'مشاركة مع الآخرين'}</b>
                    <small>{tab === 'files' ? (currentFolder ? `${inFolder.length} عنصر` : `مساحة Dropbox · ${entries.length} عنصر`) : `${list.length} عنصر`}</small>
                </div>
                <button type="button" className="p5d-hbtn" onClick={() => toast.show(sort === 'name' ? 'الترتيب حسب الاسم' : sort === 'size' ? 'الترتيب حسب الحجم' : 'الترتيب حسب التاريخ')}><Ico n="sliders" s={19} /></button>
                <button type="button" className="p5d-hbtn" onClick={() => setView(v => v === 'list' ? 'grid' : 'list')}><Ico n={view === 'list' ? 'grid' : 'list'} s={19} /></button>
            </header>

            <div className="p5d-scroll">
                <div className="p5d-top">
                    <div className="p5d-search">
                        <Ico n="search" s={17} />
                        <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في الملفات والمجلدات" dir="rtl" />
                        {q && <button type="button" aria-label="مسح" onClick={() => setQ('')}><Ico n="x" s={15} /></button>}
                    </div>
                    {tab === 'files' && !q && path.length > 0 && (
                        <div className="p5d-crumbs">
                            <button type="button" onClick={() => setFolder('root')}>Files</button>
                            {path.map(p => <React.Fragment key={p.id}><Ico n="chev-r" s={13} /><button type="button" onClick={() => setFolder(p.id)}>{p.name}</button></React.Fragment>)}
                        </div>
                    )}
                </div>

                {tab === 'files' && !q && (
                    <>
                        <div className="p5d-quick">
                            <button type="button" onClick={() => fileRef.current?.click()}><span className="blue"><Ico n="plus" s={20} /></span><b>رفع ملف</b><small>من الجهاز</small></button>
                            <button type="button" onClick={() => { setNewFolder(true); }}><span className="purple"><Ico n="folder" s={20} /></span><b>مجلد جديد</b><small>تنظيم الملفات</small></button>
                            <button type="button" onClick={() => toast.show('تم إنشاء رابط مشاركة صالح 7 أيام ✓')}><span className="green"><Ico n="link" s={20} /></span><b>إرسال ملف</b><small>رابط أو بريد</small></button>
                            <button type="button" onClick={() => { setTab('starred'); }}><span className="amber"><Ico n="star" s={20} /></span><b>المميزة</b><small>{entries.filter(e => e.starred).length} عناصر</small></button>
                        </div>
                        <input ref={fileRef} type="file" className="p5d-filein" onChange={pickFile} />
                    </>
                )}

                {uploading !== null && (
                    <div className="p5d-upload">
                        <span><Ico n="cloud" s={18} /></span>
                        <div><b>جارٍ رفع الملف… {uploading}%</b><div className="p5d-bar"><i style={{ width: `${uploading}%` }} /></div></div>
                    </div>
                )}

                {tab === 'files' && !q && currentFolder && (
                    <div className="p5d-hint"><Ico n="info" s={14} /> داخل مجلد «{currentFolder.name}» · {inFolder.length} عنصر</div>
                )}

                {list.length === 0 ? (
                    <div className="p5d-empty">
                        <span><Ico n={tab === 'starred' ? 'star' : tab === 'shared' ? 'share' : q ? 'search' : 'folder'} s={30} /></span>
                        <b>{q ? `لا نتائج لـ «${q}»` : tab === 'starred' ? 'لا ملفات مميزة بعد' : tab === 'shared' ? 'لا ملفات مشتركة' : 'هذا المجلد فارغ'}</b>
                        <small>{q ? 'جرّب كلمة بحث أخرى' : 'ارفع ملفاً أو أنشئ مجلداً للبدء'}</small>
                    </div>
                ) : view === 'list' ? (
                    <div className="p5d-list">
                        {list.map((e, i) => (
                            <div key={e.id} role="button" tabIndex={0} className={`p5d-item${sel?.id === e.id ? ' on' : ''}`} onClick={() => open(e)} style={{ animationDelay: `${Math.min(i, 8) * 28}ms` }}>
                                <span className={`p5d-thumb k-${e.kind}`}>
                                    {e.kind === 'folder' ? <Ico n="folder" s={22} filled style={{ color: FOLDER_COLORS[e.name] || '#0061ff' }} />
                                        : e.kind === 'image' && e.img ? <img src={e.img} alt="" loading="lazy" />
                                            : <Ico n={KIND_ICON[e.kind] || 'file'} s={21} style={{ color: e.color || '#0061ff' }} />}
                                </span>
                                <div className="p5d-info">
                                    <b>{e.name}</b>
                                    <div className="p5d-sub">
                                        <span>{e.kind === 'folder' ? 'مجلد' : e.size}</span><i />
                                        <TimeAgo e={e} />
                                        {e.shared && <em><Ico n="person" s={10} /> مشترك</em>}
                                    </div>
                                </div>
                                <button type="button" className={`p5d-star${e.starred ? ' on' : ''}`} onClick={ev => { ev.stopPropagation(); toggleStar(e.id); }} aria-label="تمييز"><Ico n="star" s={17} filled={e.starred} /></button>
                                <button type="button" className="p5d-more" onClick={ev => { ev.stopPropagation(); setSel(e); }} aria-label="خيارات"><Ico n="grid" s={16} /></button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p5d-grid">
                        {list.map((e, i) => (
                            <button type="button" key={e.id} className="p5d-card" onClick={() => open(e)} style={{ animationDelay: `${Math.min(i, 8) * 28}ms` }}>
                                <span className={`p5d-cardthumb k-${e.kind}`}>
                                    {e.kind === 'folder' ? <Ico n="folder" s={34} filled style={{ color: FOLDER_COLORS[e.name] || '#0061ff' }} />
                                        : e.kind === 'image' && e.img ? <img src={e.img} alt="" loading="lazy" />
                                            : <Ico n={KIND_ICON[e.kind] || 'file'} s={32} style={{ color: e.color || '#0061ff' }} />}
                                    {e.starred && <em><Ico n="star" s={11} filled /></em>}
                                </span>
                                <b>{e.name}</b>
                                <small>{e.kind === 'folder' ? `${entries.filter(x => x.parent === e.id).length} عناصر` : e.size}</small>
                            </button>
                        ))}
                    </div>
                )}
                <div className="p5d-drag"><Ico n="cloud" s={15} /> اسحب الملفات هنا للرفع التلقائي</div>
            </div>

            {TabBar}

            {/* new folder sheet */}
            {newFolder && (
                <P1Sheet title="مجلد جديد" onClose={() => setNewFolder(false)} className="ap1 p5d-sheet">
                    <div className="p5d-sheetbody">
                        <div className="p5d-foldprev"><Ico n="folder" s={40} filled style={{ color: '#0061ff' }} /></div>
                        <label className="p5d-lbl">اسم المجلد</label>
                        <input className="p5d-input" autoFocus value={fname} onChange={e => setFname(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') createFolder(); }} placeholder="مثال: مشاريع 2026" dir="rtl" />
                        <small className="p5d-loc">سيُنشأ داخل: {currentFolder ? currentFolder.name : 'كل الملفات'}</small>
                        <button type="button" className="p5d-primary" onClick={createFolder} disabled={!fname.trim()}>إنشاء المجلد</button>
                    </div>
                </P1Sheet>
            )}

            {/* file detail sheet */}
            {sel && (
                <P1Sheet title={sel.name} onClose={() => setSel(null)} className="ap1 p5d-sheet">
                    <div className="p5d-sheetbody">
                        <div className={`p5d-prev k-${sel.kind}`}>
                            {sel.kind === 'image' && sel.img ? <img src={sel.img} alt="" /> : <Ico n={KIND_ICON[sel.kind] || 'file'} s={52} style={{ color: sel.color || '#0061ff' }} />}
                        </div>
                        <div className="p5d-meta">
                            <div><small>الحجم</small><b>{sel.size}</b></div>
                            <div><small>النوع</small><b>{sel.kind === 'pdf' ? 'PDF' : sel.kind === 'doc' ? 'مستند' : sel.kind === 'zip' ? 'أرشيف مضغوط' : sel.kind === 'video' ? 'فيديو' : 'صورة'}</b></div>
                            <div><small>آخر تعديل</small><b>{sel.modified}</b></div>
                        </div>
                        <div className="p5d-acts">
                            <button type="button" onClick={() => toast.show(`جارٍ تنزيل «${sel.name}»… ✓`)}><span><Ico n="download" s={19} /></span>تنزيل</button>
                            <button type="button" onClick={() => { toast.show('تم إنشاء رابط مشاركة ✓'); setSel({ ...sel, shared: true }); save(entries.map(e => e.id === sel.id ? { ...e, shared: true } : e)); }}><span><Ico n="link" s={19} /></span>رابط مشاركة</button>
                            <button type="button" onClick={() => { toggleStar(sel.id); setSel({ ...sel, starred: !sel.starred }); }}><span><Ico n="star" s={19} filled={!!sel.starred} /></span>{sel.starred ? 'إزالة النجمة' : 'تمييز بنجمة'}</button>
                            <button type="button" onClick={() => { navigator.clipboard?.writeText(sel.name).catch(() => { }); toast.show('تم نسخ اسم الملف ✓'); }}><span><Ico n="copy" s={19} /></span>نسخ الاسم</button>
                        </div>
                        <button type="button" className="p5d-danger" onClick={() => remove(sel.id)}><Ico n="trash" s={15} /> حذف الملف</button>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};


