import React, { useEffect, useState } from 'react';
import { ScreenProps, Ico, Av, BottomNav, Ph, Stars } from './AppScreens';
import { StcPayGlyph, TabbyGlyph, HarajGlyph, AqarGlyph } from './ExtraIcons';
import { ShazamGlyph, CanvaGlyph } from './AppleIcons';
import { AppIcon } from './apps';

const fmtRiyadh = (d: Date, opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', ...opt }).format(d);
const hijri = (d: Date) => new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'long', year: 'numeric' }).format(d);

/* =====================================================================
   BOOKS
   ===================================================================== */
const BooksScreen: React.FC<ScreenProps> = ({ app }) => {
    const [tab, setTab] = useState<'reading' | 'library' | 'bookstore'>('reading');
    const [prog, setProg] = useState(64);
    const covers = [
        { t: 'ظلال الرياض', a: 'سلمان العتيبي', g: 'linear-gradient(145deg,#0b132b,#1c2541 45%,#e63946)', e: '🌆', p: 64 },
        { t: 'رحلة إلى الشمال', a: 'نورة الحربي', g: 'linear-gradient(145deg,#1b4332,#2d6a4f 50%,#d8f3dc)', e: '🏔️', p: 22 },
        { t: 'فن التركيز', a: 'خالد الدوسري', g: 'linear-gradient(145deg,#3c096c,#7b2cbf 50%,#ff9e00)', e: '🧠', p: 0 },
        { t: 'حكايات البحر', a: 'ليلى الزهراني', g: 'linear-gradient(145deg,#023e8a,#0077b6 50%,#90e0ef)', e: '🌊', p: 0 },
        { t: 'طريق الحرير', a: 'فهد القحطاني', g: 'linear-gradient(145deg,#582f0e,#936639 50%,#ffb703)', e: '🐫', p: 0 },
        { t: 'ليل طويل', a: 'ريم العمري', g: 'linear-gradient(145deg,#10002b,#3c096c 55%,#e0aaff)', e: '🌙', p: 0 },
    ];
    const cur = covers[0];
    return (
        <div className="aspv-page" style={{ background: '#f8f4ec', color: '#1c1c1e' }}>
            <div className="aspv-bk-top" style={{ paddingTop: 56 }}>
                <div><small>مكتبتك</small><h1>Books</h1></div>
                <span><Ico n="search" s={21} /><Av name="AS" size={34} from="#ff9500" to="#ff375f" /></span>
            </div>
            <div className="aspv-bk-tabs">{([['reading', 'أقرأ الآن'], ['library', 'المكتبة'], ['bookstore', 'المتجر']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
            {tab === 'reading' && (
                <>
                    <div className="aspv-bk-hero">
                        <Ph g={cur.g} className="aspv-bk-cover"><span>{cur.e}</span><b>{cur.t}</b><small>{cur.a}</small></Ph>
                        <div className="aspv-bk-hero-info">
                            <small>أقرأ الآن</small><h2>{cur.t}</h2><p>{cur.a}</p>
                            <div className="aspv-bk-prog"><i style={{ width: `${prog}%`, background: '#c96a1b' }} /></div>
                            <div className="aspv-bk-prog-meta"><span>الصفحة 146 من 228</span><b>{prog}%</b></div>
                            <div className="aspv-bk-btns"><button style={{ background: '#c96a1b', color: '#fff' }} onClick={() => setProg(p => Math.min(100, p + 4))}><Ico n="play" s={14} /> تابع القراءة</button><button><Ico n="bookmark" s={17} /></button></div>
                        </div>
                    </div>
                    <div className="aspv-bk-sec"><b>مقتطف من الكتاب</b></div>
                    <div className="aspv-bk-quote">«المدينة لا تنام، لكنها تحلم. وفي كل شارع حكاية تنتظر من يرويها…»<small>الفصل السابع · ص 146</small></div>
                    <div className="aspv-bk-goal"><div><small>هدف القراءة اليومي</small><b>18 من 30 دقيقة</b></div><div className="aspv-bk-prog"><i style={{ width: '60%', background: '#c96a1b' }} /></div></div>
                </>
            )}
            {(tab === 'library' || tab === 'bookstore') && (
                <>
                    <div className="aspv-bk-sec"><b>{tab === 'library' ? 'كتبي' : 'الأكثر قراءة'}</b><span>عرض الكل</span></div>
                    <div className="aspv-bk-grid">
                        {covers.map(c => (
                            <div key={c.t} className="aspv-bk-item">
                                <Ph g={c.g}><span>{c.e}</span></Ph>
                                <b>{c.t}</b><small>{c.a}</small>
                                {tab === 'library' && c.p > 0 && <div className="aspv-bk-mini"><i style={{ width: `${c.p}%`, background: '#c96a1b' }} /></div>}
                                {tab === 'bookstore' && <span className="aspv-bk-price">{['34', '29', '39', '32', '27', '36'][covers.indexOf(c)]} ر.س</span>}
                            </div>
                        ))}
                    </div>
                </>
            )}
            <BottomNav bg="#fff" accent="#c96a1b" items={[{ icon: 'home', label: 'أقرأ الآن', active: true }, { icon: 'grid', label: 'المكتبة' }, { icon: 'bag', label: 'المتجر' }, { icon: 'search', label: 'بحث' }]} />
        </div>
    );
};

/* =====================================================================
   CONTACTS
   ===================================================================== */
const CONTACT_LIST = [
    { n: 'أمل العتيبي', p: '+966 55 221 8890', e: 'amal@iabs.sa', c: ['#ff9966', '#ff5e62'] },
    { n: 'أبو سعد', p: '+966 55 123 4567', e: 'abu@iabs.sa', c: ['#f7971e', '#ffd200'] },
    { n: 'خالد الحربي', p: '+966 50 448 2210', e: 'khaled@iabs.sa', c: ['#43cea2', '#185a9d'] },
    { n: 'راكان القحطاني', p: '+966 53 987 4412', e: 'rakan@kick.com', c: ['#8e2de2', '#4a00e0'] },
    { n: 'سارة الدوسري', p: '+966 56 332 9011', e: 'sara@noon.com', c: ['#f953c6', '#b91d73'] },
    { n: 'فهد الشمري', p: '+966 54 889 0071', e: 'fahad@stc.sa', c: ['#11998e', '#38ef7d'] },
    { n: 'محمد الزهراني', p: '+966 50 221 4432', e: 'mohmd505@gmail.com', c: ['#00b4db', '#0083b0'] },
    { n: 'نورة العنزي', p: '+966 58 119 2032', e: 'noura.design@iabs.sa', c: ['#ff5f9e', '#c9184a'] },
];
const ContactsScreen: React.FC<ScreenProps> = () => {
    const [q, setQ] = useState('');
    const [sel, setSel] = useState<number | null>(null);
    const list = CONTACT_LIST.filter(c => c.n.includes(q) || c.p.includes(q));
    if (sel !== null) {
        const c = CONTACT_LIST[sel];
        return (
            <div className="aspv-page" style={{ background: '#f2f2f7', color: '#111' }}>
                <div className="aspv-ct-detailtop" style={{ paddingTop: 56 }}><button onClick={() => setSel(null)}><Ico n="back" s={22} /><span>جهات الاتصال</span></button><Ico n="edit" s={21} /></div>
                <div className="aspv-ct-hero"><Av name={c.n.slice(0, 2)} size={96} from={c.c[0]} to={c.c[1]} /><h2>{c.n}</h2><p>iABS · الرياض</p><div><button><Ico n="comment" s={20} /><em>رسالة</em></button><button><Ico n="phone" s={20} /><em>اتصال</em></button><button><Ico n="video" s={20} /><em>فيديو</em></button><button><Ico n="mail" s={20} /><em>بريد</em></button></div></div>
                <div className="aspv-ct-detailcard"><div><small>الجوال</small><b>{c.p}</b></div><div><small>البريد الإلكتروني</small><b>{c.e}</b></div><div><small>ملاحظات</small><b>فريق iABS — الرياض</b></div></div>
            </div>
        );
    }
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#111' }}>
            <div className="aspv-ct-top" style={{ paddingTop: 56 }}><h1>جهات الاتصال</h1><span><Ico n="plus" s={22} /><Ico n="more" s={21} /></span></div>
            <div className="aspv-ct-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" /></div>
            <div className="aspv-ct-list">
                {list.map(c => {
                    const i = CONTACT_LIST.indexOf(c);
                    return (
                        <button key={c.n} className="aspv-ct-row" onClick={() => setSel(i)}>
                            <Av name={c.n.slice(0, 2)} size={40} from={c.c[0]} to={c.c[1]} />
                            <div><b>{c.n}</b><small>{c.p}</small></div>
                            <Ico n="chevron" s={16} />
                        </button>
                    );
                })}
                {!list.length && <p style={{ textAlign: 'center', padding: 30, color: '#8e8e93' }}>لا توجد نتائج</p>}
            </div>
            <div className="aspv-ct-index">{['أ', 'خ', 'ر', 'س', 'ف', 'م', 'ن'].map(l => <span key={l}>{l}</span>)}</div>
            <div className="aspv-ct-me"><Av name="AS" size={58} from="#ff9966" to="#ff5e62" ring /><b>بطاقتي</b><small>أبو سعد · iABS</small></div>
        </div>
    );
};

/* =====================================================================
   FIND MY
   ===================================================================== */
const FindMyScreen: React.FC<ScreenProps> = ({ now }) => {
    const [tab, setTab] = useState<'devices' | 'people'>('devices');
    return (
        <div className="aspv-page aspv-fm" style={{ color: '#111' }}>
            <svg className="aspv-fm-map" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs><linearGradient id="fm-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe9df" /><stop offset="1" stopColor="#cfe0d2" /></linearGradient></defs>
                <rect width="390" height="844" fill="url(#fm-bg)" />
                <path d="M-20 260 C 80 220 150 280 220 250 C 300 215 350 250 420 220 L 420 330 C 350 360 290 320 210 350 C 130 380 80 330 -20 370 Z" fill="#a9d6ff" opacity=".85" />
                <path d="M-20 560 C 90 520 170 590 260 550 C 330 520 370 560 420 535 L 420 660 C 340 690 260 640 180 675 C 100 705 40 670 -20 700 Z" fill="#a9d6ff" opacity=".7" />
                <g fill="none" stroke="#fff" strokeLinecap="round">
                    <path d="M40 -10 C 70 140 20 280 80 420 C 120 530 90 680 70 860" strokeWidth="16" />
                    <path d="M-10 170 C 90 150 200 200 290 160 C 340 140 370 160 410 150" strokeWidth="11" />
                    <path d="M280 -10 C 250 90 320 180 290 290 C 260 400 330 470 300 600 C 285 680 320 760 310 860" strokeWidth="14" />
                    <path d="M150 -10 C 140 80 180 160 160 260 C 140 360 200 430 180 540 C 165 630 200 720 185 860" strokeWidth="8" />
                    <path d="M-10 420 C 100 395 170 450 250 420 C 320 395 370 430 410 410" strokeWidth="13" />
                </g>
                <g fill="#bfe6c2" opacity=".8"><ellipse cx="70" cy="120" rx="46" ry="26" /><ellipse cx="330" cy="500" rx="52" ry="32" /><ellipse cx="90" cy="640" rx="44" ry="30" /></g>
                <text x="104" y="176" fontFamily="Tajawal,Arial" fontSize="11" fontWeight="700" fill="#5f6f68">حي النرجس</text>
                <text x="286" y="450" fontFamily="Tajawal,Arial" fontSize="11" fontWeight="700" fill="#5f6f68">طريق الملك فهد</text>
                <text x="40" y="452" fontFamily="Tajawal,Arial" fontSize="11" fontWeight="700" fill="#5f6f68">الرياض</text>
            </svg>
            <div className="aspv-fm-top" style={{ paddingTop: 56 }}><h1>تحديد الموقع</h1><span><Ico n="plus" s={22} /><Ico n="more" s={21} /></span></div>
            <div className="aspv-fm-pins">
                <div className="aspv-fm-pin" style={{ left: '26%', top: '40%' }}><span className="pulse" /><i>📱</i><em>iPhone 18 Pro</em></div>
                <div className="aspv-fm-pin" style={{ left: '62%', top: '30%' }}><span className="pulse p2" /><i>⌚</i><em>Apple Watch</em></div>
                <div className="aspv-fm-pin" style={{ left: '54%', top: '54%' }}><span className="pulse p3" /><i>👩</i><em>نورة</em></div>
                <div className="aspv-fm-pin" style={{ left: '34%', top: '58%' }}><span className="pulse p4" /><i>🧔</i><em>محمد</em></div>
            </div>
            <div className="aspv-fm-me" style={{ bottom: 230 }}><i /></div>
            <div className="aspv-fm-sheet">
                <div className="aspv-map-handle" />
                <div className="aspv-fm-tabs"><button className={tab === 'devices' ? 'is-on' : ''} onClick={() => setTab('devices')}>الأجهزة</button><button className={tab === 'people' ? 'is-on' : ''} onClick={() => setTab('people')}>الأشخاص</button></div>
                <div className="aspv-fm-list">
                    {(tab === 'devices' ? [
                        { n: 'iPhone 18 Pro', s: 'هذا الجهاز · حي النرجس، الرياض', e: '📱', b: '82%', d: 'الآن' },
                        { n: 'Apple Watch Ultra', s: 'معك · الرياض', e: '⌚', b: '64%', d: 'قبل دقيقة' },
                        { n: 'MacBook Pro', s: 'المنزل · حي الياسمين', e: '💻', b: '38%', d: 'قبل 5 د' },
                        { n: 'AirPods Pro', s: 'آخر موقع · استوديو iABS', e: '🎧', b: '—', d: 'أمس' },
                    ] : [
                        { n: 'نورة', s: 'بوليفارد الرياض · قبل 4 د', e: '👩', b: '', d: '4 د' },
                        { n: 'محمد', s: 'حي النرجس · معك', e: '🧔', b: '', d: 'الآن' },
                        { n: 'خالد', s: 'جدة · قبل ساعة', e: '👨', b: '', d: '1 س' },
                    ]).map(d => (
                        <div key={d.n} className="aspv-fm-row"><span>{d.e}</span><div><b>{d.n}</b><small>{d.s}</small></div><div className="aspv-fm-end"><em>{d.d}</em>{d.b && <small>{d.b}</small>}</div></div>
                    ))}
                </div>
            </div>
        </div>
    );
};

/* =====================================================================
   FREEFORM
   ===================================================================== */
const FreeformScreen: React.FC<ScreenProps> = () => {
    const [notes, setNotes] = useState([
        { x: 8, y: 16, w: 150, h: 120, g: '#ffe066', r: -3, t: 'أفكار بث الليلة', e: '💡' },
        { x: 56, y: 42, w: 140, h: 110, g: '#ffb3c7', r: 4, t: 'جوال أبو سعد\nآيفون 18 🚀', e: '' },
        { x: 14, y: 64, w: 118, h: 92, g: '#9bf6ff', r: -5, t: 'لا تنسى\nالقهوة ☕', e: '' },
    ]);
    const [sel, setSel] = useState(0);
    const addNote = () => { const cols = ['#ffe066', '#ffb3c7', '#9bf6ff', '#caffbf', '#ffd6a5', '#bdb2ff']; setNotes(n => [...n, { x: 12 + (n.length * 17) % 48, y: 12 + (n.length * 13) % 56, w: 132, h: 104, g: cols[n.length % cols.length], r: (n.length % 2 ? 3 : -3), t: 'ملاحظة جديدة', e: '📝' }]); setSel(notes.length); };
    return (
        <div className="aspv-page aspv-ff" style={{ background: '#e9e9ee', color: '#111' }}>
            <div className="aspv-ff-canvas">
                <div className="aspv-ff-dots" />
                {notes.map((n, i) => (
                    <div key={i} className="aspv-ff-note" onClick={() => setSel(i)} style={{ left: `${n.x}%`, top: `${n.y}%`, width: n.w, height: n.h, background: n.g, transform: `rotate(${n.r}deg)`, zIndex: sel === i ? 5 : i + 1, boxShadow: sel === i ? '0 10px 22px rgba(0,0,0,.22)' : '0 5px 12px rgba(0,0,0,.12)' }}>
                        {n.e && <span>{n.e}</span>}<p style={{ whiteSpace: 'pre-line' }}>{n.t}</p>
                        {sel === i && <i className="aspv-ff-handle" />}
                    </div>
                ))}
                <svg className="aspv-ff-draw" viewBox="0 0 390 844" aria-hidden="true"><path d="M262 540 C 292 520 310 548 286 562 C 260 576 252 548 282 540 C 318 532 336 560 312 580" fill="none" stroke="#3a86ff" strokeWidth="5" strokeLinecap="round" /></svg>
            </div>
            <div className="aspv-ff-top" style={{ paddingTop: 56 }}>
                <button><Ico n="back" s={21} /><span>اللوحات</span></button>
                <div><b>خطة بث الليلة</b><small>تم التعديل الآن</small></div>
                <span><Ico n="user" s={21} /><Ico n="send" s={20} /></span>
            </div>
            <div className="aspv-ff-tools">
                <button className="is-on"><Ico n="edit" s={20} /></button><button><Ico n="grid" s={20} /></button><button onClick={addNote}><Ico n="plus" s={21} /></button><button><Ico n="folder" s={20} /></button><Ico n="trash" s={20} />
            </div>
        </div>
    );
};

/* =====================================================================
   JOURNAL
   ===================================================================== */
const JournalScreen: React.FC<ScreenProps> = ({ now }) => {
    const [mood, setMood] = useState(1);
    const [writing, setWriting] = useState('');
    const [entries, setEntries] = useState([
        { t: 'يوم لا يُنسى في البث', d: 'أمس · 9:40 م', g: 'linear-gradient(140deg,#ff9a44,#fc6076 55%,#5b247a)', e: '🎥', txt: 'تفاعل الشات كان جنان، وأول ما عرضت جوال أبو سعد…' },
        { t: 'قهوة الصباح', d: 'أمس · 7:15 ص', g: 'linear-gradient(140deg,#b06a3b,#5b1e0f)', e: '☕', txt: 'أفضل فنجان قهوة مختصة هذا الأسبوع ☕' },
    ]);
    const add = () => { if (!writing.trim()) return; setEntries(e => [{ t: writing.trim().slice(0, 34), d: 'الآن', g: 'linear-gradient(140deg,#1e3c72,#2a5298 55%,#00c6ff)', e: ['😊', '🔥', '🙏', '😎', '🤩'][mood], txt: writing.trim() }, ...e]); setWriting(''); };
    return (
        <div className="aspv-page" style={{ background: '#fff7f2', color: '#2b2118' }}>
            <div className="aspv-jr-top" style={{ paddingTop: 56 }}><div><small>{fmtRiyadh(now, { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>يومياتي</h1></div><Av name="AS" size={34} from="#ff5e7a" to="#ff9a44" /></div>
            <div className="aspv-jr-card">
                <small>كيف تشعر اليوم؟</small>
                <div className="aspv-jr-moods">{['😊', '🔥', '🙏', '😎', '🤩'].map((m, i) => <button key={m} className={mood === i ? 'is-on' : ''} onClick={() => setMood(i)}>{m}</button>)}</div>
                <textarea value={writing} onChange={e => setWriting(e.target.value)} placeholder="اكتب عن يومك… وش الشي اللي أسعدك اليوم؟" rows={3} />
                <div className="aspv-jr-foot"><span><Ico n="camera" s={19} /><Ico n="map" s={19} /><Ico n="mic" s={19} /></span><button onClick={add}>حفظ التدوينة</button></div>
            </div>
            <div className="aspv-jr-sec"><b>تدويناتك</b><span>{entries.length} تدوينات</span></div>
            <div className="aspv-jr-list">
                {entries.map(e => (
                    <div key={e.t} className="aspv-jr-entry"><Ph g={e.g}><span>{e.e}</span></Ph><div><small>{e.d}</small><b>{e.t}</b><p>{e.txt}</p></div></div>
                ))}
            </div>
            <BottomNav bg="#fff" accent="#ff5e7a" items={[{ icon: 'home', label: 'اليوميات', active: true }, { icon: 'camera', label: 'لحظاتي' }, { icon: 'search', label: 'تصفح' }, { icon: 'user', label: 'ملفي' }]} />
        </div>
    );
};

/* =====================================================================
   APPLE STORE
   ===================================================================== */
const AppleStoreScreen: React.FC<ScreenProps> = ({ now }) => {
    const [tab, setTab] = useState<'shop' | 'saved' | 'bag'>('shop');
    const [bag, setBag] = useState(0);
    const prods = [
        { n: 'iPhone 18 Pro', d: 'تيتانيوم صحراوي · 256GB', p: '4,999', e: '📱', g: 'linear-gradient(140deg,#2b1a10,#c98b4b 55%,#f7e0c0)', tag: 'جديد' },
        { n: 'Apple Watch Ultra 3', d: 'إطار تيتانيوم · 49 مم', p: '3,299', e: '⌚', g: 'linear-gradient(140deg,#111,#3a3a3c 55%,#ff9f0a)', tag: '' },
        { n: 'MacBook Pro 16"', d: 'شريحة M6 Pro · 1TB', p: '9,499', e: '💻', g: 'linear-gradient(140deg,#0b0b10,#2c2c54 55%,#8e8e93)', tag: '' },
        { n: 'AirPods Pro 3', d: 'عزل ضوضاء تكيفي', p: '999', e: '🎧', g: 'linear-gradient(140deg,#f5f5f7,#d2d2d7)', tag: 'الأكثر مبيعاً' },
        { n: 'iPad Pro 13"', d: 'شريحة M6 · 512GB', p: '5,299', e: '📲', g: 'linear-gradient(140deg,#0a1628,#3a6ea5 60%,#d2e4ff)', tag: '' },
    ];
    return (
        <div className="aspv-page" style={{ background: '#f5f5f7', color: '#1d1d1f' }}>
            <div className="aspv-apst-top" style={{ paddingTop: 56 }}><div><small>متجر Apple</small><h1>Apple Store</h1></div><span><Ico n="search" s={21} /><span className="aspv-cart-ic"><Ico n="bag" s={21} /><i>{bag}</i></span></span></div>
            <div className="aspv-apst-hero">
                <div className="aspv-apst-hero-txt"><span>جديد</span><h2>iPhone 18 Pro</h2><p>تيتانيوم. أداء أسطوري. كاميرا ترى ما لا تراه العين.</p><div><b>ابتداءً من 4,999 ر.س</b><button onClick={() => setBag(b => b + 1)}>أضف إلى الحقيبة</button></div></div>
                <div className="aspv-apst-phone"><div><span>09:41</span><i><b /></i></div></div>
            </div>
            <div className="aspv-apst-services">
                {[['توصيل مجاني', 'لكل الطلبات', '🚚'], ['استبدال جهازك', 'بأفضل قيمة', '🔄'], ['تقسيط بدون فوائد', 'عبر تابي وتمارا', '💳'], ['تركيب وتفعيل', 'في منزلك', '🛠️']].map(([t, s, e]) => <span key={t}><i>{e}</i><b>{t}</b><small>{s}</small></span>)}
            </div>
            <div className="aspv-apst-sec"><b>الأكثر رواجاً</b><span>عرض الكل</span></div>
            <div className="aspv-apst-grid">
                {prods.slice(0, 4).map(p => (
                    <div key={p.n} className="aspv-apst-card"><Ph g={p.g}>{p.tag && <em>{p.tag}</em>}<span>{p.e}</span></Ph><b>{p.n}</b><small>{p.d}</small><div><b>{p.p} ر.س</b><button onClick={() => setBag(b => b + 1)}><Ico n="plus" s={15} /></button></div></div>
                ))}
            </div>
            <div className="aspv-apst-sec"><b>وصلك حديثاً</b></div>
            <div className="aspv-apst-row">{prods.slice(4).map(p => <div key={p.n} className="aspv-apst-strip"><Ph g={p.g}><span>{p.e}</span></Ph><b>{p.n}</b><small>{p.p} ر.س</small></div>)}<div className="aspv-apst-strip"><Ph g="linear-gradient(140deg,#0a84ff,#5e5ce6)"><span>🎧</span></Ph><b>HomePod mini</b><small>449 ر.س</small></div></div>
            <div style={{ height: 86 }} />
            <BottomNav bg="#ffffffd9" accent="#0071e3" items={[{ icon: 'bag', label: 'تسوّق', active: true }, { icon: 'star', label: 'المحفوظة' }, { icon: 'bag', label: `الحقيبة (${bag})` }]} />
        </div>
    );
};

/* =====================================================================
   TRANSLATE
   ===================================================================== */
const DICT: { s: string; a: string; t: string }[] = [
    { s: 'السلام عليكم', a: 'Hello', t: 'مرحباً، كيف حالك اليوم؟' },
    { s: 'كيف الحال؟', a: 'How are you?', t: 'بخير والحمد لله' },
    { s: 'أفضل تطبيقات السعودية 2026', a: 'Best apps in Saudi Arabia 2026', t: 'أفضل تطبيقات السعودية 2026' },
    { s: 'وش رايك بالتصميم الجديد؟', a: "What do you think of the new design?", t: 'التصميم الجديد رهيب 🔥' },
    { s: 'أبغى أطلب قهوة', a: 'I would like to order a coffee', t: 'أريد طلب قهوة، من فضلك' },
];
const TranslateScreen: React.FC<ScreenProps> = ({ app }) => {
    const google = app.id === 'google-translate';
    const [src, setSrc] = useState(0);
    const [text, setText] = useState(DICT[0].t);
    const [swapped, setSwapped] = useState(false);
    const [copied, setCopied] = useState(false);
    const [tab, setTab] = useState<'translate' | 'conversation'>('translate');
    const out = swapped ? DICT[src].a : DICT[src].s;
    const copy = () => { setCopied(true); setTimeout(() => setCopied(false), 1400); };
    return (
        <div className="aspv-page aspv-tr" style={{ background: '#f5f7fb', color: '#1c1c1e' }}>
            <div className="aspv-tr-top" style={{ paddingTop: 56 }}><div><small>{google ? 'Google Translate' : 'ترجمة'}</small><h1>الترجمة</h1></div><Av name="AS" size={34} from="#4285f4" to="#34a853" /></div>
            <div className="aspv-tr-tabs"><button className={tab === 'translate' ? 'is-on' : ''} onClick={() => setTab('translate')}>ترجمة نص</button><button className={tab === 'conversation' ? 'is-on' : ''} onClick={() => setTab('conversation')}>محادثة</button></div>
            <div className="aspv-tr-langs">
                <button style={swapped ? { background: '#e8f0fe', color: '#1a73e8' } : undefined}>العربية</button>
                <button className="aspv-tr-swap" onClick={() => setSwapped(s => !s)}><Ico n="send" s={18} style={{ transform: 'rotate(180deg)' }} /></button>
                <button style={!swapped ? { background: '#e8f0fe', color: '#1a73e8' } : undefined}>الإنجليزية</button>
            </div>
            <div className="aspv-tr-io">
                <div className="aspv-tr-in">
                    <textarea value={text} onChange={e => setText(e.target.value)} rows={3} />
                    <div><Ico n="mic" s={19} /><Ico n="camera" s={19} /><span>{copied ? '✓ تم النسخ' : ''}</span></div>
                </div>
                <div className="aspv-tr-out">
                    <small>الترجمة</small>
                    <h2>{out}</h2>
                    <div><button onClick={copy}><Ico n="file" s={18} /></button><button><Ico n="volume" s={18} /></button><button><Ico n="star" s={18} /></button></div>
                </div>
            </div>
            <div className="aspv-tr-sec"><b>جمل شائعة</b><span>المزيد</span></div>
            <div className="aspv-tr-samples">
                {DICT.map((d, i) => <button key={d.s} className={src === i ? 'is-on' : ''} onClick={() => { setSrc(i); setText(d.t); setSwapped(false); }}><b>{d.s}</b><small>{d.a}</small></button>)}
            </div>
            {tab === 'conversation' && <div className="aspv-tr-conv"><div><small>العربية</small><p>{text}</p></div><div className="me"><small>English</small><p>{out}</p></div><span><Ico n="mic" s={22} /></span></div>}
            <BottomNav bg="#fff" accent={google ? '#1a73e8' : '#0a84ff'} items={[{ icon: 'edit', label: 'ترجمة', active: true }, { icon: 'camera', label: 'الكاميرا' }, { icon: 'comment', label: 'محادثة' }, { icon: 'bookmark', label: 'المحفوظات' }]} />
        </div>
    );
};

/* =====================================================================
   CANVA
   ===================================================================== */
const CanvaScreen: React.FC<ScreenProps> = () => {
    const [cat, setCat] = useState('لك');
    const cats = ['لك', 'إنستقرام', 'ستوري', 'عروض', 'شعارات', 'فيديو', 'بوسترات'];
    const tpls: Record<string, [string, string, string][]> = {
        'لك': [['بوست إنستقرام', 'ملصقات iABS', 'linear-gradient(135deg,#8e2de2,#4a00e0 55%,#ff6ec7)'], ['ستوري بث كيك', 'نيون أخضر', 'linear-gradient(135deg,#031a09,#0f7a1c 55%,#53fc18)'], ['غلاف بودكاست', 'أسلوب حديث', 'linear-gradient(135deg,#f7971e,#ffd200 55%,#ff512f)'], ['شعار متجر', 'بسيط وأنيق', 'linear-gradient(135deg,#00c4cc,#7d2ae8)']],
        'إنستقرام': [['اقتباس يومي', 'خط عربي', 'linear-gradient(135deg,#1e3c72,#2a5298 55%,#00c6ff)'], ['إعلان خصم', 'خصم 50%', 'linear-gradient(135deg,#ff512f,#dd2476)']],
        'ستوري': [['ستوري يومي', 'قاتم أنيق', 'linear-gradient(135deg,#0f2027,#2c5364 55%,#11998e)'], ['عد تنازلي', 'للبث المباشر', 'linear-gradient(135deg,#f953c6,#b91d73)']],
        'عروض': [['عرض تقديمي', 'ريادي', 'linear-gradient(135deg,#232526,#414345 55%,#00c4cc)'], ['تقرير شهري', 'أرقام واضحة', 'linear-gradient(135deg,#11998e,#38ef7d)']],
        'شعارات': [['شعار مطعم', 'عصري', 'linear-gradient(135deg,#ee0979,#ff6a00)'], ['شعار قهوة', 'دافئ', 'linear-gradient(135deg,#3e2723,#8d6e63 60%,#ffcc80)']],
        'فيديو': [['مقدمة يوتيوب', 'جيمنق', 'linear-gradient(135deg,#3a1c71,#d76d77 55%,#ffaf7b)'], ['ريلز منتج', 'سريع', 'linear-gradient(135deg,#000428,#004e92)']],
        'بوسترات': [['بوستر حفلة', 'نيون', 'linear-gradient(135deg,#12002b,#7209b7 55%,#f72585)'], ['بوستر رياضي', 'طاقة', 'linear-gradient(135deg,#0b0b0b,#ff512f)']],
    };
    return (
        <div className="aspv-page" style={{ background: '#17122b', color: '#fff' }}>
            <div className="aspv-cv-top" style={{ paddingTop: 56 }}><div><small>مرحباً أبو سعد 👋</small><h1>Canva</h1></div><span><Ico n="search" s={21} /><Av name="AS" size={34} from="#00c4cc" to="#7d2ae8" /></span></div>
            <div className="aspv-cv-search"><Ico n="search" s={18} /><span>ابحث عن قوالب، صور، عناصر…</span><Ico n="camera" s={18} /></div>
            <div className="aspv-cv-cats">{cats.map(c => <button key={c} className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
            <div className="aspv-cv-sec"><b>قوالب {cat}</b><span>عرض الكل</span></div>
            <div className="aspv-cv-grid">
                {(tpls[cat] || tpls['لك']).map(([t, s, g]) => (
                    <div key={t} className="aspv-cv-card"><Ph g={g}><span>{t}</span><i>{s}</i></Ph><b>{t}</b><small>{s}</small></div>
                ))}
                <button className="aspv-cv-new" onClick={() => setCat(c => cats[(cats.indexOf(c) + 1) % cats.length])}><i><Ico n="plus" s={26} /></i><b>تصميم جديد</b><small>ابدأ من الصفر</small></button>
            </div>
            <div className="aspv-cv-pro"><div><small>Canva Pro</small><b>جرّب 7 أيام مجاناً ✨</b><p>ملايين العناصر والخطوط المميزة</p></div><button>ابدأ الآن</button></div>
            <BottomNav dark bg="#1d1735" accent="#00c4cc" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'grid', label: 'قوالب' }, { icon: 'plus', label: 'إنشاء' }, { icon: 'folder', label: 'مشاريعي' }]} />
        </div>
    );
};

/* =====================================================================
   SHAZAM
   ===================================================================== */
const ShazamScreen: React.FC<ScreenProps> = () => {
    const [listening, setListening] = useState(false);
    const [match, setMatch] = useState<number | null>(null);
    const songs: [string, string, string, string][] = [
        ['طاقة البث', 'iABS · Original Mix', 'linear-gradient(135deg,#00f2fe,#4facfe 55%,#0866ff)', '🎧'],
        ['ليل الرياض', 'DJ ABS', 'linear-gradient(135deg,#f7971e,#ffd200 55%,#ff512f)', '🌃'],
        ['بدون توقف', 'iABS & Friends', 'linear-gradient(135deg,#8e2de2,#4a00e0)', '⚡'],
    ];
    useEffect(() => {
        if (!listening) return;
        const id = setTimeout(() => { setListening(false); setMatch(0); }, 2400);
        return () => clearTimeout(id);
    }, [listening]);
    return (
        <div className="aspv-page aspv-shz" style={{ color: '#fff' }}>
            <div className="aspv-shz-glow" />
            <div className="aspv-shz-top" style={{ paddingTop: 58 }}><b>Shazam</b><span><Ico n="plus" s={22} /><Ico n="more" s={21} /></span></div>
            <div className="aspv-shz-hero">
                {match !== null ? (
                    <div className="aspv-shz-match">
                        <div className="aspv-shz-art" style={{ background: songs[match][2] }}><span>{songs[match][3]}</span><i><Ico n="play" s={20} /></i></div>
                        <small>تم العثور على أغنية</small><h2>{songs[match][0]}</h2><p>{songs[match][1]}</p>
                        <div className="aspv-shz-actions"><button><Ico n="play" s={18} /> استمع</button><button><Ico n="plus" s={18} /></button><button><Ico n="send" s={18} /></button></div>
                    </div>
                ) : (
                    <>
                        <button className={`aspv-shz-btn${listening ? ' is-listening' : ''}`} onClick={() => setListening(l => !l)}><ShazamGlyph /></button>
                        <h2>{listening ? 'جارٍ الاستماع…' : 'اضغط لتحديد الأغنية'}</h2>
                        <p>{listening ? 'قرّب جوالك من مصدر الصوت' : 'Shazam سيتعرّف على الأغنية في ثوانٍ'}</p>
                    </>
                )}
            </div>
            <div className="aspv-shz-auto"><div><Ico n="bell" s={18} /><span>التعرّف التلقائي</span></div><button className="aspv-switch is-on"><i /></button></div>
            <div className="aspv-shz-sec"><b>اكتشفتها مؤخراً</b><span>عرض الكل</span></div>
            <div className="aspv-shz-list">
                {songs.map((s, i) => (
                    <div key={s[0]} className="aspv-shz-row" onClick={() => setMatch(i)}><div className="aspv-shz-thumb" style={{ background: s[2] }}>{s[3]}</div><div><b>{s[0]}</b><small>{s[1]}</small></div><Ico n="play" s={18} /></div>
                ))}
            </div>
            <div style={{ height: 90 }} />
            <BottomNav dark bg="#0a1a3a" accent="#00f2fe" items={[{ icon: 'home', label: 'اكتشف', active: true }, { icon: 'music', label: 'المكتبة' }, { icon: 'search', label: 'بحث' }]} />
        </div>
    );
};

/* =====================================================================
   ATHKAR / ALADHAN
   ===================================================================== */
const ATHKAR = [
    { t: 'سبحان الله وبحمده', n: 33, f: 'أذكار الصباح' }, { t: 'سبحان الله العظيم', n: 33, f: 'أذكار المساء' },
    { t: 'لا إله إلا الله وحده لا شريك له', n: 10, f: 'أذكار الصباح' }, { t: 'أستغفر الله وأتوب إليه', n: 100, f: 'أذكار النوم' },
    { t: 'اللهم صلِّ وسلم على نبينا محمد', n: 10, f: 'أذكار الصباح' },
];
const AthkarScreen: React.FC<ScreenProps> = ({ now }) => {
    const [count, setCount] = useState(12);
    const [idx, setIdx] = useState(0);
    const [target, setTarget] = useState(33);
    const [tab, setTab] = useState<'counter' | 'athkar' | 'dua'>('counter');
    const cur = ATHKAR[idx];
    const tap = () => { if (count + 1 >= target) { setCount(0); setIdx(i => (i + 1) % ATHKAR.length); setTarget(ATHKAR[(idx + 1) % ATHKAR.length].n); } else setCount(c => c + 1); };
    const pct = count / target;
    const r = 112, c = 2 * Math.PI * r;
    return (
        <div className="aspv-page" style={{ background: '#071a16', color: '#eafff7' }}>
            <div className="aspv-ak-glow" />
            <div className="aspv-ak-top" style={{ paddingTop: 58 }}><div><small>{hijri(now)}</small><h1>أذكاري</h1></div><span><Ico n="bell" s={21} /><Av name="AS" size={34} from="#0f766e" to="#2dd4bf" /></span></div>
            <div className="aspv-ak-tabs">{([['counter', 'المسبحة'], ['athkar', 'الأذكار'], ['dua', 'أدعية']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
            {tab === 'counter' && (
                <>
                    <div className="aspv-ak-counter">
                        <svg viewBox="0 0 252 252"><circle cx="126" cy="126" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" /><circle cx="126" cy="126" r={r} fill="none" stroke="#2dd4bf" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 126 126)" /></svg>
                        <button onClick={tap} className="aspv-ak-tap"><small>{cur.f}</small><b>{count}</b><em>من {target}</em><span>{cur.t}</span></button>
                    </div>
                    <div className="aspv-ak-ctrls"><button onClick={() => { setCount(0); setIdx(i => (i - 1 + ATHKAR.length) % ATHKAR.length); setTarget(ATHKAR[(idx - 1 + ATHKAR.length) % ATHKAR.length].n); }}><Ico n="back" s={19} /> السابق</button><button onClick={() => setCount(0)}><Ico n="close" s={18} /> تصفير</button><button onClick={() => { setCount(0); setIdx(i => (i + 1) % ATHKAR.length); setTarget(ATHKAR[(idx + 1) % ATHKAR.length].n); }}>التالي <Ico n="chevron" s={19} /></button></div>
                    <div className="aspv-ak-dua"><small>دعاء اليوم</small><p>رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ</p></div>
                </>
            )}
            {tab === 'athkar' && (
                <div className="aspv-ak-list">
                    {ATHKAR.map((a, i) => <button key={a.t} className={i === idx ? 'is-on' : ''} onClick={() => { setIdx(i); setCount(0); setTarget(a.n); setTab('counter'); }}><span>{a.f}</span><b>{a.t}</b><small>{a.n} مرة</small></button>)}
                    <div className="aspv-ak-prayer"><b>مواقيت الصلاة — الرياض</b><div>{[['الفجر', '05:10'], ['الظهر', '12:21'], ['العصر', '15:33'], ['المغرب', '17:02'], ['العشاء', '18:31']].map(([p, t]) => <span key={p}><em>{p}</em><b>{t}</b></span>)}</div></div>
                </div>
            )}
            {tab === 'dua' && (
                <div className="aspv-ak-duas">
                    {[['دعاء الاستخارة', 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ…'], ['دعاء السفر', 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ…'], ['دعاء دخول المسجد', 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ…'], ['دعاء الرزق', 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ…']].map(([t, d]) => (
                        <div key={t}><b>{t}</b><p>{d}</p><button><Ico n="send" s={16} /> مشاركة</button></div>
                    ))}
                </div>
            )}
            <BottomNav dark bg="#071a16" accent="#2dd4bf" items={[{ icon: 'star', label: 'المسبحة', active: true }, { icon: 'book', label: 'الأذكار' }, { icon: 'heart', label: 'أدعية' }, { icon: 'compass', label: 'القبلة' }]} />
        </div>
    );
};

/* =====================================================================
   DUOLINGO
   ===================================================================== */
const DuolingoScreen: React.FC<ScreenProps> = () => {
    const [xp, setXp] = useState(40);
    const [done, setDone] = useState<Record<number, boolean>>({ 0: true, 1: true });
    const lessons = [
        { t: 'التحيات', s: 'Greetings', e: '👋', on: true }, { t: 'في المقهى', s: 'At the café', e: '☕', on: true },
        { t: 'السفر والمطار', s: 'Travel & airport', e: '✈️', on: false }, { t: 'التسوق', s: 'Shopping', e: '🛍️', on: false },
        { t: 'العمل والاجتماعات', s: 'Work & meetings', e: '💼', on: false }, { t: 'المشاعر', s: 'Feelings', e: '😊', on: false },
    ];
    const start = (i: number) => { setDone(d => ({ ...d, [i]: true })); setXp(x => x + 20); };
    return (
        <div className="aspv-page" style={{ background: '#fff', color: '#3c3c3c' }}>
            <div className="aspv-dl-top" style={{ paddingTop: 56 }}><span><i>🇸🇦</i><span><small>دورة الإنجليزية</small><b>القسم 2 · الوحدة 4</b></span></span><span className="aspv-dl-stats"><em>🔥 48</em><em>💎 320</em><em>⚡ {xp}</em></span></div>
            <div className="aspv-dl-band"><b>الأهداف اليومية</b><div><i style={{ width: `${Math.min(100, (xp / 60) * 100)}%` }} /></div><span>{xp} / 60 نقطة خبرة</span></div>
            <div className="aspv-dl-path">
                {lessons.map((l, i) => (
                    <div key={l.t} className={`aspv-dl-node${i % 2 ? ' right' : ''}${done[i] ? ' is-done' : ''}${i === 2 ? ' is-cur' : ''}`}>
                        <button onClick={() => start(i)} style={{ background: done[i] ? '#58cc02' : i === 2 ? '#ffc800' : '#e5e5e5', boxShadow: `0 6px 0 ${done[i] ? '#46a302' : i === 2 ? '#e6a800' : '#c8c8c8'}` }}><span>{done[i] ? '★' : l.e}</span></button>
                        <div><b>{l.t}</b><small>{done[i] ? 'مكتمل ✓' : l.s}</small></div>
                    </div>
                ))}
            </div>
            <div style={{ height: 86 }} />
            <BottomNav bg="#fff" accent="#58cc02" items={[{ icon: 'home', label: 'تعلّم', active: true }, { icon: 'grid', label: 'المهام' }, { icon: 'star', label: 'المتصدرون' }, { icon: 'bag', label: 'المتجر' }, { icon: 'user', label: 'الملف' }]} />
        </div>
    );
};

/* =====================================================================
   STRAVA
   ===================================================================== */
const StravaScreen: React.FC<ScreenProps> = () => {
    const [kudos, setKudos] = useState(24);
    return (
        <div className="aspv-page" style={{ background: '#0b0b0b', color: '#fff' }}>
            <div className="aspv-st-top" style={{ paddingTop: 56 }}><b className="aspv-st-logo">STRAVA</b><span><Ico n="search" s={21} /><Av name="AS" size={32} from="#fc4c02" to="#ff8a3d" /></span></div>
            <div className="aspv-st-map">
                <svg viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">
                    <rect width="390" height="300" fill="#131a17" />
                    <g stroke="#1f2b25" strokeWidth="10" fill="none"><path d="M-20 80 C 90 60 160 110 260 80 C 320 62 360 80 410 66" /><path d="M60 -10 C 70 80 30 160 80 240 C 100 280 90 300 90 320" /><path d="M260 -10 C 240 70 300 140 270 220 C 255 260 290 290 280 320" /><path d="M-10 220 C 100 200 200 250 410 210" /></g>
                    <g fill="#1a2620"><ellipse cx="330" cy="140" rx="54" ry="38" /><ellipse cx="60" cy="280" rx="50" ry="30" /></g>
                    <path d="M78 226 C 110 200 128 160 162 150 C 196 140 204 108 236 96 C 262 86 284 96 302 82" fill="none" stroke="#fc4c02" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="0" />
                    <circle cx="78" cy="226" r="6" fill="#fff" stroke="#fc4c02" strokeWidth="3" /><circle cx="302" cy="82" r="6" fill="#fff" stroke="#fc4c02" strokeWidth="3" />
                </svg>
                <span className="aspv-st-badge">🚴 نشاط صباحي</span>
            </div>
            <div className="aspv-st-stats"><div><small>المسافة</small><b>24.8 <em>كم</em></b></div><div><small>الوقت</small><b>58:12</b></div><div><small>متوسط السرعة</small><b>25.6 <em>كم/س</em></b></div><div><small>السعرات</small><b>642</b></div></div>
            <div className="aspv-st-sec"><b>آخر الأنشطة</b><span>هذا الأسبوع</span></div>
            <div className="aspv-st-feed">
                {[['جري الصباح — حي النرجس', '5.2 كم · 28:40 · 320 سعرة', 'linear-gradient(135deg,#fc4c02,#ff9a44)', '🏃'], ['مسار الدرعية التاريخي', '18.4 كم · 46:10 · 480 سعرة', 'linear-gradient(135deg,#232526,#6b4f3a)', '🚴']].map(([t, s, g, e]) => (
                    <div key={t} className="aspv-st-card"><Ph g={g}><span>{e}</span></Ph><div><b>{t}</b><small>{s}</small></div><Ico n="chevron" s={17} /></div>
                ))}
            </div>
            <div className="aspv-st-kudos"><button onClick={() => setKudos(k => k + 1)}><Ico n="heart" s={18} /> {kudos} إعجاب</button><span><Ico n="comment" s={18} /> 6 تعليقات</span></div>
            <BottomNav dark bg="#111" accent="#fc4c02" items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'map', label: 'الخرائط' }, { icon: 'plus', label: 'تسجيل' }, { icon: 'user', label: 'المجموعات' }, { icon: 'user', label: 'ملفي' }]} />
        </div>
    );
};

export { BooksScreen, ContactsScreen, FindMyScreen, FreeformScreen, JournalScreen, AppleStoreScreen, TranslateScreen, CanvaScreen, ShazamScreen, AthkarScreen, DuolingoScreen, StravaScreen };
