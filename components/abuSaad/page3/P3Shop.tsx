import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page3-shop.css';

type P = ScreenProps;
const Ico = P1Icon;

/* =====================================================================
   Config model — each store gets its own brand, theme, catalog & content
   (all photos are local Pexels assets fetched via the Pexels API)
   ===================================================================== */
type Prod = { n: string; price: number; old?: number; r: number; rv: string; img: string; i: number; cat: string; d: string; badge?: string; seller?: string };
const pr = (n: string, price: number, old: number | undefined, r: number, rv: string, img: string, i: number, cat: string, d: string, badge?: string, seller = 'متجر iABS المعتمد'): Prod => ({ n, price, old, r, rv, img, i, cat, d, badge, seller });
type Stay = { id: string; n: string; loc: string; img: string; i: number; price: number; r: number; rv: string; cat: string; beds: number; guests: number; am: string[]; badge?: string };
type ShopCfg = {
    id: string; brand: string; ar: string; tag: string; dark?: boolean; stay?: boolean;
    bg: string; card: string; text: string; sub: string; accent: string; accent2: string; header: 'light' | 'dark' | 'brand';
    radius: number; brandStyle?: React.CSSProperties; cats: string[]; hero: { t: string; s: string; img: string; i: number; cta: string };
    prods: Prod[]; stays?: Stay[]; delivery?: number; freeOver?: number; cur?: string;
};

const STAY_CATS = ['شاليهات', 'شقق', 'فلل', 'فنادق', 'بيوت ريفية'];
const stay = (id: string, n: string, loc: string, img: string, i: number, price: number, r: number, rv: string, cat: string, beds: number, guests: number, badge?: string): Stay => ({ id, n, loc, img, i, price, r, rv, cat, beds, guests, badge, am: ['واي فاي مجاني', 'مكيف', 'مطبخ مجهز', 'موقف خاص', 'تلفاز ذكي', 'إطلالة جميلة'] });

const AIRBNB_STAYS: Stay[] = [
    stay('a1', 'شاليه السودة بإطلالة جبلية', 'أبها · السودة', 'chalet', 0, 950, 4.92, '218', 'شاليهات', 3, 8, 'مضيف متميز'),
    stay('a2', 'فيلا خاصة مع مسبح', 'الرياض · حي الملقا', 'villa', 0, 1450, 4.88, '164', 'فلل', 4, 10, 'مضيف متميز'),
    stay('a3', 'شقة عصرية وسط البلد', 'الرياض · العليا', 'apartment', 1, 430, 4.81, '96', 'شقق', 2, 4),
    stay('a4', 'بيت ريفي بين الجبال', 'الباحة · المندق', 'chalet', 1, 620, 4.95, '73', 'بيوت ريفية', 2, 6, 'الأكثر طلباً'),
    stay('a5', 'منتجع على البحر', 'جدة · الكورنيش', 'resort', 2, 1180, 4.79, '305', 'فنادق', 3, 6),
    stay('a6', 'استوديو أنيق قرب بوليفارد', 'الرياض · حطين', 'apartment', 2, 390, 4.74, '58', 'شقق', 1, 2),
    stay('a7', 'شاليه بتصميم صحراوي', 'العلا · العلا القديمة', 'villa', 1, 1320, 4.97, '121', 'شاليهات', 3, 8, 'مضيف متميز'),
    stay('a8', 'غرفة فندقية بإطلالة على الكعبة', 'مكة · الحرم', 'hotel', 1, 890, 4.86, '412', 'فنادق', 1, 3),
];
const BOOKING_STAYS: Stay[] = [
    stay('b1', 'فندق الرياض رويال', 'الرياض · طريق الملك فهد', 'hotel', 0, 640, 4.6, '1,248', 'فنادق', 1, 3, 'خصم 25%'),
    stay('b2', 'أبها هايتس ريزورت', 'أبها · السودة', 'resort', 0, 520, 4.7, '842', 'فنادق', 1, 4, 'إفطار مجاني'),
    stay('b3', 'شقق العلا التراثية', 'العلا · البلدة القديمة', 'villa', 0, 780, 4.8, '510', 'شاليهات', 2, 5, 'الأكثر حجزاً'),
    stay('b4', 'جدة كورنيش سويتس', 'جدة · الكورنيش الشمالي', 'apartment', 0, 460, 4.5, '1,930', 'شقق', 1, 3),
    stay('b5', 'منتجع البحر الأحمر', 'جدة · أبحر', 'resort', 1, 990, 4.8, '612', 'فنادق', 2, 6, 'شاطئ خاص'),
    stay('b6', 'فيلا الملقا الفاخرة', 'الرياض · الملقا', 'villa', 2, 1250, 4.9, '208', 'فلل', 3, 8, 'مسبح خاص'),
    stay('b7', 'شاليهات السودة', 'أبها · السودة', 'chalet', 2, 590, 4.6, '373', 'شاليهات', 2, 6),
    stay('b8', 'فندق الحرم جراند', 'المدينة · المنطقة المركزية', 'hotel', 2, 720, 4.7, '2,105', 'فنادق', 1, 3, 'قريب من الحرم'),
];
const c = (k: string, ...items: [string, number, number | undefined, number, string, string, number, string, string?, string?][]) => items.map(t => pr(t[0], t[1], t[2], t[3], t[4], t[5], t[6], k, t[7], t[8], t[9]));

const SHOP: Record<string, ShopCfg> = {
    amazon: {
        id: 'amazon', brand: 'amazon', ar: 'أمازون', tag: 'توصيل سريع · أسعار لا تُقاوم', bg: '#0f1111', card: '#1b2024', text: '#fff', sub: 'rgba(255,255,255,.55)', accent: '#ff9900', accent2: '#febd69', header: 'dark', radius: 14,
        brandStyle: { fontWeight: 800, letterSpacing: '-1.4px', fontSize: 22, color: '#fff' },
        cats: ['إلكترونيات', 'سماعات', 'ساعات', 'أزياء', 'منزل', 'جمال'],
        hero: { t: 'عروض الشتاء حتى 50%', s: 'أفضل الأسعار على الإلكترونيات والأزياء مع توصيل غداً', img: 'laptop', i: 0, cta: 'تسوّق العروض' },
        prods: [
            ...c('إلكترونيات', ['لابتوب ألترا بوك 14 بوصة · 16GB', 3299, 3799, 4.7, '2,418', 'laptop', 0, 'أداء احترافي خفيف الوزن مع شاشة 2.8K وبطارية تدوم 18 ساعة.', 'الأكثر مبيعاً'], ['سماعة رأس لاسلكية بعزل ضوضاء', 349, 499, 4.6, '8,120', 'headphones', 0, 'عزل ضوضاء نشط ANC وبطارية 40 ساعة وميكروفون مزدوج.', 'خصم 30%'], ['كاميرا فورية ريترو', 499, 0, 4.5, '642', 'camera', 0, 'تصوير فوري بجودة عالية مع فلاش مدمج وتصميم كلاسيكي.'], ['طقم كيبورد مايكرو ميكانيكي', 289, 359, 4.8, '3,209', 'gaming', 0, 'إضاءة RGB قابلة للبرمجة ومفاتيح ميكانيكية سريعة.']),
            ...c('سماعات', ['سماعة أذن لاسلكية ANC', 199, 279, 4.4, '12,903', 'headphones', 1, 'اتصال بلوتوث 5.4 مع علبة شحن لاسلكية.', 'عرض اليوم'], ['سماعة رياضية مقاومة للماء', 149, 0, 4.3, '4,115', 'headphones', 2, 'تصميم خفيف مقاوم للعرق مع شحن سريع 10 دقائق.']),
            ...c('ساعات', ['ساعة ذكية ألترا · GPS + شاشة أموليد', 899, 1099, 4.7, '3,402', 'watch', 0, 'شاشة 1.9 بوصة، مراقبة نبض وأكسجين، مقاومة للماء 50م.', 'الأكثر مبيعاً'], ['ساعة كلاسيكية ذكية بحزام معدني', 649, 0, 4.5, '1,204', 'watch', 1, 'شاشة دائمة التشغيل مع 100 وضع رياضة وإشعارات ذكية.']),
            ...c('أزياء', ['حقيبة ظهر عملية لابتوب 16', 149, 189, 4.6, '2,814', 'accessories', 2, 'مقاومة للماء مع منفذ USB ومساحة مبطنة للابتوب.', 'خصم 21%'], ['نظارة شمسية بولارايزد', 129, 0, 4.4, '911', 'accessories', 0, 'عدسات UV400 وإطار خفيف مرن.'], ['عطر شرقي فاخر 100مل', 249, 329, 4.8, '5,530', 'perfume', 1, 'مزيج العود والعنبر والفانيليا بثبات يدوم 12 ساعة.']),
            ...c('منزل', ['آلة قهوة إسبريسو منزلية', 429, 549, 4.6, '2,101', 'coffee', 0, 'ضغط 15 بار مع مبخّر حليب احترافي.', 'خصم 22%'], ['طقم ديكور عصري للصالون', 189, 0, 4.5, '433', 'home', 0, 'قطع أنيقة تضيف لمسة دافئة لغرفتك.']),
            ...c('جمال', ['روتين العناية بالبشرة · 5 قطع', 179, 229, 4.7, '6,041', 'beauty', 0, 'غسول + تونر + سيروم فيتامين C + مرطب + واقي شمس.', 'عرض اليوم']),
        ], delivery: 12, freeOver: 200,
    },
    noon: {
        id: 'noon', brand: 'noon', ar: 'نون', tag: 'أسرع توصيل في السعودية', bg: '#f7f7f7', card: '#fff', text: '#1a1a1a', sub: 'rgba(0,0,0,.52)', accent: '#feee00', accent2: '#1a1a1a', header: 'brand', radius: 14,
        brandStyle: { fontWeight: 900, fontSize: 25, letterSpacing: '-1.5px', color: '#1a1a1a' },
        cats: ['جوالات', 'إلكترونيات', 'أزياء', 'منزل', 'جمال', 'رياضة'],
        hero: { t: 'نون سوبر ديلي 🚀', s: 'طلباتك تصلك خلال دقائق · خصومات تصل إلى 40%', img: 'phone', i: 0, cta: 'اكتشف العروض' },
        prods: [
            ...c('جوالات', ['آيفون 17 برو 256GB · تيتانيوم', 4899, 5299, 4.9, '1,302', 'iphone', 0, 'شاشة 6.3 بوصة ProMotion وكاميرا 48MP وتخزين 256GB.', 'جديد'], ['آيفون 16 · 128GB', 3299, 3699, 4.8, '3,911', 'iphone', 1, 'شريحة A18 مع بطارية تدوم اليوم كامل.', 'خصم 11%'], ['شاحن سريع 45 واط + كيبل', 89, 129, 4.6, '7,204', 'phone', 2, 'شحن آمن وسريع متوافق مع PD 3.0.'], ['سماعة بلوتوث لاسلكية', 159, 219, 4.5, '9,125', 'headphones', 3, 'صوت نقي وبطارية 30 ساعة.']),
            ...c('إلكترونيات', ['تلفاز سمارت 55 بوصة 4K', 1799, 2199, 4.7, '842', 'laptop', 1, 'دقة 4K UHD مع تطبيقات البث المدمجة.', 'خصم 18%'], ['لابتوب للألعاب RTX', 4599, 0, 4.8, '309', 'gaming', 2, 'معالج قوي وبطاقة رسوميات مخصصة وشاشة 165Hz.']),
            ...c('أزياء', ['حذاء رياضي خفيف', 249, 329, 4.6, '4,022', 'shoes', 0, 'نعل مريح للجري والاستخدام اليومي.'], ['فستان صيفي طويل أنيق', 189, 0, 4.4, '1,801', 'fashion', 1, 'قماش خفيف وقصة محتشمة مريحة.'], ['حذاء كاجوال أبيض', 219, 279, 4.7, '3,540', 'shoes', 1, 'تصميم كلاسيكي يناسب كل الإطلالات.']),
            ...c('منزل', ['كنبة زاوية حديثة', 1799, 2299, 4.5, '212', 'sofa', 0, 'قماش قابل للغسل وإسفنج عالي الكثافة.', 'توصيل وتركيب'], ['طقم أواني طهي 10 قطع', 299, 399, 4.6, '1,730', 'kitchen', 0, 'طلاء غير لاصق آمن للاستخدام اليومي.']),
            ...c('جمال', ['عطر نسائي زهري 75مل', 229, 0, 4.7, '2,195', 'perfume', 2, 'مقدمة حمضية مع قلب من الياسمين.'], ['مجفف شعر احترافي', 199, 259, 4.5, '1,113', 'beauty', 1, 'تقنية أيونية لتجفيف أسرع وشعر لامع.'], ['ساعة ذكية رياضية', 549, 699, 4.6, '2,838', 'watch', 2, 'قياس النبض والأكسجين مع 120 وضع رياضي.']),
            ...c('رياضة', ['حقيبة رياضية متعددة الاستخدام', 139, 0, 4.4, '640', 'bag', 0, 'مساحة واسعة وجيب للأحذية.']),
        ], delivery: 0, freeOver: 0,
    },
    aliexpress: {
        id: 'aliexpress', brand: 'AliExpress', ar: 'علي إكسبرس', tag: 'اختيار الملايين · أسعار الجملة', bg: '#fff', card: '#fff', text: '#191919', sub: 'rgba(0,0,0,.52)', accent: '#ff4747', accent2: '#ffb800', header: 'brand', radius: 12,
        brandStyle: { fontWeight: 800, fontSize: 19, color: '#e62e04', letterSpacing: '-.4px' },
        cats: ['إلكترونيات', 'أزياء', 'منزل', 'إكسسوارات', 'هوايات'],
        hero: { t: 'اختيارات الأسبوع ✨', s: 'منتجات مميزة بخصم يصل إلى 70% مع شحن مجاني', img: 'headphones', i: 1, cta: 'تسوّق الآن' },
        prods: [
            ...c('إلكترونيات', ['سماعات لاسلكية TWS برو', 79, 199, 4.5, '24,102', 'headphones', 0, 'عزل ضوضاء ENC مع علبة شحن 300mAh.', 'خصم 60%'], ['ساعة ذكية رياضية 2027', 129, 349, 4.4, '18,432', 'watch', 0, 'شاشة HD، مكالمات بلوتوث، 100 وضع رياضي.', 'الأكثر طلباً'], ['مصباح مكتب LED قابل للطي', 59, 99, 4.6, '9,214', 'lighting', 0, 'ثلاث درجات إضاءة مع منفذ USB.', 'شحن مجاني'], ['كاميرا أكشن 4K مقاومة للماء', 329, 549, 4.5, '5,301', 'camera', 1, 'شاشة مزدوجة مع ملحقات تركيب كاملة.']),
            ...c('أزياء', ['جاكيت شتوي مبطن', 129, 229, 4.3, '8,905', 'mensfashion', 0, 'خامة دافئة خفيفة مع غطاء قابل للفصل.'], ['حقيبة كتف عصرية', 89, 149, 4.5, '11,202', 'bag', 1, 'جلد صناعي ناعم مع حزام قابل للتعديل.'], ['نظارة شمسية ريترو', 45, 89, 4.2, '7,110', 'accessories', 0, 'عدسات UV400 خفيفة الوزن.'], ['فستان صيفي مزهر محتشم', 99, 179, 4.4, '6,032', 'fashion', 2, 'قماش ناعم وقصة محتشمة مريحة.']),
            ...c('منزل', ['مصباح طاولة عصري', 69, 0, 4.6, '4,201', 'lighting', 1, 'تصميم اسكندنافي بسيط مع ضوء دافئ.', 'جديد'], ['طقم ديكور خشبي', 119, 159, 4.5, '2,330', 'handmade', 0, 'قطع يدوية أنيقة لتزيين المنزل.'], ['آلة قهوة محمولة', 89, 129, 4.4, '3,122', 'coffee', 1, 'تحضير إسبريسو في أي مكان بضغط يدوي.']),
            ...c('إكسسوارات', ['ساعة كلاسيكية بحزام جلد', 79, 129, 4.5, '6,720', 'vintage', 0, 'حركة كوارتز دقيقة وتصميم ريترو أنيق.'], ['سلسال ذهبي مطلي', 39, 69, 4.3, '5,401', 'jewelry', 0, 'طلاء ذهبي 18 قيراط مقاوم للبهتان.']),
            ...c('هوايات', ['كاميرا فيلم ريترو', 199, 299, 4.6, '1,204', 'vintage', 1, 'تجربة تصوير كلاسيكية مع عدسة 35mm.'], ['طقم عملات قديمة للهواة', 149, 0, 4.7, '802', 'coins', 0, 'مجموعة مختارة بعناية لهواة الجمع.', 'مجموعة نادرة']),
        ], delivery: 8, freeOver: 150,
    },
    ebay: {
        id: 'ebay', brand: 'ebay', ar: 'إيباي', tag: 'مزادات وقطع نادرة', bg: '#fff', card: '#fff', text: '#191919', sub: 'rgba(0,0,0,.52)', accent: '#3665f3', accent2: '#e53238', header: 'light', radius: 16,
        brandStyle: { fontWeight: 800, fontSize: 24, letterSpacing: '-1px', color: '#e53238', fontSize_: 24 } as React.CSSProperties,
        cats: ['كولكترز', 'كاميرات', 'ساعات', 'ألعاب', 'أزياء'],
        hero: { t: 'مزادات تنتهي قريباً ⏰', s: 'قطع أصلية ونادرة بأسعار مغرية · شحن دولي', img: 'vintage', i: 0, cta: 'اكتشف المزادات' },
        prods: [
            ...c('كولكترز', ['كاميرا فيلم كلاسيكية 35mm', 620, 780, 4.8, '318', 'vintage', 0, 'كاميرا في حالة ممتازة مع حقيبة جلد أصلية.', 'مزاد نشط'], ['طقم عملات فضية نادرة', 890, 0, 4.9, '96', 'coins', 1, 'مجموعة موثقة من مزاد خاص.', 'قطعة نادرة'], ['ريفيوتر قديم بحالة ممتازة', 340, 0, 4.6, '204', 'vintage', 1, 'مورد أجنبي تاريخي.', 'مزاد'], ['كاميرا احترافية مع عدستين', 1450, 1799, 4.7, '142', 'camera', 2, 'عدسات 18-55 و50mm مع حقيبة وحامل.']),
            ...c('ساعات', ['ساعة فاخرة أوتوماتيك', 1290, 1600, 4.9, '88', 'watch', 1, 'حركة أوتوماتيكية وحزام جلد إيطالي.', 'أصلية'], ['ساعة سويسرية كلاسيكية', 890, 0, 4.7, '156', 'vintage', 0, 'تصميم أنيق مع علبة أصلية وشهادة.']),
            ...c('ألعاب', ['جويستيك احترافي للألعاب', 289, 349, 4.7, '1,422', 'console', 0, 'استجابة سريعة واهتزاز مزدوج.', 'الأكثر مشاهدة'], ['لعبة محدودة الإصدار', 199, 0, 4.8, '640', 'console', 1, 'إصدار خاص للجامعين.']),
            ...c('أزياء', ['جاكيت جلد أصلي', 450, 0, 4.6, '233', 'mensfashion', 1, 'جلد طبيعي بحالة ممتازة.', 'استعمال خفيف'], ['حقيبة فينتاج جلدية', 380, 0, 4.7, '118', 'bag', 2, 'تصميم كلاسيكي يدوم طويلاً.'], ['نظارة فينتاج أصلية', 220, 0, 4.5, '77', 'accessories', 1, 'إطار معدني نادر مع عدسات أصلية.']),
            ...c('كاميرات', ['عدسة 50mm f/1.8', 380, 450, 4.8, '211', 'camera', 0, 'عدسة بورتريه حادة وخفيفة.', 'شبه جديدة']),
        ], delivery: 25, freeOver: 500,
    },
    etsy: {
        id: 'etsy', brand: 'Etsy', ar: 'إتسي', tag: 'منتجات يدوية وفنية', bg: '#fdf6ee', card: '#fffdf9', text: '#2c1e14', sub: 'rgba(44,30,20,.55)', accent: '#f1641e', accent2: '#2c1e14', header: 'light', radius: 18,
        brandStyle: { fontWeight: 700, fontFamily: 'Georgia, serif', fontSize: 25, color: '#e85d1a' },
        cats: ['فخار', 'شموع', 'فن', 'مجوهرات', 'هدايا'],
        hero: { t: 'اصنعها بلمسة يدوية 🤎', s: 'قطع فنية فريدة من حرفيين مبدعين حول العالم', img: 'handmade', i: 0, cta: 'تسوّق اليدويات' },
        prods: [
            ...c('فخار', ['طقم فخار يدوي مزجج · 4 قطع', 219, 0, 4.9, '412', 'handmade', 0, 'مصنوع يدوياً بلمسة فنية فريدة.', 'صنع يدوي'], ['مزهرية فخار بألوان ترابية', 159, 199, 4.8, '233', 'handmade', 1, 'قطعة مميزة لغرفتك أو كهدية.', 'قطعة واحدة'], ['أكواب قهوة خزفية · طقم 2', 129, 0, 4.7, '689', 'handmade', 2, 'مرسومة يدوياً بحرارات آمنة.']),
            ...c('شموع', ['شمعة صويا معطرة · عود', 69, 0, 4.8, '1,230', 'handmade', 3, 'شمع صويا طبيعي برائحة دافئة تدوم 40 ساعة.', 'الأكثر مبيعاً'], ['طقم شموع هدايا · 3 قطع', 149, 189, 4.7, '502', 'home', 1, 'تغليف هدية أنيق مع بطاقة إهداء.']),
            ...c('فن', ['لوحة تجريدية حديثة', 320, 0, 4.9, '142', 'art', 0, 'طبعة فنية عالية الجودة على كانفس.', 'إصدار محدود'], ['لوحة مائية يدوية', 240, 0, 4.8, '98', 'art', 1, 'ألوان نابضة وتفاصيل دقيقة.', 'أصلية موقعة']),
            ...c('مجوهرات', ['قلادة يدوية بحجر طبيعي', 179, 220, 4.8, '356', 'jewelry', 1, 'حجر طبيعي مع سلسلة فضية.', 'صنع يدوي'], ['خاتم فضي بتصميم تراثي', 149, 0, 4.7, '201', 'jewelry', 2, 'نقوش سعودية أصيلة.']),
            ...c('هدايا', ['صندوق هدية فاخر', 260, 0, 4.8, '87', 'home', 2, 'يضم شمعة وكوباً وبطاقة يدوية.', 'هدية مثالية'], ['دفتر ملاحظات جلدي يدوي', 119, 0, 4.7, '310', 'writing', 0, 'ورق عالي الجودة وغلاف جلد طبيعي.']),
        ], delivery: 15, freeOver: 250,
    },
    shein: {
        id: 'shein', brand: 'SHEIN', ar: 'شي إن', tag: 'أزياء بأسعار الجملة', bg: '#fff', card: '#fff', text: '#111', sub: 'rgba(0,0,0,.5)', accent: '#111', accent2: '#e60023', header: 'light', radius: 4,
        brandStyle: { fontWeight: 900, fontSize: 23, letterSpacing: '2px', color: '#111' },
        cats: ['نسائي', 'رجالي', 'أطفال', 'حقائب', 'أحذية'],
        hero: { t: 'تشكيلة الشتاء الجديدة', s: 'أكثر من 2000 قطعة جديدة · خصم حتى 70%', img: 'fashion', i: 1, cta: 'تسوّقي الآن' },
        prods: [
            ...c('نسائي', ['جاكيت شتوي مبطن', 129, 179, 4.4, '1,630', 'mensfashion', 0, 'خفيف ودافئ مناسب للشتاء.']),
            ...c('رجالي', ['قميص كاجوال قطن', 79, 109, 4.4, '2,301', 'mensfashion', 1, 'قطن 100% بقصة مريحة.'], ['جاكيت جينز كلاسيكي', 149, 0, 4.5, '990', 'mensfashion', 2, 'تصميم كلاسيكي يدوم.'], ['حذاء رياضي أبيض', 119, 169, 4.6, '5,220', 'shoes', 2, 'نعل مريح لليوم الطويل.', 'خصم 30%']),
            ...c('نسائي', ['حذاء كعب أنيق', 109, 149, 4.4, '2,802', 'shoes', 3, 'كعب مريح بتصميم عصري.'], ['حقيبة كتف صغيرة', 89, 129, 4.5, '3,110', 'bag', 2, 'تنسيق أنيق لكل الإطلالات.']),
            ...c('أطفال', ['طقم ملابس أطفال شتوي', 79, 0, 4.6, '1,042', 'fashion', 7, 'قطعتان بخامة ناعمة دافئة.']),
            ...c('حقائب', ['حقيبة يد عصرية', 99, 139, 4.5, '2,215', 'bag', 1, 'مساحة عملية وتصميم أنيق.']),
        ], delivery: 14, freeOver: 180,
    },
    temu: {
        id: 'temu', brand: 'Temu', ar: 'تيمو', tag: 'تسوّق كالمليونير', bg: '#fff', card: '#fff', text: '#1a1a1a', sub: 'rgba(0,0,0,.52)', accent: '#fb7701', accent2: '#e03e1a', header: 'brand', radius: 18,
        brandStyle: { fontWeight: 900, fontSize: 24, color: '#fff', letterSpacing: '-.8px' },
        cats: ['الكل', 'إلكترونيات', 'منزل', 'أزياء', 'ألعاب', 'جمال'],
        hero: { t: 'أسعار تبدو خيالية 🧡', s: 'شحن مجاني · إرجاع خلال 90 يوم · آلاف المنتجات', img: 'gaming', i: 1, cta: 'ابدأ التسوّق' },
        prods: [
            ...c('إلكترونيات', ['سماعة لاسلكية صغيرة', 39, 129, 4.3, '32,110', 'headphones', 2, 'صوت واضح وحجم صغير مع علبة شحن.', 'الأكثر مبيعاً'], ['ساعة ذكية بشاشة كبيرة', 99, 299, 4.2, '18,221', 'watch', 3, 'مكالمات بلوتوث ومراقبة صحية.', 'خصم 67%'], ['كيبورد ميكانيكي RGB', 159, 289, 4.5, '4,201', 'gaming', 1, 'مفاتيح سريعة وإضاءة ملونة.', 'شحن مجاني'], ['كاميرا صغيرة للتوثيق', 119, 199, 4.3, '2,808', 'camera', 1, 'تصوير 4K خفيف الوزن.']),
            ...c('منزل', ['طقم تنظيم مطبخ', 49, 99, 4.4, '10,432', 'kitchen', 1, 'عبوات محكمة الإغلاق لتنظيم المؤونة.', 'خصم 50%'], ['مصباح ليلي ذكي', 29, 59, 4.3, '8,201', 'lighting', 2, 'تحكم بالتطبيق ودرجات إضاءة.', 'شحن مجاني'], ['سجادة ناعمة للصالة', 129, 229, 4.4, '3,502', 'carpet', 0, 'خامة ناعمة سهلة التنظيف.', 'جديد'], ['طقم ديكور عصري', 59, 0, 4.3, '2,412', 'home', 3, 'لمسات أنيقة لغرفتك.']),
            ...c('أزياء', ['حقيبة عملية للاستخدام اليومي', 59, 139, 4.4, '9,203', 'bag', 0, 'خفيفة ومتينة مع جيوب متعددة.', 'خصم 57%'], ['حذاء رياضي مريح', 89, 149, 4.5, '14,201', 'shoes', 1, 'نعل مرن وخفيف.', 'الأكثر طلباً'], ['نظارة شمسية عصرية', 25, 59, 4.2, '6,930', 'accessories', 2, 'حماية UV400.', 'خصم 58%']),
            ...c('ألعاب', ['يد تحكم لاسلكية', 99, 179, 4.4, '5,201', 'console', 2, 'متوافقة مع الأجهزة الشهيرة.', 'شحن مجاني'], ['طقم ألعاب تعليمية للأطفال', 49, 0, 4.5, '2,204', 'console', 1, 'تنمي مهارات الطفل.']),
            ...c('جمال', ['فرش مكياج احترافية · 12 قطعة', 35, 69, 4.3, '11,204', 'beauty', 2, 'شعيرات ناعمة مع حقيبة.', 'خصم 49%'], ['عطر صغير للجيب', 29, 0, 4.2, '7,110', 'perfume', 3, 'مناسب للسفر.', '3 حبات']),
        ], delivery: 19, freeOver: 99,
    },
    ikea: {
        id: 'ikea', brand: 'IKEA', ar: 'ايكيا', tag: 'تصميم منزلك بطريقتك', bg: '#fff', card: '#fff', text: '#111', sub: 'rgba(0,0,0,.55)', accent: '#0058a3', accent2: '#ffda1a', header: 'brand', radius: 6,
        brandStyle: { fontWeight: 900, fontSize: 24, letterSpacing: '-1px', color: '#fff' },
        cats: ['صالون', 'غرف نوم', 'مكتب', 'إضاءة', 'مطبخ', 'ديكور'],
        hero: { t: 'بيتك أحلى ✨', s: 'أثاث وإكسسوارات بتصميم اسكندنافي وأسعار في متناول اليد', img: 'sofa', i: 0, cta: 'تسوّق الأثاث' },
        prods: [
            ...c('صالون', ['كنبة ثلاث مقاعد · قماش رمادي', 1899, 2299, 4.7, '1,204', 'sofa', 0, 'هيكل متين وأغطية قابلة للفك والغسل.', 'الأكثر مبيعاً'], ['كنبة زاوية · بيج', 2499, 0, 4.6, '412', 'sofa', 1, 'مساحة مريحة للعائلة.', 'جديد'], ['طاولة قهوة خشبية', 399, 499, 4.5, '830', 'sofa', 2, 'تصميم بسيط وعملي.']),
            ...c('غرف نوم', ['سرير خشبي مع أدراج', 1699, 2099, 4.6, '612', 'bedroom', 0, 'تخزين عملي تحت السرير.', 'خصم 19%'], ['خزانة ملابس 3 أبواب', 1290, 0, 4.5, '333', 'bedroom', 1, 'مساحة تخزين واسعة.', 'توصيل وتركيب'], ['طقم مفارش قطنية', 199, 249, 4.6, '1,110', 'bedroom', 2, 'ناعمة ومريحة.']),
            ...c('مكتب', ['كرسي مكتب مريح', 599, 749, 4.6, '1,320', 'office', 0, 'دعم قطني قابل للتعديل.', 'خصم 20%'], ['مكتب دراسة خشبي', 699, 0, 4.5, '520', 'office', 1, 'تصميم عملي بمساحة واسعة.'], ['مصباح مكتب LED', 129, 159, 4.6, '912', 'lighting', 0, 'إضاءة قابلة للتعديل.']),
            ...c('إضاءة', ['مصباح أرضي اسكندنافي', 249, 0, 4.5, '402', 'lighting', 1, 'لمسة دافئة لأي زاوية.', 'جديد'], ['وحدة إضاءة معلقة', 179, 219, 4.4, '310', 'lighting', 2, 'تصميم عصري أنيق.']),
            ...c('مطبخ', ['طقم أواني 6 قطع', 229, 279, 4.5, '702', 'kitchen', 0, 'غير لاصق وآمن.', 'خصم 18%'], ['آلة قهوة منزلية', 349, 0, 4.6, '640', 'coffee', 0, 'قهوة طازجة كل صباح.']),
            ...c('ديكور', ['سجادة صوفية ناعمة', 449, 549, 4.6, '212', 'carpet', 0, 'ألوان هادئة تناسب كل الديكور.', 'خصم 18%'], ['طقم إكسسوارات منزلية', 119, 0, 4.5, '502', 'home', 0, 'لمسات نهائية جميلة.'], ['مزهرية فنية', 89, 0, 4.4, '301', 'handmade', 1, 'تصميم بسيط بلمسة فنية.']),
        ], delivery: 35, freeOver: 500,
    },
    salla: {
        id: 'salla', brand: 'سلة', ar: 'سلة', tag: 'متاجر سعودية موثوقة', bg: '#f4fbf8', card: '#fff', text: '#123a2e', sub: 'rgba(18,58,46,.55)', accent: '#00b894', accent2: '#00a383', header: 'light', radius: 16,
        brandStyle: { fontWeight: 900, fontSize: 23, color: '#00a383' },
        cats: ['عطور', 'تمور', 'منتجات يدوية', 'ملابس', 'منزل', 'هدايا'],
        hero: { t: 'منتج سعودي أصيل 🇸🇦', s: 'ادعم متاجرنا المحلية · منتجات مختارة بعناية', img: 'dates', i: 0, cta: 'تسوّق المحلي' },
        prods: [
            ...c('عطور', ['عطر عود ملكي · 100مل', 449, 549, 4.8, '1,420', 'perfume', 0, 'عود كمبودي فاخر بثبات يدوم طويلاً.', 'الأكثر مبيعاً'], ['عطر مسك أبيض', 249, 0, 4.7, '830', 'perfume', 1, 'عبير ناعم يناسب كل الأوقات.', 'منتج سعودي'], ['بخور فاخر · 50 جرام', 189, 229, 4.8, '612', 'perfume', 2, 'خلطة خاصة من العود والعنبر.']),
            ...c('تمور', ['تمر سكري فاخر · 1 كجم', 89, 109, 4.9, '2,210', 'dates', 0, 'تمر سكري من مزارع القصيم.', 'جودة ممتازة'], ['تمر عجوة المدينة · 1 كجم', 119, 0, 4.9, '1,542', 'dates', 1, 'عجوة أصلية معبأة بعناية.', 'منتج سعودي'], ['سلة تمور فاخرة للهدايا', 249, 299, 4.8, '412', 'dates', 2, 'تشكيلة مميزة بتغليف هدية أنيق.']),
            ...c('منتجات يدوية', ['فنجان قهوة سعودي مزخرف', 79, 0, 4.7, '920', 'handmade', 0, 'تصميم تراثي أصيل.', 'صنع يدوي'], ['طقم فخار يدوي', 189, 229, 4.8, '211', 'handmade', 1, 'قطع فنية فريدة.', 'قطعة محدودة'], ['شمعة معطرة برائحة العود', 69, 0, 4.6, '1,102', 'handmade', 3, 'شمع صويا طبيعي.']),
            ...c('ملابس', ['شماغ فاخر', 129, 159, 4.7, '1,320', 'mensfashion', 2, 'خامة قطنية فاخرة.', 'الأكثر مبيعاً'], ['بشت شتوي أنيق', 349, 0, 4.8, '204', 'mensfashion', 1, 'تفاصيل تراثية راقية.', 'جديد']),
            ...c('منزل', ['طقم فناجين قهوة · 6', 99, 129, 4.6, '602', 'coffee', 1, 'تصميم أنيق يناسب الضيافة.']),
            ...c('هدايا', ['صندوق هدايا سعودي', 179, 0, 4.7, '801', 'dates', 2, 'تمر + قهوة + قطعة يدوية.', 'هدية مثالية']),
        ], delivery: 15, freeOver: 200,
    },
    airbnb: {
        id: 'airbnb', brand: 'airbnb', ar: 'إير بي إن بي', tag: 'أقم في أي مكان بالعالم', bg: '#fff', card: '#fff', text: '#222', sub: 'rgba(0,0,0,.52)', accent: '#ff385c', accent2: '#d90b5c', header: 'light', radius: 16, stay: true,
        brandStyle: { fontWeight: 800, fontSize: 22, color: '#ff385c', letterSpacing: '-.6px' },
        cats: STAY_CATS, hero: { t: 'إجازتك القادمة تبدأ من هنا', s: 'شاليهات وفلل وشقق مميزة في كل مدن المملكة', img: 'chalet', i: 0, cta: 'استكشف' }, prods: [], stays: AIRBNB_STAYS,
    },
    booking: {
        id: 'booking', brand: 'Booking.com', ar: 'بوكينج', tag: 'احجز فندقك بأفضل سعر', bg: '#f4f7fc', card: '#fff', text: '#1a2b49', sub: 'rgba(26,43,73,.55)', accent: '#003580', accent2: '#febb02', header: 'brand', radius: 12, stay: true,
        brandStyle: { fontWeight: 800, fontSize: 19, color: '#fff', letterSpacing: '-.5px' },
        cats: STAY_CATS, hero: { t: 'احجز بثقة · دفع عند الوصول', s: 'فنادق ومنتجعات مختارة · إلغاء مجاني في معظم الغرف', img: 'resort', i: 0, cta: 'ابحث عن إقامة' }, prods: [], stays: BOOKING_STAYS,
    },
};

/* =====================================================================
   Product / stay detail sheet + storefront engine
   ===================================================================== */
const money = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

const ShopApp: React.FC<P & { cfg: ShopCfg }> = ({ cfg }) => {
    const toast = useToast();
    const cur = cfg.cur || 'ر.س';
    const [tab, setTab] = useState<'home' | 'cats' | 'cart' | 'me'>('home');
    const [cat, setCat] = useState('all');
    const [q, setQ] = useState('');
    const [sel, setSel] = useState<Prod | null>(null);
    const [qty, setQty] = useState(1);
    const [cart, setCart] = useState<Record<string, { p: Prod; q: number }>>({});
    const [fav, setFav] = useState<Record<string, boolean>>({});
    const [promo, setPromo] = useState(''); const [promoOn, setPromoOn] = useState(false);
    const [placed, setPlaced] = useState<{ code: string; total: number; n: number } | null>(null);
    const [orders, setOrders] = useState<{ code: string; total: number; n: number }[]>([]);
    /* stays */
    const [staySel, setStaySel] = useState<Stay | null>(null);
    const [gal, setGal] = useState(0);
    const [nights, setNights] = useState(2);
    const [guests, setGuests] = useState(2);
    const [favStay, setFavStay] = useState<Record<string, boolean>>({});
    const [booked, setBooked] = useState<{ s: Stay; code: string; total: number; nights: number; guests: number } | null>(null);
    const [myBookings, setMyBookings] = useState<{ s: Stay; code: string; total: number; nights: number; guests: number }[]>([]);

    const items: { p: Prod; q: number }[] = Object.values(cart);
    const count = items.reduce((a, x) => a + x.q, 0);
    const subtotal = items.reduce((a, x) => a + x.p.price * x.q, 0);
    const discount = promoOn ? Math.round(subtotal * 0.1) : 0;
    const delivery = cfg.stay ? 0 : (subtotal >= (cfg.freeOver ?? 200) ? 0 : (cfg.delivery ?? 12));
    const total = subtotal - discount + delivery;

    const list = useMemo(() => {
        const term = q.trim().toLowerCase();
        return cfg.prods.filter(p => (cat === 'all' || p.cat === cat) && (!term || `${p.n} ${p.cat} ${p.d}`.toLowerCase().includes(term)));
    }, [cfg, cat, q]);
    const stays = useMemo(() => {
        const term = q.trim().toLowerCase();
        return (cfg.stays || []).filter(s => (cat === 'all' || s.cat === cat) && (!term || `${s.n} ${s.loc} ${s.cat}`.toLowerCase().includes(term)));
    }, [cfg, cat, q]);

    const add = (p: Prod, n = 1) => { setCart(m => ({ ...m, [p.n]: { p, q: (m[p.n]?.q || 0) + n } })); };
    const setLine = (n: string, d: number) => setCart(m => { const cur = m[n]; if (!cur) return m; const q2 = cur.q + d; if (q2 <= 0) { const { [n]: _, ...rest } = m; return rest; } return { ...m, [n]: { ...cur, q: q2 } }; });
    const openProd = (p: Prod) => { setSel(p); setQty(1); };
    const orderNow = (p: Prod) => {
        const items2: Record<string, { p: Prod; q: number }> = { ...cart, [p.n]: { p, q: (cart[p.n]?.q || 0) + 1 } };
        const vals: { p: Prod; q: number }[] = Object.values(items2);
        const n = vals.reduce((a, x) => a + x.q, 0);
        const sum = vals.reduce((a, x) => a + x.p.price * x.q, 0);
        const del = sum >= (cfg.freeOver ?? 200) ? 0 : (cfg.delivery ?? 12);
        const tot = sum - (promoOn ? Math.round(sum * 0.1) : 0) + del;
        const code = 'ABS-' + Math.floor(100000 + Math.random() * 899999);
        setOrders(o => [{ code, total: tot, n }, ...o]);
        setCart({}); setSel(null); setPlaced({ code, total: tot, n });
    };
    const placeOrder = () => {
        if (!items.length) { toast.show('سلتك فارغة'); return; }
        const code = 'ABS-' + Math.floor(100000 + Math.random() * 899999);
        setOrders(o => [{ code, total, n: count }, ...o]);
        setCart({}); setPlaced({ code, total, n: count }); setPromoOn(false);
    };
    const toggleFav = (p: Prod) => { setFav(f => { const v = !f[p.n]; toast.show(v ? 'أُضيف إلى المفضلة ♥' : 'أُزيل من المفضلة'); return { ...f, [p.n]: v }; }); };
    const openStay = (s: Stay) => { setStaySel(s); setGal(0); setNights(2); setGuests(Math.min(2, s.guests)); };
    const bookStay = () => {
        if (!staySel) return;
        const b = { s: staySel, code: 'STY-' + Math.floor(10000 + Math.random() * 89999), total: staySel.price * nights + Math.round(staySel.price * nights * 0.15), nights, guests };
        setBooked(b); setMyBookings(l => [b, ...l]); setStaySel(null); setTab('cart');
    };

    const themeVars = {
        '--sb': cfg.bg, '--sc': cfg.card, '--st': cfg.text, '--ss': cfg.sub, '--sa': cfg.accent, '--sa2': cfg.accent2, '--sr': cfg.radius + 'px',
    } as React.CSSProperties;
    const stayImgs = staySel ? [px(staySel.img, staySel.i), px(staySel.img === 'hotel' ? 'villa' : 'hotel', staySel.i), px('dest', staySel.i + 2), px('apartment', staySel.i)] : [];

    const header = (
        <header className={`p3s-top p3s-top--${cfg.header}`}>
            <div className="p3s-brandrow">
                <button aria-label="بحث" className="p3s-ic" onClick={() => { setTab('home'); setQ(q ? '' : q); (document.getElementById('p3s-search-' + cfg.id) as HTMLInputElement | null)?.focus(); }}><Ico n="search" s={20} /></button>
                <span className="p3s-brand" dir="ltr" style={cfg.brandStyle}>{cfg.brand}</span>
                <div className="p3s-hacts">
                    <button aria-label="المفضلة" className="p3s-ic" onClick={() => { setTab('me'); toast.show(Object.keys(cfg.stay ? favStay : fav).filter(k => (cfg.stay ? favStay : fav)[k]).length + ' عنصر في المفضلة'); }}><Ico n="heart" s={19} /></button>
                    <button aria-label="السلة" className="p3s-ic p3s-cartbtn" onClick={() => setTab('cart')}><Ico n="cart" s={20} />{!cfg.stay && count > 0 && <b>{count}</b>}{cfg.stay && myBookings.length > 0 && <b>{myBookings.length}</b>}</button>
                </div>
            </div>
            <div className="p3s-search">
                <Ico n="search" s={16} />
                <input id={`p3s-search-${cfg.id}`} value={q} onChange={e => { setQ(e.target.value); if (tab !== 'home') setTab('home'); }} placeholder={cfg.stay ? 'ابحث عن وجهة أو شاليه أو فندق' : `ابحث في ${cfg.ar}…`} aria-label="بحث في المتجر" />
                {q && <button aria-label="مسح البحث" onClick={() => setQ('')}><Ico n="x" s={15} /></button>}
                <span className="p3s-ai" onClick={() => toast.show('البحث الذكي جاهز ✨')}><Ico n="mic" s={16} /></span>
            </div>
        </header>
    );

    /* ---------- booked / order success full-screen ---------- */
    if (placed) {
        return (
            <div className={`aspv-page ap1 ${cfg.dark ? 'dark' : 'light'} ap2 p3s ${cfg.dark ? 'is-dark' : ''}`} style={themeVars}>
                <div className="p3s-done">
                    <div className="p3s-tick"><Ico n="check" s={44} sw={2.6} /></div>
                    <h2>تم تأكيد طلبك! 🎉</h2>
                    <p>شكراً لتسوقك من {cfg.ar}. أرسلنا تفاصيل الطلب إلى بريدك.</p>
                    <div className="p3s-donecard">
                        <div><small>رقم الطلب</small><b dir="ltr">#{placed.code}</b></div>
                        <div><small>عدد المنتجات</small><b>{placed.n}</b></div>
                        <div><small>الإجمالي</small><b>{money(placed.total)} {cur}</b></div>
                    </div>
                    <div className="p3s-track">
                        {['تم التأكيد', 'قيد التجهيز', 'في الطريق', 'تم التوصيل'].map((s, i) => (
                            <div key={s} className={`p3s-tstep${i === 0 ? ' on' : ''}`} style={{ animationDelay: `${0.25 + i * 0.35}s` }}><i>{i === 0 ? <Ico n="check" s={12} /> : i + 1}</i><span>{s}</span></div>
                        ))}
                    </div>
                    <div className="p3s-doneacts">
                        <button className="p3s-pri" onClick={() => { setPlaced(null); setTab('home'); }}>متابعة التسوق</button>
                        <button className="p3s-sec" onClick={() => { setPlaced(null); setTab('me'); }}>تتبع الطلب</button>
                    </div>
                </div>
            </div>
        );
    }

    /* ---------- STAY mode (Airbnb / Booking) ---------- */
    if (cfg.stay) {
        return (
            <div className={`aspv-page ap1 ${cfg.dark ? 'dark' : 'light'} ap2 p3s p3s-stay p3s-${cfg.id}`} style={themeVars}>
                {tab === 'home' && (<>
                    {header}
                    <button className="p3s-hero" onClick={() => { setCat('all'); toast.show('اكتشف أقيم الإقامات'); }}>
                        <img src={px(cfg.hero.img, cfg.hero.i)} alt="" />
                        <span className="p3s-hero-shade" />
                        <span className="p3s-hero-txt"><em>{cfg.tag}</em><b>{cfg.hero.t}</b><small>{cfg.hero.s}</small><i>{cfg.hero.cta} ←</i></span>
                    </button>
                    <div className="p3s-cats ap2-scrollx">
                        <button className={`p3s-cat${cat === 'all' ? ' on' : ''}`} onClick={() => setCat('all')}><Ico n="grid" s={16} />الكل</button>
                        {cfg.cats.map((k, i) => <button key={k} className={`p3s-cat${cat === k ? ' on' : ''}`} onClick={() => setCat(k)}><Ico n={['home', 'building' in {} ? 'home' : 'home', 'home', 'home', 'home'][i] as string} s={16} />{k}</button>)}
                    </div>
                    <div className="p3s-datesrow">
                        <button onClick={() => toast.show('تواريخ الرحلة: بعد ٣ أيام · ٢ ليلة')}><Ico n="calendar" s={15} /> التواريخ <b>بعد ٣ أيام</b></button>
                        <button onClick={() => toast.show('المسافرون: ٢ بالغين')}><Ico n="person" s={15} /> الضيوف <b>٢</b></button>
                    </div>
                    <div className="p3s-shead"><b>{q ? `نتائج «${q}»` : cat === 'all' ? 'إقامات مميزة لك' : cat}</b><small>{stays.length} مكان</small></div>
                    <div className="p3s-sgrid">
                        {stays.map((s, idx) => (
                            <button key={s.id} className="p3s-scard" style={{ animationDelay: `${idx * 45}ms` }} onClick={() => openStay(s)}>
                                <span className="p3s-simg">
                                    <img src={px(s.img, s.i)} alt="" />
                                    {s.badge && <em>{s.badge}</em>}
                                    <i className={favStay[s.id] ? 'on' : ''} onClick={e => { e.stopPropagation(); setFavStay(f => ({ ...f, [s.id]: !f[s.id] })); toast.show(favStay[s.id] ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة ♥'); }}><Ico n="heart" s={17} filled={!!favStay[s.id]} /></i>
                                </span>
                                <span className="p3s-srow"><b>{s.n}</b><span><Ico n="star" s={12} filled /> {s.r.toFixed(2)} <small>({s.rv})</small></span></span>
                                <small className="p3s-sloc">{s.loc} · {s.beds} غرف · حتى {s.guests} ضيوف</small>
                                <span className="p3s-sprice"><b>{money(s.price)} {cur}</b> / ليلة</span>
                            </button>
                        ))}
                        {!stays.length && <div className="p3s-empty">لا توجد إقامات مطابقة · جرّب بحثاً آخر</div>}
                    </div>
                    <div className="p3s-why"><b>لماذا تحجز معنا؟</b><div>{[['shield', 'حجز آمن'], ['check', 'إلغاء مجاني'], ['clock', 'دعم 24/7']].map(([i, t]) => <span key={t}><Ico n={i} s={18} /><em>{t}</em></span>)}</div></div>
                </>)}
                {tab === 'cats' && (<>
                    {header}
                    <div className="ap2-body">
                        <div className="p3s-shead" style={{ padding: '8px 0' }}><b>تصفح حسب النوع</b></div>
                        <div className="p3s-catgrid">{cfg.cats.map((k, i) => (
                            <button key={k} onClick={() => { setCat(k); setTab('home'); }} style={{ backgroundImage: `url(${px(['hotel', 'villa', 'apartment', 'resort', 'chalet'][i % 5], i)})` }}>
                                <span /><b>{k}</b><small>{cfg.stays!.filter(s => s.cat === k).length} إقامة</small>
                            </button>
                        ))}</div>
                        <div className="p3s-wallet"><Ico n="gift" s={22} /><div><b>اربح رصيد سفر</b><small>ادعُ أصدقاءك واحصل على 100 {cur} عند أول حجز</small></div><button onClick={() => toast.show('تم نسخ رابط الدعوة')}>دعوة</button></div>
                    </div>
                    <P1TabBar items={[{ k: 'home', l: 'استكشف', icon: 'search' }, { k: 'cats', l: 'الأقسام', icon: 'grid' }, { k: 'cart', l: 'حجوزاتي', icon: 'calendar' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
                </>)}
                {tab === 'cart' && (<>
                    {header}
                    <div className="ap2-body">
                        <div className="p3s-shead" style={{ padding: '8px 0' }}><b>حجوزاتي</b><small>{myBookings.length} حجز</small></div>
                        {myBookings.map(b => (
                            <div key={b.code} className="p3s-bcard">
                                <img src={px(b.s.img, b.s.i)} alt="" />
                                <div><b>{b.s.n}</b><small>{b.s.loc} · {b.nights} ليالٍ · {b.guests} ضيوف</small><span dir="ltr">{b.code}</span><em>{money(b.total)} {cur}</em></div>
                            </div>
                        ))}
                        {!myBookings.length && <div className="p3s-empty"><Ico n="calendar" s={34} /><b>لا توجد حجوزات بعد</b><p>ابدأ باستكشاف الإقامات واحجز رحلتك القادمة.</p><button className="p3s-pri" onClick={() => { setTab('home'); }}>استكشف الإقامات</button></div>}
                        {!!favStay && Object.values(favStay).some(Boolean) && <><div className="p3s-shead" style={{ padding: '16px 0 8px' }}><b>المفضلة ♥</b></div>{(cfg.stays || []).filter(s => favStay[s.id]).map(s => <button key={s.id} className="p3s-favrow" onClick={() => openStay(s)}><img src={px(s.img, s.i)} alt="" /><div><b>{s.n}</b><small>{s.loc} · {money(s.price)} {cur} / ليلة</small></div><Ico n="chev-l" s={16} /></button>)}</>}
                    </div>
                    <P1TabBar items={[{ k: 'home', l: 'استكشف', icon: 'search' }, { k: 'cats', l: 'الأقسام', icon: 'grid' }, { k: 'cart', l: 'حجوزاتي', icon: 'calendar' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
                </>)}
                {tab === 'me' && (<>
                    {header}
                    <div className="ap2-body">
                        <div className="p3s-me"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={66} /><b>أبو سعد 👑</b><small>iabs@gmail.com · عضو منذ 2023</small><span>مضيف متميز · 4.9 ★</span></div>
                        <div className="p3s-rows">{[['heart', 'المفضلة', Object.values(favStay).filter(Boolean).length + ' عنصر'], ['calendar', 'حجوزاتي', myBookings.length + ' حجز'], ['wallet', 'طرق الدفع', 'Visa •••• 4821'], ['gift', 'ادعُ أصدقاءك', 'اربح 100 ' + cur], ['info', 'المساعدة والدعم', '']].map(([i, t, v]) => <button key={t} onClick={() => { if (t === 'المفضلة' || t === 'حجوزاتي') setTab('cart'); else toast.show(t); }}><span><Ico n={i} s={18} /></span><b>{t}</b><em>{v}</em><Ico n="chev-l" s={15} /></button>)}</div>
                        <div className="p3s-coupon"><Ico n="tag" s={20} /><div><b>كود خصم iABS</b><small>خصم 10% على حجزك القادم · رمز: STAY10</small></div><button onClick={() => toast.show('تم تفعيل كود STAY10 ✓')}>تفعيل</button></div>
                    </div>
                    <P1TabBar items={[{ k: 'home', l: 'استكشف', icon: 'search' }, { k: 'cats', l: 'الأقسام', icon: 'grid' }, { k: 'cart', l: 'حجوزاتي', icon: 'calendar' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
                </>)}
                {staySel && (
                    <P1Sheet title={staySel.n} onClose={() => setStaySel(null)} className={`ap1 ${cfg.dark ? 'dark' : 'light'} p3s-sheet p3s-staysheet`}>
                        <div className="p3s-sheetbody">
                            <div className="p3s-gal">
                                {stayImgs.map((im, i) => <img key={i} src={im} alt="" className={i === gal ? 'on' : ''} />)}
                                <button className="p3s-gprev" aria-label="السابق" onClick={() => setGal(g => (g + stayImgs.length - 1) % stayImgs.length)}><Ico n="chev-r" s={18} /></button>
                                <button className="p3s-gnext" aria-label="التالي" onClick={() => setGal(g => (g + 1) % stayImgs.length)}><Ico n="chev-l" s={18} /></button>
                                <span className="p3s-gdots">{stayImgs.map((_, i) => <i key={i} className={i === gal ? 'on' : ''} onClick={() => setGal(i)} />)}</span>
                                <button className="p3s-gfav" aria-label="حفظ" onClick={() => { setFavStay(f => ({ ...f, [staySel.id]: !f[staySel.id] })); toast.show(favStay[staySel.id] ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة ♥'); }}><Ico n="heart" s={19} filled={!!favStay[staySel.id]} /></button>
                            </div>
                            <div className="p3s-srow"><b>{staySel.n}</b><span><Ico n="star" s={13} filled /> {staySel.r.toFixed(2)} <small>({staySel.rv} تقييم)</small></span></div>
                            <small className="p3s-sloc">{staySel.loc} · {staySel.beds} غرف نوم · حتى {staySel.guests} ضيوف</small>
                            <div className="p3s-ams">{staySel.am.map(a => <span key={a}><Ico n="check" s={13} />{a}</span>)}</div>
                            <div className="p3s-bookrow">
                                <div><small>تسجيل الوصول</small><b>بعد ٣ أيام</b><em>من ٣:٠٠ م</em></div>
                                <span />
                                <div><small>المغادرة</small><b>بعد {3 + nights} أيام</b><em>قبل ١٢:٠٠ م</em></div>
                            </div>
                            <div className="p3s-stepper">
                                <div><b>عدد الليالي</b><small>٢٠٢٧ يناير</small></div>
                                <span><button aria-label="أقل" onClick={() => setNights(n => Math.max(1, n - 1))}><Ico n="minus" s={16} /></button><b>{nights}</b><button aria-label="أكثر" onClick={() => setNights(n => Math.min(14, n + 1))}><Ico n="plus" s={16} /></button></span>
                            </div>
                            <div className="p3s-stepper">
                                <div><b>الضيوف</b><small>الحد الأقصى {staySel.guests}</small></div>
                                <span><button aria-label="أقل" onClick={() => setGuests(g => Math.max(1, g - 1))}><Ico n="minus" s={16} /></button><b>{guests}</b><button aria-label="أكثر" onClick={() => setGuests(g => Math.min(staySel.guests, g + 1))}><Ico n="plus" s={16} /></button></span>
                            </div>
                            <div className="p3s-total"><span><b>{money(staySel.price)} {cur} × {nights} ليالٍ</b><small>رسوم الخدمة والضرائب (15%)</small></span><span><b>{money(staySel.price * nights)} {cur}</b><small>{money(Math.round(staySel.price * nights * 0.15))} {cur}</small></span></div>
                            <div className="p3s-grand"><b>الإجمالي</b><b>{money(staySel.price * nights + Math.round(staySel.price * nights * 0.15))} {cur}</b></div>
                            <button className="p3s-pri p3s-full" onClick={bookStay}><Ico n="calendar" s={18} /> احجز الآن</button>
                            <button className="p3s-sec p3s-full" onClick={() => toast.show('تم إرسال رسالتك إلى المضيف · سيرد خلال دقائق')}><Ico n="message" s={17} /> تواصل مع المضيف</button>
                        </div>
                    </P1Sheet>
                )}
                {booked && (
                    <P1Sheet title="تم تأكيد الحجز 🎉" onClose={() => setBooked(null)} className={`ap1 ${cfg.dark ? 'dark' : 'light'} p3s-sheet`}>
                        <div className="p3s-sheetbody p3s-booked">
                            <div className="p3s-tick small"><Ico n="check" s={30} sw={2.6} /></div>
                            <h3>{booked.s.n}</h3>
                            <p>{booked.s.loc} · {booked.nights} ليالٍ · {booked.guests} ضيوف</p>
                            <div className="p3s-donecard"><div><small>رقم الحجز</small><b dir="ltr">{booked.code}</b></div><div><small>الإجمالي</small><b>{money(booked.total)} {cur}</b></div></div>
                            <button className="p3s-pri p3s-full" onClick={() => { toast.show('تمت إضافة الحجز إلى التقويم'); setBooked(null); }}><Ico n="calendar" s={17} /> إضافة إلى التقويم</button>
                            <button className="p3s-sec p3s-full" onClick={() => setBooked(null)}>تم</button>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------- STORE mode ---------- */
    const favCount = Object.values(fav).filter(Boolean).length;
    const filtered = list;
    const deals = cfg.prods.filter(p => p.old && p.old > p.price).slice(0, 8);
    return (
        <div className={`aspv-page ap1 ${cfg.dark ? 'dark' : 'light'} ap2 p3s p3s-${cfg.id}${cfg.dark ? ' is-dark' : ''}`} style={themeVars}>
            {tab === 'home' && (<>
                {header}
                <div className="p3s-cats ap2-scrollx">
                    <button className={`p3s-cat${cat === 'all' && !q ? ' on' : ''}`} onClick={() => { setCat('all'); setQ(''); }}><Ico n="fire" s={15} />الكل</button>
                    {cfg.cats.map(k => <button key={k} className={`p3s-cat${cat === k ? ' on' : ''}`} onClick={() => { setCat(cat === k ? 'all' : k); setQ(''); }}>{k}</button>)}
                </div>
                {q ? (
                    <>
                        <div className="p3s-shead"><b>نتائج البحث</b><small>{filtered.length} منتج</small></div>
                        <div className="p3s-grid">{filtered.map((p, i) => <ProdCard key={p.n} p={p} i={i} cur={cur} fav={!!fav[p.n]} onFav={() => toggleFav(p)} onOpen={() => openProd(p)} onAdd={() => { add(p); toast.show('أُضيف إلى السلة ✓'); }} />)}</div>
                        {!filtered.length && <div className="p3s-empty"><Ico n="search" s={34} /><b>لا توجد نتائج لـ «{q}»</b><p>جرّب كلمات أقل أو تصفح الأقسام.</p><button className="p3s-sec" onClick={() => setQ('')}>مسح البحث</button></div>}
                    </>
                ) : cat !== 'all' ? (
                    <>
                        <div className="p3s-shead"><b>{cat}</b><small>{filtered.length} منتج</small></div>
                        <div className="p3s-grid">{filtered.map((p, i) => <ProdCard key={p.n} p={p} i={i} cur={cur} fav={!!fav[p.n]} onFav={() => toggleFav(p)} onOpen={() => openProd(p)} onAdd={() => { add(p); toast.show('أُضيف إلى السلة ✓'); }} />)}</div>
                    </>
                ) : (
                    <>
                        <button className="p3s-hero" onClick={() => { setCat('all'); toast.show('عروض ' + cfg.ar + ' بين يديك'); }}>
                            <img src={px(cfg.hero.img, cfg.hero.i)} alt="" />
                            <span className="p3s-hero-shade" />
                            <span className="p3s-hero-txt"><em>{cfg.tag}</em><b>{cfg.hero.t}</b><small>{cfg.hero.s}</small><i>{cfg.hero.cta} ←</i></span>
                        </button>
                        <div className="p3s-perks"><span><Ico n="truck" s={17} /> توصيل سريع</span><span><Ico n="shield" s={17} /> دفع آمن</span><span><Ico n="refresh" s={17} /> إرجاع مجاني</span><span><Ico n="check" s={17} /> منتجات أصلية</span></div>
                        {deals.length > 0 && (<>
                            <div className="p3s-shead"><b>عروض تنتهي قريباً ⚡</b><button onClick={() => toast.show('العروض محدثة الآن')}>عرض الكل</button></div>
                            <div className="p3s-deals ap2-scrollx">
                                {deals.map(p => (
                                    <button key={'d' + p.n} className="p3s-deal" onClick={() => openProd(p)}>
                                        <span><img src={px(p.img, p.i)} alt="" />{p.old && <em>-{Math.round((1 - p.price / p.old) * 100)}%</em>}</span>
                                        <b>{money(p.price)} {cur}</b><small>{money(p.old!)} {cur}</small>
                                    </button>
                                ))}
                            </div>
                        </>)}
                        <div className="p3s-shead"><b>الأكثر رواجاً 🔥</b><small>{cfg.prods.length} منتج</small></div>
                        <div className="p3s-grid">{cfg.prods.map((p, i) => <ProdCard key={p.n} p={p} i={i} cur={cur} fav={!!fav[p.n]} onFav={() => toggleFav(p)} onOpen={() => openProd(p)} onAdd={() => { add(p); toast.show('أُضيف إلى السلة ✓'); }} />)}</div>
                        <div className="p3s-banner"><div><b>{cfg.stay ? 'رحلة أحلامك' : 'وفّر أكثر مع التوصيل المجاني'}</b><small>{cfg.stay ? 'احجز الآن' : `على الطلبات فوق ${cfg.freeOver ?? 200} ${cur}`}</small></div><button onClick={() => toast.show('العرض مفعّل تلقائياً على طلبك')}>اعرف المزيد</button></div>
                    </>
                )}
            </>)}
            {tab === 'cats' && (<>
                {header}
                <div className="ap2-body">
                    <div className="p3s-shead" style={{ padding: '8px 0' }}><b>تسوّق حسب القسم</b></div>
                    <div className="p3s-catgrid">{cfg.cats.map((k, i) => (
                        <button key={k} onClick={() => { setCat(k); setTab('home'); }} style={{ backgroundImage: `url(${px([cfg.hero.img, cfg.prods[0]?.img || 'home', cfg.prods[2]?.img || 'fashion', cfg.prods[4]?.img || 'home', cfg.prods[6]?.img || 'home', cfg.prods[8]?.img || 'home'][i % 6], i)})` }}>
                            <span /><b>{k}</b><small>{cfg.prods.filter(p => p.cat === k).length} منتج</small>
                        </button>
                    ))}</div>
                    <div className="p3s-shead" style={{ padding: '16px 0 8px' }}><b>خدمات {cfg.ar}</b></div>
                    <div className="p3s-servs">{[['truck', 'تتبع طلبك', 'اعرف موقع شحنتك لحظة بلحظة'], ['refresh', 'إرجاع سهل', 'خلال 14 يوم من الاستلام'], ['card', 'دفع مرن', 'مدى · فيزا · Apple Pay'], ['gift', 'بطاقات هدايا', 'أهدِ من تحب']].map(([i, t, d]) => <button key={t} onClick={() => toast.show(t + ' · ' + d)}><span><Ico n={i} s={20} /></span><div><b>{t}</b><small>{d}</small></div></button>)}</div>
                </div>
                <P1TabBar items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'cats', l: 'الأقسام', icon: 'grid' }, { k: 'cart', l: 'السلة', icon: 'cart' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
            </>)}
            {tab === 'cart' && (<>
                {header}
                <div className="ap2-body">
                    <div className="p3s-shead" style={{ padding: '8px 0' }}><b>سلة التسوق</b><small>{count} منتج</small></div>
                    {items.length ? (<>
                        <div className="p3s-cartlist">
                            {items.map(({ p, q: n }) => (
                                <div key={p.n} className="p3s-citem">
                                    <img src={px(p.img, p.i)} alt="" />
                                    <div><b>{p.n}</b><small>{p.cat} · {p.seller}</small><em>{money(p.price)} {cur}</em><span className="p3s-qty"><button aria-label="أقل" onClick={() => setLine(p.n, -1)}><Ico n="minus" s={14} /></button><b>{n}</b><button aria-label="أكثر" onClick={() => setLine(p.n, 1)}><Ico n="plus" s={14} /></button></span></div>
                                    <button className="p3s-rm" aria-label="إزالة" onClick={() => { setLine(p.n, -n); toast.show('أُزيل من السلة'); }}><Ico n="trash" s={16} /></button>
                                </div>
                            ))}
                        </div>
                        <div className="p3s-promo">
                            <Ico n="tag" s={17} />
                            <input value={promo} onChange={e => setPromo(e.target.value)} placeholder="أدخل كود الخصم (جرّب IABS10)" aria-label="كود الخصم" />
                            <button onClick={() => { if (promo.trim().toUpperCase() === 'IABS10') { setPromoOn(true); toast.show('تم تطبيق خصم 10% ✓'); } else toast.show('كود غير صالح · جرّب IABS10'); }}>{promoOn ? 'مُفعّل ✓' : 'تطبيق'}</button>
                        </div>
                        <div className="p3s-sum">
                            <div><span>المجموع الفرعي</span><b>{money(subtotal)} {cur}</b></div>
                            {promoOn && <div className="p3s-disc"><span>خصم IABS10</span><b>-{money(discount)} {cur}</b></div>}
                            <div><span>التوصيل</span><b>{delivery ? `${money(delivery)} ${cur}` : 'مجاني'}</b></div>
                            <div className="p3s-grand"><b>الإجمالي</b><b>{money(total)} {cur}</b></div>
                        </div>
                        <button className="p3s-pri p3s-full" onClick={placeOrder}><Ico n="shield" s={18} /> إتمام الشراء · {money(total)} {cur}</button>
                        <div className="p3s-payrow">{['مدى', 'Visa', 'Mastercard', 'Apple Pay'].map(x => <span key={x}>{x}</span>)}</div>
                    </>) : (
                        <div className="p3s-empty"><span className="p3s-cartbig"><Ico n="cart" s={38} /></span><b>سلتك فارغة</b><p>ابدأ بإضافة منتجاتك المفضلة إلى السلة.</p><button className="p3s-pri" onClick={() => setTab('home')}>ابدأ التسوق</button></div>
                    )}
                </div>
                <P1TabBar items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'cats', l: 'الأقسام', icon: 'grid' }, { k: 'cart', l: 'السلة', icon: 'cart' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
            </>)}
            {tab === 'me' && (<>
                {header}
                <div className="ap2-body">
                    <div className="p3s-me"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={66} /><b>أبو سعد 👑</b><small>iabs@gmail.com · عضو منذ 2024</small><span>عضوية {cfg.ar} المميزة</span></div>
                    <div className="p3s-3stats"><div><b>{orders.length}</b><small>طلبات</small></div><div><b>{favCount}</b><small>مفضلة</small></div><div><b>1,250</b><small>نقاط</small></div></div>
                    {orders.length > 0 && (<><div className="p3s-shead" style={{ padding: '10px 0 6px' }}><b>طلباتي</b></div>{orders.map(o => <div key={o.code} className="p3s-order"><span><Ico n="truck" s={19} /></span><div><b dir="ltr">#{o.code}</b><small>{o.n} منتج · {money(o.total)} {cur}</small></div><em>قيد التجهيز</em></div>)}</>)}
                    <div className="p3s-rows">{[['heart', 'المفضلة', favCount + ' منتج'], ['card', 'طرق الدفع', 'مدى •••• 4821'], ['wallet', 'محفظة {0}'.replace('{0}', cfg.ar), '1,250 نقطة'], ['truck', 'عناوين التوصيل', 'الرياض · حي الملقا'], ['bell', 'الإشعارات', 'مُفعّلة'], ['info', 'المساعدة', '']].map(([i, t, v]) => <button key={t} onClick={() => { if (t === 'المفضلة') { setTab('home'); setQ(''); setCat('all'); toast.show('المفضلة: ' + (favCount ? Object.keys(fav).filter(k => fav[k]).join('، ') : 'فارغة')); } else toast.show(t); }}><span><Ico n={i} s={18} /></span><b>{t}</b><em>{v}</em><Ico n="chev-l" s={15} /></button>)}</div>
                    <div className="p3s-coupon"><Ico n="gift" s={20} /><div><b>كود خصم خاص لك</b><small>استخدم IABS10 واحصل على خصم 10%</small></div><button onClick={() => { setPromoOn(true); toast.show('تم تفعيل IABS10 ✓'); }}>تفعيل</button></div>
                </div>
                <P1TabBar items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'cats', l: 'الأقسام', icon: 'grid' }, { k: 'cart', l: 'السلة', icon: 'cart' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
            </>)}
            {sel && (
                <P1Sheet title={sel.n} onClose={() => setSel(null)} className={`ap1 ${cfg.dark ? 'dark' : 'light'} p3s-sheet`}>
                    <div className="p3s-sheetbody">
                        <div className="p3s-pimg"><img src={px(sel.img, sel.i)} alt="" />{sel.badge && <em>{sel.badge}</em>}<button aria-label="مفضلة" onClick={() => toggleFav(sel)}><Ico n="heart" s={20} filled={!!fav[sel.n]} /></button></div>
                        <div className="p3s-prow"><b className="p3s-pname">{sel.n}</b><span className="p3s-prating"><Ico n="star" s={13} filled /> {sel.r} <small>({sel.rv} تقييم)</small></span></div>
                        <div className="p3s-pprice"><b>{money(sel.price)} {cur}</b>{sel.old && <><em>{money(sel.old)} {cur}</em><i>وفّر {Math.round((1 - sel.price / sel.old) * 100)}%</i></>}</div>
                        <p className="p3s-pdesc">{sel.d}</p>
                        <div className="p3s-pseller"><Ico n="shield" s={17} /><div><b>{sel.seller}</b><small>تقييم البائع 4.9 · شحن خلال 24 ساعة</small></div></div>
                        <div className="p3s-pperks"><span><Ico n="truck" s={15} /> توصيل {sel.price >= (cfg.freeOver ?? 200) ? 'مجاني' : `${cfg.delivery ?? 12} ${cur}`}</span><span><Ico n="refresh" s={15} /> إرجاع خلال 14 يوم</span></div>
                        <div className="p3s-stepper"><div><b>الكمية</b><small>متوفر في المخزون</small></div><span><button aria-label="أقل" onClick={() => setQty(n => Math.max(1, n - 1))}><Ico n="minus" s={16} /></button><b>{qty}</b><button aria-label="أكثر" onClick={() => setQty(n => Math.min(10, n + 1))}><Ico n="plus" s={16} /></button></span></div>
                        <button className="p3s-pri p3s-full" onClick={() => { add(sel, qty); toast.show(`أُضيف ${qty} إلى السلة ✓`); setSel(null); setTab('cart'); }}><Ico n="cart" s={18} /> أضف إلى السلة · {money(sel.price * qty)} {cur}</button>
                        <button className="p3s-sec p3s-full" onClick={() => { toast.show('جاري إتمام الشراء الفوري…'); orderNow(sel); }}><Ico n="flash" s={17} /> اشترِ الآن</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

const ProdCard: React.FC<{ p: Prod; i: number; cur: string; fav: boolean; onFav: () => void; onOpen: () => void; onAdd: () => void }> = ({ p, i, cur, fav, onFav, onOpen, onAdd }) => (
    <div className="p3s-card" style={{ animationDelay: `${Math.min(i % 12, 8) * 35}ms` }} onClick={onOpen} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') onOpen(); }}>
        <span className="p3s-cimg">
            <img src={px(p.img, p.i)} alt={p.n} loading="lazy" />
            {p.old ? <em className="p3s-off">-{Math.round((1 - p.price / p.old) * 100)}%</em> : null}
            {p.badge && <em className="p3s-badge">{p.badge}</em>}
            <button aria-label="أضف إلى المفضلة" className={fav ? 'on' : ''} onClick={e => { e.stopPropagation(); onFav(); }}><Ico n="heart" s={16} filled={fav} /></button>
        </span>
        <b className="p3s-cname">{p.n}</b>
        <span className="p3s-crate"><Ico n="star" s={11} filled /> {p.r.toFixed(1)} <small>({p.rv})</small></span>
        <span className="p3s-cprice"><b>{money(p.price)} {cur}</b>{p.old ? <em>{money(p.old)}</em> : null}</span>
    </div>
);

export const P3_SHOP_SCREENS: Record<string, React.FC<ScreenProps>> = Object.fromEntries(
    Object.keys(SHOP).map(id => {
        const Comp: React.FC<ScreenProps> = props => <ShopApp {...props} cfg={SHOP[id]} />;
        return [id, Comp];
    }),
);
