import React, { useMemo, useState } from 'react';
import { ScreenProps, Ico, Av, BottomNav, Ph } from './AppScreens';
import { AqarGlyph } from './ExtraIcons';
import { CanvaGlyph } from './AppleIcons';

const fmtRiyadh = (d: Date, opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'Asia/Riyadh', ...opt }).format(d);
const fmtEn = (d: Date, opt: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', ...opt }).format(d);

/* =====================================================================
   NOTION
   ===================================================================== */
const NotionScreen: React.FC<ScreenProps> = () => {
    const [side, setSide] = useState(false);
    const [todos, setTodos] = useState([true, true, false, false, false]);
    const todoItems = ['تجهيز واجهة القفل والمنبه', 'إضافة 5 صفحات تطبيقات', 'تصميم مركز التحكم', 'ربط الساعة بتوقيت الرياض', 'تجربة الإطلاق والبث'];
    return (
        <div className="aspv-page aspv-nt" style={{ background: '#191919', color: '#e8e8e6' }}>
            {side && (
                <div className="aspv-nt-side">
                    <div className="aspv-nt-sidehead"><Av name="AS" size={28} from="#ff9966" to="#ff5e62" /><b>مساحة أبو سعد</b><button onClick={() => setSide(false)}><Ico n="close" s={17} /></button></div>
                    <div className="aspv-nt-search"><Ico n="search" s={15} /> بحث</div>
                    {[['🏠', 'الرئيسية'], ['🚀', 'خطة الإطلاق'], ['📅', 'التقويم'], ['✅', 'المهام'], ['💡', 'أفكار المحتوى'], ['🎬', 'سكربتات البث'], ['⚙️', 'الإعدادات']].map(([e, t], i) => <button key={t} className={i === 1 ? 'is-on' : ''}><span>{e}</span>{t}</button>)}
                    <small>خاص</small>
                    <button><span>📓</span>مذكراتي</button><button><span>📊</span>تقارير الأداء</button>
                </div>
            )}
            <div className="aspv-nt-top" style={{ paddingTop: 56 }}><button onClick={() => setSide(s => !s)}><Ico n="menu" s={21} /></button><span>خطة الإطلاق <em>/</em> جوال أبو سعد</span><span><Ico n="star" s={19} /><Ico n="more" s={19} /></span></div>
            <div className="aspv-nt-cover"><span>🚀</span><div><small>مشروع</small><b>خطة إطلاق جوال أبو سعد</b></div></div>
            <div className="aspv-nt-body">
                <div className="aspv-nt-props">
                    <div><small>الحالة</small><span className="tag" style={{ background: '#2f6f44', color: '#b8f5c8' }}>قيد التنفيذ</span></div>
                    <div><small>التاريخ</small><span>📅 28 نوفمبر 2026</span></div>
                    <div><small>المسؤول</small><span><Av name="AS" size={18} from="#ff9966" to="#ff5e62" /> أبو سعد</span></div>
                    <div><small>الأولوية</small><span className="tag" style={{ background: '#6b2b2b', color: '#ffb4b4' }}>عالية 🔥</span></div>
                </div>
                <p className="aspv-nt-callout">💡 <b>الهدف:</b> إطلاق قسم «جوال أبو سعد» في الموقع مع تجربة آيفون 18 تفاعلية كاملة، ثم بث مباشر للكشف عنه.</p>
                <h2>قائمة المهام</h2>
                <div className="aspv-nt-todos">
                    {todoItems.map((t, i) => <button key={t} onClick={() => setTodos(v => v.map((x, j) => j === i ? !x : x))}><i className={todos[i] ? 'is-done' : ''}>{todos[i] && <Ico n="check" s={13} />}</i><span style={{ textDecoration: todos[i] ? 'line-through' : 'none', opacity: todos[i] ? 0.45 : 1 }}>{t}</span></button>)}
                </div>
                <div className="aspv-nt-prog"><i style={{ width: `${(todos.filter(Boolean).length / todos.length) * 100}%` }} /><span>{todos.filter(Boolean).length} من {todos.length} مكتملة</span></div>
                <h2>ملاحظات الفريق</h2>
                <p style={{ fontSize: 13, lineHeight: 1.9, color: '#c9c9c6' }}>التصميم يعتمد على واجهة آيفون 18 مع Liquid Glass، والساعة تعمل بتوقيت الرياض الحقيقي. نحتاج مراجعة ألوان مركز التحكم قبل البث.</p>
                <div className="aspv-nt-quote">«التفاصيل الصغيرة هي اللي تخلي التجربة لا تُنسى.»</div>
                <div className="aspv-nt-meta"><Av name="م" size={22} from="#43cea2" to="#185a9d" /><span>محمد أضاف تعليقاً · قبل 12 د</span><Ico n="comment" s={15} /></div>
            </div>
            <div style={{ height: 70 }} />
        </div>
    );
};

/* =====================================================================
   GOV — ABSHER / TAWAKKALNA
   ===================================================================== */
const GovScreen: React.FC<ScreenProps> = ({ app }) => {
    const tawak = app.id === 'tawakkalna';
    const [pressed, setPressed] = useState<string | null>(null);
    const brand = tawak ? '#0b8a5b' : '#1d6f42';
    const grad = tawak ? 'linear-gradient(140deg,#064e3b,#0b8a5b 55%,#2dd4bf)' : 'linear-gradient(140deg,#0d3b24,#1d6f42 55%,#d8b24a)';
    const services: [string, string, string][] = tawak
        ? [['شهادة التوكلنا', '🪪', '#0b8a5b'], ['تصاريح', '🎫', '#0891b2'], ['مواعيد', '📅', '#7c3aed'], ['مخالفات', '🚗', '#dc2626'], ['إبلاغ عن حالة', '📢', '#ea580c'], ['خدمات', '🧩', '#2563eb'], ['تبرع بالدم', '🩸', '#be123c'], ['العائلة', '👨‍👩‍👧', '#059669']]
        : [['الأحوال المدنية', '🪪', '#1d6f42'], ['الجوازات', '🛂', '#0e7490'], ['المرور', '🚗', '#b45309'], ['التأمينات', '🛡️', '#4338ca'], ['الضرائب', '🧾', '#be123c'], ['الوظائف', '💼', '#0369a1'], ['المواعيد', '📅', '#7c3aed'], ['البلاغات', '📢', '#c2410c']];
    return (
        <div className="aspv-page" style={{ background: '#f1f7f3', color: '#14251c' }}>
            <div className="aspv-gov-head" style={{ background: grad, color: '#fff', paddingTop: 58 }}>
                <div className="aspv-gov-brand"><b>{tawak ? 'توكلنا' : 'أبشر'}</b><small>{tawak ? 'Tawakkalna' : 'Absher'} · الخدمات الحكومية</small><span><Ico n="bell" s={20} /><Ico n="more" s={21} /></span></div>
                <div className="aspv-gov-id">
                    <Av name="AS" size={56} from="#ffffff33" to="#ffffff22" ring />
                    <div><small>مرحباً</small><h2>أبو سعد</h2><p>هوية موثقة ✓ · ****1234</p></div>
                    <span className="aspv-gov-badge">{tawak ? 'محصن ✓' : 'نشط ✓'}</span>
                </div>
            </div>
            <div className="aspv-gov-quick">
                <div><small>{tawak ? 'حالتي الصحية' : 'أحدث معاملة'}</small><b>{tawak ? 'بصحة جيدة — لا توجد أعراض' : 'تجديد رخصة القيادة — مكتملة'}</b><span style={{ color: '#15803d' }}>● محدث الآن</span></div>
                <span className="aspv-gov-qr">{Array.from({ length: 36 }).map((_, i) => <i key={i} style={{ background: (i * 7 + 3) % 3 ? '#14251c' : 'transparent' }} />)}</span>
            </div>
            {(pressed) && <div className="aspv-gov-toast">جارٍ فتح خدمة «{pressed}»…</div>}
            <div className="aspv-gov-sec"><b>الخدمات الأكثر استخداماً</b><span>الكل</span></div>
            <div className="aspv-gov-grid">
                {services.map(([n, e, c]) => <button key={n} onClick={() => { setPressed(n); setTimeout(() => setPressed(null), 1300); }}><span style={{ background: `${c}1a`, color: c }}>{e}</span><b>{n}</b></button>)}
            </div>
            <div className="aspv-gov-sec"><b>{tawak ? 'أفراد العائلة' : 'آخر العمليات'}</b><span>الكل</span></div>
            <div className="aspv-gov-list">
                {(tawak ? [['👨‍👩‍👧', 'العائلة', '4 أفراد · جميعهم بحالة جيدة'], ['💉', 'مواعيد التطعيم', 'جرعة الإنفلونزا · متاحة'], ['📄', 'تصريح دخول الرياض', 'نشط حتى 11:59 م']] : [['🪪', 'تجديد الهوية الوطنية', 'تمت بنجاح · 12 نوفمبر'], ['🚗', 'سداد مخالفة مرورية', 'تم السداد · 98 ر.س'], ['🛂', 'تأشيرة زيارة عائلية', 'قيد المعالجة · خطوة 2 من 3']]).map(([e, t, s]) => <div key={t} className="aspv-gov-row"><span>{e}</span><div><b>{t}</b><small>{s}</small></div><Ico n="chevron" s={16} /></div>)}
            </div>
            <BottomNav bg="#fff" accent={brand} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'grid', label: 'الخدمات' }, { icon: 'wallet', label: tawak ? 'التصاريح' : 'المدفوعات' }, { icon: 'user', label: 'حسابي' }]} />
        </div>
    );
};

/* =====================================================================
   CLASSIFIEDS — OPENSOOQ / HARAJ / AQAR
   ===================================================================== */
const ClassifiedsScreen: React.FC<ScreenProps> = ({ app }) => {
    const aqar = app.id === 'aqar'; const haraj = app.id === 'haraj';
    const brand = aqar ? '#0b6be5' : haraj ? '#e11d2e' : '#f15a24';
    const light = true;
    const cats: [string, string][] = aqar ? [['شقق للإيجار', '🏢'], ['فلل للبيع', '🏡'], ['أراضي', '🗺️'], ['مكاتب', '🏬'], ['استراحات', '🌴']]
        : haraj ? [['سيارات', '🚗'], ['أجهزة', '📱'], ['أثاث', '🛋️'], ['عقار', '🏠'], ['خدمات', '🛠️']]
            : [['سيارات', '🚗'], ['عقار', '🏠'], ['إلكترونيات', '💻'], ['أثاث', '🛋️'], ['وظائف', '💼']];
    const listings = aqar ? [
        ['شقة فاخرة — حي الملقا', '135,000', 'الرياض · الملقا', '3 غرف · 2 حمام · 140م²', '🏢', 'linear-gradient(140deg,#0b6be5,#38bdf8 60%,#e0f2fe)'],
        ['فيلا عصرية — حي النرجس', '1,850,000', 'الرياض · النرجس', '5 غرف · مسبح · 380م²', '🏡', 'linear-gradient(140deg,#065f46,#34d399 60%,#ecfdf5)'],
        ['شقة مفروشة — حي العليا', '48,000', 'الرياض · العليا', 'إيجار سنوي · 2 غرف', '🏙️', 'linear-gradient(140deg,#7c3aed,#c4b5fd 65%,#f5f3ff)'],
        ['أرض تجارية — طريق الملك فهد', '4,200,000', 'الرياض · الملك فهد', '450م² · واجهة شمالية', '📐', 'linear-gradient(140deg,#b45309,#fbbf24 65%,#fef3c7)'],
    ] : haraj ? [
        ['تويوتا لاندكروزر 2024 فل كامل', '268,000', 'الرياض · حي الياسمين', 'ماشي 12,000 كم · وكالة', '🚙', 'linear-gradient(140deg,#7f1d1d,#ef4444 60%,#fee2e2)'],
        ['آيفون 18 برو ماكس 512GB', '5,300', 'الرياض · العليا', 'جديد · ضمان أبل', '📱', 'linear-gradient(140deg,#0f172a,#64748b 60%,#e2e8f0)'],
        ['كاميرا سوني A7S III', '9,200', 'جدة · الحمراء', 'استخدام خفيف · مع عدسة', '📷', 'linear-gradient(140deg,#171717,#525252 60%,#d4d4d4)'],
        ['ديوانية عربية فاخرة', '14,500', 'الدمام · الشاطئ', 'خشب زان · تفصيل خاص', '🛋️', 'linear-gradient(140deg,#78350f,#d97706 65%,#fef3c7)'],
    ] : [
        ['تويوتا كامري 2023 فل أوبشن', '112,500', 'الرياض · حي النرجس', 'ماشي 38,000 كم', '🚗', 'linear-gradient(140deg,#c2410c,#fb923c 60%,#ffedd5)'],
        ['آيفون 18 برو 256GB جديد', '4,850', 'الرياض · العليا', 'ضمان الوكيل · تقسيط', '📱', 'linear-gradient(140deg,#1e293b,#94a3b8 60%,#f1f5f9)'],
        ['شقة للإيجار — حي الملقا', '42,000', 'الرياض · الملقا', 'إيجار سنوي · 3 غرف', '🏢', 'linear-gradient(140deg,#1d4ed8,#60a5fa 60%,#dbeafe)'],
        ['بلايستيشن 6 مع 3 ألعاب', '2,450', 'جدة · الروضة', 'جديد بالكرتون', '🎮', 'linear-gradient(140deg,#0f172a,#2563eb 60%,#bfdbfe)'],
    ];
    return (
        <div className="aspv-page" style={{ background: '#f7f7f9', color: '#15171c' }}>
            <div className="aspv-cl-head" style={{ paddingTop: 56, background: aqar ? 'linear-gradient(140deg,#0b3b8c,#0b6be5)' : haraj ? 'linear-gradient(140deg,#7f1018,#e11d2e)' : '#fff', color: aqar || haraj ? '#fff' : '#15171c' }}>
                <div className="aspv-cl-brand">
                    {aqar ? <span className="aspv-cl-logo"><span style={{ display: 'inline-block', width: 30, height: 30 }}><AqarGlyph /></span><b>عقار</b></span> : <b style={{ color: haraj ? '#fff' : brand, fontSize: 27, fontWeight: 900 }}>{haraj ? 'حراج' : 'السوق المفتوح'}</b>}
                    <span><Ico n="bell" s={20} /><Av name="AS" size={32} from={brand} to={shade2(brand, 0.6)} /></span>
                </div>
                <div className="aspv-cl-search"><Ico n="search" s={18} /><span>{aqar ? 'ابحث عن عقار، حي، أو مدينة…' : haraj ? 'ابحث في حراج…' : 'ابحث عن أي شيء…'}</span><Ico n="camera" s={18} /></div>
                <div className="aspv-cl-cats">
                    {cats.map(([n, e], i) => <button key={n} className={i === 0 ? 'is-on' : ''} style={i === 0 ? { background: aqar || haraj ? '#ffffff' : brand, color: aqar || haraj ? brand : '#fff' } : { background: aqar || haraj ? '#ffffff22' : '#f1f2f5', color: aqar || haraj ? '#fff' : '#333' }}><span>{e}</span><em>{n}</em></button>)}
                </div>
            </div>
            <div className="aspv-cl-promo" style={{ background: aqar ? 'linear-gradient(120deg,#0b3b8c,#0b6be5 60%,#38bdf8)' : haraj ? 'linear-gradient(120deg,#7f1018,#e11d2e 60%,#fb923c)' : 'linear-gradient(120deg,#c2410c,#f15a24 60%,#fbbf24)', color: '#fff' }}>
                <div><small>{aqar ? 'خدمة عقار الجديدة' : 'تمويل سريع'}</small><b>{aqar ? 'احسب التمويل العقاري في ثوانٍ' : 'قسّط مشترياتك على 4 دفعات'}</b><p>{aqar ? 'بدون زيارة بنك — موافقة مبدئية فورية' : 'بدون فوائد · بدون رسوم إضافية'}</p></div><button>{aqar ? 'احسب الآن' : 'اعرف أكثر'}</button>
            </div>
            <div className="aspv-cl-sec"><b>{aqar ? 'عقارات مميزة لك' : haraj ? 'حراج لايف — أحدث الإعلانات' : 'إعلانات قريبة منك'}</b><span>{aqar ? 'الرياض' : 'الكل'}</span></div>
            <div className="aspv-cl-grid">
                {listings.map(([t, p, loc, d, e, g], i) => (
                    <div key={t} className="aspv-cl-card">
                        <Ph g={g}><span>{e}</span><em>{i < 2 ? 'مميز' : 'جديد'}</em><i><Ico n="heart" s={15} /></i></Ph>
                        <div className="aspv-cl-cardbody"><b>{p} ر.س</b><h3>{t}</h3><small><Ico n="location" s={12} /> {loc}</small><p>{d}</p><div><span>قبل {i + 1} ساعة</span><Ico n="comment" s={13} /></div></div>
                    </div>
                ))}
            </div>
            <div style={{ height: 88 }} />
            <button className="aspv-fab" style={{ background: brand }}><Ico n="plus" s={24} /></button>
            <BottomNav bg="#fff" accent={brand} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'بحث' }, { icon: 'plus', label: 'أضف إعلان' }, { icon: 'comment', label: 'دردشاتي' }, { icon: 'user', label: 'حسابي' }]} />
        </div>
    );
};
const shade2 = (hex: string, f: number) => { const h = hex.replace('#', ''); const n = parseInt(h, 16); return `rgb(${Math.round(((n >> 16) & 255) * f)},${Math.round(((n >> 8) & 255) * f)},${Math.round((n & 255) * f)})`; };

/* =====================================================================
   TRAVEL — AIRBNB / BOOKING / FLYNAS / SAUDIA
   ===================================================================== */
const TravelScreen: React.FC<ScreenProps> = ({ app }) => {
    const airline = app.id === 'flynas' || app.id === 'saudia';
    const booking = app.id === 'booking';
    const brand = app.id === 'flynas' ? '#6c2c91' : app.id === 'saudia' ? '#00694e' : booking ? '#003580' : '#ff5a5f';
    const [trip, setTrip] = useState<'round' | 'one'>('round');
    const [dest, setDest] = useState(0);
    if (airline) {
        const dests = app.id === 'flynas' ? [['الرياض', 'الرياض (RUH)'], ['دبي', 'دبي (DXB)'], ['إسطنبول', 'إسطنبول (IST)'], ['القاهرة', 'القاهرة (CAI)']] : [['الرياض', 'الرياض (RUH)'], ['جدة', 'جدة (JED)'], ['لندن', 'لندن (LHR)'], ['باريس', 'باريس (CDG)']];
        return (
            <div className="aspv-page aspv-tv2" style={{ background: '#f4f7f9', color: '#14171c' }}>
                <div className="aspv-tr2-head" style={{ background: `linear-gradient(140deg,${shade2(brand, 0.55)},${brand} 65%,${shade2(brand, 1.35)})`, paddingTop: 58, color: '#fff' }}>
                    <div className="aspv-tr2-brand"><b>{app.id === 'flynas' ? 'flynas' : 'SAUDIA'}</b><span><Ico n="bell" s={20} /><Av name="AS" size={32} from="#ffffff44" to="#ffffff22" /></span></div>
                    <h2>إلى وين تطير اليوم؟</h2>
                    <div className="aspv-tr2-tabs"><button className={trip === 'round' ? 'is-on' : ''} onClick={() => setTrip('round')}>ذهاب وعودة</button><button className={trip === 'one' ? 'is-on' : ''} onClick={() => setTrip('one')}>ذهاب فقط</button><span>🏆 {app.id === 'flynas' ? 'ناس' : 'الفرسان'} 48</span></div>
                </div>
                <div className="aspv-tr2-searchcard">
                    <div className="aspv-tr2-route"><div><small>من</small><b>الرياض</b><span>RUH</span></div><i><Ico n="send" s={18} /></i><div><small>إلى</small><b>{dests[dest][0]}</b><span>{dests[dest][1].match(/\((\w+)\)/)?.[1]}</span></div><button onClick={() => setDest(d => (d + 1) % dests.length)}><Ico n="send" s={16} /></button></div>
                    <div className="aspv-tr2-dates"><div><small>تاريخ الذهاب</small><b>28 نوفمبر 2026</b></div><div><small>تاريخ العودة</small><b>{trip === 'round' ? '5 ديسمبر 2026' : '—'}</b></div><div><small>المسافرون</small><b>1 مسافر · اقتصادي</b></div></div>
                    <button className="aspv-tr2-cta" style={{ background: brand }}>ابحث عن الرحلات</button>
                </div>
                <div className="aspv-tr2-sec"><b>عروض الرحلات</b><span>الكل</span></div>
                <div className="aspv-tr2-flights">
                    {[['الرياض → دبي', '20:45', '23:10', '1س 25د', 'مباشر', '389'], ['الرياض → إسطنبول', '08:20', '12:50', '3س 30د', 'مباشر', '1,249'], ['الرياض → القاهرة', '15:10', '17:40', '2س 30د', 'مباشر', '899']].map(([r, a, b, d, s, p]) => (
                        <div key={r} className="aspv-tr2-flight"><div><small>{r}</small><div><b>{a}</b><i /><span>{d}</span><i /><b>{b}</b></div><em>{s} · {app.id === 'flynas' ? 'اقتصادي مرن' : 'الضيافة'}</em></div><div><b>{p} <small>ر.س</small></b><button style={{ background: brand }}>اختر</button></div></div>
                    ))}
                </div>
                <div style={{ height: 84 }} />
                <BottomNav bg="#fff" accent={brand} items={[{ icon: 'home', label: 'الرئيسية', active: true }, { icon: 'search', label: 'رحلاتي' }, { icon: 'bag', label: 'حجز' }, { icon: 'user', label: 'حسابي' }]} />
            </div>
        );
    }
    return (
        <div className="aspv-page" style={{ background: booking ? '#f4f7fc' : '#f7f4f2', color: '#1c1c1e' }}>
            <div className="aspv-tv2-head" style={{ paddingTop: 58, background: booking ? '#003580' : '#fff', color: booking ? '#fff' : '#1c1c1e' }}>
                <div className="aspv-tr2-brand"><b style={{ color: booking ? '#fff' : '#ff5a5f', fontWeight: 900, fontSize: 23 }}>{booking ? 'Booking.com' : 'airbnb'}</b><span><Ico n="bell" s={20} /><Av name="AS" size={32} from={booking ? '#febb02' : '#ff5a5f'} to={booking ? '#ff9500' : '#ff7a7f'} /></span></div>
                <div className="aspv-tr2-hsearch" style={{ background: booking ? '#fff' : '#fff', color: '#111' }}><Ico n="search" s={18} style={{ color: brand }} /><div><small>الوجهة</small><b>الرياض، المملكة العربية السعودية</b></div><button style={{ background: booking ? '#003580' : '#ff5a5f', color: '#fff' }}>بحث</button></div>
            </div>
            <div className="aspv-tv2-chips">{['الكل', 'شاليهات', 'شقق فندقية', 'فلل', 'أكواخ', 'تجارب مميزة'].map((c, i) => <button key={c} className={i === 0 ? 'is-on' : ''} style={i === 0 ? { background: '#1c1c1e', color: '#fff' } : undefined}>{c}</button>)}</div>
            <div className="aspv-tv2-sec"><b>{booking ? 'أماكن إقامة رائجة في الرياض' : 'أماكن للإقامة في الرياض'}</b><span>عرض الكل</span></div>
            <div className="aspv-tv2-stays">
                {[['شاليه فاخر بمسبح خاص', 'الدرعية', '4.92', '1,450', 'linear-gradient(140deg,#0f2027,#2c5364 55%,#f7b267)', '🏊'], ['شقة بوتيك أنيقة — الملقا', 'الملقا', '4.85', '620', 'linear-gradient(140deg,#3a1c71,#d76d77 55%,#ffaf7b)', '🏙️'], ['استراحة جبلية هادئة', 'العيينة', '4.96', '980', 'linear-gradient(140deg,#134e5e,#71b280 60%,#f6e58d)', '⛰️'], ['فيلا عصرية — حي النرجس', 'النرجس', '4.78', '1,900', 'linear-gradient(140deg,#232526,#8e6e53 60%,#f5d6a0)', '🏡']].map(([n, loc, rate, price, g, e], i) => (
                    <div key={n} className="aspv-tv2-stay"><Ph g={g}><span>{e}</span><i><Ico n="heart" s={15} /></i>{i === 0 && <em>مفضل لدى الضيوف</em>}</Ph><div><div><b>{n}</b><span className="aspv-tv2-rate">{booking ? `${rate} ممتاز` : `★ ${rate}`}</span></div><small>{loc} · {booking ? 'على بعد 4.2 كم من المركز' : 'إقامة كاملة · 2 ضيف'}</small><p><b>{price} ر.س</b> {booking ? '/ الليلة' : '/ الليلة'} <s>{Number(String(price).replace(',', '')) + 320} ر.س</s></p></div></div>
                ))}
            </div>
            <div style={{ height: 88 }} />
            <BottomNav bg="#fff" accent={brand} items={[{ icon: 'home', label: 'استكشف', active: true }, { icon: 'heart', label: 'المحفوظات' }, { icon: 'bag', label: booking ? 'حجوزاتي' : 'رحلاتي' }, { icon: 'user', label: 'حسابي' }]} />
        </div>
    );
};

/* =====================================================================
   GOOGLE DOCS / DRIVE
   ===================================================================== */
const DocsScreen: React.FC<ScreenProps> = ({ app }) => {
    const drive = app.id === 'google-drive';
    const [tab, setTab] = useState<'files' | 'starred'>('files');
    const files = [
        { n: 'خطة إطلاق جوال أبو سعد', t: 'مستند', d: 'تم التعديل الآن', c: '#4285f4', e: '📄' },
        { n: 'ميزانية الحملة الإعلانية Q4', t: 'جدول بيانات', d: 'أمس', c: '#0f9d58', e: '📊' },
        { n: 'عرض تقديمي — جوال أبو سعد', t: 'عرض تقديمي', d: 'أمس', c: '#f4b400', e: '📽️' },
        { n: 'سكربت فيديو الإطلاق', t: 'مستند', d: 'قبل يومين', c: '#4285f4', e: '📝' },
        { n: 'تصاميم الواجهة — نهائي', t: 'مجلد', d: 'قبل 3 أيام', c: '#fbbc04', e: '📁' },
    ];
    return (
        <div className="aspv-page" style={{ background: '#fff', color: '#1f1f1f' }}>
            <div className="aspv-dc-top" style={{ paddingTop: 56 }}>
                <div className="aspv-dc-brand"><span style={{ background: drive ? '#0f9d58' : '#4285f4' }}>{drive ? <svg width="20" height="20" viewBox="0 0 24 24"><path d="M8 3h8l7 12h-8zM8 3 1 15l4 6 7-12zM5 21h14l4-6H9z" fill="#fff" /></svg> : <Ico n="file" s={19} />}</span><div><small>{drive ? 'Google Drive' : 'Google Docs'}</small><b>{tab === 'files' ? 'ملفاتي' : 'المميزة بنجمة'}</b></div></div>
                <span><Ico n="search" s={21} /><Av name="AS" size={32} from="#4285f4" to="#34a853" /></span>
            </div>
            <div className="aspv-dc-chips"><button className={tab === 'files' ? 'is-on' : ''} onClick={() => setTab('files')}>كل الملفات</button><button className={tab === 'starred' ? 'is-on' : ''} onClick={() => setTab('starred')}>المميزة</button><span className="aspv-dc-view"><Ico n="grid" s={19} /></span></div>
            <div className="aspv-dc-suggest">
                <b>مقترحات سريعة</b>
                <div>{[['📄', 'مستند جديد', '#e8f0fe'], ['📊', 'جدول بيانات', '#e6f4ea'], ['📽️', 'عرض تقديمي', '#fef7e0'], ['📁', 'مجلد', '#f1f3f4']].map(([e, t, b]) => <button key={t}><span style={{ background: b }}>{e}</span><em>{t}</em></button>)}</div>
            </div>
            <div className="aspv-dc-sec"><b>{tab === 'files' ? 'آخر الملفات' : 'المميزة بنجمة'}</b><span>عرض الكل</span></div>
            <div className="aspv-dc-list">
                {(tab === 'files' ? files : files.slice(0, 2)).map(f => (
                    <div key={f.n} className="aspv-dc-row"><span style={{ background: `${f.c}1a`, color: f.c }}>{f.e}</span><div><b>{f.n}</b><small>{f.t} · {f.d}</small></div><Ico n="star" s={18} style={{ color: '#fbbc04' }} /><Ico n="more" s={18} style={{ color: '#5f6368' }} /></div>
                ))}
            </div>
            <div className="aspv-dc-storage"><div><small>مساحة التخزين</small><b>9.4 جيجابايت من 15 جيجابايت</b></div><div><i style={{ width: '63%', background: '#4285f4' }} /></div></div>
            <button className="aspv-fab" style={{ background: drive ? '#0f9d58' : '#4285f4', right: 18, left: 'auto', bottom: 96 }}><Ico n="plus" s={24} /></button>
        </div>
    );
};

/* =====================================================================
   SETTINGS
   ===================================================================== */
const SettingsScreen: React.FC<ScreenProps> = ({ app }) => {
    const [air, setAir] = useState(false);
    const [wifi, setWifi] = useState(true);
    const [bt, setBt] = useState(true);
    const [dark, setDark] = useState(false);
    const Row: React.FC<{ icon: string; bg: string; label: string; value?: string; toggle?: boolean; on?: boolean; onTap?: () => void; badge?: string }> = ({ icon, bg, label, value, toggle, on, onTap, badge }) => (
        <button className="aspv-set-row" onClick={onTap || (toggle ? undefined : undefined)}>
            <span className="aspv-set-ic" style={{ background: bg }}>{icon}</span><b>{label}</b>
            {value && <small>{value}</small>}
            {badge && <em className="aspv-set-badge">{badge}</em>}
            {toggle ? <span className={`aspv-switch${on ? ' is-on' : ''}`} style={{ background: on ? '#34c759' : '#e9e9eb' }}><i /></span> : <Ico n="chevron" s={16} style={{ color: '#c4c4c6' }} />}
        </button>
    );
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-set-top" style={{ paddingTop: 56 }}><h1>الإعدادات</h1></div>
            <div className="aspv-set-search"><Ico n="search" s={16} /><span>بحث</span><Ico n="mic" s={16} /></div>
            <div className="aspv-set-profile"><Av name="AS" size={56} from="#ff9966" to="#ff5e62" /><div><b>أبو سعد</b><small>Apple Account · iCloud+ · الدفع والشراء</small></div><Ico n="chevron" s={17} style={{ color: '#c4c4c6' }} /></div>
            <div className="aspv-set-banner" style={{ background: '#fff' }}><span>🔔</span><div><b>إشعارات iABS</b><small>بث الليلة يبدأ بعد 3 ساعات — لا تفوّته!</small></div><button>عرض</button></div>
            <div className="aspv-set-group">
                <Row icon="✈️" bg="#ff9500" label="طيران" toggle on={air} />
                <Row icon="📶" bg="#0a84ff" label="Wi‑Fi" value={wifi ? 'شبكة iABS 5G' : 'إيقاف'} toggle on={wifi} />
                <Row icon="🔵" bg="#0a84ff" label="Bluetooth" value={bt ? 'مفعل' : 'إيقاف'} toggle on={bt} />
                <Row icon="📡" bg="#34c759" label="بيانات الجوال" value="5G" />
            </div>
            <div className="aspv-set-group">
                <Row icon="🔔" bg="#ff3b30" label="الإشعارات" />
                <Row icon="🔊" bg="#ff2d55" label="الأصوات واللمس" />
                <Row icon="🌙" bg="#5e5ce6" label="التركيز" value="الوضع الشخصي" />
                <Row icon="⏳" bg="#5e5ce6" label="وقت الشاشة" value="3 س 42 د" />
            </div>
            <div className="aspv-set-group">
                <Row icon="⚙️" bg="#8e8e93" label="عام" />
                <Row icon="🌗" bg="#1c1c1e" label="المظهر" value={dark ? 'داكن' : 'فاتح'} toggle on={dark} onTap={() => setDark(d => !d)} />
                <Row icon="🔆" bg="#0a84ff" label="السطوع" />
                <Row icon="📱" bg="#5856d6" label="الشاشة الرئيسية" />
                <Row icon="🖼️" bg="#00c7be" label="الخلفية" />
                <Row icon="🔒" bg="#007aff" label="الخصوصية والأمان" badge="2" />
            </div>
            <div className="aspv-set-group">
                <Row icon="📶" bg="#34c759" label="الشبكة" value="5G" />
                <Row icon="info" bg="#ff9500" label="عام" value="iOS 26.1" />
            </div>
            <div style={{ height: 86 }} />
            <BottomNav bg="#f9f9fb" accent="#0a84ff" items={[{ icon: 'star', label: 'المفضلة' }, { icon: 'clock', label: 'آخر' }, { icon: 'settings', label: 'الإعدادات', active: true }]} />
        </div>
    );
};

/* =====================================================================
   NOTES / GOOGLE KEEP
   ===================================================================== */
const NOTE_TITLES = [
    { t: 'خطة بث الليلة 🎮', d: 'اليوم 10:12', p: '9:00 افتتاحية — استعراض جوال أبو سعد مع الشات…', c: '#ffcc00' },
    { t: 'أفكار تصميم جديدة', d: 'أمس 08:40', p: 'زوايا مستديرة أكثر، تدرجات زرقاء هادئة، أيقونات…', c: '#0a84ff' },
    { t: 'قائمة مشتريات', d: 'أمس', p: 'قهوة مختصة · حليب · تمر سكري · ماء…', c: '#ff9500' },
    { t: 'اقتباسات ملهمة', d: 'قبل يومين', p: '«ابدأ حيث أنت، استخدم ما لديك، افعل ما تستطيع»', c: '#34c759' },
    { t: 'مواعيد مهمة', d: 'قبل 3 أيام', p: 'السبت 9 م بث كيك · الأحد اجتماع الفريق…', c: '#af52de' },
];
const NotesScreen: React.FC<ScreenProps> = ({ app, now }) => {
    const keep = app.id === 'google-keep';
    const [open, setOpen] = useState<number | null>(null);
    const [notes, setNotes] = useState(NOTE_TITLES.map(n => ({ ...n })));
    const [val, setVal] = useState('');
    const editNote = (i: number) => { setOpen(i); setVal(notes[i].p); };
    const save = () => { if (open === null) return; setNotes(n => n.map((x, i) => i === open ? { ...x, p: val, d: 'تم التعديل الآن' } : x)); setOpen(null); };
    if (open !== null) {
        return (
            <div className="aspv-page" style={{ background: keep ? '#fff' : '#fbf8f1', color: '#1c1c1e' }}>
                <div className="aspv-notes-edittop" style={{ paddingTop: 56 }}><button onClick={() => setOpen(null)}><Ico n="back" s={22} /><span>{keep ? 'ملاحظة' : 'الملاحظات'}</span></button><span><Ico n="check" s={21} onClick={save} /><Ico n="more" s={21} /></span></div>
                <div className="aspv-notes-editor">
                    <small>{fmtEn(now, { weekday: 'long', day: 'numeric', month: 'long' })} · {fmtEn(now, { hour: '2-digit', minute: '2-digit', hour12: false })}</small>
                    <h2>{notes[open].t}</h2>
                    <textarea value={val} onChange={e => setVal(e.target.value)} rows={8} />
                </div>
                <div className="aspv-notes-toolbar"><button><Ico n="check" s={19} /></button><button><Ico n="camera" s={19} /></button><button><Ico n="edit" s={19} /></button><button><Ico n="trash" s={19} /></button><button className="done" onClick={save}>تم</button></div>
            </div>
        );
    }
    return (
        <div className="aspv-page" style={{ background: keep ? '#f7f7f2' : '#fbf8f1', color: '#1c1c1e' }}>
            <div className="aspv-notes-top" style={{ paddingTop: 56 }}>
                <div><small>{keep ? 'Google Keep' : 'الملاحظات'}</small><h1>{keep ? 'ملاحظاتي' : 'كل الملاحظات'}</h1></div>
                <span><Ico n="search" s={21} /><Av name="AS" size={32} from="#ffcc00" to="#ff9500" /></span>
            </div>
            <div className="aspv-notes-search"><Ico n="search" s={16} /><span>بحث</span><Ico n="mic" s={16} /></div>
            {keep && <div className="aspv-notes-keepbar">{[['📝', 'ملاحظة', '#ffcc00'], ['✅', 'قائمة', '#34c759'], ['🖼️', 'صورة', '#0a84ff'], ['🎤', 'تسجيل', '#ff3b30']].map(([e, t, c]) => <button key={t}><span style={{ background: `${c}22`, color: c }}>{e}</span><em>{t}</em></button>)}</div>}
            <div className="aspv-notes-sec"><b>{keep ? 'مثبتة' : 'اليوم'}</b><span>{notes.length} ملاحظات</span></div>
            <div className={`aspv-notes-grid${keep ? ' keep' : ''}`}>
                {notes.map((n, i) => (
                    <button key={n.t} className="aspv-notes-card" style={{ background: keep ? '#fff' : '#fffdf7', borderColor: keep ? `${n.c}55` : '#ece5d8' }} onClick={() => editNote(i)}>
                        {keep && <i style={{ background: n.c }} />}
                        <b>{n.t}</b><p>{n.p}</p><small>{n.d}</small>
                    </button>
                ))}
            </div>
            {!keep && <div className="aspv-notes-count">{notes.length} ملاحظة</div>}
            <div style={{ height: 86 }} />
            <button className="aspv-fab" style={{ background: keep ? '#fbbc04' : '#ffcc00', color: '#1c1c1e', right: 18, left: 'auto', bottom: 92 }}><Ico n="edit" s={22} /></button>
            <BottomNav bg={keep ? '#fff' : '#fbf8f1'} accent={keep ? '#fbbc04' : '#ff9500'} items={[{ icon: 'folder', label: 'المجلدات' }, { icon: 'home', label: 'الكل', active: true }, { icon: 'edit', label: 'جديدة' }]} />
        </div>
    );
};

/* =====================================================================
   REMINDERS
   ===================================================================== */
const RemindersScreen: React.FC<ScreenProps> = ({ now }) => {
    const [items, setItems] = useState([
        { t: 'تجهيز مشهد البث', l: 'اليوم', tm: '18:00', on: true, c: '#ff3b30' },
        { t: 'مراجعة آخر تفاصيل جوال أبو سعد', l: 'اليوم', tm: '19:30', on: true, c: '#0a84ff' },
        { t: 'الاتصال بفريق الكيك', l: 'اليوم', tm: '20:00', on: false, c: '#ff9500' },
        { t: 'بدء البث المباشر 🔴', l: 'اليوم', tm: '21:00', on: false, c: '#ff375f' },
        { t: 'اجتماع إطلاق المشروع', l: 'غداً', tm: '09:30', on: false, c: '#5e5ce6' },
        { t: 'صالة رياضية', l: 'غداً', tm: '07:00', on: false, c: '#34c759' },
    ]);
    const today = items.filter(i => i.l === 'اليوم');
    const done = today.filter(i => i.on).length;
    return (
        <div className="aspv-page" style={{ background: '#f2f2f7', color: '#1c1c1e' }}>
            <div className="aspv-rm-top" style={{ paddingTop: 56 }}><div><small>{fmtRiyadh(now, { weekday: 'long', day: 'numeric', month: 'long' })}</small><h1>التذكيرات</h1></div><span><Ico n="plus" s={22} /><Ico n="more" s={21} /></span></div>
            <div className="aspv-rm-progress"><div><b>تذكيرات اليوم</b><span>{done} من {today.length} مكتملة</span></div><div><i style={{ width: `${(done / today.length) * 100}%` }} /></div></div>
            {(['اليوم', 'غداً'] as const).map(group => (
                <React.Fragment key={group}>
                    <div className="aspv-rm-sec"><b style={{ color: group === 'اليوم' ? '#0a84ff' : '#ff9500' }}>{group}</b><span>{items.filter(i => i.l === group).length}</span></div>
                    <div className="aspv-rm-card">
                        {items.map((it, idx) => it.l !== group ? null : (
                            <button key={it.t} className="aspv-rm-row" onClick={() => setItems(v => v.map((x, i) => i === idx ? { ...x, on: !x.on } : x))}>
                                <span className="aspv-rm-circle" style={{ borderColor: it.c, background: it.on ? it.c : 'transparent' }}>{it.on && <Ico n="check" s={13} style={{ color: '#fff' }} />}</span>
                                <div><b style={{ opacity: it.on ? 0.45 : 1, textDecoration: it.on ? 'line-through' : 'none' }}>{it.t}</b><small style={{ color: it.c }}><Ico n="clock" s={11} /> {it.tm}</small></div>
                                <Ico n="chevron" s={15} style={{ color: '#c4c4c6' }} />
                            </button>
                        ))}
                    </div>
                </React.Fragment>
            ))}
            <div className="aspv-rm-smart"><span>📋 <b>الكل</b> 12</span><span>⭐ <b>مهم</b> 3</span><span>📅 <b>مجدولة</b> 6</span></div>
            <BottomNav bg="#f9f9fb" accent="#ff3b30" items={[{ icon: 'clock', label: 'اليوم', active: true }, { icon: 'calendar', label: 'التقويم' }, { icon: 'grid', label: 'الكل' }, { icon: 'star', label: 'مهم' }]} />
        </div>
    );
};

export { NotionScreen, GovScreen, ClassifiedsScreen, TravelScreen, DocsScreen, SettingsScreen, NotesScreen, RemindersScreen };
