import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, P1Switch, useToast, P1Toast } from '../page1/P1Kit';
import { translateTextAI } from '../page2/p2-wa-ai';
import { px } from '../pages/media';
import './page5-c.css';

const Ico = P1Icon;
const STORE_KEY = 'iabs-translate-v1';

/* =====================================================================
   Page 5 — Translate (ترجمة فعليّة · محادثة · كاميرا · مفضلة وسجل)
   ===================================================================== */
type Lang = 'ar' | 'en' | 'es' | 'fr' | 'tr';
type Phrase = { id: string; cat: string; ar: string; en: string; es?: string; fr?: string; tr?: string };

const LANGS: { k: Lang; name: string; native: string; code: string; voice: string }[] = [
    { k: 'ar', name: 'العربية', native: 'Arabic', code: 'AR', voice: 'ar-SA' },
    { k: 'en', name: 'الإنجليزية', native: 'English', code: 'EN', voice: 'en-US' },
    { k: 'es', name: 'الإسبانية', native: 'Español', code: 'ES', voice: 'es-ES' },
    { k: 'fr', name: 'الفرنسية', native: 'Français', code: 'FR', voice: 'fr-FR' },
    { k: 'tr', name: 'التركية', native: 'Türkçe', code: 'TR', voice: 'tr-TR' },
];
const L = (k: Lang) => LANGS.find(l => l.k === k)!;

const CATS: { k: string; l: string; ic: string }[] = [
    { k: 'all', l: 'الكل', ic: 'grid' },
    { k: 'greet', l: 'تحيات', ic: 'message' },
    { k: 'travel', l: 'سفر', ic: 'plane' },
    { k: 'food', l: 'طعام', ic: 'food' },
    { k: 'shop', l: 'تسوق', ic: 'bag' },
    { k: 'dir', l: 'اتجاهات', ic: 'compass' },
    { k: 'hotel', l: 'فندق', ic: 'home' },
    { k: 'sos', l: 'طوارئ', ic: 'shield' },
    { k: 'small', l: 'دردشة', ic: 'comment' },
];

const PHRASES: Phrase[] = ([
    ['hello', 'greet', 'Hello', 'مرحباً', 'Hola', 'Bonjour', 'Merhaba'],
    ['thanks', 'greet', 'Thank you very much', 'شكراً جزيلاً', 'Muchas gracias', 'Merci beaucoup', 'Çok teşekkür ederim'],
    ['howareyou', 'greet', 'How are you?', 'كيف حالك؟', '¿Cómo estás?', 'Comment ça va ?', 'Nasılsın?'],
    ['nicetomeet', 'greet', 'Nice to meet you', 'تشرفنا بلقائك', 'Mucho gusto', 'Enchanté', 'Tanıştığımıza memnun oldum'],
    ['goodbye', 'greet', 'Goodbye, see you later', 'مع السلامة، أراك لاحقاً', 'Adiós, hasta luego', 'Au revoir, à plus tard', 'Hoşça kal, sonra görüşürüz'],
    ['yes', 'greet', 'Yes', 'نعم', 'Sí', 'Oui', 'Evet'],
    ['no', 'greet', 'No', 'لا', 'No', 'Non', 'Hayır'],
    ['please', 'greet', 'Please', 'من فضلك', 'Por favor', "S'il vous plaît", 'Lütfen'],
    ['sorry', 'greet', "I'm sorry", 'أنا آسف', 'Lo siento', 'Je suis désolé', 'Üzgünüm'],
    ['excuseme', 'greet', 'Excuse me', 'عفواً، لو سمحت', 'Disculpe', 'Excusez-moi', 'Affedersiniz'],
    ['dontunderstand', 'greet', "I don't understand", 'أنا لا أفهم', 'No entiendo', 'Je ne comprends pas', 'Anlamıyorum'],
    ['speakenglish', 'greet', 'Do you speak English?', 'هل تتحدث الإنجليزية؟', '¿Habla inglés?', 'Parlez-vous anglais ?', 'İngilizce biliyor musunuz?'],
    ['welcome', 'greet', "You're welcome", 'على الرحب والسعة'],
    ['goodmorning', 'greet', 'Good morning', 'صباح الخير'],
    ['goodevening', 'greet', 'Good evening', 'مساء الخير'],
    ['goodnight', 'greet', 'Good night', 'تصبح على خير'],
    ['noproblem', 'greet', 'No problem', 'لا مشكلة'],
    ['myname', 'greet', "My name is... I'm from Saudi Arabia", 'اسمي… أنا من السعودية'],
    ['seeyou', 'greet', 'See you tomorrow', 'أراك غداً'],
    ['congrats', 'greet', 'Congratulations!', 'ألف مبروك!'],
    ['birthday', 'greet', 'Happy birthday!', 'عيد ميلاد سعيد!'],
    ['onemoment', 'greet', 'One moment, please', 'لحظة من فضلك'],
    ['noenglish', 'greet', "I don't speak English well", 'لا أتحدث الإنجليزية جيداً'],
    ['repeat', 'greet', 'Can you repeat that, please?', 'هل يمكنك إعادة ذلك من فضلك؟'],
    ['slowly', 'small', 'Can you speak more slowly?', 'هل يمكنك التحدث ببطء أكثر؟'],
    ['writedown', 'small', 'Could you write it down?', 'هل يمكنك كتابتها؟'],
    ['passport', 'travel', 'Here is my passport', 'هذا هو جواز سفري'],
    ['lostluggage', 'travel', 'My luggage is missing', 'أمتِعتي مفقودة'],
    ['gate', 'travel', 'Which gate is my flight?', 'ما بوابة رحلتي؟'],
    ['delayed', 'travel', 'The flight is delayed', 'الرحلة متأخرة'],
    ['boardingpass', 'travel', 'Where can I get a boarding pass?', 'أين يمكنني الحصول على بطاقة الصعود؟'],
    ['customs', 'travel', 'I have nothing to declare', 'ليس لدي ما أصرّح به'],
    ['baggage', 'travel', 'Where is the baggage claim?', 'أين استلام الأمتعة؟'],
    ['airport', 'travel', 'Where is the airport?', 'أين المطار؟', '¿Dónde está el aeropuerto?', "Où est l'aéroport ?", 'Havalimanı nerede?'],
    ['taxihotel', 'travel', 'Take me to this hotel, please', 'خذني إلى هذا الفندق من فضلك'],
    ['howfar', 'travel', 'How far is it from here?', 'كم يبعد عن هنا؟'],
    ['stophere', 'travel', 'Please stop here', 'قف هنا من فضلك'],
    ['calltaxi', 'travel', 'Please call a taxi', 'من فضلك اتصل بسيارة أجرة', 'Por favor, llame a un taxi', "Appelez un taxi, s'il vous plaît", 'Lütfen bir taksi çağırın'],
    ['ticketoffice', 'travel', 'Where is the ticket office?', 'أين مكتب التذاكر؟'],
    ['seat', 'travel', 'Is this seat taken?', 'هل هذا المقعد محجوز؟'],
    ['entrance', 'travel', 'Where is the entrance?', 'أين المدخل؟'],
    ['wifi', 'travel', 'What is the Wi-Fi password?', 'ما كلمة سر الواي فاي؟', '¿Cuál es la contraseña del wifi?', 'Quel est le mot de passe du Wi-Fi ?', 'Wi-Fi şifresi nedir?'],
    ['time', 'small', 'What time is it?', 'كم الساعة؟', '¿Qué hora es?', 'Quelle heure est-il ?', 'Saat kaç?'],
    ['date', 'small', 'What is the date today?', 'ما تاريخ اليوم؟'],
    ['weather', 'small', 'The weather is very hot today', 'الجو حار جداً اليوم'],
    ['tomorrow', 'small', 'Tomorrow morning', 'غداً صباحاً'],
    ['today', 'small', 'This evening', 'هذا المساء'],
    ['water', 'food', 'A bottle of water, please', 'زجاجة ماء من فضلك', 'Una botella de agua, por favor', "Une bouteille d'eau, s'il vous plaît", 'Bir şişe su, lütfen'],
    ['bill', 'food', 'The bill, please', 'الحساب من فضلك', 'La cuenta, por favor', "L'addition, s'il vous plaît", 'Hesap, lütfen'],
    ['table2', 'food', 'A table for two, please', 'طاولة لشخصين من فضلك'],
    ['menu', 'food', 'Could I see the menu, please?', 'هل يمكنني رؤية القائمة من فضلك؟'],
    ['vegetarian', 'food', 'I am vegetarian', 'أنا نباتي'],
    ['nosugar', 'food', 'No sugar, please', 'بدون سكر من فضلك'],
    ['delicious', 'food', 'The food is delicious', 'الطعام لذيذ'],
    ['coffee', 'food', 'Two coffees, please', 'قهوتان من فضلك'],
    ['spicy', 'food', 'Not too spicy, please', 'ليس حاراً جداً من فضلك'],
    ['howmuch', 'shop', 'How much does it cost?', 'كم سعر هذا؟', '¿Cuánto cuesta?', 'Combien ça coûte ?', 'Bu ne kadar?'],
    ['expensiv', 'shop', "It's too expensive", 'هذا غالٍ جداً', 'Es demasiado caro', "C'est trop cher", 'Bu çok pahalı'],
    ['kilo', 'shop', 'How much is a kilo of dates?', 'كم سعر كيلو التمر؟'],
    ['discount', 'shop', 'Is there a discount?', 'هل هناك خصم؟'],
    ['card', 'shop', 'Can I pay by card?', 'هل يمكنني الدفع بالبطاقة؟'],
    ['tryon', 'shop', 'Can I try this on?', 'هل يمكنني تجربته؟'],
    ['larger', 'shop', 'Do you have this in a larger size?', 'هل لديك هذا بمقاس أكبر؟'],
    ['receipt', 'shop', 'Could I have the receipt?', 'هل يمكنني الحصول على الفاتورة؟'],
    ['opennow', 'shop', 'Is it open now?', 'هل هو مفتوح الآن؟'],
    ['bathroom', 'dir', 'Where is the bathroom?', 'أين دورة المياه؟', '¿Dónde está el baño?', 'Où sont les toilettes ?', 'Tuvalet nerede?'],
    ['turnright', 'dir', 'Turn right at the traffic light', 'انعطف يميناً عند الإشارة'],
    ['straight', 'dir', 'Go straight ahead', 'امشِ إلى الأمام مباشرة'],
    ['mosque', 'dir', 'Is there a mosque nearby?', 'هل يوجد مسجد قريب؟'],
    ['findtaxi', 'dir', 'Where can I find a taxi?', 'أين أجد سيارة أجرة؟'],
    ['pharmacy', 'dir', 'Where is the nearest pharmacy?', 'أين أقرب صيدلية؟'],
    ['reservation', 'hotel', 'I have a reservation', 'لدي حجز', 'Tengo una reserva', "J'ai une réservation", 'Rezervasyonum var'],
    ['resname', 'hotel', 'The reservation is under the name Abu Saad', 'الحجز باسم أبو سعد'],
    ['night', 'hotel', 'How much for one night?', 'كم سعر الليلة؟'],
    ['breakfast', 'hotel', 'Is breakfast included?', 'هل الإفطار مشمول؟'],
    ['checkout', 'hotel', 'What time is check-out?', 'ما موعد تسجيل المغادرة؟'],
    ['towel', 'hotel', 'Could I have an extra towel?', 'هل يمكنني الحصول على منشفة إضافية؟'],
    ['help', 'sos', 'Help me, please!', 'ساعدني من فضلك!', '¡Ayúdeme, por favor!', "Aidez-moi, s'il vous plaît !", 'Lütfen bana yardım edin!'],
    ['doctor', 'sos', 'I need a doctor', 'أحتاج إلى طبيب', 'Necesito un médico', "J'ai besoin d'un médecin", 'Bir doktora ihtiyacım var'],
    ['police', 'sos', 'Call the police', 'اتصل بالشرطة'],
    ['ambulance', 'sos', 'Call an ambulance', 'اتصل بالإسعاف'],
    ['allergic', 'sos', "I'm allergic to nuts", 'لدي حساسية من المكسرات'],
    ['headache', 'sos', 'I have a headache', 'أشعر بصداع'],
    ['meds', 'sos', 'Where can I buy medicine?', 'أين يمكنني شراء دواء؟'],
    ['emergency', 'sos', "It's an emergency", 'إنها حالة طارئة'],
    ['myphone', 'sos', 'Where is my phone?', 'أين هاتفي؟'],
    ['whatname', 'small', 'What is your name?', 'ما اسمك؟'],
    ['fromwhere', 'small', 'Where are you from?', 'من أين أنت؟'],
    ['dontknow', 'small', "I don't know", 'لا أعرف'],
    ['understandq', 'small', 'Do you understand?', 'هل تفهم؟'],
] as [string, string, string, string, string?, string?, string?][]).map(([id, cat, en, ar, es, fr, tr]) => ({ id, cat, en, ar, es, fr, tr }));

/* كلمات للمساعدة في الترجمة الحرفية التقريبية (عربي ↔ إنجليزي) */
const WORDS: [string, string][] = [
    ['أنا', 'I'], ['أنت', 'you'], ['هو', 'he'], ['هي', 'she'], ['نحن', 'we'], ['هم', 'they'],
    ['أريد', 'want'], ['أحتاج', 'need'], ['لدي', 'have'], ['اذهب', 'go'], ['تعال', 'come'], ['اتصل', 'call'],
    ['ادفع', 'pay'], ['اشتر', 'buy'], ['مساعدة', 'help'], ['أفهم', 'understand'], ['أعرف', 'know'], ['تحدث', 'speak'],
    ['ماء', 'water'], ['قهوة', 'coffee'], ['شاي', 'tea'], ['خبز', 'bread'], ['دجاج', 'chicken'], ['أرز', 'rice'], ['لحم', 'meat'],
    ['سمك', 'fish'], ['فاكهة', 'fruit'], ['تفاح', 'apple'], ['حليب', 'milk'], ['سكر', 'sugar'], ['ملح', 'salt'], ['عصير', 'juice'],
    ['فطور', 'breakfast'], ['غداء', 'lunch'], ['عشاء', 'dinner'], ['طعام', 'food'], ['مطعم', 'restaurant'], ['قائمة', 'menu'],
    ['فندق', 'hotel'], ['مطار', 'airport'], ['مستشفى', 'hospital'], ['صيدلية', 'pharmacy'], ['طبيب', 'doctor'], ['شرطة', 'police'],
    ['تاكسي', 'taxi'], ['سيارة', 'car'], ['حافلة', 'bus'], ['قطار', 'train'], ['طائرة', 'plane'], ['تذكرة', 'ticket'],
    ['جواز', 'passport'], ['حقيبة', 'bag'], ['هاتف', 'phone'], ['نقود', 'money'], ['سعر', 'price'], ['رخيص', 'cheap'], ['غالي', 'expensive'],
    ['كبير', 'big'], ['صغير', 'small'], ['جيد', 'good'], ['سيئ', 'bad'], ['حار', 'hot'], ['بارد', 'cold'], ['اليوم', 'today'],
    ['غداً', 'tomorrow'], ['أمس', 'yesterday'], ['الآن', 'now'], ['صباح', 'morning'], ['مساء', 'evening'], ['ليل', 'night'],
    ['يوم', 'day'], ['أسبوع', 'week'], ['شهر', 'month'], ['سنة', 'year'], ['ساعة', 'hour'], ['دقيقة', 'minute'], ['وقت', 'time'],
    ['أين', 'where'], ['متى', 'when'], ['ماذا', 'what'], ['لماذا', 'why'], ['كيف', 'how'], ['من', 'who'],
    ['نعم', 'yes'], ['لا', 'no'], ['شكراً', 'thanks'], ['آسف', 'sorry'], ['مرحباً', 'hello'], ['مفتوح', 'open'], ['مغلق', 'closed'],
    ['هنا', 'here'], ['هناك', 'there'], ['يسار', 'left'], ['يمين', 'right'], ['شارع', 'street'], ['طريق', 'road'], ['سوق', 'market'],
    ['بنك', 'bank'], ['مسجد', 'mosque'], ['غرفة', 'room'], ['مفتاح', 'key'], ['فاتورة', 'bill'], ['طاولة', 'table'], ['مقعد', 'seat'],
    ['حجز', 'reservation'], ['جميل', 'beautiful'], ['جداً', 'very'], ['مع', 'with'], ['بدون', 'without'], ['قريب', 'near'], ['بعيد', 'far'],
    ['إلى', 'to'], ['في', 'in'], ['على', 'on'], ['أكثر', 'more'], ['أقل', 'less'], ['الإنجليزية', 'English'], ['العربية', 'Arabic'],
];

const norm = (s: string) => s.trim().toLowerCase()
    .replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىي]/g, 'ي')
    .replace(/[؟?!.,،؛:;'"«»()]/g, '').replace(/\s+/g, ' ').trim();
const isAr = (s: string) => /[\u0600-\u06FF]/.test(s);
const detect = (s: string): Lang => (isAr(s) ? 'ar' : 'en');

const EN2AR: Record<string, string> = {};
const AR2EN: Record<string, string> = {};
WORDS.forEach(([ar, en]) => {
    const nEn = norm(en); if (!(nEn in EN2AR)) EN2AR[nEn] = ar;
    const nAr = norm(ar); if (!(nAr in AR2EN)) AR2EN[nAr] = en;
});

function literal(text: string, from: Lang, to: Lang): string | null {
    if (!((from === 'ar' && to === 'en') || (from === 'en' && to === 'ar'))) return null;
    const tokens = text.split(/\s+/).filter(Boolean);
    if (!tokens.length) return null;
    let hit = 0; const out: string[] = [];
    for (const tk of tokens) {
        const clean = tk.replace(/[؟?!.,،؛:;'"()]/g, '');
        if (!clean) continue;
        const n = norm(clean);
        let v: string | undefined;
        if (from === 'ar') {
            v = AR2EN[n] || (n.startsWith('و') ? AR2EN[n.slice(1)] : undefined) || (n.startsWith('ف') ? AR2EN[n.slice(1)] : undefined);
            if (!v && n.startsWith('ال')) v = AR2EN[n.slice(2)];
        } else {
            v = EN2AR[n];
        }
        if (v) { hit++; out.push(v); } else out.push(clean);
    }
    return tokens.length && hit / tokens.length >= 0.6 ? out.join(' ') : null;
}

type Res = { kind: 'empty' | 'same' | 'phrase' | 'literal' | 'missing' | 'unsupported'; dst?: string; phrase?: Phrase };
function translateNow(text: string, from: Lang, to: Lang): Res {
    const t = text.trim();
    if (!t) return { kind: 'empty' };
    if (from === to) return { kind: 'same', dst: t };
    if (from === 'es' || from === 'fr' || from === 'tr') {
        if (to !== 'en' && to !== 'ar') return { kind: 'missing' };
    }
    const n = norm(t);
    const p = PHRASES.find(x => x[from] && norm(x[from] as string) === n);
    if (p) {
        const d = p[to];
        if (d) return { kind: 'phrase', dst: d, phrase: p };
        return { kind: 'unsupported', phrase: p };
    }
    const lit = literal(t, from, to);
    if (lit) return { kind: 'literal', dst: lit };
    return { kind: 'missing' };
}
const trPhrase = (p: Phrase, l: Lang): string | undefined => p[l];

type HistItem = { id: string; from: Lang; to: Lang; src: string; dst: string; ts: number };
type ConvMsg = { id: string; side: 'a' | 'b'; src: string; dst: string; from: Lang; to: Lang };
type Scene = { id: string; label: string; ic: string; img: string; signs: { top: number; left: number; width: number; rot: number; en: string; ar: string }[] };

const SCENES: Scene[] = [
    {
        id: 'cafe', label: 'قائمة مقهى', ic: 'food', img: px('coffee2', 1),
        signs: [
            { top: 9, left: 18, width: 64, rot: -2, en: 'COFFEE & BAKERY', ar: 'مقهى ومخبز' },
            { top: 40, left: 9, width: 46, rot: 1, en: 'FRESH PASTRIES', ar: 'معجنات طازجة' },
            { top: 56, left: 46, width: 46, rot: -1, en: 'FREE WI-FI', ar: 'واي فاي مجاني' },
            { top: 73, left: 20, width: 60, rot: 0, en: 'OPEN DAILY 7 AM – 11 PM', ar: 'مفتوح يومياً ٧ ص – ١١ م' },
        ],
    },
    {
        id: 'airport', label: 'لافتة مطار', ic: 'plane', img: px('plane', 2),
        signs: [
            { top: 12, left: 16, width: 68, rot: 0, en: 'DEPARTURES', ar: 'المغادرة' },
            { top: 36, left: 8, width: 42, rot: 1, en: 'GATE B14', ar: 'البوابة ب١٤' },
            { top: 42, left: 54, width: 38, rot: -1, en: 'TAXI', ar: 'سيارات أجرة' },
            { top: 68, left: 15, width: 70, rot: 0, en: 'PASSPORT CONTROL', ar: 'مراقبة الجوازات' },
        ],
    },
    {
        id: 'pharmacy', label: 'لافتة صيدلية', ic: 'shield', img: px('dest', 5),
        signs: [
            { top: 10, left: 26, width: 50, rot: -1, en: 'PHARMACY', ar: 'صيدلية' },
            { top: 34, left: 14, width: 72, rot: 0, en: 'OPEN 24 HOURS', ar: 'مفتوح ٢٤ ساعة' },
            { top: 56, left: 9, width: 40, rot: 1, en: 'FIRST AID', ar: 'الإسعافات الأولية' },
            { top: 64, left: 55, width: 37, rot: -1, en: 'PRESCRIPTIONS', ar: 'الوصفات الطبية' },
        ],
    },
];
const PRIORITY = ['greet', 'travel', 'food', 'sos', 'shop', 'dir', 'hotel', 'small'];

function loadStore(): { history: HistItem[]; favs: HistItem[] } {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
            const p = JSON.parse(raw);
            if (Array.isArray(p.history) && Array.isArray(p.favs)) return { history: p.history, favs: p.favs };
        }
    } catch { /* ignore */ }
    return { history: [], favs: [] };
}

export const TranslateApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [tab, setTab] = useState<'tr' | 'conv' | 'cam'>('tr');
    const [from, setFrom] = useState<Lang>('ar');
    const [to, setTo] = useState<Lang>('en');
    const [text, setText] = useState('');
    const [swapAnim, setSwapAnim] = useState(false);
    const [cat, setCat] = useState('all');
    const [picker, setPicker] = useState<'from' | 'to' | null>(null);
    const [pickTab, setPickTab] = useState<'from' | 'to'>('from');
    const [histOpen, setHistOpen] = useState(false);
    const [histTab, setHistTab] = useState<'hist' | 'fav'>('hist');
    const stored = useRef(loadStore());
    const [history, setHistory] = useState<HistItem[]>(stored.current.history);
    const [favs, setFavs] = useState<HistItem[]>(stored.current.favs);
    const [voiceFor, setVoiceFor] = useState<'tr' | 'a' | 'b' | null>(null);
    const [voiceText, setVoiceText] = useState('');
    const [msgs, setMsgs] = useState<ConvMsg[]>([]);
    const [autoSpeak, setAutoSpeak] = useState(true);
    const [camIdx, setCamIdx] = useState(0);
    const [scanning, setScanning] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [flash, setFlash] = useState(false);
    const [aiDst, setAiDst] = useState('');
    const [aiBusy, setAiBusy] = useState(false);
    const scanTimer = useRef<number | null>(null);
    const aiSeq = useRef(0);

    useEffect(() => {
        try { localStorage.setItem(STORE_KEY, JSON.stringify({ history: history.slice(0, 40), favs })); } catch { /* ignore */ }
    }, [history, favs]);
    useEffect(() => () => { if (scanTimer.current) clearTimeout(scanTimer.current); }, []);

    const res = useMemo<Res>(() => translateNow(text, from, to), [text, from, to]);

    useEffect(() => {
        const t = text.trim();
        if (!t || (res.kind !== 'missing' && res.kind !== 'unsupported' && res.kind !== 'literal')) {
            setAiDst('');
            setAiBusy(false);
            return;
        }
        const mySeq = ++aiSeq.current;
        setAiBusy(true);
        const timer = window.setTimeout(async () => {
            try {
                const translated = await translateTextAI(t, L(from).native, L(to).native);
                if (mySeq === aiSeq.current) setAiDst(translated);
            } catch {
                if (mySeq === aiSeq.current) setAiDst('');
            } finally {
                if (mySeq === aiSeq.current) setAiBusy(false);
            }
        }, 320);
        return () => window.clearTimeout(timer);
    }, [text, from, to, res.kind]);

    const dst = aiDst || res.dst || '';
    const srcLabel = L(from).name, dstLabel = L(to).name;
    const favId = `${from}|${to}|${text.trim()}`;
    const isFav = favs.some(f => f.id === favId);

    /* حفظ تلقائي في السجل بعد توقف الكتابة */
    useEffect(() => {
        if (!text.trim() || !dst || res.kind === 'empty' || res.kind === 'unsupported') return;
        const t = window.setTimeout(() => {
            setHistory(h => {
                const id = `${from}|${to}|${text.trim()}`;
                if (h[0]?.id === id) return h;
                return [{ id, from, to, src: text.trim(), dst, ts: Date.now() }, ...h.filter(x => x.id !== id)].slice(0, 40);
            });
        }, 1000);
        return () => clearTimeout(t);
    }, [text, dst, from, to, res.kind]);

    /* ---------- helpers ---------- */
    const speak = (t: string, lang: Lang) => {
        if (!t) return;
        try {
            if (typeof window === 'undefined' || !('speechSynthesis' in window)) { toast.show('النطق غير مدعوم على هذا الجهاز'); return; }
            const u = new SpeechSynthesisUtterance(t);
            u.lang = L(lang).voice; u.rate = 0.94;
            window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
            toast.show('🔊 جارٍ النطق…');
        } catch { toast.show('تعذّر تشغيل النطق'); }
    };
    const copy = (t: string, label = 'تم النسخ ✓') => {
        try { navigator.clipboard?.writeText(t).then(() => toast.show(label)).catch(() => toast.show(label)); } catch { toast.show(label); }
    };
    const swap = () => {
        setSwapAnim(true); window.setTimeout(() => setSwapAnim(false), 320);
        setFrom(to); setTo(from); setText(dst || text);
    };
    const onInput = (v: string) => {
        setText(v);
        const d = detect(v);
        if (v.trim() && ['ar', 'en'].includes(from) && d !== from && d === to) { setFrom(to); setTo(from); }
    };
    const toggleFav = () => {
        if (!dst) { toast.show('لا توجد ترجمة لحفظها'); return; }
        if (isFav) { setFavs(f => f.filter(x => x.id !== favId)); toast.show('تمت الإزالة من المفضلة'); }
        else { setFavs(f => [{ id: favId, from, to, src: text.trim(), dst, ts: Date.now() }, ...f]); toast.show('تمت الإضافة إلى المفضلة ★'); }
    };
    const openPicker = (which: 'from' | 'to') => { setPicker(which); setPickTab(which); };
    const chooseLang = (k: Lang) => {
        if (pickTab === 'from') { if (k === to) setTo(from); setFrom(k); }
        else { if (k === from) setFrom(to); setTo(k); }
        setPicker(null);
    };
    const snapshot = (): HistItem[] => (dst ? [{ id: favId, from, to, src: text.trim(), dst, ts: Date.now() }] : []);

    const pickPhraseForInput = (srcTxt: string) => setText(srcTxt);

    const phrasesFor = (lang: Lang, other: Lang) => {
        const ok = PHRASES.filter(p => p[lang] && p[other]);
        return [...ok].sort((a, b) => PRIORITY.indexOf(a.cat) - PRIORITY.indexOf(b.cat)).slice(0, 12);
    };
    const voiceLang: Lang = voiceFor === 'b' ? to : from;
    const voiceOther: Lang = voiceFor === 'b' ? from : to;

    /* ---------- conversation ---------- */
    const addConv = async (side: 'a' | 'b', srcTxt: string) => {
        const f = side === 'a' ? from : to;
        const t = side === 'a' ? to : from;
        const s = srcTxt.trim();
        if (!s) { toast.show('اكتب أو اختر عبارة أولاً'); return; }
        const r = translateNow(s, f, t);
        let outTxt = r.dst || '';
        if (!outTxt || r.kind === 'literal') {
            try {
                outTxt = await translateTextAI(s, L(f).native, L(t).native);
            } catch { /* fallback to literal */ }
        }
        if (!outTxt) { toast.show('لم أجد ترجمة لهذه العبارة'); return; }
        setMsgs(m => [...m, { id: 'm' + Date.now() + Math.random(), side, src: s, dst: outTxt, from: f, to: t }]);
        if (autoSpeak) { try { const u = new SpeechSynthesisUtterance(outTxt); u.lang = L(t).voice; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } catch { /* ignore */ } }
        setVoiceText(''); setVoiceFor(null);
    };
    const submitVoice = () => {
        if (voiceFor === 'tr') {
            if (!voiceText.trim()) { toast.show('اختر عبارة أو اكتب نصاً'); return; }
            setText(voiceText.trim()); setVoiceFor(null); setVoiceText('');
        } else if (voiceFor === 'a' || voiceFor === 'b') {
            addConv(voiceFor, voiceText);
        }
    };

    /* ---------- camera ---------- */
    const scene = SCENES[camIdx];
    const runScan = () => {
        if (scanning) return;
        setScanned(false); setScanning(true);
        const flip = () => { setFlash(true); window.setTimeout(() => setFlash(false), 180); };
        flip();
        if (scanTimer.current) clearTimeout(scanTimer.current);
        scanTimer.current = window.setTimeout(() => {
            setScanning(false); setScanned(true); toast.show('تمت ترجمة اللافتة ✓');
        }, 1700);
    };
    const pickScene = (i: number) => {
        if (scanTimer.current) clearTimeout(scanTimer.current);
        setCamIdx(i); setScanning(false); setScanned(false);
    };

    /* ---------- derived lists ---------- */
    const allRows = useMemo(() => {
        const list = cat === 'all' ? PHRASES : PHRASES.filter(p => p.cat === cat);
        return list.slice(0, cat === 'all' ? 16 : 30);
    }, [cat]);
    const suggest = useMemo(() => {
        const ok = PHRASES.filter(p => p[from] && p[to]);
        const cur = cat !== 'all' ? ok.filter(p => p.cat === cat) : ok;
        const pool = cur.length ? cur : ok;
        return pool.slice(0, 4);
    }, [from, to, cat]);
    const altTarget: Lang = to === 'ar' ? 'en' : 'ar';
    const recent = history.slice(0, 5);
    const catLabel = (k: string) => k === 'all' ? 'عبارات شائعة' : CATS.find(c => c.k === k)?.l || '';

    /* ============================================================ CAMERA TAB */
    const camView = (
        <>
            <div className="p5tr-cam">
                <img key={scene.id} src={scene.img} alt="" className="p5tr-camimg" />
                <div className="p5tr-camshade" />
                <div className="p5tr-camtop">
                    <span><Ico n="camera" s={12} /> {L(from).code} → {L(to).code}</span>
                    <span className={scanned ? 'ok' : ''}>{scanning ? 'جارٍ المسح…' : scanned ? 'تمت الترجمة ✓' : 'وجّه الكاميرا نحو النص'}</span>
                </div>
                <div className="p5tr-signs">
                    {scene.signs.map((s, i) => (
                        <button type="button" key={`${scene.id}-${i}`} className={`p5tr-sign${scanned ? ' tr' : ''}`}
                            style={{ top: `${s.top}%`, left: `${s.left}%`, width: `${s.width}%`, transform: `rotate(${s.rot}deg)` }}
                            onClick={() => toast.show(scanned ? s.ar : s.en)}>
                            {scanned ? (<><small>{s.en}</small>{s.ar}</>) : s.en}
                        </button>
                    ))}
                </div>
                {scanning && <div className="p5tr-scan" />}
                {flash && <div className="p5tr-flash" />}
                <div className="p5tr-camctl">
                    <button type="button" className="p5tr-camside" onClick={() => { if (to === 'ar') setTo('en'); else setTo('ar'); toast.show('تبديل لغة الترجمة'); }} aria-label="تبديل اللغة"><Ico n="refresh" s={18} /></button>
                    <button type="button" className={`p5tr-shutter${scanning ? ' scan' : ''}`} onClick={runScan} aria-label="مسح"><i /></button>
                    <button type="button" className="p5tr-camside" onClick={() => toast.show('تمت إضافة الصورة إلى الترجمة ✓')} aria-label="حفظ"><Ico n="download" s={18} /></button>
                </div>
            </div>
            <div className="p5tr-scenes">
                {SCENES.map((sc, i) => (
                    <button type="button" key={sc.id} className={camIdx === i ? 'on' : ''} onClick={() => pickScene(i)}><Ico n={sc.ic} s={14} /> {sc.label}</button>
                ))}
            </div>
            <div className="p5tr-camhint">{scanning ? 'أمسك الهاتف بثبات… يتم قراءة النص وترجمته' : scanned ? 'اضغط على أي لافتة لسماع النص الأصلي أو المترجم' : 'اضغط زر المسح لترجمة اللافتة الظاهرة في الكاميرا'}</div>
            {scanned && scene.signs.some(s => s.ar) && (
                <button type="button" className="p5tr-camcopy" onClick={() => copy(scene.signs.map(s => s.ar).join('\n'), 'تم نسخ الترجمة ✓')}><Ico n="copy" s={15} /> نسخ كل النصوص المترجمة</button>
            )}
        </>
    );

    /* ============================================================ CONVERSATION TAB */
    const convView = (
        <>
            <div className="p5tr-convhead">
                <span><b>{L(from).name}</b> ‹—› <b>{L(to).name}</b> · {msgs.length} رسالة</span>
                <label className="p5tr-convauto"><span>نطق تلقائي</span><P1Switch on={autoSpeak} onChange={setAutoSpeak} /></label>
            </div>
            <div className="p5tr-bubbles">
                {msgs.length === 0 && (
                    <div className="p5tr-convempty">
                        <span><Ico n="message" s={30} /></span>
                        <b>ابدأ المحادثة</b>
                        <small>اضغط زر التحدث بالأسفل، اختر أو اكتب عبارة، ودع الطرف الآخر يسمع الترجمة فوراً.</small>
                    </div>
                )}
                {msgs.map(m => (
                    <div key={m.id} className={`p5tr-bub ${m.side}`}>
                        <small className="who">{L(m.from).name} · {L(m.to).name}</small>
                        <b dir="auto">{m.src}</b>
                        <div className="trline">
                            <span dir="auto">{m.dst}</span>
                            <button type="button" onClick={() => speak(m.dst, m.to)} aria-label="نطق الترجمة"><Ico n="volume" s={15} /></button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="p5tr-convinput">
                <button type="button" className="p5tr-convbtn a" onClick={() => { setVoiceText(''); setVoiceFor('a'); }}><Ico n="mic" s={17} /> تحدّث بـ{L(from).name}</button>
                <button type="button" className="p5tr-convbtn b" onClick={() => { setVoiceText(''); setVoiceFor('b'); }}><Ico n="mic" s={17} /> تحدّث بـ{L(to).name}</button>
                {msgs.length > 0 && <button type="button" className="p5tr-convclear" onClick={() => { setMsgs([]); toast.show('تم مسح المحادثة'); }} aria-label="مسح"><Ico n="trash" s={16} /></button>}
            </div>
        </>
    );

    /* ============================================================ TRANSLATE TAB */
    const trView = (
        <>
            <div className="p5tr-langbar">
                <button type="button" className="p5tr-langbtn" onClick={() => openPicker('from')}>
                    <span className="p5tr-lcode">{L(from).code}</span><span dir="ltr">{L(from).native}</span>
                </button>
                <button type="button" className={`p5tr-swap${swapAnim ? ' spin' : ''}`} onClick={swap} aria-label="تبديل اللغتين"><Ico n="refresh" s={17} /></button>
                <button type="button" className="p5tr-langbtn" onClick={() => openPicker('to')}>
                    <span className="p5tr-lcode blue">{L(to).code}</span><span dir="ltr">{L(to).native}</span>
                </button>
            </div>

            <div className="p5tr-card p5tr-incard">
                <textarea className="p5tr-input" value={text} onChange={e => onInput(e.target.value)} placeholder={`اكتب أو الصق نصاً بـ${srcLabel}…`} rows={3} dir="auto" spellCheck={false} />
                <div className="p5tr-inrow">
                    <span className="p5tr-count">{text.length} حرف · {from === 'ar' || from === 'en' ? `اكتشاف تلقائي: ${isAr(text) ? 'العربية' : text.trim() ? 'الإنجليزية' : '—'}` : `المصدر: ${srcLabel}`}</span>
                    <div className="p5tr-inacts">
                        {text && <button type="button" className="p5tr-clearbtn" onClick={() => { setText(''); }} aria-label="مسح"><Ico n="x" s={13} /></button>}
                        <button type="button" className="p5tr-micbtn" onClick={() => { setVoiceText(''); setVoiceFor('tr'); }} aria-label="إدخال صوتي"><Ico n="mic" s={17} /></button>
                    </div>
                </div>
            </div>

            <div className="p5tr-card p5tr-outcard">
                <div className="p5tr-outhead">
                    <span className="p5tr-outlang">{dstLabel}</span>
                    {res.kind === 'phrase' && <span className="p5tr-outtag">ترجمة دقيقة</span>}
                    {res.kind === 'literal' && <span className="p5tr-outtag approx">ترجمة حرفية تقريبية</span>}
                    {dst && <button type="button" className="p5tr-outcopy" onClick={() => copy(dst, 'تم نسخ الترجمة ✓')} aria-label="نسخ"><Ico n="copy" s={16} /></button>}
                </div>

                {res.kind === 'empty' && <div className="p5tr-outtext placeholder">الترجمة ستظهر هنا…</div>}
                {res.kind !== 'empty' && dst && <div className="p5tr-outtext" dir="auto">{dst}</div>}
                {res.kind !== 'empty' && !dst && aiBusy && <div className="p5tr-outtext placeholder">جاري الترجمة…</div>}
                {(res.kind === 'missing' || res.kind === 'unsupported') && !dst && !aiBusy && (
                    <div className="p5tr-miss">
                        <span><Ico n="translate" s={24} /></span>
                        <b>تعذر الاتصال بالترجمة الفورية</b>
                        <small>تأكد من الاتصال بالإنترنت أو جرّب عبارة من القائمة.</small>
                    </div>
                )}
                {(res.kind === 'missing' || res.kind === 'unsupported') && suggest.length > 0 && (
                    <>
                        <div className="p5tr-misstitle">جرّب إحدى هذه العبارات</div>
                        <div className="p5tr-suggest">
                            {suggest.map(p => { const sTxt = trPhrase(p, from); return sTxt ? <button type="button" key={p.id} dir="auto" onClick={() => setText(sTxt)}>{sTxt}</button> : null; })}
                        </div>
                    </>
                )}

                {dst && (
                    <div className="p5tr-outacts">
                        <button type="button" className="main" onClick={() => speak(dst, to)}><Ico n="volume" s={16} /> نطق</button>
                        <button type="button" className={isFav ? 'star on' : 'star'} onClick={toggleFav}><Ico n="star" s={16} filled={isFav} /> {isFav ? 'مفضلة' : 'حفظ'}</button>
                        <button type="button" onClick={() => { const share = `${text.trim()} → ${dst}`; try { if (navigator.share) navigator.share({ title: 'ترجمة', text: share }).catch(() => { }); else copy(share, 'تم نسخ الترجمة ✓'); } catch { copy(share, 'تم نسخ الترجمة ✓'); } }}><Ico n="share" s={16} /> مشاركة</button>
                        <button type="button" onClick={() => { setHistory(h => [{ id: favId, from, to, src: text.trim(), dst, ts: Date.now() }, ...h.filter(x => x.id !== favId)].slice(0, 40)); toast.show('تم الحفظ في السجل ✓'); }}><Ico n="clock" s={16} /> سجل</button>
                    </div>
                )}
                {res.kind === 'literal' && <div className="p5tr-note">هذه ترجمة كلمة بكلمة وقد لا تكون القواعد مثالية — للدقة استخدم عبارات القائمة.</div>}
            </div>

            <div className="p5tr-sec"><b>قاموس العبارات</b><small>{catLabel(cat)}</small></div>
            <div className="p5tr-cats">
                {CATS.map(c => (
                    <button type="button" key={c.k} className={cat === c.k ? 'on' : ''} onClick={() => setCat(c.k)}><Ico n={c.ic} s={13} /> {c.l}</button>
                ))}
            </div>
            <div className="p5tr-phlist">
                {allRows.map(p => {
                    const sTxt = trPhrase(p, from); const dTxt = trPhrase(p, to);
                    if (!sTxt) return null;
                    return (
                        <button type="button" key={p.id} className="p5tr-phrow" onClick={() => pickPhraseForInput(sTxt)}>
                            <span className="src" dir="auto">{sTxt}</span>
                            <Ico n="chev-l" s={13} />
                            <span className={`dst${dTxt ? '' : ' dim'}`} dir="auto">{dTxt || 'غير متوفرة'}</span>
                        </button>
                    );
                })}
                {allRows.length === 0 && <div className="p5tr-phnone">لا عبارات في هذا التصنيف بهذه اللغة</div>}
            </div>

            {recent.length > 0 && (
                <>
                    <div className="p5tr-sec"><b>آخر الترجمات</b><button type="button" onClick={() => { setHistTab('hist'); setHistOpen(true); }}>عرض الكل</button></div>
                    <div className="p5tr-phlist">
                        {recent.map(h => (
                            <button type="button" key={h.id} className="p5tr-phrow recent" onClick={() => { setFrom(h.from); setTo(h.to); setText(h.src); window.scrollTo(0, 0); }}>
                                <div className="rinfo">
                                    <b dir="auto">{h.src}</b>
                                    <small dir="auto">{h.dst}</small>
                                </div>
                                <span className="rmeta">{L(h.from).code} → {L(h.to).code}</span>
                            </button>
                        ))}
                    </div>
                </>
            )}
            <div className="p5tr-foot"><Ico n="globe" s={12} /> {PHRASES.length} عبارة · {PHRASES.filter(p => p.es).length} لغة متعددة · يعمل دون إنترنت لأجل العربية والإنجليزية</div>
        </>
    );

    /* ============================================================ RENDER */
    return (
        <div className="aspv-page ap1 p5tr">
            <header className="p5tr-head">
                <h1>ترجمة</h1>
                <button type="button" className="p5tr-hbtn" onClick={() => { setHistTab('hist'); setHistOpen(true); }} aria-label="السجل والمفضلة">
                    <Ico n="clock" s={19} />
                    {(history.length > 0 || favs.length > 0) && <i />}
                </button>
            </header>

            <div className="p5tr-seg">
                <button type="button" className={tab === 'tr' ? 'on' : ''} onClick={() => setTab('tr')}><Ico n="translate" s={15} /> ترجمة</button>
                <button type="button" className={tab === 'conv' ? 'on' : ''} onClick={() => setTab('conv')}><Ico n="message" s={15} /> محادثة</button>
                <button type="button" className={tab === 'cam' ? 'on' : ''} onClick={() => setTab('cam')}><Ico n="camera" s={15} /> كاميرا</button>
            </div>

            <div className={`p5tr-scroll${tab === 'conv' ? ' conv' : ''}`}>
                {tab === 'tr' && trView}
                {tab === 'conv' && convView}
                {tab === 'cam' && camView}
            </div>

            {/* language picker sheet */}
            {picker && (
                <P1Sheet title="اختر اللغة" onClose={() => setPicker(null)} className="ap1 p5tr-sheet">
                    <div className="p5tr-sbody">
                        <div className="p5tr-ltabs">
                            <button type="button" className={pickTab === 'from' ? 'on' : ''} onClick={() => setPickTab('from')}>لغة المصدر</button>
                            <button type="button" className={pickTab === 'to' ? 'on' : ''} onClick={() => setPickTab('to')}>لغة الهدف</button>
                        </div>
                        {LANGS.map(l => {
                            const cur = pickTab === 'from' ? from : to;
                            const other = pickTab === 'from' ? to : from;
                            return (
                                <button type="button" key={l.k} className={`p5tr-lrow${cur === l.k ? ' on' : ''}`} onClick={() => chooseLang(l.k)}>
                                    <span className="p5tr-lcode lg">{l.code}</span>
                                    <div><b>{l.name}</b><small dir="ltr">{l.native}{l.k === other ? ' · اللغة الأخرى' : ''}</small></div>
                                    {cur === l.k ? <Ico n="check" s={18} style={{ color: '#0a84ff' }} /> : <span className="p5tr-lmeta">{PHRASES.filter(p => p[l.k]).length} عبارة</span>}
                                </button>
                            );
                        })}
                        <div className="p5tr-lnote"><Ico n="info" s={14} /> العربية والإنجليزية والإسبانية والفرنسية والتركية. اللغات الثلاث الأخيرة تدعم العبارات الأساسية (تحيات · سفر · طعام · تسوق · مطار · فندق · طوارئ).</div>
                    </div>
                </P1Sheet>
            )}

            {/* voice input sheet */}
            {voiceFor && (
                <P1Sheet title={voiceFor === 'tr' ? 'الإدخال الصوتي' : `تحدّث بـ${L(voiceLang).name}`} onClose={() => setVoiceFor(null)} className="ap1 p5tr-sheet">
                    <div className="p5tr-sbody">
                        <div className="p5tr-voice">
                            <span className="orb"><Ico n="mic" s={26} /></span>
                            <div><b>{voiceFor === 'tr' ? 'جارٍ الاستماع…' : `قل عبارتك بـ${L(voiceLang).name}`}</b><small>اختر عبارة جاهزة أو اكتبها بالأسفل</small></div>
                            <div className="waves"><i /><i /><i /><i /><i /></div>
                        </div>
                        <div className="p5tr-voicechips">
                            {phrasesFor(voiceLang, voiceOther).map(p => { const sTxt = trPhrase(p, voiceLang); const dTxt = trPhrase(p, voiceOther); if (!sTxt) return null; return (
                                <button type="button" key={p.id} onClick={() => { setVoiceText(sTxt); addConvSafe(sTxt); }}>
                                    <span dir="auto">{sTxt}</span>{dTxt && <small dir="auto">{dTxt}</small>}
                                </button>
                            ); })}
                        </div>
                        <div className="p5tr-voiceinput">
                            <input value={voiceText} onChange={e => setVoiceText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') submitVoice(); }} placeholder={voiceFor === 'tr' ? `اكتب ما تريد ترجمته بـ${L(from).name}…` : `اكتب العبارة بـ${L(voiceLang).name}…`} dir="auto" />
                            <button type="button" onClick={submitVoice} aria-label="تنفيذ"><Ico n="chev-l" s={18} /></button>
                        </div>
                    </div>
                </P1Sheet>
            )}

            {/* history & favorites sheet */}
            {histOpen && (
                <P1Sheet title="السجل والمفضلة" onClose={() => setHistOpen(false)} className="ap1 p5tr-sheet">
                    <div className="p5tr-sbody">
                        <div className="p5tr-ltabs">
                            <button type="button" className={histTab === 'hist' ? 'on' : ''} onClick={() => setHistTab('hist')}>السجل ({history.length})</button>
                            <button type="button" className={histTab === 'fav' ? 'on' : ''} onClick={() => setHistTab('fav')}>المفضلة ({favs.length})</button>
                        </div>
                        {histTab === 'hist' && history.length > 3 && (
                            <button type="button" className="p5tr-clearall" onClick={() => { setHistory([]); toast.show('تم مسح السجل'); }}><Ico n="trash" s={14} /> مسح كل السجل</button>
                        )}
                        {(histTab === 'hist' ? history : favs).length === 0 && (
                            <div className="p5tr-hempty"><span><Ico n={histTab === 'hist' ? 'clock' : 'star'} s={28} /></span><b>{histTab === 'hist' ? 'لا ترجمات في السجل' : 'لا عبارات في المفضلة'}</b><small>{histTab === 'hist' ? 'ستُحفظ الترجمات تلقائياً هنا' : 'اضغط ★ بجانب الترجمة لحفظها'}</small></div>
                        )}
                        {(histTab === 'hist' ? history : favs).map(h => (
                            <div key={h.id} className="p5tr-hrow">
                                <button type="button" className="main" onClick={() => { setFrom(h.from); setTo(h.to); setText(h.src); setHistOpen(false); setTab('tr'); }}>
                                    <b dir="auto">{h.src}</b>
                                    <small dir="auto">{h.dst}</small>
                                    <em>{L(h.from).code} → {L(h.to).code}{histTab === 'hist' ? ` · ${new Date(h.ts).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}` : ''}</em>
                                </button>
                                <button type="button" className="mini" onClick={() => speak(h.dst, h.to)} aria-label="نطق"><Ico n="volume" s={15} /></button>
                                <button type="button" className="mini" onClick={() => {
                                    if (histTab === 'hist') { setFavs(f => f.some(x => x.id === h.id) ? f : [h, ...f]); toast.show('تمت الإضافة إلى المفضلة ★'); }
                                    else { setFavs(f => f.filter(x => x.id !== h.id)); toast.show('تمت الإزالة من المفضلة'); }
                                }} aria-label="مفضلة"><Ico n="star" s={15} filled={favs.some(x => x.id === h.id)} style={{ color: favs.some(x => x.id === h.id) ? '#ff9f0a' : undefined }} /></button>
                                <button type="button" className="mini del" onClick={() => {
                                    if (histTab === 'hist') setHistory(l => l.filter(x => x.id !== h.id)); else setFavs(l => l.filter(x => x.id !== h.id));
                                    toast.show('تم الحذف');
                                }} aria-label="حذف"><Ico n="trash" s={15} /></button>
                            </div>
                        ))}
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );

    /* في وضع المحادثة يُضاف النص المختار مباشرة إلى الرسائل */
    function addConvSafe(srcTxt: string) {
        if (voiceFor === 'a' || voiceFor === 'b') addConv(voiceFor, srcTxt);
        else { setVoiceText(srcTxt); setVoiceFor(null); }
    }
};
