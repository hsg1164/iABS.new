import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page4-classifieds.css';

const Ico = P1Icon;

/* =====================================================================
   Page 4 — Classifieds: Haraj · Aqar · OpenSooq
   Real people's ads, search, filters, detail, seller chat, post an ad.
   ===================================================================== */
type Seller = { n: string; from: string; to: string; rating: number; deals: number; since: string; verified?: boolean; replies: string };
type Spec = [string, string];
type Ad = {
    id: string; cat: string; sub: string; title: string; price: number; negotiable?: boolean; city: string; area: string;
    img: string; imgIdx: number; imgs?: [string, number][]; time: string; views: number; condition?: string;
    seller: Seller; desc: string; specs: Spec[]; featured?: boolean; mine?: boolean; brand?: string; badge?: string; year?: string;
};
type BrandCfg = {
    id: string; name: string; ar: string; tagline: string; accent: string; accentText: string; bg: string; topBg: string;
    topText: string; radius: number; cats: { k: string; icon: string }[]; quick: string[]; logoMood: 'script' | 'plain' | 'block';
    safeNote: string;
};

const SELLERS: Seller[] = [
    { n: 'عبدالله الحربي', from: '#f59e0b', to: '#b45309', rating: 4.9, deals: 34, since: '2023', verified: true, replies: 'يرد خلال دقائق' },
    { n: 'محمد الشهري', from: '#0ea5e9', to: '#1e3a8a', rating: 4.8, deals: 18, since: '2022', verified: true, replies: 'يرد خلال ساعة' },
    { n: 'نورة العتيبي', from: '#ec4899', to: '#831843', rating: 4.7, deals: 9, since: '2024', replies: 'يرد خلال 3 ساعات' },
    { n: 'فهد الدوسري', from: '#22c55e', to: '#14532d', rating: 4.6, deals: 41, since: '2021', verified: true, replies: 'يرد خلال دقائق' },
    { n: 'أم سعد', from: '#a855f7', to: '#4c1d95', rating: 5.0, deals: 6, since: '2025', replies: 'يرد خلال ساعة' },
    { n: 'خالد القحطاني', from: '#ef4444', to: '#7f1d1d', rating: 4.5, deals: 27, since: '2022', verified: true, replies: 'يرد خلال ساعة' },
    { n: 'راشد المطيري', from: '#14b8a6', to: '#134e4a', rating: 4.8, deals: 12, since: '2023', replies: 'يرد خلال ساعتين' },
    { n: 'سارة التميمي', from: '#f97316', to: '#7c2d12', rating: 4.9, deals: 5, since: '2024', replies: 'يرد خلال دقائق' },
];

const S = (i: number) => SELLERS[i % SELLERS.length];

const ADS: Ad[] = [
    /* ---------------- سيارات ---------------- */
    { id: 'h1', cat: 'سيارات', sub: 'تويوتا', title: 'تويوتا كامري 2022 نص فل · ممشى 48 ألف · صيانة الوكالة', price: 92000, negotiable: true, city: 'الرياض', area: 'حي الملقا', img: 'car', imgIdx: 0, imgs: [['car', 0], ['car', 3], ['luxcar', 1], ['car', 5]], time: 'قبل 12 دقيقة', views: 1240, condition: 'مستعمل', seller: S(0), brand: 'تويوتا', year: '2022', featured: true, badge: 'مميز', desc: 'كامري 2022 نص فل، لون أبيض لؤلؤي، ممشى 48,000 كم، صيانة دورية بالوكالة، بدون حوادث نهائياً، فحص شامل متوفر، تأمين شامل ساري حتى 2027. البيع لظروف خاصة.', specs: [['الموديل', '2022'], ['الممشى', '48,000 كم'], ['اللون', 'أبيض لؤلؤي'], ['ناقل الحركة', 'أوتوماتيك'], ['الوقود', 'بنزين'], ['الفحص', 'فحص شامل متوفر']] },
    { id: 'h2', cat: 'سيارات', sub: 'لكزس', title: 'لكزس ES 350 موديل 2023 فل كامل · بحالة الوكالة', price: 245000, city: 'جدة', area: 'حي الروضة', img: 'luxcar', imgIdx: 0, imgs: [['luxcar', 0], ['luxcar', 2], ['car', 4]], time: 'قبل ساعة', views: 860, condition: 'مستعمل', seller: S(1), brand: 'لكزس', year: '2023', featured: true, badge: 'مميز', desc: 'لكزس ES 350 موديل 2023 فل كامل، ممشى 12,000 كم فقط، فتحة سقف، كاميرات 360، شاشة كبيرة، ماركة مسجلة، ضمان الوكالة. قابل للتفاوض البسيط لجدية الشراء.', specs: [['الموديل', '2023'], ['الممشى', '12,000 كم'], ['اللون', 'أبيض'], ['الفئة', 'فل كامل'], ['الضمان', 'ضمان الوكالة'], ['الوقود', 'بنزين']] },
    { id: 'h3', cat: 'سيارات', sub: 'هيونداي', title: 'هيونداي النترا 2021 · ممشى 70 ألف · ملكة استخدام شخصي', price: 58000, negotiable: true, city: 'الدمام', area: 'حي الشاطئ', img: 'car', imgIdx: 2, imgs: [['car', 2], ['car', 1]], time: 'قبل 3 ساعات', views: 480, condition: 'مستعمل', seller: S(3), brand: 'هيونداي', year: '2021', desc: 'النترا 2021 ملكة استخدام شخصي، ممشى 70 ألف، مكيف ثلج، صيانة منتظمة، استمارة جديدة، فحص متوفر. السومة قائمة.', specs: [['الموديل', '2021'], ['الممشى', '70,000 كم'], ['اللون', 'أبيض'], ['استمارة', 'جديدة'], ['الفحص', 'متوفر']] },
    { id: 'h4', cat: 'سيارات', sub: 'تويوتا', title: 'هايلكس 2024 غمارتين · دبل · ماشية 5 آلاف كم', price: 168000, city: 'الرياض', area: 'حي الرمال', img: 'car', imgIdx: 4, imgs: [['car', 4], ['car', 6]], time: 'قبل 5 ساعات', views: 1105, condition: 'مستعمل', seller: S(5), brand: 'تويوتا', year: '2024', badge: 'عرض', desc: 'هايلكس 2024 غمارتين دبل، ماشية 5 آلاف كم، كفرات ووكالة، بدون حوادث، تأمين شامل، صيانة الوكالة.', specs: [['الموديل', '2024'], ['الممشى', '5,000 كم'], ['اللون', 'رمادي'], ['الدبل', 'نعم'], ['الفحص', 'فحص متوفر']] },
    /* ---------------- عقارات ---------------- */
    { id: 'a1', cat: 'عقارات', sub: 'فلل للبيع', title: 'فيلا شرقية فاخرة 450م · حي حطين · بناء شخصي', price: 2350000, negotiable: true, city: 'الرياض', area: 'حي حطين', img: 'villa', imgIdx: 0, imgs: [['villa', 0], ['house', 1], ['villa', 2], ['house', 4]], time: 'قبل 25 دقيقة', views: 2310, seller: S(1), featured: true, badge: 'مميز', desc: 'فيلا شرقية فاخرة مساحة 450م شارع 20م شمالي، درج داخلي + ملحق خارجي، 6 غرف نوم ماستر، صالة، مجلس رجال، ملعب، مسبح، مصعد، تشطيب فاخر، جميع الضمانات. قريبة من الخدمات.', specs: [['المساحة', '450 م²'], ['الواجهة', 'شمالية'], ['غرف النوم', '6 ماستر'], ['المجالس', 'مجلس رجال + نساء'], ['الضمانات', 'جميع الضمانات'], ['العمر', 'جديد']] },
    { id: 'a2', cat: 'عقارات', sub: 'شقق للإيجار', title: 'شقة فاخرة 3 غرف · حي الملقا · جديدة للايجار', price: 3200, city: 'الرياض', area: 'حي الملقا', img: 'apartment', imgIdx: 0, imgs: [['apartment', 0], ['bedroom', 1], ['kitchen', 0]], time: 'قبل ساعتين', views: 920, featured: true, seller: S(6), badge: 'للايجار', desc: 'شقة جديدة لم تسكن 3 غرف نوم + صالة + مطبخ راكب + 2 دورة مياه، مدخل مستقل، مواقف خاصة، قريبة من طريق الملك فهد. الإيجار سنوي شامل الخدمات.', specs: [['المساحة', '185 م²'], ['غرف النوم', '3'], ['الدور', 'الأول'], ['المطبخ', 'راكب'], ['المواقف', 'خاصة'], ['الإيجار', 'سنوي']] },
    { id: 'a3', cat: 'عقارات', sub: 'فلل للإيجار', title: 'فيلا للإيجار · حي الياسمين · مفروشة بالكامل', price: 180000, city: 'الرياض', area: 'حي الياسمين', img: 'house', imgIdx: 2, imgs: [['house', 2], ['house', 5], ['bedroom', 2]], time: 'قبل 6 ساعات', views: 740, seller: S(0), badge: 'للايجار', desc: 'فيلا مفروشة بالكامل راقية جداً، 4 ماستر + مجلس + مقلط + مسبح، مؤثثة بأثاث فاخر، عقد سنوي، قريبة من مدارس عالمية.', specs: [['المساحة', '400 م²'], ['الغرف', '4 ماستر'], ['المسبح', 'نعم'], ['التأثيث', 'كامل'], ['العقد', 'سنوي']] },
    { id: 'a4', cat: 'عقارات', sub: 'أراضي للبيع', title: 'أرض سكنية 600م · حي القيروان · زاوية شارعين', price: 1250000, city: 'الرياض', area: 'حي القيروان', img: 'map', imgIdx: 0, time: 'قبل يوم', views: 510, seller: S(3), desc: 'أرض سكنية زاوية شارعين 20م و15م، مساحة 600م، صك إلكتروني، خالية من الأخطاء، قريبة من مسجد وحديقة ومدارس.', specs: [['المساحة', '600 م²'], ['الشارع', '20م زاوية'], ['الصك', 'إلكتروني'], ['الاستخدام', 'سكني']] },
    { id: 'a5', cat: 'عقارات', sub: 'استراحات', title: 'استراحة فاخرة للإيجار اليومي · مسبح · ملعب · شمال الرياض', price: 1800, city: 'الرياض', area: 'طويق', img: 'chalet', imgIdx: 0, imgs: [['chalet', 0], ['resort', 1], ['chalet', 2]], time: 'قبل 4 ساعات', views: 1650, featured: true, seller: S(7), badge: 'يومي', desc: 'استراحة فاخرة جديدة، مسبح كبير، ملعب كرة، جلسات خارجية، مسرح، مطبخ مجهز، قسم رجال ونساء، إيجار يومي.', specs: [['الإيجار', 'يومي'], ['المسبح', 'متوفر'], ['الملعب', 'متوفر'], ['الجلسات', 'داخلية وخارجية']] },
    /* ---------------- جوالات ---------------- */
    { id: 'p1', cat: 'جوالات', sub: 'آيفون', title: 'آيفون 16 برو ماكس 256GB · جديد بالكرتون · ضمان', price: 4750, city: 'الرياض', area: 'حي العليا', img: 'iphone', imgIdx: 0, imgs: [['iphone', 0], ['iphone', 2], ['phone', 1]], time: 'قبل 8 دقائق', views: 1980, seller: S(2), featured: true, badge: 'جديد', desc: 'آيفون 16 برو ماكس 256 جيجا، لون تيتانيوم صحراوي، جديد بالكرتون لم يفتح، إصدار السعودية، ضمان الوكيل سنة كاملة.', specs: [['الموديل', '16 Pro Max'], ['المساحة', '256 GB'], ['اللون', 'تيتانيوم صحراوي'], ['الحالة', 'جديد بالكرتون'], ['الضمان', 'وكيل']] },
    { id: 'p2', cat: 'جوالات', sub: 'آيفون', title: 'آيفون 15 برو 128GB · مستعمل نظيف · البطارية 94%', price: 3650, negotiable: true, city: 'جدة', area: 'حي الحمراء', img: 'iphone', imgIdx: 3, imgs: [['iphone', 3], ['iphone', 1]], time: 'قبل 45 دقيقة', views: 760, condition: 'مستعمل', seller: S(4), desc: 'آيفون 15 برو 128 جيجا تيتانيوم طبيعي، مستعمل نظيف جداً، البطارية 94%، بدون خدوش، مع الكرتون والشاحن الأصلي.', specs: [['الموديل', '15 Pro'], ['المساحة', '128 GB'], ['البطارية', '94%'], ['الحالة', 'مستعمل نظيف']] },
    { id: 'p3', cat: 'جوالات', sub: 'سامسونج', title: 'سامسونج S25 ألترا 512GB · جديد · إصدار السعودية', price: 4899, city: 'الرياض', area: 'حي المروج', img: 'phone', imgIdx: 2, imgs: [['phone', 2], ['phone', 0]], time: 'قبل 3 ساعات', views: 690, seller: S(5), badge: 'جديد', desc: 'جالكسي S25 ألترا 512 جيجا، لون أسود تيتانيوم، جديد لم يستخدم، ضمان الوكيل سنتين، مع قلم S Pen.', specs: [['الموديل', 'S25 Ultra'], ['المساحة', '512 GB'], ['اللون', 'أسود'], ['الضمان', 'سنتان']] },
    { id: 'p4', cat: 'جوالات', sub: 'اكسسوارات', title: 'سماعة آبل إيربودز برو 2 · أصلية · بالضمان', price: 780, city: 'الدمام', area: 'حي الفيصلية', img: 'headphones', imgIdx: 1, imgs: [['headphones', 1], ['headphones', 3]], time: 'قبل 7 ساعات', views: 340, seller: S(1), desc: 'إيربودز برو الجيل الثاني أصلية 100%، sealed، ضمان الوكيل، مع الفاتورة.', specs: [['المنتج', 'AirPods Pro 2'], ['الحالة', 'جديد sealed'], ['الضمان', 'وكيل']] },
    /* ---------------- أثاث ---------------- */
    { id: 'f1', cat: 'أثاث', sub: 'كنب', title: 'طقم كنب فاخر 8 مقاعد · لون رمادي · استخدام 6 أشهر', price: 3200, negotiable: true, city: 'الرياض', area: 'حي النرجس', img: 'sofa', imgIdx: 0, imgs: [['sofa', 0], ['sofa', 2], ['furniture', 1]], time: 'قبل 20 دقيقة', views: 560, condition: 'مستعمل', seller: S(7), desc: 'طقم كنب فاخر 8 مقاعد مع طاولتين، قماش مخمل رمادي، استخدام 6 أشهر فقط، نظيف جداً، البيع بسبب السفر.', specs: [['المقاعد', '8'], ['اللون', 'رمادي'], ['القماش', 'مخمل'], ['الحالة', 'مستعمل نظيف']] },
    { id: 'f2', cat: 'أثاث', sub: 'غرف نوم', title: 'غرفة نوم كاملة خشب تايلندي · سرير كينج · دولاب 6 أبواب', price: 4500, city: 'جدة', area: 'حي السلامة', img: 'bedroom', imgIdx: 1, imgs: [['bedroom', 1], ['bedroom', 3], ['furniture', 0]], time: 'قبل 4 ساعات', views: 610, condition: 'مستعمل', seller: S(2), desc: 'غرفة نوم كاملة: سرير كينج + دولاب 6 أبواب + تسريحة + 2 كومودينة، خشب ممتاز، حالة الوكالة.', specs: [['المكونات', 'سرير + دولاب + تسريحة'], ['الخشب', 'تايلندي'], ['الحالة', 'ممتازة']] },
    { id: 'f3', cat: 'أثاث', sub: 'مطابخ', title: 'مطبخ ألماني مستعمل · 6 متر · مع الأجهزة', price: 8500, city: 'الرياض', area: 'حي العقيق', img: 'kitchen', imgIdx: 0, time: 'قبل يوم', views: 880, condition: 'مستعمل', seller: S(0), desc: 'مطبخ ألماني راكب 6 متر مع الشفاط والفرن والثلاجة، مستعمل سنتين، تفكيك وتركيب على المشتري.', specs: [['الطول', '6 متر'], ['المنشأ', 'ألمانيا'], ['الأجهزة', 'شفاط + فرن + ثلاجة']] },
    { id: 'f4', cat: 'أثاث', sub: 'سجاد', title: 'سجاد تركي فاخر 4×3 متر · جديد ولم يستخدم', price: 1250, city: 'الخبر', area: 'حي العزيزية', img: 'carpet', imgIdx: 0, time: 'قبل 9 ساعات', views: 290, seller: S(4), desc: 'سجاد تركي أصلي مقاس 4×3 متر، ألوان عصرية، جديد بالنايلون لم يستخدم.', specs: [['المقاس', '4×3 م'], ['المنشأ', 'تركيا'], ['الحالة', 'جديد']] },
    /* ---------------- أثاث/أجهزة/متنوعة ---------------- */
    { id: 'e1', cat: 'أجهزة', sub: 'لابتوب', title: 'ماك بوك برو 14 بوصة M3 Pro · 18GB · 512GB · ضمان', price: 7900, city: 'الرياض', area: 'حي الورود', img: 'laptop', imgIdx: 0, imgs: [['laptop', 0], ['laptop', 2], ['office', 1]], time: 'قبل 15 دقيقة', views: 1320, condition: 'مستعمل', seller: S(3), featured: true, badge: 'مميز', desc: 'ماك بوك برو 14 بوصة شيب M3 Pro، رام 18، هارد 512، دورة شحن 34 فقط، نظيف مثل الجديد، مع الكرتون والضمان.', specs: [['المعالج', 'Apple M3 Pro'], ['الرام', '18 GB'], ['التخزين', '512 GB SSD'], ['دورات الشحن', '34'], ['الضمان', 'ساري']] },
    { id: 'e2', cat: 'أجهزة', sub: 'كاميرات', title: 'كاميرا سوني A7 IV مع عدسة 28-70 · شتر 3 آلاف', price: 8200, negotiable: true, city: 'جدة', area: 'حي الأندلس', img: 'camera', imgIdx: 1, imgs: [['camera', 1], ['camera', 0], ['camera', 2]], time: 'قبل 2 ساعة', views: 540, condition: 'مستعمل', seller: S(1), desc: 'سوني A7 IV بودي + عدسة كت 28-70، شتر 3,200، حالتها ممتازة، مع شنطة و2 بطارية إضافية.', specs: [['الموديل', 'Sony A7 IV'], ['العدسة', '28-70mm'], ['عدد الصور', '3,200'], ['الملحقات', 'شنطة + بطاريتان']] },
    { id: 'e3', cat: 'أجهزة', sub: 'ألعاب', title: 'بلايستيشن 5 سلم مع يدتين و3 ألعاب', price: 1950, city: 'الرياض', area: 'حي الصحافة', img: 'console', imgIdx: 0, imgs: [['console', 0], ['gaming', 1], ['gaming', 2]], time: 'قبل 5 ساعات', views: 980, condition: 'مستعمل', seller: S(5), badge: 'عرض', desc: 'PS5 سلم نسخة الدسك + يدتين أصليتين + 3 ألعاب (FC 25، سبايدرمان 2، جود أوف وور)، حالة ممتازة.', specs: [['النسخة', 'Disc Slim'], ['اليدات', '2'], ['الألعاب', '3'], ['الحالة', 'ممتازة']] },
    { id: 'e4', cat: 'أجهزة', sub: 'ساعات', title: 'ساعة آبل ألترا 2 · 49mm · بحالة ممتازة', price: 2450, city: 'الرياض', area: 'حي الياسمين', img: 'watch', imgIdx: 0, imgs: [['watch', 0], ['watch', 2], ['watch', 3]], time: 'قبل 8 ساعات', views: 720, condition: 'مستعمل', seller: S(2), desc: 'آبل واتش ألترا 2، مقاس 49، لون تيتانيوم طبيعي، مع شاحن أصلي وسوار ميلاني، حالة ممتازة.', specs: [['الموديل', 'Ultra 2'], ['المقاس', '49mm'], ['الملحقات', 'شاحن + سوار']] },
    { id: 'e5', cat: 'أجهزة', sub: 'تصوير', title: 'درون DJI Mini 4 Pro · مع 3 بطاريات وحقيبة', price: 3900, city: 'أبها', area: 'حي المنسك', img: 'gaming', imgIdx: 3, imgs: [['gaming', 3], ['camera', 2]], time: 'قبل يوم', views: 410, condition: 'مستعمل', seller: S(6), desc: 'درون دي جي آي ميني 4 برو، طيران 12 مرة فقط، مع 3 بطاريات وحقيبة أصلية.', specs: [['الموديل', 'Mini 4 Pro'], ['البطاريات', '3'], ['عدد الطيران', '12']] },
    /* ---------------- متنوعة ---------------- */
    { id: 'm1', cat: 'متنوعة', sub: 'دراجات', title: 'دراجة هوائية جبلية Trek · مقاس L · نظيفة', price: 1600, city: 'الرياض', area: 'حي الربيع', img: 'bicycle', imgIdx: 0, imgs: [['bicycle', 0], ['bicycle', 1]], time: 'قبل 3 ساعات', views: 320, condition: 'مستعمل', seller: S(0), desc: 'دراجة جبلية أمريكية Trek، مقاس L، 21 سرعة، فرامل هيدروليك، استخدام خفيف.', specs: [['الماركة', 'Trek'], ['المقاس', 'L'], ['السرعات', '21']] },
    { id: 'm2', cat: 'متنوعة', sub: 'عربات أطفال', title: 'عربة أطفال Cybex · مع كرسي سيارة · 2024', price: 1850, negotiable: true, city: 'جدة', area: 'حي الشاطئ', img: 'stroller', imgIdx: 0, time: 'قبل 6 ساعات', views: 260, condition: 'مستعمل', seller: S(7), desc: 'عربة أطفال ماركة Cybex الألمانية مع كرسي السيارة، استخدام سنة واحدة، حالة ممتازة.', specs: [['الماركة', 'Cybex'], ['الملحقات', 'كرسي سيارة'], ['الحالة', 'ممتازة']] },
    { id: 'm3', cat: 'متنوعة', sub: 'طيور', title: 'زوج ببغاء جالا مع القفص والأكل', price: 2400, city: 'الرياض', area: 'حي الصفا', img: 'birds', imgIdx: 0, imgs: [['birds', 0], ['birds', 2]], time: 'قبل 10 ساعات', views: 690, seller: S(4), desc: 'زوج ببغاء جالا كوكتيل أليف، مع قفص كبير وأكلة شهرية، متعودين على اليد.', specs: [['النوع', 'جالا كوكتيل'], ['العدد', 'زوج'], ['القفص', 'كبير + الأكل']] },
    { id: 'm4', cat: 'متنوعة', sub: 'ساعات', title: 'ساعة رولكس مستعملة · أصلية بالكرتون والضمان', price: 42000, negotiable: true, city: 'الرياض', area: 'حي الملك فهد', img: 'watch', imgIdx: 4, imgs: [['watch', 4], ['watch', 1], ['jewelry', 1]], time: 'قبل يوم', views: 2140, featured: true, badge: 'مميز', seller: S(1), desc: 'ساعة فاخرة أصلية مع الكرتون والضمان الدولي، حالتها ممتازة جداً، إمكانية الفحص لدى الوكيل.', specs: [['الحالة', 'ممتازة'], ['الملحقات', 'كرتون + ضمان'], ['الفحص', 'مسموح لدى الوكيل']] },
    { id: 'm5', cat: 'متنوعة', sub: 'أزياء', title: 'فستان محتشم راقٍ · مقاس M · لبس مرة واحدة', price: 950, city: 'الرياض', area: 'حي حطين', img: 'fashion', imgIdx: 1, imgs: [['fashion', 1], ['fashion', 4]], time: 'قبل 5 ساعات', views: 380, seller: S(7), desc: 'فستان محتشم أنيق جداً، مقاس M، لبس مرة واحدة فقط بمناسبة، نظيف.', specs: [['المقاس', 'M'], ['الحالة', 'كالجديد'], ['اللون', 'رمادي مزهر']] },
    { id: 'm6', cat: 'متنوعة', sub: 'حيوانات', title: 'قطط شيرازي شيرازية · عمر شهرين · مطعمة', price: 700, city: 'الدمام', area: 'حي الفيصلية', img: 'birds', imgIdx: 1, time: 'قبل 7 ساعات', views: 540, seller: S(2), desc: 'قطط شيرازي لطيفة جداً، عمر شهرين، مطعمة ومحصنة، متعودة على الليتر بوكس.', specs: [['النوع', 'شيرازي'], ['العمر', 'شهران'], ['التطعيم', 'كامل']] },
];

/* ----- brand configs ----- */
const CFG: Record<string, BrandCfg> = {
    haraj: {
        id: 'haraj', name: 'Haraj', ar: 'حراج', tagline: 'سوقك المفتوح لكل شي', accent: '#e11d2e', accentText: '#ffffff', bg: '#f7f5f0', topBg: '#ffffff', topText: '#1c1c1e', radius: 14,
        cats: [{ k: 'الكل', icon: '✨' }, { k: 'سيارات', icon: '🚗' }, { k: 'عقارات', icon: '🏠' }, { k: 'جوالات', icon: '📱' }, { k: 'أثاث', icon: '🛋️' }, { k: 'أجهزة', icon: '💻' }, { k: 'متنوعة', icon: '📦' }],
        quick: ['سيارات', 'عقارات', 'جوالات', 'أجهزة', 'أثاث'], logoMood: 'script', safeNote: 'لا تحوّل أي مبلغ قبل معاينة السلعة. قابل البائع في مكان عام آمن.',
    },
    aqar: {
        id: 'aqar', name: 'عقار', ar: 'عقار', tagline: 'منصتك العقارية الموثوقة', accent: '#0b6be5', accentText: '#ffffff', bg: '#f3f8ff', topBg: '#ffffff', topText: '#0f2547', radius: 16,
        cats: [{ k: 'الكل', icon: '✨' }, { k: 'عقارات', icon: '🏠' }, { k: 'فلل', icon: '🏡' }, { k: 'شقق', icon: '🏢' }, { k: 'أراضي', icon: '🗺️' }, { k: 'استراحات', icon: '🌴' }],
        quick: ['عقارات'], logoMood: 'block', safeNote: 'تحقق من الصك والرخصة عبر منصة عقار قبل أي دفعة. فريق عقار جاهز لمساعدتك.',
    },
    opensooq: {
        id: 'opensooq', name: 'OpenSooq', ar: 'السوق المفتوح', tagline: 'بيع واشترِ بسهولة وأمان', accent: '#f15a24', accentText: '#ffffff', bg: '#f7f7f9', topBg: '#ffffff', topText: '#1c1c1e', radius: 14,
        cats: [{ k: 'الكل', icon: '✨' }, { k: 'سيارات', icon: '🚗' }, { k: 'عقارات', icon: '🏠' }, { k: 'جوالات', icon: '📱' }, { k: 'أجهزة', icon: '💻' }, { k: 'أثاث', icon: '🛋️' }, { k: 'متنوعة', icon: '📦' }],
        quick: ['جوالات', 'أجهزة', 'سيارات', 'متنوعة', 'أثاث'], logoMood: 'plain', safeNote: 'التقِ بالبائع في مكان عام ولا تدفع مقدماً. استخدم المحادثة داخل التطبيق.',
    },
};

const fmt = (n: number) => n.toLocaleString('en-US');
const priceLabel = (ad: Ad) => ad.cat === 'عقارات' && ad.sub.includes('إيجار') || ad.sub === 'استراحات' ? `${fmt(ad.price)} ر.س${ad.sub === 'استراحات' ? ' / اليوم' : ' / السنة'}` : `${fmt(ad.price)} ر.س`;
const CITIES = ['الرياض', 'جدة', 'الدمام', 'الخبر', 'أبها', 'المدينة المنورة'];

type Msg = { me: boolean; t: string; at: string; sys?: boolean };
type AdWithBrand = Ad;

function buildAds(brand: string): AdWithBrand[] {
    const list = ADS.map(a => ({ ...a }));
    if (brand === 'aqar') {
        const only = list.filter(a => a.cat === 'عقارات');
        return only.map(a => ({ ...a, sub: a.sub.includes('شقق') ? 'شقق' : a.sub.includes('فلل للبيع') ? 'فلل' : a.sub.includes('فلل') ? 'فلل' : a.sub.includes('أراضي') ? 'أراضي' : 'استراحات' }));
    }
    if (brand === 'opensooq') return list.filter(a => a.cat !== 'عقارات').concat(list.filter(a => a.cat === 'عقارات').slice(0, 2).map(a => ({ ...a, sub: a.sub })));
    return list;
}

const nowTime = () => new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date());

const AdCard: React.FC<{
    a: Ad;
    i: number;
    wide?: boolean;
    fav: boolean;
    onOpen: (a: Ad) => void;
    onToggleFav: (a: Ad) => void;
}> = ({ a, i, wide, fav, onOpen, onToggleFav }) => (
    <button type="button" className={`p4c-card${wide ? ' wide' : ''}`} style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }} onClick={() => onOpen(a)}>
        <span className="p4c-cimg">
            <img src={px(a.img, a.imgIdx)} alt={a.title} loading="lazy" />
            {a.badge && <em>{a.badge}</em>}
            <button type="button" aria-label="مفضلة" className={`p4c-cfav${fav ? ' on' : ''}`} onClick={e => { e.stopPropagation(); onToggleFav(a); }}><Ico n="heart" s={15} filled={fav} /></button>
        </span>
        <span className="p4c-cbody">
            <b className="p4c-cprice">{priceLabel(a)}</b>
            <b className="p4c-ctitle">{a.title}</b>
            <small className="p4c-cmeta"><Ico n="pin" s={11} /> {a.city} · {a.area}</small>
            <small className="p4c-ctime">{a.time}</small>
        </span>
    </button>
);

const ClassifiedsApp: React.FC<ScreenProps & { cfg: BrandCfg }> = React.memo(({ cfg }) => {
    const toast = useToast();
    const [ads, setAds] = useState<Ad[]>(() => buildAds(cfg.id));
    const [tab, setTab] = useState<'home' | 'cats' | 'chats' | 'me'>('home');
    const [cat, setCat] = useState('الكل');
    const [sub, setSub] = useState('الكل');
    const [q, setQ] = useState('');
    const [city, setCity] = useState('كل المدن');
    const [sort, setSort] = useState<'new' | 'cheap' | 'expensive'>('new');
    const [filters, setFilters] = useState(false);
    const [minP, setMinP] = useState(''); const [maxP, setMaxP] = useState('');
    const [citySheet, setCitySheet] = useState(false);
    const [ad, setAd] = useState<Ad | null>(null);
    const [imgI, setImgI] = useState(0);
    const [favs, setFavs] = useState<Record<string, boolean>>({});
    const [chatAd, setChatAd] = useState<Ad | null>(null);
    const [threads, setThreads] = useState<Record<string, Msg[]>>({});
    const [input, setInput] = useState('');
    const [postOpen, setPostOpen] = useState(false);
    const [pCat, setPCat] = useState('سيارات'); const [pTitle, setPTitle] = useState(''); const [pPrice, setPPrice] = useState('');
    const [pCity, setPCity] = useState('الرياض'); const [pArea, setPArea] = useState(''); const [pDesc, setPDesc] = useState('');
    const [pImg, setPImg] = useState(0);
    const [pErr, setPErr] = useState('');
    const [typing, setTyping] = useState(false);
    const [more, setMore] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const chatEnd = useRef<HTMLDivElement | null>(null);
    const replyTimer = useRef<number | null>(null);

    useEffect(() => () => { if (replyTimer.current) window.clearTimeout(replyTimer.current); }, []);
    useEffect(() => {
        let el: HTMLElement | null = chatEnd.current?.parentElement || null;
        while (el && !el.classList.contains('asp-screen')) {
            if (el.scrollHeight > el.clientHeight) { el.scrollTop = el.scrollHeight; break; }
            el = el.parentElement;
        }
    }, [threads, chatAd, typing]);

    const visible = useMemo(() => {
        let l = ads.filter(a => {
            if (cat !== 'الكل') {
                if (cfg.id === 'aqar') { if (a.cat !== 'عقارات' || a.sub !== cat) return false; }
                else if (cfg.id === 'opensooq' && cat === 'عقارات') { if (a.cat !== 'عقارات') return false; }
                else if (a.cat !== cat) return false;
            } else if (cfg.id === 'aqar' && a.cat !== 'عقارات') return false;
            if (sub !== 'الكل' && a.sub !== sub) return false;
            if (city !== 'كل المدن' && a.city !== city) return false;
            const t = q.trim();
            if (t && !`${a.title} ${a.desc} ${a.brand || ''} ${a.city} ${a.area}`.includes(t)) return false;
            if (minP && a.price < Number(minP)) return false;
            if (maxP && a.price > Number(maxP)) return false;
            return true;
        });
        if (sort === 'cheap') l = [...l].sort((a, b) => a.price - b.price);
        if (sort === 'expensive') l = [...l].sort((a, b) => b.price - a.price);
        return l;
    }, [ads, cat, sub, q, city, minP, maxP, sort, cfg.id]);

    const featured = useMemo(() => visible.filter(a => a.featured).slice(0, 6), [visible]);
    const activeFilters = (city !== 'كل المدن' ? 1 : 0) + (minP ? 1 : 0) + (maxP ? 1 : 0) + (sort !== 'new' ? 1 : 0);
    const favList = ads.filter(a => favs[a.id]);
    const mineList = ads.filter(a => a.mine);
    const chatList = Object.keys(threads).map(id => ads.find(a => a.id === id)).filter(Boolean) as Ad[];

    const openAd = (a: Ad) => { setAd(a); setImgI(0); };
    const toggleFav = (a: Ad) => {
        setFavs(f => ({ ...f, [a.id]: !f[a.id] }));
        toast.show(favs[a.id] ? 'أُزيل من المفضلة' : 'أُضيف إلى المفضلة ♥');
    };

    const shareAd = (a: Ad) => {
        const txt = `${a.title} — ${priceLabel(a)} · ${a.city}`;
        try {
            if (navigator.share) navigator.share({ title: a.title, text: txt }).catch(() => { });
            else if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(() => toast.show('تم نسخ رابط الإعلان ✓')).catch(() => toast.show('تم نسخ الإعلان ✓')); }
            else toast.show('تم نسخ الإعلان ✓');
        } catch { toast.show('تم نسخ الإعلان ✓'); }
    };

    const openChat = (a: Ad) => {
        setThreads(t => t[a.id] ? t : { ...t, [a.id]: [{ me: false, t: `أهلاً بك 👋 أنا ${a.seller.n}، الإعلان «${a.title}» متوفر. تفضل بأي استفسار.`, at: nowTime() }] });
        setChatAd(a); setInput(''); setTyping(false);
    };

    const sendMsg = (text?: string) => {
        const body = (text ?? input).trim();
        if (!body || !chatAd) return;
        const id = chatAd.id;
        setInput('');
        setThreads(t => ({ ...t, [id]: [...(t[id] || []), { me: true, t: body, at: nowTime() }] }));
        setTyping(true);
        if (replyTimer.current) window.clearTimeout(replyTimer.current);
        const replies = [
            'نعم متوفر، وحياك الله. متى يناسبك المعاينة؟',
            'السعر قابل للتفاوض البسيط لجدية الشراء 👍',
            `الموقع ${chatAd.city} · ${chatAd.area}، أقدر أرسل لك الموقع على الخريطة.`,
            'السلعة نظيفة جداً وكل شيء واضح كما في الوصف.',
            'إذا تبي صور إضافية أنا حاضر، وبالتوفيق.',
        ];
        replyTimer.current = window.setTimeout(() => {
            setTyping(false);
            setThreads(t => ({ ...t, [id]: [...(t[id] || []), { me: false, t: replies[Math.min(replies.length - 1, t[id]?.length ? t[id].filter(m => m.me).length % replies.length : 0)], at: nowTime() }] }));
        }, 1300 + Math.random() * 700);
    };

    const publish = () => {
        if (!pTitle.trim() || !pPrice.trim() || !pArea.trim() || !pDesc.trim()) { setPErr('فضلًا أكمل جميع الحقول المطلوبة'); return; }
        const priceN = Number(pPrice);
        if (!Number.isFinite(priceN) || priceN <= 0) { setPErr('أدخل سعراً صحيحاً'); return; }
        const catMap: Record<string, string> = { 'سيارات': 'سيارات', 'عقارات': 'عقارات', 'جوالات': 'جوالات', 'أثاث': 'أثاث', 'أجهزة': 'أجهزة', 'متنوعة': 'متنوعة' };
        const imgs: Record<string, [string, number][]> = { 'سيارات': [['car', pImg % 3], ['luxcar', pImg % 3], ['taxi', pImg % 4]], 'عقارات': [['villa', pImg % 3], ['house', pImg % 3], ['apartment', pImg % 3]], 'جوالات': [['iphone', pImg % 3], ['phone', pImg % 3], ['watch', pImg % 3]], 'أثاث': [['sofa', pImg % 3], ['bedroom', pImg % 3], ['furniture', pImg % 3]], 'أجهزة': [['laptop', pImg % 3], ['camera', pImg % 3], ['console', pImg % 3]], 'متنوعة': [['gaming', pImg % 3], ['books', pImg % 3], ['bicycle', pImg % 3]] };
        const newAd: Ad = {
            id: 'my-' + Date.now(), cat: catMap[pCat] || 'متنوعة', sub: 'إعلان خاص', title: pTitle.trim(), price: priceN, negotiable: true, city: pCity, area: pArea.trim(),
            img: imgs[pCat][0][0], imgIdx: imgs[pCat][0][1], imgs: imgs[pCat], time: 'الآن', views: 1, seller: { n: 'أبو سعد', from: '#f59e0b', to: '#7c2d12', rating: 5, deals: 0, since: '2026', verified: true, replies: 'يرد خلال دقائق' },
            desc: pDesc.trim(), specs: [['المدينة', pCity], ['الحي', pArea.trim()], ['الحالة', 'جديد']], mine: true, badge: 'إعلانك', condition: 'جديد',
        };
        setAds(a => [newAd, ...a]);
        setPostOpen(false); setPTitle(''); setPPrice(''); setPArea(''); setPDesc(''); setPErr(''); setTab('home'); setCat('الكل'); setSub('الكل'); setQ('');
        toast.show('تم نشر إعلانك بنجاح 🎉');
        window.setTimeout(() => openAd(newAd), 350);
    };

    const clearFilters = () => { setCity('كل المدن'); setMinP(''); setMaxP(''); setSort('new'); };

    /* ------------------------------------------------ chat screen */
    if (chatAd) {
        const msgs = threads[chatAd.id] || [];
        return (
            <div className={`aspv-page ap1 light p4c p4c--${cfg.id}`}>
                <header className="p4c-chathead">
                    <button type="button" aria-label="رجوع" onClick={() => { setChatAd(null); setTyping(false); }}><Ico n="chev-r" s={21} /></button>
                    <P1Avatar name={chatAd.seller.n[0]} from={chatAd.seller.from} to={chatAd.seller.to} size={38} />
                    <div onClick={() => { setChatAd(null); openAd(chatAd); }}><b>{chatAd.seller.n} {chatAd.seller.verified && <Ico n="verified" s={13} />}</b><small>{typing ? 'يكتب…' : chatAd.seller.replies}</small></div>
                    <button type="button" aria-label="اتصال" onClick={() => toast.show(`جاري الاتصال بـ ${chatAd.seller.n}… 📞`)}><Ico n="phone" s={19} /></button>
                </header>
                <button type="button" className="p4c-chatad" onClick={() => { setChatAd(null); openAd(chatAd); }}>
                    <img src={px(chatAd.img, chatAd.imgIdx)} alt="" />
                    <div><b>{chatAd.title}</b><small>{priceLabel(chatAd)} · {chatAd.city}</small></div>
                    <Ico n="chev-l" s={16} />
                </button>
                <div className="p4c-thread">
                    <div className="p4c-daysep">{cfg.id === 'aqar' ? 'استفسار عن عقار' : 'بدأت المحادثة'}</div>
                    {msgs.map((m, i) => (
                        <div key={i} className={`p4c-msg${m.me ? ' me' : ''}`}>
                            {!m.me && <P1Avatar name={chatAd.seller.n[0]} from={chatAd.seller.from} to={chatAd.seller.to} size={26} />}
                            <div><p>{m.t}</p><small>{m.at}</small></div>
                        </div>
                    ))}
                    {typing && <div className="p4c-msg"><P1Avatar name={chatAd.seller.n[0]} from={chatAd.seller.from} to={chatAd.seller.to} size={26} /><div className="p4c-typing"><i /><i /><i /></div></div>}
                    <div ref={chatEnd} />
                </div>
                <div className="p4c-quick">
                    {['هل السعر قابل للتفاوض؟', 'متى أقدر أشوف السلعة؟', 'آخر سعر؟', 'أرسل الموقع 📍'].map(t => <button key={t} type="button" onClick={() => sendMsg(t)}>{t}</button>)}
                </div>
                <div className="p4c-inputbar">
                    <button type="button" aria-label="إرفاق" onClick={() => toast.show('إرفاق صورة من المعرض 📷')}><Ico n="plus" s={20} /></button>
                    <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') sendMsg(); }} placeholder="اكتب رسالتك…" aria-label="رسالة" />
                    <button type="button" aria-label="إرسال" className="send" onClick={() => sendMsg()}><Ico n="send" s={18} /></button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ------------------------------------------------ ad detail screen */
    if (ad) {
        const pics = ad.imgs && ad.imgs.length ? ad.imgs : [[ad.img, ad.imgIdx] as [string, number]];
        const pic = pics[Math.min(imgI, pics.length - 1)];
        const similar = ads.filter(a => a.id !== ad.id && a.cat === ad.cat).slice(0, 4);
        return (
            <div className={`aspv-page ap1 light p4c p4c--${cfg.id}`}>
                <div className="p4c-gallery">
                    <img src={px(pic[0], pic[1])} alt={ad.title} className="p4c-gimg" key={ad.id + imgI} />
                    <div className="p4c-gshade" />
                    <button type="button" className="p4c-gbtn p4c-gback" aria-label="رجوع" onClick={() => setAd(null)}><Ico n="chev-r" s={20} /></button>
                    <div className="p4c-gact">
                        <button type="button" aria-label="مفضلة" className={favs[ad.id] ? 'on' : ''} onClick={() => toggleFav(ad)}><Ico n="heart" s={19} filled={!!favs[ad.id]} /></button>
                        <button type="button" aria-label="مشاركة" onClick={() => shareAd(ad)}><Ico n="share" s={19} /></button>
                    </div>
                    {pics.length > 1 && <span className="p4c-gcount" dir="ltr">{imgI + 1}/{pics.length}</span>}
                    {pics.length > 1 && (
                        <>
                            <button type="button" className="p4c-gnav r" aria-label="السابق" onClick={() => setImgI(i => (i - 1 + pics.length) % pics.length)}><Ico n="chev-r" s={19} /></button>
                            <button type="button" className="p4c-gnav l" aria-label="التالي" onClick={() => setImgI(i => (i + 1) % pics.length)}><Ico n="chev-l" s={19} /></button>
                            <div className="p4c-gdots">{pics.map((_, i) => <i key={i} className={imgI === i ? 'on' : ''} onClick={() => setImgI(i)} />)}</div>
                        </>
                    )}
                    {ad.badge && <span className="p4c-gbadge">{ad.badge}</span>}
                </div>
                <div className="p4c-detail">
                    <div className="p4c-dprice"><b>{priceLabel(ad)}</b>{ad.negotiable && <em>قابل للتفاوض</em>}{ad.condition && <span>{ad.condition}</span>}</div>
                    <h1>{ad.title}</h1>
                    <div className="p4c-dmeta">
                        <span><Ico n="pin" s={14} /> {ad.city} · {ad.area}</span>
                        <span><Ico n="clock" s={14} /> {ad.time}</span>
                        <span><Ico n="eye" s={14} /> {fmt(ad.views + (ad.mine ? 0 : 37))} مشاهدة</span>
                    </div>
                    <div className="p4c-specs">
                        {ad.specs.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}
                    </div>
                    <div className="p4c-desc"><h3>الوصف</h3><p>{ad.desc}</p></div>
                    <div className="p4c-seller">
                        <div className="p4c-sellerhead">
                            <P1Avatar name={ad.seller.n[0]} from={ad.seller.from} to={ad.seller.to} size={50} />
                            <div><b>{ad.seller.n} {ad.seller.verified && <span className="p4c-vf"><Ico n="verified" s={12} /> موثّق</span>}</b><small><Ico n="star" s={12} filled /> {ad.seller.rating} · {ad.seller.deals} صفقة ناجحة · عضو منذ {ad.seller.since}</small></div>
                        </div>
                        <div className="p4c-selleracts">
                            {ad.mine ? (
                                <>
                                    <button type="button" className="p4c-bigbtn ghost" onClick={() => toast.show('إحصائيات الإعلان: ' + (ad.views + 24) + ' مشاهدة · 6 مهتمين')}><Ico n="chart" s={18} /> إحصائيات الإعلان</button>
                                    <button type="button" className="p4c-bigbtn" onClick={() => { setAds(a => a.map(x => x.id === ad.id ? { ...x, price: Math.round(x.price * 0.95), negotiable: true } : x)); setAd({ ...ad, price: Math.round(ad.price * 0.95) }); toast.show('تم تخفيض السعر 5% 🔻'); }}><Ico n="tag" s={18} /> تخفيض السعر</button>
                                </>
                            ) : (
                                <>
                                    <button type="button" className="p4c-bigbtn" onClick={() => openChat(ad)}><Ico n="message" s={18} /> محادثة البائع</button>
                                    <button type="button" className="p4c-bigbtn ghost" onClick={() => toast.show(`جاري الاتصال بـ ${ad.seller.n}: 05${Math.floor(10000000 + Math.random() * 89999999)} 📞`)}><Ico n="phone" s={18} /> اتصال</button>
                                </>
                            )}
                        </div>
                        <button type="button" className="p4c-wa" onClick={() => { if (ad.mine) return toast.show('هذا إعلانك'); toast.show('جاري فتح واتساب للتواصل مع البائع 💬'); }}><span><Ico n="message" s={18} /></span> تواصل عبر واتساب <em>أسرع رد</em></button>
                    </div>
                    <div className="p4c-safety"><Ico n="shield" s={17} /><p>{cfg.safeNote}</p></div>
                    <div className="p4c-report"><button type="button" onClick={() => toast.show('تم إرسال البلاغ لفريق المراجعة 🚩')}><Ico n="flag" s={15} /> إبلاغ عن الإعلان</button><button type="button" onClick={() => toast.show('تم نسخ رابط الإعلان ✓')}><Ico n="link" s={15} /> نسخ الرابط</button></div>
                    {similar.length > 0 && (
                        <div className="p4c-similar">
                            <h3>إعلانات مشابهة</h3>
                            <div className="p4c-simrow">
                                {similar.map(s => (
                                    <button key={s.id} type="button" onClick={() => { setAd(s); setImgI(0); }}>
                                        <span><img src={px(s.img, s.imgIdx)} alt="" /></span>
                                        <b>{s.title}</b>
                                        <em>{fmt(s.price)} ر.س</em>
                                        <small>{s.city}</small>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div style={{ height: 96 }} />
                </div>
                <div className="p4c-stickybar">
                    <button type="button" className="fav" aria-label="مفضلة" onClick={() => toggleFav(ad)}><Ico n="heart" s={19} filled={!!favs[ad.id]} /></button>
                    <button type="button" className="main" onClick={() => ad.mine ? toast.show('هذا إعلانك — شاركه مع أصدقائك!') : openChat(ad)}><Ico n="message" s={18} /> {ad.mine ? 'إدارة الإعلان' : ad.cat === 'عقارات' ? 'تواصل مع المكتب' : 'تواصل مع البائع'}</button>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    const catMenuOpen = tab === 'cats';

    return (
        <div className={`aspv-page ap1 light p4c p4c--${cfg.id}`}>
            {tab === 'home' && (
                <>
                    <header className="p4c-top">
                        <div className="p4c-toprow">
                            <b className={`p4c-logo p4c-logo--${cfg.logoMood}`} dir={cfg.id === 'haraj' || cfg.id === 'opensooq' ? 'ltr' : 'rtl'}>{cfg.id === 'haraj' ? 'Haraj' : cfg.id === 'opensooq' ? <><span>Open</span><em>Sooq</em></> : 'عقار'}</b>
                            <button type="button" className="p4c-citybtn" onClick={() => setCitySheet(true)}><Ico n="pin" s={15} /> {city === 'كل المدن' ? 'كل المدن' : city} <Ico n="chev-d" s={13} /></button>
                            <button type="button" className="p4c-iconbtn" aria-label="المفضلة" onClick={() => { setTab('me'); toast.show('المفضلة: ' + favList.length + ' إعلان'); }}><Ico n="heart" s={19} />{favList.length > 0 && <i>{favList.length}</i>}</button>
                        </div>
                        <div className="p4c-search">
                            <Ico n="search" s={17} />
                            <input value={q} onChange={e => setQ(e.target.value)} placeholder={cfg.id === 'aqar' ? 'ابحث عن فيلا، شقة، أرض…' : 'ابحث عن سيارة، جوال، أثاث…'} aria-label="بحث" />
                            {q && <button type="button" aria-label="مسح" onClick={() => setQ('')}><Ico n="x" s={15} /></button>}
                            <button type="button" aria-label="بحث صوتي" onClick={() => toast.show('البحث الصوتي: تحدث الآن 🎙️')}><Ico n="mic" s={17} /></button>
                        </div>
                        <div className="p4c-chips">
                            {cfg.cats.map(c => <button type="button" key={c.k} className={cat === c.k ? 'on' : ''} onClick={() => { setCat(cat === c.k && c.k !== 'الكل' ? 'الكل' : c.k); setSub('الكل'); }}><span>{c.icon}</span>{c.k}</button>)}
                        </div>
                    </header>

                    <div className="p4c-body">
                        {cat === 'الكل' && !q && (
                            <div className="p4c-quickrow">
                                {cfg.quick.map((k, i) => (
                                    <button type="button" key={k} onClick={() => setCat(k)} style={{ animationDelay: `${i * 40}ms` }}>
                                        <span style={{ backgroundImage: `url(${px(k === 'سيارات' ? 'car' : k === 'عقارات' ? 'villa' : k === 'جوالات' ? 'iphone' : k === 'أجهزة' ? 'laptop' : k === 'أثاث' ? 'sofa' : 'gaming', i)})` }} />
                                        <b>{k}</b>
                                    </button>
                                ))}
                            </div>
                        )}

                        {cat === 'عقارات' && cfg.id === 'haraj' && (
                            <div className="p4c-subchips">
                                {['الكل', 'فلل للبيع', 'شقق للإيجار', 'فلل للإيجار', 'أراضي للبيع', 'استراحات'].map(s => <button type="button" key={s} className={sub === s ? 'on' : ''} onClick={() => setSub(s)}>{s}</button>)}
                            </div>
                        )}

                        {featured.length > 0 && cat === 'الكل' && !q && (
                            <>
                                <div className="p4c-shead"><b>إعلانات مميزة ✨</b><small>{featured.length} إعلان</small></div>
                                <div className="p4c-feat">
                                    {featured.map((a, i) => <AdCard key={a.id} a={a} i={i} wide fav={!!favs[a.id]} onOpen={openAd} onToggleFav={toggleFav} />)}
                                </div>
                            </>
                        )}

                        <div className="p4c-shead">
                            <b>{q ? `نتائج «${q}»` : cat === 'الكل' ? (cfg.id === 'aqar' ? 'أحدث العقارات' : 'أحدث الإعلانات') : cat}</b>
                            <div className="p4c-sortbtns">
                                <button type="button" onClick={() => setFilters(true)} className={activeFilters ? 'on' : ''}><Ico n="filter" s={14} /> فلترة{activeFilters ? ` (${activeFilters})` : ''}</button>
                                <button type="button" onClick={() => setSort(sort === 'new' ? 'cheap' : sort === 'cheap' ? 'expensive' : 'new')}><Ico n="sliders" s={14} /> {sort === 'new' ? 'الأحدث' : sort === 'cheap' ? 'الأقل سعراً' : 'الأعلى سعراً'}</button>
                            </div>
                        </div>

                        {visible.length > 0 ? (
                            <div className="p4c-grid">
                                {visible.map((a, i) => <AdCard key={a.id} a={a} i={i} fav={!!favs[a.id]} onOpen={openAd} onToggleFav={toggleFav} />)}
                            </div>
                        ) : (
                            <div className="p4c-empty">
                                <span><Ico n="search" s={34} /></span>
                                <b>لا توجد إعلانات مطابقة</b>
                                <p>جرّب تغيير الفلاتر أو البحث بكلمات أخرى.</p>
                                <button type="button" onClick={() => { setQ(''); setCat('الكل'); setSub('الكل'); clearFilters(); }}>مسح البحث والفلاتر</button>
                            </div>
                        )}
                        <div className="p4c-footnote">{cfg.ar} · {cfg.tagline}</div>
                    </div>
                </>
            )}

            {tab === 'cats' && (
                <div className="p4c-tabpage">
                    <header className="p4c-pagehead"><h2>الأقسام</h2><small>{cfg.ar}</small></header>
                    <div className="p4c-catgrid">
                        {cfg.cats.filter(c => c.k !== 'الكل').map((c, i) => (
                            <button type="button" key={c.k} onClick={() => { setCat(c.k); setSub('الكل'); setTab('home'); }} style={{ animationDelay: `${i * 40}ms` }}>
                                <span>{c.icon}</span><b>{c.k}</b><small>{ads.filter(a => a.cat === c.k).length} إعلان</small>
                            </button>
                        ))}
                        {cfg.id === 'aqar' && (
                            <div className="p4c-catbanner">
                                <div><b>خدمة عقار للتقييم</b><small>اعرف القيمة السوقية لعقارك مجاناً</small></div>
                                <button type="button" onClick={() => toast.show('تم إرسال طلب التقييم العقاري ✓')}>اطلب تقييماً</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {tab === 'chats' && (
                <div className="p4c-tabpage">
                    <header className="p4c-pagehead"><h2>المحادثات</h2><small>{chatList.length} محادثة</small></header>
                    {chatList.length ? (
                        <div className="p4c-chatlist">
                            {chatList.map(a => {
                                const ms = threads[a.id] || [];
                                const last = ms[ms.length - 1];
                                return (
                                    <button type="button" key={a.id} onClick={() => openChat(a)}>
                                        <P1Avatar name={a.seller.n[0]} from={a.seller.from} to={a.seller.to} size={46} />
                                        <div><b>{a.seller.n}</b><span>{last?.me ? 'أنت: ' : ''}{last?.t || ''}</span><small>{a.title} · {priceLabel(a)}</small></div>
                                        <img src={px(a.img, a.imgIdx)} alt="" />
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="p4c-empty"><span><Ico n="message" s={34} /></span><b>لا توجد محادثات بعد</b><p>تواصل مع أي بائع من صفحة الإعلان وستظهر محادثاتك هنا.</p><button type="button" onClick={() => setTab('home')}>تصفّح الإعلانات</button></div>
                    )}
                </div>
            )}

            {tab === 'me' && (
                <div className="p4c-tabpage">
                    <header className="p4c-pagehead"><h2>حسابي</h2><small>{cfg.ar}</small></header>
                    <div className="p4c-mecard">
                        <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={58} />
                        <div><b>أبو سعد <span className="p4c-vf"><Ico n="verified" s={12} /> موثّق</span></b><small>0555 123 456 · عضو منذ 2021</small></div>
                        <em>4.9 <Ico n="star" s={12} filled /></em>
                    </div>
                    <div className="p4c-mestats">
                        <div><b>{mineList.length}</b><small>إعلاناتي</small></div>
                        <div><b>{favList.length}</b><small>المفضلة</small></div>
                        <div><b>{chatList.length}</b><small>محادثات</small></div>
                        <div><b>{mineList.reduce((a, x) => a + x.views + 23, 0)}</b><small>مشاهدات</small></div>
                    </div>
                    {mineList.length > 0 && (
                        <>
                            <div className="p4c-shead"><b>إعلاناتي</b><small>{mineList.length} منشور</small></div>
                            <div className="p4c-grid">{mineList.map((a, i) => <AdCard key={a.id} a={a} i={i} />)}</div>
                        </>
                    )}
                    {favList.length > 0 && (
                        <>
                            <div className="p4c-shead"><b>المفضلة ♥</b><small>{favList.length} إعلان</small></div>
                            <div className="p4c-grid">{favList.map((a, i) => <AdCard key={a.id} a={a} i={i} />)}</div>
                        </>
                    )}
                    <div className="p4c-rows">
                        {[['plus', 'أضف إعلاناً جديداً', 'مجاناً خلال دقيقة'], ['wallet', 'المحفظة والمدفوعات', '0 ر.س'], ['shield', 'التوثيق والأمان', 'موثّق ✓'], ['bell', 'الإشعارات', 'مفعّلة'], ['settings', 'الإعدادات', ''], ['info', 'المساعدة والدعم', '']].map(([ic, t, s]) => (
                            <button type="button" key={t} onClick={() => { if (t.includes('أضف')) setPostOpen(true); else if (t.includes('المساعدة')) setHelpOpen(true); else toast.show(t + (s ? ' · ' + s : '')); }}><span><Ico n={ic} s={18} /></span><div><b>{t}</b>{s && <small>{s}</small>}</div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                    <div className="p4c-delete" style={{ display: 'none' }} />
                </div>
            )}

            <button type="button" className="p4c-fab" aria-label="أضف إعلان" onClick={() => setPostOpen(true)}><Ico n="plus" s={24} sw={2.4} /></button>

            <nav className="p4c-nav">
                <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}><Ico n="home" s={22} filled={tab === 'home'} /><span>الرئيسية</span></button>
                <button type="button" className={tab === 'cats' ? 'on' : ''} onClick={() => setTab('cats')}><Ico n="grid" s={22} filled={tab === 'cats'} /><span>الأقسام</span></button>
                <button type="button" className={tab === 'chats' ? 'on' : ''} onClick={() => setTab('chats')}><span className="p4c-chatic"><Ico n="message" s={22} filled={tab === 'chats'} />{chatList.length > 0 && <i>{chatList.length}</i>}</span><span>المحادثات</span></button>
                <button type="button" className={tab === 'me' ? 'on' : ''} onClick={() => setTab('me')}><Ico n="person" s={22} filled={tab === 'me'} /><span>حسابي</span></button>
            </nav>

            {/* city sheet */}
            {citySheet && (
                <P1Sheet title="اختر المدينة" onClose={() => setCitySheet(false)} className="ap1 light p4c-sheet">
                    <div className="p4c-sheetbody">
                        {['كل المدن', ...CITIES].map(c => (
                            <button type="button" key={c} className={`p4c-optrow${city === c ? ' on' : ''}`} onClick={() => { setCity(c); setCitySheet(false); toast.show(c === 'كل المدن' ? 'عرض كل المدن' : 'المدينة: ' + c); }}><span><Ico n="pin" s={18} /></span><b>{c}</b>{city === c && <Ico n="check" s={17} />}</button>
                        ))}
                    </div>
                </P1Sheet>
            )}

            {/* filters sheet */}
            {filters && (
                <P1Sheet title="فلترة النتائج" onClose={() => setFilters(false)} className="ap1 light p4c-sheet">
                    <div className="p4c-sheetbody">
                        <label className="p4c-field"><span>المدينة</span><select value={city} onChange={e => setCity(e.target.value)}>{['كل المدن', ...CITIES].map(c => <option key={c}>{c}</option>)}</select></label>
                        <div className="p4c-tworow">
                            <label className="p4c-field"><span>أقل سعر (ر.س)</span><input type="number" inputMode="numeric" value={minP} onChange={e => setMinP(e.target.value)} placeholder="0" /></label>
                            <label className="p4c-field"><span>أعلى سعر (ر.س)</span><input type="number" inputMode="numeric" value={maxP} onChange={e => setMaxP(e.target.value)} placeholder="غير محدود" /></label>
                        </div>
                        <div className="p4c-field"><span>الترتيب</span><div className="p4c-pills">{[['new', 'الأحدث'], ['cheap', 'الأقل سعراً'], ['expensive', 'الأعلى سعراً']].map(([k, l]) => <button type="button" key={k} className={sort === k ? 'on' : ''} onClick={() => setSort(k as typeof sort)}>{l}</button>)}</div></div>
                        <div className="p4c-filtersum">سيظهر {visible.length} إعلان</div>
                        <div className="p4c-filtactions"><button type="button" className="ghost" onClick={clearFilters}>إعادة تعيين</button><button type="button" className="main" onClick={() => setFilters(false)}>عرض النتائج</button></div>
                    </div>
                </P1Sheet>
            )}

            {/* post ad sheet */}
            {postOpen && (
                <P1Sheet title="أضف إعلانك" onClose={() => setPostOpen(false)} className="ap1 light p4c-sheet">
                    <div className="p4c-sheetbody">
                        <div className="p4c-postcats">
                            {['سيارات', 'عقارات', 'جوالات', 'أثاث', 'أجهزة', 'متنوعة'].map(c => <button type="button" key={c} className={pCat === c ? 'on' : ''} onClick={() => { setPCat(c); setPImg(0); }}>{c}</button>)}
                        </div>
                        <div className="p4c-imgpick">
                            {[0, 1, 2].map(i => {
                                const key = ({ 'سيارات': 'car', 'عقارات': 'villa', 'جوالات': 'iphone', 'أثاث': 'sofa', 'أجهزة': 'laptop', 'متنوعة': 'gaming' } as Record<string, string>)[pCat];
                                return <button type="button" key={i} className={pImg === i ? 'on' : ''} onClick={() => setPImg(i)}><img src={px(key, i)} alt="" /><span>صورة {i + 1}</span></button>;
                            })}
                        </div>
                        <label className="p4c-field"><span>عنوان الإعلان *</span><input value={pTitle} onChange={e => setPTitle(e.target.value)} placeholder="مثال: تويوتا كامري 2022 نص فل" /></label>
                        <div className="p4c-tworow">
                            <label className="p4c-field"><span>السعر (ر.س) *</span><input type="number" inputMode="numeric" value={pPrice} onChange={e => setPPrice(e.target.value)} placeholder="0" /></label>
                            <label className="p4c-field"><span>المدينة</span><select value={pCity} onChange={e => setPCity(e.target.value)}>{CITIES.map(c => <option key={c}>{c}</option>)}</select></label>
                        </div>
                        <label className="p4c-field"><span>الحي / المنطقة *</span><input value={pArea} onChange={e => setPArea(e.target.value)} placeholder="مثال: حي الملقا" /></label>
                        <label className="p4c-field"><span>الوصف *</span><textarea rows={3} value={pDesc} onChange={e => setPDesc(e.target.value)} placeholder="اكتب تفاصيل السلعة: الحالة، المواصفات، سبب البيع…" /></label>
                        {pErr && <div className="p4c-formerr">{pErr}</div>}
                        <button type="button" className="p4c-publish" onClick={publish}><Ico n="megaphone" s={17} /> نشر الإعلان مجاناً</button>
                        <small className="p4c-postnote">بالنشر أنت توافق على شروط الاستخدام وسياسة المحتوى.</small>
                    </div>
                </P1Sheet>
            )}

            {more && (
                <P1Sheet title="المزيد" onClose={() => setMore(false)} className="ap1 light p4c-sheet">
                    <div className="p4c-sheetbody"><button type="button" className="p4c-optrow" onClick={() => { setMore(false); setHelpOpen(true); }}><span><Ico n="info" s={18} /></span><b>المساعدة والدعم</b></button></div>
                </P1Sheet>
            )}

            {helpOpen && (
                <P1Sheet title="المساعدة والدعم" onClose={() => setHelpOpen(false)} className="ap1 light p4c-sheet">
                    <div className="p4c-sheetbody">
                        <div className="p4c-helphero"><span><Ico n="shield" s={26} /></span><b>كيف تحمي نفسك في {cfg.ar}؟</b><p>{cfg.safeNote}</p></div>
                        {['كيف أنشر إعلاناً؟', 'كيف أعدّل سعري؟', 'الإبلاغ عن إعلان مخالف', 'توثيق الحساب', 'التواصل مع الدعم الفني'].map(q2 => (
                            <button type="button" key={q2} className="p4c-faq" onClick={() => toast.show('تم إرسال استفسارك للدعم · سنرد خلال دقائق')}><span>{q2}</span><Ico n="chev-l" s={15} /></button>
                        ))}
                        <button type="button" className="p4c-publish" onClick={() => { setHelpOpen(false); toast.show('جاري الاتصال بالدعم 920000000 📞'); }}><Ico n="phone" s={17} /> اتصل بالدعم</button>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
}, (prev, next) => prev.app.id === next.app.id && prev.cfg.id === next.cfg.id);

export const P4_CLASSIFIEDS_SCREENS: Record<string, React.FC<ScreenProps>> = {
    haraj: p => <ClassifiedsApp {...p} cfg={CFG.haraj} />,
    aqar: p => <ClassifiedsApp {...p} cfg={CFG.aqar} />,
    opensooq: p => <ClassifiedsApp {...p} cfg={CFG.opensooq} />,
};
