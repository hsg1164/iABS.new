import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, P1Switch, useToast, P1Toast } from '../page1/P1Kit';
import './page4-gov.css';

const Ico = P1Icon;

/* =====================================================================
   Page 4 — Government: Absher · Tawakkalna
   ===================================================================== */
type Kind = 'absher' | 'tawakkalna';
type Notice = { id: string; t: string; s: string; at: string; ic: string };
type Receipt = { id: string; t: string; amt: number; ref: string; at: string; method: string };
type Viol = { id: string; t: string; d: string; at: string; amt: number; paid: boolean; code: string };
type Doc = { k: string; t: string; ic: string; no: string; expiry: string; fee: number; period: string; years: number; note: string };
type Appt = { id: string; svc: string; center: string; date: string; time: string; status: 'upcoming' | 'done' | 'cancelled' };
type Permit = { id: string; t: string; ic: string; no: string; from: string; to: string; active: boolean; holder: string; org: string };
type Report = { id: string; t: string; cat: string; at: string; status: 'received' | 'progress' | 'done'; loc: string };

const VIOL_SEED: Viol[] = [
    { id: 'v1', t: 'تجاوز السرعة المحددة', d: 'طريق الملك فهد · الرياض', at: '2026-12-18', amt: 150, paid: false, code: '120' },
    { id: 'v2', t: 'استخدام الجوال أثناء القيادة', d: 'شارع التخصصي · الرياض', at: '2026-11-29', amt: 300, paid: false, code: '207' },
    { id: 'v3', t: 'وقوف في مكان ممنوع', d: 'حي الملقا · الرياض', at: '2026-10-14', amt: 100, paid: true, code: '104' },
];
const DOC_SEED: Doc[] = [
    { k: 'license', t: 'رخصة القيادة', ic: 'car', no: '1120 4482 9103', expiry: '2027-04-12', fee: 200, period: '5 سنوات', years: 5, note: 'رخصة قيادة خاصة · سارية' },
    { k: 'istimara', t: 'استمارة المركبة', ic: 'file', no: '4821 7730', expiry: '2027-01-20', fee: 150, period: 'سنة', years: 1, note: 'تويوتا كامري 2022 · أبيض' },
];
const APPT_SEED: Appt[] = [
    { id: 'ap0', svc: 'تجديد الهوية الوطنية', center: 'الأحوال المدنية · فرع الملقا', date: '2026-12-28', time: '10:30 ص', status: 'upcoming' },
];
const PERMIT_SEED: Permit[] = [
    { id: 'pm1', t: 'تصريح عمل حر', ic: 'briefcase', no: 'TWK-88410', from: '2026-12-01', to: '2027-03-01', active: true, holder: 'أبو سعد', org: 'منصة العمل الحر' },
    { id: 'pm2', t: 'تصريح دخول', ic: 'pin', no: 'TWK-77120', from: '2026-12-20', to: '2026-12-22', active: false, holder: 'أبو سعد', org: 'وزارة الحج والعمرة' },
    { id: 'pm3', t: 'تصريح زيارة', ic: 'calendar', no: 'TWK-65104', from: '2026-11-10', to: '2026-11-14', active: false, holder: 'أبو سعد', org: 'الهيئة العامة للترفيه' },
];
const REPORT_SEED: Report[] = [
    { id: 'rp1', t: 'حفرة في الطريق', cat: 'طرق', at: 'قبل 3 أيام', status: 'progress', loc: 'الرياض · حي الملقا · شارع أنس بن مالك' },
];
const FAMILY = [
    { n: 'أبو سعد', rel: 'رب الأسرة', id: '1••••••••3', from: '#f59e0b', to: '#7c2d12', status: 'محصن ✓', color: '#16a34a', dob: '1988', extra: 'ذكر · متزوج' },
    { n: 'أم سعد', rel: 'الزوجة', id: '2••••••••8', from: '#ec4899', to: '#831843', status: 'محصنة ✓', color: '#16a34a', dob: '1991', extra: 'أنثى · متزوجة' },
    { n: 'سعد', rel: 'الابن', id: '1••••••••7', from: '#0ea5e9', to: '#1e3a8a', status: 'محصن ✓', color: '#16a34a', dob: '2016', extra: 'ذكر · طالب' },
    { n: 'نورة', rel: 'الابنة', id: '2••••••••5', from: '#a855f7', to: '#4c1d95', status: 'محصنة ✓', color: '#16a34a', dob: '2019', extra: 'أنثى · طالبة' },
];
const CENTERS: Record<Kind, string[]> = {
    absher: ['الأحوال المدنية · فرع الملقا', 'المرور · فرع شمال الرياض', 'الجوازات · فرع العليا', 'أبشر · مركز خدمات الرياض'],
    tawakkalna: ['المركز الصحي · حي الملقا', 'مستشفى الملك فهد', 'مركز اللقاحات · الرياض بارك', 'المستوصف التخصصي · العليا'],
};
const ABSHER_SERVICES: { k: string; t: string; ic: string; page?: string }[] = [
    { k: 'traffic', t: 'المرور', ic: 'car', page: 'traffic' },
    { k: 'civil', t: 'الأحوال المدنية', ic: 'person', page: 'civil' },
    { k: 'passport', t: 'الجوازات', ic: 'book', page: 'passport' },
    { k: 'visa', t: 'التأشيرات', ic: 'globe', page: 'passport' },
    { k: 'appt', t: 'المواعيد', ic: 'calendar', page: 'appointments' },
    { k: 'pay', t: 'المدفوعات', ic: 'card', page: 'payments' },
    { k: 'family', t: 'أسرتي', ic: 'user-plus', page: 'family' },
    { k: 'work', t: 'الأعمال', ic: 'briefcase', page: 'business' },
];
const TWK_SERVICES: { k: string; t: string; ic: string; page?: string }[] = [
    { k: 'health', t: 'صحتي', ic: 'heart', page: 'health' },
    { k: 'permits', t: 'التصاريح', ic: 'file', page: 'permits' },
    { k: 'appt', t: 'المواعيد', ic: 'calendar', page: 'appointments' },
    { k: 'reports', t: 'البلاغات', ic: 'megaphone', page: 'reports' },
    { k: 'family', t: 'أسرتي', ic: 'person', page: 'family' },
    { k: 'volunteer', t: 'التطوع', ic: 'sparkle', page: 'volunteer' },
    { k: 'cert', t: 'الشهادة الصحية', ic: 'shield', page: 'health' },
    { k: 'services', t: 'الخدمات', ic: 'grid', page: 'services' },
];

const nowAt = () => new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date());
const money = (n: number) => `${n.toLocaleString('en-US')} ر.س`;
const dateFmt = (iso: string) => {
    try { return new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z')); } catch { return iso; }
};
const addYears = (iso: string, years: number) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() + years); return d.toISOString().slice(0, 10); };

const QrBox: React.FC<{ seed?: number; size?: number; dark?: string }> = ({ seed = 7, size = 156, dark = '#0c2f1e' }) => {
    const cells: boolean[] = [];
    for (let i = 0; i < 21 * 21; i++) cells.push((((i + 3) * 2654435761 + seed * 7919) >>> 0) % 7 < 3);
    const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= 14 && y < 7) || (x < 7 && y >= 14);
    return (
        <svg width={size} height={size} viewBox="0 0 21 21" className="p4g-qr" shapeRendering="crispEdges">
            <rect width="21" height="21" rx="1" fill="#fff" />
            {cells.map((c, i) => {
                const x = i % 21, y = Math.floor(i / 21);
                const on = finder(x, y)
                    ? ((x % 14) === 0 || (x % 14) === 6 || (y % 14) === 0 || (y % 14) === 6 || ((x % 14) >= 2 && (x % 14) <= 4 && (y % 14) >= 2 && (y % 14) <= 4))
                    : c;
                return on ? <rect key={i} x={x} y={y} width="1" height="1" fill={dark} /> : null;
            })}
        </svg>
    );
};

const GovApp: React.FC<ScreenProps & { kind: Kind }> = ({ kind }) => {
    const toast = useToast();
    const isAbsher = kind === 'absher';
    const [tab, setTab] = useState<'home' | 'services' | 'family' | 'me'>('home');
    const [page, setPage] = useState<string | null>(null);

    /* shared state */
    const [viol, setViol] = useState<Viol[]>(VIOL_SEED);
    const [docs, setDocs] = useState<Doc[]>(DOC_SEED);
    const [appts, setAppts] = useState<Appt[]>(APPT_SEED);
    const [receipts, setReceipts] = useState<Receipt[]>([]);
    const [permits, setPermits] = useState<Permit[]>(PERMIT_SEED);
    const [reports, setReports] = useState<Report[]>(REPORT_SEED);
    const [notices, setNotices] = useState<Notice[]>(isAbsher ? [
        { id: 'n1', t: 'فاتورة مخالفة مرورية', s: 'مخالفة تجاوز السرعة · 150 ر.س · يرجى السداد', at: 'اليوم 08:15', ic: 'car' },
        { id: 'n2', t: 'موعد الأحوال المدنية', s: 'تجديد الهوية الوطنية · 28 ديسمبر · 10:30 ص', at: 'أمس 19:40', ic: 'calendar' },
        { id: 'n3', t: 'تجديد الاستمارة', s: 'تبقى 26 يوماً على انتهاء استمارة المركبة', at: 'أمس 09:00', ic: 'file' },
    ] : [
        { id: 'n1', t: 'تحديث الحالة الصحية', s: 'حالتك محصن · الجرعة التنشيطية سارية', at: 'اليوم 07:30', ic: 'shield' },
        { id: 'n2', t: 'تصريح جديد', s: 'تم إصدار تصريح عمل حر بنجاح', at: 'أمس 14:10', ic: 'briefcase' },
        { id: 'n3', t: 'بلاغ قيد المعالجة', s: 'بلاغ حفرة في الطريق · حي الملقا', at: 'قبل 3 أيام', ic: 'megaphone' },
    ]);
    const [unread, setUnread] = useState(true);

    /* sheets */
    const [notifOpen, setNotifOpen] = useState(false);
    const [idSheet, setIdSheet] = useState(false);
    const [certSheet, setCertSheet] = useState(false);
    const [payTarget, setPayTarget] = useState<{ title: string; amt: number; kind: 'viol' | 'all' | 'doc' | 'permit'; ids?: string[]; docK?: string; permitId?: string; details: [string, string][] } | null>(null);
    const [payMethod, setPayMethod] = useState('مدى •••• 4821');

    /* traffic / docs */
    const [renewDoc, setRenewDoc] = useState<Doc | null>(null);
    const [docDone, setDocDone] = useState<Doc | null>(null);

    /* civil */
    const [idReqReason, setIdReqReason] = useState('فقدان / تالف');
    const [idReq, setIdReq] = useState<string | null>(null);
    const [civilTab, setCivilTab] = useState<'id' | 'family' | 'address'>('id');

    /* passport */
    const [visaType, setVisaType] = useState('زيارة عائلية');
    const [visaDone, setVisaDone] = useState(false);
    const [passportRenew, setPassportRenew] = useState<string | null>(null);

    /* appointments */
    const [bookOpen, setBookOpen] = useState(false);
    const [bSvc, setBSvc] = useState(isAbsher ? 'تجديد الهوية الوطنية' : 'استشارة طبية عامة');
    const [bCenter, setBCenter] = useState(CENTERS[kind][0]);
    const [bDay, setBDay] = useState('');
    const [bTime, setBTime] = useState('');
    const [bErr, setBErr] = useState('');

    /* tawakkalna permits/reports */
    const [permitOpen, setPermitOpen] = useState<Permit | null>(null);
    const [issueOpen, setIssueOpen] = useState(false);
    const [issueType, setIssueType] = useState('تصريح عمل حر');
    const [issueDur, setIssueDur] = useState('3 أشهر');
    const [repCat, setRepCat] = useState('طرق');
    const [repLoc, setRepLoc] = useState('الرياض · حي الملقا');
    const [repDesc, setRepDesc] = useState('');
    const [repErr, setRepErr] = useState('');

    /* me toggles */
    const [notifOn, setNotifOn] = useState(true);
    const [bioOn, setBioOn] = useState(true);

    const days = useMemo(() => Array.from({ length: 6 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() + i + 1);
        const key = d.toISOString().slice(0, 10);
        return {
            key,
            wd: new Intl.DateTimeFormat('ar-SA-u-gregory', { weekday: 'short', timeZone: 'UTC' }).format(d),
            dd: new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d),
        };
    }), []);
    const SLOTS = ['09:00 ص', '10:30 ص', '12:00 م', '01:30 م', '04:00 م', '06:30 م'];

    const unpaidViol = viol.filter(v => !v.paid);
    const pendingDocs = docs.filter(d => new Date(d.expiry + 'T00:00:00Z').getTime() - Date.now() < 60 * 86400000);
    const upcoming = appts.filter(a => a.status === 'upcoming');
    const totalDue = unpaidViol.reduce((a, v) => a + v.amt, 0);
    const services = isAbsher ? ABSHER_SERVICES : TWK_SERVICES;

    const go = (p?: string) => { if (p) setPage(p); if (p !== 'appointments') setTab('home'); };

    /* ---------- payments ---------- */
    const askPayDoc = (d: Doc) => {
        setPayTarget({
            title: `تجديد ${d.t}`, amt: d.fee, kind: 'doc', docK: d.k,
            details: [['الخدمة', `تجديد ${d.t}`], ['المدة', d.period], ['رسوم التجديد', money(d.fee)], ['رقم الوثيقة', d.no]],
        });
    };
    const confirmPay = () => {
        if (!payTarget) return;
        const ref = 'AB' + Math.floor(100000000 + Math.random() * 899999999);
        const receipt: Receipt = { id: ref, t: payTarget.title, amt: payTarget.amt, ref, at: `اليوم ${nowAt()}`, method: payMethod };
        if (payTarget.kind === 'viol' && payTarget.ids) {
            setViol(prev => prev.map(v => payTarget.ids!.includes(v.id) ? { ...v, paid: true } : v));
        } else if (payTarget.kind === 'all') {
            setViol(prev => prev.map(v => ({ ...v, paid: true })));
        } else if (payTarget.kind === 'doc' && payTarget.docK) {
            const d = docs.find(x => x.k === payTarget.docK)!;
            const updated = { ...d, expiry: addYears(d.expiry, d.years) };
            setDocs(prev => prev.map(x => x.k === d.k ? updated : x));
            setDocDone(updated);
        }
        setReceipts(prev => [receipt, ...prev]);
        setPayTarget(null);
        toast.show('تمت عملية السداد بنجاح ✓');
    };

    /* ---------- appointments ---------- */
    const confirmBook = () => {
        if (!bDay || !bTime) { setBErr('اختر اليوم والوقت المناسبين'); return; }
        const apt: Appt = { id: 'ap' + Date.now(), svc: bSvc, center: bCenter, date: bDay, time: bTime, status: 'upcoming' };
        setAppts(prev => [apt, ...prev]);
        setBookOpen(false); setBDay(''); setBTime(''); setBErr('');
        toast.show('تم حجز الموعد بنجاح ✓');
        setPage('appointments');
    };
    const cancelAppt = (a: Appt) => {
        setAppts(prev => prev.map(x => x.id === a.id ? { ...x, status: 'cancelled' } : x));
        toast.show('تم إلغاء الموعد');
    };

    /* ---------- tawakkalna permits / reports ---------- */
    const issuePermit = () => {
        const durDays = issueDur === 'يوم واحد' ? 1 : issueDur === 'أسبوع' ? 7 : issueDur === 'شهر' ? 30 : 90;
        const from = new Date().toISOString().slice(0, 10);
        const toD = new Date(); toD.setDate(toD.getDate() + durDays);
        const to = toD.toISOString().slice(0, 10);
        const ic = issueType.includes('عمل') ? 'briefcase' : issueType.includes('دخول') ? 'pin' : issueType.includes('زيارة') ? 'calendar' : 'file';
        const p: Permit = { id: 'pm' + Date.now(), t: issueType, ic, no: 'TWK-' + Math.floor(10000 + Math.random() * 89999), from, to, active: true, holder: 'أبو سعد', org: issueType.includes('عمل') ? 'منصة العمل الحر' : issueType.includes('عمرة') ? 'وزارة الحج والعمرة' : 'الجهة المختصة' };
        setPermits(prev => [p, ...prev]);
        setIssueOpen(false);
        toast.show('تم إصدار التصريح بنجاح ✓');
        setPermitOpen(p);
    };
    const submitReport = () => {
        if (!repDesc.trim()) { setRepErr('يرجى وصف المشكلة'); return; }
        const r: Report = { id: 'rp' + Date.now(), t: repDesc.trim().slice(0, 40), cat: repCat, at: 'الآن', status: 'received', loc: repLoc };
        setReports(prev => [r, ...prev]);
        setRepDesc(''); setRepErr('');
        toast.show('تم إرسال البلاغ · رقم البلاغ ' + r.id.slice(-5) + ' ✓');
    };

    const notifCount = unread ? notices.length : 0;
    const markRead = () => { setUnread(false); setNotifOpen(false); toast.show('تم تعليم جميع الإشعارات كمقروءة'); };

    /* ============================================================ HEADER */
    const pageTitles: Record<string, [string, string]> = {
        traffic: ['المرور', 'المخالفات والوثائق'], civil: ['الأحوال المدنية', 'الهوية وسجل الأسرة'], passport: ['الجوازات والتأشيرات', 'الوثائق والسفر'],
        appointments: ['المواعيد', 'حجز وإدارة مواعيدك'], payments: ['المدفوعات', 'سداد الفواتير والمخالفات'], family: ['أسرتي', 'أفراد الأسرة والخدمات'],
        business: ['الأعمال', 'خدمات المنشآت'], health: ['صحتي', 'الحالة الصحية والشهادة'], permits: ['التصاريح', 'إصدار وإدارة التصاريح'],
        reports: ['البلاغات', 'بلّغ عن مشكلة في حيّك'], volunteer: ['التطوع', 'فرص تطوعية قريبة منك'], services: ['جميع الخدمات', 'خدمات توكلنا'],
    };

    if (page) {
        const [pt, ps] = pageTitles[page] || ['الخدمة', ''];
        return (
            <div className={`aspv-page ap1 light p4g p4g--${kind}`}>
                <header className="p4g-pagehead">
                    <button type="button" className="p4g-back" aria-label="رجوع" onClick={() => { setPage(null); setTab('home'); }}><Ico n="chev-r" s={21} /></button>
                    <div><h2>{pt}</h2><small>{ps}</small></div>
                    <button type="button" className="p4g-hbtn" aria-label="مساعدة" onClick={() => toast.show('مركز المساعدة: 920000000 · على مدار الساعة')}><Ico n="info" s={19} /></button>
                </header>
                <div className="p4g-body" key={page}>
                    {/* ================= TRAFFIC ================= */}
                    {page === 'traffic' && (
                        <>
                            <div className="p4g-doclist">
                                {docs.map(d => {
                                    const dl = Math.ceil((new Date(d.expiry + 'T00:00:00Z').getTime() - Date.now()) / 86400000);
                                    const soon = dl < 60;
                                    return (
                                        <div key={d.k} className="p4g-doc">
                                            <span className={`p4g-docic${soon ? ' warn' : ''}`}><Ico n={d.ic} s={22} /></span>
                                            <div className="p4g-docmain"><b>{d.t}</b><small dir="ltr">{d.no}</small><em className={soon ? 'warn' : ''}>{dl > 0 ? `سارية · تنتهي ${dateFmt(d.expiry)} (${dl} يوم)` : `منتهية منذ ${Math.abs(dl)} يوم`}</em></div>
                                            <button type="button" className="p4g-minibtn" onClick={() => setRenewDoc(d)}>تجديد</button>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="p4g-sec"><b>المخالفات المرورية</b><small>{unpaidViol.length} غير مسددة</small></div>
                            {unpaidViol.length > 0 && (
                                <div className="p4g-duecard">
                                    <div><small>إجمالي المخالفات المستحقة</small><b>{money(totalDue)}</b></div>
                                    <button type="button" onClick={() => setPayTarget({ title: 'سداد جميع المخالفات', amt: totalDue, kind: 'all', details: [['عدد المخالفات', String(unpaidViol.length)], ['الإجمالي', money(totalDue) + ' (خصم 50% مطبق)'], ['مهلة السداد', '14 يوماً من تاريخ الإشعار']] })}>سداد الكل</button>
                                </div>
                            )}
                            <div className="p4g-vlist">
                                {viol.map(v => (
                                    <div key={v.id} className={`p4g-vrow${v.paid ? ' paid' : ''}`}>
                                        <span><Ico n={v.paid ? 'check' : 'car'} s={18} /></span>
                                        <div><b>{v.t}</b><small>{v.d} · {dateFmt(v.at)} · رمز {v.code}</small></div>
                                        <div className="p4g-vamt"><b>{money(v.amt)}</b>{v.paid ? <em className="ok">مسددة ✓</em> : <button type="button" onClick={() => setPayTarget({ title: `سداد مخالفة: ${v.t}`, amt: v.amt, kind: 'viol', ids: [v.id], details: [['المخالفة', v.t], ['الموقع', v.d], ['التاريخ', dateFmt(v.at)], ['رمز المخالفة', v.code], ['المبلغ', money(v.amt)]] })}>سداد</button>}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="p4g-info"><Ico n="info" s={16} /><p>خصم 50% على سداد المخالفات خلال 14 يوماً من تاريخ الإشعار وفق لائحة المرور. تُسدد المخالفات عبر منصة أبشر أو تطبيقها.</p></div>
                            <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم إرسال طلب الاعتراض على المخالفة للمراجعة')}><Ico n="flag" s={17} /> اعتراض على مخالفة</button>
                        </>
                    )}

                    {/* ================= CIVIL ================= */}
                    {page === 'civil' && (
                        <>
                            <div className="p4g-tabs3">
                                {([['id', 'الهوية'], ['family', 'سجل الأسرة'], ['address', 'العنوان الوطني']] as const).map(([k, l]) => <button type="button" key={k} className={civilTab === k ? 'on' : ''} onClick={() => setCivilTab(k)}>{l}</button>)}
                            </div>
                            {civilTab === 'id' && (
                                <>
                                    <div className="p4g-idcard">
                                        <div className="p4g-idtop"><span className="p4g-idlogo">أبشر</span><span className="p4g-idchip"><Ico n="wifi" s={18} /></span></div>
                                        <div className="p4g-idbody">
                                            <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={62} />
                                            <div className="p4g-idinfo">
                                                <b>أبو سعد</b>
                                                <small dir="ltr">1••••••••3</small>
                                                <em>الجنسية: سعودي · تاريخ الميلاد: 1988/05/14</em>
                                                <em>تاريخ الإصدار: 2021/06/02 · الانتهاء: 2031/06/02</em>
                                            </div>
                                        </div>
                                        <div className="p4g-idfoot"><small>المملكة العربية السعودية · وزارة الداخلية · الأحوال المدنية</small><QrBox seed={3} size={54} dark="#0c2f1e" /></div>
                                    </div>
                                    <div className="p4g-quick">
                                        <button type="button" onClick={() => toast.show('تم نسخ رقم الهوية الوطنية ✓')}><span><Ico n="copy" s={20} /></span>نسخ الرقم</button>
                                        <button type="button" onClick={() => toast.show('تم حفظ الهوية الرقمية في الصور ✓')}><span><Ico n="download" s={20} /></span>حفظ الهوية</button>
                                        <button type="button" onClick={() => toast.show('الهوية الرقمية معتمدة لدى جميع الجهات الحكومية ✓')}><span><Ico n="shield" s={20} /></span>التحقق</button>
                                        <button type="button" onClick={() => toast.show('تم إرسال نسخة من الهوية إلى بريدك المسجل ✓')}><span><Ico n="mail" s={20} /></span>مشاركة</button>
                                    </div>
                                    <div className="p4g-sec"><b>طلب بدل هوية</b><small>رسوم الخدمة 50 ر.س</small></div>
                                    <div className="p4g-card">
                                        <div className="p4g-field"><span>سبب الطلب</span><select value={idReqReason} onChange={e => setIdReqReason(e.target.value)}>{['فقدان / تالف', 'تغيير بيانات', 'انتهاء صلاحية', 'بدل فاقد'].map(r => <option key={r}>{r}</option>)}</select></div>
                                        {idReq && <div className="p4g-okbox"><Ico n="check" s={17} /> تم تسجيل طلبك رقم {idReq} · سيُنجز خلال 3 أيام عمل</div>}
                                        <button type="button" className="p4g-bigbtn" disabled={!!idReq} onClick={() => { const ref = 'NID-' + Math.floor(100000 + Math.random() * 899999); setIdReq(ref); toast.show('تم تسجيل طلب بدل الهوية ✓'); }}><Ico n="card" s={17} /> {idReq ? 'الطلب قيد التنفيذ' : 'تقديم طلب بدل هوية'}</button>
                                    </div>
                                </>
                            )}
                            {civilTab === 'family' && (
                                <>
                                    <div className="p4g-card p4g-famrec">
                                        <div className="p4g-famrechead"><span><Ico n="file" s={22} /></span><div><b>سجل الأسرة</b><small>رقم السجل: 1024 8892 110</small></div><em>4 أفراد</em></div>
                                        {FAMILY.map(f => (
                                            <div key={f.n} className="p4g-famrow">
                                                <P1Avatar name={f.n[0]} from={f.from} to={f.to} size={36} />
                                                <div><b>{f.n}</b><small>{f.rel} · {f.extra}</small></div>
                                                <em dir="ltr">{f.id}</em>
                                            </div>
                                        ))}
                                    </div>
                                    <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم حفظ نسخة PDF من سجل الأسرة ✓')}><Ico n="download" s={17} /> تحميل السجل (PDF)</button>
                                </>
                            )}
                            {civilTab === 'address' && (
                                <div className="p4g-card">
                                    <div className="p4g-addr"><span><Ico n="pin" s={22} /></span><div><b>العنوان الوطني</b><small>الرياض · حي الملقا · شارع أنس بن مالك</small><em>الرمز البريدي: 13521 · الرقم الإضافي: 2482</em></div></div>
                                    <div className="p4g-addrmini">
                                        <div><small>المدينة</small><b>الرياض</b></div><div><small>الحي</small><b>الملقا</b></div><div><small>الشارع</small><b>أنس بن مالك</b></div>
                                    </div>
                                    <button type="button" className="p4g-bigbtn" onClick={() => toast.show('تم إرسال طلب تعديل العنوان الوطني ✓')}><Ico n="edit" s={17} /> تعديل العنوان</button>
                                </div>
                            )}
                        </>
                    )}

                    {/* ================= PASSPORT ================= */}
                    {page === 'passport' && (
                        <>
                            <div className="p4g-passport">
                                <div className="p4g-pptop"><span>المملكة العربية السعودية<br /><small>Kingdom of Saudi Arabia</small></span><Ico n="globe" s={24} /></div>
                                <div className="p4g-ppmid"><div><small>رقم الجواز</small><b dir="ltr">X12537481</b></div><div><small>نوع الجواز</small><b>عادي · 10 سنوات</b></div></div>
                                <div className="p4g-ppbot"><div><small>الاسم</small><b>ABU SAAD / AL HARBI</b></div><div><small>تاريخ الانتهاء</small><b dir="ltr">2031/08/22</b></div></div>
                            </div>
                            <div className="p4g-quick">
                                <button type="button" onClick={() => setPassportRenew('تجديد الجواز')}><span><Ico n="book" s={20} /></span>تجديد الجواز</button>
                                <button type="button" onClick={() => setPassportRenew('إصدار جواز لأول مرة')}><span><Ico n="plus" s={20} /></span>جواز جديد</button>
                                <button type="button" onClick={() => { setVisaDone(false); toast.show('استعلم عن حالة التأشيرة من النموذج أدناه'); }}><span><Ico n="globe" s={20} /></span>استعلام تأشيرة</button>
                                <button type="button" onClick={() => toast.show('الصلاحية: 8 سنوات و7 أشهر متبقية')}><span><Ico n="clock" s={20} /></span>الصلاحية</button>
                            </div>
                            <div className="p4g-sec"><b>الاستعلام عن التأشيرات</b><small>وزارة الخارجية</small></div>
                            <div className="p4g-card">
                                <div className="p4g-field"><span>نوع التأشيرة</span><select value={visaType} onChange={e => { setVisaType(e.target.value); setVisaDone(false); }}>{['زيارة عائلية', 'زيارة تجارية', 'عمرة', 'عمل', 'سياحة'].map(v => <option key={v}>{v}</option>)}</select></div>
                                {visaDone ? (
                                    <div className="p4g-visaresult">
                                        <span><Ico n="check" s={26} /></span>
                                        <div><b>تمت الموافقة على طلب {visaType}</b><small>رقم الطلب: VIS-{Math.floor(1000000 + Math.random() * 8999999)} · صلاحية 90 يوماً</small></div>
                                    </div>
                                ) : (
                                    <button type="button" className="p4g-bigbtn" onClick={() => { setVisaDone(true); toast.show('تم الاستعلام بنجاح: الطلب موافق عليه ✓'); }}><Ico n="search" s={17} /> استعلام عن الطلب</button>
                                )}
                            </div>
                            <div className="p4g-info"><Ico n="info" s={16} /><p>تأكد من صلاحية جواز السفر لمدة لا تقل عن 6 أشهر قبل السفر. يمكنك تجديد الجواز إلكترونياً عبر أبشر.</p></div>
                        </>
                    )}

                    {/* ================= APPOINTMENTS ================= */}
                    {page === 'appointments' && (
                        <>
                            <button type="button" className="p4g-bigbtn" onClick={() => { setBErr(''); setBDay(''); setBTime(''); setBookOpen(true); }}><Ico n="plus" s={18} /> حجز موعد جديد</button>
                            <div className="p4g-sec"><b>مواعيدي</b><small>{upcoming.length} قادم</small></div>
                            {appts.length === 0 && <div className="p4g-empty"><Ico n="calendar" s={32} /><b>لا توجد مواعيد</b><p>احجز موعدك في أقرب مركز خدمة.</p></div>}
                            {appts.map(a => (
                                <div key={a.id} className={`p4g-appt${a.status}`}>
                                    <div className="p4g-apptdate"><b>{a.date.slice(8, 10)}</b><small>{new Intl.DateTimeFormat('ar-SA-u-gregory', { month: 'short', timeZone: 'UTC' }).format(new Date(a.date + 'T00:00:00Z'))}</small></div>
                                    <div className="p4g-apptmain"><b>{a.svc}</b><small><Ico n="pin" s={11} /> {a.center}</small><small><Ico n="clock" s={11} /> {a.time}</small><em className={a.status}>{a.status === 'upcoming' ? 'قادم' : a.status === 'done' ? 'مكتمل' : 'ملغي'}</em></div>
                                    {a.status === 'upcoming' && <button type="button" className="p4g-minibtn ghost" onClick={() => cancelAppt(a)}>إلغاء</button>}
                                </div>
                            ))}
                        </>
                    )}

                    {/* ================= PAYMENTS ================= */}
                    {page === 'payments' && (
                        <>
                            <div className="p4g-duecard">
                                <div><small>إجمالي المستحق</small><b>{money(totalDue)}</b></div>
                                <button type="button" disabled={totalDue === 0} onClick={() => { if (totalDue === 0) return; setPayTarget({ title: 'سداد جميع المستحقات', amt: totalDue, kind: 'all', details: [['المخالفات', `${unpaidViol.length} مخالفة`], ['الإجمالي', money(totalDue)], ['طريقة الدفع', 'مدى / Apple Pay']] }); }}>سداد الكل</button>
                            </div>
                            <div className="p4g-sec"><b>المخالفات المستحقة</b><small>{unpaidViol.length} بند</small></div>
                            {unpaidViol.length === 0 ? <div className="p4g-okbox"><Ico n="check" s={17} /> لا توجد مخالفات مستحقة · شكراً لالتزامك</div> : unpaidViol.map(v => (
                                <div key={v.id} className="p4g-vrow">
                                    <span><Ico n="car" s={18} /></span>
                                    <div><b>{v.t}</b><small>{v.d} · {dateFmt(v.at)}</small></div>
                                    <div className="p4g-vamt"><b>{money(v.amt)}</b><button type="button" onClick={() => setPayTarget({ title: `سداد مخالفة: ${v.t}`, amt: v.amt, kind: 'viol', ids: [v.id], details: [['المخالفة', v.t], ['الموقع', v.d], ['التاريخ', dateFmt(v.at)], ['المبلغ', money(v.amt)]] })}>سداد</button></div>
                                </div>
                            ))}
                            <div className="p4g-sec"><b>سندات السداد</b><small>{receipts.length} عملية</small></div>
                            {receipts.length === 0 ? <div className="p4g-empty small"><Ico n="wallet" s={26} /><p>ستظهر سندات السداد هنا بعد أول عملية دفع.</p></div> : receipts.map(r => (
                                <div key={r.id} className="p4g-receipt">
                                    <span><Ico n="check" s={17} /></span>
                                    <div><b>{r.t}</b><small>سند {r.ref} · {r.at} · {r.method}</small></div>
                                    <em>{money(r.amt)}</em>
                                </div>
                            ))}
                        </>
                    )}

                    {/* ================= FAMILY ================= */}
                    {(page === 'family' || page === 'services') && page === 'family' && (
                        <>
                            <div className="p4g-sec"><b>أفراد الأسرة</b><small>{FAMILY.length} أفراد</small></div>
                            {FAMILY.map(f => (
                                <div key={f.n} className="p4g-famcard">
                                    <div className="p4g-famhead"><P1Avatar name={f.n[0]} from={f.from} to={f.to} size={46} /><div><b>{f.n}</b><small>{f.rel} · {f.extra}</small></div><em style={{ color: f.color, background: f.color + '1a' }}>{f.status}</em></div>
                                    <div className="p4g-famacts">
                                        <button type="button" onClick={() => { go(isAbsher ? 'civil' : 'family'); toast.show(`${f.n} · بيانات الهوية: ${f.id}`); }}><Ico n="card" s={15} /> الهوية</button>
                                        <button type="button" onClick={() => { setBSvc(isAbsher ? 'تجديد الهوية الوطنية' : 'استشارة طبية عامة'); setBErr(''); setBDay(''); setBTime(''); setBookOpen(true); }}><Ico n="calendar" s={15} /> موعد</button>
                                        <button type="button" onClick={() => toast.show(`${f.n}: ${f.status} · ${f.dob}`)}><Ico n="shield" s={15} /> الحالة</button>
                                    </div>
                                </div>
                            ))}
                            <div className="p4g-info"><Ico n="info" s={16} /><p>يمكنك إدارة خدمات أفراد أسرتك المسجلين في سجلك عبر {isAbsher ? 'أبشر' : 'توكلنا'} بصلاحيات محددة.</p></div>
                        </>
                    )}

                    {/* ================= BUSINESS ================= */}
                    {page === 'business' && (
                        <>
                            <div className="p4g-card p4g-bizcard">
                                <span><Ico n="briefcase" s={24} /></span>
                                <div><b>مؤسسة أبو سعد للتجارة</b><small>سجل تجاري: 1010 8877 221 · الرقم الضريبي: 3001 2233 4455</small><em className="ok">نشط · الاشتراك ساري</em></div>
                            </div>
                            <div className="p4g-servgrid">
                                {[['تعديل السجل', 'edit', 'تم حفظ التعديلات'], ['إصدار سجل', 'plus', 'طلب إصدار سجل قيد المعالجة'], ['الالتزامات', 'file', 'لا توجد التزامات متأخرة'], ['العمالة', 'person', 'لديك 4 عمال مسجلين'], ['الزكاة والدخل', 'bank', 'لا توجد إقرارات مستحقة'], ['الشعار التجاري', 'sparkle', 'العلامة التجارية مسجلة ✓']].map(([t, ic, msg]) => (
                                    <button type="button" key={t} onClick={() => toast.show(msg)}><span><Ico n={ic} s={20} /></span><b>{t}</b></button>
                                ))}
                            </div>
                        </>
                    )}

                    {/* ================= HEALTH ================= */}
                    {page === 'health' && (
                        <>
                            <div className="p4g-healthcard">
                                <div className="p4g-healthtop"><span><Ico n="shield" s={22} /></span><div><b>محصن ✓</b><small>آخر تحديث للحالة: اليوم {nowAt()}</small></div><em>3 جرعات</em></div>
                                <div className="p4g-doserow">
                                    {[['الجرعة الأولى', '2024-02-10'], ['الجرعة الثانية', '2024-03-03'], ['الجرعة التنشيطية', '2025-09-18']].map(([t, d]) => (
                                        <div key={t}><span><Ico n="check" s={14} /></span><b>{t}</b><small>{dateFmt(d)}</small></div>
                                    ))}
                                </div>
                                <button type="button" onClick={() => setCertSheet(true)}><Ico n="qr" s={17} /> عرض الشهادة الصحية</button>
                            </div>
                            <div className="p4g-sec"><b>نتائج الفحوصات</b><small>آخر 3 نتائج</small></div>
                            {[['فحص الدم الشامل', 'مستشفى الملك فهد', '2026-12-02', 'طبيعي'], ['فحص السكر', 'المركز الصحي · الملقا', '2026-11-15', 'طبيعي'], ['أشعة الصدر', 'مستشفى الحمادي', '2026-10-08', 'سليم']].map(([t, c, d, r]) => (
                                <div key={t} className="p4g-labrow"><span><Ico n="heart" s={18} /></span><div><b>{t}</b><small>{c} · {dateFmt(d)}</small></div><em>{r}</em></div>
                            ))}
                            <div className="p4g-sec"><b>أدوية ووصفات</b><small>وصفة نشطة</small></div>
                            <div className="p4g-card p4g-rx">
                                <div className="p4g-rxhead"><span><Ico n="file" s={20} /></span><div><b>وصفة إلكترونية</b><small>مجمع النخيل الطبي · د. خالد العمري</small></div><em>نشطة</em></div>
                                {['أموكسيسيلين 500mg — كبسولة كل 8 ساعات لمدة 5 أيام', 'باراسيتامول 500mg — عند الحاجة'].map(med => (
                                    <div key={med} className="p4g-medrow"><Ico n="circle" s={12} /><span>{med}</span></div>
                                ))}
                                <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم إرسال الوصفة إلى صيدلية النهدي · جاهزة خلال 15 دقيقة ✓')}><Ico n="send" s={16} /> إرسال للصيدلية</button>
                            </div>
                        </>
                    )}

                    {/* ================= PERMITS ================= */}
                    {page === 'permits' && (
                        <>
                            <button type="button" className="p4g-bigbtn" onClick={() => { setIssueOpen(true); }}><Ico n="plus" s={18} /> إصدار تصريح جديد</button>
                            <div className="p4g-sec"><b>تصاريحي</b><small>{permits.filter(p => p.active).length} نشط</small></div>
                            {permits.map(p => (
                                <button type="button" key={p.id} className={`p4g-permit${p.active ? '' : ' off'}`} onClick={() => setPermitOpen(p)}>
                                    <span><Ico n={p.ic} s={21} /></span>
                                    <div><b>{p.t}</b><small>{p.org} · {dateFmt(p.from)} إلى {dateFmt(p.to)}</small><em dir="ltr">{p.no}</em></div>
                                    <em className={p.active ? 'ok' : ''}>{p.active ? 'نشط' : 'منتهي'}</em>
                                    <Ico n="chev-l" s={16} />
                                </button>
                            ))}
                            <div className="p4g-info"><Ico n="info" s={16} /><p>التصاريح الصادرة عبر توكلنا معتمدة إلكترونياً ولا تحتاج نسخة ورقية. أظهر رمز QR عند الطلب.</p></div>
                        </>
                    )}

                    {/* ================= REPORTS ================= */}
                    {page === 'reports' && (
                        <>
                            <div className="p4g-card">
                                <b className="p4g-cardtitle">بلّغ عن مشكلة في حيّك</b>
                                <div className="p4g-field"><span>نوع البلاغ</span><div className="p4g-pills">{['طرق', 'إنارة', 'نظافة', 'مياه', 'أخرى'].map(c => <button type="button" key={c} className={repCat === c ? 'on' : ''} onClick={() => setRepCat(c)}>{c}</button>)}</div></div>
                                <div className="p4g-field"><span>الموقع</span><input value={repLoc} onChange={e => setRepLoc(e.target.value)} placeholder="المدينة · الحي · الشارع" /></div>
                                <div className="p4g-field"><span>وصف المشكلة</span><textarea rows={3} value={repDesc} onChange={e => { setRepDesc(e.target.value); setRepErr(''); }} placeholder="اشرح المشكلة بإيجاز…" /></div>
                                {repErr && <div className="p4g-err">{repErr}</div>}
                                <button type="button" className="p4g-bigbtn" onClick={submitReport}><Ico n="megaphone" s={17} /> إرسال البلاغ</button>
                            </div>
                            <div className="p4g-sec"><b>بلاغاتي</b><small>{reports.length} بلاغ</small></div>
                            {reports.map(r => (
                                <div key={r.id} className="p4g-reprow">
                                    <span><Ico n="megaphone" s={18} /></span>
                                    <div><b>{r.t}</b><small>{r.cat} · {r.loc} · {r.at}</small><em className={r.status}>{r.status === 'received' ? 'تم الاستلام' : r.status === 'progress' ? 'قيد المعالجة' : 'تم الحل ✓'}</em></div>
                                </div>
                            ))}
                        </>
                    )}

                    {/* ================= VOLUNTEER / SERVICES ================= */}
                    {page === 'volunteer' && (
                        <>
                            <div className="p4g-volhero"><span><Ico n="sparkle" s={26} /></span><div><b>ساعاتك التطوعية</b><small>48 ساعة هذا العام · المستوى: متقدم</small><div className="p4g-volbar"><i style={{ width: '64%' }} /></div></div></div>
                            <div className="p4g-sec"><b>فرص قريبة منك</b><small>الرياض</small></div>
                            {[['تنظيم فعالية اليوم الوطني', 'الرياض · الملقا', 'السبت 26 ديسمبر · 4 ساعات'], ['حملة تنظيف الحدائق', 'الرياض · حي النرجس', 'الأحد 27 ديسمبر · 3 ساعات'], ['توزيع وجبات على الأسر', 'الرياض · العليا', 'الاثنين 28 ديسمبر · 3 ساعات']].map(([t, l, d]) => (
                                <div key={t} className="p4g-volrow"><span><Ico n="heart" s={18} /></span><div><b>{t}</b><small>{l} · {d}</small></div><button type="button" onClick={() => toast.show('تم تسجيل انضمامك للفرصة التطوعية ✓')}>انضمام</button></div>
                            ))}
                        </>
                    )}
                    {page === 'services' && (
                        <>
                            <div className="p4g-servgrid">
                                {[['الشهادة الصحية', 'shield', () => setPage('health')], ['التصاريح', 'file', () => setPage('permits')], ['المواعيد', 'calendar', () => setPage('appointments')], ['البلاغات', 'megaphone', () => setPage('reports')], ['أسرتي', 'person', () => setPage('family')], ['التطوع', 'sparkle', () => setPage('volunteer')], ['المخالفات', 'car', () => { toast.show('خدمة المخالفات متاحة عبر أبشر'); }], ['المزيد', 'grid', () => toast.show('المزيد من الخدمات الحكومية قريباً')]].map(([t, ic, fn]) => (
                                    <button type="button" key={t as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span><b>{t as string}</b></button>
                                ))}
                            </div>
                            <div className="p4g-info"><Ico n="info" s={16} /><p>جميع الخدمات الحكومية في مكان واحد. تُزامن بياناتك مع منصات الجهات الحكومية بشكل آمن.</p></div>
                        </>
                    )}

                    {page !== 'health' && !['family'].includes(page) && <div style={{ height: 12 }} />}
                </div>

                {/* ---------- page sheets ---------- */}
                {renewDoc && (
                    <P1Sheet title={`تجديد ${renewDoc.t}`} onClose={() => setRenewDoc(null)} className="ap1 light p4g-sheet">
                        <div className="p4g-sheetbody">
                            <div className="p4g-sheethero"><span><Ico n={renewDoc.ic} s={26} /></span><div><b>{renewDoc.t}</b><small>{renewDoc.note}</small></div></div>
                            <div className="p4g-sheetrows">
                                <div><span>رقم الوثيقة</span><b dir="ltr">{renewDoc.no}</b></div>
                                <div><span>تنتهي حالياً</span><b>{dateFmt(renewDoc.expiry)}</b></div>
                                <div><span>مدة التجديد</span><b>{renewDoc.period}</b></div>
                                <div><span>رسوم التجديد</span><b>{money(renewDoc.fee)}</b></div>
                                <div className="total"><span>الإجمالي</span><b>{money(renewDoc.fee)}</b></div>
                            </div>
                            <button type="button" className="p4g-bigbtn" onClick={() => { const d = renewDoc; setRenewDoc(null); askPayDoc(d); }}><Ico n="card" s={17} /> المتابعة إلى الدفع</button>
                        </div>
                    </P1Sheet>
                )}
                {bookOpen && (
                    <P1Sheet title="حجز موعد" onClose={() => setBookOpen(false)} className="ap1 light p4g-sheet">
                        <div className="p4g-sheetbody">
                            <div className="p4g-field"><span>الخدمة</span><div className="p4g-pills wrap">{(isAbsher ? ['تجديد الهوية الوطنية', 'تجديد الرخصة', 'تجديد الاستمارة', 'بدل فاقد', 'تصريح سفر'] : ['استشارة طبية عامة', 'لقاح الإنفلونزا', 'فحص مخبري', 'شهادة صحية', 'متابعة مزمنة']).map(s => <button type="button" key={s} className={bSvc === s ? 'on' : ''} onClick={() => setBSvc(s)}>{s}</button>)}</div></div>
                            <div className="p4g-field"><span>المركز</span><select value={bCenter} onChange={e => setBCenter(e.target.value)}>{CENTERS[kind].map(c => <option key={c}>{c}</option>)}</select></div>
                            <div className="p4g-field"><span>اليوم</span><div className="p4g-dayrow">{days.map(d => <button type="button" key={d.key} className={bDay === d.key ? 'on' : ''} onClick={() => { setBDay(d.key); setBErr(''); }}><small>{d.wd}</small><b>{d.dd}</b></button>)}</div></div>
                            <div className="p4g-field"><span>الوقت</span><div className="p4g-slotgrid">{SLOTS.map(s => <button type="button" key={s} className={bTime === s ? 'on' : ''} disabled={s === '12:00 م'} onClick={() => { setBTime(s); setBErr(''); }}>{s}</button>)}</div></div>
                            {bErr && <div className="p4g-err">{bErr}</div>}
                            <button type="button" className="p4g-bigbtn" onClick={confirmBook}><Ico n="calendar" s={17} /> تأكيد الحجز</button>
                        </div>
                    </P1Sheet>
                )}
                {permitOpen && (
                    <P1Sheet title={permitOpen.t} onClose={() => setPermitOpen(null)} className="ap1 light p4g-sheet">
                        <div className="p4g-sheetbody">
                            <div className={`p4g-permitpass${permitOpen.active ? '' : ' off'}`}>
                                <div className="p4g-pphead"><span className="p4g-logo">توكلنا</span><em className={permitOpen.active ? 'ok' : ''}>{permitOpen.active ? 'نشط' : 'منتهي'}</em></div>
                                <b>{permitOpen.t}</b>
                                <small>{permitOpen.org}</small>
                                <div className="p4g-ppqr"><QrBox seed={permitOpen.no.length + permitOpen.no.charCodeAt(5)} size={148} /></div>
                                <div className="p4g-ppmeta"><div><small>الاسم</small><b>{permitOpen.holder}</b></div><div><small>رقم التصريح</small><b dir="ltr">{permitOpen.no}</b></div></div>
                                <div className="p4g-ppmeta"><div><small>من</small><b>{dateFmt(permitOpen.from)}</b></div><div><small>إلى</small><b>{dateFmt(permitOpen.to)}</b></div></div>
                            </div>
                            <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم حفظ التصريح في الصور ✓')}><Ico n="download" s={17} /> حفظ التصريح</button>
                        </div>
                    </P1Sheet>
                )}
                {issueOpen && (
                    <P1Sheet title="إصدار تصريح" onClose={() => setIssueOpen(false)} className="ap1 light p4g-sheet">
                        <div className="p4g-sheetbody">
                            <div className="p4g-field"><span>نوع التصريح</span><div className="p4g-pills wrap">{['تصريح عمل حر', 'تصريح دخول', 'تصريح زيارة', 'تصريح عمرة'].map(t => <button type="button" key={t} className={issueType === t ? 'on' : ''} onClick={() => setIssueType(t)}>{t}</button>)}</div></div>
                            <div className="p4g-field"><span>المدة</span><div className="p4g-pills">{['يوم واحد', 'أسبوع', 'شهر', '3 أشهر'].map(t => <button type="button" key={t} className={issueDur === t ? 'on' : ''} onClick={() => setIssueDur(t)}>{t}</button>)}</div></div>
                            <div className="p4g-sheethero sm"><span><Ico n="shield" s={20} /></span><div><small>إصدار فوري ومجاني · التصريح معتمد إلكترونياً</small></div></div>
                            <button type="button" className="p4g-bigbtn" onClick={issuePermit}><Ico n="check" s={17} /> إصدار التصريح</button>
                        </div>
                    </P1Sheet>
                )}
                {certSheet && (
                    <P1Sheet title="الشهادة الصحية" onClose={() => setCertSheet(false)} className="ap1 light p4g-sheet">
                        <div className="p4g-sheetbody">
                            <div className="p4g-cert">
                                <div className="p4g-certhead"><span className="p4g-crest" /><div><b>المملكة العربية السعودية</b><small>وزارة الصحة · الشهادة الصحية الإلكترونية</small></div></div>
                                <div className="p4g-certname"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={54} /><div><b>أبو سعد</b><small dir="ltr">1••••••••3</small></div><em>محصن ✓</em></div>
                                <div className="p4g-certdoses"><div><small>الجرعة الأولى</small><b>مكتملة ✓</b></div><div><small>الجرعة الثانية</small><b>مكتملة ✓</b></div><div><small>التنشيطية</small><b>مكتملة ✓</b></div></div>
                                <div className="p4g-certqr"><QrBox seed={11} size={140} /></div>
                                <small className="p4g-certfoot">شهادة صحية معتمدة · تُتحقق عبر تطبيق توكلنا</small>
                            </div>
                            <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم حفظ الشهادة الصحية في الصور ✓')}><Ico n="download" s={17} /> حفظ الشهادة</button>
                        </div>
                    </P1Sheet>
                )}
                {payTarget && (
                    <P1Sheet title="تأكيد الدفع" onClose={() => setPayTarget(null)} className="ap1 light p4g-sheet">
                        <div className="p4g-sheetbody">
                            <div className="p4g-paysum">
                                <small>المبلغ المستحق</small>
                                <b>{money(payTarget.amt)}</b>
                                {payTarget.details.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
                            </div>
                            <div className="p4g-field"><span>طريقة الدفع</span><div className="p4g-payopts">{['مدى •••• 4821', 'Apple Pay', 'سداد'].map(m => <button type="button" key={m} className={payMethod === m ? 'on' : ''} onClick={() => setPayMethod(m)}>{m === 'Apple Pay' ? ' Pay' : m}{payMethod === m && <Ico n="check" s={15} />}</button>)}</div></div>
                            <div className="p4g-auth"><Ico n="shield" s={15} /><span>دفع آمن ومشفّر عبر منصة {isAbsher ? 'أبشر' : 'توكلنا'}</span><Ico n="face" s={19} /></div>
                            <button type="button" className="p4g-bigbtn" onClick={confirmPay}><Ico n="lock" s={16} /> تأكيد الدفع {money(payTarget.amt)}</button>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ NOTIFICATIONS SHEET */
    const notifSheet = notifOpen && (
        <P1Sheet title="الإشعارات" onClose={() => setNotifOpen(false)} className="ap1 light p4g-sheet">
            <div className="p4g-sheetbody">
                {notices.map(n => (
                    <div key={n.id} className="p4g-notif"><span><Ico n={n.ic} s={18} /></span><div><b>{n.t}</b><small>{n.s}</small><em>{n.at}</em></div></div>
                ))}
                <button type="button" className="p4g-bigbtn ghost" onClick={markRead}><Ico n="check" s={16} /> تعليم الكل كمقروء</button>
            </div>
        </P1Sheet>
    );

    /* ============================================================ HOME (per brand) */
    return (
        <div className={`aspv-page ap1 ${kind === 'tawakkalna' ? 'light' : 'light'} p4g p4g--${kind}`}>
            <div className="p4g-scroll">
                <header className="p4g-top">
                    <div className="p4g-toprow">
                        <button type="button" className="p4g-avbtn" onClick={() => setTab('me')} aria-label="حسابي"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={40} /></button>
                        <div className="p4g-hello"><small>أهلاً بك</small><b>أبو سعد</b></div>
                        <span className="p4g-logo" dir={isAbsher ? 'rtl' : 'ltr'}>{isAbsher ? <><i />أبشر</> : <>توكلنا</>}</span>
                        <button type="button" className="p4g-bell" aria-label="الإشعارات" onClick={() => setNotifOpen(true)}><Ico n="bell" s={19} />{notifCount > 0 && <i>{notifCount}</i>}</button>
                    </div>
                    <div className="p4g-search" onClick={() => { setTab('services'); }} role="button" tabIndex={0}>
                        <Ico n="search" s={17} /><span>ابحث عن خدمة حكومية…</span><Ico n="mic" s={16} />
                    </div>
                </header>

                {tab === 'home' && (
                    <div className="p4g-body" key="home">
                        {isAbsher ? (
                            <>
                                <div className="p4g-hero p4g-hero--absher">
                                    <div className="p4g-herohead"><span><Ico n="shield" s={18} /> الهوية الرقمية</span><em>موثّق ✓</em></div>
                                    <b>أبو سعد</b>
                                    <small dir="ltr">1••••••••3 · سعودي</small>
                                    <div className="p4g-heroacts">
                                        <button type="button" onClick={() => setIdSheet(true)}><Ico n="qr" s={17} /> عرض الهوية</button>
                                        <button type="button" onClick={() => setPage('payments')}><Ico n="card" s={17} /> المدفوعات{totalDue > 0 ? ` (${money(totalDue)})` : ''}</button>
                                    </div>
                                </div>
                                {totalDue > 0 && (
                                    <button type="button" className="p4g-alertrow" onClick={() => setPage('traffic')}>
                                        <span><Ico n="car" s={19} /></span>
                                        <div><b>لديك {unpaidViol.length} مخالفات مرورية مستحقة</b><small>الإجمالي {money(totalDue)} · خصم 50% خلال 14 يوماً</small></div>
                                        <Ico n="chev-l" s={16} />
                                    </button>
                                )}
                                <div className="p4g-sec"><b>خدماتي</b><button type="button" onClick={() => setTab('services')}>الكل <Ico n="chev-l" s={13} /></button></div>
                                <div className="p4g-servgrid">
                                    {ABSHER_SERVICES.map(s => <button type="button" key={s.k} onClick={() => go(s.page)}><span><Ico n={s.ic} s={21} /></span><b>{s.t}</b></button>)}
                                </div>
                                {upcoming.length > 0 && (
                                    <>
                                        <div className="p4g-sec"><b>موعدك القادم</b><button type="button" onClick={() => setPage('appointments')}>المواعيد <Ico n="chev-l" s={13} /></button></div>
                                        <button type="button" className="p4g-nextappt" onClick={() => setPage('appointments')}>
                                            <div className="p4g-apptdate"><b>{upcoming[0].date.slice(8, 10)}</b><small>{new Intl.DateTimeFormat('ar-SA-u-gregory', { month: 'short', timeZone: 'UTC' }).format(new Date(upcoming[0].date + 'T00:00:00Z'))}</small></div>
                                            <div><b>{upcoming[0].svc}</b><small>{upcoming[0].center}</small><small><Ico n="clock" s={11} /> {upcoming[0].time}</small></div>
                                            <Ico n="chev-l" s={16} />
                                        </button>
                                    </>
                                )}
                                <div className="p4g-sec"><b>آخر الإشعارات</b><button type="button" onClick={() => setNotifOpen(true)}>الكل <Ico n="chev-l" s={13} /></button></div>
                                {notices.slice(0, 2).map(n => (
                                    <button type="button" key={n.id} className="p4g-nrow" onClick={() => setNotifOpen(true)}><span><Ico n={n.ic} s={18} /></span><div><b>{n.t}</b><small>{n.s}</small></div><em>{n.at.split(' ')[0]}</em></button>
                                ))}
                                <div className="p4g-banner" onClick={() => toast.show('تجديد الاستمارة إلكترونياً خلال دقيقتين ✓')}>
                                    <span><Ico n="sparkle" s={21} /></span>
                                    <div><b>جدّد استمارتك ورخصتك إلكترونياً</b><small>بدون زيارة المرور · حتى باب بيتك</small></div>
                                    <Ico n="chev-l" s={16} />
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="p4g-hero p4g-hero--twk">
                                    <div className="p4g-herohead"><span><Ico n="shield" s={18} /> الحالة الصحية</span><em>محصن ✓</em></div>
                                    <div className="p4g-herostatus"><span><Ico n="check" s={30} sw={2.6} /></span><div><b>محصن</b><small>3 جرعات مكتملة · حالتك سارية</small></div></div>
                                    <div className="p4g-heroacts">
                                        <button type="button" onClick={() => setCertSheet(true)}><Ico n="qr" s={17} /> الشهادة الصحية</button>
                                        <button type="button" onClick={() => setPage('health')}><Ico n="heart" s={17} /> صحتي</button>
                                    </div>
                                </div>
                                <div className="p4g-sec"><b>الخدمات</b><button type="button" onClick={() => setTab('services')}>الكل <Ico n="chev-l" s={13} /></button></div>
                                <div className="p4g-servgrid">
                                    {TWK_SERVICES.map(s => <button type="button" key={s.k} onClick={() => go(s.page)}><span><Ico n={s.ic} s={21} /></span><b>{s.t}</b></button>)}
                                </div>
                                <div className="p4g-sec"><b>أسرتي</b><button type="button" onClick={() => setPage('family')}>إدارة <Ico n="chev-l" s={13} /></button></div>
                                <div className="p4g-famrowh">
                                    {FAMILY.map(f => (
                                        <button type="button" key={f.n} onClick={() => { setTab('family'); toast.show(`${f.n}: ${f.status}`); }}>
                                            <P1Avatar name={f.n[0]} from={f.from} to={f.to} size={46} />
                                            <b>{f.n}</b><small>{f.rel}</small>
                                            <em style={{ color: f.color, background: f.color + '18' }}>{f.status}</em>
                                        </button>
                                    ))}
                                </div>
                                <div className="p4g-sec"><b>آخر الإشعارات</b><button type="button" onClick={() => setNotifOpen(true)}>الكل <Ico n="chev-l" s={13} /></button></div>
                                {notices.slice(0, 2).map(n => (
                                    <button type="button" key={n.id} className="p4g-nrow" onClick={() => setNotifOpen(true)}><span><Ico n={n.ic} s={18} /></span><div><b>{n.t}</b><small>{n.s}</small></div><em>{n.at.split(' ')[0]}</em></button>
                                ))}
                                <div className="p4g-banner" onClick={() => setPage('permits')}>
                                    <span><Ico n="file" s={21} /></span>
                                    <div><b>تصاريحك في مكان واحد</b><small>أصدر تصريحك واستعرضه بـ QR خلال ثوانٍ</small></div>
                                    <Ico n="chev-l" s={16} />
                                </div>
                            </>
                        )}
                        <div className="p4g-footnote">{isAbsher ? 'أبشر · منصة الخدمات الحكومية الإلكترونية' : 'توكلنا · منصة الخدمات الحكومية الموحدة'}</div>
                    </div>
                )}

                {tab === 'services' && (
                    <div className="p4g-body" key="services">
                        <div className="p4g-sec"><b>جميع الخدمات</b><small>{services.length} خدمة</small></div>
                        <div className="p4g-servlist">
                            {services.map(s => (
                                <button type="button" key={s.k} onClick={() => go(s.page)}><span><Ico n={s.ic} s={20} /></span><div><b>{s.t}</b><small>{s.t === 'المرور' ? 'المخالفات والرخص والاستمارات' : s.t === 'الأحوال المدنية' ? 'الهوية الوطنية وسجل الأسرة' : s.t === 'الجوازات' ? 'الجوازات والتأشيرات' : s.t === 'المواعيد' ? 'حجز وإدارة المواعيد' : s.t === 'المدفوعات' ? 'سداد الفواتير والمخالفات' : s.t === 'أسرتي' ? 'أفراد الأسرة والخدمات' : s.t === 'صحتي' ? 'الشهادة الصحية والوصفات' : s.t === 'التصاريح' ? 'إصدار وإدارة التصاريح' : s.t === 'البلاغات' ? 'بلّغ عن مشكلة في حيّك' : s.t === 'التطوع' ? 'فرص تطوعية قريبة' : s.t === 'الشهادة الصحية' ? 'عرض الشهادة الصحية' : 'المزيد من الخدمات'}</small></div><Ico n="chev-l" s={16} /></button>
                            ))}
                        </div>
                    </div>
                )}

                {tab === 'family' && (
                    <div className="p4g-body" key="family">
                        <div className="p4g-sec"><b>أسرتي</b><small>{FAMILY.length} أفراد</small></div>
                        {FAMILY.map(f => (
                            <div key={f.n} className="p4g-famcard">
                                <div className="p4g-famhead"><P1Avatar name={f.n[0]} from={f.from} to={f.to} size={46} /><div><b>{f.n}</b><small>{f.rel} · {f.extra}</small></div><em style={{ color: f.color, background: f.color + '1a' }}>{f.status}</em></div>
                                <div className="p4g-famacts">
                                    <button type="button" onClick={() => toast.show(`${f.n} · رقم الهوية: ${f.id}`)}><Ico n="card" s={15} /> الهوية</button>
                                    <button type="button" onClick={() => { setPage('appointments'); setBookOpen(true); setBErr(''); setBDay(''); setBTime(''); }}><Ico n="calendar" s={15} /> حجز موعد</button>
                                    <button type="button" onClick={() => toast.show(`${f.n}: ${f.status} · تاريخ الميلاد ${f.dob}`)}><Ico n="shield" s={15} /> الحالة</button>
                                </div>
                            </div>
                        ))}
                        <div className="p4g-info"><Ico n="info" s={16} /><p>تُعرض بيانات أفراد الأسرة وفق الصلاحيات الممنوحة من رب الأسرة.</p></div>
                    </div>
                )}

                {tab === 'me' && (
                    <div className="p4g-body" key="me">
                        <div className="p4g-mecard">
                            <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={58} />
                            <div><b>أبو سعد</b><small dir="ltr">1••••••••3</small><em>{isAbsher ? 'مستوى التحقق: موثّق كامل' : 'حساب موثّق · مستوى 3'}</em></div>
                        </div>
                        <div className="p4g-mestats">
                            <div><b>{isAbsher ? unpaidViol.length : permits.filter(p => p.active).length}</b><small>{isAbsher ? 'مخالفات' : 'تصاريح نشطة'}</small></div>
                            <div><b>{upcoming.length}</b><small>مواعيد</small></div>
                            <div><b>{isAbsher ? receipts.length : reports.length}</b><small>{isAbsher ? 'سندات' : 'بلاغات'}</small></div>
                            <div><b>4</b><small>أفراد الأسرة</small></div>
                        </div>
                        <div className="p4g-card p4g-togcard">
                            <div className="p4g-togrow"><span><Ico n="bell" s={18} /></span><div><b>الإشعارات</b><small>تنبيهات الخدمات والمواعيد</small></div><P1Switch on={notifOn} onChange={() => { setNotifOn(v => !v); toast.show(notifOn ? 'تم إيقاف الإشعارات' : 'تم تفعيل الإشعارات ✓'); }} /></div>
                            <div className="p4g-togrow"><span><Ico n="face" s={18} /></span><div><b>الدخول بالبصمة / الوجه</b><small>حماية إضافية لحسابك</small></div><P1Switch on={bioOn} onChange={() => { setBioOn(v => !v); toast.show(bioOn ? 'تم إيقاف الدخول بالبصمة' : 'تم تفعيل الدخول بالبصمة ✓'); }} /></div>
                        </div>
                        <div className="p4g-rows">
                            {[['بياناتي الشخصية', 'person', () => toast.show('الاسم: أبو سعد · الجنسية: سعودي · الحالة: متزوج')], ['الأجهزة المرتبطة', 'keypad', () => toast.show('الأجهزة المرتبطة: iPhone 16 Pro · MacBook Pro')], ['الأمان وكلمة المرور', 'lock', () => toast.show('آخر تغيير لكلمة المرور: قبل 3 أشهر')], ['اللغة', 'globe', () => toast.show('اللغة: العربية')], ['مركز المساعدة', 'info', () => toast.show('اتصل بنا: 920000000')]].map(([t, ic, fn]) => (
                                <button type="button" key={t as string} onClick={fn as () => void}><span><Ico n={ic as string} s={18} /></span><b>{t as string}</b><Ico n="chev-l" s={15} /></button>
                            ))}
                            <button type="button" className="p4g-logout" onClick={() => toast.show('تم تسجيل الخروج (تجريبي)')}><span><Ico n="lock" s={18} /></span><b>تسجيل الخروج</b></button>
                        </div>
                        <div className="p4g-footnote">{isAbsher ? 'أبشر · الإصدار 6.2.0' : 'توكلنا · الإصدار 4.8.1'}</div>
                    </div>
                )}
            </div>

            <nav className="p4g-nav">
                <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => { setPage(null); setTab('home'); }}><Ico n="home" s={22} filled={tab === 'home'} /><span>الرئيسية</span></button>
                <button type="button" className={tab === 'services' ? 'on' : ''} onClick={() => { setPage(null); setTab('services'); }}><Ico n="grid" s={22} filled={tab === 'services'} /><span>الخدمات</span></button>
                <button type="button" className={tab === 'family' ? 'on' : ''} onClick={() => { setPage(null); setTab('family'); }}><Ico n="person" s={22} filled={tab === 'family'} /><span>أسرتي</span></button>
                <button type="button" className={tab === 'me' ? 'on' : ''} onClick={() => { setPage(null); setTab('me'); }}><Ico n="settings" s={22} filled={tab === 'me'} /><span>حسابي</span></button>
            </nav>

            {/* ---------- identity sheet (absher) ---------- */}
            {idSheet && (
                <P1Sheet title="الهوية الرقمية" onClose={() => setIdSheet(false)} className="ap1 light p4g-sheet">
                    <div className="p4g-sheetbody">
                        <div className="p4g-idcard">
                            <div className="p4g-idtop"><span className="p4g-idlogo">أبشر</span><span className="p4g-idchip"><Ico n="wifi" s={18} /></span></div>
                            <div className="p4g-idbody">
                                <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={62} />
                                <div className="p4g-idinfo"><b>أبو سعد</b><small dir="ltr">1••••••••3</small><em>سعودي · 1988/05/14</em><em>الانتهاء: 2031/06/02</em></div>
                            </div>
                            <div className="p4g-idfoot"><small>المملكة العربية السعودية · وزارة الداخلية</small><QrBox seed={5} size={62} dark="#0c2f1e" /></div>
                        </div>
                        <div className="p4g-auth"><Ico n="shield" s={15} /><span>الهوية الرقمية معتمدة نظاماً لدى جميع الجهات</span><Ico n="verified" s={18} /></div>
                        <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم حفظ الهوية الرقمية في الصور ✓')}><Ico n="download" s={17} /> حفظ الهوية</button>
                    </div>
                </P1Sheet>
            )}

            {/* ---------- certificate sheet (tawakkalna) ---------- */}
            {certSheet && (
                <P1Sheet title="الشهادة الصحية" onClose={() => setCertSheet(false)} className="ap1 light p4g-sheet">
                    <div className="p4g-sheetbody">
                        <div className="p4g-cert">
                            <div className="p4g-certhead"><span className="p4g-crest" /><div><b>المملكة العربية السعودية</b><small>وزارة الصحة · الشهادة الصحية الإلكترونية</small></div></div>
                            <div className="p4g-certname"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={54} /><div><b>أبو سعد</b><small dir="ltr">1••••••••3</small></div><em>محصن ✓</em></div>
                            <div className="p4g-certdoses"><div><small>الجرعة الأولى</small><b>مكتملة ✓</b></div><div><small>الجرعة الثانية</small><b>مكتملة ✓</b></div><div><small>التنشيطية</small><b>مكتملة ✓</b></div></div>
                            <div className="p4g-certqr"><QrBox seed={11} size={140} /></div>
                            <small className="p4g-certfoot">شهادة صحية معتمدة · تُتحقق عبر تطبيق توكلنا</small>
                        </div>
                        <button type="button" className="p4g-bigbtn ghost" onClick={() => toast.show('تم حفظ الشهادة الصحية في الصور ✓')}><Ico n="download" s={17} /> حفظ الشهادة</button>
                    </div>
                </P1Sheet>
            )}

            {notifSheet}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const P4_GOV_SCREENS: Record<string, React.FC<ScreenProps>> = {
    absher: p => <GovApp {...p} kind="absher" />,
    tawakkalna: p => <GovApp {...p} kind="tawakkalna" />,
};
