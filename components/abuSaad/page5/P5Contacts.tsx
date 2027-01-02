import React, { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Contacts (جهات الاتصال · مفضلة · إضافة · اتصال)
   ===================================================================== */
type Contact = { id: string; first: string; last: string; phone: string; email: string; job: string; note?: string; fav?: boolean; from: string; to: string; group?: string };

const PAL: [string, string][] = [['#60a5fa', '#2563eb'], ['#f472b6', '#db2777'], ['#34d399', '#059669'], ['#fbbf24', '#d97706'], ['#a78bfa', '#7c3aed'], ['#fb7185', '#e11d48'], ['#38bdf8', '#0284c7'], ['#2dd4bf', '#0d9488']];

const INITIAL: Contact[] = [
    { id: 'me', first: 'أبو', last: 'سعد', phone: '055 123 4567', email: 'abosaad@icloud.com', job: 'مصمم منتجات رقمية', note: 'بطاقتي الشخصية', fav: true, from: '#64748b', to: '#1e293b' },
    { id: 'c1', first: 'خالد', last: 'العتيبي', phone: '050 482 1190', email: 'khalid@example.com', job: 'مهندس برمجيات · أرامكو', note: 'صديق الجامعة', fav: true, from: '#60a5fa', to: '#2563eb' },
    { id: 'c2', first: 'نورة', last: 'القحطاني', phone: '055 771 3024', email: 'noura.q@example.com', job: 'مديرة تسويق · stc', fav: true, from: '#f472b6', to: '#db2777' },
    { id: 'c3', first: 'سلمان', last: 'الدوسري', phone: '053 990 8842', email: 'salman.d@example.com', job: 'محاسب · الرياض', from: '#34d399', to: '#059669' },
    { id: 'c4', first: 'ريم', last: 'الشهري', phone: '054 218 6673', email: 'reem@example.com', job: 'طبيبة أسنان', note: 'موعد المراجعة: الخميس 5 م', from: '#a78bfa', to: '#7c3aed' },
    { id: 'c5', first: 'فهد', last: 'العنزي', phone: '056 305 4419', email: 'fahad.a@example.com', job: 'مصور فوتوغرافي', from: '#fbbf24', to: '#d97706' },
    { id: 'c6', first: 'منى', last: 'المطيري', phone: '050 664 2218', email: 'mona.m@example.com', job: 'معلمة لغة إنجليزية', fav: true, from: '#fb7185', to: '#e11d48' },
    { id: 'c7', first: 'عبدالله', last: 'الزهراني', phone: '059 112 7785', email: 'abdullah.z@example.com', job: 'صيدلاني · النهدي', from: '#38bdf8', to: '#0284c7' },
    { id: 'c8', first: 'ليان', last: 'الحربي', phone: '058 447 9031', email: 'layan@example.com', job: 'طالبة هندسة', from: '#2dd4bf', to: '#0d9488' },
    { id: 'c9', first: 'ماجد', last: 'السبيعي', phone: '055 908 6200', email: 'majed@example.com', job: 'مالك مقهى ديوان', note: 'قهوة مجانية كل جمعة!', from: '#f59e0b', to: '#b45309' },
    { id: 'c10', first: 'سارة', last: 'الدوسري', phone: '053 220 9912', email: 'sara.d@example.com', job: 'مصممة جرافيك', from: '#c084fc', to: '#9333ea' },
];

const AR_LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
const letterOf = (name: string) => {
    const ch = name.trim().charAt(0).replace(/[أإآا]/, 'ا');
    return AR_LETTERS.includes(ch) ? ch : '#';
};

export const ContactsApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [contacts, setContacts] = useState<Contact[]>(INITIAL);
    const [q, setQ] = useState('');
    const [detailId, setDetailId] = useState<string | null>(null);
    const [addOpen, setAddOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [fFirst, setFFirst] = useState(''); const [fLast, setFLast] = useState(''); const [fPhone, setFPhone] = useState(''); const [fEmail, setFEmail] = useState(''); const [fJob, setFJob] = useState('');
    const [call, setCall] = useState<{ c: Contact; state: 'calling' | 'active'; sec: number } | null>(null);
    const [callSec, setCallSec] = useState(0);

    useEffect(() => {
        if (!call) return;
        if (call.state === 'calling') { const t = setTimeout(() => setCall(c => c ? { ...c, state: 'active' } : c), 1400); return () => clearTimeout(t); }
        const iv = setInterval(() => setCallSec(s => s + 1), 1000);
        return () => clearInterval(iv);
    }, [call?.state]);

    const detail = contacts.find(c => c.id === detailId) || null;
    const favs = contacts.filter(c => c.fav && c.id !== 'me');
    const me = contacts.find(c => c.id === 'me');

    const groups = useMemo(() => {
        const s = q.trim().toLowerCase();
        const list = contacts.filter(c => c.id !== 'me' && (!s || `${c.first} ${c.last}`.toLowerCase().includes(s) || c.phone.replace(/\s/g, '').includes(s.replace(/\s/g, '')) || c.job.toLowerCase().includes(s)));
        const map: Record<string, Contact[]> = {};
        [...list].sort((a, b) => a.first.localeCompare(b.first, 'ar')).forEach(c => { const k = letterOf(c.first); (map[k] = map[k] || []).push(c); });
        return Object.keys(map).sort((a, b) => AR_LETTERS.indexOf(a) - AR_LETTERS.indexOf(b)).map(k => ({ k, list: map[k] }));
    }, [contacts, q]);

    const openAdd = () => { setFFirst(''); setFLast(''); setFPhone(''); setFEmail(''); setFJob(''); setAddOpen(true); };
    const addContact = () => {
        if (!fFirst.trim()) { toast.show('أدخل اسم جهة الاتصال'); return; }
        const n = contacts.length;
        const nc: Contact = { id: 'c' + Date.now(), first: fFirst.trim(), last: fLast.trim(), phone: fPhone.trim() || '050 000 0000', email: fEmail.trim() || '', job: fJob.trim() || 'جهة اتصال جديدة', fav: false, from: PAL[n % PAL.length][0], to: PAL[n % PAL.length][1] };
        setContacts(cs => [...cs, nc]); setAddOpen(false); toast.show(`تمت إضافة ${nc.first} ${nc.last} ✓`);
    };
    const saveEdit = () => {
        if (!detail) return;
        setContacts(cs => cs.map(c => c.id === detail.id ? { ...c, first: fFirst.trim() || c.first, last: fLast.trim(), phone: fPhone.trim() || c.phone, email: fEmail.trim(), job: fJob.trim() || c.job } : c));
        setEditOpen(false); toast.show('تم حفظ التغييرات ✓');
    };
    const openEdit = (c: Contact) => { setFFirst(c.first); setFLast(c.last); setFPhone(c.phone); setFEmail(c.email); setFJob(c.job); setEditOpen(true); };
    const toggleFav = (c: Contact) => {
        setContacts(cs => cs.map(x => x.id === c.id ? { ...x, fav: !x.fav } : x));
        toast.show(c.fav ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة ★');
    };
    const del = (c: Contact) => { setContacts(cs => cs.filter(x => x.id !== c.id)); setDetailId(null); toast.show('تم حذف جهة الاتصال'); };
    // لا يوجد رصيد: المكالمات معطّلة ولا يمكن بدء أي اتصال من جهات الاتصال
    const startCall = (_c: Contact) => { toast.show('لا يوجد رصيد كافٍ لإجراء المكالمات'); };
    const fmtSec = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    /* ---------------- CALL OVERLAY ---------------- */
    if (call) {
        return (
            <div className="aspv-page ap1 p5ct call">
                <div className="p5ct-callbg" />
                <div className="p5ct-callbody">
                    <small>{call.state === 'calling' ? 'جارٍ الاتصال…' : 'مكالمة جارية'}</small>
                    <P1Avatar name={call.c.first} size={112} from={call.c.from} to={call.c.to} />
                    <h1>{call.c.first} {call.c.last}</h1>
                    <p>{call.c.phone}</p>
                    {call.state === 'active' && <em dir="ltr">{fmtSec(callSec)}</em>}
                    <div className="p5ct-callacts">
                        <button type="button" onClick={() => toast.show('الميكروفون مكتوم')}><span><Ico n="mic" s={24} /></span>كتم</button>
                        <button type="button" onClick={() => toast.show('مكبر الصوت مفعّل')}><span><Ico n="volume" s={24} /></span>مكبر</button>
                        <button type="button" onClick={() => toast.show('لوحة الأرقام')}><span><Ico n="keypad" s={24} /></span>أرقام</button>
                        <button type="button" onClick={() => toast.show('إضافة مكالمة')}><span><Ico n="plus" s={24} /></span>إضافة</button>
                    </div>
                    <button type="button" className="p5ct-end" onClick={() => { setCall(null); toast.show('تم إنهاء المكالمة'); }} aria-label="إنهاء"><Ico n="phone" s={30} /></button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------------- DETAIL ---------------- */
    if (detail) {
        const c = detail;
        return (
            <div className="aspv-page ap1 p5ct">
                <header className="p5ct-top">
                    <button type="button" className="p5ct-icbtn" onClick={() => setDetailId(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <button type="button" className="p5ct-icbtn" onClick={() => openEdit(c)}>تعديل</button>
                </header>
                <div className="p5ct-scroll">
                    <div className="p5ct-hero">
                        <P1Avatar name={c.first} size={96} from={c.from} to={c.to} />
                        <h1>{c.first} {c.last}</h1>
                        <small>{c.job}</small>
                        {c.id === 'me' && <em>بطاقتي الشخصية</em>}
                    </div>
                    <div className="p5ct-quick">
                        <button type="button" onClick={() => { navigator.clipboard?.writeText(c.phone).catch(() => { }); toast.show('تم نسخ الرقم ✓'); }}><span><Ico n="message" s={20} /></span>رسالة</button>
                        <button type="button" className="main is-nobalance" onClick={() => startCall(c)}><span><Ico n="phone" s={20} /></span>اتصال</button>
                        <button type="button" onClick={() => toast.show(`مراسلة: ${c.email || 'لا يوجد بريد'}`)}><span><Ico n="mail" s={20} /></span>بريد</button>
                        <button type="button" onClick={() => toast.show('مكالمة فيديو عبر FaceTime')}><span><Ico n="video" s={20} /></span>فيديو</button>
                    </div>
                    <div className="p5ct-group">
                        <div className="p5ct-grow"><small>الهاتف</small><b dir="ltr">{c.phone}</b><button type="button" className="is-nobalance" onClick={() => startCall(c)} aria-label="اتصال — لا يوجد رصيد"><Ico n="phone" s={17} /></button></div>
                        {c.email && <div className="p5ct-grow"><small>البريد الإلكتروني</small><b dir="ltr">{c.email}</b><button type="button" onClick={() => toast.show('تم نسخ البريد ✓')} aria-label="نسخ"><Ico n="copy" s={17} /></button></div>}
                        {c.note && <div className="p5ct-grow"><small>ملاحظات</small><b>{c.note}</b></div>}
                    </div>
                    <div className="p5ct-group">
                        <button type="button" className="p5ct-row" onClick={() => toggleFav(c)}><span><Ico n="star" s={18} filled={c.fav} style={{ color: c.fav ? '#f59e0b' : undefined }} /></span><b>{c.fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}</b><Ico n="chev-l" s={15} /></button>
                        <button type="button" className="p5ct-row" onClick={() => { setContacts(cs => cs.map(x => x.id === c.id ? { ...x, from: '#fde68a', to: '#f59e0b' } : x)); toast.show('تم تمييز جهة الاتصال ✓'); }}><span><Ico n="edit" s={18} /></span><b>تغيير صورة جهة الاتصال</b><Ico n="chev-l" s={15} /></button>
                        <button type="button" className="p5ct-row" onClick={() => toast.show('تمت مشاركة جهة الاتصال ✓')}><span><Ico n="share" s={18} /></span><b>مشاركة جهة الاتصال</b><Ico n="chev-l" s={15} /></button>
                        {c.id !== 'me' && <button type="button" className="p5ct-row" onClick={() => toast.show('تمت إضافة جهة الاتصال إلى قائمة الحظر')}><span><Ico n="lock" s={18} /></span><b>حظر هذا المتصل</b><Ico n="chev-l" s={15} /></button>}
                    </div>
                    {c.id !== 'me' && <button type="button" className="p5ct-danger" onClick={() => del(c)}><Ico n="trash" s={16} /> حذف جهة الاتصال</button>}
                </div>

                {editOpen && (
                    <P1Sheet title="تعديل جهة الاتصال" onClose={() => setEditOpen(false)} className="ap1 p5ct-sheet">
                        <div className="p5ct-sheetbody">
                            <div className="p5ct-avatarprev"><P1Avatar name={fFirst || c.first} size={64} from={c.from} to={c.to} /></div>
                            <label className="p5ct-lbl">الاسم الأول</label>
                            <input className="p5ct-input" value={fFirst} onChange={e => setFFirst(e.target.value)} dir="rtl" />
                            <label className="p5ct-lbl">اسم العائلة</label>
                            <input className="p5ct-input" value={fLast} onChange={e => setFLast(e.target.value)} dir="rtl" />
                            <label className="p5ct-lbl">الهاتف</label>
                            <input className="p5ct-input" value={fPhone} onChange={e => setFPhone(e.target.value)} dir="ltr" inputMode="tel" />
                            <label className="p5ct-lbl">البريد الإلكتروني</label>
                            <input className="p5ct-input" value={fEmail} onChange={e => setFEmail(e.target.value)} dir="ltr" inputMode="email" />
                            <label className="p5ct-lbl">الوظيفة / ملاحظة</label>
                            <input className="p5ct-input" value={fJob} onChange={e => setFJob(e.target.value)} dir="rtl" />
                            <button type="button" className="p5ct-primary" onClick={saveEdit}>حفظ</button>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------------- LIST ---------------- */
    return (
        <div className="aspv-page ap1 p5ct">
            <header className="p5ct-head">
                <button type="button" className="p5ct-icbtn" onClick={() => { setQ(''); toast.show(`إجمالي جهات الاتصال: ${contacts.length - 1}`); }} aria-label="قوائم"><Ico n="list" s={19} /></button>
                <h1>جهات الاتصال</h1>
                <button type="button" className="p5ct-icbtn blue" onClick={openAdd} aria-label="إضافة"><Ico n="plus" s={21} /></button>
            </header>
            <div className="p5ct-scroll">
                <div className="p5ct-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>
                <div className="p5ct-nobalance"><Ico n="phone" s={14} /><span>لا يوجد رصيد — المكالمات غير متاحة</span></div>

                {!q && (
                    <>
                        {me && (
                            <button type="button" className="p5ct-me" onClick={() => setDetailId(me.id)}>
                                <P1Avatar name={me.first} size={50} from={me.from} to={me.to} />
                                <div><small>بطاقتي</small><b>{me.first} {me.last}</b><em>{me.job}</em></div>
                                <Ico n="chev-l" s={16} />
                            </button>
                        )}
                        {favs.length > 0 && (
                            <>
                                <div className="p5ct-sec">المفضلة</div>
                                <div className="p5ct-favs">
                                    {favs.map(f => (
                                        <button type="button" key={f.id} onClick={() => setDetailId(f.id)}>
                                            <P1Avatar name={f.first} size={54} from={f.from} to={f.to} />
                                            <span>{f.first}</span>
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                )}

                {groups.length === 0 && (
                    <div className="p5ct-empty"><span><Ico n="person" s={30} /></span><b>لا نتائج لـ «{q}»</b><small>جرّب البحث بالاسم أو الرقم</small></div>
                )}
                {groups.map(g => (
                    <div key={g.k} className="p5ct-groupwrap">
                        <div className="p5ct-sec">{g.k}</div>
                        <div className="p5ct-group">
                            {g.list.map(c => (
                                <div key={c.id} role="button" tabIndex={0} className="p5ct-crow" onClick={() => setDetailId(c.id)}>
                                    <P1Avatar name={c.first} size={40} from={c.from} to={c.to} />
                                    <div><b>{c.first} {c.last}</b><small>{c.job}</small></div>
                                    {c.fav && <Ico n="star" s={13} filled style={{ color: '#f59e0b' }} />}
                                    <button type="button" className="p5ct-callbtn is-nobalance" onClick={e => { e.stopPropagation(); startCall(c); }} aria-label="اتصال — لا يوجد رصيد"><Ico n="phone" s={16} /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                <div className="p5ct-foot"><Ico n="cloud" s={12} /> {contacts.length - 1} جهة اتصال · تُزامن مع iCloud</div>
            </div>

            {addOpen && (
                <P1Sheet title="جهة اتصال جديدة" onClose={() => setAddOpen(false)} className="ap1 p5ct-sheet">
                    <div className="p5ct-sheetbody">
                        <div className="p5ct-avatarprev"><span><Ico n="person" s={32} /></span></div>
                        <label className="p5ct-lbl">الاسم الأول *</label>
                        <input className="p5ct-input" autoFocus value={fFirst} onChange={e => setFFirst(e.target.value)} placeholder="مثال: تركي" dir="rtl" />
                        <label className="p5ct-lbl">اسم العائلة</label>
                        <input className="p5ct-input" value={fLast} onChange={e => setFLast(e.target.value)} placeholder="الغامدي" dir="rtl" />
                        <label className="p5ct-lbl">الهاتف</label>
                        <input className="p5ct-input" value={fPhone} onChange={e => setFPhone(e.target.value)} placeholder="05X XXX XXXX" dir="ltr" inputMode="tel" />
                        <label className="p5ct-lbl">البريد الإلكتروني</label>
                        <input className="p5ct-input" value={fEmail} onChange={e => setFEmail(e.target.value)} placeholder="name@example.com" dir="ltr" inputMode="email" />
                        <label className="p5ct-lbl">الوظيفة / ملاحظة</label>
                        <input className="p5ct-input" value={fJob} onChange={e => setFJob(e.target.value)} placeholder="مثال: مهندس" dir="rtl" />
                        <button type="button" className="p5ct-primary" onClick={addContact} disabled={!fFirst.trim()}>إضافة جهة الاتصال</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
