import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast, useNow, rTime, ph } from '../page1/P1Kit';
import './page3-google.css';

type P = ScreenProps;
const Ico = P1Icon;

/* =====================================================================
   7) Google Drive
   ===================================================================== */
const GD_FILES = [
    { id: 'd1', n: 'مجلد بث iABS', k: 'folder', c: '#fbbc04', m: '24 عنصراً · آخر تعديل اليوم' },
    { id: 'd2', n: 'فيديوهات يوتيوب', k: 'folder', c: '#fbbc04', m: '12 عنصراً · آخر تعديل أمس' },
    { id: 'd3', n: 'صور الرياض', k: 'folder', c: '#fbbc04', m: '86 عنصراً · آخر تعديل الأسبوع الماضي' },
    { id: 'd4', n: 'سكربت بث الليلة', k: 'doc', c: '#4285f4', m: 'أنت عدّلت · اليوم ٣:١٠ م' },
    { id: 'd5', n: 'ميزانية iABS 2026', k: 'sheet', c: '#34a853', m: 'أنت عدّلت · أمس' },
    { id: 'd6', n: 'شعار iABS.png', k: 'img', c: '#ea4335', m: '1.2 MB · الأربعاء' },
    { id: 'd7', n: 'تعاقد الراعي', k: 'pdf', c: '#ea4335', m: 'PDF · 2.4 MB · الأحد' },
    { id: 'd8', n: 'أصول البث.zip', k: 'zip', c: '#8e8e93', m: '48 MB · الأسبوع الماضي' },
    { id: 'd9', n: 'خطة المحتوى Q1', k: 'doc', c: '#4285f4', m: 'inormal عدّل · الأسبوع الماضي' },
];
const GD_ICON: Record<string, string> = { folder: 'folder', doc: 'file', sheet: 'grid', img: 'photos', pdf: 'file', zip: 'archive' };
export const GoogleDriveApp: React.FC<P> = () => {
    const [q, setQ] = useState('');
    const [tab, setTab] = useState('files');
    const [sel, setSel] = useState<typeof GD_FILES[number] | null>(null);
    const toast = useToast();
    const list = GD_FILES.filter(f => !q.trim() || f.n.includes(q.trim()));
    return (
        <div className="aspv-page ap1 light ap2 ap2-gd">
            <header className="gd-hd"><span className="gd-logo"><svg width="26" height="24" viewBox="0 0 30 26" aria-hidden="true"><path d="M10 0h10l10 17.5H20z" fill="#fbbc04" /><path d="M10 0 0 17.5 5 26l10-17.5z" fill="#0f9d58" /><path d="M5 26h20l5-8.5H10z" fill="#4285f4" /></svg> Drive</span><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
            <div className="ap1-search gd-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في Drive" aria-label="بحث في Drive" /></div>
            {tab === 'files' && (<>
                <div className="ap1-chips">{['الكل', 'مجلدات', 'ملفات', 'مستندات', 'صور'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                <div className="ap2-body">
                    <div className="gd-store"><div className="ap2-rowbetween"><b>التخزين</b><button onClick={() => toast.show('ترقية المساحة')}>ترقية</button></div><div className="gd-bar"><i style={{ width: '61%' }} /></div><small>9.2 GB من 15 GB مستخدم</small></div>
                    <div className="gd-shead"><b>المقترحة لك</b><span>كل الملفات</span></div>
                    <div className="ap2-hrow gd-sugg">{GD_FILES.slice(3, 7).map(f => <button key={f.id} className="gd-suggcard" onClick={() => setSel(f)}><span style={{ background: `${f.c}1a`, color: f.c }}><Ico n={GD_ICON[f.k]} s={22} /></span><em>{f.n}</em></button>)}</div>
                    <div className="gd-shead"><b>الملفات</b><span>{list.length} عنصر</span></div>
                    {list.map(f => (
                        <button key={f.id} className="gd-row" onClick={() => setSel(f)}><span className="gd-fic" style={{ background: `${f.c}1a`, color: f.c }}><Ico n={GD_ICON[f.k]} s={20} /></span><div><b>{f.n}</b><small>{f.m}</small></div><button aria-label="المزيد" onClick={(e) => { e.stopPropagation(); toast.show('خيارات الملف'); }}><Ico n="more" s={18} /></button></button>
                    ))}
                </div>
            </>)}
            {tab === 'star' && (
                <div className="ap2-body">
                    <div className="gd-shead"><b>المثبّتة</b><span>نجوم</span></div>
                    {GD_FILES.filter(f => ['d4', 'd5', 'd7'].includes(f.id)).map(f => (
                        <button key={f.id} className="gd-row" onClick={() => setSel(f)}><span className="gd-fic" style={{ background: `${f.c}1a`, color: f.c }}><Ico n={GD_ICON[f.k]} s={20} /></span><div><b>{f.n}</b><small>{f.m}</small></div><Ico n="star" s={17} style={{ color: '#fbbc04' }} /></button>
                    ))}
                    <div className="gd-shared"><b>الأشخاص</b><div>{['أ', 'i', 'y', 's'].map((n, i) => <P1Avatar key={n} name={n} from={['#f59e0b', '#0ea5e9', '#6366f1', '#22c55e'][i]} to="#111827" size={40} />)}</div></div>
                </div>
            )}
            {tab === 'me' && (
                <div className="ap2-body">
                    <div className="gd-prof"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={64} /><b>أبو سعد 👑</b><small>iabs@gmail.com</small><span className="gd-plan">Google One · 15 GB</span></div>
                    {[['shield', 'الأمان والخصوصية'], ['clock', 'الإصدارات السابقة'], ['trash', 'سلة المحذوفات'], ['settings', 'الإعدادات'], ['info', 'المساعدة والإشعارات']].map(([i, t]) => <button key={t} className="gd-merow" onClick={() => toast.show(t)}><span><Ico n={i} s={18} /></span><b>{t}</b><Ico n="chev-l" s={16} className="ap1-chevr" /></button>)}
                </div>
            )}
            {tab === 'files' && <P1TabBar items={[{ k: 'files', l: 'الملفات', icon: 'folder' }, { k: 'star', l: 'مثبّتة', icon: 'star' }, { k: 'me', l: 'أنا', icon: 'person' }]} value={tab} onChange={setTab} />}
            {sel && (
                <P1Sheet title={sel.n} onClose={() => setSel(null)} className="ap1 light">
                    <div className="ap2-sheet-list">
                        <div className="gd-prev" style={{ background: `${sel.c}1a`, color: sel.c }}>{sel.k === 'img' ? <img src={ph('kafd')} alt="" /> : <Ico n={GD_ICON[sel.k]} s={52} />}</div>
                        <small className="ap2-sub" style={{ display: 'block', textAlign: 'center', marginBottom: 10 }}>{sel.m}</small>
                        <div className="gd-pact"><button className="ap2-pill" onClick={() => { toast.show('جاري فتح ' + sel.n); setSel(null); }}><Ico n="external" s={16} /> فتح</button><button className="ap2-btn" onClick={() => toast.show('تم نسخ رابط المشاركة')}><Ico n="share" s={16} /> مشاركة</button><button className="ap2-btn" onClick={() => toast.show('جاري التنزيل')}><Ico n="download" s={16} /> تنزيل</button></div>
                        <div className="gd-pinfo"><span><Ico n="person" s={14} /> المالك: أنت</span><span><Ico n="clock" s={14} /> آخر تعديل: اليوم</span></div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   8) Google Photos
   ===================================================================== */
const GP_PHOTOS = ['riyadh-night', 'kafd', 'boulevard', 'hegra2', 'jeddah', 'kabsa2', 'coffee', 'alula', 'camel', 'diriyah', 'olaya', 'taif', 'food-pizza', 'food-burger', 'grocery', 'gaming-setup', 'sport-stadium', 'poster-city', 'riyadh2', 'nabawi', 'sarawat'];
export const GooglePhotosApp: React.FC<P> = () => {
    const [tab, setTab] = useState('photos');
    const [view, setView] = useState<string | null>(null);
    const [q, setQ] = useState('');
    const toast = useToast();
    if (view) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-gp gp-view">
                <div className="gp-vtop"><button aria-label="رجوع" onClick={() => setView(null)}><Ico n="chev-r" s={22} /></button><span /><button aria-label="مشاركة" onClick={() => toast.show('تم نسخ الرابط')}><Ico n="share" s={20} /></button><button aria-label="مزيد" onClick={() => toast.show('خيارات الصورة')}><Ico n="more" s={20} /></button></div>
                <div className="gp-vimg"><img src={ph(view)} alt="" /></div>
                <div className="gp-vinfo"><b>اليوم · {rTime(new Date())}</b><small>الرياض، السعودية</small><div><span><Ico n="heart" s={19} /></span><span><Ico n="edit" s={18} /></span><span><Ico n="trash" s={18} /></span><span><Ico n="info" s={18} /></span></div></div>
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-gp">
            <header className="gp-hd"><span className="gp-logo"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 1 5 5v5h-5a5 5 0 1 1 0-10z" fill="#4285f4" /><path d="M22 12a5 5 0 0 1-5 5h-5v-5a5 5 0 1 1 10 0z" fill="#ea4335" /><path d="M12 22a5 5 0 0 1-5-5v-5h5a5 5 0 1 1 0 10z" fill="#fbbc04" /><path d="M2 12a5 5 0 0 1 5-5h5v5a5 5 0 1 1-10 0z" fill="#34a853" /></svg> Google Photos</span><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
            {tab === 'photos' && (
                <div className="ap2-body">
                    <div className="gp-memory" onClick={() => setView('riyadh-night')}><img src={ph('riyadh-night')} alt="" /><div><em>ذكريات</em><b>قبل سنة اليوم · ليلة في الرياض 🌃</b></div></div>
                    <div className="gp-shead"><b>اليوم</b><span>الرياض</span></div>
                    <div className="ap2-grid3 gp-grid">{GP_PHOTOS.slice(0, 9).map(p => <button key={p} onClick={() => setView(p)}><img src={ph(p)} alt="" /></button>)}</div>
                    <div className="gp-shead"><b>أمس</b><span>العلا</span></div>
                    <div className="ap2-grid3 gp-grid">{GP_PHOTOS.slice(9, 18).map(p => <button key={p} onClick={() => setView(p)}><img src={ph(p)} alt="" /></button>)}</div>
                    <div className="gp-shead"><b>هذا الأسبوع</b></div>
                    <div className="ap2-grid3 gp-grid">{GP_PHOTOS.slice(15, 21).map(p => <button key={p} onClick={() => setView(p)}><img src={ph(p)} alt="" /></button>)}</div>
                </div>
            )}
            {tab === 'search' && (
                <div className="ap2-body">
                    <div className="gp-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن أشخاص أو أماكن أو أشياء" aria-label="بحث في الصور" /></div>
                    <div className="gp-shead"><b>الأشخاص</b></div>
                    <div className="ap2-hrow">{['{أنت}', 'iMSA3Dq', 'inormal', 'يوسف', 'الشلة', 'أمي'].map((n, i) => <button key={n} className="gp-person" onClick={() => toast.show('صور ' + n)}><P1Avatar name={n.replace(/[{}]/g, '').slice(0, 1)} from={['#f59e0b', '#0ea5e9', '#f59e0b', '#6366f1', '#22c55e', '#ec4899'][i]} to="#111827" size={62} /><em>{n}</em></button>)}</div>
                    <div className="gp-shead"><b>أماكن</b></div>
                    <div className="gp-places">{['الرياض|riyadh-night', 'العلا|hegra2', 'جدة|jeddah', 'أبها|taif'].map(x => { const [n, p] = x.split('|'); return <button key={n} className="ap2-cover" onClick={() => setView(p)}><img src={ph(p)} alt="" /><b>{n}</b></button>; })}</div>
                    <div className="gp-shead"><b>أشياء</b></div>
                    <div className="ap1-chips">{['طعام', 'قهوة', 'سيارات', 'بث', 'قهوة', 'طبيعة', 'مبانٍ', 'حيوانات'].map(c => <span key={c} className="ap1-chip">{c}</span>)}</div>
                </div>
            )}
            {tab === 'share' && (
                <div className="ap2-body">
                    <div className="gp-shead"><b>روابط مشتركة</b></div>
                    <div className="gp-link"><span><img src={ph('boulevard')} alt="" /></span><div><b>موسم الرياض 2026</b><small>٣٢ عنصراً · شاركك iMSA3Dq</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></div>
                    <div className="gp-link"><span><img src={ph('hegra2')} alt="" /></span><div><b>رحلة العلا</b><small>١٨ عنصراً · رابط مشترك</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></div>
                    <div className="gp-shead"><b>محادثات</b></div>
                    {[{ n: 'شلة الكيك 🎮', m: 'inormal: أرسلت ٤ صور', c: '#22c55e' }, { n: 'iMSA3Dq 🤍', m: 'أعجبه ٦ عناصر', c: '#0ea5e9' }, { n: 'فريق التصوير', m: 'yousef1098 أرسل ١٢ صورة', c: '#0891b2' }].map(c => <div key={c.n} className="gp-link"><P1Avatar name={c.n.slice(0, 1)} from={c.c} to="#111827" size={44} /><div><b>{c.n}</b><small>{c.m}</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></div>)}
                </div>
            )}
            {tab === 'lib' && (
                <div className="ap2-body">
                    <div className="gp-shead"><b>المكتبة</b><span>٢٤٨ عنصراً</span></div>
                    <div className="gp-albums">{['الكاميرا|kafd|86', 'واتساب|coffee|32', 'لقطات الشاشة|gaming-setup|24', 'التنزيلات|food-burger|12'].map(x => { const [n, p, c] = x.split('|'); return <button key={n} className="gp-album" onClick={() => setView(p)}><span><img src={ph(p)} alt="" /></span><b>{n}</b><small>{c} عنصراً</small></button>; })}</div>
                    <div className="gp-shead"><b>المساحة</b></div>
                    <div className="gp-store"><div className="gp-sbar"><i style={{ width: '61%' }} /></div><small>9.2 GB من 15 GB · Google One</small><div className="ap2-rowbetween"><b>استعادة مساحة</b><button className="ap2-pill" onClick={() => toast.show('مساحة Google One')}>إدارة</button></div></div>
                </div>
            )}
            <P1TabBar dark items={[{ k: 'photos', l: 'الصور', icon: 'photos' }, { k: 'search', l: 'بحث', icon: 'search' }, { k: 'share', l: 'مشاركة', icon: 'share' }, { k: 'lib', l: 'المكتبة', icon: 'library' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   9) Google Calendar
   ===================================================================== */
const GC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const GC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const GoogleCalendarApp: React.FC<P> = () => {
    const now = useNow();
    const today = useMemo(() => new Date(), []);
    const [viewY, setViewY] = useState(today.getFullYear());
    const [viewM, setViewM] = useState(today.getMonth());
    const [selKey, setSelKey] = useState(`y-${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`);
    const [extra, setExtra] = useState<{ key: string; t: string; time: string; c: string }[]>([]);
    const [compose, setCompose] = useState(false);
    const [title, setTitle] = useState(''); const [time, setTime] = useState('٩:٠٠ م'); const [color, setColor] = useState('#4285f4');
    const toast = useToast();
    const keyOf = (y: number, m: number, d: number) => `y-${y}-${m + 1}-${d}`;
    const mkKey = (off: number) => { const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + off); return { key: keyOf(d.getFullYear(), d.getMonth(), d.getDate()), d }; };
    const EV_BASE = [
        { key: mkKey(0).key, t: '🔴 بث مباشر: GTA V RP — MT RP', time: '٩:٠٠ م', c: '#ea4335' },
        { key: mkKey(0).key, t: 'تمرين في النادي', time: '٧:٠٠ ص', c: '#34a853' },
        { key: mkKey(1).key, t: 'اجتماع فريق iABS 👑', time: '١١:٠٠ ص', c: '#4285f4' },
        { key: mkKey(2).key, t: 'تصوير فلوق الرياض', time: '٤:٣٠ م', c: '#a64dff' },
        { key: mkKey(4).key, t: 'عشاء مع الشلة', time: '١٠:٠٠ م', c: '#fbbc04' },
        { key: mkKey(-1).key, t: 'تسجيل بودكاست بث الليلة', time: '٨:٠٠ م', c: '#00a8e1' },
        { key: mkKey(7).key, t: 'رحلة أبها ✈️', time: '٦:٠٠ ص', c: '#34a853' },
    ];
    const EVENTS = [...EV_BASE, ...extra];
    const first = new Date(viewY, viewM, 1).getDay();
    const daysInMonth = new Date(viewY, viewM + 1, 0).getDate();
    const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
    while (cells.length % 7 !== 0) cells.push(null);
    const shift = (dir: number) => { let m = viewM + dir, y = viewY; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } setViewM(m); setViewY(y); };
    const todayKey = keyOf(today.getFullYear(), today.getMonth(), today.getDate());
    const selEvents = EVENTS.filter(e => e.key === selKey);
    const add = () => { if (!title.trim()) return; setExtra(e => [...e, { key: selKey, t: title.trim(), time, c: color }]); setTitle(''); setCompose(false); toast.show('تمت إضافة المناسبة'); };
    return (
        <div className="aspv-page ap1 light ap2 ap2-gc">
            <header className="gc-hd"><button aria-label="قائمة" onClick={() => toast.show('القائمة')}><Ico n="menu" s={21} /></button><div className="gc-title"><b>{GC_MONTHS[viewM]} {viewY}</b><small>اليوم {GC_DAYS[today.getDay()]} {today.getDate()} {GC_MONTHS[today.getMonth()]}</small></div><button aria-label="بحث" onClick={() => toast.show('بحث في التقويم')}><Ico n="search" s={21} /></button><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
            <div className="gc-nav"><button onClick={() => shift(-1)} aria-label="الشهر السابق"><Ico n="chev-r" s={20} /></button><button className="gc-today" onClick={() => { setViewY(today.getFullYear()); setViewM(today.getMonth()); setSelKey(todayKey); }}>اليوم</button><button onClick={() => shift(1)} aria-label="الشهر التالي"><Ico n="chev-l" s={20} /></button></div>
            <div className="gc-gridwrap">
                <div className="gc-week">{GC_DAYS.map(d => <span key={d}>{d.slice(0, 3)}</span>)}</div>
                <div className="gc-grid">{cells.map((d, i) => {
                    if (d === null) return <span key={i} className="gc-empty" />;
                    const k = keyOf(viewY, viewM, d);
                    const evs = EVENTS.filter(e => e.key === k);
                    return (
                        <button key={i} className={`gc-cell${k === todayKey ? ' today' : ''}${k === selKey ? ' sel' : ''}`} onClick={() => setSelKey(k)}>
                            <b>{d}</b>
                            <span className="gc-dots">{evs.slice(0, 3).map((e, j) => <i key={j} style={{ background: e.c }} />)}</span>
                        </button>
                    );
                })}</div>
            </div>
            <div className="ap2-body">
                <div className="gc-agendahead"><b>{selKey === todayKey ? 'اليوم' : (() => { const p = selKey.split('-'); return `${p[3]} ${GC_MONTHS[Number(p[2]) - 1]}`; })()}</b><span>{selEvents.length} مناسبة</span></div>
                {selEvents.map((e, i) => <div key={i} className="gc-ev"><i style={{ background: e.c }} /><div><b>{e.t}</b><small>{e.time}</small></div></div>)}
                {!selEvents.length && <div className="gc-noev"><Ico n="calendar" s={22} /><span>لا توجد مناسبات في هذا اليوم</span></div>}
            </div>
            <button className="gc-fab" aria-label="مناسبة جديدة" onClick={() => setCompose(true)}><Ico n="plus" s={25} /></button>
            {compose && (
                <P1Sheet title="مناسبة جديدة" onClose={() => setCompose(false)} className="ap1 light">
                    <div className="ap2-sheet-list gc-form">
                        <input placeholder="إضافة عنوان" aria-label="عنوان المناسبة" value={title} onChange={e => setTitle(e.target.value)} />
                        <div className="gc-frow"><Ico n="clock" s={18} /><input value={time} onChange={e => setTime(e.target.value)} aria-label="الوقت" /></div>
                        <div className="gc-colors">{['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#a64dff', '#00a8e1'].map(c => <button key={c} aria-label="لون" className={color === c ? 'on' : ''} style={{ background: c }} onClick={() => setColor(c)} />)}</div>
                        <button className="ap2-pill" disabled={!title.trim()} onClick={add}>حفظ</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   10) Google Keep
   ===================================================================== */
type KeepNote = { id: string; t: string; body?: string; list?: { t: string; done: boolean }[]; bg: string; label?: string; pin?: boolean };
const KEEP_NOTES: KeepNote[] = [
    { id: 'k1', t: 'أفكار بث 🔥', body: '• سابثون ٢٤ ساعة\n• تحدي RP مع الشلة\n• جولة فلة لفل ون 🏰\n• لقاء مع iMSA3Dq', bg: '#fff8c4', label: 'أفكار', pin: true },
    { id: 'k2', t: 'مشتريات البث 🛒', list: [{ t: 'مايك جديد', done: true }, { t: 'إضاءة خلفية', done: true }, { t: 'كرسي مريح', done: false }, { t: 'قهوة للبث ☕', done: false }], bg: '#ffffff', label: 'قوائم' },
    { id: 'k3', t: 'أعضاء فريق iABS', body: 'المالك: iABS 👑\nالمودات: inormal، yousef1098، ireim، shaddoh، sipdai، مريم، imiro97', bg: '#e8f0fe', label: 'فريق', pin: true },
    { id: 'k4', t: '#StayOne', body: 'ملك القبول والاستمرارية 👑', bg: '#fce8e6', label: 'أفكار' },
    { id: 'k5', t: 'عناوين حلقات يوتيوب', list: [{ t: 'يوم في حياة ستريمر', done: false }, { t: 'أفضل لحظات RP', done: false }, { t: 'ردة فعل أمي على البث 😂', done: false }], bg: '#e6f4ea', label: 'قوائم' },
    { id: 'k6', t: 'أبيات أعجبتني', body: 'يا مرحبا باللي لفانا محبين\nمن قلب صادق مثل صافي المطر', bg: '#fff8c4', label: 'أدب' },
];
export const GoogleKeepApp: React.FC<P> = () => {
    const [notes, setNotes] = useState(KEEP_NOTES);
    const [q, setQ] = useState('');
    const [chip, setChip] = useState('الكل');
    const [compose, setCompose] = useState(false);
    const [nt, setNt] = useState(''); const [nb, setNb] = useState(''); const [nbg, setNbg] = useState('#fff8c4');
    const toast = useToast();
    const list = notes.filter(n => (chip === 'الكل' || n.label === chip) && (!q.trim() || `${n.t} ${n.body || ''}`.includes(q.trim())));
    const toggle = (id: string, i: number) => setNotes(ns => ns.map(n => n.id === id && n.list ? { ...n, list: n.list.map((x, k) => k === i ? { ...x, done: !x.done } : x) } : n));
    return (
        <div className="aspv-page ap1 light ap2 ap2-gk">
            <header className="gk-hd"><span className="gk-logo"><i><Ico n="sparkle" s={18} /></i> Keep</span><div className="gk-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" aria-label="بحث في الملاحظات" /></div><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
            <div className="ap1-chips gk-chips">{['الكل', 'أفكار', 'قوائم', 'فريق', 'أدب'].map(c => <button key={c} className={`ap1-chip${chip === c ? ' is-on' : ''}`} onClick={() => setChip(c)}>{c}</button>)}</div>
            <div className="ap2-body">
                <div className="gk-mason">
                    {list.map(n => (
                        <div key={n.id} className="gk-note" style={{ background: n.bg }}>
                            <div className="gk-ntop"><b>{n.t}</b>{n.pin && <Ico n="pin" s={14} />}</div>
                            {n.body && <p>{n.body}</p>}
                            {n.list && <div className="gk-list">{n.list.map((x, i) => <div key={i} className={x.done ? 'done' : ''}><button aria-label="تحديد" onClick={() => toggle(n.id, i)}><Ico n={x.done ? 'check' : 'circle'} s={16} /></button><span>{x.t}</span></div>)}</div>}
                            {n.label && <span className="gk-label">{n.label}</span>}
                        </div>
                    ))}
                </div>
                {!list.length && <div className="ap2-empty">لا توجد ملاحظات مطابقة</div>}
            </div>
            <div className="gk-bar"><button className="gk-newbtn" onClick={() => setCompose(true)}><Ico n="plus" s={20} /><span>ملاحظة جديدة</span></button><button aria-label="قائمة جديدة" onClick={() => setCompose(true)}><Ico n="checklist" s={19} /><em>قائمة</em></button><button aria-label="تذكير" onClick={() => toast.show('لا تذكيرات قادمة')}><Ico n="bell" s={19} /><em>تذكير</em></button><button aria-label="ملصق" onClick={() => toast.show('الملصقات')}><Ico n="tag" s={19} /><em>ملصق</em></button></div>
            {compose && (
                <P1Sheet title="ملاحظة جديدة" onClose={() => setCompose(false)} className="ap1 light">
                    <div className="ap2-sheet-list gk-compose">
                        <input placeholder="العنوان" aria-label="عنوان الملاحظة" value={nt} onChange={e => setNt(e.target.value)} />
                        <textarea rows={3} placeholder="اكتب ملاحظة…" aria-label="نص الملاحظة" value={nb} onChange={e => setNb(e.target.value)} />
                        <div className="gc-colors">{['#ffffff', '#fff8c4', '#fce8e6', '#e8f0fe', '#e6f4ea'].map(c => <button key={c} aria-label="لون" className={nbg === c ? 'on' : ''} style={{ background: c }} onClick={() => setNbg(c)} />)}</div>
                        <button className="ap2-pill" disabled={!nt.trim() && !nb.trim()} onClick={() => { setNotes(ns => [{ id: 'n' + Date.now(), t: nt.trim() || 'ملاحظة', body: nb.trim(), bg: nbg, label: 'الكل' }, ...ns]); setNt(''); setNb(''); setCompose(false); toast.show('تمت إضافة الملاحظة'); }}>حفظ</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   11) Google Docs
   ===================================================================== */
const GDOCS = [
    { t: 'سكربت بث الليلة', k: 'مستند', c: '#4285f4', m: 'أنت عدّلت · اليوم ٣:١٠ م', open: '🔴 مقدمة البث (٥ دقائق)\nمرحبا بالشباب، اليوم معنا RP جديد…\n\n🚔 المشهد الأول: محيا القحطاني العسكري\n• وصله بلاغ عن سرقة سيارة\n• التحقيق مع فارتولو\n\n🤖 المشهد الثاني: أبا الحارث (CIA)\n• اتصال سري…\n\n#StayOne' },
    { t: 'ميزانية iABS 2026', k: 'جدول', c: '#34a853', m: 'أنت عدّلت · أمس', open: 'الإيرادات الشهرية:\n• Kick: 28,400 ر.س\n• يوتيوب: 12,100 ر.س\n• رعايات: 40,000 ر.س\n\nالمصروفات:\n• معدات: 18,000 ر.س\n• فريق: 22,000 ر.س' },
    { t: 'خطة المحتوى Q1', k: 'مستند', c: '#4285f4', m: 'inormal عدّل · الأسبوع الماضي', open: 'الخطة الفصلية:\n• بث ٥ أيام أسبوعياً\n• ٣ فيديوهات يوتيوب شهرياً\n• بودكاست أسبوعي مع ضيف\n• سابثون شهري' },
    { t: 'تعاقد الراعي', k: 'PDF', c: '#ea4335', m: 'PDF · 2.4 MB · الأحد', open: 'عقد رعاية — iABS\nالمدة: ٦ أشهر\nالقيمة: 40,000 ر.س شهرياً\nالبنود: ظهور الشعار، إعلان قصير، فعالية.' },
    { t: 'أفكار بودكاست', k: 'مستند', c: '#4285f4', m: 'أمس', open: '1. كيف بدأت من أبها إلى الرياض\n2. سر الاستمرارية مع iMSA3Dq\n3. خلف كواليس ادارة المودات' },
];
export const GoogleDocsApp: React.FC<P> = () => {
    const [tab, setTab] = useState('docs');
    const [open, setOpen] = useState<typeof GDOCS[number] | null>(null);
    const toast = useToast();
    if (open) {
        return (
            <div className="aspv-page ap1 light ap2 ap2-gdoc gdoc-open">
                <header className="gdoc-ohd"><button aria-label="رجوع" onClick={() => setOpen(null)}><Ico n="chev-r" s={21} /></button><span><Ico n="file" s={18} /></span><span><button aria-label="تعديل" onClick={() => toast.show('وضع التعديل')}><Ico n="edit" s={18} /></button><button aria-label="مشاركة" onClick={() => toast.show('تم نسخ الرابط')}><Ico n="share" s={18} /></button><button aria-label="مزيد"><Ico n="more" s={18} /></button></span></header>
                <div className="ap2-body"><h2 className="gdoc-title">{open.t}</h2><small className="ap2-sub">آخر تعديل {open.m.split('·')[1] || 'اليوم'}</small><p className="gdoc-body">{open.open}</p></div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 light ap2 ap2-gdoc">
            <header className="gdoc-hd"><span className="gdoc-logo"><span><Ico n="file" s={17} /></span> Docs</span><span className="ap1-head-tools"><button className="ap1-icbtn" aria-label="بحث"><Ico n="search" s={21} /></button><button className="ap1-icbtn" aria-label="إنشاء"><Ico n="plus" s={22} /></button></span></header>
            {tab === 'docs' && (
                <div className="ap2-body">
                    <div className="ap1-chips">{['الكل', 'مستندات', 'جداول', 'PDF', 'مشتركة معي'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                    <div className="gdoc-sec">مستندات أخيرة</div>
                    {GDOCS.map(d => (
                        <button key={d.t} className="gdoc-row" onClick={() => setOpen(d)}><span className="gdoc-dic" style={{ background: `${d.c}1a`, color: d.c }}><Ico n={d.k === 'جدول' ? 'grid' : 'file'} s={20} /></span><div><b>{d.t}</b><small>{d.k} · {d.m}</small></div><button aria-label="المزيد" onClick={(e) => { e.stopPropagation(); toast.show('خيارات'); }}><Ico n="more" s={17} /></button></button>
                    ))}
                    <div className="gdoc-sec">مشتركة معك</div>
                    <button className="gdoc-row" onClick={() => setOpen(GDOCS[2])}><span className="gdoc-dic" style={{ background: '#f59e0b1a', color: '#f59e0b' }}><Ico n="file" s={20} /></span><div><b>خطة المحتوى Q1</b><small>inormal · مستند</small></div></button>
                    <button className="gdoc-row" onClick={() => setOpen(GDOCS[4])}><span className="gdoc-dic" style={{ background: '#22c55e1a', color: '#22c55e' }}><Ico n="file" s={20} /></span><div><b>أفكار بودكاست</b><small>yousef1098 · مستند</small></div></button>
                </div>
            )}
            {tab === 'tpl' && (
                <div className="ap2-body">
                    <div className="gdoc-sec">قوالب</div>
                    <div className="ap2-grid2 gdoc-tpl">{[{ t: 'فارغ', c: '#4285f4' }, { t: 'خطاب رسمي', c: '#4285f4' }, { t: 'تقرير شهري', c: '#34a853' }, { t: 'خطة مشروع', c: '#fbbc04' }, { t: 'مذكرة', c: '#ea4335' }, { t: 'سيرة ذاتية', c: '#a64dff' }].map(x => <button key={x.t} className="gdoc-tcard" onClick={() => toast.show('إنشاء من قالب: ' + x.t)}><span style={{ background: `${x.c}1a`, color: x.c }}><Ico n="file" s={24} /></span><b>{x.t}</b></button>)}</div>
                </div>
            )}
            {tab === 'share' && <div className="ap2-body"><div className="ap2-empty"><Ico n="share" s={28} /><b>المشاركة</b><p>شارك مستنداتك مع فريق iABS عبر رابط أو بريد إلكتروني.</p><button className="ap2-pill" onClick={() => toast.show('تم نسخ رابط المشاركة')}>مشاركة مستند</button></div></div>}
            <P1TabBar items={[{ k: 'docs', l: 'المستندات', icon: 'file' }, { k: 'tpl', l: 'القوالب', icon: 'grid' }, { k: 'share', l: 'مشاركة', icon: 'share' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   12) Google Meet
   ===================================================================== */
const MEET_P = [{ n: 'أنت', p: 'gaming-setup' }, { n: 'iMSA3Dq', p: 'riyadh-night' }, { n: 'inormal', p: 'kafd' }, { n: 'yousef1098', p: 'boulevard' }];
export const GoogleMeetApp: React.FC<P> = () => {
    const [inCall, setInCall] = useState(false);
    const [code, setCode] = useState('');
    const [muted, setMuted] = useState(false);
    const [cam, setCam] = useState(true);
    const [present, setPresent] = useState(false);
    const [tab, setTab] = useState('home');
    const toast = useToast();
    const now = useNow();
    if (inCall) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-gmt gmt-call">
                <div className="gmt-grid">
                    {MEET_P.map((m, i) => (
                        <div key={m.n} className="gmt-tile ap2-cover"><img src={ph(m.p)} alt="" /><span className="gmt-name"><Ico n="mic" s={11} /> {m.n}</span></div>
                    ))}
                    {present && <div className="gmt-present"><span><Ico n="external" s={15} /> أنت تشارك الشاشة</span></div>}
                </div>
                <div className="gmt-top"><span className="gmt-pill"><Ico n="lock" s={12} /> مشفر</span><b>اجتماع iABS</b><em>{rTime(now)} · {rTime(new Date(now.getTime() - 27 * 60000))}</em></div>
                <div className="gmt-ctrls">
                    <button className={muted ? 'red' : ''} onClick={() => setMuted(m => !m)}><Ico n="mic" s={20} /><em>{muted ? 'إلغاء الكتم' : 'كتم'}</em></button>
                    <button className={!cam ? 'red' : ''} onClick={() => setCam(c => !c)}><Ico n="video" s={20} /><em>الكاميرا</em></button>
                    <button onClick={() => toast.show('مشاركة الشاشة')} className={present ? 'on' : ''} onClickCapture={() => setPresent(p => !p)}><Ico n="external" s={19} /><em>تقديم</em></button>
                    <button onClick={() => toast.show('4 مشاركين')}><Ico n="person" s={20} /><em>مشاركون</em></button>
                    <button onClick={() => toast.show('رسائل الدردشة')}><Ico n="message" s={20} /><em>دردشة</em></button>
                    <button className="gmt-leave" onClick={() => { setInCall(false); toast.show('غادرت الاجتماع'); }}><Ico n="phone" s={20} style={{ transform: 'rotate(135deg)' }} /><em>مغادرة</em></button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-gmt">
            <header className="gmt-hd"><span className="gmt-logo"><svg width="24" height="20" viewBox="0 0 24 20" aria-hidden="true"><rect x="0" y="2" width="15" height="16" rx="3" fill="#00832d" /><path d="M15 7l7-4v14l-7-4z" fill="#00ac47" /><rect x="4" y="5" width="7" height="10" rx="1.5" fill="#fff" /></svg> Meet</span><span className="ap1-head-tools"><button className="ap1-icbtn gmt-ic" aria-label="بحث"><Ico n="search" s={21} /></button><button className="ap1-icbtn gmt-ic" aria-label="إعدادات"><Ico n="settings" s={21} /></button></span></header>
            {tab === 'home' && (
                <div className="ap2-body">
                    <div className="gmt-joinbox"><div className="gmt-jrow"><input value={code} onChange={e => setCode(e.target.value)} placeholder="أدخل رمزًا أو رابطًا" aria-label="رمز الاجتماع" /><button disabled={!code.trim()} onClick={() => { setInCall(true); setCode(''); }}>انضمام</button></div><small>يمكنك الانضمام إلى اجتماع هنا أو بدء اجتماع جديد</small></div>
                    <div className="gmt-actions"><button onClick={() => setInCall(true)}><span><Ico n="video" s={22} /></span><em>اجتماع فيديو جديد</em></button><button onClick={() => { navigator.clipboard?.writeText('meet.google.com/abc-defg-hij').catch(() => { }); toast.show('تم إنشاء رابط الاجتماع ونسخه'); }}><span><Ico n="link" s={22} /></span><em>إنشاء رابط اجتماع</em></button><button onClick={() => toast.show('جدولة في تقويم Google')}><span><Ico n="calendar" s={22} /></span><em>جدولة</em></button></div>
                    <div className="gmt-sec">الاجتماعات القادمة</div>
                    <button className="gmt-card" onClick={() => setInCall(true)}><span className="gmt-ct"><b>٩:٠٠</b><em>م</em></span><div><b>اجتماع فريق iABS 👑</b><small>اليوم · ٦ مشاركين · رمز: stay-one</small></div><Ico n="chev-l" s={17} /></button>
                    <div className="gmt-sec">اجتماعات سابقة</div>
                    {['مراجعة البث الأسبوعي · ٤٧ د', 'تخطيط محتوى رمضان · ٣٥ د'].map((t, i) => <button key={t} className="gmt-old" onClick={() => setInCall(true)}><span><Ico n="video" s={17} /></span><em>{t}</em><Ico n="chev-l" s={15} /></button>)}
                </div>
            )}
            {tab === 'recent' && <div className="ap2-body"><div className="gmt-sec">الاجتماعات الأخيرة</div>{['مراجعة البث الأسبوعي|أمس ١١ م|٤٧ د', 'تخطيط محتوى رمضان|الأحد|٣٥ د', 'لقاء المودات|الجمعة|٢٢ د', 'اجتماع الراعي|الخميس|٢٨ د'].map(x => { const [t, w, d] = x.split('|'); return <button key={t} className="gmt-card" onClick={() => setInCall(true)}><span className="gmt-ct"><Ico n="video" s={18} /></span><div><b>{t}</b><small>{w} · {d} · iABS 👑</small></div><Ico n="chev-l" s={17} /></button>; })}</div>}
            {tab === 'me' && <div className="ap2-body"><div className="gmt-prof"><P1Avatar name="أ" from="#00ac47" to="#065f46" size={62} /><b>أبو سعد 👑</b><small>iabs@gmail.com</small></div>{[['calendar', 'التقويم'], ['settings', 'إعدادات الفيديو والصوت'], ['shield', 'الأمان'], ['info', 'المساعدة والإصدار']].map(([i, t]) => <button key={t} className="gmt-merow" onClick={() => toast.show(t)}><span><Ico n={i} s={18} /></span><b>{t}</b><Ico n="chev-l" s={16} /></button>)}</div>}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'recent', l: 'الأخيرة', icon: 'clock' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};
