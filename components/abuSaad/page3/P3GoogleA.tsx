import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast, useNow, rTime, ph } from '../page1/P1Kit';
import { translateTextAI } from '../page2/p2-wa-ai';
import './page3-google.css';

type P = ScreenProps;
const Ico = P1Icon;

/* Google multicolor wordmark */
const GLogo: React.FC<{ size?: number }> = ({ size = 24 }) => (
    <span className="g-logo" style={{ fontSize: size }} dir="ltr">
        <i style={{ color: '#4285f4' }}>G</i><i style={{ color: '#ea4335' }}>o</i><i style={{ color: '#fbbc05' }}>o</i><i style={{ color: '#4285f4' }}>g</i><i style={{ color: '#34a853' }}>l</i><i style={{ color: '#ea4335' }}>e</i>
    </span>
);

/* =====================================================================
   1) Gmail
   ===================================================================== */
type Mail = { id: string; from: string; addr: string; subj: string; body: string; time: string; c: string; cat: 'main' | 'tx' | 'upd' | 'promo'; star?: boolean; unread?: boolean; good?: string };
const GMAILS: Mail[] = [
    { id: 'g1', from: 'stc pay', addr: 'noreply@stcpay.com.sa', subj: 'تم تحويل 250.00 ر.س بنجاح', body: 'عزيزي أبو سعد،\n\nتم تحويل مبلغ 250.00 ر.س من محفظتك إلى iMSA3Dq بنجاح.\nرقم العملية: STC-88214\nالرصيد المتبقي: 1,482.75 ر.س\n\nشكراً لاستخدامك stc pay.', time: '٤:١٨ م', c: '#6c2bd9', cat: 'tx', unread: true, star: true },
    { id: 'g2', from: 'فلاي ناس', addr: 'booking@flynas.com', subj: 'تأكيد حجزك: الرياض → أبها', body: 'أهلاً بك أبو سعد،\n\nتم تأكيد حجزك:\nالرحلة: XY 105 — الرياض (RUH) → أبها (AHB)\nالتاريخ: الخميس 26 ديسمبر 2026\nالمقاعد: 12A · 12B\nرمز الحجز: K7X9QP\n\nرحلة سعيدة ✈️', time: '٣:٠٢ م', c: '#6c2c91', cat: 'tx', unread: true },
    { id: 'g3', from: 'أبشر', addr: 'noreply@absher.sa', subj: 'تمت الموافقة على طلبك', body: 'عزيزي المستخدم،\n\nتمت الموافقة على طلبك رقم 44291182 في منصة أبشر.\nيمكنك الاطلاع على التفاصيل عبر تطبيق أبشر.\n\nأبشر — خدماتك الحكومية بكل سهولة.', time: '١:٤٥ م', c: '#1d6f42', cat: 'upd' },
    { id: 'g4', from: 'هنقرستيشن', addr: 'offers@hungerstation.com', subj: 'خصم 30% على طلبك القادم 🍔', body: 'جوعان؟ عندنا لك عرض!\n\nاستخدم الكود: IABS30 واحصل على خصم 30% على طلبك القادم من مطعم نجد حتى ٥٠ ر.س.\nالعرض ساري حتى نهاية الأسبوع.', time: '١٢:٣٠ م', c: '#ff6b00', cat: 'promo' },
    { id: 'g5', from: 'مصرف الراجحي', addr: 'info@alrajhibank.com.sa', subj: 'كشف حساب ديسمبر 2026', body: 'عزيزي العميل محمد القحطاني،\n\nمرفق كشف حسابك لشهر ديسمبر 2026.\nالرصيد: 12,480.55 ر.س\nعدد العمليات: 34\n\nشكراً لثقتك بمصرف الراجحي.', time: '١١:٠٠ ص', c: '#1f4e9c', cat: 'tx', good: 'كشف-حساب-ديسمبر.pdf' },
    { id: 'g6', from: 'Apple', addr: 'no_reply@email.apple.com', subj: 'فاتورتك من Apple', body: 'فاتورة #418829301\n\nاشتراك iCloud+ 2TB — 11.99 ر.س\nاشتراك Apple Music الفردي — 19.99 ر.س\nالمجموع الفرعي: 31.98 ر.س\nضريبة القيمة المضافة (15%): 4.80 ر.س\nالإجمالي: 36.78 ر.س\n\nشكراً لاختيارك Apple.', time: 'أمس', c: '#333', cat: 'tx', good: 'فاتورة-Apple.pdf' },
    { id: 'g7', from: 'نون', addr: 'orders@noon.com', subj: 'طلبك رقم N-44281 في الطريق 🚚', body: 'طلبك في الطريق!\n\nطلبك: سماعة لاسلكية + شاحن سريع\nموعد التوصيل المتوقع: غداً قبل ٩ مساءً\nشارع العليا، الرياض.', time: 'أمس', c: '#feee00', cat: 'upd' },
    { id: 'g8', from: 'تمارا', addr: 'no-reply@tamara.co', subj: 'تذكير: قسطك القادم 33.33 ر.س', body: 'مرحباً أبو سعد،\n\nنذكرك بأن قسطك الأول من أصل ٣ أقساط بمبلغ 33.33 ر.س سيُستحق يوم ١ يناير 2027.\nيمكنك السداد من التطبيق بضغطة واحدة.', time: 'أمس', c: '#ff7a45', cat: 'tx' },
    { id: 'g9', from: 'أرامكو السعودية', addr: 'events@aramco.com', subj: 'دعوة: ملتقى الابتكار 2026', body: 'يسرنا دعوتك لحضور ملتقى الابتكار 2026 في الدمام.\n\nالمكان: مركز إثراء — الظهران\nالتاريخ: 15 يناير 2027\nالتسجيل عبر الرابط المرفق.', time: 'أمس', c: '#0ea5e9', cat: 'main' },
    { id: 'g10', from: 'جامعة الملك سعود', addr: 'admissions@ksu.edu.sa', subj: 'نتيجة التسجيل للفصل القادم', body: 'عزيزي الطالب محمد القحطاني،\n\nتم قبول تسجيلك في مقرر: مهارات التواصل.\nالفصل: الثاني 1448 هـ.\nنتمنى لك فصلاً موفقاً.', time: '١٠:٢٠ ص', c: '#0a84ff', cat: 'main' },
    { id: 'g11', from: 'Kick', addr: 'notifications@kick.com', subj: 'مبروك! قناتك أصبحت من الأكثر مشاهدة 🎉', body: 'مبروك iABS 👑\n\nقناتك تصدّرت قائمة الأكثر مشاهدة في السعودية اليوم\nالمتابعون: 124K\n\nاستمر يا ملك القبول والاستمرارية!', time: 'أمس', c: '#53fc18', cat: 'upd', unread: true },
    { id: 'g12', from: 'Google', addr: 'no-reply@accounts.google.com', subj: 'تنبيه أمان: تسجيل دخول جديد', body: 'تم تسجيل الدخول إلى حسابك من جهاز جديد.\nالجهاز: iPhone 18 Pro\nالموقع: الرياض، السعودية\n\nإذا لم تكن أنت، فقم بتغيير كلمة المرور فوراً.', time: 'الجمعة', c: '#ea4335', cat: 'main' },
];
const GMAIL_CATS = [{ k: 'all', l: 'الكل' }, { k: 'main', l: 'الرئيسية' }, { k: 'tx', l: 'المعاملات' }, { k: 'upd', l: 'التحديثات' }, { k: 'promo', l: 'التسويق' }];

export const GmailApp: React.FC<P> = () => {
    const [tab, setTab] = useState('mail');
    const [cat, setCat] = useState('all');
    const [q, setQ] = useState('');
    const [open, setOpen] = useState<Mail | null>(null);
    const [starred, setStarred] = useState<Record<string, boolean>>({ g1: true });
    const [compose, setCompose] = useState(false);
    const [to, setTo] = useState(''); const [subj, setSubj] = useState(''); const [body, setBody] = useState('');
    const toast = useToast();
    const list = useMemo(() => GMAILS.filter(m => (cat === 'all' || m.cat === cat) && (!q.trim() || `${m.from} ${m.subj} ${m.body}`.includes(q.trim()))), [cat, q]);
    if (open) {
        return (
            <div className="aspv-page ap1 light ap2 ap2-gm gm-read">
                <div className="gm-rtools"><button aria-label="رجوع" onClick={() => setOpen(null)}><Ico n="chev-r" s={22} /></button><span>
                    <button aria-label="أرشفة" onClick={() => { toast.show('أُرشفت الرسالة'); setOpen(null); }}><Ico n="archive" s={20} /></button>
                    <button aria-label="حذف" onClick={() => { toast.show('حُذفت الرسالة'); setOpen(null); }}><Ico n="trash" s={20} /></button>
                    <button aria-label="غير مقروءة" onClick={() => toast.show('عُلمت كغير مقروءة')}><Ico n="mail" s={20} /></button>
                    <button aria-label="مزيد" onClick={() => toast.show('خيارات')}><Ico n="more" s={20} /></button>
                </span></div>
                <div className="ap2-body">
                    <div className="gm-rhead"><P1Avatar name={open.from.slice(0, 1)} from={open.c} to="#111827" size={42} /><div><b>{open.from}</b><small>إلى: أنا · {open.time}</small></div><button aria-label="إعجاب" onClick={() => setStarred(s => ({ ...s, [open.id]: !s[open.id] }))}><Ico n="star" s={20} className={starred[open.id] ? 'on' : ''} /></button></div>
                    <h2 className="gm-subj">{open.subj}</h2>
                    <p className="gm-body">{open.body}</p>
                    {open.good && <div className="gm-attach"><span><Ico n="file" s={20} /></span><div><b>{open.good}</b><small>PDF · 248 كيلوبايت</small></div><Ico n="download" s={18} /></div>}
                    <div className="gm-ra"><button onClick={() => toast.show('رد')}><Ico n="reply" s={18} />رد</button><button onClick={() => toast.show('إعادة توجيه')}><Ico n="share" s={18} />إعادة توجيه</button></div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 light ap2 ap2-gm">
            {tab === 'mail' && (<>
                <header className="gm-hd"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={34} /><div className="gm-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في البريد" aria-label="بحث في Gmail" /></div><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
                <div className="ap1-chips gm-chips">{GMAIL_CATS.map(c => <button key={c.k} className={`ap1-chip${cat === c.k ? ' is-on' : ''}`} onClick={() => setCat(c.k)}>{c.l}</button>)}</div>
                <div className="ap2-body">
                    {list.map(m => (
                        <button key={m.id} className={`gm-row${m.unread ? ' unread' : ''}`} onClick={() => setOpen(m)}>
                            <P1Avatar name={m.from.slice(0, 1)} from={m.c} to="#1f2937" size={40} />
                            <div className="gm-main"><div className="gm-top"><b>{m.from}</b><em>{m.time}</em></div><div className="gm-sub"><span>{m.subj}</span><button aria-label="نجمة" onClick={(e) => { e.stopPropagation(); setStarred(s => ({ ...s, [m.id]: !s[m.id] })); }}><Ico n="star" s={16} className={starred[m.id] ? 'on' : ''} /></button></div><small>{m.body.split('\n')[0]}</small></div>
                        </button>
                    ))}
                    {!list.length && <div className="ap2-empty">لا توجد رسائل هنا</div>}
                </div>
                <button className="gm-fab" onClick={() => setCompose(true)} aria-label="إنشاء رسالة"><Ico n="compose" s={24} /></button>
            </>)}
            {tab === 'chat' && (
                <div className="ap2-body">
                    <div className="gm-sec">الدردشة</div>
                    {['iMSA3Dq 🤍', 'inormal', 'yousef1098', 'ireim', 'شلة الكيك 🎮', 'أمي ❤️'].map((n, i) => (
                        <div key={n} className="gm-crow"><P1Avatar name={n.slice(0, 1)} from={['#0ea5e9', '#f59e0b', '#6366f1', '#22c55e', '#22c55e', '#ec4899'][i]} to="#111827" size={42} /><div><b>{n}</b><small>{['وش أخبار البث؟', 'جاهز الليلة 🔥', 'دخلت', 'تم', 'بث السبت ٩ م', 'تعشيت؟'][i]}</small></div><em>{['٢ د', '١٠ د', 'ساعة', '٣ س', 'أمس', 'أمس'][i]}</em></div>
                    ))}
                    <div className="gm-sec">الرموز التعبيرية</div>
                    <div className="gm-emojis">{['👑', '🔥', '😂', '❤️', '🎮', '🚔', '🐜', '🏰', '⚡', '💯', '🙏', '😎'].map(e => <span key={e}>{e}</span>)}</div>
                </div>
            )}
            {tab === 'meet' && (
                <div className="ap2-body">
                    <div className="gm-meetcard"><Ico n="video" s={28} /><b>هل لديك اجتماع قريب؟</b><small>ابدأ اجتماعاً أو انضم برمز</small><div><button className="ap2-pill" onClick={() => toast.show('جاري إنشاء اجتماع في Google Meet')}>اجتماع جديد</button><button className="ap2-btn" onClick={() => toast.show('انضم برمز الاجتماع')}>انضمام</button></div></div>
                    <div className="gm-sec">الجمعة، ٢٥ ديسمبر</div>
                    <div className="gm-crow"><span className="gm-mt"><b>٩:٠٠</b><em>م</em></span><div><b>اجتماع فريق iABS 👑</b><small>٦ مشاركين · ٤٠ دقيقة</small></div></div>
                </div>
            )}
            {tab === 'mail' && <P1TabBar items={[{ k: 'mail', l: 'البريد', icon: 'mail' }, { k: 'chat', l: 'الدردشة', icon: 'message' }, { k: 'meet', l: 'الفيديو', icon: 'video' }]} value={tab} onChange={setTab} />}
            {compose && (
                <P1Sheet title="رسالة جديدة" onClose={() => setCompose(false)} className="ap1 light">
                    <div className="ap2-sheet-list gm-compose">
                        <input placeholder="إلى" aria-label="إلى" value={to} onChange={e => setTo(e.target.value)} />
                        <input placeholder="الموضوع" aria-label="الموضوع" value={subj} onChange={e => setSubj(e.target.value)} />
                        <textarea rows={5} placeholder="اكتب رسالتك…" aria-label="نص الرسالة" value={body} onChange={e => setBody(e.target.value)} />
                        <button className="ap2-pill" disabled={!to.trim()} onClick={() => { toast.show('تم إرسال الرسالة'); setCompose(false); setTo(''); setSubj(''); setBody(''); }}><Ico n="send" s={16} /> إرسال</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   2) Google (search + Discover)
   ===================================================================== */
const GD_FEED = [
    { t: 'موسم الرياض 2026 يفتتح فعالياته الليلة بأكبر عرض ضوئي', src: 'أخبار الرياض', p: 'riyadhseason', w: 'منذ ساعتين', s: 'ترفيه' },
    { t: 'الهلال يتصدر دوري روشن بعد فوزه في ديربي الرياض', src: 'دوري روشن', p: 'sport-stadium', w: 'منذ ٣ ساعات', s: 'رياضة' },
    { t: 'العلا تستقبل ٢٠٠ ألف زائر خلال الشتاء', src: 'هيئة العلا', p: 'hegra2', w: 'أمس', s: 'سياحة' },
    { t: 'طقس الرياض: 31° مشمس مع رياح خفيفة', src: 'الطقس', p: 'kafd', w: 'اليوم', s: 'طقس' },
    { t: 'GTA RP: كيف غيّر صناع المحتوى السعوديون الساحة؟', src: 'تقنية اليوم', p: 'gaming-setup', w: 'أمس', s: 'ألعاب' },
];
export const GoogleApp: React.FC<P> = () => {
    const [q, setQ] = useState('');
    const [submitted, setSubmitted] = useState('');
    const [tab, setTab] = useState('discover');
    const toast = useToast();
    const go = () => { setSubmitted(q.trim() || 'الرياض'); toast.show('نتائج Google'); };
    if (submitted) {
        const isWeather = /طقس|جو/.test(submitted);
        return (
            <div className="aspv-page ap1 light ap2 ap2-gg">
                <header className="gg-hd"><button aria-label="رجوع" onClick={() => setSubmitted('')}><Ico n="chev-r" s={22} /></button><div className="gg-rsearch"><GLogo size={16} /><span>{submitted}</span><button aria-label="مسح" onClick={() => setSubmitted('')}><Ico n="x" s={14} /></button></div><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={28} /></header>
                <div className="ap1-chips">{['الكل', 'صور', 'فيديو', 'أخبار', 'خرائط'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                <div className="ap2-body">
                    {isWeather && (
                        <div className="gg-wcard"><div><b>الرياض</b><small>مشمس · السعودية</small></div><div className="gg-wt"><b>31°</b><small>مشمس</small></div><div className="gg-wrow"><span>الأحد 32°</span><span>الاثنين 30°</span><span>الثلاثاء 29°</span><span>الأربعاء 31°</span></div></div>
                    )}
                    <div className="gg-card">
                        <div className="gg-source"><P1Avatar name="و" from="#6b7280" to="#374151" size={26} /><div><b>ويكيبيديا</b><small>https://ar.wikipedia.org › wiki › الرياض</small></div></div>
                        <b className="gg-res-title">الرياض — ويكيبيديا</b>
                        <p>الرياض هي عاصمة المملكة العربية السعودية وأكبر مدنها، وتقع في وسط شبه الجزيرة العربية على هضبة نجد. يبلغ عدد سكانها أكثر من 7 ملايين نسمة، وتُعد المركز الإداري والاقتصادي للبلاد.</p>
                        <div className="gg-site-links"><button onClick={() => toast.show('ويكيبيديا')}>ويكيبيديا</button><button onClick={() => toast.show('صور')}>صور</button><button onClick={() => toast.show('خرائط')}>الخرائط</button></div>
                    </div>
                    <div className="gg-card">
                        <div className="gg-source"><P1Avatar name="أ" from="#0ea5e9" to="#075985" size={26} /><div><b>أخبار الرياض</b><small>https://riyadhnews.sa</small></div></div>
                        <b className="gg-res-title">أحدث أخبار {submitted} اليوم</b>
                        <p>تتابع الرياض هذا الأسبوع فعاليات موسم الرياض وافتتاح عدد من المشاريع الجديدة في مركز الملك عبدالله المالي والدرعية.</p>
                        <div className="gg-imgs"><img src={ph('kafd')} alt="" /><img src={ph('boulevard')} alt="" /><img src={ph('diriyah')} alt="" /></div>
                    </div>
                    <div className="gg-card">
                        <b className="gg-res-title">أسئلة يطرحها الآخرون</b>
                        {['ما هي أفضل الأماكن لزيارتها في الرياض؟', 'كم تبعد العلا عن الرياض؟', 'متى موسم الرياض 2026؟'].map(qq => <button key={qq} className="gg-qa" onClick={() => toast.show('عرض الإجابة')}><span>{qq}</span><Ico n="chev-d" s={16} /></button>)}
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 light ap2 ap2-gg">
            <header className="gg-hd"><GLogo size={25} /><div className="gg-search"><Ico n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }} placeholder="ابحث في Google" aria-label="بحث في Google" /><button aria-label="صوت"><Ico n="mic" s={18} /></button><button aria-label="بحث بالصورة"><Ico n="camera" s={18} /></button></div><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
            {tab === 'discover' && (
                <div className="ap2-body">
                    <div className="ap1-chips">{['لك', 'أخبار', 'رياضة', 'ترفيه', 'طقس', 'ألعاب'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                    <div className="gg-wstrip"><div><b>الرياض</b><small>مشمس</small></div><b className="gg-temp">31°</b><span>اليوم 33° · الليلة 19°</span></div>
                    {GD_FEED.map(a => (
                        <button key={a.t} className="gg-feed" onClick={() => { setQ(a.t); setSubmitted(a.t); }}>
                            <div className="gg-fimg"><img src={ph(a.p)} alt="" /></div>
                            <div className="gg-finfo"><small>{a.src} · {a.w}</small><b>{a.t}</b><em>{a.s}</em></div>
                        </button>
                    ))}
                </div>
            )}
            {tab === 'results' && (
                <div className="ap2-body">
                    <div className="gg-card">
                        <div className="gg-source"><P1Avatar name="و" from="#6b7280" to="#374151" size={26} /><div><b>ويكيبيديا</b><small>ar.wikipedia.org › الرياض</small></div></div>
                        <b className="gg-res-title">الرياض — ويكيبيديا</b>
                        <p>عاصمة المملكة العربية السعودية وأكبر مدنها، تقع في وسط شبه الجزيرة العربية على هضبة نجد.</p>
                        <div className="gg-imgs"><img src={ph('kafd')} alt="" /><img src={ph('olaya')} alt="" /><img src={ph('riyadh-night')} alt="" /></div>
                    </div>
                    {['موسم الرياض 2026', 'أفضل مطاعم الرياض', 'الطقس في الرياض', 'بوليفارد سيتي'].map(t => <button key={t} className="gg-rel" onClick={() => setQ(t)}><Ico n="search" s={15} /><span>{t}</span><Ico n="chev-r" s={14} /></button>)}
                </div>
            )}
            {tab === 'saved' && <div className="ap2-body"><div className="ap2-empty"><Ico n="bookmark" s={28} /><b>لا توجد عناصر محفوظة</b><p>احفظ صفحات ونتائج للرجوع إليها لاحقاً.</p></div></div>}
            <P1TabBar items={[{ k: 'discover', l: 'Discover', icon: 'compass' }, { k: 'results', l: 'بحث', icon: 'search' }, { k: 'saved', l: 'محفوظات', icon: 'bookmark' }]} value={tab === 'results' && submitted ? '' : tab} onChange={(k) => { setTab(k); setSubmitted(''); }} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   3) Chrome
   ===================================================================== */
export const ChromeApp: React.FC<P> = () => {
    const [q, setQ] = useState('');
    const [submitted, setSubmitted] = useState('');
    const [tabsOpen, setTabsOpen] = useState(false);
    const [tabsList, setTabsList] = useState([{ t: 'Google', ic: 'google' }, { t: 'Kick — iABS', ic: 'kick' }, { t: 'واتساب ويب', ic: 'whatsapp' }]);
    const toast = useToast();
    if (submitted) {
        return (
            <div className="aspv-page ap1 light ap2 ap2-ch">
                <header className="ch-hd"><button aria-label="رجوع" onClick={() => setSubmitted('')}><Ico n="chev-r" s={21} /></button><div className="ch-url"><Ico n="lock" s={12} /><span dir="ltr">google.com/search?q={submitted}</span></div><button aria-label="تبويبات" onClick={() => setTabsOpen(true)}><b className="ch-tabn">{tabsList.length}</b></button></header>
                <div className="ap2-body">
                    <div className="gg-card" style={{ marginTop: 10 }}>
                        <b className="gg-res-title">نتائج البحث عن «{submitted}»</b>
                        <p>تم العثور على نتائج من الويب. يمكنك فتح النتائج أو البحث في الصور والأخبار.</p>
                    </div>
                    {[{ t: `${submitted} — ويكيبيديا`, u: 'ar.wikipedia.org', p: 'hegra2', d: 'مقالة موسوعية عن الموضوع مع صور ومراجع موثوقة.' }, { t: `أحدث أخبار ${submitted}`, u: 'riyadhnews.sa', p: 'riyadh-season', d: 'تغطية إخبارية محدثة على مدار الساعة.' }, { t: `${submitted} · صور`, u: 'images.google.com', p: 'kafd', d: 'آلاف الصور بجودة عالية.' }].map(r => (
                        <div key={r.t} className="ch-res"><div className="ch-reshead"><span className="ch-resic"><P1Avatar name={r.u.slice(0, 1)} from="#4285f4" to="#1a73e8" size={24} /></span><div><b>{r.u}</b><small>{r.t}</small></div></div><p>{r.d}</p><img src={ph(r.p)} alt="" /></div>
                    ))}
                </div>
                {tabsOpen && (
                    <P1Sheet title="التبويبات" onClose={() => setTabsOpen(false)} className="ap1 light">
                        <div className="ap2-sheet-list">
                            {tabsList.map((t, i) => <div key={i} className="ch-tabrow"><P1Avatar name={t.t.slice(0, 1)} from="#4285f4" to="#34a853" size={30} /><b>{t.t}</b><button aria-label="إغلاق التبويب" onClick={() => { setTabsList(l => l.filter((_, k) => k !== i)); toast.show('أُغلق التبويب'); }}><Ico n="x" s={15} /></button></div>)}
                            <button className="ap2-pill" style={{ marginTop: 10 }} onClick={() => { setTabsList(l => [...l, { t: 'تبويب جديد', ic: 'google' }]); setTabsOpen(false); setSubmitted(''); }}><Ico n="plus" s={16} /> تبويب جديد</button>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 light ap2 ap2-ch">
            <header className="ch-hd"><div className="ch-url"><Ico n="search" s={15} /><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') setSubmitted(q.trim() || 'الرياض'); }} placeholder="ابحث أو اكتب عنوان URL" aria-label="شريط العنوان" /></div><button aria-label="تبويبات" onClick={() => setTabsOpen(true)}><b className="ch-tabn">{tabsList.length}</b></button></header>
            <div className="ap2-body">
                <div className="ch-logo"><GLogo size={44} /></div>
                <div className="ch-bigsearch"><Ico n="search" s={18} /><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') setSubmitted(q.trim() || 'الرياض'); }} placeholder="ابحث في Google أو اكتب عنوان URL" aria-label="بحث Chrome" /><button aria-label="صوت"><Ico n="mic" s={19} /></button></div>
                <div className="ch-shortcuts">{['google', 'youtube', 'whatsapp', 'x', 'kick', 'instagram', 'gmail', 'google-maps'].map(ic => (
                    <button key={ic} className="ch-sc" onClick={() => { const n = ic === 'google' ? 'بحث Google' : ic === 'youtube' ? 'YouTube' : ic === 'whatsapp' ? 'WhatsApp' : ic === 'x' ? 'X' : ic === 'kick' ? 'Kick' : ic === 'instagram' ? 'Instagram' : ic === 'gmail' ? 'Gmail' : 'خرائط Google'; setTabsList(l => [...l, { t: n, ic }]); toast.show('فتح ' + n); }}><span><img src={`abu-saad/apps/${ic}.jpg`} alt="" /></span><em>{ic === 'google' ? 'Google' : ic === 'youtube' ? 'YouTube' : ic === 'whatsapp' ? 'WhatsApp' : ic === 'x' ? 'X' : ic === 'kick' ? 'Kick' : ic === 'instagram' ? 'Instagram' : ic === 'gmail' ? 'Gmail' : 'خرائط'}</em></button>
                ))}</div>
                <div className="ch-discoverhead"><b>اكتشف</b><button onClick={() => toast.show('تخصيص')}><Ico n="settings" s={17} /></button></div>
                {[{ t: 'أجواء موسم الرياض 🎡', c: 'الترفيه', p: 'boulevard' }, { t: 'دليل سفر: العلا في الشتاء', c: 'السفر', p: 'hegra2' }, { t: 'GTA RP يسيطر على البثوث', c: 'الألعاب', p: 'gaming-setup' }].map(a => (
                    <button key={a.t} className="gg-feed" onClick={() => toast.show('فتح المقال')}><div className="gg-fimg"><img src={ph(a.p)} alt="" /></div><div className="gg-finfo"><small>{a.c}</small><b>{a.t}</b><em>اقتراح لك</em></div></button>
                ))}
            </div>
            <nav className="ch-bar"><button aria-label="رجوع"><Ico n="chev-r" s={21} /></button><button aria-label="تقدّم"><Ico n="chev-l" s={21} /></button><button aria-label="بحث" onClick={() => setSubmitted(q.trim() || 'الرياض')}><Ico n="search" s={21} /></button><button aria-label="إعدادات"><Ico n="more" s={21} /></button></nav>
            {tabsOpen && (
                <P1Sheet title="التبويبات" onClose={() => setTabsOpen(false)} className="ap1 light">
                    <div className="ap2-sheet-list">
                        {tabsList.map((t, i) => <div key={i} className="ch-tabrow"><P1Avatar name={t.t.slice(0, 1)} from="#4285f4" to="#34a853" size={30} /><b>{t.t}</b><button aria-label="إغلاق التبويب" onClick={() => { setTabsList(l => l.filter((_, k) => k !== i)); toast.show('أُغلق التبويب'); }}><Ico n="x" s={15} /></button></div>)}
                        <button className="ap2-pill" style={{ marginTop: 10 }} onClick={() => { setTabsList(l => [...l, { t: 'تبويب جديد', ic: 'google' }]); setTabsOpen(false); setSubmitted(''); }}><Ico n="plus" s={16} /> تبويب جديد</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   4) Gemini
   ===================================================================== */
const GEM_CHATS = [
    { id: 1, t: 'أفكار محتوى الأسبوع', p: 'اقترح لي ٥ أفكار محتوى لبث Kick هذا الأسبوع' },
    { id: 2, t: 'وصف بث الليلة', p: 'اكتب وصفاً جذاباً لبث GTA RP الليلة' },
    { id: 3, t: 'ترجمة تغريدة', p: 'ترجم: Stay consistent and the crown is yours' },
];
const gemReply = (p: string) => {
    if (/أفكار|محتوى/.test(p)) return 'تفضل ٥ أفكار قوية 👑\n\n1. سابثون ٢٤ ساعة مع تحديات RP\n2. تحدي «مين يطلع من السجن أول؟» مع الشلة\n3. جولة في فلة لفل ون 🏰\n4. قراءة تعليقات الشات على أقدم مقطع\n5. لقاء مع iMSA3Dq: أسرار الاستمرارية\n\n#StayOne';
    if (/وصف|GTA|بث/.test(p)) return '🔴 بث الليلة: GTA V RP — MT RP\nمحيا القحطاني العسكري 🚔 يواجه أصعب قضية…\nمع الشلة: كمنجه، فارتولو، حميد، اسحاق، وأبا الحارث (CIA).\n\n📍 الرياض | ⏰ ٩ مساءً\n#StayOne #Kick #iABS';
    if (/ترجم/.test(p)) return 'لكل كلمة: «ابقَ مستمراً والتاج لك 👑»';
    return 'أبشر! هذا رد سريع بصيغة منظمة:\n\n• النقطة الأولى: ابدأ بخطوة صغيرة يومياً\n• النقطة الثانية: تفاعل مع مجتمعك\n• النقطة الثالثة: قِس النتائج وطوّر\n\nهل تبي أوسّع أي نقطة؟';
};
export const GeminiApp: React.FC<P> = () => {
    const [mode, setMode] = useState<'home' | 'chat'>('home');
    const [msgs, setMsgs] = useState<{ me?: boolean; text: string }[]>([]);
    const [draft, setDraft] = useState('');
    const [typing, setTyping] = useState(false);
    const toast = useToast();
    const ask = (text: string) => {
        const t = text.trim(); if (!t) return;
        setDraft(''); setMode('chat');
        setMsgs(m => [...m, { me: true, text: t }]);
        setTyping(true);
        setTimeout(() => { setTyping(false); setMsgs(m => [...m, { text: gemReply(t) }]); }, 700);
    };
    return (
        <div className="aspv-page ap1 dark ap2 ap2-gem">
            <header className="gem-hd"><button aria-label="القائمة" onClick={() => { setMode('home'); setMsgs([]); }}><Ico n="menu" s={21} /></button><span className="gem-logo"><Ico n="sparkle" s={18} /> Gemini</span><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={30} /></header>
            {mode === 'home' ? (
                <div className="ap2-body">
                    <div className="gem-hero"><span className="gem-hero-ic"><Ico n="sparkle" s={30} /></span><h2>مرحباً أبو سعد 👋</h2><p>وش تبي نسوي اليوم؟</p></div>
                    <div className="gem-chips">{['اكتب لي وصف بث الليلة', 'أفكار محتوى للأسبوع', 'ترجم جملة إنجليزية', 'لخّص أخبار اليوم'].map(c => <button key={c} onClick={() => ask(c)}>{c}</button>)}</div>
                    <div className="gem-sec">الأخيرة</div>
                    {GEM_CHATS.map(c => <button key={c.id} className="gem-row" onClick={() => ask(c.p)}><span><Ico n="message" s={18} /></span><div><b>{c.t}</b><small>{c.p}</small></div><Ico n="chev-l" s={16} className="ap1-chevr" /></button>)}
                </div>
            ) : (
                <div className="gem-chat">
                    {msgs.map((m, i) => <div key={i} className={`gem-b${m.me ? ' me' : ''}`}>{!m.me && <span className="gem-bic"><Ico n="sparkle" s={15} /></span>}<p>{m.text}</p></div>)}
                    {typing && <div className="gem-typing"><i /><i /><i /></div>}
                </div>
            )}
            <div className="gem-input"><button aria-label="إرفاق"><Ico n="plus" s={20} /></button><input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') ask(draft); }} placeholder="اسأل Gemini" aria-label="اسأل Gemini" /><button aria-label="إرسال" onClick={() => ask(draft)} disabled={!draft.trim()}><Ico n="send" s={17} /></button></div>
            <div className="gem-foot"><span>2.5 Pro</span><small>قد يخطئ Gemini، تحقق من المعلومات</small></div>
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   5) Google Maps
   ===================================================================== */
const GM_PLACES = [
    { n: 'مطعم نجد', c: 'سعودي تقليدي', r: '4.6', rev: '3,204', price: '$$', img: 'kabsa2', d: '١.٢ كم · شارع العليا', open: 'مفتوح حتى ١ ص' },
    { n: 'البيك', c: 'وجبات سريعة', r: '4.5', rev: '8,912', price: '$', img: 'food-chicken', d: '٨٠٠ م · طريق الملك فهد', open: 'مفتوح ٢٤ ساعة' },
    { n: 'مقهى الفنجال', c: 'قهوة مختصة', r: '4.7', rev: '1,120', price: '$$', img: 'coffee', d: '٤٥٠ م · حي الملقا', open: 'مفتوح حتى ١٢ ص' },
    { n: 'كافد', c: 'معلم · مركز مالي', r: '4.8', rev: '12,408', price: '', img: 'kafd', d: '٢.٤ كم · العقيق', open: 'مفتوح دائماً' },
    { n: 'بوليفارد سيتي', c: 'ترفيه', r: '4.9', rev: '22,117', price: '', img: 'boulevard', d: '٦.٨ كم · حطين', open: 'مفتوح حتى ١٢ ص' },
];
export const GoogleMapsApp: React.FC<P> = () => {
    const [cat, setCat] = useState('مطاعم');
    const [sel, setSel] = useState<typeof GM_PLACES[number] | null>(null);
    const [search, setSearch] = useState(false);
    const toast = useToast();
    if (sel) {
        return (
            <div className="aspv-page ap1 light ap2 ap2-gm">
                <div className="gm-photo"><img src={ph(sel.img)} alt="" /><button className="gm-pback" aria-label="رجوع" onClick={() => setSel(null)}><Ico n="chev-r" s={20} /></button><span className="gm-pbadge">{sel.open}</span></div>
                <div className="ap2-body">
                    <h2 className="gm-ptitle">{sel.n}</h2>
                    <div className="gm-prating"><b>{sel.r}</b><span className="ap2-stars">★★★★★</span><span>({sel.rev})</span><span>{sel.price}</span><span>{sel.c}</span></div>
                    <div className="gm-prow"><Ico n="pin" s={18} /><span>{sel.d}</span><button className="gm-pcopy" onClick={() => toast.show('تم نسخ العنوان')}>نسخ</button></div>
                    <div className="gm-prow"><Ico n="clock" s={18} /><span>{sel.open}</span></div>
                    <div className="ap2-rowbetween gm-pbtns"><button className="gm-btn-pri" onClick={() => toast.show('جاري بدء الاتجاهات…')}><Ico n="send" s={18} /> الاتجاهات</button><button className="gm-btn" onClick={() => toast.show('تم حفظ المكان')}><Ico n="bookmark" s={18} /> حفظ</button><button className="gm-btn" onClick={() => toast.show('فتح في تطبيق آخر')}><Ico n="share" s={18} /> مشاركة</button><button className="gm-btn" onClick={() => toast.show('جاري الاتصال…')}><Ico n="phone" s={18} /> اتصال</button></div>
                    <div className="ap2-rowbetween ap2-pad" style={{ paddingTop: 12 }}><b className="ap2-h3">الأوقات الشائعة</b></div>
                    <div className="gm-hours">{[4, 5, 6, 7, 8, 9, 10, 11].map((h, i) => <span key={h}><i style={{ height: `${[30, 55, 45, 70, 90, 80, 60, 40][i]}%` }} /><em>{h} {h < 8 || h > 10 ? 'ص' : 'م'}</em></span>)}</div>
                    <div className="ap2-rowbetween ap2-pad" style={{ paddingTop: 14 }}><b className="ap2-h3">أشخاص يزورون أيضاً</b></div>
                    <div className="gm-near">{['food-pizza', 'food-burger', 'food-salad', 'food-dessert'].map(p => <img key={p} src={ph(p)} alt="" />)}</div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 light ap2 ap2-gm gm-home">
            <div className="gm-map">
                <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="390" height="500" fill="#e8efe6" />
                    <path d="M0 120 Q120 90 200 160 T390 140 L390 0 L0 0Z" fill="#d9e7d2" />
                    <rect x="252" y="210" width="92" height="64" fill="#cfe3c7" rx="8" /><rect x="44" y="330" width="80" height="56" fill="#cfe3c7" rx="8" />
                    <path d="M-20 320 C90 280 200 380 420 300" stroke="#ffd166" strokeWidth="18" fill="none" /><path d="M-20 320 C90 280 200 380 420 300" stroke="#fff3c4" strokeWidth="12" fill="none" />
                    <path d="M170 -20 C150 120 230 260 190 520" stroke="#fff" strokeWidth="16" fill="none" /><path d="M170 -20 C150 120 230 260 190 520" stroke="#dfe7e0" strokeWidth="2" strokeDasharray="8 8" fill="none" />
                    <path d="M-20 180 C120 160 240 130 410 160" stroke="#fff" strokeWidth="11" fill="none" />
                    <path d="M-20 440 C120 420 260 470 410 430" stroke="#fff" strokeWidth="11" fill="none" />
                    <path d="M70 -20 C110 140 60 320 120 520" stroke="#fff" strokeWidth="9" fill="none" />
                    <path d="M310 -20 C280 160 350 320 300 520" stroke="#fff" strokeWidth="9" fill="none" />
                    <path d="M190 400 L150 320 L120 300 L80 250" stroke="#4285f4" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="80" cy="250" r="9" fill="#4285f4" stroke="#fff" strokeWidth="3" /><circle cx="190" cy="400" r="8" fill="#fff" stroke="#1a73e8" strokeWidth="4" />
                    <text x="205" y="245" fontSize="13" fill="#3c4043" fontWeight="700" fontFamily="Tajawal, sans-serif">حي الملقا</text>
                    <text x="60" y="390" fontSize="12" fill="#5f6368" fontFamily="Tajawal, sans-serif">طريق الملك فهد</text>
                    <text x="280" y="300" fontSize="12" fill="#5f6368" fontFamily="Tajawal, sans-serif">العليا</text>
                </svg>
                <div className="gmp-search"><button aria-label="القائمة" onClick={() => toast.show('قائمة الأماكن')}><Ico n="menu" s={19} /></button><div className="gm-sbox"><Ico n="search" s={16} /><input placeholder="بحث هنا" aria-label="بحث في الخرائط" onFocus={() => setSearch(true)} /><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={26} /></div></div>
                <div className="gm-fabs"><button aria-label="طبقات"><Ico n="grid" s={19} /></button><button aria-label="موقعي" onClick={() => toast.show('موقعك: حي الملقا، الرياض')}><Ico n="pin" s={19} /></button></div>
            </div>
            <div className="gm-sheet">
                <span className="gm-grab" />
                <div className="gm-cats ap2-scrollx">{['مطاعم', 'مقاهي', 'فنادق', 'ترفيه', 'محطات وقود', 'صيدليات', 'مولات'].map(c => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}><span><Ico n={c === 'مطاعم' ? 'food' : c === 'مقاهي' ? 'coffee' in {} ? 'food' : 'food' : c === 'فنادق' ? 'home' : c === 'ترفيه' ? 'star' : c === 'محطات وقود' ? 'car' : c === 'صيدليات' ? 'shield' : 'bag'} s={18} /></span>{c}</button>)}</div>
                <div className="gm-shead"><b>{cat} قريبة منك</b><button onClick={() => toast.show('خيارات الفرز')}>الأعلى تقييماً</button></div>
                <div className="gm-plist">{GM_PLACES.map(p => (
                    <button key={p.n} className="gm-pitem" onClick={() => setSel(p)}><img src={ph(p.img)} alt="" /><div><b>{p.n}</b><small>{p.c} · {p.price}</small><div className="gm-pmeta"><b>{p.r}</b><span className="ap2-stars">★</span><span>({p.rev})</span></div><small>{p.d}</small><em>{p.open}</em></div></button>
                ))}</div>
            </div>
            {search && (
                <P1Sheet title="بحث في الخرائط" onClose={() => { setSearch(false); toast.show('تم عرض النتائج'); }} className="ap1 light">
                    <div className="ap2-sheet-list gm-suggest"><input placeholder="مطاعم، مقاهي، فنادق…" aria-label="بحث" autoFocus /><div className="ap1-chips" style={{ padding: '8px 0' }}>{['مطاعم قريبة', 'مقاهي مختصة', 'كافد', 'بوليفارد سيتي'].map(s => <button key={s} className="ap1-chip" onClick={() => { setSearch(false); toast.show('عرض ' + s); }}>{s}</button>)}</div></div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   6) Google Translate
   ===================================================================== */
const DICT: Record<string, string> = {
    'كيف حالك': 'How are you?', 'صباح الخير': 'Good morning', 'شكراً': 'Thank you', 'الرياض عاصمة السعودية': 'Riyadh is the capital of Saudi Arabia',
    'مرحبا': 'Hello', 'أنا سعيد بلقائك': 'Nice to meet you', 'أين المطار؟': 'Where is the airport?', 'كم السعر؟': 'How much is it?',
    'hello': 'مرحباً', 'how are you?': 'كيف حالك؟', 'thank you': 'شكراً', 'good morning': 'صباح الخير', 'where is the airport?': 'أين المطار؟', 'how much is it?': 'كم السعر؟',
    'stay one': 'ابقَ الأول 👑', 'i love riyadh': 'أحب الرياض', 'good night': 'تصبح على خير', 'welcome': 'أهلاً وسهلاً',
};
const TR_HIST = ['صباح الخير', 'كم السعر؟', 'الرياض عاصمة السعودية', 'thank you'];
export const GoogleTranslateApp: React.FC<P> = () => {
    const [from, setFrom] = useState<'ar' | 'en'>('ar');
    const [text, setText] = useState('');
    const [aiOut, setAiOut] = useState('');
    const [loading, setLoading] = useState(false);
    const [hist, setHist] = useState<string[]>(TR_HIST);
    const [tab, setTab] = useState('text');
    const toast = useToast();
    const seqRef = useRef(0);
    const to = from === 'ar' ? 'en' : 'ar';
    const key = text.trim().toLowerCase();
    const dictHit = key ? DICT[key] : '';
    const out = !key ? '' : (dictHit || aiOut);

    useEffect(() => {
        const trimmed = text.trim();
        if (!trimmed || dictHit) {
            setAiOut('');
            setLoading(false);
            return;
        }
        const mySeq = ++seqRef.current;
        setLoading(true);
        const timer = window.setTimeout(async () => {
            try {
                const res = await translateTextAI(trimmed, from === 'ar' ? 'Arabic' : 'English', to === 'en' ? 'English' : 'Arabic');
                if (mySeq === seqRef.current) setAiOut(res);
            } catch {
                if (mySeq === seqRef.current) setAiOut('');
            } finally {
                if (mySeq === seqRef.current) setLoading(false);
            }
        }, 320);
        return () => window.clearTimeout(timer);
    }, [text, from, to, dictHit]);

    const speakTxt = (t: string, lang: 'ar' | 'en') => {
        if (!t.trim()) return;
        try {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(t);
                u.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
                window.speechSynthesis.speak(u);
                toast.show('🔊 جاري النطق…');
                return;
            }
        } catch { /* ignore */ }
        toast.show('النطق غير متاح');
    };

    return (
        <div className="aspv-page ap1 light ap2 ap2-gt">
            <header className="gt-hd"><button aria-label="القائمة" onClick={() => toast.show('القائمة')}><Ico n="menu" s={21} /></button><span className="gt-logo"><P1Avatar name="G" from="#4285f4" to="#1a73e8" size={28} /><b>ترجمة</b></span><button aria-label="السجل" onClick={() => toast.show('السجل')}><Ico n="clock" s={21} /></button></header>
            <div className="ap2-body">
                <div className="gt-langs"><button onClick={() => setFrom(f => f === 'ar' ? 'en' : 'ar')}>{from === 'ar' ? 'العربية' : 'الإنجليزية'}</button><button className="gt-swap" aria-label="تبديل اللغتين" onClick={() => { setFrom(to); if (out) setText(out); }}><Ico n="refresh" s={18} /></button><button onClick={() => setFrom(f => f === 'ar' ? 'en' : 'ar')}>{to === 'en' ? 'الإنجليزية' : 'العربية'}</button></div>
                {tab === 'text' && (<>
                    <div className="gt-box"><textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="اكتب أو الصق النص" aria-label="نص الإدخال" dir="auto" /><div className="gt-btools"><button aria-label="صوت" onClick={() => speakTxt(text, from)}><Ico n="volume" s={19} /></button><button aria-label="مسح" onClick={() => { setText(''); setAiOut(''); }}><Ico n="x" s={18} /></button></div></div>
                    <div className="gt-box out"><div className="gt-out" dir="auto">{loading && !out ? 'جاري الترجمة…' : (out || 'الترجمة')}</div><div className="gt-btools"><button aria-label="صوت" onClick={() => speakTxt(out, to)}><Ico n="volume" s={19} /></button><button aria-label="نسخ" onClick={() => { if (!out) return; navigator.clipboard?.writeText(out).catch(() => { }); toast.show('تم النسخ'); }}><Ico n="copy" s={18} /></button><button aria-label="مشاركة" onClick={() => toast.show('مشاركة')}><Ico n="share" s={18} /></button></div></div>
                    {text.trim() && <button className="gt-save" onClick={() => { setHist(h => [text.trim(), ...h.filter(x => x !== text.trim())].slice(0, 8)); toast.show('حُفظت العبارة'); }}><Ico n="star" s={16} /> حفظ الترجمة</button>}
                </>)}
                {tab === 'camera' && <div className="gt-cam"><div className="gt-camview"><img src={ph('coffee')} alt="" /><span>قهوة مختصة</span><span className="gt-camen">Specialty Coffee</span></div><p>وجّه الكاميرا نحو النص لترجمته فوراً</p><button className="ap2-pill" onClick={() => toast.show('جاري مسح النص…')}><Ico n="camera" s={17} /> مسح النص</button></div>}
                {tab === 'conv' && <div className="gt-conv"><div className="gt-cb"><b>أنت (العربية)</b><p>السلام عليكم، كيف حالك؟</p></div><div className="gt-cb me"><b>الطرف الآخر (English)</b><p>Hello, how are you?</p></div><button className="gt-mic" onClick={() => toast.show('تحدث الآن…')}><Ico n="mic" s={24} /></button><small>اضغط للتحدث</small></div>}
                <div className="gt-sec">العبارات المحفوظة</div>
                {hist.map(h => <button key={h} className="gt-hrow" onClick={() => { setText(h); setTab('text'); }}><span>{h}</span><small>{DICT[h.toLowerCase()] || '—'}</small></button>)}
            </div>
            <P1TabBar items={[{ k: 'text', l: 'نص', icon: 'translate' }, { k: 'camera', l: 'كاميرا', icon: 'camera' }, { k: 'conv', l: 'محادثة', icon: 'message' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};
