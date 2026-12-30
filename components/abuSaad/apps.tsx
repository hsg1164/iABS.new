import React from 'react';
import { AppleGlyph, AppleGlyphName, GoogleMeetGlyph, CanvaGlyph, ShazamGlyph } from './AppleIcons';
import { StcPayGlyph, TabbyGlyph, HarajGlyph, AqarGlyph } from './ExtraIcons';

export type CustomIcon = 'googlemeet' | 'canva' | 'shazam' | 'stcpay' | 'tabby' | 'haraj' | 'aqar';

export type ScreenKind =
    | 'whatsapp' | 'telegram' | 'discord' | 'snapchat' | 'instagram' | 'x' | 'tiktok' | 'threads'
    | 'facebook' | 'reddit' | 'linkedin' | 'pinterest' | 'youtube' | 'netflix' | 'shahid' | 'prime'
    | 'twitch' | 'kick' | 'maps' | 'store' | 'food' | 'finance' | 'music' | 'ai' | 'browser'
    | 'settings' | 'clock' | 'notes' | 'reminders' | 'calendarapp' | 'photos' | 'camera' | 'stocks'
    | 'news' | 'podcasts' | 'appstore' | 'health' | 'shortcuts' | 'mail' | 'phone' | 'messages'
    | 'tv' | 'videocall' | 'weather' | 'calculator' | 'files' | 'voicememo' | 'fitness' | 'wallet'
    | 'books' | 'contacts' | 'findmy' | 'freeform' | 'journal' | 'applestore' | 'translate' | 'canva'
    | 'shazam' | 'athkar' | 'duolingo' | 'strava' | 'notion' | 'dropbox'
    | 'gov' | 'classifieds' | 'travel' | 'docs' | 'trading' | 'ride';

export type AppDef = {
    id: string;
    name: string;
    /** الاسم العربي الظاهر على الشاشة الرئيسية (العلامات التجارية تبقى باسمها) */
    ar?: string;
    keywords?: string;
    badge?: string;
    screen: ScreenKind;
    /** Main brand / accent colour of the app */
    brand: string;
    /** Screen background (behind status bar too) */
    bg?: string;
    /** Secondary accent */
    accent?: string;
    /** Dark status bar text on light headers */
    statusDark?: boolean;
    img?: string;
    apple?: AppleGlyphName;
    custom?: CustomIcon;
    long?: boolean;
};

export const A = (def: AppDef): AppDef => def;

export const APPS: Record<string, AppDef> = {
    /* ============ Built-in iOS apps (home page 1) ============ */
    calendar: { id: 'calendar', name: 'Calendar', ar: 'التقويم', keywords: 'تقويم مواعيد', apple: 'calendar', screen: 'calendarapp', brand: '#ff3b30', bg: '#f2f2f7', statusDark: true },
    photos: { id: 'photos', name: 'Photos', ar: 'الصور', keywords: 'صور معرض', img: 'photos', apple: 'photos', screen: 'photos', brand: '#ff9500', bg: '#000' },
    camera: { id: 'camera', name: 'Camera', ar: 'الكاميرا', keywords: 'كاميرا تصوير', img: 'camera', apple: 'camera', screen: 'camera', brand: '#1c1c1e', bg: '#000' },
    maps: { id: 'maps', name: 'Maps', ar: 'الخرائط', keywords: 'خرائط apple maps', img: 'maps', apple: 'maps', screen: 'maps', brand: '#34c759', bg: '#e9efe6' },
    tv: { id: 'tv', name: 'TV', ar: 'التلفزيون', keywords: 'apple tv تلفزيون افلام', img: 'tv', apple: 'tv', screen: 'tv', brand: '#ffffff', bg: '#000000' },
    clock: { id: 'clock', name: 'Clock', ar: 'الساعة', keywords: 'ساعة منبه مؤقت', apple: 'clock', screen: 'clock', brand: '#ff9f0a', bg: '#000000' },
    notes: { id: 'notes', name: 'Notes', ar: 'الملاحظات', keywords: 'ملاحظات مذكرات', img: 'notes', apple: 'notes', screen: 'notes', brand: '#ffcc00', bg: '#f6f2e8', statusDark: true },
    stocks: { id: 'stocks', name: 'Stocks', ar: 'الأسهم', keywords: 'اسهم تداول', img: 'stocks', apple: 'stocks', screen: 'stocks', brand: '#30d158', bg: '#000000' },
    news: { id: 'news', name: 'News', ar: 'الأخبار', keywords: 'اخبار', img: 'news', apple: 'news', screen: 'news', brand: '#ff375f', bg: '#f2f2f7', statusDark: true },
    podcasts: { id: 'podcasts', name: 'Podcasts', ar: 'البودكاست', keywords: 'بودكاست', img: 'podcasts', apple: 'podcasts', screen: 'podcasts', brand: '#9b4dff', bg: '#0d0a14' },
    appstore: { id: 'appstore', name: 'App Store', keywords: 'متجر التطبيقات', apple: 'appstore', screen: 'appstore', brand: '#0a84ff', bg: '#f2f2f7', statusDark: true },
    health: { id: 'health', name: 'Health', ar: 'الصحة', keywords: 'صحة خطوات', img: 'health', apple: 'health', screen: 'health', brand: '#ff2d55', bg: '#000000' },
    settings: { id: 'settings', name: 'Settings', ar: 'الإعدادات', keywords: 'اعدادات ضبط', img: 'settings', apple: 'settings', screen: 'settings', brand: '#8e8e93', bg: '#f2f2f7', statusDark: true, badge: '1' },
    shortcuts: { id: 'shortcuts', name: 'Shortcuts', ar: 'الاختصارات', keywords: 'اختصارات', img: 'shortcuts', apple: 'shortcuts', screen: 'shortcuts', brand: '#5e5ce6', bg: '#f2f2f7', statusDark: true },
    mail: { id: 'mail', name: 'Mail', ar: 'البريد', keywords: 'ايميل بريد', img: 'mail', apple: 'mail', screen: 'mail', brand: '#0a84ff', bg: '#f2f2f7', statusDark: true, badge: '6,608' },
    reminders: { id: 'reminders', name: 'Reminders', ar: 'التذكيرات', keywords: 'تذكيرات مهام', img: 'reminders', apple: 'reminders', screen: 'reminders', brand: '#ff9500', bg: '#f2f2f7', statusDark: true },
    phone: { id: 'phone', name: 'Phone', ar: 'الهاتف', keywords: 'اتصال اتصالات مفاتيح', img: 'phone', apple: 'phone', screen: 'phone', brand: '#34c759', bg: '#f2f2f7', statusDark: true },
    safari: { id: 'safari', name: 'Safari', ar: 'سفاري', keywords: 'متصفح انترنت', img: 'safari', apple: 'safari', screen: 'browser', brand: '#0a84ff', bg: '#f2f2f7', statusDark: true },
    messages: { id: 'messages', name: 'Messages', ar: 'الرسائل', keywords: 'رسائل sms ايميل', img: 'messages', apple: 'messages', screen: 'messages', brand: '#34c759', bg: '#000000' },
    music: { id: 'music', name: 'Music', ar: 'الموسيقى', keywords: 'موسيقى اغاني apple music', img: 'music', apple: 'music', screen: 'music', brand: '#fa2d48', bg: '#101012' },

    /* ============ Social & streaming ============ */
    whatsapp: { id: 'whatsapp', name: 'WhatsApp', keywords: 'واتس دردشة محادثات', img: 'whatsapp', screen: 'whatsapp', brand: '#25d366', bg: '#0b141a' },
    snapchat: { id: 'snapchat', name: 'Snapchat', keywords: 'سناب سنابشات', img: 'snapchat', screen: 'snapchat', brand: '#fffc00', bg: '#fffc00', statusDark: true },
    tiktok: { id: 'tiktok', name: 'TikTok', keywords: 'تيك توك تيكتوك فيديو', img: 'tiktok', screen: 'tiktok', brand: '#fe2c55', accent: '#25f4ee', bg: '#000000' },
    x: { id: 'x', name: 'X', keywords: 'تويتر twitter اكس', img: 'x', screen: 'x', brand: '#ffffff', accent: '#1d9bf0', bg: '#000000' },
    instagram: { id: 'instagram', name: 'Instagram', keywords: 'انستقرام انستا', img: 'instagram', screen: 'instagram', brand: '#e1306c', accent: '#f77737', bg: '#000000' },
    discord: { id: 'discord', name: 'Discord', keywords: 'دسكورد ديسكورد بث', img: 'discord', screen: 'discord', brand: '#5865f2', bg: '#313338' },
    kick: { id: 'kick', name: 'KICK', keywords: 'كيك بث مباشر ستريم', img: 'kick', screen: 'kick', brand: '#53fc18', bg: '#0b0e0d' },
    telegram: { id: 'telegram', name: 'Telegram', keywords: 'تلجرام تيليجرام', img: 'telegram', screen: 'telegram', brand: '#2aabee', bg: '#0e1621' },
    facebook: { id: 'facebook', name: 'Facebook', keywords: 'فيسبوك فيس', img: 'facebook', screen: 'facebook', brand: '#1877f2', bg: '#18191a' },
    messenger: { id: 'messenger', name: 'Messenger', keywords: 'ماسنجر مسنجر', img: 'messenger', screen: 'messages', brand: '#0084ff', bg: '#000000' },
    threads: { id: 'threads', name: 'Threads', keywords: 'ثريدز', img: 'threads', screen: 'threads', brand: '#ffffff', bg: '#000000' },
    linkedin: { id: 'linkedin', name: 'LinkedIn', keywords: 'لينكد ان وظائف', img: 'linkedin', screen: 'linkedin', brand: '#0a66c2', bg: '#0f1419' },
    reddit: { id: 'reddit', name: 'Reddit', keywords: 'ريديت', img: 'reddit', screen: 'reddit', brand: '#ff4500', bg: '#0b1416' },
    pinterest: { id: 'pinterest', name: 'Pinterest', keywords: 'بينترست صور افكار', img: 'pinterest', screen: 'pinterest', brand: '#e60023', bg: '#111111' },
    twitch: { id: 'twitch', name: 'Twitch', keywords: 'تويتش بث العاب', img: 'twitch', screen: 'twitch', brand: '#9146ff', bg: '#0e0e10' },
    youtube: { id: 'youtube', name: 'YouTube', keywords: 'يوتيوب فيديو', img: 'youtube', screen: 'youtube', brand: '#ff0033', bg: '#0f0f0f' },
    netflix: { id: 'netflix', name: 'Netflix', keywords: 'نتفلكس افلام مسلسلات', img: 'netflix', screen: 'netflix', brand: '#e50914', bg: '#000000' },
    spotify: { id: 'spotify', name: 'Spotify', keywords: 'سبوتيفاي اغاني', img: 'spotify', screen: 'music', brand: '#1db954', bg: '#121212' },
    shahid: { id: 'shahid', name: 'Shahid', keywords: 'شاهد مسلسلات', img: 'shahid', screen: 'shahid', brand: '#00c8ff', bg: '#070b18' },
    anghami: { id: 'anghami', name: 'Anghami', keywords: 'انغامي اغاني', img: 'anghami', screen: 'music', brand: '#a64dff', bg: '#0e0819' },
    soundcloud: { id: 'soundcloud', name: 'SoundCloud', keywords: 'ساوند كلاود', img: 'soundcloud', screen: 'music', brand: '#ff5500', bg: '#121212' },
    zoom: { id: 'zoom', name: 'Zoom', keywords: 'زوم اجتماعات', img: 'zoom', screen: 'videocall', brand: '#2d8cff', bg: '#0b1220' },
    'prime-video': { id: 'prime-video', name: 'Prime Video', keywords: 'برايم فيديو امازون', img: 'prime-video', screen: 'prime', brand: '#00a8e1', bg: '#00050d' },
    facetime: { id: 'facetime', name: 'FaceTime', keywords: 'فيس تايم مكالمة فيديو', img: 'facetime', apple: 'facetime', screen: 'videocall', brand: '#34c759', bg: '#0c1510' },

    /* ============ Google, work & shopping ============ */
    gmail: { id: 'gmail', name: 'Gmail', keywords: 'جيميل بريد قوقل', img: 'gmail', screen: 'mail', brand: '#ea4335', bg: '#f6f8fc', statusDark: true, custom: undefined },
    google: { id: 'google', name: 'Google', keywords: 'قوقل جوجل بحث', img: 'google', screen: 'browser', brand: '#4285f4', accent: '#ea4335', bg: '#ffffff', statusDark: true, long: true },
    'google-maps': { id: 'google-maps', name: 'Google Maps', keywords: 'خرائط قوقل', img: 'google-maps', screen: 'maps', brand: '#4285f4', accent: '#ea4335', bg: '#e9efe6', long: true },
    'google-drive': { id: 'google-drive', name: 'Google Drive', keywords: 'درايف ملفات', img: 'google-drive', screen: 'docs', brand: '#1fa463', accent: '#fbbc04', bg: '#ffffff', statusDark: true, long: true },
    'google-photos': { id: 'google-photos', name: 'Google Photos', keywords: 'صور قوقل', img: 'google-photos', screen: 'photos', brand: '#4285f4', bg: '#101114', long: true },
    'google-calendar': { id: 'google-calendar', name: 'Google Calendar', keywords: 'تقويم قوقل', img: 'google-calendar', screen: 'calendarapp', brand: '#4285f4', bg: '#f6f8fc', statusDark: true, long: true },
    'google-translate': { id: 'google-translate', name: 'Google Translate', keywords: 'ترجمة مترجم', img: 'google-translate', screen: 'translate', brand: '#4285f4', bg: '#f5f7fb', statusDark: true, long: true },
    chrome: { id: 'chrome', name: 'Chrome', keywords: 'كروم متصفح قوقل', img: 'chrome', screen: 'browser', brand: '#4285f4', accent: '#ea4335', bg: '#ffffff', statusDark: true },
    gemini: { id: 'gemini', name: 'Gemini', keywords: 'جيميني ذكاء اصطناعي', img: 'gemini', screen: 'ai', brand: '#8e7cff', accent: '#4dd0ff', bg: '#0b0b14' },
    'google-keep': { id: 'google-keep', name: 'Google Keep', keywords: 'ملاحظات قوقل', img: 'google-keep', screen: 'notes', brand: '#fbbc04', bg: '#fff9e6', statusDark: true, long: true },
    'google-docs': { id: 'google-docs', name: 'Google Docs', keywords: 'مستندات ملفات', img: 'google-docs', screen: 'docs', brand: '#4285f4', accent: '#34a853', bg: '#ffffff', statusDark: true, long: true },
    airbnb: { id: 'airbnb', name: 'Airbnb', keywords: 'اير بي ان بي شقق', img: 'airbnb', screen: 'travel', brand: '#ff5a5f', bg: '#f7f4f2', statusDark: true },
    aliexpress: { id: 'aliexpress', name: 'AliExpress', keywords: 'علي اكسبرس تسوق', img: 'aliexpress', screen: 'store', brand: '#e62e04', bg: '#160b08' },
    amazon: { id: 'amazon', name: 'Amazon', keywords: 'امازون تسوق', img: 'amazon', screen: 'store', brand: '#ff9900', accent: '#146eb4', bg: '#0f1419' },
    booking: { id: 'booking', name: 'Booking.com', keywords: 'بوكينج فنادق حجوزات', img: 'booking', screen: 'travel', brand: '#003580', accent: '#febb02', bg: '#f4f7fc', statusDark: true },
    ebay: { id: 'ebay', name: 'eBay', keywords: 'ايباي مزاد', img: 'ebay', screen: 'store', brand: '#e53238', accent: '#0064d2', bg: '#0d1117' },
    etsy: { id: 'etsy', name: 'Etsy', keywords: 'اتسي حرف', img: 'etsy', screen: 'store', brand: '#f1641e', bg: '#1b120d' },
    ikea: { id: 'ikea', name: 'IKEA', keywords: 'ايكيا اثاث', img: 'ikea', screen: 'store', brand: '#0058a3', accent: '#ffdb00', bg: '#f7f7f7', statusDark: true },
    noon: { id: 'noon', name: 'noon', keywords: 'نون تسوق', img: 'noon', screen: 'store', brand: '#feee00', accent: '#111111', bg: '#f5f5f5', statusDark: true },
    salla: { id: 'salla', name: 'Salla', keywords: 'سلة متجر', img: 'salla', screen: 'store', brand: '#00b894', bg: '#f4fbf8', statusDark: true },
    shein: { id: 'shein', name: 'SHEIN', keywords: 'شي ان ملابس', img: 'shein', screen: 'store', brand: '#ffffff', bg: '#0b0b0b' },
    temu: { id: 'temu', name: 'Temu', keywords: 'تيمو تسوق', img: 'temu', screen: 'store', brand: '#fb7701', bg: '#160d08' },
    googlemeet: { id: 'googlemeet', name: 'Google Meet', keywords: 'ميت اجتماعات قوقل', img: 'googlemeet', custom: 'googlemeet', screen: 'videocall', brand: '#00ac47', bg: '#202124', long: true },

    /* ============ Saudi favourites ============ */
    hungerstation: { id: 'hungerstation', name: 'HungerStation', keywords: 'هنقرستيشن هنقر ستشن توصيل طلبات', img: 'hungerstation', screen: 'food', brand: '#ff6b00', bg: '#120c08', long: true },
    jahez: { id: 'jahez', name: 'Jahez', keywords: 'جاهز توصيل طلبات', img: 'jahez', screen: 'food', brand: '#ffd100', accent: '#111111', bg: '#111111' },
    keeta: { id: 'keeta', name: 'Keeta', keywords: 'كيتا توصيل طلبات', img: 'keeta', screen: 'food', brand: '#ffd600', accent: '#111111', bg: '#121212' },
    marsool: { id: 'marsool', name: 'MRSOOL', keywords: 'مرسول توصيل مشاوير', img: 'marsool', screen: 'food', brand: '#ffc229', accent: '#111111', bg: '#121212' },
    nana: { id: 'nana', name: 'Nana', keywords: 'نعناع بقالة تموينات', img: 'nana', screen: 'food', brand: '#5cbf4a', accent: '#111111', bg: '#0d130c' },
    talabat: { id: 'talabat', name: 'talabat', keywords: 'طلبات توصيل', img: 'talabat', screen: 'food', brand: '#ff5a00', bg: '#140c08' },
    careem: { id: 'careem', name: 'Careem', keywords: 'كريم مشاوير تاكسي', img: 'careem', screen: 'ride', brand: '#00c48c', accent: '#111111', bg: '#e8efea' },
    uber: { id: 'uber', name: 'Uber', keywords: 'اوبر مشاوير تاكسي', img: 'uber', screen: 'ride', brand: '#ffffff', accent: '#000000', bg: '#e8efea' },
    alrajhi: { id: 'alrajhi', name: 'Al Rajhi', keywords: 'الراجحي بنك تحويلات', img: 'alrajhi', screen: 'finance', brand: '#1f4e9c', accent: '#f2b705', bg: '#f2f6fc', statusDark: true },
    snb: { id: 'snb', name: 'SNB', keywords: 'الاهلي بنك تحويلات', img: 'snb', screen: 'finance', brand: '#00a651', accent: '#123b2a', bg: '#f3f9f5', statusDark: true },
    tamara: { id: 'tamara', name: 'Tamara', keywords: 'تمارا تقسيط', img: 'tamara', screen: 'finance', brand: '#ff7a45', accent: '#111111', bg: '#fff8f3', statusDark: true },
    paypal: { id: 'paypal', name: 'PayPal', keywords: 'باي بال تحويلات', img: 'paypal', screen: 'finance', brand: '#003087', accent: '#009cde', bg: '#f5f8fc', statusDark: true },
    tradingview: { id: 'tradingview', name: 'TradingView', keywords: 'تداول اسهم عملات', img: 'tradingview', screen: 'trading', brand: '#2962ff', bg: '#131722', long: true },
    absher: { id: 'absher', name: 'Absher', keywords: 'ابشر حكومي', img: 'absher', screen: 'gov', brand: '#1d6f42', accent: '#d8b24a', bg: '#f1f7f3', statusDark: true },
    tawakkalna: { id: 'tawakkalna', name: 'Tawakkalna', keywords: 'توكلنا حكومي', img: 'tawakkalna', screen: 'gov', brand: '#0b8a5b', accent: '#7dd3ae', bg: '#f0faf5', statusDark: true, long: true },
    flynas: { id: 'flynas', name: 'flynas', keywords: 'طيران ناس حجز', img: 'flynas', screen: 'travel', brand: '#6c2c91', accent: '#f5c542', bg: '#f9f5fb', statusDark: true },
    saudia: { id: 'saudia', name: 'Saudia', keywords: 'الخطوط السعودية طيران', img: 'saudia', screen: 'travel', brand: '#00694e', accent: '#d4b45f', bg: '#f4faf7', statusDark: true },
    opensooq: { id: 'opensooq', name: 'OpenSooq', keywords: 'السوق المفتوح حراج بيع', img: 'opensooq', screen: 'classifieds', brand: '#f15a24', bg: '#f7f7f9', statusDark: true },
    aladhan: { id: 'aladhan', name: 'Athkar', ar: 'الأذكار', keywords: 'اذكار ادعية قران', img: 'aladhan', screen: 'athkar', brand: '#2dd4bf', bg: '#071a16' },
    stcpay: { id: 'stcpay', name: 'stc pay', keywords: 'اس تي سي باي محفظة', img: 'stcpay', custom: 'stcpay', screen: 'finance', brand: '#6c2bd9', accent: '#53fcb8', bg: '#f7f4ff', statusDark: true },
    tabby: { id: 'tabby', name: 'Tabby', keywords: 'تابي تقسيط', img: 'tabby', custom: 'tabby', screen: 'finance', brand: '#ff4f7d', accent: '#2a1a22', bg: '#fff7fa', statusDark: true },
    haraj: { id: 'haraj', name: 'Haraj', keywords: 'حراج بيع مزاد', img: 'haraj', custom: 'haraj', screen: 'classifieds', brand: '#e11d2e', bg: '#f7f5f0', statusDark: true },
    aqar: { id: 'aqar', name: 'Aqar', keywords: 'عقار عقارات ايجار', img: 'aqar', custom: 'aqar', screen: 'classifieds', brand: '#0b6be5', bg: '#f3f8ff', statusDark: true },

    /* ============ More essentials ============ */
    chatgpt: { id: 'chatgpt', name: 'ChatGPT', keywords: 'شات جي بي تي ذكاء', img: 'chatgpt', screen: 'ai', brand: '#10a37f', accent: '#19c37d', bg: '#212121' },
    claude: { id: 'claude', name: 'Claude', keywords: 'كلود ذكاء', img: 'claude', screen: 'ai', brand: '#d97757', accent: '#e8a487', bg: '#262624' },
    notion: { id: 'notion', name: 'Notion', keywords: 'نوشن ملاحظات', img: 'notion', screen: 'notion', brand: '#ffffff', bg: '#191919' },
    dropbox: { id: 'dropbox', name: 'Dropbox', keywords: 'دروب بوكس ملفات', img: 'dropbox', screen: 'files', brand: '#0061ff', accent: '#0061ff', bg: '#f5f8ff', statusDark: true },
    duolingo: { id: 'duolingo', name: 'Duolingo', keywords: 'دولينجو لغات', img: 'duolingo', screen: 'duolingo', brand: '#58cc02', bg: '#ffffff', statusDark: true },
    strava: { id: 'strava', name: 'Strava', keywords: 'سترافا رياضة جري', img: 'strava', screen: 'strava', brand: '#fc4c02', bg: '#0b0b0b' },
    weather: { id: 'weather', name: 'Weather', ar: 'الطقس', keywords: 'طقس حالة الجو', img: 'weather', apple: 'weather', screen: 'weather', brand: '#3db8ff', bg: '#0f2e63' },
    calculator: { id: 'calculator', name: 'Calculator', ar: 'الحاسبة', keywords: 'حاسبة حساب', img: 'calculator', apple: 'calculator', screen: 'calculator', brand: '#ff9f0a', bg: '#000000' },
    files: { id: 'files', name: 'Files', ar: 'الملفات', keywords: 'ملفات مستندات', img: 'files', apple: 'files', screen: 'files', brand: '#0a84ff', bg: '#f2f2f7', statusDark: true },
    'voice-memos': { id: 'voice-memos', name: 'Voice Memos', ar: 'المذكرات الصوتية', keywords: 'تسجيل صوت مذكرات', img: 'voicememo', apple: 'voicememo', screen: 'voicememo', brand: '#ff2d55', bg: '#111113', long: true },
    fitness: { id: 'fitness', name: 'Fitness', ar: 'اللياقة', keywords: 'لياقة رياضة مشي', img: 'fitness', apple: 'fitness', screen: 'fitness', brand: '#fa2d55', bg: '#000000' },
    wallet: { id: 'wallet', name: 'Wallet', ar: 'المحفظة', keywords: 'محفظة بطاقات مدى', img: 'wallet', apple: 'wallet', screen: 'wallet', brand: '#0a84ff', bg: '#000000' },
    books: { id: 'books', name: 'Books', ar: 'الكتب', keywords: 'كتب قراءة', img: 'books', apple: 'books', screen: 'books', brand: '#ff9500', bg: '#f8f4ec', statusDark: true },
    contacts: { id: 'contacts', name: 'Contacts', ar: 'جهات الاتصال', keywords: 'جهات اتصال', img: 'contacts', apple: 'contacts', screen: 'contacts', brand: '#8e8e93', bg: '#f2f2f7', statusDark: true },
    'find-my': { id: 'find-my', name: 'Find My', ar: 'تحديد موقعي', keywords: 'اين هاتفي موقع', img: 'findmy', apple: 'findmy', screen: 'findmy', brand: '#34c759', bg: '#dfe9df', long: true },
    freeform: { id: 'freeform', name: 'Freeform', keywords: 'رسم لوحة', img: 'freeform', apple: 'freeform', screen: 'freeform', brand: '#5ac8fa', bg: '#f2f2f7', statusDark: true },
    journal: { id: 'journal', name: 'Journal', ar: 'دفتر اليوميات', keywords: 'يوميات مذكرات', img: 'journal', apple: 'journal', screen: 'journal', brand: '#ff5e7a', bg: '#fff7f2', statusDark: true },
    'apple-store': { id: 'apple-store', name: 'Apple Store', keywords: 'متجر ابل ايفون', img: 'apple-store', apple: 'applestore', screen: 'applestore', brand: '#0a84ff', bg: '#f5f5f7', statusDark: true, long: true },
    canva: { id: 'canva', name: 'Canva', keywords: 'كانفا تصميم', img: 'canva', custom: 'canva', screen: 'canva', brand: '#00c4cc', accent: '#7d2ae8', bg: '#17122b' },
    shazam: { id: 'shazam', name: 'Shazam', keywords: 'شازام موسيقى', img: 'shazam', custom: 'shazam', screen: 'shazam', brand: '#0866ff', bg: '#07152e' },
    'translate-apple': { id: 'translate-apple', name: 'Translate', ar: 'الترجمة', keywords: 'ترجمة ابل', img: 'translate', apple: 'translate', screen: 'translate', brand: '#0a84ff', bg: '#f5f7fb', statusDark: true },
};

/* Which apps live on each home page (ids). Page 0 mirrors the reference screenshot. */
export const PAGE_APPS: string[][] = [
    ['calendar', 'photos', 'camera', 'maps', 'tv', 'clock', 'notes', 'stocks', 'news', 'podcasts', 'appstore', 'health', 'settings', 'shortcuts', 'mail', 'reminders'],
    ['whatsapp', 'snapchat', 'tiktok', 'x', 'instagram', 'discord', 'kick', 'telegram', 'facebook', 'messenger', 'threads', 'linkedin', 'reddit', 'pinterest', 'twitch', 'youtube', 'netflix', 'spotify', 'shahid', 'anghami', 'soundcloud', 'zoom', 'prime-video', 'facetime'],
    ['gmail', 'google', 'google-maps', 'google-drive', 'google-photos', 'google-calendar', 'google-translate', 'chrome', 'gemini', 'google-keep', 'google-docs', 'airbnb', 'aliexpress', 'amazon', 'booking', 'ebay', 'etsy', 'ikea', 'noon', 'salla', 'shein', 'temu', 'googlemeet'],
    ['hungerstation', 'jahez', 'keeta', 'marsool', 'nana', 'talabat', 'careem', 'uber', 'alrajhi', 'snb', 'tamara', 'paypal', 'tradingview', 'absher', 'tawakkalna', 'flynas', 'saudia', 'opensooq', 'aladhan', 'stcpay', 'tabby', 'haraj', 'aqar'],
    ['chatgpt', 'claude', 'notion', 'dropbox', 'duolingo', 'strava', 'weather', 'calculator', 'files', 'voice-memos', 'fitness', 'wallet', 'books', 'contacts', 'find-my', 'freeform', 'journal', 'apple-store', 'canva', 'shazam', 'translate-apple'],
];

export const DOCK_APPS = ['phone', 'safari', 'messages', 'music'];
export const PAGE_LABELS = ['الرئيسية', 'تواصل وبث', 'جوجل وتسوق', 'السعودية', 'المزيد'];

export const ALL_APP_LIST: AppDef[] = Object.values(APPS);

/* Widget is part of page 0 */
export const HOME_WIDGETS = ['batteries'];

export const AppIcon: React.FC<{ app: AppDef; now?: Date; className?: string }> = ({ app, now, className }) => {
    let body: React.ReactNode;
    if (app.img) body = <img src={`abu-saad/apps/${app.img}.jpg`} alt="" draggable={false} loading="lazy" />;
    else if (app.apple) body = <AppleGlyph name={app.apple} now={now} />;
    else if (app.custom === 'googlemeet') body = <GoogleMeetGlyph />;
    else if (app.custom === 'canva') body = <CanvaGlyph />;
    else if (app.custom === 'shazam') body = <ShazamGlyph />;
    else if (app.custom === 'stcpay') body = <StcPayGlyph />;
    else if (app.custom === 'tabby') body = <TabbyGlyph />;
    else if (app.custom === 'haraj') body = <HarajGlyph />;
    else if (app.custom === 'aqar') body = <AqarGlyph />;
    return <span className={`asp-icon-art ${className || ''}`}>{body}</span>;
};
