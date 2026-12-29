import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page4-ride.css';

const Ico = P1Icon;

type Place = { id: string; n: string; addr: string; dist: string; icon: string };
const PLACES: Place[] = [
    { id: 'home', n: 'المنزل', addr: 'حي الملقا · شارع أنس بن مالك', dist: '2.1 كم', icon: 'home' },
    { id: 'work', n: 'العمل', addr: 'طريق الملك فهد · برج المملكة', dist: '8.4 كم', icon: 'briefcase' },
    { id: 'airport', n: 'مطار الملك خالد', addr: 'الصالة 5 · الرحلات الدولية', dist: '24 كم', icon: 'airplane' },
    { id: 'boulevard', n: 'بوليفارد الرياض', addr: 'حي حطين · الرياض سيتي', dist: '6.8 كم', icon: 'star' },
    { id: 'mall', n: 'الرياض بارك', addr: 'حي العقيق · طريق الملك فهد', dist: '11 كم', icon: 'bag' },
    { id: 'kafd', n: 'مركز الملك عبدالله المالي', addr: 'طريق الملك فهد · KAFD', dist: '9.6 كم', icon: 'bank' },
    { id: 'diriyah', n: 'الدرعية التاريخية', addr: 'البجيري · الدرعية', dist: '19 كم', icon: 'compass' },
    { id: 'hosp', n: 'مستشفى الملك فيصل', addr: 'حي المعذر · الرياض', dist: '10.2 كم', icon: 'shield' },
];

type Tier = { id: string; n: string; sub: string; mult: number; eta: number; img: string; i: number; seats: number; desc: string };
const TIERS: Tier[] = [
    { id: 'eco', n: 'اقتصادية', sub: 'أفضل سعر', mult: 1, eta: 3, img: 'car', i: 0, seats: 4, desc: 'سيارات صغيرة مريحة' },
    { id: 'comfort', n: 'مريحة', sub: 'مساحة إضافية', mult: 1.35, eta: 4, img: 'car', i: 2, seats: 4, desc: 'سيارات حديثة ومكيفة' },
    { id: 'xl', n: 'عائلية', sub: 'حتى 6 ركاب', mult: 1.7, eta: 6, img: 'taxi', i: 1, seats: 6, desc: 'مناسبة للعائلة والأمتعة' },
    { id: 'vip', n: 'VIP', sub: 'فخمة وخاصة', mult: 2.4, eta: 7, img: 'luxcar', i: 0, seats: 4, desc: 'سيارات فاخرة وسائق خاص' },
];

const DRIVERS = [
    { n: 'محمد العتيبي', car: 'تويوتا كامري 2023', plate: 'س ط ك 4821', rating: 4.9, trips: '3,420 رحلة', from: '#0ea5e9', to: '#1e3a8a' },
    { n: 'أحمد الشهري', car: 'هيونداي سوناتا 2022', plate: 'ر ص م 7193', rating: 4.8, trips: '2,180 رحلة', from: '#f97316', to: '#7c2d12' },
    { n: 'سلطان القحطاني', car: 'لكزس ES 2024', plate: 'ب و ن 2047', rating: 5.0, trips: '1,950 رحلة', from: '#22c55e', to: '#14532d' },
    { n: 'خالد الحربي', car: 'نيسان التيما 2023', plate: 'ع د ل 8836', rating: 4.7, trips: '4,010 رحلات', from: '#a855f7', to: '#3b0764' },
];

type Brand = {
    id: 'careem' | 'uber'; name: string; ar: string; tagline: string; accent: string; accentText: string;
    chip: string; mapBg: string; cardBg: string; topMode: 'dark' | 'brand';
};
const BRANDS: Record<string, Brand> = {
    careem: { id: 'careem', name: 'Careem', ar: 'كريم', tagline: 'رحلتك بأمان… بأقل سعر', accent: '#00c48c', accentText: '#062b20', chip: 'ابدأ الرحلة', mapBg: '#e7eee9', cardBg: '#ffffff', topMode: 'brand' },
    uber: { id: 'uber', name: 'Uber', ar: 'أوبر', tagline: 'تحرّك بذكاء في المدينة', accent: '#111111', accentText: '#ffffff', chip: 'اطلب سيارة', mapBg: '#e6e6e6', cardBg: '#ffffff', topMode: 'dark' },
};

const money = (n: number) => (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rideCode = () => Math.floor(1000 + Math.random() * 8999);

type Order = { id: string; from: string; to: string; tier: Tier; price: number; driver: typeof DRIVERS[number]; payment: string; min: number; at: string };

const RideApp: React.FC<ScreenProps & { brand: Brand }> = ({ brand }) => {
    const toast = useToast();
    const [phase, setPhase] = useState<'plan' | 'search' | 'driver' | 'trip' | 'done'>('plan');
    const [from, setFrom] = useState<Place>({ id: 'me', n: 'موقعي الحالي', addr: 'حي الملقا · شارع أنس بن مالك', dist: '0 كم', icon: 'pin' });
    const [to, setTo] = useState<Place | null>(null);
    const [pickSheet, setPickSheet] = useState<'to' | 'from' | null>(null);
    const [search, setSearch] = useState('');
    const [tierId, setTierId] = useState('eco');
    const [paySheet, setPaySheet] = useState(false);
    const [pay, setPay] = useState(brand.id === 'careem' ? 'نقداً' : 'Apple Pay');
    const [promo, setPromo] = useState(false);
    const [promoIn, setPromoIn] = useState('');
    const [driver, setDriver] = useState(DRIVERS[0]);
    const [order, setOrder] = useState<Order | null>(null);
    const [history, setHistory] = useState<Order[]>([]);
    const [tripPct, setTripPct] = useState(0);
    const [rating, setRating] = useState(0);
    const [pin, setPin] = useState('4821');
    const [rideNow, setRideNow] = useState(true);
    const [menu, setMenu] = useState(false);
    const [note, setNote] = useState('');
    const timers = useRef<number[]>([]);

    useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

    const tier = TIERS.find(t => t.id === tierId)!;
    const km = to ? parseFloat(to.dist) : 0;
    const base = 8 + km * 1.9;
    const price = base * tier.mult * (0.9 > 1.3 ? 1 : 1) * (promo ? 0.85 : 1);
    const surge = km > 8 ? 1 + Math.min(0.35, (km - 8) * 0.015) : 1;
    const total = Math.round(base * tier.mult * surge * (promo ? 0.85 : 1) * 100) / 100;

    const placesFiltered = useMemo(() => PLACES.filter(p => !search.trim() || `${p.n} ${p.addr}`.includes(search.trim())), [search]);

    const pickPlace = (p: Place) => {
        if (pickSheet === 'to') setTo(p);
        else setFrom(p);
        setPickSheet(null); setSearch('');
    };

    const requestRide = () => {
        if (!to) { setPickSheet('to'); toast.show('اختر وجهتك أولاً'); return; }
        setPhase('search');
        const d = DRIVERS[Math.floor(Math.random() * DRIVERS.length)];
        const p = String(Math.floor(1000 + Math.random() * 8999));
        setDriver(d); setPin(p); setRating(0); setTripPct(0);
        const o: Order = { id: String(rideCode()), from: from.n, to: to.n, tier, price: total, driver: d, payment: pay, min: Math.max(8, Math.round(km * 2.3 + 5)), at: new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date()) };
        setOrder(o);
        timers.current.forEach(t => window.clearTimeout(t));
        timers.current = [
            window.setTimeout(() => setPhase('driver'), 2400),
        ];
    };

    const startTrip = () => {
        setPhase('trip'); setTripPct(4);
        timers.current.forEach(t => window.clearTimeout(t));
        timers.current = [18, 38, 58, 78, 100].map((p, i) => window.setTimeout(() => {
            setTripPct(p);
            if (p === 100) { timers.current.push(window.setTimeout(() => setPhase('done'), 650)); }
        }, (i + 1) * 1100));
    };

    const finish = () => {
        if (order) setHistory(h => [{ ...order, driver }, ...h]);
        toast.show(rating >= 4 ? 'شكراً لتقييمك ⭐' : 'تم حفظ الرحلة');
        setPhase('plan'); setTo(null); setOrder(null); setPromo(false); setPromoIn('');
    };

    const cancel = () => {
        timers.current.forEach(t => window.clearTimeout(t));
        setPhase('plan');
        toast.show('تم إلغاء الطلب');
    };

    const mapEl = (progress: number, showRoute: boolean) => (
        <svg className="p4r-map" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="360" height="640" fill={brand.mapBg} />
            <g fill="#d5e2d8">
                <rect x="14" y="60" width="86" height="70" rx="8" /><rect x="122" y="44" width="104" height="58" rx="8" /><rect x="248" y="72" width="98" height="76" rx="8" />
                <rect x="24" y="176" width="70" height="98" rx="8" /><rect x="118" y="150" width="92" height="86" rx="8" /><rect x="230" y="168" width="110" height="96" rx="8" />
                <rect x="16" y="318" width="84" height="80" rx="8" /><rect x="128" y="294" width="96" height="70" rx="8" /><rect x="250" y="300" width="90" height="112" rx="8" />
                <rect x="30" y="440" width="102" height="86" rx="8" /><rect x="160" y="424" width="118" height="66" rx="8" /><rect x="46" y="556" width="120" height="60" rx="8" /><rect x="210" y="532" width="130" height="84" rx="8" />
            </g>
            <g fill="#c3d9c5">
                <rect x="136" y="334" width="56" height="30" rx="6" /><circle cx="164" cy="349" r="12" fill="#9ecb9e" />
                <rect x="58" y="96" width="44" height="24" rx="5" /><rect x="176" y="568" width="30" height="34" rx="5" />
            </g>
            <g stroke="#ffffff" strokeWidth="18" strokeLinecap="round" fill="none">
                <path d="M-10 158 H370" /><path d="M-10 406 H370" /><path d="M-10 532 H370" /><path d="M108 -10 V650" /><path d="M228 -10 V650" />
            </g>
            <g stroke="#b9cfbd" strokeWidth="1.4" strokeDasharray="7 7" fill="none">
                <path d="M-10 158 H370" /><path d="M-10 406 H370" /><path d="M-10 532 H370" /><path d="M108 -10 V650" /><path d="M228 -10 V650" />
            </g>
            <g fill="#8aa88f" fontSize="10" fontWeight="700" fontFamily="-apple-system, Segoe UI, sans-serif">
                <text x="24" y="196" transform="rotate(-90 24 196)">طريق الملك فهد</text>
                <text x="140" y="172">شارع أنس بن مالك</text>
                <text x="250" y="344">بوليفارد</text>
            </g>
            {showRoute && (
                <>
                    <path d="M92 486 C 128 470, 150 440, 150 406 L 150 250 C 150 210, 190 190, 252 158" fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
                    <path d="M92 486 C 128 470, 150 440, 150 406 L 150 250 C 150 210, 190 190, 252 158" fill="none" stroke={brand.accent} strokeWidth="4.5" strokeLinecap="round" strokeDasharray="1 9" className="p4r-dash" />
                    <g transform="translate(92 486)">
                        <circle r="11" fill="#fff" stroke="#111" strokeWidth="3" />
                        <circle r="4" fill="#111" />
                    </g>
                    <g transform="translate(252 158)">
                        <path d="M0 -20 C 10 -20 16 -12 16 -4 C 16 6 0 20 0 20 C 0 20 -16 6 -16 -4 C -16 -12 -10 -20 0 -20 Z" fill="#111" />
                        <circle cy="-4" r="5" fill="#fff" />
                    </g>
                    {(() => {
                        const t = Math.max(0, Math.min(1, progress / 100));
                        const x = 92 + (252 - 92) * t;
                        const y = 486 + (158 - 486) * (t * t * 0.6 + t * 0.4);
                        return (
                            <g transform={`translate(${x} ${y}) ${progress >= 100 ? '' : 'rotate(-18)'}`} className="p4r-carmark">
                                <ellipse cy="7" rx="12" ry="4" fill="rgba(0,0,0,.2)" />
                                <rect x="-11" y="-7" width="22" height="14" rx="5" fill={brand.accent === '#111111' ? '#111' : '#111'} />
                                <rect x="-6" y="-5" width="7" height="6" rx="1.5" fill="#9ad7ff" />
                                <circle cx="-6" cy="7" r="2.6" fill="#222" /><circle cx="6" cy="7" r="2.6" fill="#222" />
                            </g>
                        );
                    })()}
                </>
            )}
        </svg>
    );

    /* ------------------------------------------------ done / receipt */
    if (phase === 'done' && order) {
        return (
            <div className={`aspv-page ap1 light p4r p4r--${brand.id}`}>
                <div className="p4r-receipt">
                    <div className="p4r-donehero">
                        <span><Ico n="check" s={34} sw={2.8} /></span>
                        <h1>وصلت بسلامة!</h1>
                        <p>شكراً لاختيارك {brand.ar}</p>
                    </div>
                    <div className="p4r-rcard">
                        <div className="p4r-rtop"><span className="p4r-rav"><P1Avatar name={driver.n[0]} from={driver.from} to={driver.to} size={46} /></span><div><b>{driver.n}</b><small>{driver.car} · <i dir="ltr">{driver.plate}</i></small></div><em><Ico n="star" s={13} filled /> {driver.rating}</em></div>
                        <div className="p4r-rroute">
                            <div><i className="p4r-dot" /><span>{order.from}</span></div>
                            <div><i className="p4r-pin" /><span>{order.to}</span></div>
                        </div>
                        <div className="p4r-rrows">
                            <div><span>فئة الرحلة</span><b>{order.tier.n}</b></div>
                            <div><span>المسافة</span><b>{km} كم</b></div>
                            <div><span>المدة</span><b>{order.min} دقيقة</b></div>
                            <div><span>طريقة الدفع</span><b>{order.payment}</b></div>
                            <div><span>رقم الطلب</span><b dir="ltr">#{order.id}</b></div>
                            {promo && <div className="p4r-rdisc"><span>خصم IABS15</span><b>−15%</b></div>}
                            <div className="p4r-rgrand"><span>الإجمالي</span><b>{money(order.price)} ر.س</b></div>
                        </div>
                    </div>
                    <div className="p4r-ratebox">
                        <b>كيف كانت رحلتك مع {driver.n.split(' ')[0]}؟</b>
                        <div>{[1, 2, 3, 4, 5].map(s => <button key={s} type="button" aria-label={`تقييم ${s}`} className={s <= rating ? 'on' : ''} onClick={() => { setRating(s); toast.show(s >= 4 ? 'شكراً لك! ⭐' : 'سنوصل ملاحظتك لفريقنا'); }}><Ico n="star" s={28} filled={s <= rating} /></button>)}</div>
                    </div>
                    <div className="p4r-rchips">
                        <button type="button" onClick={() => toast.show('تم إرسال الفاتورة إلى بريدك 📧')}><Ico n="mail" s={16} /> الفاتورة</button>
                        <button type="button" onClick={() => toast.show('تم حفظ السائق في المفضلة ♥')}><Ico n="heart" s={16} /> حفظ السائق</button>
                        <button type="button" onClick={() => toast.show('الدعم: 920000000')}><Ico n="shield" s={16} /> المساعدة</button>
                    </div>
                    <button className="p4r-cta" type="button" onClick={finish}>تم</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ------------------------------------------------ active flow (search/driver/trip) */
    if (phase !== 'plan' && order) {
        return (
            <div className={`aspv-page ap1 light p4r p4r--${brand.id}`}>
                <div className="p4r-fullmap">
                    <div className="p4r-mapwrap">{mapEl(phase === 'trip' ? tripPct : phase === 'driver' ? 2 : 0, true)}</div>
                    <button className="p4r-round p4r-backt" type="button" aria-label="رجوع" onClick={() => { if (phase === 'trip') toast.show('لا يمكن الرجوع أثناء الرحلة'); else cancel(); }}><Ico n="chev-r" s={20} /></button>
                    <div className="p4r-floatchip"><span className="p4r-live" /><b>{phase === 'search' ? 'جاري إيجاد سائق قريب…' : phase === 'driver' ? `السائق على بُعد ${order.tier.eta} دقائق` : `في الطريق إلى ${order.to}`}</b></div>
                </div>
                <div className="p4r-panel">
                    <span className="p4r-grab" />
                    {phase === 'search' && (
                        <div className="p4r-searching">
                            <div className="p4r-radar"><span /><span /><span /><i><Ico n="car" s={26} /></i></div>
                            <b>جاري البحث عن أقرب سائق…</b>
                            <small>{brand.ar} يبحث في محيط 3 كم · {tier.n}</small>
                            <div className="p4r-skel"><i /><i /><i /></div>
                            <button className="p4r-ghost" type="button" onClick={cancel}>إلغاء الطلب</button>
                        </div>
                    )}
                    {phase === 'driver' && (
                        <div className="p4r-driverbox">
                            <div className="p4r-arrive"><b>سيصل خلال {order.tier.eta} دقائق</b><small>{driver.car}</small></div>
                            <div className="p4r-drow">
                                <P1Avatar name={driver.n[0]} from={driver.from} to={driver.to} size={56} />
                                <div><b>{driver.n}</b><small><Ico n="star" s={12} filled /> {driver.rating} · {driver.trips}</small><em dir="ltr">{driver.plate}</em></div>
                                <span className="p4r-pinbox"><small>رمز الصعود</small><b dir="ltr">{pin}</b></span>
                            </div>
                            <div className="p4r-dacts">
                                <button type="button" onClick={() => toast.show(`جاري الاتصال بـ ${driver.n}… 📞`)}><span><Ico n="phone" s={19} /></span>اتصال</button>
                                <button type="button" onClick={() => toast.show('تم فتح المحادثة مع السائق 💬')}><span><Ico n="message" s={19} /></span>رسالة</button>
                                <button type="button" onClick={() => toast.show('تم إرسال موقعك للسائق 📍')}><span><Ico n="pin" s={19} /></span>الموقع</button>
                            </div>
                            <div className="p4r-note"><Ico n="edit" s={15} /><input value={note} onChange={e => setNote(e.target.value)} placeholder="أضف ملاحظة للسائق (مثلاً: عند البوابة الرئيسية)" aria-label="ملاحظة للسائق" /></div>
                            <div className="p4r-tripinfo"><span><i /><b>{order.from}</b></span><em /><span><Ico n="pin" s={14} /><b>{order.to}</b></span><strong>{money(order.price)} ر.س</strong></div>
                            <button className="p4r-cta" type="button" onClick={startTrip}>بدأت الرحلة</button>
                            <button className="p4r-ghost" type="button" onClick={cancel}>إلغاء</button>
                        </div>
                    )}
                    {phase === 'trip' && (
                        <div className="p4r-driverbox">
                            <div className="p4r-arrive"><b>{tripPct >= 100 ? 'وصلت إلى وجهتك 🎉' : `الوصول المتوقع خلال ${Math.max(1, Math.round(order.min * (1 - tripPct / 100)))} دقيقة`}</b><small>{order.from} ← {order.to}</small></div>
                            <div className="p4r-prog"><i style={{ width: `${tripPct}%` }} /></div>
                            <div className="p4r-progrow"><span>{tripPct}%</span><b>{money(order.price)} ر.س · {order.payment}</b></div>
                            <div className="p4r-dacts">
                                <button type="button" onClick={() => toast.show('تم مشاركة الرحلة مع جهة اتصال 📤')}><span><Ico n="share" s={19} /></span>شارك الرحلة</button>
                                <button type="button" onClick={() => toast.show('تم الاتصال بالطوارئ (تجريبي) 🛡️')}><span><Ico n="shield" s={19} /></span>الطوارئ</button>
                            </div>
                            {tripPct >= 100 && <button className="p4r-cta" type="button" onClick={() => setPhase('done')}>عرض الفاتورة</button>}
                        </div>
                    )}
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ------------------------------------------------ plan / home */
    return (
        <div className={`aspv-page ap1 light p4r p4r--${brand.id}`}>
            <div className="p4r-fullmap">
                <div className="p4r-mapwrap">{mapEl(0, !!to)}</div>
                <header className={`p4r-top p4r-top--${brand.topMode}`}>
                    <button className="p4r-round" type="button" aria-label="القائمة" onClick={() => setMenu(true)}><Ico n="menu" s={21} /></button>
                    <b className="p4r-logo" dir="ltr">{brand.name}</b>
                    <button className="p4r-round" type="button" aria-label="حسابي" onClick={() => toast.show('أبو سعد · حساب مميز ✨')}><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={32} /></button>
                </header>
            </div>

            <div className="p4r-sheetbody">
                <span className="p4r-grab" />
                {!to ? (
                    <>
                        <h2 className="p4r-hi">إلى أين تريد الذهاب؟</h2>
                        <button className="p4r-locrow" type="button" onClick={() => { setPickSheet('from'); setSearch(''); }}>
                            <span className="p4r-locdot"><Ico n="pin" s={17} /></span>
                            <div><small>نقطة الانطلاق</small><b>{from.n}</b></div>
                            <Ico n="chev-d" s={16} />
                        </button>
                        <button className="p4r-locrow halo" type="button" onClick={() => { setPickSheet('to'); setSearch(''); }}>
                            <span className="p4r-locdot dest"><Ico n="search" s={17} /></span>
                            <div><small>إلى</small><b>ابحث عن وجهة أو اختر من الأخيرة</b></div>
                            <Ico n="chev-l" s={16} />
                        </button>
                        <div className="p4r-quick">
                            {PLACES.slice(0, 4).map(p => (
                                <button key={p.id} type="button" onClick={() => setTo(p)}><span><Ico n={p.icon} s={18} /></span><div><b>{p.n}</b><small>{p.dist}</small></div></button>
                            ))}
                        </div>
                        <div className="p4r-schedrow">
                            <button type="button" className={rideNow ? 'on' : ''} onClick={() => setRideNow(true)}><span><Ico n="clock" s={18} /></span><div><b>الآن</b><small>أسرع وقت متاح</small></div>{rideNow && <Ico n="check" s={17} />}</button>
                            <button type="button" className={!rideNow ? 'on' : ''} onClick={() => { setRideNow(false); toast.show('تمت الجدولة بعد 30 دقيقة ⏰'); }}><span><Ico n="calendar" s={18} /></span><div><b>لاحقاً</b><small>احجز مسبقاً</small></div>{!rideNow && <Ico n="check" s={17} />}</button>
                        </div>
                        {history.length > 0 && (
                            <div className="p4r-hist">
                                <b>آخر الرحلات</b>
                                {history.slice(0, 3).map(h => (
                                    <button key={h.id} type="button" onClick={() => { const t = PLACES.find(p => p.n === h.to); if (t) setTo(t); }}>
                                        <span><Ico n="clock" s={16} /></span><div><b>{h.from} ← {h.to}</b><small>{h.at} · {money(h.price)} ر.س</small></div><em>{h.tier.n}</em>
                                    </button>
                                ))}
                            </div>
                        )}
                        <p className="p4r-hint">{brand.tagline} · رسوم ثابتة قبل الطلب بدون مفاجآت</p>
                    </>
                ) : (
                    <>
                        <div className="p4r-routecard">
                            <div className="p4r-routeline">
                                <span><i className="p4r-dot" /><b>{from.n}</b></span>
                                <em />
                                <span><i className="p4r-pin" /><b>{to.n}</b></span>
                            </div>
                            <button type="button" aria-label="تبديل" onClick={() => { const a = from; setFrom({ ...to, dist: '0 كم' }); setTo({ ...a }); toast.show('تم عكس الاتجاه'); }}><Ico n="refresh" s={17} /></button>
                            <div className="p4r-routemeta"><span>{to.addr}</span><b>{km} كم · ~{Math.max(8, Math.round(km * 2.3 + 5))} د</b></div>
                        </div>
                        <div className="p4r-tiers">
                            {TIERS.map(t => {
                                const tp = Math.round(base * t.mult * surge * (promo ? 0.85 : 1) * 100) / 100;
                                return (
                                    <button key={t.id} type="button" className={tierId === t.id ? 'on' : ''} onClick={() => setTierId(t.id)}>
                                        <span className="p4r-timg"><img src={px(t.img, t.i)} alt={t.n} /></span>
                                        <div><b>{t.n} <em>{t.seats} <Ico n="person" s={11} /></em></b><small>{t.sub}</small><i>{t.eta} د</i></div>
                                        <strong>{money(tp)} <small>ر.س</small></strong>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="p4r-promorow">
                            <Ico n="tag" s={17} />
                            <input value={promoIn} onChange={e => setPromoIn(e.target.value)} placeholder="كود خصم (جرّب IABS15)" aria-label="كود الخصم" />
                            <button type="button" onClick={() => { if (promoIn.trim().toUpperCase() === 'IABS15') { setPromo(true); toast.show('تم تطبيق خصم 15% ✓'); } else toast.show('كود غير صالح · جرّب IABS15'); }}>{promo ? 'مُفعّل ✓' : 'تطبيق'}</button>
                        </div>
                        <div className="p4r-payrow">
                            <button type="button" onClick={() => setPaySheet(true)}><span><Ico n={pay.includes('Apple') ? 'wallet' : pay === 'نقداً' ? 'bank' : 'card'} s={18} /></span><div><small>طريقة الدفع</small><b>{pay}</b></div><Ico n="chev-l" s={15} /></button>
                            <span className="p4r-est"><small>السعر المتوقع</small><b>{money(total)} ر.س</b></span>
                        </div>
                        <button className="p4r-cta" type="button" onClick={requestRide}>{brand.chip} · {money(total)} ر.س</button>
                    </>
                )}
            </div>

            {pickSheet && (
                <P1Sheet title={pickSheet === 'to' ? 'إلى أين؟' : 'من أين ننطلق؟'} onClose={() => { setPickSheet(null); setSearch(''); }} className="ap1 light p4r-sheet">
                    <div className="p4r-pickbody">
                        <div className="p4r-picksearch"><Ico n="search" s={18} /><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث عن مكان أو عنوان" aria-label="بحث عن مكان" />{search && <button type="button" onClick={() => setSearch('')} aria-label="مسح"><Ico n="x" s={15} /></button>}</div>
                        {pickSheet === 'to' && !search && (
                            <div className="p4r-pickset">
                                {PLACES.slice(0, 4).map(p => <button key={p.id} type="button" onClick={() => pickPlace(p)}><span><Ico n={p.icon} s={17} /></span><b>{p.n}</b><small>{p.dist}</small></button>)}
                            </div>
                        )}
                        <div className="p4r-picklist">
                            {placesFiltered.map(p => (
                                <button key={p.id} type="button" onClick={() => pickPlace(p)}>
                                    <span><Ico n={p.icon} s={18} /></span>
                                    <div><b>{p.n}</b><small>{p.addr}</small></div>
                                    <em>{p.dist}</em>
                                </button>
                            ))}
                            {!placesFiltered.length && <div className="p4r-empty"><Ico n="search" s={30} /><b>لا نتائج</b><small>جرّب اسماً آخر مثل: المطار أو الرياض بارك</small></div>}
                        </div>
                        <button className="p4r-ghost" type="button" onClick={() => { if (pickSheet === 'to') setTo({ id: 'map', n: 'موقع على الخريطة', addr: 'حدد الموقع بدبوس الخريطة', dist: '5.5 كم', icon: 'pin' }); setPickSheet(null); toast.show('تم تحديد الموقع على الخريطة 📍'); }}><Ico n="pin" s={17} /> حدّد الموقع على الخريطة</button>
                    </div>
                </P1Sheet>
            )}

            {paySheet && (
                <P1Sheet title="طريقة الدفع" onClose={() => setPaySheet(false)} className="ap1 light p4r-sheet">
                    <div className="p4r-pickbody">
                        {[['نقداً', 'bank', 'ادفع نقداً للسائق'], ['مدى •••• 4821', 'card', 'بطاقة مدى الافتراضية'], ['Apple Pay', 'wallet', 'دفع سريع وآمن'], ['محفظة ' + brand.ar, 'wallet', 'رصيد 120.50 ر.س']].map(([n, ic, s]) => (
                            <button key={n} type="button" className={`p4r-payopt${pay === n ? ' on' : ''}`} onClick={() => { setPay(n); setPaySheet(false); toast.show('تم اختيار: ' + n); }}>
                                <span><Ico n={ic} s={18} /></span><div><b>{n}</b><small>{s}</small></div>{pay === n && <Ico n="check" s={17} />}
                            </button>
                        ))}
                    </div>
                </P1Sheet>
            )}

            {menu && (
                <P1Sheet title={brand.ar} onClose={() => setMenu(false)} className="ap1 light p4r-sheet">
                    <div className="p4r-pickbody">
                        <div className="p4r-meprofile"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={54} /><div><b>أبو سعد</b><small>0555 123 456 · عضو مميز</small></div><em>4.95 ★</em></div>
                        {[['clock', 'رحلاتي', history.length + ' رحلة'], ['wallet', 'المحفظة', '120.50 ر.س'], ['tag', 'العروض والكوبونات', 'IABS15 · خصم 15%'], ['heart', 'الأماكن المفضلة', '4 أماكن'], ['shield', 'الأمان', 'مشاركة الرحلة والطوارئ'], ['info', 'المساعدة', 'دعم على مدار الساعة']].map(([ic, t, s]) => (
                            <button key={t} type="button" className="p4r-payopt" onClick={() => { setMenu(false); toast.show(t + ' · ' + s); }}>
                                <span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} />
                            </button>
                        ))}
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const CareemApp: React.FC<ScreenProps> = p => <RideApp {...p} brand={BRANDS.careem} />;
export const UberApp: React.FC<ScreenProps> = p => <RideApp {...p} brand={BRANDS.uber} />;
export const P4_RIDE_SCREENS: Record<string, React.FC<ScreenProps>> = { careem: CareemApp, uber: UberApp };
