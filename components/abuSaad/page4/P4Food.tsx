import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page4-food.css';

const Ico = P1Icon;

/* =====================================================================
   Page 4 — Food delivery & grocery apps (HungerStation, Jahez, Keeta,
   MRSOOL, Nana, talabat) — one engine, six distinct brand experiences
   ===================================================================== */
type MenuItem = { n: string; d: string; price: number; img: string; i: number; cal?: number; badge?: string };
type Rest = { id: string; n: string; cat: string; cuisines: string; img: string; i: number; r: number; rv: string; time: string; fee: number; badge?: string; promo?: string; items: MenuItem[]; closed?: boolean };
type GroItem = { n: string; unit: string; price: number; old?: number; img: string; i: number; cat: string };

const R: Rest[] = [
    { id: 'romansiah', n: 'مطعم الرومانسية', cat: 'مندي', cuisines: 'مندي · مشاوي · كبسة', img: 'rice', i: 0, r: 4.7, rv: '12.4K', time: '35–45', fee: 7, badge: 'الأكثر طلباً', promo: 'خصم 20% على أول طلب', items: [
        { n: 'مندي لحم ضاني', d: 'لحم طازج مطهو على الطريقة الحضرمية مع أرز بسمتي', price: 65, img: 'rice', i: 1, cal: 780, badge: 'الأكثر مبيعاً' },
        { n: 'كبسة دجاج', d: 'نصف دجاجة مع أرز الكبسة والبهارات السعودية', price: 45, img: 'rice', i: 2, cal: 650 },
        { n: 'مشاوي مشكلة', d: 'تشكيلة كباب وشيش طاووق مع الخبز والصلصة', price: 89, img: 'chicken', i: 1, cal: 820 },
        { n: 'شوربة عدس', d: 'شوربة دافئة مع الليمون', price: 12, img: 'breakfast', i: 1, cal: 180 },
        { n: 'عصير برتقال طازج', d: 'برتقال طبيعي 100%', price: 14, img: 'juice', i: 0, cal: 120 },
    ] },
    { id: 'bike', n: 'البيك', cat: 'دجاج', cuisines: 'دجاج مقلي · بروست', img: 'chicken', i: 0, r: 4.8, rv: '28.1K', time: '25–35', fee: 5, badge: 'مفضّل الجميع', items: [
        { n: 'دجاج كرسبي', d: 'قطع دجاج مقرمشة مع البطاطس والصلصة', price: 24, img: 'chicken', i: 2, cal: 620, badge: 'الأكثر مبيعاً' },
        { n: 'بروستد نصف', d: 'نصف دجاجة بروستد مع الثوم', price: 32, img: 'chicken', i: 1, cal: 720 },
        { n: 'ساندويتش زنجر', d: 'دجاج حار مقرمش مع الخس والمايونيز', price: 18, img: 'chicken', i: 0, cal: 480 },
        { n: 'بطاطس مقلية', d: 'بطاطس ذهبية مقرمشة', price: 9, img: 'burger', i: 2, cal: 260 },
    ] },
    { id: 'shawarma', n: 'شاورما هاوس', cat: 'شاورما', cuisines: 'شاورما · مقبلات', img: 'shawarma', i: 0, r: 4.6, rv: '8.9K', time: '20–30', fee: 5, promo: 'توصيل مجاني فوق 50 ر.س', items: [
        { n: 'شاورما دجاج', d: 'شاورما دجاج مشوية مع الثوم والمخلل', price: 18, img: 'shawarma', i: 1, cal: 420, badge: 'الأكثر مبيعاً' },
        { n: 'شاورما لحم', d: 'لحم مشوي على الفحم مع الطحينة والبصل', price: 24, img: 'shawarma', i: 2, cal: 520 },
        { n: 'صاروخ شاورما', d: 'شاورما جامبو 40 سم تكفي شخصين', price: 28, img: 'shawarma', i: 3, cal: 760, badge: 'جديد' },
        { n: 'بطاطس بالجبن', d: 'بطاطس مغطاة بصوص الجبن الشيدر', price: 14, img: 'burger', i: 1, cal: 380 },
    ] },
    { id: 'dominos', n: 'دومينوز بيتزا', cat: 'بيتزا', cuisines: 'بيتزا · خبز · صوصات', img: 'pizza', i: 0, r: 4.5, rv: '6.2K', time: '30–40', fee: 8, items: [
        { n: 'بيتزا بيبروني كبيرة', d: 'عجينة طازجة مع البيبروني والموزاريلا', price: 55, img: 'pizza', i: 1, cal: 860, badge: 'الأكثر مبيعاً' },
        { n: 'بيتزا خضار', d: 'فلفل رومي وزيتون وطماطم وفطر', price: 45, img: 'pizza', i: 2, cal: 720 },
        { n: 'بيتزا مارغريتا', d: 'كلاسيكية بالجبن والريحان', price: 39, img: 'pizza', i: 0, cal: 680 },
        { n: 'خبز بالثوم', d: 'خبز فرن مع زبدة الثوم', price: 15, img: 'pizza', i: 1, cal: 320 },
    ] },
    { id: 'burger', n: 'برجر لاب', cat: 'برجر', cuisines: 'برجر · وجبات سريعة', img: 'burger', i: 0, r: 4.4, rv: '4.7K', time: '25–35', fee: 6, badge: 'عروض', items: [
        { n: 'وابر دبل لحم', d: 'قطعتا لحم مشوي مع خس وطماطم وصوص خاص', price: 32, img: 'burger', i: 1, cal: 690, badge: 'الأكثر مبيعاً' },
        { n: 'تشيز برجر', d: 'لحم بقري مع جبن شيدر ذائب', price: 24, img: 'burger', i: 2, cal: 560 },
        { n: 'دجاج مقرمش برجر', d: 'دجاج مقلي مقرمش مع مايونيز حار', price: 26, img: 'burger', i: 3, cal: 610 },
        { n: 'وجبة عائلية', d: '4 برجر + بطاطس كبير + 4 مشروبات', price: 89, img: 'burger', i: 0, cal: 1900, badge: 'وفّر 15 ر.س' },
    ] },
    { id: 'sushi', n: 'سوشي تايم', cat: 'سوشي', cuisines: 'ياباني · رامن · سوشي', img: 'sushi', i: 0, r: 4.7, rv: '2.8K', time: '40–50', fee: 10, items: [
        { n: 'طبق سوشي مشكل 24 قطعة', d: 'تشكيلة سالمون وتونة وأفوكادو', price: 79, img: 'sushi', i: 1, cal: 700, badge: 'الأكثر مبيعاً' },
        { n: 'رول سالمون', d: '8 قطع سالمون طازج مع أفوكادو', price: 42, img: 'sushi', i: 2, cal: 420 },
        { n: 'رامن دجاج', d: 'نودلز مع مرق دجاج وبيضة مسلوقة', price: 38, img: 'pasta', i: 0, cal: 560 },
        { n: 'شوربة ميسو', d: 'شوربة يابانية دافئة', price: 15, img: 'pasta', i: 1, cal: 120 },
    ] },
    { id: 'cafe', n: 'كافيه دروب', cat: 'كافيه', cuisines: 'قهوة · حلويات · فطور', img: 'coffee2', i: 0, r: 4.8, rv: '9.3K', time: '20–30', fee: 5, badge: 'مميز', promo: 'قهوة مجانية مع أول طلب', items: [
        { n: 'لاتيه مثلج', d: 'إسبريسو مزدوج مع حليب مثلج', price: 18, img: 'coffee2', i: 1, cal: 160, badge: 'الأكثر مبيعاً' },
        { n: 'كابتشينو', d: 'قهوة غنية برغوة حليب ناعمة', price: 16, img: 'coffee2', i: 2, cal: 140 },
        { n: 'كيكة شوكولاتة', d: 'قطعة دسمة بصوص الشوكولاتة', price: 26, img: 'dessert', i: 0, cal: 420 },
        { n: 'تشيز كيك', d: 'تشيز كيك كريمي مع صوص التوت', price: 24, img: 'dessert', i: 1, cal: 390 },
        { n: 'كروسان بالزبدة', d: 'طازج من الفرن', price: 12, img: 'breakfast', i: 0, cal: 280 },
    ] },
    { id: 'breakfast', n: 'بيت الفطور', cat: 'فطور', cuisines: 'فطور سعودي · فول · بيض', img: 'breakfast', i: 0, r: 4.6, rv: '3.4K', time: '20–30', fee: 5, items: [
        { n: 'فول مدمس', d: 'فول بالطريقة التقليدية مع الزيت والليمون', price: 14, img: 'breakfast', i: 1, cal: 320 },
        { n: 'بيض عيون', d: '3 بيضات مع الطماطم والفلفل', price: 16, img: 'breakfast', i: 0, cal: 280 },
        { n: 'شكشوكة', d: 'بيض مطبوخ بصلصة الطماطم والمتبل', price: 22, img: 'pasta', i: 1, cal: 360 },
        { n: 'شاي كرك', d: 'شاي بالحليب والهيل', price: 6, img: 'coffee2', i: 3, cal: 110 },
    ] },
    { id: 'briyani', n: 'برياني هاوس', cat: 'مندي', cuisines: 'هندي · برياني · تكا', img: 'rice', i: 2, r: 4.5, rv: '1.9K', time: '30–40', fee: 8, items: [
        { n: 'برياني دجاج', d: 'أرز بسمتي مع دجاج وبهارات هندية', price: 42, img: 'rice', i: 2, cal: 680 },
        { n: 'تكا مسالا', d: 'دجاج بصوص كريمي حار', price: 48, img: 'chicken', i: 0, cal: 640 },
        { n: 'نان بالثوم', d: 'خبز هندي طازج', price: 10, img: 'breakfast', i: 0, cal: 260 },
    ] },
    { id: 'pasta', n: 'لا ماما للباستا', cat: 'بيتزا', cuisines: 'إيطالي · باستا · بيتزا', img: 'pasta', i: 0, r: 4.6, rv: '2.2K', time: '30–40', fee: 7, promo: 'اشترِ 2 واحصل على 1', items: [
        { n: 'باستا ألفريدو', d: 'صوص كريمي بالدجاج والفطر', price: 44, img: 'pasta', i: 0, cal: 720, badge: 'الأكثر مبيعاً' },
        { n: 'باستا بومودورو', d: 'صوص طماطم إيطالي مع ريحان', price: 38, img: 'pasta', i: 1, cal: 560 },
        { n: 'بيتزا مارغريتا', d: 'كلاسيكية إيطالية', price: 42, img: 'pizza', i: 0, cal: 650 },
    ] },
];

const GROCERY: GroItem[] = [
    { n: 'طماطم طازجة', unit: '1 كجم', price: 5.5, old: 7, img: 'grocery', i: 0, cat: 'خضار وفواكه' },
    { n: 'خيار محلي', unit: '1 كجم', price: 4.5, img: 'grocery', i: 1, cat: 'خضار وفواكه' },
    { n: 'فراولة طازجة', unit: '500 جم', price: 12, old: 16, img: 'juice', i: 1, cat: 'خضار وفواكه' },
    { n: 'برتقال أبو صرة', unit: '2 كجم', price: 11, img: 'juice', i: 0, cat: 'خضار وفواكه' },
    { n: 'حليب طازج', unit: '1 لتر', price: 6, img: 'breakfast', i: 0, cat: 'ألبان وبيض' },
    { n: 'بيض بلدي', unit: '30 بيضة', price: 21, old: 24, img: 'breakfast', i: 1, cat: 'ألبان وبيض' },
    { n: 'خبز توست', unit: '600 جم', price: 5, img: 'breakfast', i: 0, cat: 'مخبوزات' },
    { n: 'كروسان', unit: '4 حبات', price: 9, img: 'breakfast', i: 0, cat: 'مخبوزات' },
    { n: 'تمر سكري فاخر', unit: '1 كجم', price: 39, old: 49, img: 'dates', i: 0, cat: 'تمور' },
    { n: 'تمر عجوة', unit: '1 كجم', price: 52, img: 'dates', i: 1, cat: 'تمور' },
    { n: 'قهوة عربية', unit: '250 جم', price: 24, img: 'coffee2', i: 3, cat: 'مشروبات' },
    { n: 'شاي أحمر', unit: '100 كيس', price: 18, img: 'coffee2', i: 0, cat: 'مشروبات' },
    { n: 'مياه معدنية', unit: '12 قارورة', price: 9, img: 'juice', i: 0, cat: 'مشروبات' },
    { n: 'عصير مانجو', unit: '1 لتر', price: 8.5, img: 'juice', i: 1, cat: 'مشروبات' },
    { n: 'فاكهة مشكلة', unit: 'صندوق', price: 45, img: 'grocery', i: 0, cat: 'خضار وفواكه' },
    { n: 'دجاج كامل', unit: '1.2 كجم', price: 26, img: 'chicken', i: 0, cat: 'لحوم ودواجن' },
    { n: 'لحم بقري', unit: '1 كجم', price: 64, img: 'chicken', i: 2, cat: 'لحوم ودواجن' },
    { n: 'حلويات شرقية', unit: '500 جم', price: 32, img: 'dessert', i: 2, cat: 'حلويات' },
    { n: 'كيك جاهز', unit: '1 قطعة', price: 19, img: 'dessert', i: 3, cat: 'حلويات' },
    { n: 'سكر أبيض', unit: '2 كجم', price: 11, img: 'grocery', i: 1, cat: 'مؤونة' },
    { n: 'أرز بسمتي', unit: '5 كجم', price: 44, old: 52, img: 'rice', i: 0, cat: 'مؤونة' },
];

type FoodCfg = {
    id: string; brand: string; ar: string; tagline: string; grocery?: boolean;
    bg: string; headerBg: string; headerText: string; card: string; text: string; sub: string; accent: string; accentText: string; accent2: string;
    headerTone: 'brand' | 'dark' | 'light'; radius: number; heroKey: string; heroIdx: number; heroTitle: string; heroSub: string;
    cats: { k: string; icon: string }[]; fee: number; minOrder: number; eta: string; badge?: string;
};

const CFG: Record<string, FoodCfg> = {
    hungerstation: {
        id: 'hungerstation', brand: 'hungerstation', ar: 'هنقرستيشن', tagline: 'طلباتك على الطريق', bg: '#fff', headerBg: '#ff6b00', headerText: '#fff', card: '#fff', text: '#1c1c1e', sub: 'rgba(0,0,0,.52)', accent: '#ff6b00', accentText: '#fff', accent2: '#ffb020', headerTone: 'brand', radius: 16,
        heroKey: 'burger', heroIdx: 0, heroTitle: 'عروض الغداء حتى 40% 🍔', heroSub: 'اطلب من أشهر المطاعم القريبة منك', cats: [{ k: 'الكل', icon: '✨' }, { k: 'برجر', icon: '🍔' }, { k: 'دجاج', icon: '🍗' }, { k: 'بيتزا', icon: '🍕' }, { k: 'شاورما', icon: '🌯' }, { k: 'مندي', icon: '🍛' }, { k: 'سوشي', icon: '🍣' }, { k: 'كافيه', icon: '☕' }], fee: 7, minOrder: 15, eta: '30–40 د',
    },
    jahez: {
        id: 'jahez', brand: 'jahez', ar: 'جاهز', tagline: 'مننا وإلينا جاهز', bg: '#fff', headerBg: '#ffd100', headerText: '#151515', card: '#fff', text: '#1c1c1e', sub: 'rgba(0,0,0,.52)', accent: '#ffd100', accentText: '#151515', accent2: '#151515', headerTone: 'brand', radius: 18,
        heroKey: 'shawarma', heroIdx: 1, heroTitle: 'جاهز للعزيمة؟', heroSub: 'مطاعم مختارة توصلك بأسرع وقت', cats: [{ k: 'الكل', icon: '✨' }, { k: 'شاورما', icon: '🌯' }, { k: 'دجاج', icon: '🍗' }, { k: 'برجر', icon: '🍔' }, { k: 'بيتزا', icon: '🍕' }, { k: 'فطور', icon: '🍳' }, { k: 'كافيه', icon: '☕' }, { k: 'مندي', icon: '🍛' }], fee: 6, minOrder: 20, eta: '25–35 د', badge: 'الأسرع',
    },
    keeta: {
        id: 'keeta', brand: 'keeta', ar: 'كيتا', tagline: 'أسرع توصيل بأقل سعر', bg: '#fff', headerBg: '#ffd600', headerText: '#111', card: '#fff', text: '#151515', sub: 'rgba(0,0,0,.52)', accent: '#ffd600', accentText: '#111', accent2: '#111', headerTone: 'brand', radius: 18,
        heroKey: 'pizza', heroIdx: 1, heroTitle: 'توصيل خلال 20 دقيقة ⚡', heroSub: 'أسعار منافسة وعروض يومية', cats: [{ k: 'الكل', icon: '✨' }, { k: 'دجاج', icon: '🍗' }, { k: 'برجر', icon: '🍔' }, { k: 'بيتزا', icon: '🍕' }, { k: 'شاورما', icon: '🌯' }, { k: 'كافيه', icon: '☕' }, { k: 'سوشي', icon: '🍣' }], fee: 4, minOrder: 10, eta: '20–30 د', badge: 'أقل رسوم',
    },
    marsool: {
        id: 'marsool', brand: 'MRSOOL', ar: 'مرسول', tagline: 'أي شيء… بأي وقت', bg: '#fff', headerBg: '#ffc229', headerText: '#111', card: '#fff', text: '#1c1c1e', sub: 'rgba(0,0,0,.52)', accent: '#ffc229', accentText: '#111', accent2: '#111', headerTone: 'brand', radius: 16,
        heroKey: 'delivery', heroIdx: 0, heroTitle: 'أرسل أو اطلب أي شيء 🛵', heroSub: 'مرسول يشتري لك من أي مكان في المدينة', cats: [{ k: 'الكل', icon: '✨' }, { k: 'برجر', icon: '🍔' }, { k: 'دجاج', icon: '🍗' }, { k: 'بيتزا', icon: '🍕' }, { k: 'كافيه', icon: '☕' }, { k: 'فطور', icon: '🍳' }, { k: 'حلويات', icon: '🍰' }], fee: 8, minOrder: 0, eta: '35–50 د', badge: 'اطلب أي شيء',
    },
    nana: {
        id: 'nana', brand: 'nana', ar: 'نعناع', tagline: 'بقالتك على بُعد نقرة', grocery: true, bg: '#f6faf4', headerBg: '#5cbf4a', headerText: '#fff', card: '#fff', text: '#1c281a', sub: 'rgba(16,40,10,.55)', accent: '#5cbf4a', accentText: '#fff', accent2: '#2f7d22', headerTone: 'brand', radius: 16,
        heroKey: 'grocery', heroIdx: 0, heroTitle: 'طازج كل صباح 🌿', heroSub: 'خضار وفواكه وكل احتياجات البيت خلال 30 دقيقة', cats: [{ k: 'الكل', icon: '✨' }, { k: 'خضار وفواكه', icon: '🥬' }, { k: 'ألبان وبيض', icon: '🥛' }, { k: 'لحوم ودواجن', icon: '🍗' }, { k: 'مخبوزات', icon: '🍞' }, { k: 'تمور', icon: '🌴' }, { k: 'مشروبات', icon: '🧃' }, { k: 'مؤونة', icon: '🥫' }, { k: 'حلويات', icon: '🍰' }], fee: 5, minOrder: 30, eta: '25–35 د', badge: 'مجاني فوق 99',
    },
    talabat: {
        id: 'talabat', brand: 'talabat', ar: 'طلبات', tagline: 'اطلب من قلب المدينة', bg: '#fff', headerBg: '#ff5a00', headerText: '#fff', card: '#fff', text: '#1c1c1e', sub: 'rgba(0,0,0,.52)', accent: '#ff5a00', accentText: '#fff', accent2: '#ffb020', headerTone: 'brand', radius: 16,
        heroKey: 'chicken', heroIdx: 1, heroTitle: 'كل اللي تشتهيه في مكان واحد', heroSub: 'آلاف المطاعم مع تتبع مباشر للطلب', cats: [{ k: 'الكل', icon: '✨' }, { k: 'مندي', icon: '🍛' }, { k: 'دجاج', icon: '🍗' }, { k: 'برجر', icon: '🍔' }, { k: 'بيتزا', icon: '🍕' }, { k: 'شاورما', icon: '🌯' }, { k: 'كافيه', icon: '☕' }, { k: 'سوشي', icon: '🍣' }], fee: 7, minOrder: 15, eta: '30–40 د',
    },
};

const money = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: n % 1 ? 1 : 0 });
const TRACK = ['تم تأكيد الطلب', 'المطعم يحضّر طلبك', 'المندوب في الطريق', 'تم التوصيل'];

type Order = { code: string; rest: string; img: string; i: number; items: { n: string; q: number; price: number; img: string; i: number }[]; total: number; time: string };

const FoodApp: React.FC<ScreenProps & { cfg: FoodCfg }> = ({ cfg }) => {
    const toast = useToast();
    const theme = {
        background: cfg.bg, color: cfg.text,
        '--fa': cfg.accent, '--fat': cfg.accentText, '--fh': cfg.headerBg, '--fht': cfg.headerText,
        '--fc': cfg.card, '--fs': cfg.sub, '--fr': cfg.radius + 'px',
    } as React.CSSProperties;
    const [tab, setTab] = useState<'home' | 'search' | 'orders' | 'me'>('home');
    const [cat, setCat] = useState('الكل');
    const [q, setQ] = useState('');
    const [rest, setRest] = useState<Rest | null>(null);
    const [menuCat, setMenuCat] = useState('الكل');
    const [cart, setCart] = useState<Record<string, { n: string; price: number; q: number; img: string; i: number; restId: string }>>({});
    const [cartOpen, setCartOpen] = useState(false);
    const [promo, setPromo] = useState(''); const [promoOn, setPromoOn] = useState(false);
    const [orders, setOrders] = useState<Order[]>([]);
    const [track, setTrack] = useState<{ order: Order; step: number } | null>(null);
    const [rated, setRated] = useState(0);
    const [favs, setFavs] = useState<Record<string, boolean>>({});
    const [addrOpen, setAddrOpen] = useState(false);
    const [addr, setAddr] = useState('الرياض · حي الملقا · شارع أنس بن مالك');
    const [searchCat, setSearchCat] = useState('الكل');
    const trackTimer = useRef<number[]>([]);

    useEffect(() => () => trackTimer.current.forEach(t => window.clearTimeout(t)), []);

    const entries: { n: string; price: number; q: number; img: string; i: number; restId: string }[] = Object.values(cart);
    const count = entries.reduce((a, x) => a + x.q, 0);
    const subtotal = entries.reduce((a, x) => a + x.price * x.q, 0);
    const delivery = cfg.grocery ? (subtotal >= 99 ? 0 : cfg.fee) : (subtotal >= 120 ? 0 : cfg.fee);
    const discount = promoOn ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal + delivery - discount;

    const restList = useMemo(() => {
        const term = q.trim();
        return R.filter(r => (cat === 'الكل' || r.cat === cat) && (!term || `${r.n} ${r.cuisines}`.includes(term)));
    }, [cat, q]);

    const addItem = (item: { n: string; price: number; img: string; i: number }, restId: string, restName?: string) => {
        setCart(c => {
            const vals = Object.values(c) as { restId: string }[];
            const other = vals.find(x => x.restId !== restId);
            if (other && restName) {
                toast.show(`سلتك تحتوي طلباً من ${other.restId === restId ? '' : 'مطعم آخر'} — سنبدأ سلة جديدة`);
                return { [item.n]: { ...item, q: 1, restId } };
            }
            return { ...c, [item.n]: { ...item, q: (c[item.n]?.q || 0) + 1, restId } };
        });
    };
    const setQty = (n: string, d: number) => setCart(c => { const cur = c[n]; if (!cur) return c; const q2 = cur.q + d; if (q2 <= 0) { const { [n]: _, ...rest } = c; return rest; } return { ...c, [n]: { ...cur, q: q2 } }; });
    const priceOf = (item: { n: string; price: number }) => (cfg.grocery ? item.price : item.price);

    const placeOrder = () => {
        if (!entries.length) return;
        const code = cfg.id.slice(0, 2).toUpperCase() + '-' + Math.floor(100000 + Math.random() * 899999);
        const order: Order = {
            code, rest: cfg.grocery ? `${cfg.ar} · بقالة` : (rest?.n || 'طلب من ' + cfg.ar),
            img: cfg.grocery ? 'grocery' : (rest?.img || 'delivery'), i: cfg.grocery ? 0 : (rest?.i || 0),
            items: entries.map(x => ({ n: x.n, q: x.q, price: x.price, img: x.img, i: x.i })),
            total, time: new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date()),
        };
        setOrders(o => [order, ...o]);
        setCart({}); setCartOpen(false); setRest(null); setPromoOn(false); setRated(0);
        setTrack({ order, step: 0 });
        trackTimer.current.forEach(t => window.clearTimeout(t));
        trackTimer.current = [1, 2, 3].map(s => window.setTimeout(() => setTrack(t => t && t.order.code === order.code ? { ...t, step: s } : t), s * 2800));
    };

    const hero = (
        <button className="p4f-hero" onClick={() => { setCat('الكل'); toast.show('عروض ' + cfg.ar + ' محدّثة الآن ✨'); }}>
            <img src={px(cfg.heroKey, cfg.heroIdx)} alt="" />
            <span className="p4f-heroshade" />
            <span className="p4f-herotxt"><em>{cfg.badge || cfg.tagline}</em><b>{cfg.heroTitle}</b><small>{cfg.heroSub}</small><i>اطلب الآن ←</i></span>
        </button>
    );

    const header = (
        <header className="p4f-top">
            <div className="p4f-toprow">
                <button className="p4f-loc" onClick={() => setAddrOpen(true)}>
                    <span><Ico n="pin" s={17} /></span>
                    <div><small>التوصيل إلى</small><b>{addr.split('·').slice(0, 2).join('·').trim()}</b></div>
                    <Ico n="chev-d" s={15} />
                </button>
                <span className="p4f-brand" dir="ltr">{cfg.brand}</span>
                <button className="p4f-bell" aria-label="الإشعارات" onClick={() => toast.show(orders.length ? 'آخر طلب: ' + orders[0].code : 'لا توجد إشعارات جديدة')}><Ico n="bell" s={19} />{orders.length > 0 && <i />}</button>
            </div>
            <div className="p4f-search">
                <Ico n="search" s={17} />
                <input value={q} onChange={e => { setQ(e.target.value); if (tab !== 'home') setTab('home'); }} placeholder={cfg.grocery ? 'ابحث عن منتج أو قسم…' : `ابحث في ${cfg.ar}…`} aria-label="بحث" />
                {q && <button aria-label="مسح" onClick={() => setQ('')}><Ico n="x" s={15} /></button>}
                <Ico n="filter" s={17} />
            </div>
        </header>
    );

    /* ---------- tracking full-screen ---------- */
    if (track) {
        const step = track.step;
        return (
            <div className={`aspv-page ap1 light p4f p4f-${cfg.id}`} style={theme}>
                <div className="p4f-track">
                    <button className="p4f-trackback" aria-label="رجوع" onClick={() => { setTrack(null); setTab('orders'); }}><Ico n="chev-r" s={20} /></button>
                    <div className="p4f-trackmap">
                        <svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice">
                            <rect width="360" height="220" fill="#e8efe6" />
                            <path d="M0 70h360M0 150h360M90 0v220M240 0v220" stroke="#fff" strokeWidth="14" />
                            <path d="M0 70h360M0 150h360M90 0v220M240 0v220" stroke="#d6ded4" strokeWidth="1.5" strokeDasharray="6 6" />
                            <rect x="110" y="86" width="50" height="42" rx="6" fill="#d9e6d4" /><rect x="260" y="20" width="64" height="34" rx="6" fill="#d9e6d4" /><rect x="20" y="170" width="48" height="34" rx="6" fill="#d9e6d4" />
                            <path d="M240 150 C 200 150, 170 120, 100 70" fill="none" stroke={cfg.accent} strokeWidth="4" strokeLinecap="round" strokeDasharray="8 8" className="p4f-dash" />
                            <circle cx="100" cy="70" r="9" fill="#fff" stroke={cfg.accent} strokeWidth="4" />
                            <g className="p4f-rider" style={{ transform: `translate(${step === 0 ? 0 : step === 1 ? -50 : step === 2 ? -90 : -140}px, ${step === 0 ? 0 : step === 1 ? 26 : step === 2 ? 50 : 80}px)` }}>
                                <circle r="17" fill={cfg.accent} /><text y="5" textAnchor="middle" fontSize="16">🛵</text>
                            </g>
                        </svg>
                        <div className="p4f-eta"><Ico n="clock" s={16} /><b>{step >= 3 ? 'تم التوصيل' : `${[12, 9, 4, 0][step]} دقيقة`}</b><span>· {cfg.id === 'nana' ? 'مندوب نعناع' : 'مندوب ' + cfg.ar}</span></div>
                    </div>
                    <div className="p4f-tracksheet">
                        <span className="p4f-grab" />
                        <div className="p4f-trackhead"><div><small>رقم الطلب</small><b dir="ltr">#{track.order.code}</b></div><span className="p4f-trackpill" style={{ background: step >= 3 ? '#dcfce7' : 'color-mix(in srgb, ' + cfg.accent + ' 22%, #fff)', color: step >= 3 ? '#15803d' : '#111' }}>{TRACK[step]}</span></div>
                        <div className="p4f-steps">
                            {TRACK.map((t, i) => (
                                <div key={t} className={`p4f-step${i <= step ? ' on' : ''}${i === step ? ' cur' : ''}`}>
                                    <i>{i < step ? <Ico n="check" s={13} /> : i === step ? <Ico n="truck" s={14} /> : i + 1}</i>
                                    <span>{t}</span>
                                </div>
                            ))}
                        </div>
                        {step >= 3 && (
                            <div className="p4f-rate">
                                <b>كيف كانت تجربتك مع {track.order.rest}؟</b>
                                <div>{[1, 2, 3, 4, 5].map(s => <button key={s} aria-label={'تقييم ' + s} className={s <= rated ? 'on' : ''} onClick={() => { setRated(s); if (s >= 4) toast.show('شكراً لتقييمك ⭐'); }}><Ico n="star" s={26} filled={s <= rated} /></button>)}</div>
                                {rated > 0 && <small>{rated >= 4 ? 'يسعدنا أن الطلب أعجبك!' : 'سنعمل على تحسين تجربتك القادمة'}</small>}
                            </div>
                        )}
                        <div className="p4f-trackitems">
                            {track.order.items.map(it => (
                                <div key={it.n}><img src={px(it.img, it.i)} alt="" /><span><b>{it.n}</b><small>× {it.q}</small></span><em>{money(it.price * it.q)} ر.س</em></div>
                            ))}
                        </div>
                        <div className="p4f-tracktotal"><span>الإجمالي المدفوع</span><b>{money(track.order.total)} ر.س</b></div>
                        <div className="p4f-trackacts">
                            <button onClick={() => toast.show('تم الاتصال بالمندوب 📞')}><Ico n="phone" s={18} /> اتصل بالمندوب</button>
                            <button onClick={() => toast.show('تم فتح المحادثة مع المندوب')}><Ico n="message" s={18} /> راسل المندوب</button>
                        </div>
                        {step >= 3 && <button className="p4f-btn" onClick={() => { setTrack(null); setTab('home'); }}>تم، العودة للرئيسية</button>}
                    </div>
                </div>
            </div>
        );
    }

    /* ---------- restaurant detail ---------- */
    if (rest) {
        const cats = ['الكل', ...Array.from(new Set(rest.items.map(i => i.n.split(' ')[0])))];
        const items = rest.items.filter(it => menuCat === 'الكل' || it.n.startsWith(menuCat));
        return (
            <div className={`aspv-page ap1 light p4f p4f-${cfg.id}`} style={theme}>
                <div className="p4f-rdetail">
                    <div className="p4f-cover">
                        <img src={px(rest.img, rest.i)} alt={rest.n} />
                        <div className="p4f-cover-shade" />
                        <button className="p4f-rback" aria-label="رجوع" onClick={() => { setRest(null); setMenuCat('الكل'); }}><Ico n="chev-r" s={20} /></button>
                        <button className="p4f-rfav" aria-label="مفضلة" onClick={() => { setFavs(f => ({ ...f, [rest.id]: !f[rest.id] })); toast.show(favs[rest.id] ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة ♥'); }}><Ico n="heart" s={20} filled={!!favs[rest.id]} /></button>
                        {rest.promo && <span className="p4f-rpromo"><Ico n="tag" s={14} /> {rest.promo}</span>}
                    </div>
                    <div className="p4f-rinfo">
                        <h1>{rest.n}</h1>
                        <p>{rest.cuisines}</p>
                        <div className="p4f-rstats">
                            <span className="p4f-rating"><Ico n="star" s={14} filled /> {rest.r} <small>({rest.rv})</small></span>
                            <span><Ico n="clock" s={14} /> {rest.time} د</span>
                            <span><Ico n="truck" s={14} /> {rest.fee} ر.س</span>
                        </div>
                    </div>
                    <div className="p4f-menucats">
                        {cats.map(k => <button key={k} className={menuCat === k ? 'on' : ''} onClick={() => setMenuCat(k)}>{k}</button>)}
                    </div>
                    <div className="p4f-menu">
                        {items.map((it, i) => {
                            const qn = cart[it.n]?.q || 0;
                            return (
                                <div key={it.n} className="p4f-mitem" style={{ animationDelay: `${i * 40}ms` }}>
                                    <div className="p4f-mimg"><img src={px(it.img, it.i)} alt={it.n} loading="lazy" />{it.badge && <em>{it.badge}</em>}</div>
                                    <div className="p4f-mbody">
                                        <b>{it.n}</b>
                                        <p>{it.d}</p>
                                        {it.cal && <small><Ico n="fire" s={12} /> {it.cal} كالوري</small>}
                                        <span className="p4f-mprice">{money(it.price)} ر.س</span>
                                    </div>
                                    <div className="p4f-madd">
                                        {qn > 0 ? (
                                            <span className="p4f-qty"><button aria-label="أقل" onClick={() => setQty(it.n, -1)}><Ico n="minus" s={15} /></button><b>{qn}</b><button aria-label="أكثر" onClick={() => addItem(it, rest.id)}><Ico n="plus" s={15} /></button></span>
                                        ) : (
                                            <button className="p4f-addbtn" aria-label={'أضف ' + it.n} onClick={() => addItem(it, rest.id, rest.n)}><Ico n="plus" s={18} /></button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="p4f-rdetailfoot" />
                </div>
                {count > 0 && (
                    <div className="p4f-cartbar" onClick={() => setCartOpen(true)}>
                        <span><b>{count}</b> عناصر</span>
                        <em>عرض السلة</em>
                        <b>{money(subtotal)} ر.س</b>
                    </div>
                )}
                {cartOpen && (
                    <P1Sheet title={`سلة الطلب · ${rest.n}`} onClose={() => setCartOpen(false)} className="ap1 light p4f-sheet">
                        <div className="p4f-cartbody">
                            {entries.map(x => (
                                <div key={x.n} className="p4f-cartrow">
                                    <img src={px(x.img, x.i)} alt="" />
                                    <div><b>{x.n}</b><small>{money(x.price)} ر.س</small></div>
                                    <span className="p4f-qty"><button aria-label="أقل" onClick={() => setQty(x.n, -1)}><Ico n="minus" s={15} /></button><b>{x.q}</b><button aria-label="أكثر" onClick={() => setQty(x.n, 1)}><Ico n="plus" s={15} /></button></span>
                                </div>
                            ))}
                            <div className="p4f-promo"><Ico n="tag" s={17} /><input value={promo} onChange={e => setPromo(e.target.value)} placeholder="كود الخصم (جرّب IABS10)" aria-label="كود الخصم" /><button onClick={() => { if (promo.trim().toUpperCase() === 'IABS10') { setPromoOn(true); toast.show('تم تطبيق خصم 10% ✓'); } else toast.show('كود غير صالح · جرّب IABS10'); }}>{promoOn ? 'مُفعّل ✓' : 'تطبيق'}</button></div>
                            <div className="p4f-sum">
                                <div><span>المجموع الفرعي</span><b>{money(subtotal)} ر.س</b></div>
                                {promoOn && <div className="p4f-disc"><span>خصم IABS10</span><b>-{money(discount)} ر.س</b></div>}
                                <div><span>رسوم التوصيل</span><b>{delivery ? `${money(delivery)} ر.س` : 'مجاني'}</b></div>
                                <div className="p4f-grand"><span>الإجمالي</span><b>{money(total)} ر.س</b></div>
                            </div>
                            <button className="p4f-btn" onClick={placeOrder}><Ico n="check" s={18} /> تأكيد الطلب · {money(total)} ر.س</button>
                            <div className="p4f-pays">{['مدى', 'Visa', 'Apple Pay', 'الدفع عند الاستلام'].map(x => <span key={x}>{x}</span>)}</div>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------- home ---------- */
    const rests = restList;
    return (
        <div className={`aspv-page ap1 light p4f p4f-${cfg.id}`} style={theme}>
            {header}
            {tab === 'home' && (
                <div className="p4f-body">
                    {hero}
                    <div className="p4f-cats">
                        {cfg.cats.map(c => <button key={c.k} className={cat === c.k ? 'on' : ''} onClick={() => { setCat(cat === c.k && c.k !== 'الكل' ? 'الكل' : c.k); setQ(''); }}><span>{c.icon}</span>{c.k}</button>)}
                    </div>
                    {cfg.grocery ? (
                        <GroceryList cat={cat} q={q} cart={cart} onAdd={(g) => addItem({ n: g.n, price: g.price, img: g.img, i: g.i }, 'nana')} onQty={setQty} money={money} />
                    ) : (
                        <>
                            <div className="p4f-shead"><b>{q ? `نتائج البحث عن «${q}»` : cat === 'الكل' ? 'مطاعم مميزة قريبة منك' : cat}</b><small>{rests.length} مطعم</small></div>
                            {cat === 'الكل' && !q && (
                                <div className="p4f-featured">
                                    {R.slice(0, 5).map((r, i) => (
                                        <button key={r.id} className="p4f-fcard" style={{ animationDelay: `${i * 50}ms` }} onClick={() => { setRest(r); setMenuCat('الكل'); }}>
                                            <span><img src={px(r.img, r.i)} alt={r.n} />{r.badge && <em>{r.badge}</em>}</span>
                                            <b>{r.n}</b>
                                            <small><Ico n="star" s={11} filled /> {r.r} · {r.time} د</small>
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className="p4f-list">
                                {rests.map((r, i) => (
                                    <button key={r.id} className="p4f-rcard" style={{ animationDelay: `${i * 40}ms` }} onClick={() => { setRest(r); setMenuCat('الكل'); }}>
                                        <span className="p4f-rimg"><img src={px(r.img, r.i)} alt={r.n} loading="lazy" />{r.badge && <em>{r.badge}</em>}</span>
                                        <span className="p4f-rbody">
                                            <b>{r.n}</b>
                                            <small>{r.cuisines}</small>
                                            <span className="p4f-rmeta"><Ico n="star" s={12} filled /> {r.r} <i>({r.rv})</i> · {r.time} د · {r.fee} ر.س</span>
                                            {r.promo ? <span className="p4f-rtag"><Ico n="tag" s={12} /> {r.promo}</span> : <span className="p4f-rfree"><Ico n="truck" s={12} /> توصيل سريع</span>}
                                        </span>
                                    </button>
                                ))}
                                {!rests.length && (
                                    <div className="p4f-empty"><Ico n="search" s={36} /><b>لا توجد نتائج</b><p>جرّب البحث باسم مطعم أو نوع طعام آخر.</p><button onClick={() => { setQ(''); setCat('الكل'); }}>مسح البحث</button></div>
                                )}
                            </div>
                            <button className="p4f-anything" onClick={() => toast.show('طلب خاصة: اكتب ما تريد وسنوصّله إليك 🛵')}>
                                <span><Ico n="delivery" s={22} /></span><div><b>تبي شيء مو بالمطاعم؟</b><small>اطلب أي شيء من أي مكان في المدينة</small></div><Ico n="chev-l" s={16} />
                            </button>
                        </>
                    )}
                    <div className="p4f-safe" />
                </div>
            )}

            {tab === 'search' && (
                <div className="p4f-body">
                    <div className="p4f-shead" style={{ paddingTop: 10 }}><b>تصفّح الأقسام</b><small>اختر ما تشتهيه</small></div>
                    <div className="p4f-searchcats">
                        {cfg.cats.filter(c => c.k !== 'الكل').map((c, i) => (
                            <button key={c.k} style={{ animationDelay: `${i * 45}ms` }} onClick={() => { setCat(c.k); setTab('home'); }}>
                                <span style={{ backgroundImage: `url(${px(['burger', 'chicken', 'pizza', 'shawarma', 'rice', 'sushi', 'coffee2', 'dessert', 'breakfast', 'grocery'][i % 10], i)})` }} />
                                <b>{c.k}</b>
                            </button>
                        ))}
                    </div>
                    <div className="p4f-shead"><b>الأعلى تقييماً ⭐</b></div>
                    <div className="p4f-list">
                        {[...R].sort((a, b) => b.r - a.r).slice(0, 5).map(r => (
                            <button key={r.id} className="p4f-rcard" onClick={() => setRest(r)}>
                                <span className="p4f-rimg"><img src={px(r.img, r.i)} alt={r.n} /></span>
                                <span className="p4f-rbody"><b>{r.n}</b><small>{r.cuisines}</small><span className="p4f-rmeta"><Ico n="star" s={12} filled /> {r.r} ({r.rv}) · {r.time} د</span></span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'orders' && (
                <div className="p4f-body">
                    <div className="p4f-shead" style={{ paddingTop: 10 }}><b>طلباتي</b><small>{orders.length} طلب</small></div>
                    {orders.length ? orders.map(o => (
                        <div key={o.code} className="p4f-ordercard">
                            <img src={px(o.img, o.i)} alt="" />
                            <div><b>{o.rest}</b><small dir="ltr">#{o.code} · {o.time}</small><span>{o.items.map(x => `${x.n} ×${x.q}`).join('، ')}</span></div>
                            <em>{money(o.total)} ر.س</em>
                            <button onClick={() => { setRated(0); setTrack({ order: o, step: 3 }); }}>تتبع الطلب</button>
                        </div>
                    )) : (
                        <div className="p4f-empty"><Ico n="truck" s={36} /><b>لا توجد طلبات بعد</b><p>اطلب وجبتك المفضلة وستظهر هنا مع تتبع مباشر.</p><button onClick={() => setTab('home')}>ابدأ الطلب</button></div>
                    )}
                </div>
            )}

            {tab === 'me' && (
                <div className="p4f-body">
                    <div className="p4f-me"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={64} /><b>أبو سعد</b><small>0555 123 456 · iabs@gmail.com</small><span>{cfg.badge || cfg.tagline}</span></div>
                    <div className="p4f-mestats"><div><b>{orders.length}</b><small>طلبات</small></div><div><b>{money(orders.reduce((a, o) => a + o.total, 0))}</b><small>إجمالي الإنفاق</small></div><div><b>{Object.values(favs).filter(Boolean).length}</b><small>مفضلة</small></div></div>
                    <div className="p4f-rows">
                        {[['pin', 'العناوين', addr.split('·').slice(0, 2).join('·')], ['card', 'طرق الدفع', 'مدى •••• 4821'], ['tag', 'العروض والكوبونات', '3 عروض متاحة'], ['heart', 'المفضلة', Object.values(favs).filter(Boolean).length + ' مطعم'], ['gift', 'ادعُ صديقاً', 'اربح 20 ر.س'], ['info', 'المساعدة والدعم', '']].map(([i, t, v]) => (
                            <button key={t} onClick={() => { if (t === 'العناوين') setAddrOpen(true); else if (t === 'المفضلة') { setCat('الكل'); setQ(''); setTab('home'); toast.show('المفضلة: ' + (R.filter(r => favs[r.id]).map(r => r.n).join('، ') || 'فارغة')); } else toast.show(t + (v ? ' · ' + v : '')); }}><span><Ico n={i} s={18} /></span><b>{t}</b><em>{v}</em><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                </div>
            )}

            <nav className="p4f-nav">
                <button className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}><Ico n="home" s={22} filled={tab === 'home'} /><span>الرئيسية</span></button>
                <button className={tab === 'search' ? 'on' : ''} onClick={() => setTab('search')}><Ico n="search" s={22} /><span>استكشف</span></button>
                <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}><Ico n="truck" s={22} /><span>طلباتي</span></button>
                <button className={tab === 'me' ? 'on' : ''} onClick={() => setTab('me')}><Ico n="person" s={22} /><span>حسابي</span></button>
                <button className="p4f-navcart" onClick={() => { if (count) { if (cfg.grocery) { setCartOpen(true); } else { setCartOpen(true); } } else toast.show('السلة فارغة'); }}><span><Ico n="bag" s={22} />{count > 0 && <b>{count}</b>}</span></button>
            </nav>

            {cartOpen && (
                <P1Sheet title={cfg.grocery ? 'سلة البقالة' : 'سلة الطلب'} onClose={() => setCartOpen(false)} className="ap1 light p4f-sheet">
                    <div className="p4f-cartbody">
                        {entries.length ? (<>
                            {entries.map(x => (
                                <div key={x.n} className="p4f-cartrow">
                                    <img src={px(x.img, x.i)} alt="" />
                                    <div><b>{x.n}</b><small>{money(x.price)} ر.س</small></div>
                                    <span className="p4f-qty"><button aria-label="أقل" onClick={() => setQty(x.n, -1)}><Ico n="minus" s={15} /></button><b>{x.q}</b><button aria-label="أكثر" onClick={() => setQty(x.n, 1)}><Ico n="plus" s={15} /></button></span>
                                </div>
                            ))}
                            <div className="p4f-promo"><Ico n="tag" s={17} /><input value={promo} onChange={e => setPromo(e.target.value)} placeholder="كود الخصم (جرّب IABS10)" aria-label="كود الخصم" /><button onClick={() => { if (promo.trim().toUpperCase() === 'IABS10') { setPromoOn(true); toast.show('تم تطبيق خصم 10% ✓'); } else toast.show('كود غير صالح · جرّب IABS10'); }}>{promoOn ? 'مُفعّل ✓' : 'تطبيق'}</button></div>
                            <div className="p4f-sum">
                                <div><span>المجموع الفرعي</span><b>{money(subtotal)} ر.س</b></div>
                                {promoOn && <div className="p4f-disc"><span>خصم IABS10</span><b>-{money(discount)} ر.س</b></div>}
                                <div><span>رسوم التوصيل</span><b>{delivery ? `${money(delivery)} ر.س` : 'مجاني'}</b></div>
                                <div><span>الضريبة (مشمولة)</span><b>0 ر.س</b></div>
                                <div className="p4f-grand"><span>الإجمالي</span><b>{money(total)} ر.س</b></div>
                            </div>
                            {!cfg.grocery && subtotal < cfg.minOrder && <div className="p4f-minwarn">الحد الأدنى للطلب {cfg.minOrder} ر.س · أضف {money(cfg.minOrder - subtotal)} ر.س</div>}
                            <button className="p4f-btn" disabled={!cfg.grocery && subtotal < cfg.minOrder} onClick={placeOrder}><Ico n="check" s={18} /> تأكيد الطلب · {money(total)} ر.س</button>
                            <div className="p4f-pays">{['مدى', 'Visa', 'Apple Pay', 'الدفع عند الاستلام'].map(x => <span key={x}>{x}</span>)}</div>
                        </>) : (
                            <div className="p4f-empty"><span className="p4f-bigbag"><Ico n="bag" s={38} /></span><b>سلتك فارغة</b><p>أضف منتجاتك المفضلة وابدأ الطلب.</p><button onClick={() => { setCartOpen(false); setTab('home'); }}>ابدأ الطلب</button></div>
                        )}
                    </div>
                </P1Sheet>
            )}

            {addrOpen && (
                <P1Sheet title="عنوان التوصيل" onClose={() => setAddrOpen(false)} className="ap1 light p4f-sheet">
                    <div className="p4f-cartbody">
                        {['الرياض · حي الملقا · شارع أنس بن مالك', 'الرياض · حي حطين · طريق الملك فهد', 'الرياض · حي العليا · شارع التحلية', 'أبها · حي المنسك · طريق السودة'].map(a => (
                            <button key={a} className={`p4f-addrrow${addr === a ? ' on' : ''}`} onClick={() => { setAddr(a); setAddrOpen(false); toast.show('تم تحديث عنوان التوصيل ✓'); }}><span><Ico n="pin" s={18} /></span><b>{a}</b>{addr === a && <Ico n="check" s={17} />}</button>
                        ))}
                        <button className="p4f-btn ghost" onClick={() => { setAddrOpen(false); toast.show('حدد موقعك على الخريطة 📍'); }}><Ico n="plus" s={17} /> إضافة عنوان جديد</button>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

const GroceryList: React.FC<{ cat: string; q: string; cart: Record<string, { q: number }>; onAdd: (g: GroItem) => void; onQty: (n: string, d: number) => void; money: (n: number) => string }> = ({ cat, q, cart, onAdd, onQty, money }) => {
    const items = GROCERY.filter(g => (cat === 'الكل' || g.cat === cat) && (!q.trim() || g.n.includes(q.trim())));
    return (
        <>
            <div className="p4f-shead"><b>{q ? `نتائج «${q}»` : cat === 'الكل' ? 'منتجات طازجة يومياً' : cat}</b><small>{items.length} منتج</small></div>
            {cat === 'الكل' && !q && <div className="p4f-gpromos"><span><Ico n="truck" s={17} /> توصيل مجاني فوق 99 ر.س</span><span><Ico n="clock" s={17} /> خلال 30 دقيقة</span><span><Ico n="shield" s={17} /> طازج أو نرجّعها</span></div>}
            <div className="p4f-ggrid">
                {items.map((g, i) => {
                    const qn = cart[g.n]?.q || 0;
                    return (
                        <div key={g.n} className="p4f-gcard" style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}>
                            <div className="p4f-gimg"><img src={px(g.img, g.i)} alt={g.n} loading="lazy" />{g.old && <em>-{Math.round((1 - g.price / g.old) * 100)}%</em>}</div>
                            <b>{g.n}</b>
                            <small>{g.unit}</small>
                            <span className="p4f-gprice"><b>{money(g.price)} ر.س</b>{g.old && <em>{money(g.old)}</em>}</span>
                            {qn > 0 ? (
                                <span className="p4f-qty full"><button aria-label="أقل" onClick={() => onQty(g.n, -1)}><Ico n="minus" s={15} /></button><b>{qn}</b><button aria-label="أكثر" onClick={() => onAdd(g)}><Ico n="plus" s={15} /></button></span>
                            ) : (
                                <button className="p4f-gadd" aria-label={'أضف ' + g.n} onClick={() => onAdd(g)}><Ico n="plus" s={17} /> أضف</button>
                            )}
                        </div>
                    );
                })}
                {!items.length && <div className="p4f-empty" style={{ gridColumn: '1 / -1' }}><Ico n="search" s={34} /><b>لا توجد منتجات مطابقة</b></div>}
            </div>
        </>
    );
};

export const P4_FOOD_SCREENS: Record<string, React.FC<ScreenProps>> = Object.fromEntries(
    Object.keys(CFG).map(id => {
        const Comp: React.FC<ScreenProps> = props => <FoodApp {...props} cfg={CFG[id]} />;
        return [id, Comp];
    }),
);
