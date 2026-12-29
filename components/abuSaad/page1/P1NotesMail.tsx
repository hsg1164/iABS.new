import React, { useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Avatar, P1Sheet, useToast, useNow, rTime } from './P1Kit';
import './page1-notesmail.css';

/* =====================================================================
   NOTES — الملاحظات: مجلدات • قائمة • محرر • قوائم تحقق
   ===================================================================== */
type Note = { id: string; title: string; body: string; folder: string; pinned: boolean; when: string };
const FOLDERS = [
    { id: 'notes', n: 'الملاحظات', ic: 'notes' },
    { id: 'ideas', n: 'أفكار', ic: 'new' },
    { id: 'work', n: 'العمل', ic: 'folder' },
    { id: 'personal', n: 'شخصي', ic: 'folder' },
    { id: 'travel', n: 'السفر', ic: 'folder' },
];
const INIT_NOTES: Note[] = [
    { id: 'n1', title: 'أفكار تطوير جوال أبو سعد', body: 'الهدف: أن يكون جوال أبو سعد أقرب ما يكون لجوال آيفون حقيقي.\n\n- [x] تغيير أيقونات التطبيقات للأيقونات الرسمية\n- [x] إصلاح تقليب الصفحات\n- [x] تصميم الصفحة الأولى بكل التطبيقات\n- [ ] إضافة الصفحة الثانية\n- [ ] مراجعة الأداء على الجوال\n\nملاحظة: كل تطبيق لازم يكون مطابق للواقع تفصيلة بتفصيلة، بمعلومات وصور سعودية.', folder: 'work', pinned: true, when: '9:41 م' },
    { id: 'n2', title: 'قائمة مشتريات الأسبوع', body: '- [x] تمر سكري — 2 كيلو\n- [ ] قهوة عربية — بن العميد\n- [ ] ماء زمزم\n- [ ] خبز تميس\n- [ ] زعفران أصلي', folder: 'personal', pinned: true, when: '8:15 م' },
    { id: 'n3', title: 'ملاحظات اجتماع iABS', body: 'الاجتماع الأسبوعي — طريق الملك فهد\n\n1. مراجعة تصميم الصفحة الأولى.\n2. إطلاق نسخة تجريبية قبل نهاية الشهر.\n3. متابعة ملاحظات العميل مع فريق التطوير.\n\nالمسؤول: أبو سعد — الموعد النهائي: الخميس القادم.', folder: 'work', pinned: false, when: 'أمس' },
    { id: 'n4', title: 'خطة رحلة العلا', body: 'اليوم الأول: الرياض ← العلا (طيران ناس، ساعة و45 دقيقة)\n- [ ] حجز الفندق في البلدة القديمة\n- [ ] زيارة مرايا\n- [ ] جولة الحِجر بالليل\n\nاليوم الثاني: جبل الفيل + مساء في شارع العلا القديم.', folder: 'travel', pinned: false, when: 'أمس' },
    { id: 'n5', title: 'وصفة الكبسة النجدية', body: 'المكونات: أرز بسمتي، دجاج كامل، بصل، طماطم، بهارات الكبسة، ماجي، زبيب، لوز.\n\nالطريقة: يحمس البصل ثم الدجاج مع البهارات، يضاف الماء ويطبخ، ثم يرز فوقه أرز منقوع ويترك على نار هادئة 25 دقيقة. تقدم مع الدقوس والسلطة.', folder: 'personal', pinned: false, when: 'الأحد' },
    { id: 'n6', title: 'أهداف 2027', body: '- [ ] قراءة 24 كتاباً\n- [ ] المشي 10 آلاف خطوة يومياً\n- [ ] زيارة العلا مرتين\n- [ ] تعلم تطوير تطبيقات iOS\n- [ ] ادخار 20% من الراتب', folder: 'ideas', pinned: false, when: 'السبت' },
    { id: 'n7', title: 'أرقام مهمة — الرياض', body: 'الطوارئ: 911\nالمرور: 993\nالصحة: 937\nالكهرباء: 933\nالمياه: 939\nالدفاع المدني: 998\nحجز المواعيد: 920002000 (صحتي)', folder: 'personal', pinned: false, when: 'الجمعة' },
    { id: 'n8', title: 'أفكار محتوى سوشيال ميديا', body: '1. جولة سريعة في تطبيق جوال أبو سعد.\n2. مقارنة بين الأيقونات القديمة والجديدة.\n3. كواليس بناء الصفحة الأولى.\n4. أسرار تصميم واجهات آيفون.', folder: 'ideas', pinned: false, when: '11 ديسمبر' },
];
const notePreview = (body: string) => body.replace(/^- \[[ x]\] /gm, '').replace(/\n+/g, ' ').slice(0, 80);

const NotesApp: React.FC<ScreenProps> = () => {
    const [notes, setNotes] = useState<Note[]>(INIT_NOTES);
    const [folder, setFolder] = useState('notes');
    const [showFolders, setShowFolders] = useState(false);
    const [openId, setOpenId] = useState<string | null>(null);
    const [q, setQ] = useState('');
    const [moreOpen, setMoreOpen] = useState(false);
    const [fmtOpen, setFmtOpen] = useState(false);
    const toast = useToast();
    const openNote = notes.find(n => n.id === openId) || null;
    const currentFolder = FOLDERS.find(f => f.id === folder)!;
    const list = notes.filter(n => (folder === 'notes' || n.folder === folder) && (!q.trim() || (n.title + n.body).includes(q.trim())));
    const appendToNote = (txt: string) => { if (!openNote) return; patch(openNote.id, { body: openNote.body + (openNote.body ? '\n' : '') + txt }); };
    const shareNote = async () => {
        if (!openNote) return;
        const txt = `${openNote.title}\n\n${openNote.body}`;
        try {
            const nav = navigator as Navigator & { share?: (d: { title?: string; text?: string }) => Promise<void> };
            if (nav.share) { await nav.share({ title: openNote.title, text: txt }); toast.show('تم فتح المشاركة'); return; }
            await navigator.clipboard?.writeText(txt);
            toast.show('تم نسخ الملاحظة');
        } catch { /* cancelled */ }
    };
    const pinned = list.filter(n => n.pinned);
    const others = list.filter(n => !n.pinned);
    const patch = (id: string, p: Partial<Note>) => setNotes(v => v.map(n => n.id === id ? { ...n, ...p } : n));
    const newNote = () => {
        const n: Note = { id: 'n' + Date.now(), title: '', body: '', folder: showFolders ? 'notes' : folder, pinned: false, when: rTime(new Date()).replace(/^0/, '') + ' م' };
        setNotes(v => [n, ...v]); setShowFolders(false); setOpenId(n.id);
    };
    const toggleCheck = (lineIdx: number) => {
        if (!openNote) return;
        const lines = openNote.body.split('\n').map((l, i) => i === lineIdx ? (l.startsWith('- [ ]') ? l.replace('- [ ]', '- [x]') : l.startsWith('- [x]') ? l.replace('- [x]', '- [ ]') : l) : l);
        patch(openNote.id, { body: lines.join('\n') });
    };

    if (openNote) {
        const lines = openNote.body.split('\n');
        const isChecklist = lines.some(l => /^- \[[ x]\]/.test(l));
        return (
            <div className="aspv-page ap1 light ap1-notes">
                <div className="ap1-note-nav">
                    <button onClick={() => setOpenId(null)}><P1Icon n="chev-r" s={22} /><span>الملاحظات</span></button>
                    <div><button aria-label="مشاركة" onClick={shareNote}><P1Icon n="share" s={19} /></button><button onClick={() => { setOpenId(null); toast.show('تم حفظ الملاحظة'); }}>تم</button></div>
                </div>
                <div className="ap1-note-editor">
                    <small className="ap1-note-edate">{openNote.pinned ? 'مثبتة · ' : ''}{openNote.when}</small>
                    <textarea className="ap1-note-etitle" value={openNote.title} placeholder="العنوان" rows={1} onChange={e => patch(openNote.id, { title: e.target.value.replace(/\n/g, ' ') })} />
                    <textarea className="ap1-note-ebody" value={openNote.body} placeholder="ابدأ الكتابة..." onChange={e => patch(openNote.id, { body: e.target.value })} />
                    {isChecklist && (
                        <div className="ap1-note-checkcard">
                            <small>قائمة تحقق</small>
                            {lines.map((l, i) => {
                                const m = l.match(/^- \[([ x])\] (.*)/);
                                if (!m) return null;
                                const done = m[1] === 'x';
                                return <button key={i} className={`ap1-note-checkrow${done ? ' is-done' : ''}`} onClick={() => toggleCheck(i)}><span className={`ap1-note-cbox${done ? ' is-on' : ''}`}>{done && <P1Icon n="check" s={12} sw={2.6} />}</span><em>{m[2]}</em></button>;
                            })}
                        </div>
                    )}
                </div>
                <div className="ap1-note-toolbar">
                    <button onClick={() => appendToNote('- [ ] ')} aria-label="قائمة تحقق"><P1Icon n="checklist" s={21} /></button>
                    <button aria-label="جدول" onClick={() => { appendToNote('\n| العمود 1 | العمود 2 |\n| --- | --- |\n|  |  |'); toast.show('تم إدراج جدول'); }}><P1Icon n="grid" s={20} /></button>
                    <button aria-label="كاميرا" onClick={() => { appendToNote('[صورة مرفقة من الكاميرا]'); toast.show('تم إرفاق صورة'); }}><P1Icon n="camera" s={21} /></button>
                    <button aria-label="رسم" onClick={() => { appendToNote('✎ [رسم توضيحي]'); toast.show('تمت إضافة مساحة رسم'); }}><P1Icon n="markup" s={21} /></button>
                    <button aria-label="تنسيق" onClick={() => setFmtOpen(true)}><P1Icon n="textformat" s={20} /></button>
                    <button aria-label="حذف" className="is-danger" onClick={() => { setNotes(v => v.filter(n => n.id !== openNote.id)); setOpenId(null); toast.show('تم حذف الملاحظة'); }}><P1Icon n="trash" s={20} /></button>
                </div>
                {fmtOpen && (
                    <P1Sheet onClose={() => setFmtOpen(false)} title="تنسيق النص">
                        <div className="ap1-group" style={{ margin: '0 16px 14px' }}>
                            <button className="ap1-row" onClick={() => { appendToNote('\n## عنوان جديد'); setFmtOpen(false); }}><div className="ap1-row-main"><b>عنوان كبير</b></div></button>
                            <button className="ap1-row" onClick={() => { appendToNote('\n- نقطة جديدة'); setFmtOpen(false); }}><div className="ap1-row-main"><b>قائمة نقطية</b></div></button>
                            <button className="ap1-row" onClick={() => { appendToNote('\n**نص عريض**'); setFmtOpen(false); }}><div className="ap1-row-main"><b>نص عريض</b></div></button>
                        </div>
                    </P1Sheet>
                )}
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-notes">
            <div className="ap1-head" style={{ alignItems: 'center', paddingBottom: 2 }}>
                {showFolders
                    ? <button className="ap1-note-back" onClick={() => setShowFolders(false)}><P1Icon n="chev-r" s={20} /> الملاحظات</button>
                    : <h1 className="ap1-h1">الملاحظات</h1>}
                <div className="ap1-head-tools">
                    <button className="ap1-icbtn" aria-label="المزيد" onClick={() => setMoreOpen(true)}><P1Icon n="more" s={22} /></button>
                </div>
            </div>

            {showFolders ? (
                <>
                    <div className="ap1-note-foldershead"><b>المجلدات</b><span>{notes.length} ملاحظة</span></div>
                    <div className="ap1-note-fgroup">
                        <small>iCloud</small>
                        {FOLDERS.map(f => {
                            const cnt = f.id === 'notes' ? notes.length : notes.filter(n => n.folder === f.id).length;
                            return (
                                <button key={f.id} className="ap1-note-frow" onClick={() => { setFolder(f.id); setShowFolders(false); }}>
                                    <span className="ap1-note-fic"><P1Icon n={f.id === 'notes' ? 'folder' : 'folder'} s={17} /></span>
                                    <div><b>{f.n}</b><small>{cnt} ملاحظة</small></div>
                                    <span className="ap1-note-fcount num">{cnt}</span>
                                    <P1Icon n="chev-l" s={15} className="ap1-chevr" />
                                </button>
                            );
                        })}
                    </div>
                    <div className="ap1-note-fgroup">
                        <small>على جهازي</small>
                        <button className="ap1-note-frow" onClick={() => { setFolder('notes'); setShowFolders(false); }}>
                            <span className="ap1-note-fic is-gray"><P1Icon n="folder" s={17} /></span>
                            <div><b>ملاحظات سريعة</b><small>0 ملاحظة</small></div>
                            <P1Icon n="chev-l" s={15} className="ap1-chevr" />
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <button className="ap1-note-folderlink" onClick={() => setShowFolders(true)}><P1Icon n="chev-r" s={16} /><span>المجلدات</span></button>
                    <div className="ap1-search"><P1Icon n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" /></div>
                    <div className="ap1-note-listhead"><b>{currentFolder.n}</b><span>{list.length} ملاحظة</span></div>
                    {pinned.length > 0 && (
                        <>
                            <div className="ap1-note-section"><P1Icon n="pin" s={12} /><span>مثبتة</span></div>
                            <div className="ap1-note-list">
                                {pinned.map(n => (
                                    <button key={n.id} className="ap1-note-row" onClick={() => setOpenId(n.id)}>
                                        <div><b>{n.title || 'ملاحظة جديدة'}</b><small>{n.when} <em>{notePreview(n.body) || 'لا يوجد نص إضافي'}</em></small></div>
                                        <P1Icon n="chev-l" s={15} className="ap1-chevr" />
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                    <div className="ap1-note-section"><span>{q.trim() ? 'نتائج البحث' : 'كل الملاحظات'}</span></div>
                    <div className="ap1-note-list">
                        {others.map(n => (
                            <button key={n.id} className="ap1-note-row" onClick={() => setOpenId(n.id)}>
                                <div><b>{n.title || 'ملاحظة جديدة'}</b><small>{n.when} <em>{notePreview(n.body) || 'لا يوجد نص إضافي'}</em></small></div>
                                <P1Icon n="chev-l" s={15} className="ap1-chevr" />
                            </button>
                        ))}
                        {others.length === 0 && pinned.length === 0 && <div className="ap1-note-empty">لا توجد ملاحظات في هذا المجلد</div>}
                    </div>
                </>
            )}

            <div className="ap1-note-toolbar">
                <button onClick={newNote} aria-label="ملاحظة جديدة"><P1Icon n="compose" s={21} /></button>
                <button onClick={() => { const n: Note = { id: 'n' + Date.now(), title: 'قائمة تحقق جديدة', body: '- [ ] ', folder: folder === 'notes' ? 'notes' : folder, pinned: false, when: rTime(new Date()).replace(/^0/, '') + ' م' }; setNotes(v => [n, ...v]); setOpenId(n.id); setFolder('notes'); }} aria-label="قائمة تحقق"><P1Icon n="checklist" s={21} /></button>
                <button aria-label="كاميرا" onClick={() => toast.show('المسح الضوئي جاهز — وجّه الكاميرا نحو المستند')}><P1Icon n="camera" s={21} /></button>
                <button aria-label="تنسيق" onClick={() => toast.show('اختر ملاحظة لتنسيق نصها')}><P1Icon n="markup" s={21} /></button>
            </div>
            {moreOpen && (
                <P1Sheet onClose={() => setMoreOpen(false)} title="الملاحظات">
                    <div className="ap1-group" style={{ margin: '0 16px 8px' }}>
                        <button className="ap1-row" onClick={() => { setShowFolders(false); setMoreOpen(false); }}><span className="ap1-row-ic" style={{ background: '#ffd60a', color: '#1c1c1e' }}><P1Icon n="list" s={16} /></span><div className="ap1-row-main"><b>عرض كقائمة</b></div></button>
                        <button className="ap1-row" onClick={() => { setShowFolders(true); setMoreOpen(false); }}><span className="ap1-row-ic" style={{ background: '#ff9f0a' }}><P1Icon n="folder" s={16} /></span><div className="ap1-row-main"><b>المجلدات</b></div></button>
                        <button className="ap1-row" onClick={() => { setMoreOpen(false); toast.show('جميع الملاحظات محددة'); }}><span className="ap1-row-ic" style={{ background: '#0a84ff' }}><P1Icon n="check" s={16} /></span><div className="ap1-row-main"><b>تحديد الملاحظات</b></div></button>
                        <button className="ap1-row" onClick={() => { setMoreOpen(false); toast.show('لا توجد ملاحظات محذوفة'); }}><span className="ap1-row-ic" style={{ background: '#8e8e93' }}><P1Icon n="trash" s={16} /></span><div className="ap1-row-main"><b>عرض الملاحظات المحذوفة مؤخراً</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                    </div>
                </P1Sheet>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

/* =====================================================================
   REMINDERS — التذكيرات: قوائم ذكية + قوائم ملونة + مهام
   ===================================================================== */
type Task = { id: string; t: string; done?: boolean; sub?: string; when?: string; flag?: boolean; list: string };
type RemList = { id: string; n: string; c: string; ic: string };
const REM_LISTS: RemList[] = [
    { id: 'work', n: 'العمل', c: '#0a84ff', ic: 'compose' },
    { id: 'home', n: 'العائلة', c: '#ff9f0a', ic: 'home' },
    { id: 'shop', n: 'المشتريات', c: '#30d158', ic: 'list' },
    { id: 'ideas', n: 'أفكار', c: '#bf5af2', ic: 'flag' },
    { id: 'goals', n: 'أهداف 2027', c: '#ff3b30', ic: 'star' },
];
const INIT_TASKS: Task[] = [
    { id: 't1', t: 'تسليم تصميم الصفحة الرئيسية — iABS', sub: 'مراجعة الأيقونات مع أبو سعد', when: 'اليوم 5:00 م', list: 'work' },
    { id: 't2', t: 'اجتماع فريق التسويق الأسبوعي', when: 'غداً 10:00 ص', list: 'work', flag: true },
    { id: 't3', t: 'إرسال فاتورة العميل', when: 'الخميس', list: 'work' },
    { id: 't4', t: 'الرد على إيميل stc pay', list: 'work' },
    { id: 't5', t: 'صيانة مكيف الصالة', sub: 'شركة الفني الممتاز — حي النرجس', when: 'اليوم', list: 'home' },
    { id: 't6', t: 'توصيل الوالدة للعيادة', when: 'اليوم 4:30 م', list: 'home', flag: true },
    { id: 't7', t: 'دفع إيجار الشقة', when: 'الأحد', list: 'home' },
    { id: 't8', t: 'قهوة عربية — بن العميد', list: 'shop' },
    { id: 't9', t: 'تمر سكري — 2 كيلو', list: 'shop' },
    { id: 't10', t: 'ماء زمزم', list: 'shop' },
    { id: 't11', t: 'خبز تميس', list: 'shop' },
    { id: 't12', t: 'إضافة تطبيق حجز مواعيد', list: 'ideas' },
    { id: 't13', t: 'بودكاست عن ريادة الأعمال السعودية', list: 'ideas' },
    { id: 't14', t: 'قراءة 24 كتاباً', list: 'goals' },
    { id: 't15', t: 'المشي 10 آلاف خطوة يومياً', list: 'goals' },
    { id: 't16', t: 'زيارة العلا مرتين', list: 'goals' },
    { id: 't17', t: 'تجديد الاشتراك في النادي', list: 'goals', done: true },
    { id: 't18', t: 'حجز تذاكر بوليفارد', list: 'home', done: true },
];
const RemindersApp: React.FC<ScreenProps> = () => {
    const [tasks, setTasks] = useState<Task[]>(INIT_TASKS);
    const [listId, setListId] = useState<string | null>(null);
    const [newTxt, setNewTxt] = useState('');
    const [adding, setAdding] = useState(false);
    const [showDone, setShowDone] = useState(false);
    const [infoOpen, setInfoOpen] = useState(false);
    const [newListOpen, setNewListOpen] = useState(false);
    const [lists, setLists] = useState<RemList[]>(REM_LISTS);
    const toast = useToast();
    const open = tasks.filter(t => !t.done);
    const todayTasks = tasks.filter(t => !t.done && (t.when || '').startsWith('اليوم'));
    const flagged = tasks.filter(t => !t.done && t.flag);
    const list = listId ? lists.find(l => l.id === listId) || null : null;
    const listTasks = listId ? tasks.filter(t => t.list === listId) : [];
    const active = listTasks.filter(t => !t.done);
    const done = listTasks.filter(t => t.done);
    const toggle = (id: string) => setTasks(v => v.map(t => t.id === id ? { ...t, done: !t.done } : t));
    const addTask = () => {
        if (!newTxt.trim() || !listId) { setAdding(false); return; }
        setTasks(v => [{ id: 't' + Date.now(), t: newTxt.trim(), done: false, list: listId }, ...v]);
        setNewTxt(''); setAdding(false);
    };

    if (list) {
        return (
            <div className="aspv-page ap1 light ap1-rem">
                <div className="ap1-rem-nav">
                    <button onClick={() => { setListId(null); setAdding(false); }}><P1Icon n="chev-r" s={22} /><span>القوائم</span></button>
                    <button aria-label="معلومات القائمة" onClick={() => setInfoOpen(true)}><P1Icon n="more" s={21} /></button>
                </div>
                <div className="ap1-rem-listhead">
                    <span className="ap1-rem-bigic" style={{ background: list.c }}><P1Icon n={list.ic} s={26} /></span>
                    <h1 style={{ color: list.c }}>{list.n}</h1>
                    <small>{active.length} مهمة متبقية · {done.length} مكتملة</small>
                </div>
                <div className="ap1-rem-tasks">
                    {active.map(t => (
                        <div key={t.id} className="ap1-rem-task">
                            <button className={`ap1-rem-circle${t.done ? ' is-done' : ''}`} style={{ borderColor: list.c }} onClick={() => toggle(t.id)} aria-label="إكمال">{t.done && <P1Icon n="check" s={12} sw={3} />}</button>
                            <div className="ap1-rem-tasktxt">
                                <b>{t.t}</b>
                                {t.sub && <small>{t.sub}</small>}
                                {(t.when || t.flag) && <span><em style={{ color: t.when?.startsWith('اليوم') ? '#ff3b30' : '#8e8e93' }}>{t.when}</em>{t.flag && <P1Icon n="flag" s={11} style={{ color: '#ff9f0a' }} />}</span>}
                            </div>
                        </div>
                    ))}
                    {adding ? (
                        <div className="ap1-rem-task ap1-rem-adding">
                            <span className="ap1-rem-circle" style={{ borderColor: list.c }} />
                            <input autoFocus value={newTxt} onChange={e => setNewTxt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addTask(); }} onBlur={addTask} placeholder="تذكير جديد" />
                        </div>
                    ) : (
                        <button className="ap1-rem-add" onClick={() => setAdding(true)}><span className="ap1-rem-plus">+</span><span>تذكير جديد</span></button>
                    )}
                    {done.length > 0 && (
                        <button className="ap1-rem-donehead" onClick={() => setShowDone(v => !v)}><span>{showDone ? 'إخفاء' : 'إظهار'} المكتملة ({done.length})</span><P1Icon n={showDone ? 'chev-u' : 'chev-d'} s={14} /></button>
                    )}
                    {showDone && done.map(t => (
                        <div key={t.id} className="ap1-rem-task is-done">
                            <button className="ap1-rem-circle is-done" style={{ background: list.c, borderColor: list.c }} onClick={() => toggle(t.id)}><P1Icon n="check" s={12} sw={3} /></button>
                            <div className="ap1-rem-tasktxt"><b>{t.t}</b></div>
                        </div>
                    ))}
                </div>
                {infoOpen && (
                    <P1Sheet onClose={() => setInfoOpen(false)} title="تفاصيل القائمة">
                        <div className="ap1-group" style={{ margin: '0 16px 12px' }}>
                            <div className="ap1-row"><span className="ap1-row-ic" style={{ background: list.c }}><P1Icon n={list.ic} s={16} /></span><div className="ap1-row-main"><b>الاسم</b></div><span className="ap1-row-val">{list.n}</span></div>
                            <div className="ap1-row"><span className="ap1-row-ic" style={{ background: '#8e8e93' }}><P1Icon n="list" s={16} /></span><div className="ap1-row-main"><b>اللون</b></div><span className="ap1-rem-colors">{[list.c, '#ff9f0a', '#30d158', '#0a84ff', '#bf5af2', '#ff3b30'].map(c => <i key={c} style={{ background: c }} />)}</span></div>
                            <div className="ap1-row"><span className="ap1-row-ic" style={{ background: '#8e8e93' }}><P1Icon n="bell" s={16} /></span><div className="ap1-row-main"><b>الإشعارات</b><small>في وقت الاستحقاق</small></div><span className="ap1-row-val">مفعّلة</span></div>
                        </div>
                        <div className="ap1-sheet-pad"><button className="ap1-btn-danger" onClick={() => { setTasks(v => v.filter(t => t.list !== list.id)); setLists(v => v.filter(l => l.id !== list.id)); setListId(null); setInfoOpen(false); toast.show('تم حذف القائمة'); }}>حذف القائمة</button></div>
                    </P1Sheet>
                )}
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-rem">
            <div className="ap1-head">
                <h1 className="ap1-h1">القوائم</h1>
                <div className="ap1-head-tools">
                    <button className="ap1-icbtn" aria-label="إضافة قائمة" onClick={() => setNewListOpen(true)}><P1Icon n="plus" s={21} /></button>
                    <P1Avatar name="أ" from="#ffb347" to="#ff6a3d" size={34} />
                </div>
            </div>
            <div className="ap1-rem-smart">
                <button className="ap1-rem-smcard" onClick={() => { setListId('work'); }}><span style={{ background: '#0a84ff' }}><P1Icon n="calendar" s={19} /></span><div><small>اليوم</small><b className="num">{todayTasks.length || 2}</b></div><em>اليوم</em></button>
                <button className="ap1-rem-smcard" onClick={() => { setListId('home'); }}><span style={{ background: '#ff3b30' }}><P1Icon n="clock" s={19} /></span><div><small>المجدولة</small><b className="num">{tasks.filter(t => !t.done && t.when).length}</b></div><em>الكل</em></button>
                <button className="ap1-rem-smcard" onClick={() => { setListId('shop'); }}><span style={{ background: '#30d158' }}><P1Icon n="list" s={19} /></span><div><small>الكل</small><b className="num">{open.length}</b></div><em>الكل</em></button>
                <button className="ap1-rem-smcard" onClick={() => { setListId('ideas'); }}><span style={{ background: '#ff9f0a' }}><P1Icon n="flag" s={19} /></span><div><small>الأعلام</small><b className="num">{flagged.length}</b></div><em>الكل</em></button>
            </div>
            <div className="ap1-rem-title"><b>قوائمي</b></div>
            <div className="ap1-rem-lists">
                {lists.map(l => {
                    const cnt = tasks.filter(t => t.list === l.id && !t.done).length;
                    return (
                        <button key={l.id} className="ap1-rem-lrow" onClick={() => setListId(l.id)}>
                            <span className="ap1-rem-bigic" style={{ background: l.c }}><P1Icon n={l.ic} s={19} /></span>
                            <b>{l.n}</b>
                            <span className="ap1-rem-lcnt num">{cnt}</span>
                            <P1Icon n="chev-l" s={15} className="ap1-chevr" />
                        </button>
                    );
                })}
            </div>
            <p className="ap1-rem-foot">تتم مزامنة التذكيرات مع iCloud عبر أجهزتك.</p>
            {newListOpen && (
                <P1Sheet onClose={() => setNewListOpen(false)} title="قائمة جديدة">
                    <div className="ap1-rem-newl">
                        {[['سفر', '#5ac8fa', 'globe'], ['كتب', '#5e5ce6', 'library'], ['صحة', '#ff375f', 'heart']].map(([n, c, ic]) => (
                            <button key={n} onClick={() => { const id = 'l' + Date.now(); setLists(v => [...v, { id, n, c, ic }]); setNewListOpen(false); setListId(id); }}><span style={{ background: c }}><P1Icon n={ic} s={16} /></span><b>{n}</b><P1Icon n="plus" s={16} /></button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

/* =====================================================================
   MAIL — البريد: تصنيفات • قائمة • قراءة • إنشاء
   ===================================================================== */
type MailCat = 'primary' | 'transactions' | 'updates' | 'promotions';
type Mail = { id: string; from: string; email: string; subj: string; prev: string; body: string[]; time: string; cat: MailCat; unread?: boolean; color: string; initials: string; attach?: string; starred?: boolean; invoice?: { item: string; sub: string; vat: string; total: string; no: string } };
const MAILS: Mail[] = [
    { id: 'm1', from: 'Apple', email: 'no_reply@email.apple.com', subj: 'إيصالك من Apple', prev: 'شكراً لاشتراكك في iCloud+ 200 غ.ب. إليك تفاصيل الفاتورة...', time: '9:41 ص', cat: 'transactions', unread: true, color: '#1c1c1e', initials: 'A', attach: 'إيصال.pdf', invoice: { item: 'iCloud+ 200 غ.ب.', sub: '36.51 ر.س', vat: '5.48 ر.س', total: '41.99 ر.س', no: 'KSA-2026-8841203' }, body: ['أبو سعد العزيز،', 'شكراً لاشتراكك في iCloud+ بسعة 200 غ.ب. تم تجديد اشتراكك الشهري بنجاح، وتمت محاسبة العملية على طريقة الدفع المسجلة لديك.', 'يمكنك إدارة اشتراكك في أي وقت من الإعدادات ← اسمك ← الاشتراكات. جميع الأسعار تشمل ضريبة القيمة المضافة 15% المطبقة في المملكة العربية السعودية.'] },
    { id: 'm2', from: 'stc pay', email: 'notifications@stcpay.com.sa', subj: 'تمت عملية دفع بنجاح', prev: 'تم خصم 148.50 ر.س من محفظتك مقابل عملية شراء لدى...', time: '8:22 ص', cat: 'transactions', unread: true, color: '#4f008c', initials: 'stc', body: ['مرحباً أبو سعد،', 'تمت عملية دفع بنجاح بمبلغ 148.50 ر.س لدى متجر جرير — فرع الرياض بارك.', 'رقم العملية: STC-4471-90210', 'رصيد المحفظة بعد العملية: 3,215.40 ر.س', 'شكراً لاستخدامك stc pay.'] },
    { id: 'm3', from: 'مصرف الراجحي', email: 'alerts@alrajhibank.com.sa', subj: 'كشف حسابك الشهري — نوفمبر 2026', prev: 'إليك ملخص حسابك الجاري المنتهي بالرقم 4471 لهذا الشهر...', time: 'أمس', cat: 'transactions', color: '#0b5d3b', initials: 'ر', attach: 'كشف-نوفمبر.pdf', body: ['عميلنا العزيز أبو سعد،', 'إليك ملخص حسابك الجاري المنتهي بالرقم 4471 عن شهر نوفمبر 2026:', 'الرصيد الافتتاحي: 18,420.00 ر.س\nإجمالي الإيداعات: 16,500.00 ر.س\nإجمالي السحوبات: 14,120.75 ر.س\nالرصيد الختامي: 20,799.25 ر.س', 'للاستفسار اتصل بخدمة العملاء على 8001245555.'] },
    { id: 'm4', from: 'أبشر', email: 'service@absher.sa', subj: 'تم إصدار هويتك الوطنية — تم بنجاح', prev: 'نحيطك علماً بأنه تم تجديد بطاقة الهوية الوطنية بنجاح...', time: 'أمس', cat: 'updates', color: '#1b7a3d', initials: 'أ', body: ['عزيزي المستفيد،', 'نحيطك علماً بأنه تم تجديد بطاقة الهوية الوطنية بنجاح.', 'رقم الطلب: ABS-2026-330912', 'يرجى مراجعة مركز الأحوال المدنية القريب منك لاستلام البطاقة خلال 30 يوماً.'] },
    { id: 'm5', from: 'البريد السعودي | سبل', email: 'track@sp.com.sa', subj: 'شحنتك رقم SP-882341 قادمة إليك', prev: 'شحنتك في مركز الرياض الرئيسي، ومن المتوقع وصولها اليوم...', time: 'أمس', cat: 'updates', unread: true, color: '#0a84ff', initials: 'س', body: ['مرحباً أبو سعد،', 'شحنتك رقم SP-882341-KSA في الطريق إليك عبر البريد السعودي (سبل).', 'الحالة: قيد التوصيل — فرع حي الياسمين', 'التوصيل المتوقع: اليوم قبل 6:00 م', 'ملاحظة: يرجى تجهيز رمز الاستلام المكون من 4 أرقام.'] },
    { id: 'm6', from: 'HungerStation', email: 'orders@hungerstation.com', subj: 'طلبك في الطريق إليك', prev: 'مندوبنا أحمد استلم طلبك من مطعم نجد Village...', time: 'أمس', cat: 'transactions', color: '#ff5a1f', initials: 'H', body: ['أبو سعد،', 'طلبك رقم HS-773102 في الطريق إليك!', 'المطعم: نجد Village — حي الياسمين', 'الطلب: كبسة لحم وسط + حمص + سلطة + لترين لبن', 'الإجمالي: 96.00 ر.س (مدفوع عبر مدى)', 'الوصول المتوقع: 2:10 م'] },
    { id: 'm7', from: 'جرير', email: 'orders@jarir.com', subj: 'تم شحن طلبك رقم 558912', prev: 'يسرنا إخبارك بأنه تم شحن طلبك: AirPods Pro 3...', time: 'الثلاثاء', cat: 'updates', color: '#e2231a', initials: 'ج', body: ['عزيزي العميل أبو سعد،', 'تم شحن طلبك رقم 558912.', 'المنتجات: AirPods Pro 3 + حافظة شحن مغناطيسية', 'شركة الشحن: أرامكس — بوليصة 4471 8892 01', 'التوصيل المتوقع: الخميس القادم إلى حي الملقا، الرياض.'] },
    { id: 'm8', from: 'جامعة الملك سعود', email: 'admission@ksu.edu.sa', subj: 'جدول الاختبارات النهائية — الفصل الأول', prev: 'نرفق لكم الجدول الزمني للاختبارات النهائية للفصل الدراسي...', time: 'الاثنين', cat: 'updates', color: '#0a5aa8', initials: 'ك', attach: 'الجدول.pdf', body: ['الطالب العزيز،', 'نرفق لكم جدول الاختبارات النهائية للفصل الدراسي الأول 2026/2027.', 'تبدأ الاختبارات يوم الأحد 11 رجب 1448 هـ الموافق 20 ديسمبر 2026 في المدينة الجامعية بالدرعية.', 'مع تمنياتنا لكم بالتوفيق.'] },
    { id: 'm9', from: 'طيران ناس', email: 'offers@flynas.com', subj: 'خصم 30% على رحلات العلا — لفترة محدودة', prev: 'اكتشف جمال العلا مع عروض ناس الخاصة، احجز الآن...', time: 'الاثنين', cat: 'promotions', color: '#8e44ad', initials: 'ن', body: ['أهلاً بأبو سعد،', 'عيش تجربة استثنائية في العلا مع خصم 30% على الرحلات الداخلية.', 'احجز قبل 31 ديسمبر 2026 للسفر حتى 28 فبراير 2027 باستخدام الرمز: ALULA30.', 'الأسعار تبدأ من 199 ر.س للاتجاه الواحد بما فيها الضرائب.'] },
    { id: 'm10', from: 'نون', email: 'deals@noon.com', subj: 'عروض نهاية الأسبوع وصلت', prev: 'تخفيضات حتى 70% على الإلكترونيات والأجهزة المنزلية...', time: 'الأحد', cat: 'promotions', color: '#ffd60a', initials: 'ن', body: ['مرحباً أبو سعد،', 'عروض نهاية الأسبوع وصلت! خصومات تصل إلى 70% على الإلكترونيات والأجهزة المنزلية.', 'استخدم رمز: WEEKEND10 للحصول على خصم إضافي 10%.', 'توصيل مجاني للطلبات فوق 99 ر.س — التوصيل السريع متاح في الرياض.'] },
    { id: 'm11', from: 'أرامكو السعودية', email: 'newsletter@aramco.com', subj: 'نشرة أرامكو: تقنيات الطاقة النظيفة', prev: 'تعرّف على أحدث مشاريع التقاط الكربون وإنتاج الهيدروجين...', time: 'السبت', cat: 'primary', color: '#007a3d', initials: 'أ', body: ['عزيزي القارئ،', 'في هذا العدد من نشرة أرامكو: توسعات مشاريع التقاط الكربون واستخدامه وتخزينه، ومستجدات إنتاج الهيدروجين الأزرق في المملكة.', 'قراءة ممتعة.'] },
    { id: 'm12', from: 'طيران ناس', email: 'offers@flynas.com', subj: 'تأكيد حجز رحلتك إلى العلا', prev: 'تم تأكيد حجزك على الرحلة XY 142 الرياض ← العلا...', time: 'الجمعة', cat: 'primary', color: '#8e44ad', initials: 'ن', attach: 'تذكرة-السفر.pdf', body: ['أبو سعد،', 'تم تأكيد حجزك بنجاح!', 'رقم الحجز: N9K4PQ', 'الرحلة: XY 142 — الرياض (RUH) ← العلا (ULH)', 'التاريخ: الخميس 7 يناير 2027 · الانطلاق 8:30 ص · الوصول 10:15 ص', 'يرجى إحضار الهوية الوطنية عند تسجيل الوصول.'] },
    { id: 'm13', from: 'تمارا', email: 'no-reply@tamara.co', subj: 'جدول أقساطك القادم', prev: 'قسطك الثاني بمبلغ 233.00 ر.س مستحق في 5 يناير...', time: 'الخميس', cat: 'transactions', color: '#ffb300', initials: 'ت', body: ['أبو سعد،', 'قسطك الثاني بمبلغ 233.00 ر.س مستحق في 5 يناير 2027 مقابل طلبك لدى متجر إلكترونيات.', 'يمكنك الدفع من تطبيق تمارا أو عبر الرابط في الرسالة. تأكد من توفر الرصيد قبل تاريخ الاستحقاق.'] },
    { id: 'm14', from: 'LinkedIn', email: 'messages-noreply@linkedin.com', subj: 'أبو سعد، لديك 3 رسائل جديدة', prev: 'مهتم بفرص عمل جديدة في الرياض؟ إليك ما فاتك...', time: 'الأربعاء', cat: 'promotions', color: '#0a66c2', initials: 'in', body: ['أبو سعد،', 'لديك 3 رسائل جديدة من مسؤولي التوظيف.', 'فرص جديدة في الرياض: Senior Frontend Engineer، Product Designer، Tech Lead.', 'افتح التطبيق للرد.'] },
];
const CATS: [MailCat, string][] = [['primary', 'الرئيسية'], ['transactions', 'المعاملات'], ['updates', 'التحديثات'], ['promotions', 'التسويق']];

const MailApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [mails, setMails] = useState<Mail[]>(MAILS);
    const [tab, setTab] = useState<'inbox' | 'vip' | 'sent' | 'drafts'>('inbox');
    const [cat, setCat] = useState<MailCat>('primary');
    const [openId, setOpenId] = useState<string | null>(null);
    const [stars, setStars] = useState<Record<string, boolean>>({ m3: true });
    const [q, setQ] = useState('');
    const [compose, setCompose] = useState(false);
    const [draft, setDraft] = useState({ to: '', subj: '', body: '' });
    const [sent, setSent] = useState<Mail[]>([]);
    const [mailFilter, setMailFilter] = useState<'all' | 'unread' | 'attach'>('all');
    const [attachName, setAttachName] = useState('');
    const toast = useToast();
    const openMail = mails.find(m => m.id === openId) || null;
    const inbox = mails.filter(m => m.cat === cat);
    const list = inbox.filter(m => (!q.trim() || (m.from + m.subj + m.prev).includes(q.trim())) && (mailFilter === 'all' || (mailFilter === 'unread' ? m.unread : !!m.attach)));
    const cycleFilter = () => {
        const next = mailFilter === 'all' ? 'unread' : mailFilter === 'unread' ? 'attach' : 'all';
        setMailFilter(next);
        toast.show(next === 'all' ? 'عرض جميع الرسائل' : next === 'unread' ? 'عرض غير المقروءة فقط' : 'عرض الرسائل المرفقات فقط');
    };
    const replyTo = (m: Mail) => { setCompose(true); setDraft({ to: m.email, subj: 'رد: ' + m.subj, body: '\n\n—\nأبو سعد' }); setOpenId(null); };
    const unread = mails.filter(m => m.unread).length;
    const open = (m: Mail) => { setOpenId(m.id); if (m.unread) setMails(v => v.map(x => x.id === m.id ? { ...x, unread: false } : x)); };
    const del = (id: string) => { setMails(v => v.filter(m => m.id !== id)); setOpenId(null); toast.show('تم حذف الرسالة'); };
    const arch = (id: string) => { setMails(v => v.filter(m => m.id !== id)); setOpenId(null); toast.show('تمت أرشفة الرسالة'); };
    const sendIt = () => {
        if (!draft.to.trim() || !draft.subj.trim()) { toast.show('أكمل المرسل إليه والموضوع'); return; }
        setSent(v => [{ id: 's' + Date.now(), from: 'أبو سعد', email: 'abusaad@icloud.com', subj: draft.subj, prev: draft.body.slice(0, 80), body: [draft.body], time: rTime(now) + ' م', cat: 'primary', color: '#0a84ff', initials: 'أ' }, ...v]);
        setDraft({ to: '', subj: '', body: '' }); setCompose(false); toast.show('تم إرسال الرسالة');
    };
    const tabList: [typeof tab, string, string][] = [['inbox', 'صندوق الوارد', 'archive'], ['vip', 'المهمة', 'star'], ['sent', 'المرسل', 'send'], ['drafts', 'المسودات', 'compose']];

    if (openMail) {
        return (
            <div className="aspv-page ap1 light ap1-mail">
                <div className="ap1-mail-nav">
                    <button onClick={() => setOpenId(null)}><P1Icon n="chev-r" s={22} /><span>البريد</span></button>
                    <div className="ap1-mail-navtools">
                        <button aria-label="أرشفة" onClick={() => arch(openMail.id)}><P1Icon n="archive" s={19} /></button>
                        <button aria-label="حذف" onClick={() => del(openMail.id)}><P1Icon n="trash" s={19} /></button>
                        <button aria-label="تمييز بنجمة" className={stars[openMail.id] ? 'is-star' : ''} onClick={() => setStars(v => ({ ...v, [openMail.id]: !v[openMail.id] }))}><P1Icon n="star" s={19} filled={!!stars[openMail.id]} /></button>
                        <button aria-label="رد" onClick={() => replyTo(openMail)}><P1Icon n="reply" s={19} /></button>
                    </div>
                </div>
                <div className="ap1-mail-read">
                    <div className="ap1-mail-readhead">
                        <P1Avatar name={openMail.initials} from={openMail.color} to={openMail.color} size={40} />
                        <div><b>{openMail.from}</b><small>إلى: أنا</small></div>
                        <span className="num ltr">{openMail.time}</span>
                    </div>
                    <h2>{openMail.subj}</h2>
                    {openMail.body.map((p, i) => <p key={i}>{p}</p>)}
                    {openMail.invoice && (
                        <div className="ap1-mail-invoice">
                            <div className="ap1-mail-invoice-top"><div><small>فاتورة Apple</small><b>إيصال ضريبي مبسط</b></div><span>رقم {openMail.invoice.no}</span></div>
                            <div className="ap1-mail-invoice-row"><span>iCloud+ 200 غ.ب. — اشتراك شهري</span><b className="num ltr">{openMail.invoice.sub}</b></div>
                            <div className="ap1-mail-invoice-row"><span>ضريبة القيمة المضافة (15%)</span><b className="num ltr">{openMail.invoice.vat}</b></div>
                            <div className="ap1-mail-invoice-row is-total"><span>الإجمالي</span><b className="num ltr">{openMail.invoice.total}</b></div>
                            <div className="ap1-mail-invoice-foot"><span>الرقم الضريبي: 300123456789003</span><b>SAR</b></div>
                        </div>
                    )}
                    {openMail.attach && !openMail.invoice && (
                        <div className="ap1-mail-attach"><span><P1Icon n="archive" s={19} /></span><div><b>{openMail.attach}</b><small>PDF · 248 كيلوبايت</small></div><P1Icon n="download" s={18} /></div>
                    )}
                    <div className="ap1-mail-readfoot">
                        <button onClick={() => { setCompose(true); setDraft({ to: openMail.email, subj: 'رد: ' + openMail.subj, body: '\n\n—\nأبو سعد' }); setOpenId(null); }}><P1Icon n="reply" s={17} /><span>رد</span></button>
                        <button onClick={() => { setCompose(true); setDraft({ to: openMail.email, subj: 'إعادة توجيه: ' + openMail.subj, body: '\n\n—\nأبو سعد' }); setOpenId(null); }}><P1Icon n="share" s={17} /><span>تحويل</span></button>
                        <button onClick={() => toast.show('تم وضع علامة على الرسالة')}><P1Icon n="flag" s={17} /><span>بيانات</span></button>
                    </div>
                </div>
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    if (compose) {
        return (
            <div className="aspv-page ap1 light ap1-mail">
                <div className="ap1-mail-nav">
                    <button onClick={() => setCompose(false)}><P1Icon n="chev-r" s={22} /><span>إلغاء</span></button>
                    <b>رسالة جديدة</b>
                    <button className="ap1-mail-sendbtn" onClick={sendIt}><P1Icon n="send" s={18} /><span>إرسال</span></button>
                </div>
                <div className="ap1-mail-compose">
                    <label><small>إلى:</small><input value={draft.to} onChange={e => setDraft(v => ({ ...v, to: e.target.value }))} placeholder="البريد الإلكتروني" dir="ltr" /></label>
                    <label><small>نسخة إلى / مخفية:</small><span style={{ color: '#8e8e93', fontSize: 13 }}>Cc/Bcc</span></label>
                    <label><small>الموضوع:</small><input value={draft.subj} onChange={e => setDraft(v => ({ ...v, subj: e.target.value }))} placeholder="الموضوع" /></label>
                    <label><small>من:</small><span className="ltr" style={{ color: '#8e8e93', fontSize: 12.5 }}>abusaad@icloud.com</span></label>
                    <textarea value={draft.body} onChange={e => setDraft(v => ({ ...v, body: e.target.value }))} placeholder="اكتب رسالتك هنا..." />
                    {attachName && <div className="ap1-mail-attach" style={{ margin: '0 16px 8px' }} onClick={() => { setAttachName(''); toast.show('تم إزالة المرفق'); }}><span><P1Icon n="paperclip" s={17} /></span><div><b>{attachName}</b><small>مرفق · اضغط للإزالة</small></div><P1Icon n="x" s={16} /></div>}
                </div>
                <div className="ap1-mail-composetools">
                    <button aria-label="مرفق" onClick={() => { setAttachName('مستند.pdf'); toast.show('تم إرفاق مستند.pdf'); }}><P1Icon n="paperclip" s={19} /></button>
                    <button aria-label="صورة" onClick={() => { setDraft(v => ({ ...v, body: v.body + (v.body ? '\n' : '') + '[صورة مرفقة]' })); toast.show('تم إدراج صورة'); }}><P1Icon n="camera" s={19} /></button>
                    <button aria-label="تنسيق" onClick={() => { setDraft(v => ({ ...v, body: v.body + (v.body ? '\n' : '') + '**نص عريض**' })); toast.show('تم إدراج تنسيق'); }}><P1Icon n="markup" s={19} /></button>
                    <span style={{ flex: 1 }} />
                    <button aria-label="حذف المسودة" onClick={() => { setDraft({ to: '', subj: '', body: '' }); setAttachName(''); setCompose(false); toast.show('تم حذف المسودة'); }}><P1Icon n="trash" s={19} /></button>
                </div>
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-mail">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <div><span className="ap1-date">{unread} رسالة غير مقروءة</span><h1 className="ap1-h1">البريد</h1></div>
                <div className="ap1-head-tools"><button className="ap1-icbtn" aria-label="بحث" onClick={() => setQ(v => v ? '' : ' ')}><P1Icon n="search" s={21} /></button><button className="ap1-icbtn" aria-label="تصفية" onClick={cycleFilter} style={mailFilter !== 'all' ? { background: 'rgba(10,132,255,.16)', color: '#0a84ff' } : undefined}><P1Icon n="filter" s={20} /></button></div>
            </div>
            <div className="ap1-mail-tabs">{CATS.map(([k, l]) => <button key={k} className={cat === k ? 'is-on' : ''} onClick={() => setCat(k)}>{l}{k === 'primary' && unread > 0 && <i className="num">{mails.filter(m => m.cat === 'primary' && m.unread).length || ''}</i>}</button>)}</div>
            {q !== '' && <div className="ap1-search"><P1Icon n="search" s={16} /><input autoFocus value={q.trim()} onChange={e => setQ(e.target.value || ' ')} placeholder="بحث في البريد" /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>}
            {q === '' && tab === 'inbox' && (
                <>
                    {list.map((m, idx) => (
                        <React.Fragment key={m.id}>
                            {idx === 0 && <div className="ap1-mail-day"><span>اليوم</span><b>{mails.filter(x => x.time.includes('ص')).length} رسائل</b></div>}
                            <div className={`ap1-mail-row${m.unread ? ' is-unread' : ''}`} role="button" onClick={() => open(m)}>
                                {m.unread ? <i className="ap1-mail-unread" /> : <span className="ap1-mail-dotspace" />}
                                <div className="ap1-mail-rowmain">
                                    <div><b>{m.from}</b><span className="num ltr">{m.time}</span></div>
                                    <p className="ap1-mail-subj">{m.subj}</p>
                                    <small>{m.prev}</small>
                                </div>
                                <div className="ap1-mail-rowattrs">
                                    {m.attach && <P1Icon n="paperclip" s={13} />}
                                    {stars[m.id] && <P1Icon n="star" s={13} filled style={{ color: '#ffcc00' }} />}
                                    <P1Icon n="chev-l" s={14} className="ap1-chevr" />
                                </div>
                            </div>
                        </React.Fragment>
                    ))}
                    {list.length === 0 && <div className="ap1-note-empty">لا توجد رسائل في هذا التصنيف</div>}
                </>
            )}
            {q === '' && tab !== 'inbox' && (
                <div className="ap1-mail-alt">
                    {tab === 'sent' && (sent.length === 0 ? <div className="ap1-note-empty">لا توجد رسائل مرسلة بعد</div> : sent.map(s => <div key={s.id} className="ap1-mail-row"><span className="ap1-mail-dotspace" /><div className="ap1-mail-rowmain"><div><b>إلى: {s.subj}</b><span>{s.time}</span></div><p className="ap1-mail-subj">{s.subj}</p><small>{s.prev}</small></div><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>))}
                    {tab === 'vip' && <div className="ap1-mail-altnote"><P1Icon n="star" s={30} /><b>المهمة</b><small>أضف جهات اتصال إلى قائمة VIP لتظهر رسائلها هنا.</small></div>}
                    {tab === 'drafts' && (draft.to || draft.subj || draft.body ? <button className="ap1-mail-row" onClick={() => setCompose(true)}><span className="ap1-mail-dotspace" /><div className="ap1-mail-rowmain"><div><b>مسودة</b><span>الآن</span></div><p className="ap1-mail-subj">{draft.subj || '(بدون موضوع)'}</p><small>{draft.body || draft.to || 'مسودة فارغة'}</small></div></button> : <div className="ap1-mail-altnote"><P1Icon n="compose" s={30} /><b>لا توجد مسودات</b><small>اضغط على زر الإنشاء لكتابة رسالة جديدة.</small></div>)}
                </div>
            )}
            <div className="ap1-mail-bottom">
                <span>{mails.length} رسالة · آخر تحديث {rTime(now)} م</span>
                <button aria-label="تصفية" onClick={cycleFilter}><P1Icon n="filter" s={18} /></button>
                <button aria-label="مسح" onClick={() => { setMails(v => v.map(m => ({ ...m, unread: false }))); toast.show('تم تحديد الكل كمقروء'); }}><P1Icon n="check" s={18} /></button>
                <button className="ap1-mail-composebtn" aria-label="إنشاء رسالة" onClick={() => setCompose(true)}><P1Icon n="compose" s={21} /></button>
            </div>
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

export { NotesApp, RemindersApp, MailApp };
