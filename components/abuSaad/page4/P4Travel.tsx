import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page4-travel.css';

const Ico = P1Icon;

/* =====================================================================
   Page 4 — Airlines: flynas · Saudia (search → results → pax → seats → pay → ticket)
   ===================================================================== */
type BrandCfg = {
    id: 'flynas' | 'saudia'; name: string; ar: string; latin: string; accent: string; accentText: string; gold: string;
    bg: string; dark: string; grad: string; kind: 'lcc' | 'full'; tagline: string; noPrefix: string; milesName: string;
};
const CFG: Record<string, BrandCfg> = {
    flynas: {
        id: 'flynas', name: 'flynas', ar: 'طيران ناس', latin: 'flynas', accent: '#6c2c91', accentText: '#ffffff', gold: '#f5c542',
        bg: '#f9f5fb', dark: '#2a1140', grad: 'linear-gradient(135deg, #6c2c91 0%, #4b1a6b 55%, #26103a 100%)', kind: 'lcc', tagline: 'نطير بك إلى العالم', noPrefix: 'XY', milesName: 'نسميلز',
    },
    saudia: {
        id: 'saudia', name: 'Saudia', ar: 'الخطوط السعودية', latin: 'SAUDIA', accent: '#00694e', accentText: '#ffffff', gold: '#d4b45f',
        bg: '#f4faf7', dark: '#08352a', grad: 'linear-gradient(135deg, #0a7a5c 0%, #00694e 52%, #03382a 100%)', kind: 'full', tagline: 'نسعد بخدمتكم على متن رحلاتنا', noPrefix: 'SV', milesName: 'الفرسان',
    },
};

type Airport = { c: string; ar: string; city: string; name: string; lat: number; lng: number };
const AIRPORTS: Airport[] = [
    { c: 'RUH', ar: 'الرياض', city: 'Riyadh', name: 'مطار الملك خالد الدولي', lat: 24.7136, lng: 46.6753 },
    { c: 'JED', ar: 'جدة', city: 'Jeddah', name: 'مطار الملك عبدالعزيز الدولي', lat: 21.4858, lng: 39.1925 },
    { c: 'DMM', ar: 'الدمام', city: 'Dammam', name: 'مطار الملك فهد الدولي', lat: 26.4207, lng: 50.0888 },
    { c: 'MED', ar: 'المدينة المنورة', city: 'Madinah', name: 'مطار الأمير محمد بن عبدالعزيز', lat: 24.5534, lng: 39.7051 },
    { c: 'ABT', ar: 'أبها', city: 'Abha', name: 'مطار أبها الدولي', lat: 18.2164, lng: 42.5053 },
    { c: 'TUU', ar: 'تبوك', city: 'Tabuk', name: 'مطار الأمير سلطان بن عبدالعزيز', lat: 28.3839, lng: 36.5662 },
    { c: 'GIZ', ar: 'جيزان', city: 'Jazan', name: 'مطار الملك عبدالله بن عبدالعزيز', lat: 16.8892, lng: 42.5511 },
    { c: 'ELQ', ar: 'بريدة', city: 'Buraidah', name: 'مطار الأمير نايف بن عبدالعزيز', lat: 26.326, lng: 43.975 },
    { c: 'DXB', ar: 'دبي', city: 'Dubai', name: 'مطار دبي الدولي', lat: 25.2532, lng: 55.3657 },
    { c: 'IST', ar: 'إسطنبول', city: 'Istanbul', name: 'مطار إسطنبول الدولي', lat: 41.0082, lng: 28.9784 },
    { c: 'CAI', ar: 'القاهرة', city: 'Cairo', name: 'مطار القاهرة الدولي', lat: 30.0444, lng: 31.2357 },
    { c: 'LHR', ar: 'لندن', city: 'London', name: 'مطار لندن هيثرو', lat: 51.5074, lng: -0.1278 },
    { c: 'KUL', ar: 'كوالالمبور', city: 'Kuala Lumpur', name: 'مطار كوالالمبور الدولي', lat: 3.139, lng: 101.6869 },
    { c: 'MNL', ar: 'مانيلا', city: 'Manila', name: 'مطار نينوي أكينو الدولي', lat: 14.5995, lng: 120.9842 },
];
const AP = (c: string) => AIRPORTS.find(a => a.c === c) || AIRPORTS[0];
const distKm = (a: Airport, b: Airport) => {
    const R = 6371, rad = (d: number) => d * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
};
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

type Flight = {
    id: string; no: string; from: string; to: string; dep: number; arr: number; nextDay: boolean; dur: number; price: number;
    seatsLeft: number; aircraft: string; terminal: string; baggage: string; meal: boolean; refundable: boolean; wifi: boolean; points: number;
};
const AIRCRAFT = ['Airbus A320neo', 'Boeing 787-9 Dreamliner', 'Airbus A330-300', 'Boeing 777-300ER', 'Airbus A321neo', 'Boeing 737 MAX 8'];
const DESTS: [string, number, string][] = [['DXB', 1, 'دبي'], ['IST', 2, 'إسطنبول'], ['CAI', 3, 'القاهرة'], ['LHR', 4, 'لندن'], ['KUL', 5, 'كوالالمبور'], ['MNL', 6, 'مانيلا']];

const fmtT = (mins: number) => {
    const m = ((mins % 1440) + 1440) % 1440;
    const h24 = Math.floor(m / 60), mm = m % 60;
    const h = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;
    return `${h}:${String(mm).padStart(2, '0')} ${h24 < 12 ? 'ص' : 'م'}`;
};
const fmtDur = (m: number) => `${Math.floor(m / 60)}س ${String(m % 60).padStart(2, '0')}د`;
const fmtDate = (iso: string) => {
    try { return new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z')); } catch { return iso; }
};
const money = (n: number) => `${Math.round(n).toLocaleString('en-US')} ر.س`;

function genFlights(cfg: BrandCfg, from: string, to: string, date: string, cabin: 'economy' | 'business'): Flight[] {
    const a = AP(from), b = AP(to);
    const km = Math.max(300, distKm(a, b));
    const baseDur = Math.round((40 + km / 13) / 5) * 5;
    const r = rng(hash(`${cfg.id}|${from}|${to}|${date}|${cabin}`));
    const intl = !['SA'].includes('SA') || !['RUH', 'JED', 'DMM', 'MED', 'ABT', 'TUU', 'GIZ', 'ELQ'].includes(a.c) || !['RUH', 'JED', 'DMM', 'MED', 'ABT', 'TUU', 'GIZ', 'ELQ'].includes(b.c);
    const basePrice = (cfg.kind === 'lcc' ? 160 : 290) + km * (cfg.kind === 'lcc' ? 0.26 : 0.38) + (intl ? 180 : 0);
    const mult = cabin === 'business' ? 2.9 : 1;
    const starts = [330, 510, 690, 870, 1050, 1230];
    const out: Flight[] = starts.map((st, i) => {
        const jitter = Math.round((r() - 0.5) * 70);
        const dep = Math.max(0, st + Math.round(jitter / 5) * 5 + (i === 2 ? 15 : 0));
        const dur = baseDur + Math.round((r() - 0.5) * 20);
        const pr = Math.round((basePrice + (r() - 0.35) * 280) * mult / 5) * 5;
        const isLcc = cfg.kind === 'lcc';
        return {
            id: `${cfg.id}-${from}-${to}-${date}-${i}`,
            no: `${cfg.noPrefix} ${cfg.noPrefix === 'XY' ? 100 + Math.floor(r() * 899) : 500 + Math.floor(r() * 1400)}`,
            from, to, dep, arr: dep + dur, nextDay: dep + dur >= 1440, dur, price: Math.max(99, pr),
            seatsLeft: 2 + Math.floor(r() * 16), aircraft: AIRCRAFT[Math.floor(r() * AIRCRAFT.length)],
            terminal: i % 2 ? 'T1' : 'T5', baggage: isLcc ? (i % 3 === 0 ? '7 كجم يد' : '20 كجم') : (cabin === 'business' ? '32 كجم × 2' : '23 كجم'),
            meal: !isLcc || i % 2 === 0, refundable: !isLcc || i % 3 === 0, wifi: !isLcc || i % 2 === 1,
            points: Math.round(pr * (isLcc ? 0.4 : 0.9)),
        };
    });
    return out;
}

type Booking = {
    pnr: string; no: string; from: string; to: string; date: string; dep: number; arr: number; nextDay: boolean; dur: number;
    aircraft: string; terminal: string; seats: string[]; paxName: string; paxCount: number; total: number; cabin: string; brand: string; status: 'confirmed' | 'checked' | 'cancelled';
};

const BarCode: React.FC<{ seed?: number; h?: number }> = ({ seed = 9, h = 54 }) => {
    const bars: { x: number; w: number }[] = [];
    let x = 0; let s = seed * 7919 + 13;
    for (let i = 0; i < 42; i++) {
        s = (s * 1103515245 + 12345) & 0x7fffffff;
        const w = 1 + (s % 3);
        if (i % 2 === 0) bars.push({ x, w });
        x += w;
    }
    const W = x || 1;
    return (
        <svg viewBox={`0 0 ${W} ${h}`} width="100%" height={h} preserveAspectRatio="none" shapeRendering="crispEdges">
            {bars.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height={h} fill="#111" />)}
        </svg>
    );
};

const TravelApp: React.FC<ScreenProps & { cfg: BrandCfg }> = ({ cfg }) => {
    const toast = useToast();
    const [tab, setTab] = useState<'home' | 'trips' | 'offers' | 'me'>('home');
    const [step, setStep] = useState<'home' | 'results' | 'pax' | 'seats' | 'pay' | 'done'>('home');

    /* search */
    const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() + i + 1);
        const key = d.toISOString().slice(0, 10);
        return {
            key,
            wd: new Intl.DateTimeFormat('ar-SA-u-gregory', { weekday: 'short', timeZone: 'UTC' }).format(d),
            dd: new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d),
        };
    }), []);
    const [from, setFrom] = useState('RUH');
    const [to, setTo] = useState(cfg.id === 'flynas' ? 'JED' : 'DXB');
    const [date, setDate] = useState('');
    const [cabin, setCabin] = useState<'economy' | 'business'>('economy');
    const [paxN, setPaxN] = useState(1);
    const [trip, setTrip] = useState<'one' | 'round'>('one');
    const [sort, setSort] = useState<'price' | 'dep' | 'dur'>('price');
    const [apSheet, setApSheet] = useState<'from' | 'to' | null>(null);
    const [apQ, setApQ] = useState('');
    const [destSheet, setDestSheet] = useState(false);

    /* selection */
    const [flight, setFlight] = useState<Flight | null>(null);
    const [paxName, setPaxName] = useState('أبو سعد');
    const [paxId, setPaxId] = useState('1088 4521 93');
    const [paxPhone, setPaxPhone] = useState('0555 123 456');
    const [paxEmail, setPaxEmail] = useState('abu.saad@iabs.sa');
    const [paxErr, setPaxErr] = useState('');
    const [seats, setSeats] = useState<string[]>([]);
    const [extraBag, setExtraBag] = useState(false);
    const [coupon, setCoupon] = useState('');
    const [discount, setDiscount] = useState(0);
    const [payMethod, setPayMethod] = useState('مدى •••• 4821');
    const [booking, setBooking] = useState<Booking | null>(null);
    const [tripOpen, setTripOpen] = useState<Booking | null>(null);

    const [bookings, setBookings] = useState<Booking[]>(() => {
        const a = cfg.id === 'flynas' ? AP('RUH') : AP('RUH');
        const b = cfg.id === 'flynas' ? AP('DXB') : AP('LHR');
        const dep = cfg.id === 'flynas' ? 540 : 690;
        const dur = cfg.id === 'flynas' ? 105 : 405;
        return [{
            pnr: cfg.id === 'flynas' ? 'K7M2QP' : 'SA9H4X',
            no: cfg.id === 'flynas' ? 'XY 142' : 'SV 113',
            from: a.c, to: b.c, date: cfg.id === 'flynas' ? '2027-01-12' : '2027-02-04', dep, arr: dep + dur, nextDay: cfg.id === 'saudia', dur,
            aircraft: cfg.id === 'flynas' ? 'Airbus A320neo' : 'Boeing 787-9 Dreamliner', terminal: 'T1', seats: [cfg.id === 'flynas' ? '14A' : '7K'],
            paxName: 'أبو سعد', paxCount: 1, total: cfg.id === 'flynas' ? 1180 : 3450, cabin: 'economy', brand: cfg.id, status: 'confirmed',
        }];
    });

    const activeDate = date || days[1].key;
    const flights = useMemo(() => genFlights(cfg, from, to, activeDate, cabin), [cfg, from, to, activeDate, cabin]);
    const sorted = useMemo(() => {
        const l = [...flights];
        if (sort === 'price') l.sort((a, b) => a.price - b.price);
        if (sort === 'dep') l.sort((a, b) => a.dep - b.dep);
        if (sort === 'dur') l.sort((a, b) => a.dur - b.dur);
        return l;
    }, [flights, sort]);

    const seatPrice = (seat: string) => (seat.startsWith('1') ? 35 : ['A', 'F'].includes(seat.slice(-1)) ? 15 : 0);
    const seatsCost = seats.reduce((a, s) => a + seatPrice(s), 0);
    const bagCost = extraBag ? 90 : 0;
    const subtotal = flight ? flight.price * paxN + seatsCost + bagCost : 0;
    const total = Math.max(0, Math.round(subtotal * (1 - discount)));

    /* ---------- actions ---------- */
    const swap = () => { setFrom(to); setTo(from); };
    const openAp = (which: 'from' | 'to') => { setApQ(''); setApSheet(which); };
    const pickAp = (c: string) => {
        if (apSheet === 'from') { if (c === to) setTo(from); setFrom(c); }
        else { if (c === from) setFrom(to); setTo(c); }
        setApSheet(null);
    };
    const doSearch = () => {
        if (from === to) { toast.show('اختر وجهة مختلفة عن نقطة الانطلاق'); return; }
        setStep('results');
    };
    const pickDest = (c: string) => { setTo(c); setDestSheet(false); setStep('results'); };
    const chooseFlight = (f: Flight) => {
        setFlight(f); setSeats([]); setExtraBag(false); setCoupon(''); setDiscount(0); setPayMethod('مدى •••• 4821'); setPaxErr(''); setStep('pax');
    };
    const goPaxNext = () => {
        if (!paxName.trim() || paxId.replace(/\s/g, '').length < 8) { setPaxErr('أدخل الاسم الكامل ورقم الهوية بشكل صحيح'); return; }
        if (!/^05\d{8}$/.test(paxPhone.replace(/\s/g, ''))) { setPaxErr('أدخل رقم جوال سعودي صحيح مثل 0555123456'); return; }
        setPaxErr(''); setStep('seats');
    };
    const toggleSeat = (seat: string) => {
        setSeats(prev => {
            if (prev.includes(seat)) return prev.filter(s => s !== seat);
            if (prev.length >= paxN) { toast.show(`عدد المقاعد المطلوب ${paxN} — ألغِ مقعداً أولاً`); return prev; }
            return [...prev, seat];
        });
    };
    const goPay = () => {
        if (seats.length === 0) { toast.show('اختر مقعدك أو تخطَّ الخطوة'); return; }
        setStep('pay');
    };
    const applyCoupon = () => {
        if (coupon.trim().toUpperCase() === 'IABS15') { setDiscount(0.15); toast.show('تم تطبيق خصم 15% ✓'); }
        else { toast.show('كود الخصم غير صحيح'); }
    };
    const payNow = () => {
        if (!flight) return;
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const pnr = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        const b: Booking = {
            pnr, no: flight.no, from, to, date: activeDate, dep: flight.dep, arr: flight.arr, nextDay: flight.nextDay, dur: flight.dur,
            aircraft: flight.aircraft, terminal: flight.terminal, seats: [...seats], paxName: paxName.trim(), paxCount: paxN, total, cabin, brand: cfg.id, status: 'confirmed',
        };
        setBookings(prev => [b, ...prev]);
        setBooking(b);
        setStep('done');
        toast.show('تم إصدار التذكرة بنجاح ✈️');
    };
    const checkIn = (b: Booking) => {
        setBookings(prev => prev.map(x => x.pnr === b.pnr ? { ...x, status: 'checked' } : x));
        setTripOpen(prev => prev && prev.pnr === b.pnr ? { ...prev, status: 'checked' } : prev);
        toast.show('تم تسجيل الوصول · بطاقة الصعود جاهزة ✓');
    };
    const cancelBooking = (b: Booking) => {
        setBookings(prev => prev.filter(x => x.pnr !== b.pnr));
        setTripOpen(null);
        toast.show('تم إلغاء الحجز واسترداد المبلغ خلال 5 أيام عمل');
    };
    const backHome = () => { setStep('home'); setTab('home'); setFlight(null); setSeats([]); setPaxErr(''); };

    /* ---------- pieces ---------- */
    const BrandLogo: React.FC<{ light?: boolean }> = ({ light }) => cfg.id === 'flynas'
        ? <span className={`p4t-logo p4t-logo--flynas${light ? ' light' : ''}`} dir="ltr"><i /><b>flynas</b></span>
        : <span className={`p4t-logo p4t-logo--saudia${light ? ' light' : ''}`} dir="ltr"><i /><b>SAUDIA</b></span>;

    const BoardingPass: React.FC<{ b: Booking; inSheet?: boolean }> = ({ b, inSheet }) => {
        const a = AP(b.from), d = AP(b.to);
        return (
            <div className={`p4t-bpass${inSheet ? ' insheet' : ''}`}>
                <div className="p4t-bphead">
                    <BrandLogo light />
                    <div className="p4t-bptype"><small>بطاقة الصعود</small><b>BOARDING PASS</b></div>
                </div>
                <div className="p4t-bproute">
                    <div><small>{a.ar}</small><b dir="ltr">{a.c}</b><em>{fmtT(b.dep)}</em></div>
                    <div className="p4t-bpflight"><span><Ico n="airplane" s={18} /></span><small dir="ltr">{b.no}</small><em>{fmtDur(b.dur)}</em></div>
                    <div><small>{d.ar}</small><b dir="ltr">{d.c}</b><em>{fmtT(b.arr)}{b.nextDay ? ' +1' : ''}</em></div>
                </div>
                <div className="p4t-bpgrid">
                    <div><small>المسافر</small><b>{b.paxName}</b></div>
                    <div><small>التاريخ</small><b>{b.date}</b></div>
                    <div><small>المقعد</small><b dir="ltr">{b.seats.length ? b.seats.join(' · ') : '—'}</b></div>
                    <div><small>البوابة</small><b dir="ltr">{b.terminal === 'T1' ? 'A12' : 'B7'}</b></div>
                    <div><small>رقم الحجز PNR</small><b dir="ltr" className="pnr">{b.pnr}</b></div>
                    <div><small>الدرجة</small><b>{b.cabin === 'business' ? 'الأعمال' : 'السياحية'}</b></div>
                </div>
                <div className="p4t-bpbar"><BarCode seed={hash(b.pnr) % 1000} h={46} /><small dir="ltr">{b.pnr} · {b.no.replace(' ', '')} · {b.from}{b.to}</small></div>
            </div>
        );
    };

    /* ============================================================ RESULTS / OTHER STEPS */
    const topBar = (title: string, sub: string, onBack: () => void, right?: React.ReactNode) => (
        <header className="p4t-subhead">
            <button type="button" className="p4t-back" aria-label="رجوع" onClick={onBack}><Ico n="chev-r" s={21} /></button>
            <div><h2>{title}</h2><small>{sub}</small></div>
            {right || <span className="p4t-headspace" />}
        </header>
    );

    if (step === 'results') {
        const a = AP(from), b = AP(to);
        return (
            <div className={`aspv-page ap1 light p4t p4t--${cfg.id}`}>
                {topBar(`${a.ar} → ${b.ar}`, `${fmtDate(activeDate)} · ${paxN} مسافر · ${cabin === 'business' ? 'الأعمال' : 'السياحية'}`, () => setStep('home'))}
                <div className="p4t-resbody">
                    <div className="p4t-reschips">
                        <button type="button" onClick={() => setDestSheet(true)}><Ico n="edit" s={14} /> تعديل البحث</button>
                        {([['price', 'الأقل سعراً'], ['dep', 'الأبكر موعداً'], ['dur', 'الأقصر مدة']] as const).map(([k, l]) => (
                            <button type="button" key={k} className={sort === k ? 'on' : ''} onClick={() => setSort(k)}>{l}</button>
                        ))}
                    </div>
                    <div className="p4t-rescount">{sorted.length} رحلة متاحة · الأسعار شاملة الضرائب</div>
                    {sorted.map((f, i) => (
                        <div key={f.id} className="p4t-fcard" style={{ animationDelay: `${Math.min(i, 6) * 45}ms` }}>
                            <div className="p4t-fchead">
                                <span className="p4t-fcairline"><i className={`p4t-airdot p4t-airdot--${cfg.id}`} /><b>{cfg.ar}</b><em dir="ltr">{f.no}</em></span>
                                {i === sorted.reduce((best, x, xi) => x.price < sorted[best].price ? xi : best, 0) && <em className="p4t-best">الأفضل سعراً</em>}
                                {f.seatsLeft <= 5 && <em className="p4t-low">{f.seatsLeft} مقاعد متبقية</em>}
                            </div>
                            <div className="p4t-fcmain">
                                <div className="p4t-fctime"><b>{fmtT(f.dep)}</b><small dir="ltr">{a.c}</small></div>
                                <div className="p4t-fcmid">
                                    <small>{fmtDur(f.dur)}</small>
                                    <div><i /><span><Ico n="airplane" s={14} /></span><i /></div>
                                    <em>مباشرة</em>
                                </div>
                                <div className="p4t-fctime left"><b>{fmtT(f.arr)}<sup>{f.nextDay ? '+1' : ''}</sup></b><small dir="ltr">{b.c}</small></div>
                                <div className="p4t-fcprice"><small>تبدأ من</small><b>{money(f.price)}</b><em>للشخص</em></div>
                            </div>
                            <div className="p4t-fcmeta">
                                <span><Ico n="bag" s={13} /> {f.baggage}</span>
                                <span className={f.meal ? '' : 'off'}><Ico n="food" s={13} /> {f.meal ? 'وجبة' : 'بدون وجبة'}</span>
                                <span className={f.wifi ? '' : 'off'}><Ico n="wifi" s={13} /> {f.wifi ? 'واي فاي' : 'بدون نت'}</span>
                                <span className={f.refundable ? '' : 'off'}><Ico n="refresh" s={13} /> {f.refundable ? 'قابلة للاسترداد' : 'غير مستردة'}</span>
                            </div>
                            <button type="button" className="p4t-fcbtn" onClick={() => chooseFlight(f)}>اختيار الرحلة · {money(f.price)}</button>
                        </div>
                    ))}
                    <div className="p4t-resnote"><Ico n="shield" s={14} /> يمكنك الإلغاء أو التعديل حسب شروط التذكرة.</div>
                </div>
                {destSheet && renderSearchSheet()}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    if (step === 'pax' && flight) {
        return (
            <div className={`aspv-page ap1 light p4t p4t--${cfg.id}`}>
                {topBar('بيانات المسافرين', `${cfg.ar} · ${flight.no}`, () => setStep('results'))}
                <div className="p4t-body">
                    <div className="p4t-minisum">
                        <div><b>{AP(from).ar} → {AP(to).ar}</b><small>{fmtDate(activeDate)} · {fmtT(flight.dep)}</small></div>
                        <em>{money(flight.price * paxN)}</em>
                    </div>
                    <div className="p4t-formcard">
                        <div className="p4t-formtitle"><span><Ico n="person" s={18} /></span><div><b>المسافر الأساسي</b><small>البيانات كما في الهوية أو جواز السفر</small></div></div>
                        <label className="p4t-field"><span>الاسم الكامل (بالإنجليزية أو العربية)</span><input value={paxName} onChange={e => { setPaxName(e.target.value); setPaxErr(''); }} placeholder="مثال: أبو سعد" /></label>
                        <label className="p4t-field"><span>رقم الهوية / الإقامة / جواز السفر</span><input dir="ltr" value={paxId} onChange={e => { setPaxId(e.target.value); setPaxErr(''); }} placeholder="1XXX XXX XXX" /></label>
                        <div className="p4t-twocol">
                            <label className="p4t-field"><span>رقم الجوال</span><input dir="ltr" value={paxPhone} onChange={e => { setPaxPhone(e.target.value); setPaxErr(''); }} placeholder="05XXXXXXXX" /></label>
                            <label className="p4t-field"><span>البريد الإلكتروني</span><input dir="ltr" value={paxEmail} onChange={e => setPaxEmail(e.target.value)} placeholder="name@mail.com" /></label>
                        </div>
                        {paxN > 1 && (
                            <div className="p4t-paxmore">
                                {Array.from({ length: paxN - 1 }, (_, i) => (
                                    <div key={i}><P1Avatar name={String(i + 1)} from="#94a3b8" to="#475569" size={34} /><div><b>مرافق {i + 1}</b><small>تُستكمل بياناته لاحقاً عبر الإدارة</small></div><em>بالغ</em></div>
                                ))}
                            </div>
                        )}
                        {paxErr && <div className="p4t-err">{paxErr}</div>}
                    </div>
                    <div className="p4t-formcard">
                        <div className="p4t-formtitle"><span><Ico n="plus" s={18} /></span><div><b>خدمات إضافية</b><small>أضف أمتعة إضافية الآن بسعر أقل</small></div></div>
                        <button type="button" className={`p4t-addon${extraBag ? ' on' : ''}`} onClick={() => setExtraBag(v => !v)}>
                            <span><Ico n="bag" s={18} /></span>
                            <div><b>حقيبة إضافية 20 كجم</b><small>90 ر.س للرحلة · وفّر 35% مقارنة بالمطار</small></div>
                            <i>{extraBag ? <Ico n="check" s={15} /> : '+'}</i>
                        </button>
                    </div>
                    <div className="p4t-totalrow"><span>الإجمالي التقديري</span><b>{money(flight.price * paxN + bagCost)}</b></div>
                    <button type="button" className="p4t-mainbtn" onClick={goPaxNext}>متابعة لاختيار المقاعد <Ico n="chev-l" s={17} /></button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    if (step === 'seats' && flight) {
        const r = rng(hash(flight.id + 'seats'));
        const rows = 12;
        const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
        const occupied: Record<string, boolean> = {};
        for (let i = 1; i <= rows; i++) for (const l of letters) { occupied[`${i}${l}`] = r() < 0.36; }
        return (
            <div className={`aspv-page ap1 light p4t p4t--${cfg.id}`}>
                {topBar('اختر مقعدك', `${cfg.ar} · ${flight.no} · ${AP(from).ar} → ${AP(to).ar}`, () => setStep('pax'))}
                <div className="p4t-body">
                    <div className="p4t-seatwrap">
                        <div className="p4t-seatside">
                            <div className="p4t-seathead"><span><Ico n="person" s={16} /> مقصورة {cabin === 'business' ? 'الأعمال' : 'السياحية'}</span><small>{seats.length}/{paxN} مختار</small></div>
                            <div className="p4t-seatgrid">
                                {Array.from({ length: rows }, (_, ri) => ri + 1).map(row => (
                                    <div key={row} className="p4t-seatrow">
                                        <span className="p4t-seatnum">{row}</span>
                                        {letters.map((l, li) => {
                                            const code = `${row}${l}`;
                                            const occ = occupied[code] && !seats.includes(code);
                                            const on = seats.includes(code);
                                            const extra = seatPrice(code);
                                            return (
                                                <React.Fragment key={code}>
                                                    {li === 3 && <span className="p4t-seatgap" />}
                                                    <button
                                                        type="button" disabled={occ} aria-label={`مقعد ${code}`}
                                                        className={`p4t-seat${on ? ' on' : ''}${occ ? ' occ' : ''}${extra ? ' extra' : ''}${row === 1 ? ' front' : ''}`}
                                                        onClick={() => toggleSeat(code)}
                                                    >{l}</button>
                                                </React.Fragment>
                                            );
                                        })}
                                        <span className="p4t-seatrowprice">{row === 1 ? '+35' : '·'}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="p4t-legend">
                                <span><i className="free" /> متاح</span>
                                <span><i className="pick" /> مختار</span>
                                <span><i className="occ" /> محجوز</span>
                                <span><i className="ext" /> مساحة إضافية</span>
                            </div>
                        </div>
                    </div>
                    <div className="p4t-seatsum">
                        <div><span>المقاعد المختارة</span><b dir="ltr">{seats.length ? seats.join(' · ') : '—'}</b></div>
                        <div><span>سعر المقاعد</span><b>{seatsCost ? money(seatsCost) : 'مجاناً'}</b></div>
                    </div>
                </div>
                <div className="p4t-stickybar">
                    <div><small>الإجمالي</small><b>{money(total)}</b></div>
                    <button type="button" className="ghost" onClick={() => { setSeats([]); setStep('pay'); }}>تخطي</button>
                    <button type="button" className="main" onClick={goPay}>متابعة الدفع</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    if (step === 'pay' && flight) {
        return (
            <div className={`aspv-page ap1 light p4t p4t--${cfg.id}`}>
                {topBar('الدفع وإصدار التذكرة', `${cfg.ar} · ${flight.no}`, () => setStep('seats'))}
                <div className="p4t-body">
                    <div className="p4t-payticket">
                        <div className="p4t-pttop"><BrandLogo /><em>{cabin === 'business' ? 'درجة الأعمال' : 'الدرجة السياحية'}</em></div>
                        <div className="p4t-ptroute">
                            <div><b>{AP(from).ar}</b><small dir="ltr">{from} · {fmtT(flight.dep)}</small></div>
                            <span><Ico n="airplane" s={18} /></span>
                            <div><b>{AP(to).ar}</b><small dir="ltr">{to} · {fmtT(flight.arr)}{flight.nextDay ? ' +1' : ''}</small></div>
                        </div>
                        <div className="p4t-ptmeta">
                            <div><small>التاريخ</small><b>{fmtDate(activeDate)}</b></div>
                            <div><small>المسافر</small><b>{paxName} {paxN > 1 ? `+${paxN - 1}` : ''}</b></div>
                            <div><small>المقاعد</small><b dir="ltr">{seats.length ? seats.join(' · ') : 'تُحدد لاحقاً'}</b></div>
                            <div><small>الأمتعة</small><b>{flight.baggage}{extraBag ? ' + 20 كجم' : ''}</b></div>
                        </div>
                    </div>

                    <div className="p4t-pricecard">
                        <div><span>تذاكر ({paxN} مسافر)</span><b>{money(flight.price * paxN)}</b></div>
                        {seatsCost > 0 && <div><span>المقاعد المختارة</span><b>{money(seatsCost)}</b></div>}
                        {bagCost > 0 && <div><span>حقيبة إضافية</span><b>{money(bagCost)}</b></div>}
                        <div><span>الضرائب والرسوم</span><b className="free">مشمولة</b></div>
                        {discount > 0 && <div><span>خصم كود IABS15 (15%)</span><b className="disc">−{money(subtotal * discount)}</b></div>}
                        <div className="total"><span>الإجمالي</span><b>{money(total)}</b></div>
                        <div className="p4t-miles"><Ico n="sparkle" s={14} /> ستكسب {Math.round(flight.points * paxN * (1 - discount))} نقطة {cfg.milesName}</div>
                    </div>

                    <div className="p4t-formcard">
                        <div className="p4t-formtitle"><span><Ico n="tag" s={18} /></span><div><b>كود الخصم</b><small>جرّب IABS15 واحصل على خصم 15%</small></div></div>
                        <div className="p4t-coupon">
                            <input dir="ltr" value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="IABS15" />
                            <button type="button" onClick={applyCoupon}>تطبيق</button>
                        </div>
                    </div>

                    <div className="p4t-formcard">
                        <div className="p4t-formtitle"><span><Ico n="card" s={18} /></span><div><b>طريقة الدفع</b><small>اختر وسيلة الدفع المناسبة</small></div></div>
                        <div className="p4t-payopts">
                            {['مدى •••• 4821', 'Apple Pay', 'تابي · 4 دفعات'].map(m => (
                                <button type="button" key={m} className={payMethod === m ? 'on' : ''} onClick={() => setPayMethod(m)}>
                                    <span><Ico n={m === 'Apple Pay' ? 'wallet' : m.includes('تابي') ? 'card' : 'bank'} s={18} /></span>
                                    <div><b>{m === 'Apple Pay' ? ' Pay' : m}</b><small>{m.includes('تابي') ? `${money(total / 4)} × 4 بدون فوائد` : m === 'Apple Pay' ? 'دفع سريع وآمن' : 'بطاقة مدى الافتراضية'}</small></div>
                                    {payMethod === m && <Ico n="check" s={16} />}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="p4t-secure"><Ico n="lock" s={14} /> جميع المدفوعات مشفّرة بمعيار PCI-DSS</div>
                    <button type="button" className="p4t-mainbtn" onClick={payNow}><Ico n="lock" s={17} /> ادفع الآن {money(total)}</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    if (step === 'done' && booking) {
        return (
            <div className={`aspv-page ap1 light p4t p4t--${cfg.id}`}>
                <div className="p4t-donewrap">
                    <div className="p4t-donecheck"><span><Ico n="check" s={36} sw={2.6} /></span></div>
                    <h2>تم إصدار تذكرتك بنجاح!</h2>
                    <p>أرسلنا التذكرة إلى {paxEmail || 'بريدك الإلكتروني'} · رقم الحجز <b dir="ltr">{booking.pnr}</b></p>
                    <BoardingPass b={booking} />
                    <button type="button" className="p4t-mainbtn" onClick={() => { setStep('home'); setTab('trips'); setBooking(null); }}><Ico n="file" s={17} /> عرض حجوزاتي</button>
                    <button type="button" className="p4t-ghostbtn" onClick={() => toast.show('تمت إضافة التذكرة إلى محفظة Apple Wallet ✓')}><Ico n="wallet" s={17} /> إضافة إلى المحفظة</button>
                    <button type="button" className="p4t-linkbtn" onClick={backHome}>العودة للرئيسية</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ SEARCH SHEET (shared) */
    function renderSearchSheet() {
        if (apSheet) {
            const list = AIRPORTS.filter(a => !apQ.trim() || `${a.c} ${a.ar} ${a.city} ${a.name}`.toLowerCase().includes(apQ.trim().toLowerCase()));
            return (
                <P1Sheet title={apSheet === 'from' ? 'اختر مدينة الانطلاق' : 'اختر الوجهة'} onClose={() => setApSheet(null)} className="ap1 light p4t-sheet">
                    <div className="p4t-sheetbody">
                        <div className="p4t-sheetsearch"><Ico n="search" s={17} /><input autoFocus value={apQ} onChange={e => setApQ(e.target.value)} placeholder="ابحث عن مدينة أو مطار…" aria-label="بحث" />{apQ && <button type="button" onClick={() => setApQ('')}><Ico n="x" s={14} /></button>}</div>
                        {list.map(a => (
                            <button type="button" key={a.c} className={`p4t-apopt${(apSheet === 'from' ? from : to) === a.c ? ' on' : ''}`} onClick={() => pickAp(a.c)}>
                                <span><Ico n="airplane" s={18} /></span>
                                <div><b>{a.ar} <em dir="ltr">{a.c}</em></b><small>{a.name}</small></div>
                                {(apSheet === 'from' ? from : to) === a.c && <Ico n="check" s={16} />}
                            </button>
                        ))}
                        {!list.length && <div className="p4t-empty"><Ico n="search" s={28} /><b>لا نتائج</b></div>}
                    </div>
                </P1Sheet>
            );
        }
        return (
            <P1Sheet title="تعديل البحث" onClose={() => setDestSheet(false)} className="ap1 light p4t-sheet">
                <div className="p4t-sheetbody">
                    <div className="p4t-pickrow">
                        <button type="button" onClick={() => { setDestSheet(false); setApSheet('from'); }}><small>من</small><b>{AP(from).ar}</b><em dir="ltr">{from}</em></button>
                        <button type="button" className="swap" aria-label="تبديل" onClick={swap}><Ico n="refresh" s={17} /></button>
                        <button type="button" onClick={() => { setDestSheet(false); setApSheet('to'); }}><small>إلى</small><b>{AP(to).ar}</b><em dir="ltr">{to}</em></button>
                    </div>
                    <div className="p4t-seg2">
                        <button type="button" className={trip === 'one' ? 'on' : ''} onClick={() => setTrip('one')}>ذهاب فقط</button>
                        <button type="button" className={trip === 'round' ? 'on' : ''} onClick={() => setTrip('round')}>ذهاب وعودة</button>
                    </div>
                    <div className="p4t-dayrow">
                        {days.map(d => <button type="button" key={d.key} className={activeDate === d.key ? 'on' : ''} onClick={() => setDate(d.key)}><small>{d.wd}</small><b>{d.dd}</b></button>)}
                    </div>
                    <div className="p4t-twocol">
                        <div className="p4t-field"><span>المسافرون</span><div className="p4t-stepnum"><button type="button" onClick={() => setPaxN(n => Math.max(1, n - 1))}>−</button><b>{paxN} {paxN === 1 ? 'مسافر' : 'مسافرين'}</b><button type="button" onClick={() => setPaxN(n => Math.min(5, n + 1))}>+</button></div></div>
                        <div className="p4t-field"><span>الدرجة</span><div className="p4t-stepnum"><button type="button" className={cabin === 'economy' ? 'on' : ''} onClick={() => setCabin('economy')}>سياحية</button><button type="button" className={cabin === 'business' ? 'on' : ''} onClick={() => setCabin('business')}>أعمال</button></div></div>
                    </div>
                    <button type="button" className="p4t-mainbtn" onClick={() => { setDestSheet(false); if (from === to) { toast.show('اختر وجهة مختلفة'); return; } doSearch(); }}><Ico n="search" s={17} /> عرض الرحلات</button>
                </div>
            </P1Sheet>
        );
    }

    /* ============================================================ HOME / TABS */
    const a = AP(from), b = AP(to);
    const cheapest = Math.min(...DESTS.map(([c], i) => { const f = genFlights(cfg, from, c, activeDate, 'economy'); return f[0].price + i * 0; }));

    return (
        <div className={`aspv-page ap1 light p4t p4t--${cfg.id}`}>
            <div className="p4t-scroll">
                <header className="p4t-hero">
                    <div className="p4t-herohead">
                        <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={38} />
                        <div className="p4t-hi"><small>أهلاً بك</small><b>أبو سعد</b></div>
                        <BrandLogo light />
                        <button type="button" className="p4t-bell" aria-label="الإشعارات" onClick={() => toast.show('لديك إشعار: اكتمل تسجيل الوصول لرحلتك القادمة ✈️')}><Ico n="bell" s={18} /><i /></button>
                    </div>
                    <div className="p4t-herotag"><span>{cfg.ar}</span><em>{cfg.tagline}</em></div>
                </header>

                {tab === 'home' && (
                    <div className="p4t-homebody">
                        <div className="p4t-searchcard">
                            <div className="p4t-seg2">
                                <button type="button" className={trip === 'one' ? 'on' : ''} onClick={() => setTrip('one')}>ذهاب فقط</button>
                                <button type="button" className={trip === 'round' ? 'on' : ''} onClick={() => setTrip('round')}>ذهاب وعودة</button>
                            </div>
                            <div className="p4t-pickrow">
                                <button type="button" onClick={() => openAp('from')}><small>من</small><b>{a.ar}</b><em dir="ltr">{a.c} · {a.name.split(' ').slice(0, 3).join(' ')}</em></button>
                                <button type="button" className="swap" aria-label="تبديل" onClick={swap}><Ico n="refresh" s={17} /></button>
                                <button type="button" onClick={() => openAp('to')}><small>إلى</small><b>{b.ar}</b><em dir="ltr">{b.c} · {b.name.split(' ').slice(0, 3).join(' ')}</em></button>
                            </div>
                            <div className="p4t-dayrow">
                                {days.slice(0, 5).map(d => <button type="button" key={d.key} className={activeDate === d.key ? 'on' : ''} onClick={() => setDate(d.key)}><small>{d.wd}</small><b>{d.dd}</b></button>)}
                            </div>
                            <div className="p4t-searchrow">
                                <button type="button" className="p4t-optbtn" onClick={() => setDestSheet(true)}><span><Ico n="person" s={16} /></span><div><small>المسافرون والدرجة</small><b>{paxN} مسافر · {cabin === 'business' ? 'أعمال' : 'سياحية'}</b></div><Ico n="chev-d" s={14} /></button>
                            </div>
                            <button type="button" className="p4t-searchbtn" onClick={doSearch}><Ico n="search" s={18} /> ابحث عن الرحلات</button>
                        </div>

                        <div className="p4t-sec"><b>وجهات مميزة</b><small>أسعار ذهاب فقط</small></div>
                        <div className="p4t-destrow">
                            {DESTS.map(([c, img, label], i) => {
                                const f = genFlights(cfg, from, c, activeDate, 'economy');
                                const best = Math.min(...f.map(x => x.price));
                                return (
                                    <button type="button" key={c} className="p4t-dest" onClick={() => { setTo(c); if (c === from) setFrom('RUH'); setStep('results'); }} style={{ animationDelay: `${i * 45}ms` }}>
                                        <span><img src={px('dest', img)} alt={label} loading="lazy" /><em>من {money(best)}</em></span>
                                        <b>{label}</b><small dir="ltr">{c}</small>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="p4t-sec"><b>لماذا {cfg.ar}؟</b></div>
                        <div className="p4t-perks">
                            {(cfg.id === 'flynas'
                                ? [['tag', 'أفضل الأسعار', 'رحلات اقتصادية بدون تكاليف خفية'], ['sparkle', 'نسميلز', 'اجمع النقاط واستبدلها برحلات مجانية'], ['refresh', 'تغيير مرن', 'عدّل حجزك إلكترونياً في أي وقت']]
                                : [['shield', 'ضيافة سعودية', 'وجبات فاخرة وخدمة عالمية على متن رحلاتنا'], ['briefcase', 'أمتعة سخية', '23 كجم مجاناً في السياحية و32 كجم في الأعمال'], ['star', 'الفرسان', 'برنامج الولاء الأكبر في المنطقة']]
                            ).map(([ic, t, s]) => (
                                <div key={t} className="p4t-perk"><span><Ico n={ic} s={19} /></span><div><b>{t}</b><small>{s}</small></div></div>
                            ))}
                        </div>

                        {bookings.length > 0 && (
                            <>
                                <div className="p4t-sec"><b>رحلتك القادمة</b><button type="button" onClick={() => setTab('trips')}>كل الحجوزات <Ico n="chev-l" s={13} /></button></div>
                                <button type="button" className="p4t-nexttrip" onClick={() => { setTab('trips'); setTripOpen(bookings[0]); }}>
                                    <div className="p4t-ntdate"><b>{bookings[0].date.slice(8, 10)}</b><small>{new Intl.DateTimeFormat('ar-SA-u-gregory', { month: 'short', timeZone: 'UTC' }).format(new Date(bookings[0].date + 'T00:00:00Z'))}</small></div>
                                    <div><b>{AP(bookings[0].from).ar} → {AP(bookings[0].to).ar}</b><small dir="ltr">{bookings[0].no} · {fmtT(bookings[0].dep)}</small><small>رقم الحجز: {bookings[0].pnr}</small></div>
                                    <Ico n="chev-l" s={16} />
                                </button>
                            </>
                        )}

                        <div className="p4t-sec"><b>عروض خاصة</b><button type="button" onClick={() => setTab('offers')}>الكل <Ico n="chev-l" s={13} /></button></div>
                        <div className="p4t-offerrow">
                            {[['خصم 25% على الرحلات الدولية', 'استخدم كود IABS15 عند الدفع', 'من 890 ر.س'], ['أوزان إضافية بخصم 35%', 'أضف حقيبتك مسبقاً ووفّر', 'من 90 ر.س']].map(([t, s, p], i) => (
                                <button type="button" key={t} className="p4t-offer" onClick={() => { setStep('results'); }} style={{ animationDelay: `${i * 60}ms` }}>
                                    <span><Ico n={i === 0 ? 'globe' : 'bag'} s={20} /></span>
                                    <b>{t}</b><small>{s}</small><em>{p}</em>
                                </button>
                            ))}
                        </div>
                        <div className="p4t-footnote">الأسعار شاملة الضرائب والرسوم · {cfg.ar}</div>
                    </div>
                )}

                {tab === 'trips' && (
                    <div className="p4t-body" key="trips">
                        <div className="p4t-sec"><b>حجوزاتي</b><small>{bookings.length} حجز</small></div>
                        {bookings.length === 0 && <div className="p4t-empty"><Ico n="airplane" s={32} /><b>لا توجد حجوزات بعد</b><p>ابحث عن رحلتك القادمة واحجز بسهولة.</p><button type="button" onClick={() => setTab('home')}>ابحث عن رحلة</button></div>}
                        {bookings.map(tk => {
                            const f = AP(tk.from), t = AP(tk.to);
                            return (
                                <button type="button" key={tk.pnr} className={`p4t-tripcard${tk.status === 'cancelled' ? ' off' : ''}`} onClick={() => setTripOpen(tk)}>
                                    <div className="p4t-triphead"><span className="p4t-fcairline"><i className={`p4t-airdot p4t-airdot--${tk.brand}`} /><b>{tk.brand === 'flynas' ? 'flynas' : 'السعودية'}</b><em dir="ltr">{tk.no}</em></span><em className={`p4t-tstatus ${tk.status}`}>{tk.status === 'checked' ? 'تم تسجيل الوصول' : 'مؤكد'}</em></div>
                                    <div className="p4t-triproute">
                                        <div><b>{f.ar}</b><small dir="ltr">{f.c} · {fmtT(tk.dep)}</small></div>
                                        <span><Ico n="airplane" s={17} /><small>{fmtDur(tk.dur)}</small></span>
                                        <div><b>{t.ar}</b><small dir="ltr">{t.c} · {fmtT(tk.arr)}{tk.nextDay ? ' +1' : ''}</small></div>
                                    </div>
                                    <div className="p4t-tripfoot"><small><Ico n="calendar" s={13} /> {fmtDate(tk.date)}</small><small>رقم الحجز <b dir="ltr">{tk.pnr}</b></small><Ico n="chev-l" s={15} /></div>
                                </button>
                            );
                        })}
                        <div className="p4t-info"><Ico n="info" s={15} /><p>يمكنك تسجيل الوصول إلكترونياً قبل 48 ساعة من موعد الرحلة والحصول على بطاقة الصعود مباشرة.</p></div>
                    </div>
                )}

                {tab === 'offers' && (
                    <div className="p4t-body" key="offers">
                        <div className="p4t-sec"><b>العروض والباقات</b><small>محدثة اليوم</small></div>
                        {[
                            ['globe', 'خصم 25% على الرحلات الدولية', 'احجز إلى دبي، إسطنبول، القاهرة وأكثر · استخدم كود IABS15', 'وفّر حتى 450 ر.س', 'from-890'],
                            ['bag', 'أوزان إضافية بخصم 35%', 'أضف حقيبتك أثناء الحجز بدلاً من المطار', 'من 90 ر.س', 'bag'],
                            ['card', 'تابي · قسّمها على 4', 'ادفع تذكرتك على 4 دفعات بدون فوائد', 'بدون رسوم', 'pay'],
                            ['sparkle', `${cfg.milesName} · ضاعف نقاطك`, cfg.id === 'flynas' ? 'اربح نقاطاً مضاعفة على الرحلات الدولية هذا الشهر' : 'ضاعف نقاط الفرسان مع كل رحلة دولية', 'نقاط ×2', 'sparkle'],
                            ['briefcase', 'باقة الأعمال', 'مرونة كاملة، صالة كبار الزوار، وأمتعة 32 كجم', 'من 1,490 ر.س', 'briefcase'],
                        ].map(([ic, t, s, b0, tag], i) => (
                            <div key={t} className="p4t-offercard" style={{ animationDelay: `${i * 50}ms` }}>
                                <div className="p4t-ocimg" style={{ backgroundImage: `url(${px(tag === 'from-890' || tag === 'bag' ? 'dest' : tag === 'pay' ? 'pay' : tag === 'sparkle' ? 'dest' : 'office', i % 2 ? 2 : 5)})` }}><span><Ico n={ic} s={22} /></span><em>{b0}</em></div>
                                <div className="p4t-ocbody"><b>{t}</b><small>{s}</small>
                                    <button type="button" onClick={() => { if (i === 0) { setDestSheet(true); setTab('home'); } else toast.show('تم تطبيق العرض على حجزك القادم ✓'); }}>{i === 0 ? 'احجز الآن' : 'اكتشف العرض'} <Ico n="chev-l" s={13} /></button>
                                </div>
                            </div>
                        ))}
                        <div className="p4t-footnote">تُطبق الشروط والأحكام · العروض سارية حتى نهاية الشهر</div>
                    </div>
                )}

                {tab === 'me' && (
                    <div className="p4t-body" key="me">
                        <div className="p4t-mecard">
                            <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={58} />
                            <div><b>أبو سعد</b><small>abu.saad@iabs.sa</small><span>{cfg.id === 'flynas' ? 'عضو نسميلز · الفئة الفضية' : 'عضو الفرسان · الفئة الذهبية'}</span></div>
                        </div>
                        <div className="p4t-milescard">
                            <div><small>رصيد {cfg.milesName}</small><b>{(cfg.id === 'flynas' ? 18450 : 62300).toLocaleString('en-US')}</b><em>نقطة</em></div>
                            <div className="p4t-milesbar"><i style={{ width: cfg.id === 'flynas' ? '72%' : '84%' }} /></div>
                            <small>{cfg.id === 'flynas' ? '3,550 نقطة للوصول للفئة الذهبية' : '7,700 نقطة للوصول للفئة البلاتينية'}</small>
                        </div>
                        <div className="p4t-rows">
                            {[['بياناتي الشخصية', 'person', 'أبو سعد · 0555 123 456'], ['وسائل الدفع', 'card', 'مدى •••• 4821 · Apple Pay'], ['الأمتعة المفضلة', 'bag', '20 كجم'], ['المساعدة والدعم', 'info', '920000000'], ['الإعدادات', 'settings', 'العربية · الإشعارات مفعلة'], ['عن التطبيق', 'shield', `الإصدار 2026.12 · ${cfg.ar}`]].map(([t, ic, s]) => (
                                <button type="button" key={t} onClick={() => toast.show(`${t} · ${s}`)}><span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                            ))}
                            <button type="button" className="p4t-logout" onClick={() => toast.show('تم تسجيل الخروج (تجريبي)')}><span><Ico n="lock" s={18} /></span><div><b>تسجيل الخروج</b></div></button>
                        </div>
                        <div className="p4t-footnote">{cfg.ar} · {cfg.tagline}</div>
                    </div>
                )}
            </div>

            <nav className="p4t-nav">
                <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}><Ico n="home" s={22} filled={tab === 'home'} /><span>الرئيسية</span></button>
                <button type="button" className={tab === 'trips' ? 'on' : ''} onClick={() => setTab('trips')}><Ico n="file" s={22} filled={tab === 'trips'} /><span>حجوزاتي</span>{bookings.length > 0 && <i>{bookings.length}</i>}</button>
                <button type="button" className={tab === 'offers' ? 'on' : ''} onClick={() => setTab('offers')}><Ico n="tag" s={22} filled={tab === 'offers'} /><span>العروض</span></button>
                <button type="button" className={tab === 'me' ? 'on' : ''} onClick={() => setTab('me')}><Ico n="person" s={22} filled={tab === 'me'} /><span>حسابي</span></button>
            </nav>

            {destSheet && renderSearchSheet()}
            {apSheet && renderSearchSheet()}

            {tripOpen && (
                <P1Sheet title="تفاصيل الحجز" onClose={() => setTripOpen(null)} className="ap1 light p4t-sheet">
                    <div className="p4t-sheetbody">
                        <BoardingPass b={tripOpen} inSheet />
                        <div className="p4t-sheetacts">
                            {tripOpen.status === 'confirmed'
                                ? <button type="button" className="p4t-mainbtn" onClick={() => checkIn(tripOpen)}><Ico n="check" s={17} /> تسجيل الوصول</button>
                                : <div className="p4t-okbox"><Ico n="check" s={16} /> تم تسجيل الوصول · بطاقة الصعود جاهزة</div>}
                            <div className="p4t-sheetacts2">
                                <button type="button" className="p4t-ghostbtn" onClick={() => toast.show('تم حفظ بطاقة الصعود في الصور ✓')}><Ico n="download" s={16} /> حفظ</button>
                                <button type="button" className="p4t-ghostbtn" onClick={() => toast.show('تم نسخ رقم الحجز ' + tripOpen.pnr + ' ✓')}><Ico n="copy" s={16} /> نسخ PNR</button>
                                <button type="button" className="p4t-ghostbtn danger" onClick={() => cancelBooking(tripOpen)}><Ico n="trash" s={16} /> إلغاء</button>
                            </div>
                        </div>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const P4_TRAVEL_SCREENS: Record<string, React.FC<ScreenProps>> = {
    flynas: p => <TravelApp {...p} cfg={CFG.flynas} />,
    saudia: p => <TravelApp {...p} cfg={CFG.saudia} />,
};
