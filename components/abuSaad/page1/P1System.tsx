import React, { useEffect, useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Avatar, P1Sheet, P1Switch, P1Seg, useToast, useNow, rFmt, ph } from './P1Kit';
import './page1-system.css';

/* =====================================================================
   APP STORE — اليوم • الألعاب • التطبيقات • Arcade • بحث
   ===================================================================== */
type AppInfo = { f: string; n: string; sub: string; dev: string; cat: string; rating: string; count: string; size: string; age: string; rank: string; desc: string; ver: string; news: string; iap?: boolean };
const APPINFO: Record<string, AppInfo> = {
    tawakkalna: { f: 'tawakkalna', n: 'توكلنا', sub: 'الهوية الرقمية والخدمات الحكومية', dev: 'سدايا', cat: 'أدوات مساعدة', rating: '4.6', count: '1.4 مليون تقييم', size: '182.4 م.ب', age: '+4', rank: 'رقم 1 في الأدوات', ver: '6.4.2', desc: 'تطبيق توكلنا هو منصتك الرقمية الموحدة للخدمات الحكومية في المملكة. أظهر الهوية الرقمية، وتابع تصاريحك الصحية، واحجز المواعيد، واستفد من خدمات أكثر من 250 جهة حكومية بضغطة واحدة.', news: 'تحسينات في أداء الهوية الرقمية وإضافة خدمات جديدة للعائلات.' },
    absher: { f: 'absher', n: 'أبشر أفراد', sub: 'خدمات الأحوال والمرور والجوازات', dev: 'وزارة الداخلية', cat: 'أدوات مساعدة', rating: '4.4', count: '980 ألف تقييم', size: '96.2 م.ب', age: '+4', rank: 'رقم 2 في الأدوات', ver: '9.2.1', desc: 'منصة أبشر أفراد تقدم لك خدمات الأحوال المدنية والجوازات والمرور والتأمين وغيرها إلكترونياً على مدار الساعة. أنجز معاملاتك الحكومية بسهولة وأمان من هاتفك دون الحاجة لزيارة الفروع.', news: 'دعم إصدار وتجديد الهوية الرقمية وإضافة إشعارات المعاملات.' },
    stcpay: { f: 'stcpay', n: 'stc pay', sub: 'محفظة رقمية وتحويلات فورية', dev: 'stc pay', cat: 'مالية', rating: '4.7', count: '1.1 مليون تقييم', size: '142.8 م.ب', age: '+13', rank: 'رقم 1 في المالية', ver: '8.7.0', desc: 'محفظتك الرقمية من stc pay: أرسل واستقبل الأموال فوراً، وادفع عبر رمز QR، واشترِ بطاقات الألعاب، وحوّل الأموال دولياً. بطاقة stc pay الرقمية تقبلها كل المتاجر في المملكة.', news: 'إضافة التحويلات الدولية الفورية وتحسين تجربة البطاقة الرقمية.' },
    jahez: { f: 'jahez', n: 'جاهز', sub: 'توصيل الطعام والمقاضي', dev: 'شركة جاهز الدولية', cat: 'طعام وشراب', rating: '4.3', count: '420 ألف تقييم', size: '214.6 م.ب', age: '+4', rank: 'رقم 2 في الطعام', ver: '5.1.3', desc: 'جاهز هي منصة التوصيل السعودية التي تأخذك إلى أشهى المطاعم والبقالات في مدينتك. تصفح آلاف المطاعم، تابع طلبك لحظة بلحظة، واستمتع بعروض حصرية يومياً.', news: 'تتبع مباشر للمندوب وتحسين اقتراحات المطاعم.' },
    hungerstation: { f: 'hungerstation', n: 'HungerStation', sub: 'توصيل الطعام والبقالة', dev: 'HungerStation', cat: 'طعام وشراب', rating: '4.4', count: '610 ألف تقييم', size: '198.2 م.ب', age: '+4', rank: 'رقم 1 في الطعام', ver: '14.3.0', desc: 'منصة هنقرستيشن الأكبر في الشرق الأوسط لتوصيل الطعام والمقاضي. اطلب من أكثر من 30 ألف مطعم ومتجر، واستفد من خدمة هنقر ستيشن مارت للتوصيل السريع.', news: 'خدمة البقالة السريعة وصلت إلى مدن جديدة.' },
    keeta: { f: 'keeta', n: 'Keeta', sub: 'توصيل أسرع لعبتك', dev: 'Keeta', cat: 'طعام وشراب', rating: '4.5', count: '260 ألف تقييم', size: '96.4 م.ب', age: '+4', rank: 'رقم 3 في الطعام', ver: '3.2.0', desc: 'كيتا هي تطبيق التوصيل الجديد في السعودية، بأداء سريع وأسعار منافسة. اطلب طعامك وقهوتك ومستلزماتك اليومية ووصّلها في أسرع وقت.', news: 'توسع في الرياض وجدة والدمام مع عروض توصيل مجاني.' },
    noon: { f: 'noon', n: 'نون', sub: 'تسوق كل ما تحتاجه', dev: 'noon', cat: 'تسوق', rating: '4.2', count: '540 ألف تقييم', size: '246.8 م.ب', age: '+4', rank: 'رقم 1 في التسوق', ver: '9.8.1', desc: 'تسوّق ملايين المنتجات من الإلكترونيات والأزياء والمنزل والجمال. توصيل سريع في نفس اليوم داخل الرياض وجدة، وإرجاع مجاني خلال 15 يوماً.', news: 'عروض يومية جديدة وتوصيل أسرع للطلبات داخل الرياض.' },
    salla: { f: 'salla', n: 'سلة', sub: 'أنشئ متجرك الإلكتروني', dev: 'سلة', cat: 'أعمال', rating: '4.6', count: '74 ألف تقييم', size: '78.3 م.ب', age: '+4', rank: 'رقم 1 في الأعمال', ver: '4.9.4', desc: 'سلة منصة سعودية تتيح لك إطلاق متجر إلكتروني احترافي في دقائق، مع الدفع الإلكتروني والشحن والإعلانات والتقارير. انضم لأكثر من 50 ألف تاجر سعودي.', news: 'تصميم قوالب متجر جديدة وأدوات ذكاء اصطناعي لكتابة الوصف.' },
    tamara: { f: 'tamara', n: 'تمارا', sub: 'قسّط مشترياتك بدون فوائد', dev: 'تمارا', cat: 'مالية', rating: '4.4', count: '230 ألف تقييم', size: '88.1 م.ب', age: '+18', rank: 'رقم 2 في المالية', ver: '6.0.2', desc: 'قم بتقسيم مشترياتك إلى 4 دفعات بدون فوائد أو رسوم، أو اختر التقسيط على عدة أشهر. تمارا مقبولة لدى آلاف المتاجر في المملكة.', news: 'أضف بطاقاتك لمتابعة الأقساط بسهولة.' },
    tabby: { f: 'tabby', n: 'تابي', sub: 'اشترِ الآن وادفع لاحقاً', dev: 'Tabby', cat: 'مالية', rating: '4.3', count: '190 ألف تقييم', size: '84.7 م.ب', age: '+18', rank: 'رقم 3 في المالية', ver: '5.3.1', desc: 'مع تابي يمكنك الشراء الآن والدفع على 4 دفعات بدون فوائد، أو تحويل أي متجر إلى تابي. تسوّق من تطبيق تابي واكتشف أفضل العروض.', news: 'محفظة تابي أصبحت متاحة في جميع أنحاء المملكة.' },
    haraj: { f: 'haraj', n: 'حراج', sub: 'بيع واشترِ بثقة', dev: 'حراج', cat: 'تسوق', rating: '4.4', count: '480 ألف تقييم', size: '102.3 م.ب', age: '+4', rank: 'رقم 2 في التسوق', ver: '7.2.0', desc: 'حراج هو سوقك المفتوح في السعودية لبيع وشراء السيارات والعقارات والأجهزة والأثاث وكل ما يخطر ببالك. آلاف الإعلانات الجديدة يومياً بخيارات تواصل آمنة.', news: 'تصميم جديد للإعلانات وتحسين البحث بالموقع الجغرافي.' },
    aqar: { f: 'aqar', n: 'عقار', sub: 'للعقارات والوساطة', dev: 'السوق المفتوح', cat: 'تسوق', rating: '4.2', count: '120 ألف تقييم', size: '64.1 م.ب', age: '+4', rank: 'رقم 3 في التسوق', ver: '3.8.1', desc: 'عقار هو تطبيق العقارات الأول في المملكة، يربطك بوسطاء عقاريين موثوقين لبيع وإيجار الشقق والأراضي والفلل في جميع المدن.', news: 'إضافة تقييم المباني وخدمة إدارة العقارات للمالكين.' },
    alrajhi: { f: 'alrajhi', n: 'الراجحي موبايل', sub: 'الخدمات المصرفية الشاملة', dev: 'مصرف الراجحي', cat: 'مالية', rating: '4.5', count: '790 ألف تقييم', size: '168.2 م.ب', age: '+4', rank: 'رقم 1 في المالية', ver: '5.6.0', desc: 'أدر أموالك وحوّل واستقبل فوراً، وادفع الفواتير، واستثمر في الأسهم والتمويل العقاري من تطبيق الراجحي. خدمة آمنة تعمل على مدار الساعة.', news: 'تحويلات فورية أسرع وتحسين بصمة الدخول.' },
    snb: { f: 'snb', n: 'الأهلي موبايل', sub: 'الخدمات المصرفية للأفراد', dev: 'البنك الأهلي السعودي', cat: 'مالية', rating: '4.3', count: '420 ألف تقييم', size: '156.9 م.ب', age: '+4', rank: 'رقم 4 في المالية', ver: '6.1.2', desc: 'تطبيق الأهلي موبايل يقدم خدمات البنك الأهلي السعودي للأفراد: الحوالات، البطاقات، التمويل، الاستثمار وإدارة الحسابات بسهولة وأمان.', news: 'مزايا جديدة للبطاقات الرقمية والتحويلات الفورية.' },
    flynas: { f: 'flynas', n: 'طيران ناس', sub: 'رحلات داخلية ودولية', dev: 'طيران ناس', cat: 'سفر', rating: '4.1', count: '190 ألف تقييم', size: '132.5 م.ب', age: '+4', rank: 'رقم 1 في السفر', ver: '8.4.0', desc: 'احجز رحلتك مع طيران ناس، واستعرض بطاقة الصعود إلكترونياً، واختر مقعدك ووجبتك. رحلات مباشرة من مطارات المملكة إلى أكثر من 70 وجهة.', news: 'وجهات جديدة إلى العلا وأبها وتوسعة الرحلات الدولية.' },
    saudia: { f: 'saudia', n: 'الخطوط السعودية', sub: 'حجز الرحلات والولاء', dev: 'الخطوط الجوية السعودية', cat: 'سفر', rating: '4.0', count: '160 ألف تقييم', size: '148.0 م.ب', age: '+4', rank: 'رقم 2 في السفر', ver: '7.9.2', desc: 'أهلاً بك في عالم الخطوط السعودية: احجز رحلاتك، أدر أميالك ومكافآت الفرسان، واختر وجباتك ومقعدك، وتابع رحلتك في الوقت الفعلي.', news: 'تجربة صعود إلكترونية جديدة وتتبع الأمتعة.' },
    careem: { f: 'careem', n: 'كريم', sub: 'مشاوير وتوصيل', dev: 'Careem', cat: 'سفر', rating: '4.2', count: '380 ألف تقييم', size: '172.6 م.ب', age: '+4', rank: 'رقم 2 في النقل', ver: '12.1.0', desc: 'احجز سيارتك عبر كريم وتنقل بسهولة داخل المدن السعودية، واطلب توصيل الطلبات والمقاضي عبر كريم إكسبرس.', news: 'أسعار أوضح ومزايا أمان جديدة للمشاوير الليلية.' },
    marsool: { f: 'marsool', n: 'مرسول', sub: 'توصيل الطلبات بسرعة', dev: 'مرسول', cat: 'طعام وشراب', rating: '4.1', count: '150 ألف تقييم', size: '94.3 م.ب', age: '+4', rank: 'رقم 3 في النقل', ver: '4.2.1', desc: 'مرسول هو تطبيق التوصيل السريع الذي يربطك بالمطاعم والمتاجر والمندوبين لتنفيذ طلباتك بأسرع وقت وأفضل سعر.', news: 'خدمة توصيل الطرود بين المدن أصبحت متاحة.' },
    opensooq: { f: 'opensooq', n: 'السوق المفتوح', sub: 'إعلانات مبوبة ومحادثات', dev: 'OpenSooq', cat: 'تسوق', rating: '4.1', count: '210 ألف تقييم', size: '72.8 م.ب', age: '+4', rank: 'رقم 4 في التسوق', ver: '6.6.0', desc: 'بيع واشترِ كل شيء عبر السوق المفتوح: سيارات، عقارات، هواتف، أثاث ووظائف، مع محادثات آمنة داخل التطبيق.', news: 'بحث أذكى وإعلانات مميزة.' },
    anghami: { f: 'anghami', n: 'أنغامي', sub: 'موسيقى عربية بلا حدود', dev: 'Anghami', cat: 'موسيقى', rating: '4.2', count: '340 ألف تقييم', size: '118.4 م.ب', age: '+12', rank: 'رقم 1 في الموسيقى', ver: '9.5.1', desc: 'استمع إلى ملايين الأغاني العربية والعالمية عبر أنغامي، مع قوائم تشغيل حسب مزاجك وبودكاست وترجمة الكلمات.', news: 'جودة صوت عالية للمشتركين وقوائم ذكية.' },
    whatsapp: { f: 'whatsapp', n: 'واتساب', sub: 'مراسلة ومكالمات مشفرة', dev: 'WhatsApp Inc.', cat: 'تواصل اجتماعي', rating: '4.6', count: '2.1 مليون تقييم', size: '142.0 م.ب', age: '+12', rank: 'رقم 1 في التواصل', ver: '26.1.0', desc: 'تواصل مع عائلتك وأصدقائك بمراسلات ومكالمات صوتية ومرئية مشفرة، وأنشئ مجموعات، وشارك الصور والملفات.', news: 'تحديث التصميم واستجابة أسرع في المكالمات.' },
    snapchat: { f: 'snapchat', n: 'Snapchat', sub: 'دردش وشارك اللحظات', dev: 'Snap Inc.', cat: 'تواصل اجتماعي', rating: '4.4', count: '1.8 مليون تقييم', size: '186.5 م.ب', age: '+12', rank: 'رقم 2 في التواصل', ver: '13.8.0', desc: 'شارك لحظاتك اليومية مع أصدقائك عبر السنابات، وتحدث في الدردشة، وتابع المحتوى من المجتمعات والقصص.', news: 'أدوات تحرير جديدة وسنابات أطول.' },
    tiktok: { f: 'tiktok', n: 'TikTok', sub: 'فيديوهات قصيرة وقوية', dev: 'TikTok Pte. Ltd.', cat: 'ترفيه', rating: '4.5', count: '2.6 مليون تقييم', size: '242.0 م.ب', age: '+12', rank: 'رقم 1 في الترفيه', ver: '27.2.0', desc: 'اكتشف فيديوهات قصيرة ممتعة ومتنوعة من مختلف أنحاء العالم، وتابع المبدعين، وشارك إبداعك في مقاطع قصيرة.', news: 'محرر فيديو أقوى وتحسينات في خاصية البث المباشر.' },
    instagram: { f: 'instagram', n: 'Instagram', sub: 'صور وقصص وريلز', dev: 'Meta Platforms, Inc.', cat: 'تواصل اجتماعي', rating: '4.5', count: '2.4 مليون تقييم', size: '212.3 م.ب', age: '+12', rank: 'رقم 3 في التواصل', ver: '352.0', desc: 'شارك صورك وقصصك وريلز مع أصدقائك ومعجبيك، وتابع حساباتك المفضلة في السعودية والعالم.', news: 'تحسينات في الريلز والدردشات الجماعية.' },
};
const AS_STORIES = [
    { id: 's1', tag: 'قصة الغلاف', t: 'تطبيقات سعودية غيّرت يومنا', sub: 'من المشوار إلى المعاملة الحكومية… قصص نجاح محلية', f: 'riyadh-night', body: ['قبل بضع سنوات فقط كنا نقف في الطوابير لإنجاز المعاملات، ونبحث عن سياراتنا في الشوارع. اليوم صارت هذه المهام كلها في تطبيق واحد.', 'توكلنا وأبشر قرّبا الخدمات الحكومية من كل مواطن ومقيم، وجاهز وكيتا غيّرا شكل توصيل الطعام، وتمارا وتابي أعادا تعريف التسوق الذكي.', 'في هذه القصة نستعرض أبرز التطبيقات السعودية التي أصبحت جزءاً من روتيننا اليومي، وكيف بدأت وكيف وصلت.'] },
    { id: 's2', tag: 'الإنتاجية', t: 'كيف تحوّل هاتفك إلى مكتب ذكي؟', sub: 'أدوات سعودية وعالمية تصنع الفرق في يومك', f: 'olaya', body: ['مكتبك كله أصبح في جيبك: ملاحظات، تذكيرات، تقويم، واجتماعات عبر الفيديو.', 'نستعرض في هذه القصة طريقة عملية لترتيب يومك، من صباح الخير حتى إغلاق الحاسب.'] },
    { id: 's3', tag: 'السفر', t: 'رحلة العلا: دليلك الكامل', sub: 'الحِجر ومرايا وجبل الفيل… تجربة لا تفوّت', f: 'ulra', body: ['العلا وجهة تجمع بين حضارات عمرها آلاف السنين وتجارب عصرية فاخرة.', 'ابدأ بجولة الحِجر صباحاً، ثم مساء في مرايا، واختم بقهوة عربية في البلدة القديمة.'] },
    { id: 's4', tag: 'ثقافة', t: 'القهوة السعودية… من المجلس إلى العالم', sub: 'حكاية الهيل والفنجان', f: 'coffee', body: ['القهوة السعودية ليست مشروباً فحسب، بل رمز للكرم والضيافة.', 'تعرّف على أنواع البن وأسرار التحضير التقليدي التي تتناقلها الأجيال.'] },
];
const AS_GAMES = [
    { id: 'g1', n: 'Drift Riyadh', sub: 'سباق سيارات', c1: '#2b1a12', c2: '#ff7a1a', ic: 'chart', desc: 'انطلق في شوارع الرياض الليلية وسجّل أسرع لفة، مع تحديات أسبوعية أونلاين.' },
    { id: 'g2', n: 'Desert Legends', sub: 'أكشن ومغامرة', c1: '#3a2410', c2: '#e0a030', ic: 'flag', desc: 'مغامرة في جزيرة العرب القديمة، استكشف الآثار وجمّع الكنوز النادرة.' },
    { id: 'g3', n: 'Puzzle Oasis', sub: 'ألغاز', c1: '#0f2f3a', c2: '#2bc4d8', ic: 'grid', desc: 'أكثر من 2000 مرحلة ألغاز بأشكال الواحة، لعبة هادئة تناسب جميع الأعمار.' },
    { id: 'g4', n: 'Goal Star 26', sub: 'رياضة', c1: '#0f3a22', c2: '#34c759', ic: 'star', desc: 'قُد فريقك المفضل في الدوري السعودي إلى اللقب، وابنِ نادي أحلامك.' },
    { id: 'g5', n: 'Cube Dash', sub: 'أركيد سريع', c1: '#2a1740', c2: '#bf5af2', ic: 'games', desc: 'لعبة سرعة بسيطة لكنها إدمانية، اجتز العقبات وتصدّر قائمة الأصدقاء.' },
    { id: 'g6', n: 'Kingdom Build', sub: 'استراتيجية', c1: '#1a2440', c2: '#5e5ce6', ic: 'home', desc: 'ابنِ مملكتك الصحراوية وأدر مواردك وحالف القبائل.' },
];
const AS_ARCADE = [
    { id: 'ar1', n: 'NBA 2K26 Arcade', sub: 'رياضة', c1: '#1a1a1a', c2: '#c0563e' }, { id: 'ar2', n: 'Sneaky Sasquatch', sub: 'مغامرة', c1: '#2f5a1a', c2: '#8ac34e' },
    { id: 'ar3', n: 'Alto’s Odyssey', sub: 'أركيد', c1: '#3a2140', c2: '#ff7a9c' }, { id: 'ar4', n: 'Crossy Road Castle', sub: 'عائلي', c1: '#143a52', c2: '#5ac8fa' },
];
const ARCADE_INFO = (g: typeof AS_ARCADE[number]): AppInfo => ({ f: '', n: g.n, sub: g.sub, dev: 'Apple Arcade', cat: 'ألعاب', rating: '4.7', count: '82 ألف تقييم', size: '642 م.ب', age: '+9', rank: 'Arcade', ver: '2.0', desc: 'لعبة حصرية ضمن Apple Arcade بدون إعلانات وبدون مشتريات داخل التطبيق. استمتع بها على iPhone وiPad وMac وApple TV.', news: 'محتوى جديد ومستويات إضافية.' });

const AppStoreApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'today' | 'games' | 'apps' | 'arcade' | 'search'>('today');
    const [sel, setSel] = useState<AppInfo | null>(null);
    const [selKey, setSelKey] = useState('');
    const [story, setStory] = useState<typeof AS_STORIES[number] | null>(null);
    const [q, setQ] = useState('');
    const [installed, setInstalled] = useState<Record<string, boolean>>({ whatsapp: true, snapchat: true, tiktok: true, instagram: true, absher: true, tawakkalna: true, alrajhi: true });
    const [busy, setBusy] = useState<string | null>(null);
    const [chip, setChip] = useState('ما الجديد');
    const toast = useToast();
    const install = (f: string) => {
        if (!f || installed[f] || busy) return;
        setBusy(f); setTimeout(() => { setInstalled(v => ({ ...v, [f]: true })); setBusy(null); toast.show('تم تثبيت التطبيق'); }, 1000);
    };
    const openApp = (key: string, info: AppInfo) => { setSel(info); setSelKey(key); };
    const ac = (f: string, n: string, sub: string, rating: string, onOpen: () => void) => (
        <div key={f} className="ap1-as-row">
            <button className="ap1-as-rowmain" onClick={onOpen}><img className="ap1-as-icon sm" src={`abu-saad/apps/${f}.jpg`} alt="" /><div><b>{n}</b><small>{sub}</small></div></button>
            <span className="ap1-as-rating num ltr"><P1Icon n="star" s={10} filled /> {rating}</span>
            <button className={`ap1-as-get${installed[f] ? ' is-open' : ''}${busy === f ? ' is-busy' : ''}`} onClick={() => { if (installed[f]) { openApp(f, APPINFO[f]); } else install(f); }}>{installed[f] ? 'فتح' : busy === f ? '•••' : 'احصل'}</button>
        </div>
    );
    const rowsFor = (keys: string[]) => keys.map(k => ac(k, APPINFO[k].n, APPINFO[k].sub, APPINFO[k].rating, () => openApp(k, APPINFO[k])));
    const searchKeys = (q.trim() ? Object.keys(APPINFO).filter(k => (APPINFO[k].n + APPINFO[k].sub + APPINFO[k].cat).includes(q.trim())) : ['tawakkalna', 'absher', 'jahez', 'keeta', 'noon', 'stcpay']);

    return (
        <div className="aspv-page ap1 light ap1-as">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <div>
                    {tab === 'today' && <span className="ap1-date">{rFmt(now, { weekday: 'long', day: 'numeric', month: 'long' })}</span>}
                    <h1 className="ap1-h1">{tab === 'today' ? 'اليوم' : tab === 'games' ? 'الألعاب' : tab === 'apps' ? 'التطبيقات' : tab === 'arcade' ? 'Arcade' : 'بحث'}</h1>
                </div>
                <div className="ap1-head-tools">
                    {tab !== 'search' && <button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button>}
                    <P1Avatar name="أ" from="#ffb347" to="#ff6a3d" size={34} />
                </div>
            </div>

            {tab === 'today' && (
                <div className="ap1-as-today">
                    <button className="ap1-as-hero" onClick={() => setStory(AS_STORIES[0])}>
                        <img src={ph(AS_STORIES[0].f)} alt="" />
                        <div className="ap1-as-hero-grad" />
                        <div className="ap1-as-herotxt"><small>{AS_STORIES[0].tag}</small><h2>{AS_STORIES[0].t}</h2><p>{AS_STORIES[0].sub}</p><span className="ap1-as-readbtn">اقرأ القصة</span></div>
                    </button>
                    <div className="ap1-as-sechead"><b>قصص مختارة</b><span>عرض الكل</span></div>
                    <div className="ap1-as-stories">
                        {AS_STORIES.slice(1).map(s => (
                            <button key={s.id} className="ap1-as-story" onClick={() => setStory(s)}><img src={ph(s.f)} alt="" loading="lazy" /><div className="ap1-as-storygrad" /><div className="ap1-as-storytxt"><small>{s.tag}</small><b>{s.t}</b><p>{s.sub}</p></div></button>
                        ))}
                    </div>
                    <div className="ap1-as-sechead"><b>التطبيقات المميزة</b><span>مختارة لك</span></div>
                    <div className="ap1-as-group">{rowsFor(['tawakkalna', 'jahez', 'stcpay'])}</div>
                    <div className="ap1-as-collection">
                        <div><small>قائمة مختارة</small><b>تطبيقات سعودية تستحق التجربة</b><p>من الخدمات الحكومية إلى التوصيل والتسوق… تطبيقات صنعت في المملكة.</p></div>
                        <div className="ap1-as-coll-icons">{[['tawakkalna', 'tawakkalna'], ['jahez', 'jahez'], ['keeta', 'keeta'], ['salla', 'salla'], ['tamara', 'tamara']].map(([id, f]) => <button key={id} onClick={() => openApp(id, APPINFO[id])}><img src={`abu-saad/apps/${f}.jpg`} alt={APPINFO[id].n} /></button>)}</div>
                    </div>
                    <div className="ap1-as-sechead"><b>الأكثر طلباً</b><span>هذا الأسبوع</span></div>
                    <div className="ap1-as-group">{rowsFor(['keeta', 'tamara', 'tabby', 'noon'])}</div>
                    <div className="ap1-as-end">شكراً لتصفحك App Store</div>
                </div>
            )}

            {tab === 'games' && (
                <div className="ap1-as-games">
                    <div className="ap1-chips">{['ما الجديد', 'الأكثر تنزيلاً', 'سباق', 'ألغاز', 'رياضة', 'استراتيجية'].map(c => <button key={c} className={`ap1-chip${chip === c ? ' is-on' : ''}`} onClick={() => setChip(c)}>{c}</button>)}</div>
                    <button className="ap1-as-gamefeat" onClick={() => { setSel({ ...ARCADE_INFO({ id: 'g', n: AS_GAMES[0].n, sub: AS_GAMES[0].sub, c1: '', c2: '' }), desc: AS_GAMES[0].desc }); setSelKey('Drift Riyadh'); }}>
                        <div className="ap1-as-gamefeat-art" style={{ background: `linear-gradient(135deg, ${AS_GAMES[0].c1}, ${AS_GAMES[0].c2})` }}><P1Icon n="games" s={46} /></div>
                        <div><small>لعبة الأسبوع</small><b>{AS_GAMES[0].n}</b><p>{AS_GAMES[0].desc}</p></div>
                    </button>
                    <div className="ap1-as-sechead"><b>ألعاب نحبها</b><span>المزيد</span></div>
                    <div className="ap1-as-gamerow">
                        {AS_GAMES.slice(0, 5).map(g => (
                            <button key={g.id} className="ap1-as-gamecard" onClick={() => { setSel({ ...ARCADE_INFO({ id: g.id, n: g.n, sub: g.sub, c1: g.c1, c2: g.c2 }), desc: g.desc }); setSelKey(g.id); }}>
                                <div className="ap1-as-gameart" style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}><P1Icon n={g.ic} s={34} /><i>{g.sub}</i></div>
                                <b>{g.n}</b><small>{g.sub}</small>
                                <span className="ap1-as-get sm">احصل</span>
                            </button>
                        ))}
                    </div>
                    <div className="ap1-as-sechead"><b>أفضل الألعاب الجديدة</b></div>
                    <div className="ap1-as-group">
                        {AS_GAMES.map(g => (
                            <div key={g.id} className="ap1-as-row">
                                <button className="ap1-as-rowmain" onClick={() => { setSel({ ...ARCADE_INFO({ id: g.id, n: g.n, sub: g.sub, c1: g.c1, c2: g.c2 }), desc: g.desc }); setSelKey(g.id); }}><span className="ap1-as-gameicon" style={{ background: `linear-gradient(135deg, ${g.c1}, ${g.c2})` }}><P1Icon n={g.ic} s={20} /></span><div><b>{g.n}</b><small>{g.sub} · شراء داخل التطبيق</small></div></button>
                                <button className="ap1-as-get" onClick={() => toast.show('تم بدء تنزيل اللعبة')}>احصل</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'apps' && (
                <div className="ap1-as-apps">
                    <div className="ap1-chips">{['اكتشف', 'أعمال', 'مالية', 'طعام', 'سفر', 'تسوق', 'تواصل'].map(c => <button key={c} className={`ap1-chip${chip === c ? ' is-on' : ''}`} onClick={() => setChip(c)}>{c}</button>)}</div>
                    {[{ t: 'ابدأ من هنا', s: 'أساسيات كل هاتف', ks: ['whatsapp', 'snapchat', 'tiktok', 'instagram'] },
                      { t: 'تطبيقات جديدة', s: 'وصلت حديثاً', ks: ['keeta', 'salla', 'tamara', 'tabby'] },
                      { t: 'طعام وتوصيل', s: 'أشهى الوجبات في مدينتك', ks: ['hungerstation', 'jahez', 'marsool'] },
                      { t: 'سفر متكامل', s: 'رحلات إلى كل الوجهات', ks: ['flynas', 'saudia', 'careem'] }].map(sec => (
                        <React.Fragment key={sec.t}>
                            <div className="ap1-as-sechead"><b>{sec.t}</b><span>{sec.s}</span></div>
                            <div className="ap1-as-group">{rowsFor(sec.ks)}</div>
                        </React.Fragment>
                    ))}
                    <div className="ap1-as-sechead"><b>مجموعات</b></div>
                    <div className="ap1-as-collgrid">
                        {[['الرياض في جيبك', 'riyadh-night', 'خرائط • مطاعم • ترفيه'], ['جاهز للرحلة', 'ulra', 'طيران • فنادق • جولات'], ['يوم مليء بالإنجاز', 'olaya', 'إنتاجية • ملاحظات • اجتماعات'], ['بيت أجمل', 'diriyah', 'ديكور • تسوق • أثاث']].map(([t, f, s]) => (
                            <button key={t} className="ap1-as-collcard" onClick={() => toast.show(`مجموعة «${t}» — ${s}`)}><img src={ph(f)} alt="" loading="lazy" /><div><small>{s}</small><b>{t}</b></div></button>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'arcade' && (
                <div className="ap1-as-arcade">
                    <div className="ap1-as-arcadebanner">
                        <div className="ap1-as-arcadebrand"><P1Icon n="arcade" s={22} /><span>Apple Arcade</span></div>
                        <b>العب بلا حدود</b>
                        <p>أكثر من 200 لعبة حصرية بدون إعلانات وبدون مشتريات داخل التطبيق. أول شهر مجاناً ثم 22.99 ر.س شهرياً.</p>
                        <button onClick={() => toast.show('تم تفعيل تجربة Apple Arcade')}>جرّبه مجاناً</button>
                    </div>
                    <div className="ap1-as-sechead"><b>ألعاب مميزة</b><span>Arcade الأصلية</span></div>
                    <div className="ap1-as-arcadelist">
                        {AS_ARCADE.map(g => (
                            <button key={g.id} className="ap1-as-arcadecard" onClick={() => { setSel(ARCADE_INFO(g)); setSelKey(g.id); }}>
                                <div className="ap1-as-arcadeart" style={{ background: `linear-gradient(140deg, ${g.c1}, ${g.c2})` }}><span className="ap1-as-arcadejoy">Arcade</span><P1Icon n="games" s={32} /></div>
                                <div><b>{g.n}</b><small>{g.sub} · Apple Arcade</small><span className="ap1-as-stars num ltr">★★★★★ 4.7</span></div>
                                <span className="ap1-as-get sm">احصل</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'search' && (
                <div className="ap1-as-searchview">
                    <div className="ap1-search"><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="الألعاب والتطبيقات والقصص" autoFocus /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>
                    {!q.trim() && (
                        <>
                            <div className="ap1-as-sechead"><b>عمليات بحث رائجة</b></div>
                            <div className="ap1-chips">{['توكلنا', 'جاهز', 'كيتا', 'تمارا', 'أبشر', 'نون'].map(t => <button key={t} className="ap1-chip" onClick={() => setQ(t)}>{t}</button>)}</div>
                        </>
                    )}
                    <div className="ap1-as-sechead"><b>{q.trim() ? 'النتائج' : 'مقترحات لك'}</b></div>
                    <div className="ap1-as-group">{rowsFor(searchKeys)}</div>
                </div>
            )}

            {/* product sheet */}
            {sel && (
                <P1Sheet onClose={() => setSel(null)}>
                    <div className="ap1-as-sheet">
                        <div className="ap1-as-sheettop">
                            {sel.f ? <img className="ap1-as-icon lg" src={`abu-saad/apps/${sel.f}.jpg`} alt={sel.n} /> : <span className="ap1-as-gameicon lg"><P1Icon n="games" s={38} /></span>}
                            <div className="ap1-as-sheettopinfo"><b>{sel.n}</b><small>{sel.sub}</small><em>{sel.dev}</em></div>
                            <button className={`ap1-as-get big${sel.f && installed[sel.f] ? ' is-open' : ''}`} onClick={() => { if (sel.f && installed[sel.f]) { setSel(null); toast.show('تم فتح التطبيق'); } else if (sel.f) { install(sel.f); } else { toast.show('تم بدء اللعبة'); } }}>{sel.f && installed[sel.f] ? 'فتح' : sel.f && busy === sel.f ? '•••' : 'احصل'}</button>
                        </div>
                        <div className="ap1-as-sheetmeta">
                            <div><small>التقييم</small><b className="num ltr">{sel.rating} <P1Icon n="star" s={10} filled /></b><span>{sel.count}</span></div>
                            <div><small>العمر</small><b>{sel.age}</b><span>سنة</span></div>
                            <div><small>المرتبة</small><b style={{ fontSize: 11.5 }}>{sel.rank}</b><span>{sel.cat}</span></div>
                            <div><small>المطور</small><b style={{ fontSize: 11.5 }}>{sel.dev.split(' ')[0]}</b><span>عرض الكل</span></div>
                        </div>
                        <div className="ap1-as-shots">
                            {[['تصميم أنيق وسريع', '#0a84ff', '#5e5ce6'], ['كل شيء في مكان واحد', '#ff9f0a', '#ff375f'], ['معلومات لحظية', '#30d158', '#0a84ff']].map(([cap, c1, c2]) => (
                                <div key={cap} className="ap1-as-shot" style={{ background: `linear-gradient(160deg, ${c1}, ${c2})` }}><span /><b>{cap}</b><i /><i /><i /></div>
                            ))}
                        </div>
                        <p className="ap1-as-desc">{sel.desc}</p>
                        <div className="ap1-as-update"><b>ما الجديد</b><small>الإصدار {sel.ver} · منذ 3 أيام</small><p>{sel.news}</p></div>
                        <div className="ap1-as-info">
                            <div><span>المطور</span><b>{sel.dev}</b></div>
                            <div><span>الحجم</span><b className="num ltr">{sel.size}</b></div>
                            <div><span>الفئة</span><b>{sel.cat}</b></div>
                            <div><span>التوافق</span><b>iOS 17.0 أو أحدث · iPhone و iPad</b></div>
                            <div><span>اللغات</span><b>العربية، الإنجليزية</b></div>
                            <div><span>العمر</span><b>{sel.age}+ سنة</b></div>
                            <div><span>الشراء داخل التطبيق</span><b>نعم</b></div>
                        </div>
                        <div className="ap1-as-review"><b>تقييمات المستخدمين</b><div className="ap1-as-reviewrow"><span className="ap1-av" style={{ background: 'linear-gradient(160deg,#35c7a1,#1e8e74)', width: 34, height: 34, fontSize: 13 }}><b>ف</b></span><div><i className="num ltr">★★★★★</i><b>أبو فهد</b><p>تطبيق يستاهل التحميل، تجربة سلسة ودعم ممتاز للعربية.</p></div></div></div>
                    </div>
                </P1Sheet>
            )}

            {/* story reader */}
            {story && (
                <div className="ap1-as-storyview ap1-fade-in">
                    <div className="ap1-as-storynav"><button onClick={() => setStory(null)}><P1Icon n="chev-r" s={22} /><span>اليوم</span></button><button onClick={() => toast.show('تم حفظ القصة')}><P1Icon n="share" s={19} /></button></div>
                    <img src={ph(story.f)} alt="" />
                    <div className="ap1-as-storybody"><small>{story.tag}</small><h1>{story.t}</h1><p className="ap1-as-storysub">{story.sub}</p>{story.body.map((p, i) => <p key={i}>{p}</p>)}
                        <div className="ap1-as-sechead" style={{ padding: '14px 0 6px' }}><b>تطبيقات في هذه القصة</b></div>
                        <div className="ap1-as-group" style={{ margin: '0 0 20px' }}>{rowsFor(['tawakkalna', 'absher', 'jahez'])}</div>
                    </div>
                </div>
            )}

            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar">
                {([['today', 'اليوم', 'news'], ['games', 'الألعاب', 'games'], ['apps', 'التطبيقات', 'appstore'], ['arcade', 'Arcade', 'arcade'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={22} filled={tab === k && ic === 'games'} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

/* =====================================================================
   HEALTH — الصحة: الملخص • مشاركة • المتصفح + تفاصيل المقاييس
   ===================================================================== */
type Metric = { id: string; n: string; ic: string; c: string; val: string; unit: string; sub: string; kind: 'bar' | 'line'; vals: number[]; labels: string[]; unitChart: string; info: string; group: string };
const METRICS: Metric[] = [
    { id: 'steps', n: 'الخطوات', ic: 'chart', c: '#ff9f0a', val: '8,432', unit: 'خطوة', sub: 'الهدف اليومي 10,000 خطوة', kind: 'bar', vals: [9200, 10400, 7300, 11800, 8600, 6400, 8432], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'خطوة', info: 'الخطوات هي كل حركة مشي تقوم بها خلال اليوم. المشي 30 دقيقة يومياً يعزز صحة القلب ويحسن المزاج.', group: 'النشاط' },
    { id: 'distance', n: 'المسافة', ic: 'pin', c: '#0a84ff', val: '5.9', unit: 'كم', sub: 'المشي والجري اليوم', kind: 'bar', vals: [6.4, 7.3, 5.1, 8.2, 6.0, 4.5, 5.9], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'كم', info: 'تقيس المسافة المقطوعة أثناء المشي والجري وركوب الدراجة باستخدام حركة الهاتف وApple Watch.', group: 'النشاط' },
    { id: 'heart', n: 'معدل نبض القلب', ic: 'heart', c: '#ff375f', val: '72', unit: 'نبضة/د', sub: 'النطاق اليوم 58 – 112', kind: 'line', vals: [68, 72, 70, 75, 64, 92, 72], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'نبضة/د', info: 'يسجل معدل نبض القلب عدد النبضات في الدقيقة. المعدل الطبيعي للبالغين أثناء الراحة بين 60 و100 نبضة.', group: 'القلب' },
    { id: 'sleep', n: 'النوم', ic: 'moon', c: '#5e5ce6', val: '6 س 48 د', unit: '', sub: 'هدف النوم 8 ساعات', kind: 'bar', vals: [7.2, 6.5, 7.8, 6.1, 8.0, 7.4, 6.8], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'ساعة', info: 'تتبّع مدة النوم وجودته، من وقت النوم حتى الاستيقاظ، لمساعدتك على بناء روتين نوم صحي.', group: 'النوم' },
    { id: 'energy', n: 'الطاقة النشطة', ic: 'sun', c: '#ff375f', val: '412', unit: 'ك.سعرة', sub: 'الهدف 500 ك.سعرة', kind: 'bar', vals: [480, 530, 360, 610, 420, 310, 412], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'ك.سعرة', info: 'الطاقة النشطة هي السعرات الحرارية التي تحرقها من الحركة والتمارين، دون احتساب معدل الأيض الأساسي.', group: 'النشاط' },
    { id: 'weight', n: 'الوزن', ic: 'person', c: '#8e8e93', val: '78.4', unit: 'كجم', sub: 'انخفاض 0.6 كجم هذا الشهر', kind: 'line', vals: [79.0, 78.8, 78.9, 78.6, 78.5, 78.6, 78.4], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'كجم', info: 'سجّل وزنك بانتظام لمتابعة تقدمك نحو أهدافك الصحية. يُنصح بالوزن في نفس الوقت من اليوم.', group: 'الجسم' },
    { id: 'water', n: 'المياه', ic: 'drop', c: '#5ac8fa', val: '1.6', unit: 'لتر', sub: 'الهدف 2.5 لتر', kind: 'bar', vals: [2.1, 1.8, 2.4, 1.5, 2.0, 1.7, 1.6], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'لتر', info: 'تتبّع كمية الماء التي تشربها يومياً. شرب كمية كافية من الماء يحسن التركيز والطاقة.', group: 'التغذية' },
    { id: 'oxygen', n: 'الأكسجين في الدم', ic: 'eye', c: '#30d158', val: '98', unit: '%', sub: 'قياسات اليوم: 6', kind: 'line', vals: [97, 98, 98, 99, 97, 98, 98], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: '%', info: 'نسبة تشبع الأكسجين في الدم لدى البالغين الأصحاء عادة بين 95% و100%.', group: 'الجهاز التنفسي' },
    { id: 'walk', n: 'تمارين المشي', ic: 'walk', c: '#0a84ff', val: '32', unit: 'دقيقة', sub: 'مشي سريع — حي الملقا', kind: 'bar', vals: [45, 30, 0, 60, 25, 0, 32], labels: ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'], unitChart: 'دقيقة', info: 'يسجل تمارين المشي السريع التي ترفع نبضات القلب وتُحتسب ضمن نشاطك الأسبوعي.', group: 'النشاط' },
];
const HEALTH_GROUPS: [string, string, string[]][] = [
    ['النشاط', '#ff9f0a', ['steps', 'distance', 'energy', 'walk']],
    ['القلب', '#ff375f', ['heart']],
    ['النوم', '#5e5ce6', ['sleep']],
    ['الجسم', '#8e8e93', ['weight']],
    ['التغذية', '#5ac8fa', ['water']],
    ['الجهاز التنفسي', '#30d158', ['oxygen']],
];
const MetricChart: React.FC<{ m: Metric; scale?: number; h?: number }> = ({ m, scale = 1, h = 140 }) => {
    const W = 342, vals = m.vals.map(v => v * scale), max = Math.max(...vals) * 1.15 || 1, min = Math.min(...vals) * 0.85;
    if (m.kind === 'bar') {
        return (
            <svg width="100%" height={h} viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" className="ap1-he-chart" aria-hidden="true">
                {vals.map((v, i) => { const bw = 26; const x = i * (W / vals.length) + (W / vals.length - bw) / 2; const bh = Math.max(5, (v / max) * (h - 22)); return <rect key={i} x={x} y={h - 18 - bh} width={bw} height={bh} rx={6} fill={m.c} opacity={i === vals.length - 1 ? 1 : 0.45} />; })}
            </svg>
        );
    }
    const span = max - min || 1;
    const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * (W - 16) + 8},${10 + (1 - (v - min) / span) * (h - 30)}`).join(' ');
    return (
        <svg width="100%" height={h} viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" className="ap1-he-chart" aria-hidden="true">
            <polyline points={pts} fill="none" stroke={m.c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {vals.map((v, i) => <circle key={i} cx={(i / (vals.length - 1)) * (W - 16) + 8} cy={10 + (1 - (v - min) / span) * (h - 30)} r="3.4" fill={m.c} stroke="#fff" strokeWidth="1.5" />)}
        </svg>
    );
};
const HealthApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'summary' | 'share' | 'browse'>('summary');
    const [openId, setOpenId] = useState<string | null>(null);
    const [range, setRange] = useState('w');
    const [shareOn, setShareOn] = useState(true);
    const toast = useToast();
    const m = METRICS.find(x => x.id === openId) || null;
    const scale = range === 'd' ? 1 : range === 'w' ? 1 : range === 'm' ? 1.04 : 0.94;
    const rangeLabels = range === 'd' ? ['12ص', '4ص', '8ص', '12م', '4م', '8م', '11م'] : range === 'w' ? ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'] : range === 'm' ? ['أ1', 'أ2', 'أ3', 'أ4', 'أ5', 'أ6', 'أ7'] : ['ينا', 'مار', 'ماي', 'يول', 'سبت', 'نوف', 'ديـس'];
    const metric = (id: string) => METRICS.find(x => x.id === id)!;

    if (m) {
        const vals = m.vals.map(v => v * scale);
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        return (
            <div className="aspv-page ap1 light ap1-he">
                <div className="ap1-he-dnav"><button onClick={() => setOpenId(null)}><P1Icon n="chev-r" s={22} /><span>الملخص</span></button><button aria-label="معلومات" onClick={() => toast.show(`${m.n}: ${m.val} ${m.unit} · ${m.group}`)}><P1Icon n="more" s={21} /></button></div>
                <div className="ap1-he-dhead"><span style={{ background: m.c }}><P1Icon n={m.ic} s={20} filled /></span><div><h1>{m.n}</h1><small>{m.group}</small></div></div>
                <div className="ap1-he-dval"><b className="num">{m.val}</b><span>{m.unit}</span></div>
                <small className="ap1-he-dsub">{m.sub}</small>
                <div style={{ padding: '0 16px' }}><P1Seg items={[{ k: 'd', l: 'يوم' }, { k: 'w', l: 'أسبوع' }, { k: 'm', l: 'شهر' }, { k: 'y', l: 'سنة' }]} value={range} onChange={setRange} /></div>
                <div className="ap1-he-dchart"><MetricChart m={m} scale={scale} h={170} /><div className="ap1-he-xlabels">{rangeLabels.map((l, i) => <span key={i}>{l}</span>)}</div></div>
                <div className="ap1-he-dstats">
                    <div><small>المتوسط</small><b className="num ltr">{avg.toLocaleString('en-US', { maximumFractionDigits: 1 })}</b></div>
                    <div><small>الأدنى</small><b className="num ltr">{Math.min(...vals).toLocaleString('en-US', { maximumFractionDigits: 1 })}</b></div>
                    <div><small>الأعلى</small><b className="num ltr">{Math.max(...vals).toLocaleString('en-US', { maximumFractionDigits: 1 })}</b></div>
                </div>
                <div className="ap1-he-dinfo"><b>عن {m.n}</b><p>{m.info}</p><small>البيانات مصدرها: iPhone و Apple Watch (عرض توضيحي)</small></div>
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-he">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <div><span className="ap1-date">{rFmt(now, { weekday: 'long', day: 'numeric', month: 'long' })}</span><h1 className="ap1-h1">{tab === 'summary' ? 'الملخص' : tab === 'share' ? 'مشاركة' : 'المتصفح'}</h1></div>
                <div className="ap1-head-tools"><P1Avatar name="أ" from="#ff8a8a" to="#ff375f" size={34} /></div>
            </div>

            {tab === 'summary' && (
                <div className="ap1-he-summary">
                    <div className="ap1-he-pins">
                        <button className="ap1-he-pin is-wide" onClick={() => setOpenId('steps')}>
                            <div className="ap1-he-pinhead"><span><P1Icon n="chart" s={16} filled /></span><small>الخطوات</small><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>
                            <div className="ap1-he-pinval"><b className="num">8,432</b><small>خطوة</small></div>
                            <MetricChart m={metric('steps')} h={96} />
                            <div className="ap1-he-pinlabels">{metric('steps').labels.map(l => <span key={l}>{l}</span>)}</div>
                        </button>
                        <button className="ap1-he-pin" onClick={() => setOpenId('heart')}>
                            <div className="ap1-he-pinhead"><span style={{ background: '#ff375f' }}><P1Icon n="heart" s={15} filled /></span><small>القلب</small><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>
                            <div className="ap1-he-pinval"><b className="num">72</b><small>نبضة/د</small></div>
                            <div className="ap1-he-miniline"><i style={{ width: '62%', background: '#ff375f' }} /></div>
                            <div className="ap1-he-pinfoot"><span>58</span><span>112</span></div>
                        </button>
                        <button className="ap1-he-pin" onClick={() => setOpenId('sleep')}>
                            <div className="ap1-he-pinhead"><span style={{ background: '#5e5ce6' }}><P1Icon n="moon" s={15} /></span><small>النوم</small><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>
                            <div className="ap1-he-pinval"><b className="num" style={{ fontSize: 21 }}>6 س 48 د</b></div>
                            <div className="ap1-he-sleepbars">{[7.2, 6.5, 7.8, 6.1, 8, 7.4, 6.8].map((v, i) => <i key={i} style={{ height: `${(v / 9) * 100}%`, background: i === 6 ? '#5e5ce6' : 'rgba(94,92,230,.4)' }} />)}</div>
                        </button>
                        <button className="ap1-he-pin" onClick={() => setOpenId('distance')}>
                            <div className="ap1-he-pinhead"><span style={{ background: '#0a84ff' }}><P1Icon n="pin" s={15} /></span><small>المسافة</small><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>
                            <div className="ap1-he-pinval"><b className="num">5.9</b><small>كم</small></div>
                            <div className="ap1-he-miniline"><i style={{ width: '59%', background: '#0a84ff' }} /></div>
                            <div className="ap1-he-pinfoot"><span>الهدف 10 كم</span></div>
                        </button>
                        <button className="ap1-he-pin" onClick={() => setOpenId('weight')}>
                            <div className="ap1-he-pinhead"><span style={{ background: '#8e8e93' }}><P1Icon n="person" s={15} /></span><small>الوزن</small><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>
                            <div className="ap1-he-pinval"><b className="num">78.4</b><small>كجم</small></div>
                            <div className="ap1-he-trend">▼ 0.6 كجم هذا الشهر</div>
                        </button>
                        <button className="ap1-he-pin" onClick={() => setOpenId('energy')}>
                            <div className="ap1-he-pinhead"><span style={{ background: '#ff375f' }}><P1Icon n="sun" s={15} /></span><small>الطاقة النشطة</small><P1Icon n="chev-l" s={14} className="ap1-chevr" /></div>
                            <div className="ap1-he-pinval"><b className="num">412</b><small>ك.سعرة</small></div>
                            <div className="ap1-he-miniline"><i style={{ width: '82%', background: '#ff375f' }} /></div>
                            <div className="ap1-he-pinfoot"><span>الهدف 500</span></div>
                        </button>
                    </div>
                    <div className="ap1-he-tip"><span><P1Icon n="heart" s={18} filled /></span><div><b>خطواتك في ازدياد</b><small>مشيت 12% أكثر من متوسط الأسبوع الماضي. استمر!</small></div></div>
                    <div className="ap1-he-pinned"><b>مقاييس مثبتة</b><div className="ap1-he-favrow">{METRICS.map(x => <button key={x.id} onClick={() => setOpenId(x.id)}><span style={{ background: x.c }}><P1Icon n={x.ic} s={19} /></span><em>{x.n}</em></button>)}</div></div>
                    <div className="ap1-he-disclaimer">البيانات المعروضة لأغراض العرض التوضيحي ولا تُعد استشارة طبية.</div>
                </div>
            )}

            {tab === 'share' && (
                <div className="ap1-he-share">
                    <div className="ap1-he-shareme">
                        <P1Avatar name="أ" from="#ff8a8a" to="#ff375f" size={64} ring />
                        <b>أبو سعد</b><small>شارك بياناتك الصحية مع من يهمك</small>
                        <button onClick={() => toast.show('تم نسخ رابط الدعوة')}><P1Icon n="share" s={15} /> دعوة صديق</button>
                    </div>
                    <div className="ap1-he-sharecard">
                        <div className="ap1-he-sharecardtop"><P1Avatar name="م" from="#0a84ff" to="#5e5ce6" size={40} /><div><b>محمد القحطاني (أبو سعد)</b><small>خطوات اليوم · 10,240 خطوة</small></div><P1Switch on={shareOn} onChange={setShareOn} /></div>
                        <div className="ap1-he-sharebars">{[0.6, 0.8, 0.5, 1, 0.7, 0.9, 0.68].map((v, i) => <i key={i} style={{ height: `${v * 100}%`, background: i === 6 ? '#ff375f' : 'rgba(255,55,95,.35)' }} />)}</div>
                        <small>مشاركة الخطوات والتمارين مع محمد</small>
                    </div>
                    <div className="ap1-he-sharecard">
                        <div className="ap1-he-sharecardtop"><span className="ap1-he-shareic"><P1Icon n="heart" s={18} filled /></span><div><b>الوالدة</b><small>مشاركة معدل نبض القلب والنشاط</small></div><P1Switch on={true} onChange={() => toast.show('تم تحديث المشاركة')} /></div>
                        <small>تظهر بياناتك للوالدة بشكل آمن ومشفّر عبر iCloud.</small>
                    </div>
                </div>
            )}

            {tab === 'browse' && (
                <div className="ap1-he-browse">
                    <div className="ap1-he-browsecard">
                        {HEALTH_GROUPS.map(([g, c, ids]) => (
                            <React.Fragment key={g}>
                                <div className="ap1-he-gtitle"><span style={{ background: c }} /><b>{g}</b></div>
                                {ids.map(id => { const x = metric(id); return (
                                    <button key={id} className="ap1-he-grow" onClick={() => setOpenId(id)}><span className="ap1-he-growic" style={{ color: x.c }}><P1Icon n={x.ic} s={18} /></span><div><b>{x.n}</b><small>{x.val} {x.unit}</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                                ); })}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            )}

            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar" style={{ ['--ap1-blue' as string]: '#ff375f' } as React.CSSProperties}>
                {([['summary', 'الملخص', 'heart'], ['share', 'مشاركة', 'share'], ['browse', 'المتصفح', 'list']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={22} filled={tab === k && ic === 'heart'} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

/* =====================================================================
   SETTINGS — الإعدادات: مجموعات • واى فاي • عام • حول • بطارية • شاشة • أصوات
   ===================================================================== */
type SetRow = { n: string; ic: string; c: string; val?: string; sub?: string; toggle?: boolean };
const SettingsApp: React.FC<ScreenProps> = () => {
    const [sub, setSub] = useState<'main' | 'wifi' | 'bluetooth' | 'general' | 'about' | 'battery' | 'display' | 'sounds' | 'cellular'>('main');
    const [q, setQ] = useState('');
    const [airplane, setAirplane] = useState(false);
    const [wifi, setWifi] = useState(true);
    const [bt, setBt] = useState(true);
    const [tog, setTog] = useState<Record<string, boolean>>({ autoBright: true, trueTone: true, kbSound: true, haptics: true, lowPower: false, wifiAuto: true, btAuto: true, nightShift: false, dark: false, bold: false, '5g': true, dataRoam: false, faceid: true });
    const [net, setNet] = useState('STC_5G');
    const [darkMode, setDarkMode] = useState('light');
    const t = (k: string) => setTog(v => ({ ...v, [k]: !v[k] }));
    const toast = useToast();
    const wifiLabel = airplane || !wifi ? 'إيقاف' : net;
    const btLabel = airplane || !bt ? 'إيقاف' : 'مفعل';
    const nav = (s: typeof sub) => { setSub(s); setQ(''); };
    const flat: { n: string; s: typeof sub; c: string; ic: string }[] = [
        { n: 'واي فاي', s: 'wifi', c: '#0a84ff', ic: 'wifi' }, { n: 'بلوتوث', s: 'bluetooth', c: '#0a84ff', ic: 'bluetooth' }, { n: 'الشبكة الخلوية', s: 'cellular', c: '#30d158', ic: 'wifi' },
        { n: 'عام', s: 'general', c: '#8e8e93', ic: 'settings' }, { n: 'البطارية', s: 'battery', c: '#30d158', ic: 'battery' }, { n: 'الشاشة والإضاءة', s: 'display', c: '#0a84ff', ic: 'sun' },
        { n: 'الأصوات والاهتزازات', s: 'sounds', c: '#ff375f', ic: 'volume' }, { n: 'حول', s: 'about', c: '#8e8e93', ic: 'info' },
    ];

    if (sub !== 'main') {
        const titles: Record<string, string> = { wifi: 'واي فاي', bluetooth: 'بلوتوث', general: 'عام', about: 'حول', battery: 'البطارية', display: 'الشاشة والإضاءة', sounds: 'الأصوات والاهتزازات', cellular: 'الشبكة الخلوية' };
        return (
            <div className={`aspv-page ap1 light ap1-set${darkMode === 'dark' && (sub === 'display' || sub === 'main') ? ' ap1-set-dark' : ''}`}>
                <div className="ap1-set-nav"><button onClick={() => setSub('main')}><P1Icon n="chev-r" s={22} /><span>الإعدادات</span></button><b>{titles[sub]}</b><span style={{ width: 40 }} /></div>
                {sub === 'wifi' && (
                    <>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>واي فاي</b></div><P1Switch on={wifi} onChange={setWifi} /></div>
                            {wifi && !airplane && (
                                <>
                                    <div className="ap1-set-sect">شبكتي</div>
                                    {['STC_5G', 'STC_5G_Plus', 'Home_5G'].map(n => (
                                        <button key={n} className="ap1-set-row" onClick={() => setNet(n)}><div className="ap1-set-rowmain"><b>{n}</b>{net === n && <small>متصل · IP 10.20.4.18</small>}{n === 'STC_5G' && <small>محمي بـ WPA3</small>}</div><P1Icon n="wifi" s={16} style={{ color: '#0a84ff' }} />{net === n && <P1Icon n="check" s={17} style={{ color: '#0a84ff' }} />}</button>
                                    ))}
                                    <div className="ap1-set-sect">الشبكات المعروفة</div>
                                    {['AlRajhi_Guest', 'Starbucks_Saudi', 'KAFD_Visitor', 'Riyadh_Metro'].map(n => (
                                        <button key={n} className="ap1-set-row" onClick={() => { setNet(n); toast.show(`تم الاتصال بـ ${n}`); }}><div className="ap1-set-rowmain"><b>{n}</b></div><P1Icon n="wifi" s={16} style={{ color: '#0a84ff' }} /><P1Icon n="lock" s={14} style={{ color: '#8e8e93' }} /></button>
                                    ))}
                                </>
                            )}
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>الانضمام التلقائي</b><small>الانضمام للشبكات المعروفة تلقائياً</small></div><P1Switch on={tog.wifiAuto} onChange={() => t('wifiAuto')} /></div>
                        </div>
                        <p className="ap1-set-note">الشبكات المعروضة توضيحية. اختر شبكة للاتصال بها.</p>
                    </>
                )}
                {sub === 'bluetooth' && (
                    <div className="ap1-set-list">
                        <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>بلوتوث</b></div><P1Switch on={bt} onChange={setBt} /></div>
                        {bt && !airplane && (
                            <>
                                <div className="ap1-set-sect">أجهزتي</div>
                                {[['AirPods Pro 3', 'متصل — البطارية 84%'], ['Apple Watch Series 11', 'متصل — البطارية 62%'], ['سماعة سيارة تويوتا', 'غير متصل']].map(([n, s], i) => (
                                    <div key={n} className="ap1-set-row"><div className="ap1-set-rowmain"><b>{n}</b><small>{s}</small></div>{i < 2 && <span className="ap1-set-batt num ltr">{i === 0 ? '84%' : '62%'}</span>}</div>
                                ))}
                                <div className="ap1-set-sect">أجهزة أخرى</div>
                                {['Galaxy Watch', 'JBL Flip', 'TV Living Room'].map(n => <div key={n} className="ap1-set-row"><div className="ap1-set-rowmain"><b>{n}</b><small>غير متصل</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>)}
                            </>
                        )}
                        <p className="ap1-set-note">لإقران جهاز جديد، اجعله قابلاً للاكتشاف ثم اختره من القائمة.</p>
                    </div>
                )}
                {sub === 'cellular' && (
                    <>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>بيانات الشبكة الخلوية</b></div><P1Switch on={true} onChange={() => toast.show('الشريحة الأساسية STC')} /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>الشريحة</b></div><span className="ap1-set-val">STC · 5G</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>شبكة بيانات الجوال</b></div><P1Switch on={tog['5g']} onChange={() => t('5g')} /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>خيارات البيانات الخلوية</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>تجوال البيانات</b></div><P1Switch on={tog.dataRoam} onChange={() => t('dataRoam')} /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>استهلاك البيانات</b><small>هذا الشهر: 14.8 غ.ب</small></div><span className="ap1-set-val num ltr">14.8 GB</span></div>
                        </div>
                        <div className="ap1-set-list">
                            <div className="ap1-set-sect">استخدم بيانات الجوال لـ</div>
                            {[['iCloud Drive', '1.2 غ.ب'], ['الصور', '4.6 غ.ب'], ['واتساب', '3.9 غ.ب'], ['تيك توك', '2.1 غ.ب']].map(([n, v]) => <div key={n} className="ap1-set-row"><div className="ap1-set-rowmain"><b>{n}</b></div><span className="ap1-set-val num ltr">{v}</span></div>)}
                        </div>
                    </>
                )}
                {sub === 'general' && (
                    <>
                        <div className="ap1-set-list">
                            <button className="ap1-set-row" onClick={() => nav('about')}><div className="ap1-set-rowmain"><b>حول</b></div><span className="ap1-set-val">iOS 26.2</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>تحديث البرنامج</b></div><span className="ap1-set-val" style={{ color: '#30d158' }}>محدّث</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>النقل أو إعادة تعيين iPhone</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>مساحة iPhone</b></div><span className="ap1-set-val num ltr">171.8 GB</span></div>
                        </div>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>اللغة والمنطقة</b></div><span className="ap1-set-val">العربية · السعودية</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>التاريخ والوقت</b></div><span className="ap1-set-val">تلقائي · الرياض</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>لوحة المفاتيح</b></div><span className="ap1-set-val">عربي / إنجليزي</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>القاموس</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        </div>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>الإيماءات</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>المساعد السريع</b><small>اضغط من زر التشغيل</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <button className="ap1-set-row" onClick={() => toast.show('تم إعادة تعيين الإعدادات افتراضياً')}><div className="ap1-set-rowmain"><b style={{ color: '#0a84ff' }}>إعادة تعيين</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        </div>
                    </>
                )}
                {sub === 'about' && (
                    <>
                        <div className="ap1-set-list">
                            {[['الاسم', 'iPhone أبو سعد'], ['إصدار iOS', '26.2'], ['إصدار النموذج', 'MN8K3AH/A'], ['رقم الطراز', 'iPhone 17 Pro'], ['الرقم التسلسلي', 'F9X2QK7H8J4L'], ['IMEI', '356289114402817'], ['الشريحة', 'STC 5G'], ['الوسائط', '218,432'], ['الأغاني', '1,842'], ['الصور', '12,408'], ['التطبيقات', '96'], ['السعة', '256 GB'], ['المتاح', '84.2 GB']].map(([k, v]) => (
                                <div key={k} className="ap1-set-row"><div className="ap1-set-rowmain"><b>{k}</b></div><span className="ap1-set-val ltr">{v}</span></div>
                            ))}
                        </div>
                        <div className="ap1-set-list">
                            {[['محتوى Apple', 'غير متوفر'], ['الطرفية القانونية', 'عرض'], ['التنظيمات', 'عرض'], ['شهادة الثقة', 'عرض']].map(([k, v]) => (
                                <div key={k} className="ap1-set-row"><div className="ap1-set-rowmain"><b>{k}</b></div><span className="ap1-set-val" style={{ color: '#0a84ff' }}>{v}</span></div>
                            ))}
                        </div>
                        <p className="ap1-set-note">القيم معروضة لأغراض العرض التوضيحي.</p>
                    </>
                )}
                {sub === 'battery' && (
                    <>
                        <div className="ap1-he-dval" style={{ marginTop: 12 }}><b className="num" style={{ color: '#30d158' }}>82%</b></div>
                        <small className="ap1-he-dsub" style={{ textAlign: 'center' }}>نسبة البطارية الحالية</small>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>وضع الطاقة المنخفضة</b><small>يقلل المزامنة الخلفية والحركة</small></div><P1Switch on={tog.lowPower} onChange={() => t('lowPower')} color="#ff9f0a" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>صحة البطارية</b><small>أقصى سعة 96% · دورة 142</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>الشحن المحسّن</b></div><P1Switch on={true} onChange={() => toast.show('الشحن المحسّن مفعّل')} /></div>
                        </div>
                        <div className="ap1-set-list">
                            <div className="ap1-set-sect">استهلاك البطارية حسب التطبيق</div>
                            {[['الصور', 32, '#0a84ff'], ['واتساب', 18, '#30d158'], ['تيك توك', 15, '#1c1c1e'], ['الخرائط', 11, '#30d158'], ['البودكاست', 8, '#bf5af2'], ['الأسهم', 6, '#8e8e93']].map(([n, p, c]) => (
                                <div key={n as string} className="ap1-set-battrow"><span>{n}</span><div><i style={{ width: `${(p as number) * 2.6}%`, background: c as string }} /></div><b className="num ltr">{p}%</b></div>
                            ))}
                        </div>
                    </>
                )}
                {sub === 'display' && (
                    <>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>المظهر</b><small>اختر الفاتح أو الداكن</small></div><div style={{ width: 130 }}><P1Seg items={[{ k: 'light', l: 'فاتح' }, { k: 'dark', l: 'داكن' }]} value={darkMode} onChange={setDarkMode} /></div></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>الإضاءة التلقائية</b></div><P1Switch on={tog.autoBright} onChange={() => t('autoBright')} /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>True Tone</b><small>تكييف الألوان حسب الإضاءة المحيطة</small></div><P1Switch on={tog.trueTone} onChange={() => t('trueTone')} /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>Night Shift</b><small>درجة حرارة أدفأ بعد الغروب</small></div><P1Switch on={tog.nightShift} onChange={() => t('nightShift')} /></div>
                        </div>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>مظهر تلقائي</b></div><span className="ap1-set-val">غروب إلى الشروق</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>تكبير النص</b></div><span className="ap1-set-val">افتراضي</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>تكبير الشاشة</b></div><span className="ap1-set-val">iPhone مكبّر</span></div>
                        </div>
                        <p className="ap1-set-note">جرّب المظهر الداكن على هذه الصفحة.</p>
                    </>
                )}
                {sub === 'sounds' && (
                    <>
                        <div className="ap1-set-list">
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>مستوى الصوت</b></div><span className="ap1-set-val num ltr">70%</span></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>نغمات الرنين</b></div><span className="ap1-set-val">انعكاس (Reflection)</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>نغمة الرسائل النصية</b></div><span className="ap1-set-val">ملاحظة (Note)</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>الأصوات والاهتزازات</b></div><P1Switch on={tog.haptics} onChange={() => t('haptics')} /></div>
                            <div className="ap1-set-row"><div className="ap1-set-rowmain"><b>صوت لوحة المفاتيح</b></div><P1Switch on={tog.kbSound} onChange={() => t('kbSound')} /></div>
                        </div>
                        <p className="ap1-set-note">الهاتف مضبوط على الوضع الصامت.</p>
                    </>
                )}
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-set">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <h1 className="ap1-h1">الإعدادات</h1>
                <div className="ap1-head-tools"><P1Icon n="search" s={21} style={{ color: '#8e8e93' }} /></div>
            </div>
            <div className="ap1-search"><P1Icon n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" /></div>

            {q.trim() ? (
                <div className="ap1-set-list" style={{ marginTop: 8 }}>
                    {flat.filter(x => x.n.includes(q.trim())).map(x => (
                        <button key={x.s} className="ap1-set-row" onClick={() => nav(x.s)}><span className="ap1-set-ic" style={{ background: x.c }}><P1Icon n={x.ic} s={16} /></span><div className="ap1-set-rowmain"><b>{x.n}</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                    ))}
                    {flat.filter(x => x.n.includes(q.trim())).length === 0 && <div className="ap1-note-empty">لا توجد إعدادات مطابقة</div>}
                </div>
            ) : (
                <>
                    <button className="ap1-set-profile" onClick={() => toast.show('حساب Apple: abusaad@icloud.com')}>
                        <P1Avatar name="أ" from="#ffb347" to="#ff6a3d" size={58} ring />
                        <div><b>أبو سعد</b><small>حساب Apple وiCloud والمتجر والوسائط</small></div>
                        <P1Icon n="chev-l" s={16} className="ap1-chevr" />
                    </button>
                    <div className="ap1-set-list">
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#ff9f0a' }}><P1Icon n="airplane" s={16} /></span><div className="ap1-set-rowmain"><b>وضع الطيران</b></div><P1Switch on={airplane} onChange={setAirplane} color="#ff9f0a" /></div>
                        <button className="ap1-set-row" onClick={() => nav('wifi')}><span className="ap1-set-ic" style={{ background: '#0a84ff' }}><P1Icon n="wifi" s={16} /></span><div className="ap1-set-rowmain"><b>واي فاي</b></div><span className="ap1-set-val">{wifiLabel}</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        <button className="ap1-set-row" onClick={() => nav('bluetooth')}><span className="ap1-set-ic" style={{ background: '#0a84ff' }}><P1Icon n="bluetooth" s={16} /></span><div className="ap1-set-rowmain"><b>بلوتوث</b></div><span className="ap1-set-val">{btLabel}</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        <button className="ap1-set-row" onClick={() => nav('cellular')}><span className="ap1-set-ic" style={{ background: '#30d158' }}><P1Icon n="radio" s={16} /></span><div className="ap1-set-rowmain"><b>الشبكة الخلوية</b></div><span className="ap1-set-val">STC 5G</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#30d158' }}><P1Icon n="globe" s={16} /></span><div className="ap1-set-rowmain"><b>نقطة الاتصال الشخصية</b></div><span className="ap1-set-val">إيقاف</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                    </div>
                    <div className="ap1-set-list">
                        {[['الإشعارات', 'bell', '#ff3b30', 'مفعّلة'], ['الأصوات والاهتزازات', 'volume', '#ff375f', ''], ['التركيز', 'moon', '#5e5ce6', 'العمل'], ['وقت الشاشة', 'timer', '#5e5ce6', '6 س 12 د']].map(([n, ic, c, v]) => (
                            <button key={n as string} className="ap1-set-row" onClick={() => { if (n === 'الأصوات والاهتزازات') nav('sounds'); else toast.show(`إعدادات ${n}`); }}><span className="ap1-set-ic" style={{ background: c as string }}><P1Icon n={ic as string} s={16} /></span><div className="ap1-set-rowmain"><b>{n}</b></div><span className="ap1-set-val">{v}</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        ))}
                    </div>
                    <div className="ap1-set-list">
                        <button className="ap1-set-row" onClick={() => nav('general')}><span className="ap1-set-ic" style={{ background: '#8e8e93' }}><P1Icon n="settings" s={16} /></span><div className="ap1-set-rowmain"><b>عام</b></div><span className="ap1-set-val">iOS 26.2</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        <div className="ap1-set-row" onClick={() => toast.show('مركز التحكم')}><span className="ap1-set-ic" style={{ background: '#8e8e93' }}><P1Icon n="sliders" s={16} /></span><div className="ap1-set-rowmain"><b>مركز التحكم</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <button className="ap1-set-row" onClick={() => nav('display')}><span className="ap1-set-ic" style={{ background: '#0a84ff' }}><P1Icon n="sun" s={16} /></span><div className="ap1-set-rowmain"><b>الشاشة والإضاءة</b></div><span className="ap1-set-val">تلقائي</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#5856d6' }}><P1Icon n="photos" s={16} /></span><div className="ap1-set-rowmain"><b>الخلفية</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#5e5ce6' }}><P1Icon n="grid" s={16} /></span><div className="ap1-set-rowmain"><b>الشاشة الرئيسية والمكتبة</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <button className="ap1-set-row" onClick={() => nav('battery')}><span className="ap1-set-ic" style={{ background: '#30d158' }}><P1Icon n="battery" s={16} /></span><div className="ap1-set-rowmain"><b>البطارية</b></div><span className="ap1-set-val num ltr">82%</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#ff3b30' }}><P1Icon n="face" s={16} /></span><div className="ap1-set-rowmain"><b>Face ID ورمز الدخول</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#5e5ce6' }}><P1Icon n="eye" s={16} /></span><div className="ap1-set-rowmain"><b>إمكانية الوصول</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#000' }}><P1Icon n="face" s={16} /></span><div className="ap1-set-rowmain"><b>Siri والبحث</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#0a84ff' }}><P1Icon n="lock" s={16} /></span><div className="ap1-set-rowmain"><b>الخصوصية والأمان</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                    </div>
                    <div className="ap1-set-list">
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#0a84ff' }}><P1Icon n="appstore" s={16} /></span><div className="ap1-set-rowmain"><b>App Store</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#1c1c1e' }}><P1Icon n="battery" s={16} /></span><div className="ap1-set-rowmain"><b>المحفظة وApple Pay</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        <div className="ap1-set-row"><span className="ap1-set-ic" style={{ background: '#0a84ff' }}><P1Icon n="mail" s={16} /></span><div className="ap1-set-rowmain"><b>البريد</b></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                    </div>
                    <p className="ap1-set-note">iOS 26.2 · iPhone 17 Pro · نسخة توضيحية داخل جوال أبو سعد</p>
                </>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

/* =====================================================================
   SHORTCUTS — الاختصارات: تشغيل • أتمتة • معرض • بحث
   ===================================================================== */
type SC = { id: string; n: string; sub: string; ic: string; c1: string; c2: string; steps: string[]; runs: number };
const INIT_SC: SC[] = [
    { id: 'morning', n: 'صباح الخير', sub: 'الطقس • الموسيقى • التقويم', ic: 'sun', c1: '#ff9f0a', c2: '#ff375f', steps: ['قراءة حالة الطقس في الرياض: 24° مشمس', 'تشغيل قائمة «صباح هادئ» على Apple Music', 'أول حدث اليوم: تصوير محتوى iABS — 10:00 ص', 'إرسال رسالة إلى iMSA3Dq: «صباح الخير، في الطريق»'], runs: 42 },
    { id: 'work', n: 'طريقي إلى الاستوديو', sub: 'الخرائط • البودكاست • التركيز', ic: 'pin', c1: '#0a84ff', c2: '#5e5ce6', steps: ['فتح الخرائط والاتجاهات إلى استوديو iABS — الرياض (22 دقيقة)', 'تشغيل أحدث حلقة من بودكاست «سوالف بزنس»', 'تفعيل وضع التركيز «العمل»', 'إشعار عند الوصول إلى الموقع'], runs: 31 },
    { id: 'stream', n: 'تجهيز بث MT RP', sub: 'Kick • التركيز • الرسائل', ic: 'play', c1: '#7c3aed', c2: '#0a84ff', steps: ['فتح تركيز «بث» لمدة ساعة', 'فتح Kick — قناة iABS للتحقق من الجودة', 'تجهيز المودات: inormal · yousef1098 · ireim · shaddoh', 'إرسال رسالة إلى iMSA3Dq: «جاهز للبث 👑 #StayOne»'], runs: 58 },
    { id: 'focus', n: 'وقت التركيز', sub: 'التركيز • المؤقت • الإشعارات', ic: 'timer', c1: '#5e5ce6', c2: '#bf5af2', steps: ['تفعيل التركيز «العمل» لمدة 25 دقيقة', 'كتم الإشعارات من غير جهات الاتصال المهمة', 'بدء مؤقت 25 دقيقة', 'تشغيل قائمة «تركيز عميق» على Apple Music'], runs: 17 },
    { id: 'home', n: 'العودة إلى المنزل', sub: 'المنزل • الرسائل • الإنارة', ic: 'home', c1: '#30d158', c2: '#0a84ff', steps: ['فتح الخرائط إلى المنزل — فلة LevelOne، الرياض (18 دقيقة)', 'إرسال رسالة: «وصلت البيت»', 'تشغيل إنارة المجلس', 'الإعلان عبر مكبر الصوت: وصلت'], runs: 28 },
    { id: 'charge', n: 'شحن آمن', sub: 'البطارية • تنبيه', ic: 'battery', c1: '#34c759', c2: '#ffd60a', steps: ['إظهار إشعار عند وصول الشحن إلى 80%', 'خفض الإضاءة إلى 40%', 'إيقاف المزامنة الخلفية للصور'], runs: 9 },
    { id: 'sleep', n: 'وقت النوم', sub: 'النوم • المنبه • المظهر', ic: 'moon', c1: '#1c1c3a', c2: '#5e5ce6', steps: ['تفعيل وضع النوم حتى 6:00 ص', 'ضبط منبه 5:30 لصلاة الفجر', 'تشغيل المظهر الداكن', 'خفض الصوت إلى 20%'], runs: 64 },
    { id: 'riyadh', n: 'جولة في الرياض', sub: 'المسارات • التصوير • المشاركة', ic: 'camera', c1: '#ff9f0a', c2: '#ffd60a', steps: ['فتح الخرائط على المعالم القريبة: برج المملكة، بوليفارد، الدرعية', 'تشغيل وضع التصوير', 'إنشاء ألبوم «جولة الرياض»', 'مشاركة الموقع مع العائلة'], runs: 6 },
    { id: 'athkar', n: 'أذكار الصباح', sub: 'الصوت • التذكيرات', ic: 'bell', c1: '#1f6f54', c2: '#30d158', steps: ['فتح تطبيق الأذكار وقراءة أذكار الصباح', 'رفع الصوت إلى 60%', 'إظهار تذكير المساء في 5:00 م'], runs: 71 },
];
const INIT_AUTO = [
    { id: 'a1', n: 'عند الوصول إلى المنزل', trig: 'الموقع', act: 'تشغيل إنارة المدخل وإرسال «وصلت البيت»', ic: 'home', on: true },
    { id: 'a2', n: 'عند انتهاء شحن البطارية 80%', trig: 'البطارية', act: 'إظهار تنبيه «يمكنك فصل الشاحن الآن»', ic: 'battery', on: true },
    { id: 'a3', n: 'كل يوم 6:30 ص', trig: 'الوقت', act: 'تشغيل اختصار «صباح الخير»', ic: 'sun', on: false },
    { id: 'a4', n: 'عند فتح تطبيق الخرائط', trig: 'التطبيقات', act: 'عرض ازدحام الطريق إلى العمل', ic: 'pin', on: true },
    { id: 'a5', n: 'عند الاتصال بشاحن السيارة', trig: 'الشاحن', act: 'فتح بودكاست «تك سعودي» وتشغيل الخرائط', ic: 'airplane', on: false },
];
const GALLERY = [
    { n: 'شارك موقعك مع العائلة', sub: 'أرسل موقعك الحالي برسالة', ic: 'pin', c1: '#0a84ff', c2: '#5e5ce6' },
    { n: 'مؤقت القهوة', sub: 'اضبط مؤقت 4 دقائق', ic: 'timer', c1: '#8a4b2a', c2: '#ff9f0a' },
    { n: 'قياس المسافة', sub: 'احسب المسافة بين نقطتين', ic: 'map', c1: '#30d158', c2: '#0a84ff' },
    { n: 'تنبيهات الطقس', sub: 'إشعار عند تغير الطقس في الرياض', ic: 'sun', c1: '#ff9f0a', c2: '#ffd60a' },
    { n: 'ملخص الصور', sub: 'اعرض ذكريات هذا اليوم', ic: 'photos', c1: '#bf5af2', c2: '#ff375f' },
    { n: 'بدء التشغيل السريع', sub: 'افتح الكاميرا مباشرة', ic: 'camera', c1: '#1c1c1e', c2: '#48484a' },
];
const ShortcutsApp: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'list' | 'auto' | 'gallery' | 'search'>('list');
    const [scs, setScs] = useState<SC[]>(INIT_SC);
    const [autos, setAutos] = useState(INIT_AUTO);
    const [run, setRun] = useState<SC | null>(null);
    const [runStep, setRunStep] = useState(0);
    const [addOpen, setAddOpen] = useState(false);
    const [autoOpen, setAutoOpen] = useState(false);
    const [q, setQ] = useState('');
    const toast = useToast();
    useEffect(() => {
        if (!run) return;
        if (runStep >= run.steps.length) { toast.show(`تم تشغيل «${run.n}» بنجاح`); return; }
        const id = setTimeout(() => setRunStep(s => s + 1), 650);
        return () => clearTimeout(id);
    }, [run, runStep]); // eslint-disable-line
    const startRun = (sc: SC) => { setRun(sc); setRunStep(0); setScs(v => v.map(x => x.id === sc.id ? { ...x, runs: x.runs + 1 } : x)); };
    const searchRes = scs.filter(s => (s.n + s.sub + s.steps.join(' ')).includes(q.trim()));
    const SUGGEST = [
        { n: 'طقس الرياض', sub: 'الطقس', ic: 'sun', c1: '#ff9f0a', c2: '#ff375f', steps: ['قراءة حالة الطقس في الرياض', 'إظهار درجة الحرارة القادمة'] },
        { n: 'تفريغ الشحن', sub: 'البطارية', ic: 'battery', c1: '#34c759', c2: '#0a84ff', steps: ['عرض نسبة البطارية', 'تفعيل الطاقة المنخفضة عند 20%'] },
        { n: 'موسيقى الطريق', sub: 'الموسيقى', ic: 'music', c1: '#ff375f', c2: '#bf5af2', steps: ['تشغيل قائمة «موسيقى الطريق»', 'رفع الصوت إلى 70%'] },
    ];

    return (
        <div className="aspv-page ap1 light ap1-sc">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <h1 className="ap1-h1">{tab === 'list' ? 'الاختصارات' : tab === 'auto' ? 'الأتمتة' : tab === 'gallery' ? 'المعرض' : 'بحث'}</h1>
                <div className="ap1-head-tools">
                    {tab === 'list' && <button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button>}
                    {tab === 'list' && <button className="ap1-icbtn" aria-label="اختصار جديد" onClick={() => setAddOpen(true)}><P1Icon n="plus" s={22} /></button>}
                </div>
            </div>

            {tab === 'list' && (
                <>
                    <div className="ap1-sc-grid">
                        {scs.map(s => (
                            <button key={s.id} className="ap1-sc-tile" style={{ background: `linear-gradient(150deg, ${s.c1}, ${s.c2})` }} onClick={() => startRun(s)}>
                                <span className="ap1-sc-tileic"><P1Icon n={s.ic} s={20} /></span>
                                <div className="ap1-sc-tiletxt"><b>{s.n}</b><small>{s.sub}</small></div>
                                <i className="ap1-sc-tileruns num">{s.runs} مرة</i>
                                <span className="ap1-sc-tileplay"><P1Icon n="play" s={13} filled /></span>
                            </button>
                        ))}
                    </div>
                    <div className="ap1-sc-tip"><P1Icon n="flash" s={15} /><span>اضغط على أي اختصار لتشغيله فوراً</span></div>
                </>
            )}

            {tab === 'auto' && (
                <div className="ap1-sc-auto">
                    {autos.map(a => {
                        const on = a.on;
                        return (
                            <div key={a.id} className="ap1-sc-autocard">
                                <span className="ap1-sc-autoic"><P1Icon n={a.ic} s={19} /></span>
                                <div className="ap1-sc-autotxt"><small>{a.trig}</small><b>{a.n}</b><p>{a.act}</p></div>
                                <P1Switch on={on} onChange={() => setAutos(v => v.map(x => x.id === a.id ? { ...x, on: !x.on } : x))} color="#bf5af2" />
                            </div>
                        );
                    })}
                    <button className="ap1-sc-newauto" onClick={() => setAutoOpen(true)}><P1Icon n="plus" s={16} /> أتمتة جديدة</button>
                </div>
            )}

            {tab === 'gallery' && (
                <div className="ap1-sc-gallery">
                    <div className="ap1-sc-galfeat"><small>مختارات المحررين</small><b>اختصارات جاهزة للاستخدام</b><p>أضف أي اختصار إلى مكتبتك بضغطة واحدة وعدّله كما تشاء.</p></div>
                    <div className="ap1-sc-galgrid">
                        {GALLERY.map(g => (
                            <div key={g.n} className="ap1-sc-galcard">
                                <div className="ap1-sc-galart" style={{ background: `linear-gradient(150deg, ${g.c1}, ${g.c2})` }}><P1Icon n={g.ic} s={30} /></div>
                                <b>{g.n}</b><small>{g.sub}</small>
                                <button onClick={() => { const id = 'g' + Date.now(); setScs(v => [...v, { id, n: g.n, sub: g.sub, ic: g.ic, c1: g.c1, c2: g.c2, steps: ['تنفيذ الخطوة الأولى', 'تأكيد الإجراء'], runs: 0 }]); toast.show('تمت إضافة الاختصار إلى مكتبتك'); }}>+ إضافة</button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'search' && (
                <>
                    <div className="ap1-search"><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في الاختصارات" autoFocus /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>
                    <div className="ap1-sc-sect"><b>{q.trim() ? 'النتائج' : 'مقترحات'}</b></div>
                    <div className="ap1-sc-searchlist">
                        {(q.trim() ? searchRes : scs.slice(0, 5)).map(s => (
                            <button key={s.id} className="ap1-sc-srow" onClick={() => { setTab('list'); startRun(s); }}><span className="ap1-sc-srowic" style={{ background: `linear-gradient(150deg, ${s.c1}, ${s.c2})` }}><P1Icon n={s.ic} s={17} /></span><div><b>{s.n}</b><small>{s.sub}</small></div><span className="ap1-sc-srowplay"><P1Icon n="play" s={13} filled /></span></button>
                        ))}
                        {q.trim() && searchRes.length === 0 && <div className="ap1-note-empty">لا توجد نتائج لـ «{q}»</div>}
                    </div>
                </>
            )}

            {addOpen && (
                <P1Sheet onClose={() => setAddOpen(false)} title="اختصارات مقترحة">
                    <div className="ap1-sc-suggest">
                        {SUGGEST.map(s => (
                            <div key={s.n} className="ap1-sc-sugrow"><span style={{ background: `linear-gradient(150deg, ${s.c1}, ${s.c2})` }}><P1Icon n={s.ic} s={18} /></span><div><b>{s.n}</b><small>{s.sub}</small></div><button onClick={() => { setScs(v => [{ id: 'n' + Date.now(), n: s.n, sub: s.sub, ic: s.ic, c1: s.c1, c2: s.c2, steps: s.steps, runs: 0 }, ...v]); setAddOpen(false); toast.show('تمت إضافة الاختصار'); }}><P1Icon n="plus" s={16} /></button></div>
                        ))}
                    </div>
                </P1Sheet>
            )}
            {autoOpen && (
                <P1Sheet onClose={() => setAutoOpen(false)} title="أتمتة جديدة">
                    <div className="ap1-sc-suggest">
                        {[['عند مغادرة المنزل', 'الموقع', 'إيقاف الإنارة وتشغيل وضع التركيز', 'home'], ['عند الوصول إلى العمل', 'الموقع', 'كتم الإشعارات وتشغيل «طريقي إلى العمل»', 'pin'], ['عند مستوى البطارية 20%', 'البطارية', 'تفعيل وضع الطاقة المنخفضة', 'battery'], ['كل يوم 9:00 م', 'الوقت', 'تشغيل اختصار «وقت النوم»', 'moon']].map(([n, trig, act, ic]) => (
                            <div key={n} className="ap1-sc-sugrow"><span style={{ background: 'linear-gradient(150deg,#5e5ce6,#bf5af2)' }}><P1Icon n={ic} s={18} /></span><div><b>{n}</b><small>{trig} — {act}</small></div><button onClick={() => { setAutos(v => [...v, { id: 'a' + Date.now(), n, trig, act, ic, on: true }]); setAutoOpen(false); toast.show('تمت إضافة الأتمتة'); }}><P1Icon n="plus" s={16} /></button></div>
                        ))}
                    </div>
                </P1Sheet>
            )}

            {run && (
                <P1Sheet onClose={() => setRun(null)} className="ap1-sc-runsheet">
                    <div className="ap1-sc-runhead" style={{ background: `linear-gradient(150deg, ${run.c1}, ${run.c2})` }}>
                        <span><P1Icon n={run.ic} s={26} /></span>
                        <b>{run.n}</b><small>{run.sub}</small>
                    </div>
                    <div className="ap1-sc-runsteps">
                        {run.steps.map((st, i) => (
                            <div key={i} className={`ap1-sc-runstep${i < runStep ? ' is-done' : i === runStep ? ' is-now' : ''}`}>
                                <span>{i < runStep ? <P1Icon n="check" s={12} sw={2.8} /> : i + 1}</span>
                                <em>{st}</em>
                                {i === runStep && <i className="ap1-sc-spin" />}
                            </div>
                        ))}
                    </div>
                    <div className="ap1-sheet-pad">
                        <button className="ap1-btn-primary" onClick={() => setRun(null)}>{runStep >= run.steps.length ? 'تم' : 'إلغاء'}</button>
                    </div>
                </P1Sheet>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar is-purple">
                {([['list', 'الاختصارات', 'shortcuts'], ['auto', 'الأتمتة', 'clock'], ['gallery', 'المعرض', 'grid'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={22} filled={tab === k} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

export { AppStoreApp, HealthApp, SettingsApp, ShortcutsApp };
