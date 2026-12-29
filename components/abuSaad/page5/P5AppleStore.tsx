import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Apple Store (تصفح · تفاصيل · حقيبة · إتمام الطلب)
   ===================================================================== */
type Prod = { id: string; name: string; tag: string; cat: string; price: number; old?: number; img: string; colors: string[]; desc: string; rating: number; reviews: number; specs: [string, string][]; badge?: string; new?: boolean };
type BagItem = { id: string; pid: string; color: string; storage: string; qty: number };

const PRODUCTS: Prod[] = [
    { id: 'p1', name: 'iPhone 16 Pro Max', tag: 'iPhone 16 Pro', cat: 'iPhone', price: 4999, old: 5299, img: px('iphone', 0), colors: ['#c9a58b', '#3f3f3f', '#f5f5f0', '#8ea8c3'], desc: 'الجيل الأقوى على الإطلاق. شريحة A18 Pro، كاميرا احترافية بدقة 48 ميجابكسل، وإطار من التيتانيوم بتصميم أخف وأقوى.', rating: 4.9, reviews: 2840, specs: [['الشاشة', '6.9 بوصة Super Retina XDR'], ['المعالج', 'A18 Pro'], ['الكاميرا', '48MP Fusion + 48MP فائقة الاتساع'], ['البطارية', 'حتى 33 ساعة فيديو'], ['المخزون', '256GB · 512GB · 1TB']], badge: 'الأكثر مبيعاً' },
    { id: 'p2', name: 'iPhone 16', tag: 'جديد', cat: 'iPhone', price: 3499, img: px('iphone', 1), colors: ['#a7d8d4', '#f9d5d3', '#22262c', '#f4f4ef'], desc: 'بتصميم ملون وأنيق، زر التحكم بالكاميرا الجديد، وشريحة A18 سريعة مع عمر بطارية أطول.', rating: 4.8, reviews: 1620, specs: [['الشاشة', '6.1 بوصة Super Retina XDR'], ['المعالج', 'A18'], ['الكاميرا', '48MP + 12MP'], ['البطارية', 'حتى 27 ساعة فيديو']], new: true },
    { id: 'p3', name: 'MacBook Air M3', tag: 'خفيف وقوي', cat: 'Mac', price: 5299, img: px('laptop', 0), colors: ['#c7c9cc', '#f0e4d3', '#8b9bb4', '#2e3646'], desc: 'أداء أسرع مع شريحة M3، شاشة Liquid Retina مقاس 13.6 بوصة، وما يصل إلى 18 ساعة من عمر البطارية — بوزن 1.24 كجم.', rating: 4.9, reviews: 1140, specs: [['الشاشة', '13.6 بوصة Liquid Retina'], ['المعالج', 'Apple M3'], ['الذاكرة', '8GB / 16GB / 24GB'], ['التخزين', '256GB حتى 2TB'], ['البطارية', 'حتى 18 ساعة']], badge: 'اختيار المحرر' },
    { id: 'p4', name: 'iPad Pro', tag: 'شريحة M4', cat: 'iPad', price: 4799, img: px('laptop', 2), colors: ['#c7c9cc', '#2f3135'], desc: 'أنحف جهاز أبل على الإطلاق، شاشة Ultra Retina XDR بتقنية Tandem OLED، وشريحة M4 التي تسبق زمانها.', rating: 4.8, reviews: 860, specs: [['الشاشة', '13 بوصة Ultra Retina XDR'], ['المعالج', 'M4'], ['التخزين', '256GB · 512GB · 1TB'], ['القلم', 'يدعم Apple Pencil Pro']], new: true },
    { id: 'p5', name: 'Apple Watch Series 10', tag: 'أرق وأخف', cat: 'Watch', price: 1799, img: px('watch', 0), colors: ['#2b2b2e', '#e8e4dc', '#d6b79a'], desc: 'شاشة أكبر مع زجاج Ion-X، مستشعرات لقياس النوم وانقطاع النفس، وشحن سريع في 30 دقيقة.', rating: 4.7, reviews: 1320, specs: [['الهيكل', 'ألمنيوم 42مم / 46مم'], ['الشاشة', 'Retina دائمة التشغيل'], ['المقاومة', '50 متر IP6X'], ['البطارية', 'حتى 18 ساعة']], badge: 'جديد' },
    { id: 'p6', name: 'AirPods Pro 2', tag: 'عزل ضوضاء', cat: 'AirPods', price: 999, old: 1099, img: px('headphones', 0), colors: ['#ffffff'], desc: 'عزل ضوضاء نشط أقوى بمرتين، صوت مكاني متكيف، وحالة شحن MagSafe بمكبر صوت للعثور عليها.', rating: 4.8, reviews: 3410, specs: [['الشريحة', 'H2'], ['عزل الضوضاء', 'نشط + Adaptive Audio'], ['البطارية', '6 ساعات + 30 مع العلبة'], ['المقاومة', 'IP54']] },
    { id: 'p7', name: 'AirPods 4', tag: 'صوت مكاني', cat: 'AirPods', price: 699, img: px('headphones', 1), colors: ['#ffffff'], desc: 'تصميم مريح جديد بفتحة صوتية محسّنة، صوت مكاني شخصي، ومقاومة للعرق والماء.', rating: 4.6, reviews: 940, specs: [['الشريحة', 'H2'], ['البطارية', '5 ساعات + 30 مع العلبة'], ['المقاومة', 'IP54']] },
    { id: 'p8', name: 'Apple Pencil Pro', tag: 'للإبداع', cat: 'Accessories', price: 549, img: px('accessories', 0), colors: ['#ffffff'], desc: 'ضغطة للتبديل بين الأدوات، دوران الحبر، وحساسية للضغط والميل بدقة استثنائية.', rating: 4.7, reviews: 520, specs: [['التوافق', 'iPad Pro M4 · iPad Air M2'], ['الشحن', 'شحن مغناطيسي'], ['الميزات', 'Squeeze · Barrel Roll · Hover']] },
    { id: 'p9', name: 'Magic Keyboard', tag: 'لمسة احترافية', cat: 'Accessories', price: 499, img: px('accessories', 2), colors: ['#ffffff', '#2b2b2e'], desc: 'مفاتيح مريحة للكتابة، ولوحة تتبع مدمجة بإيماءات كاملة، وشحن من USB-C.', rating: 4.5, reviews: 410, specs: [['الاتصال', 'Bluetooth + Touch ID'], ['البطارية', 'حتى شهر واحد']] },
    { id: 'p10', name: 'iPhone 16 Plus', tag: 'بطارية ضخمة', cat: 'iPhone', price: 4199, img: px('iphone', 2), colors: ['#a7d8d4', '#f9d5d3', '#22262c', '#f4f4ef'], desc: 'شاشة 6.7 بوصة ممتدة للاستمتاع بالمحتوى، مع أداء A18 الطويل الأمد في البطارية.', rating: 4.7, reviews: 710, specs: [['الشاشة', '6.7 بوصة Super Retina XDR'], ['المعالج', 'A18'], ['البطارية', 'حتى 33 ساعة فيديو']] },
];

const CATS = ['الكل', 'iPhone', 'Mac', 'iPad', 'Watch', 'AirPods', 'Accessories'];
const STORAGES = ['256GB', '512GB', '1TB'];

export const AppleStoreApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [tab, setTab] = useState<'foryou' | 'products' | 'search' | 'bag'>('foryou');
    const [cat, setCat] = useState('الكل');
    const [q, setQ] = useState('');
    const [detailId, setDetailId] = useState<string | null>(null);
    const [color, setColor] = useState(0);
    const [storage, setStorage] = useState(0);
    const [bag, setBag] = useState<BagItem[]>([]);
    const [checkout, setCheckout] = useState(false);
    const [step, setStep] = useState<'delivery' | 'payment' | 'done'>('delivery');
    const [ship, setShip] = useState<'home' | 'pickup'>('home');
    const [pay, setPay] = useState<'apple' | 'tabby' | 'tamara'>('apple');
    const [bagOpen, setBagOpen] = useState(false);

    const detail = PRODUCTS.find(p => p.id === detailId) || null;
    const list = useMemo(() => {
        let l = PRODUCTS;
        if (cat !== 'الكل') l = l.filter(p => p.cat === cat);
        if (q.trim()) { const s = q.trim().toLowerCase(); l = l.filter(p => p.name.toLowerCase().includes(s) || p.cat.toLowerCase().includes(s) || p.tag.toLowerCase().includes(s)); }
        return l;
    }, [cat, q]);
    const count = bag.reduce((s, b) => s + b.qty, 0);
    const subtotal = bag.reduce((s, b) => s + (PRODUCTS.find(p => p.id === b.pid)?.price || 0) * b.qty, 0);
    const shipping = subtotal >= 200 ? 0 : 25;
    const total = subtotal + shipping;

    const openDetail = (p: Prod) => { setDetailId(p.id); setColor(0); setStorage(0); };
    const addToBag = (p: Prod) => {
        const key = `${p.id}|${p.colors[color]}|${p.cat === 'iPhone' || p.cat === 'iPad' || p.cat === 'Mac' ? STORAGES[storage] : 'قياسي'}`;
        setBag(bs => {
            const ex = bs.find(b => `${b.pid}|${b.color}|${b.storage}` === key);
            if (ex) return bs.map(b => b === ex ? { ...b, qty: b.qty + 1 } : b);
            return [...bs, { id: 'b' + Date.now() + Math.random(), pid: p.id, color: p.colors[color], storage: p.cat === 'iPhone' || p.cat === 'iPad' || p.cat === 'Mac' ? STORAGES[storage] : 'قياسي', qty: 1 }];
        });
        toast.show(`تمت إضافة ${p.name} إلى الحقيبة ✓`);
    };
    const qty = (id: string, d: number) => setBag(bs => bs.map(b => b.id === id ? { ...b, qty: b.qty + d } : b).filter(b => b.qty > 0));
    const startCheckout = () => { if (bag.length === 0) { toast.show('الحقيبة فارغة'); return; } setCheckout(true); setStep('delivery'); setBagOpen(false); };
    const placeOrder = () => { setStep('done'); setBag([]); toast.show('تم تأكيد طلبك ✓'); };
    const fmt = (n: number) => n.toLocaleString('en-US');

    /* ---------------- CHECKOUT ---------------- */
    if (checkout) {
        return (
            <div className="aspv-page ap1 p5as">
                <header className="p5as-top">
                    <button type="button" className="p5as-icbtn" onClick={() => { if (step === 'done') { setCheckout(false); setTab('foryou'); } else setCheckout(false); }} aria-label="إغلاق"><Ico n="x" s={19} /></button>
                    <b>{step === 'delivery' ? 'التوصيل' : step === 'payment' ? 'الدفع' : 'تم الطلب'}</b>
                    <span className="p5as-steps"><i className={step === 'delivery' ? 'on' : 'done'} /><i className={step === 'payment' ? 'on' : step === 'done' ? 'done' : ''} /><i className={step === 'done' ? 'on' : ''} /></span>
                </header>
                <div className="p5as-scroll">
                    {step === 'delivery' && (
                        <>
                            <div className="p5as-card">
                                <div className="p5as-sec2">طريقة الاستلام</div>
                                <button type="button" className={`p5as-opt${ship === 'home' ? ' on' : ''}`} onClick={() => setShip('home')}><span><Ico n="truck" s={20} /></span><div><b>توصيل إلى المنزل</b><small>مجاناً · خلال يوم إلى يومين عمل</small></div><i>{ship === 'home' && <Ico n="check" s={15} />}</i></button>
                                <button type="button" className={`p5as-opt${ship === 'pickup' ? ' on' : ''}`} onClick={() => setShip('pickup')}><span><Ico n="bag" s={20} /></span><div><b>استلام من المتجر</b><small>متاح اليوم · فرع الرياض جاليري</small></div><i>{ship === 'pickup' && <Ico n="check" s={15} />}</i></button>
                            </div>
                            {ship === 'home' ? (
                                <div className="p5as-card">
                                    <div className="p5as-sec2">عنوان التوصيل</div>
                                    <div className="p5as-addr"><b>المنزل</b><small>الرياض · حي النرجس · شارع أنس بن مالك · مبنى 12</small><em>أبو سعد · 055 123 4567</em></div>
                                    <button type="button" className="p5as-link" onClick={() => toast.show('يمكنك تعديل العنوان من الحساب')}>تعديل العنوان</button>
                                </div>
                            ) : (
                                <div className="p5as-card">
                                    <div className="p5as-sec2">موعد الاستلام</div>
                                    <div className="p5as-addr"><b>اليوم · 5:00 م — 6:00 م</b><small>Apple الرياض جاليري · الدور الأول</small><em>أظهر الرمز: IABS15</em></div>
                                </div>
                            )}
                            <div className="p5as-summary"><span>المجموع الفرعي</span><b>{fmt(subtotal)} ر.س</b><span>التوصيل</span><b>{shipping === 0 ? 'مجاناً' : `${shipping} ر.س`}</b></div>
                            <button type="button" className="p5as-primary" onClick={() => setStep('payment')}>متابعة إلى الدفع</button>
                        </>
                    )}
                    {step === 'payment' && (
                        <>
                            <div className="p5as-card">
                                <div className="p5as-sec2">طريقة الدفع</div>
                                {([['apple', 'Apple Pay', 'card', 'خصم فوري · دون رسوم'], ['tabby', 'تابي · 4 دفعات', 'bank', `4 دفعات × ${fmt(Math.round(total / 4))} ر.س`], ['tamara', 'تمارا · 4 دفعات', 'pay', `4 دفعات × ${fmt(Math.round(total / 4))} ر.س`]] as const).map(([k, l, ic, s]) => (
                                    <button type="button" key={k} className={`p5as-opt${pay === k ? ' on' : ''}`} onClick={() => setPay(k)}><span><Ico n={ic} s={20} /></span><div><b>{l}</b><small>{s}</small></div><i>{pay === k && <Ico n="check" s={15} />}</i></button>
                                ))}
                            </div>
                            <div className="p5as-card">
                                <div className="p5as-sec2">ملخص الطلب</div>
                                {bag.map(b => { const p = PRODUCTS.find(x => x.id === b.pid)!; return (
                                    <div key={b.id} className="p5as-mini"><img src={p.img} alt="" /><div><b>{p.name}</b><small>{b.storage} · الكمية {b.qty}</small></div><em>{fmt(p.price * b.qty)} ر.س</em></div>
                                ); })}
                                <div className="p5as-summary"><span>الإجمالي</span><b>{fmt(total)} ر.س</b></div>
                            </div>
                            <button type="button" className="p5as-primary" onClick={placeOrder}><Ico n="lock" s={16} /> تأكيد الطلب · {fmt(total)} ر.س</button>
                        </>
                    )}
                    {step === 'done' && (
                        <div className="p5as-done">
                            <span><Ico n="check" s={38} /></span>
                            <h2>شكراً لك! تم تأكيد طلبك</h2>
                            <p>رقم الطلب <b dir="ltr">W-{new Date().getFullYear()}-IABS15</b></p>
                            <div className="p5as-track">
                                <div className="done"><i /><span>تم التأكيد</span></div>
                                <div><i /><span>قيد التجهيز</span></div>
                                <div><i /><span>التوصيل</span></div>
                                <div><i /><span>تم التسليم</span></div>
                            </div>
                            <small>سيصلك بريد إلكتروني بتفاصيل الطلب، ويمكنك تتبعه من تبويب «لك».</small>
                            <button type="button" className="p5as-primary" onClick={() => { setCheckout(false); setTab('bag'); }}>متابعة التسوق</button>
                        </div>
                    )}
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------------- DETAIL ---------------- */
    if (detail) {
        const p = detail;
        const hasStorage = ['iPhone', 'iPad', 'Mac'].includes(p.cat);
        return (
            <div className="aspv-page ap1 p5as">
                <header className="p5as-top">
                    <button type="button" className="p5as-icbtn" onClick={() => setDetailId(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <b>{p.name}</b>
                    <button type="button" className="p5as-bagbtn" onClick={() => setBagOpen(true)} aria-label="الحقيبة"><Ico n="bag" s={19} />{count > 0 && <em>{count}</em>}</button>
                </header>
                <div className="p5as-scroll">
                    <div className="p5as-imgbox"><img src={p.img} alt={p.name} /><span className="p5as-badge">{p.tag}</span></div>
                    <div className="p5as-dhead">
                        <div><h2>{p.name}</h2><small>{p.cat}</small></div>
                        <div className="p5as-price"><b>{fmt(p.price)} ر.س</b>{p.old && <em>{fmt(p.old)} ر.س</em>}</div>
                    </div>
                    <div className="p5as-ratings"><span>{'★'.repeat(Math.round(p.rating))}</span><b>{p.rating}</b><small>({fmt(p.reviews)} تقييم)</small><i />{p.old && <em>وفّر {fmt(p.old - p.price)} ر.س</em>}</div>
                    <p className="p5as-desc">{p.desc}</p>
                    <div className="p5as-sec2">اللون</div>
                    <div className="p5as-colors">{p.colors.map((c, i) => <button type="button" key={i} style={{ background: c }} className={color === i ? 'on' : ''} onClick={() => setColor(i)} aria-label={`لون ${i + 1}`} />)}</div>
                    {hasStorage && (<><div className="p5as-sec2">السعة التخزينية</div><div className="p5as-stors">{STORAGES.map((s, i) => <button type="button" key={s} className={storage === i ? 'on' : ''} onClick={() => setStorage(i)} dir="ltr">{s}</button>)}</div></>)}
                    <div className="p5as-perks">
                        <span><Ico n="truck" s={16} /> توصيل مجاني</span>
                        <span><Ico n="refresh" s={16} /> استبدال سهل</span>
                        <span><Ico n="bank" s={16} /> 4 دفعات بلا فوائد</span>
                    </div>
                    <div className="p5as-sec2">المواصفات</div>
                    <div className="p5as-specs">{p.specs.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
                    <div className="p5as-sec2">قد يعجبك أيضاً</div>
                    <div className="p5as-hstrip">
                        {PRODUCTS.filter(x => x.id !== p.id && x.cat !== p.cat).slice(0, 5).map(x => (
                            <button type="button" key={x.id} className="p5as-hcard" onClick={() => openDetail(x)}><span><img src={x.img} alt="" loading="lazy" /></span><b>{x.name}</b><small>{fmt(x.price)} ر.س</small></button>
                        ))}
                    </div>
                </div>
                <div className="p5as-buybar">
                    <div><small>الإجمالي</small><b>{fmt(p.price)} ر.س</b></div>
                    <button type="button" onClick={() => addToBag(p)}><Ico n="bag" s={18} /> إضافة إلى الحقيبة</button>
                </div>
                {bagOpen && (
                    <P1Sheet title="الحقيبة" onClose={() => setBagOpen(false)} className="ap1 p5as-sheet">
                        <div className="p5as-sheetbody">
                            {bag.length === 0 ? <div className="p5as-empty"><Ico n="bag" s={30} /><b>الحقيبة فارغة</b><small>أضف منتجاً لتظهر هنا</small></div> : bag.map(b => { const bp = PRODUCTS.find(x => x.id === b.pid)!; return (
                                <div key={b.id} className="p5as-bagrow"><img src={bp.img} alt="" /><div><b>{bp.name}</b><small>{b.storage}</small><em>{fmt(bp.price)} ر.س</em></div><div className="p5as-qty"><button type="button" onClick={() => qty(b.id, -1)}><Ico n="minus" s={13} /></button><span>{b.qty}</span><button type="button" onClick={() => qty(b.id, 1)}><Ico n="plus" s={13} /></button></div></div>
                            ); })}
                            {bag.length > 0 && <><div className="p5as-summary"><span>الإجمالي</span><b>{fmt(total)} ر.س</b></div><button type="button" className="p5as-primary" onClick={startCheckout}>إتمام الشراء</button></>}
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------------- HOME TABS ---------------- */
    const Nav = (
        <nav className="p5as-nav">
            <button type="button" className={tab === 'foryou' ? 'on' : ''} onClick={() => setTab('foryou')}><Ico n="sparkle" s={21} filled={tab === 'foryou'} /><span>لك</span></button>
            <button type="button" className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}><Ico n="grid" s={21} filled={tab === 'products'} /><span>المنتجات</span></button>
            <button type="button" className={tab === 'search' ? 'on' : ''} onClick={() => setTab('search')}><Ico n="search" s={21} /><span>البحث</span></button>
            <button type="button" className={tab === 'bag' ? 'on' : ''} onClick={() => setTab('bag')}><span className="bagwrap"><Ico n="bag" s={21} filled={tab === 'bag'} />{count > 0 && <em>{count}</em>}</span><span>الحقيبة</span></button>
        </nav>
    );

    return (
        <div className="aspv-page ap1 p5as">
            <header className="p5as-head">
                {tab === 'foryou' ? <div className="p5as-brand"><b>Store</b><small>أهلاً بك، أبو سعد</small></div> : <h1>{tab === 'products' ? 'المنتجات' : tab === 'search' ? 'البحث' : 'الحقيبة'}</h1>}
                <button type="button" className="p5as-icbtn" onClick={() => toast.show('حسابك · طلباتك · بطاقاتك')} aria-label="الحساب"><Ico n="person" s={19} /></button>
            </header>
            <div className="p5as-scroll">
                {tab === 'foryou' && (
                    <>
                        <button type="button" className="p5as-hero" onClick={() => openDetail(PRODUCTS[0])}>
                            <img src={px('applestore', 0)} alt="" />
                            <div className="p5as-heroov">
                                <em>جديد</em>
                                <h2>iPhone 16 Pro</h2>
                                <p>تيتانيوم. شريحة A18 Pro. زر التحكم بالكاميرا.</p>
                                <span>ابتداءً من 4,999 ر.س</span>
                            </div>
                        </button>
                        <div className="p5as-quick">
                            {([['iphone', 'iPhone', 'phone'], ['laptop', 'Mac', 'laptop'], ['watch', 'Watch', 'clock'], ['headphones', 'AirPods', 'headphones']] as const).map(([k, l, ic]) => (
                                <button type="button" key={k} onClick={() => { setTab('products'); setCat(k === 'laptop' ? 'Mac' : k === 'iphone' ? 'iPhone' : k === 'watch' ? 'Watch' : 'AirPods'); }}><span><Ico n={ic} s={22} /></span>{l}</button>
                            ))}
                        </div>
                        <div className="p5as-sec2">الأحدث <button type="button" onClick={() => setTab('products')}>عرض الكل</button></div>
                        <div className="p5as-hstrip">
                            {PRODUCTS.filter(p => p.new || p.badge).map(p => (
                                <button type="button" key={p.id} className="p5as-hcard lg" onClick={() => openDetail(p)}><span><img src={p.img} alt="" loading="lazy" /></span><b>{p.name}</b><small>{p.tag}</small><em>{fmt(p.price)} ر.س</em></button>
                            ))}
                        </div>
                        <div className="p5as-services">
                            <button type="button" onClick={() => toast.show('تقسيط على 4 دفعات بدون فوائد مع تابي وتمارا')}><span><Ico n="bank" s={20} /></span><b>قسّطها</b><small>4 دفعات بلا فوائد</small></button>
                            <button type="button" onClick={() => toast.show('توصيل مجاني للطلبات فوق 200 ر.س')}><span><Ico n="truck" s={20} /></span><b>توصيل مجاني</b><small>خلال 24 ساعة</small></button>
                            <button type="button" onClick={() => toast.show('استبدل جهازك القديم واحصل على خصم فوري')}><span><Ico n="refresh" s={20} /></span><b>استبدال</b><small>خصم فوري</small></button>
                        </div>
                        <div className="p5as-sec2">مختارات لك</div>
                        <div className="p5as-recos">
                            {PRODUCTS.slice(2, 6).map(p => (
                                <button type="button" key={p.id} className="p5as-reco" onClick={() => openDetail(p)}>
                                    <span><img src={p.img} alt="" loading="lazy" /></span>
                                    <div><b>{p.name}</b><small>{p.tag}</small><em>★ {p.rating} · {fmt(p.price)} ر.س</em></div>
                                    <Ico n="chev-l" s={15} />
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {tab === 'products' && (
                    <>
                        <div className="p5as-cats">{CATS.map(c => <button type="button" key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}</div>
                        <div className="p5as-grid">
                            {list.map(p => (
                                <button type="button" key={p.id} className="p5as-pcard" onClick={() => openDetail(p)}>
                                    <span className="img"><img src={p.img} alt="" loading="lazy" />{p.badge && <em>{p.badge}</em>}</span>
                                    <b>{p.name}</b><small>{p.tag}</small>
                                    <span className="pr">{fmt(p.price)} <small>ر.س</small>{p.old && <em>{fmt(p.old)}</em>}</span>
                                </button>
                            ))}
                        </div>
                        {list.length === 0 && <div className="p5as-empty"><Ico n="bag" s={30} /><b>لا منتجات في هذا التصنيف</b><small>جرّب تصنيفاً آخر</small></div>}
                    </>
                )}

                {tab === 'search' && (
                    <>
                        <div className="p5as-search"><Ico n="search" s={17} /><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن منتج أو فئة" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>
                        {!q && <div className="p5as-chips">{['iPhone 16', 'MacBook', 'AirPods', 'Watch', 'iPad', 'Accessories'].map(c => <button type="button" key={c} onClick={() => setQ(c.split(' ')[0])}>{c}</button>)}</div>}
                        <div className="p5as-sec2">{q.trim() ? `نتائج «${q.trim()}»` : 'اقتراحات'}</div>
                        <div className="p5as-recos">
                            {(q.trim() ? list : PRODUCTS.slice(0, 6)).map(p => (
                                <button type="button" key={p.id} className="p5as-reco" onClick={() => openDetail(p)}>
                                    <span><img src={p.img} alt="" loading="lazy" /></span>
                                    <div><b>{p.name}</b><small>{p.cat} · {p.tag}</small><em>{fmt(p.price)} ر.س</em></div>
                                    <Ico n="chev-l" s={15} />
                                </button>
                            ))}
                        </div>
                        {q.trim() && list.length === 0 && <div className="p5as-empty"><Ico n="search" s={30} /><b>لا نتائج لـ «{q}»</b><small>جرّب كلمات مثل iPhone أو Mac</small></div>}
                    </>
                )}

                {tab === 'bag' && (
                    <>
                        {bag.length === 0 ? (
                            <div className="p5as-empty tall"><span><Ico n="bag" s={34} /></span><b>حقيبتك فارغة</b><small>اكتشف أحدث منتجات Apple وأضفها إلى الحقيبة</small><button type="button" onClick={() => setTab('products')}>تسوّق الآن</button></div>
                        ) : (
                            <>
                                <div className="p5as-baglist">
                                    {bag.map(b => { const bp = PRODUCTS.find(x => x.id === b.pid)!; return (
                                        <div key={b.id} className="p5as-bagrow"><img src={bp.img} alt="" /><div><b>{bp.name}</b><small>{b.storage}</small><em>{fmt(bp.price)} ر.س</em></div><div className="p5as-qty"><button type="button" onClick={() => qty(b.id, -1)} aria-label="تقليل"><Ico n="minus" s={13} /></button><span>{b.qty}</span><button type="button" onClick={() => qty(b.id, 1)} aria-label="زيادة"><Ico n="plus" s={13} /></button></div></div>
                                    ); })}
                                </div>
                                <div className="p5as-card">
                                    <div className="p5as-summary"><span>المجموع الفرعي</span><b>{fmt(subtotal)} ر.س</b><span>التوصيل</span><b>{shipping === 0 ? 'مجاناً' : `${shipping} ر.س`}</b><span className="tot">الإجمالي</span><b className="tot">{fmt(total)} ر.س</b></div>
                                </div>
                                <button type="button" className="p5as-primary" onClick={startCheckout}><Ico n="lock" s={16} /> إتمام الشراء · {fmt(total)} ر.س</button>
                                <button type="button" className="p5as-ghost" onClick={() => setBag([])}><Ico n="trash" s={15} /> إفراغ الحقيبة</button>
                            </>
                        )}
                    </>
                )}
            </div>
            {Nav}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
