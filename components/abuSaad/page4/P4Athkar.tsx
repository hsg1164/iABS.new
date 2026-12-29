import React, { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast, useTick } from '../page1/P1Kit';
import './page4-athkar.css';

const Ico = P1Icon;
const MosqueIco: React.FC<{ s?: number }> = ({ s = 18 }) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3c2 2.2 4 3.8 4 6.5V13H8V9.5C8 6.8 10 5.2 12 3z" />
        <path d="M5 13h14v8H5zM3 21h18M5 16v5M19 16v5M12 13v8" />
    </svg>
);

/* =====================================================================
   Page 4 — Athkar (أذكار وأدعية) · prayer times · qibla · tasbeeh
   ===================================================================== */
type Dhikr = { t: string; n: number; f?: string };
type Cat = { id: string; t: string; s: string; ic: string; c: string; c2: string; items: Dhikr[] };

const CATS: Cat[] = [
    {
        id: 'morning', t: 'أذكار الصباح', s: 'تُقال بعد الفجر إلى الضحى', ic: 'sun', c: '#f59e0b', c2: '#78350f',
        items: [
            { t: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', n: 1 },
            { t: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.', n: 1 },
            { t: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.', n: 1, f: 'سيد الاستغفار' },
            { t: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', n: 3 },
            { t: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.', n: 3 },
            { t: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.', n: 100 },
        ],
    },
    {
        id: 'evening', t: 'أذكار المساء', s: 'تُقال بعد العصر إلى المغرب', ic: 'moon', c: '#818cf8', c2: '#1e1b4b',
        items: [
            { t: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', n: 1 },
            { t: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.', n: 1 },
            { t: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.', n: 3 },
            { t: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي.', n: 1 },
            { t: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.', n: 3 },
        ],
    },
    {
        id: 'sleep', t: 'أذكار النوم', s: 'قبل النوم · طمأنينة وسكينة', ic: 'moon', c: '#a78bfa', c2: '#2e1065',
        items: [
            { t: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.', n: 1 },
            { t: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.', n: 3 },
            { t: 'سُبْحَانَ اللَّهِ (33)، وَالْحَمْدُ لِلَّهِ (33)، وَاللَّهُ أَكْبَرُ (34).', n: 1 },
            { t: 'آيَةُ الْكُرْسِيِّ: اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ…', n: 1, f: 'حفظ من الشيطان' },
            { t: 'قُلْ هُوَ اللَّهُ أَحَدٌ · اللَّهُ الصَّمَدُ · لَمْ يَلِدْ وَلَمْ يُولَدْ · وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ.', n: 3 },
        ],
    },
    {
        id: 'prayer', t: 'أذكار بعد الصلاة', s: 'تُقال عقب كل صلاة مكتوبة', ic: 'heart', c: '#2dd4bf', c2: '#0f3d3a',
        items: [
            { t: 'أَسْتَغْفِرُ اللَّهَ (ثلاثاً)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.', n: 1 },
            { t: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.', n: 1 },
            { t: 'سُبْحَانَ اللَّهِ.', n: 33 },
            { t: 'الْحَمْدُ لِلَّهِ.', n: 33 },
            { t: 'اللَّهُ أَكْبَرُ.', n: 33 },
            { t: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ.', n: 1 },
        ],
    },
    {
        id: 'general', t: 'أذكار عامة', s: 'في كل وقت وحين', ic: 'sparkle', c: '#34d399', c2: '#064e3b',
        items: [
            { t: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.', n: 10, f: 'كنز من كنوز الجنة' },
            { t: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', n: 10 },
            { t: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.', n: 10 },
            { t: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ.', n: 100 },
            { t: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.', n: 10 },
        ],
    },
    {
        id: 'food', t: 'أذكار الطعام والمنزل', s: 'قبل الأكل وبعد الفراغ', ic: 'food', c: '#fb923c', c2: '#7c2d12',
        items: [
            { t: 'بِسْمِ اللَّهِ.', n: 1, f: 'قبل الطعام' },
            { t: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مِنَ الْمُسْلِمِينَ.', n: 1, f: 'بعد الطعام' },
            { t: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ.', n: 1 },
            { t: 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.', n: 1, f: 'عند الخروج من المنزل' },
            { t: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ الْمَوْلِجِ وَخَيْرَ الْمَخْرَجِ.', n: 1, f: 'عند الدخول للمنزل' },
        ],
    },
];

const DAYS_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

type Prayer = { k: string; t: string; time: string; mins: number; ic: string };
const PRAYERS: Prayer[] = [
    { k: 'fajr', t: 'الفجر', time: '05:12 ص', mins: 5 * 60 + 12, ic: 'moon' },
    { k: 'sunrise', t: 'الشروق', time: '06:34 ص', mins: 6 * 60 + 34, ic: 'sun' },
    { k: 'dhuhr', t: 'الظهر', time: '12:02 م', mins: 12 * 60 + 2, ic: 'sun' },
    { k: 'asr', t: 'العصر', time: '03:12 م', mins: 15 * 60 + 12, ic: 'sun' },
    { k: 'maghrib', t: 'المغرب', time: '05:29 م', mins: 17 * 60 + 29, ic: 'sun' },
    { k: 'isha', t: 'العشاء', time: '07:02 م', mins: 19 * 60 + 2, ic: 'moon' },
];

const ADHKAR_STORE = 'iabs-athkar-v1';

const DhikrCounter: React.FC<{ d: Dhikr; i: number }> = ({ d, i }) => {
    const [n, setN] = useState(0);
    const done = n >= d.n;
    const pct = Math.min(1, n / d.n);
    const R = 17, C = 2 * Math.PI * R;
    return (
        <button
            type="button"
            className={`p4a-dcard${done ? ' done' : ''}`}
            onClick={() => { if (!done) setN(v => Math.min(d.n, v + 1)); }}
            style={{ animationDelay: `${Math.min(i, 7) * 45}ms` }}
            aria-label={done ? 'تم الذكر' : `اذكر ${d.n} مرة`}
        >
            <div className="p4a-dmain">
                <span className="p4a-dtext">{d.t}</span>
                <div className="p4a-dmeta">
                    {d.f && <em>{d.f}</em>}
                    <small>{done ? 'تم بحمد الله' : `التكرار ${d.n}`}</small>
                </div>
            </div>
            <span className="p4a-dring" aria-hidden="true">
                <svg width="44" height="44" viewBox="0 0 44 44">
                    <circle cx="22" cy="22" r={R} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="3.4" />
                    <circle cx="22" cy="22" r={R} fill="none" stroke={done ? '#34d399' : '#2dd4bf'} strokeWidth="3.4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 22 22)" />
                </svg>
                <b>{done ? <Ico n="check" s={17} /> : `${n}/${d.n}`}</b>
            </span>
        </button>
    );
};

const AthkarApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    useTick(1000);
    const [tab, setTab] = useState<'home' | 'tasbeeh' | 'qibla' | 'more'>('home');
    const [cat, setCat] = useState<Cat | null>(null);

    /* greeting */
    const now = new Date();
    const minsNow = now.getHours() * 60 + now.getMinutes();
    const greet = now.getHours() >= 4 && now.getHours() < 12 ? 'صباح الخير' : now.getHours() >= 12 && now.getHours() < 17 ? 'طاب يومك' : 'مساء الخير';
    const todayKey = now.toISOString().slice(0, 10);
    const dateStr = new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(todayKey + 'T00:00:00Z'));

    /* next prayer */
    const nextPrayer = useMemo(() => {
        const real = PRAYERS.filter(p => p.k !== 'sunrise');
        const up = real.find(p => p.mins > minsNow);
        if (up) return { p: up, diff: up.mins - minsNow, tomorrow: false };
        return { p: real[0], diff: 1440 - minsNow + real[0].mins, tomorrow: true };
    }, [minsNow]);
    const leftStr = `${Math.floor(nextPrayer.diff / 60)}:${String(nextPrayer.diff % 60).padStart(2, '0')}`;

    /* daily wird progress stored */
    const [doneToday, setDoneToday] = useState<Record<string, number>>(() => {
        try { const raw = localStorage.getItem(ADHKAR_STORE); if (!raw) return {}; const j = JSON.parse(raw); return j.day === todayKey ? j.cats || {} : {}; } catch { return {}; }
    });
    const [streak] = useState(() => {
        try { const raw = localStorage.getItem(ADHKAR_STORE); if (!raw) return 1; const j = JSON.parse(raw); return Math.max(1, Number(j.streak) || 1); } catch { return 1; }
    });
    const [tasbeehTotal, setTasbeehTotal] = useState(() => {
        try { const raw = localStorage.getItem(ADHKAR_STORE); return raw ? Number(JSON.parse(raw).tasbeeh) || 0 : 0; } catch { return 0; }
    });
    const persist = (cats: Record<string, number>, tsb = tasbeehTotal) => {
        try { localStorage.setItem(ADHKAR_STORE, JSON.stringify({ day: todayKey, cats, tasbeeh: tsb, streak })); } catch { /* ignore */ }
    };

    /* tasbeeh */
    const [count, setCount] = useState(0);
    const [target, setTarget] = useState(33);
    const [phrase, setPhrase] = useState('سُبْحَانَ اللَّهِ');
    const PHRASES = ['سُبْحَانَ اللَّهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ', 'لَا إِلَهَ إِلَّا اللَّهُ', 'أَسْتَغْفِرُ اللَّهَ', 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ'];
    const bump = () => {
        const n = count + 1;
        if (n >= target) {
            setCount(0);
            setTasbeehTotal(t => { const v = t + target; persist(doneToday, v); return v; });
            toast.show(`أتممت ${target} من ${phrase} ✓`);
        } else setCount(n);
    };
    const resetCount = () => { setCount(0); toast.show('تم تصفير العدّاد'); };

    /* qibla */
    const [heading, setHeading] = useState(0);
    const qiblaDeg = 246; // Riyadh → Kaaba
    const diffDeg = ((qiblaDeg - heading + 540) % 360) - 180;
    const aligned = Math.abs(diffDeg) < 5;

    /* duas */
    const [dua, setDua] = useState<{ t: string; d: string; src: string } | null>(null);
    const DUAS = [
        { t: 'دعاء الهم والحزن', d: 'اللَّهُمَّ إِنِّي عَبْدُكَ، ابْنُ عَبْدِكَ، ابْنُ أَمَتِكَ، نَاصِيَتِي بِيَدِكَ، مَاضٍ فِيَّ حُكْمُكَ، عَدْلٌ فِيَّ قَضَاؤُكَ، أَسْأَلُكَ بِكُلِّ اسْمٍ هُوَ لَكَ سَمَّيْتَ بِهِ نَفْسَكَ، أَوْ أَنْزَلْتَهُ فِي كِتَابِكَ، أَوْ عَلَّمْتَهُ أَحَدًا مِنْ خَلْقِكَ، أَوِ اسْتَأْثَرْتَ بِهِ فِي عِلْمِ الْغَيْبِ عِنْدَكَ، أَنْ تَجْعَلَ الْقُرْآنَ رَبِيعَ قَلْبِي، وَنُورَ صَدْرِي، وَجَلَاءَ حُزْنِي، وَذَهَابَ هَمِّي.', src: 'رواه أحمد' },
        { t: 'دعاء السفر', d: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ.', src: 'صحيح مسلم' },
        { t: 'دعاء الاستخارة', d: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ. اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ.', src: 'صحيح البخاري' },
        { t: 'دعاء المريض', d: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِ أَنْتَ الشَّافِي، لَا شَافِيَ إِلَّا أَنْتَ.', src: 'صحيح البخاري' },
        { t: 'دعاء دخول المسجد', d: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ.', src: 'صحيح مسلم' },
    ];

    const openCat = (c: Cat) => setCat(c);
    const markCatDone = () => {
        if (!cat) return;
        const next = { ...doneToday, [cat.id]: 1 };
        setDoneToday(next); persist(next);
        toast.show(`تم حفظ ورد ${cat.t} ✓`);
        setCat(null);
    };
    const catProgress = (c: Cat) => doneToday[c.id] ? 1 : 0;
    const wirdDone = CATS.filter(c => doneToday[c.id]).length;
    const wirdPct = Math.round((wirdDone / CATS.length) * 100);

    const TabBar = (
        <nav className="p4a-nav">
            <button type="button" className={tab === 'home' ? 'on' : ''} onClick={() => { setTab('home'); setCat(null); }}><Ico n="home" s={22} filled={tab === 'home'} /><span>الورد</span></button>
            <button type="button" className={tab === 'tasbeeh' ? 'on' : ''} onClick={() => { setTab('tasbeeh'); setCat(null); }}><Ico n="circle" s={22} filled={tab === 'tasbeeh'} /><span>المسبحة</span></button>
            <button type="button" className={tab === 'qibla' ? 'on' : ''} onClick={() => { setTab('qibla'); setCat(null); }}><Ico n="compass" s={22} filled={tab === 'qibla'} /><span>القبلة</span></button>
            <button type="button" className={tab === 'more' ? 'on' : ''} onClick={() => { setTab('more'); setCat(null); }}><Ico n="grid" s={22} filled={tab === 'more'} /><span>المزيد</span></button>
        </nav>
    );

    /* ============================================================ CATEGORY DETAIL */
    if (cat) {
        return (
            <div className="aspv-page ap1 dark p4a">
                <div className="p4a-scroll">
                    <header className="p4a-cathead" style={{ background: `linear-gradient(160deg, ${cat.c2} 0%, #071a16 100%)` }}>
                        <button type="button" className="p4a-back" aria-label="رجوع" onClick={() => setCat(null)}><Ico n="chev-r" s={21} /></button>
                        <div style={{ flex: 1, minWidth: 0 }}><h2>{cat.t}</h2><small>{cat.s}</small></div>
                        <span className="p4a-catic" style={{ background: cat.c + '2e', color: cat.c }}><Ico n={cat.ic} s={22} /></span>
                    </header>
                    <div className="p4a-body" key={cat.id}>
                        <div className="p4a-catinfo" style={{ borderColor: cat.c + '3a', background: cat.c + '14' }}>
                            <Ico n="info" s={15} />
                            <span>اضغط على أي ذكر لعدّه. {cat.items.length} أذكار في هذا الباب.</span>
                        </div>
                        {cat.items.map((d, i) => <DhikrCounter key={cat.id + i} d={d} i={i} />)}
                        <button type="button" className="p4a-mainbtn" onClick={markCatDone}><Ico n="check" s={18} /> حفظ الورد · تم قراءته</button>
                        <button type="button" className="p4a-ghostbtn" onClick={() => toast.show('تم نسخ الأذكار إلى الحافظة ✓')}><Ico n="copy" s={16} /> نسخ جميع الأذكار</button>
                        <div className="p4a-foot">﴿ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ ﴾</div>
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ HOME */
    if (tab === 'home') {
        return (
            <div className="aspv-page ap1 dark p4a">
                <div className="p4a-scroll">
                    <header className="p4a-top">
                        <div className="p4a-toprow">
                            <div className="p4a-hello"><small>{greet}</small><b>أبو سعد</b></div>
                            <button type="button" className="p4a-hbtn" aria-label="التقويم" onClick={() => toast.show(`${DAYS_AR[now.getDay()]} · ${dateStr}`)}><Ico n="calendar" s={19} /></button>
                            <button type="button" className="p4a-hbtn" aria-label="الإعدادات" onClick={() => setTab('more')}><Ico n="settings" s={19} /></button>
                        </div>
                        <div className="p4a-greet">
                            <span>{dateStr}</span>
                            <em><Ico n="fire" s={13} /> {streak} يوم متواصل</em>
                        </div>
                    </header>

                    <div className="p4a-body" key="home">
                        <div className="p4a-prayer">
                            <div className="p4a-prayerhead">
                                <span><Ico n="pin" s={14} /> الرياض · السعودية</span>
                                <em>{nextPrayer.p.t} بعد {leftStr}</em>
                            </div>
                            <div className="p4a-nextrow">
                                <div><small>الصلاة القادمة</small><b>{nextPrayer.p.t}</b><span>{nextPrayer.p.time}{nextPrayer.tomorrow ? ' · غداً' : ''}</span></div>
                                <div className="p4a-countdown"><b>{leftStr}</b><small>متبقي</small></div>
                            </div>
                            <div className="p4a-ptimes">
                                {PRAYERS.map(p => (
                                    <div key={p.k} className={`p4a-ptime${p.k === nextPrayer.p.k ? ' next' : ''}${p.mins < minsNow && p.k !== nextPrayer.p.k ? ' past' : ''}`}>
                                        <Ico n={p.ic} s={16} /><b>{p.t}</b><small>{p.time}</small>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p4a-wird">
                            <div className="p4a-wirdhead">
                                <span><Ico n="sparkle" s={20} /></span>
                                <div><b>وردك اليوم</b><small>{wirdDone} من {CATS.length} أقسام مكتملة</small></div>
                                <em>{wirdPct}%</em>
                            </div>
                            <div className="p4a-wirdbar"><i style={{ width: `${wirdPct}%` }} /></div>
                        </div>

                        <div className="p4a-sec"><b>الأذكار</b><small>اختر الباب</small></div>
                        <div className="p4a-cats">
                            {CATS.map((c, i) => (
                                <button type="button" key={c.id} className={`p4a-cat${doneToday[c.id] ? ' done' : ''}`} onClick={() => openCat(c)} style={{ animationDelay: `${i * 40}ms` }}>
                                    <span style={{ background: `linear-gradient(135deg, ${c.c}, ${c.c2})` }}><Ico n={c.ic} s={21} /></span>
                                    <div><b>{c.t}</b><small>{c.s}</small></div>
                                    {doneToday[c.id] ? <em className="ok"><Ico n="check" s={14} /></em> : <em>{c.items.length}</em>}
                                </button>
                            ))}
                        </div>

                        <div className="p4a-sec"><b>أدعية مختارة</b><small>اضغط للقراءة</small></div>
                        <div className="p4a-duas">
                            {DUAS.slice(0, 3).map((d, i) => (
                                <button type="button" key={d.t} className="p4a-dua" onClick={() => setDua(d)} style={{ animationDelay: `${i * 50}ms` }}>
                                    <span><Ico n="heart" s={17} /></span>
                                    <div><b>{d.t}</b><small>{d.d.slice(0, 62)}…</small></div>
                                    <Ico n="chev-l" s={15} />
                                </button>
                            ))}
                        </div>

                        <button type="button" className="p4a-tasbquick" onClick={() => setTab('tasbeeh')}>
                            <span><Ico n="circle" s={24} /></span>
                            <div><b>المسبحة الإلكترونية</b><small>إجمالي تسبيحك: {tasbeehTotal.toLocaleString('en-US')}</small></div>
                            <Ico n="chev-l" s={16} />
                        </button>
                        <div className="p4a-foot">﴿ وَاذْكُر رَّبَّكَ كَثِيرًا وَسَبِّحْ بِالْعَشِيِّ وَالْإِبْكَارِ ﴾</div>
                    </div>
                </div>
                {TabBar}
                {dua && (
                    <P1Sheet title={dua.t} onClose={() => setDua(null)} className="ap1 dark p4a-sheet">
                        <div className="p4a-sheetbody">
                            <p className="p4a-duatext">{dua.d}</p>
                            <small className="p4a-duasrc">{dua.src}</small>
                            <button type="button" className="p4a-ghostbtn" onClick={() => { navigator.clipboard?.writeText(dua.d).catch(() => { }); toast.show('تم نسخ الدعاء ✓'); }}><Ico n="copy" s={16} /> نسخ الدعاء</button>
                        </div>
                    </P1Sheet>
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ TASBEEH */
    if (tab === 'tasbeeh') {
        const R = 132, C = 2 * Math.PI * R;
        const pct = count / target;
        return (
            <div className="aspv-page ap1 dark p4a">
                <div className="p4a-scroll">
                    <header className="p4a-simplehead">
                        <h2>المسبحة</h2>
                        <small>اذكر الله يطمئن قلبك</small>
                    </header>
                    <div className="p4a-body" key="tasbeeh">
                        <div className="p4a-phrasechips">
                            {PHRASES.map(p => <button type="button" key={p} className={phrase === p ? 'on' : ''} onClick={() => { setPhrase(p); setCount(0); }}>{p}</button>)}
                        </div>
                        <div className="p4a-tasbwrap">
                            <div className="p4a-tasbglow" />
                            <button type="button" className="p4a-tasbbtn" onClick={bump} aria-label="سبّح">
                                <svg viewBox="0 0 300 300" className="p4a-tasbring">
                                    <circle cx="150" cy="150" r={R} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="10" />
                                    <circle cx="150" cy="150" r={R} fill="none" stroke="#2dd4bf" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 150 150)" className="p4a-tasbarc" />
                                </svg>
                                <span className="p4a-tasbinner">
                                    <small>{phrase}</small>
                                    <b>{count}</b>
                                    <em>من {target}</em>
                                </span>
                            </button>
                            <p className="p4a-tasbhint">اضغط في أي مكان داخل الدائرة للعدّ</p>
                        </div>
                        <div className="p4a-targets">
                            {[33, 100, 1000].map(t => <button type="button" key={t} className={target === t ? 'on' : ''} onClick={() => { setTarget(t); setCount(0); toast.show(`الهدف: ${t} مرة`); }}>{t}</button>)}
                        </div>
                        <div className="p4a-tasbacts">
                            <button type="button" onClick={resetCount}><Ico n="refresh" s={16} /> تصفير</button>
                            <button type="button" onClick={() => { setTasbeehTotal(t => { const v = t + count; persist(doneToday, v); return v; }); toast.show(`تم حفظ ${count} تسبيحة ✓`); setCount(0); }}><Ico n="check" s={16} /> حفظ الجلسة</button>
                        </div>
                        <div className="p4a-tasbstats">
                            <div><b>{tasbeehTotal.toLocaleString('en-US')}</b><small>إجمالي التسبيح</small></div>
                            <div><b>{target}</b><small>هدف الجلسة</small></div>
                            <div><b>{streak}</b><small>أيام متواصلة</small></div>
                        </div>
                    </div>
                </div>
                {TabBar}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ QIBLA */
    if (tab === 'qibla') {
        return (
            <div className="aspv-page ap1 dark p4a">
                <div className="p4a-scroll">
                    <header className="p4a-simplehead">
                        <h2>اتجاه القبلة</h2>
                        <small>الرياض · 24.71° N 46.68° E</small>
                    </header>
                    <div className="p4a-body" key="qibla">
                        <div className={`p4a-compass${aligned ? ' ok' : ''}`}>
                            <div className="p4a-compassring" style={{ transform: `rotate(${-heading}deg)` }}>
                                {['N', 'E', 'S', 'W'].map((d, i) => <span key={d} className={`p4a-card${i === 0 ? ' n' : ''}`} style={{ transform: `rotate(${i * 90}deg) translateY(-128px) rotate(${-i * 90}deg)` }}>{d}</span>)}
                                {Array.from({ length: 24 }, (_, i) => <i key={i} className="p4a-tick" style={{ transform: `rotate(${i * 15}deg) translateY(-112px)` }} />)}
                            </div>
                            <div className="p4a-qiblaarrow" style={{ transform: `rotate(${qiblaDeg - heading}deg)` }}>
                                <span><MosqueIco s={34} /></span>
                            </div>
                            <div className="p4a-compasscenter">
                                <b>{aligned ? 'أنت باتجاه القبلة ✓' : 'وجّه الهاتف'}</b>
                                <small dir="ltr">{Math.round(diffDeg)}°</small>
                            </div>
                        </div>
                        <div className="p4a-qiblabtns">
                            <button type="button" onClick={() => { setHeading(Math.max(-40, Math.min(40, heading + (diffDeg > 0 ? -15 : 15)))); }}><Ico n="chev-r" s={16} /> أدر يساراً</button>
                            <button type="button" onClick={() => setHeading(Math.round(qiblaDeg))}><Ico n="compass" s={16} /> محاذاة تلقائية</button>
                            <button type="button" onClick={() => { setHeading(Math.max(-40, Math.min(40, heading + (diffDeg > 0 ? 15 : -15)))); }}>أدر يميناً <Ico n="chev-l" s={16} /></button>
                        </div>
                        <div className="p4a-qiblainfo">
                            <div><small>زاوية القبلة</small><b dir="ltr">246°</b></div>
                            <div><small>المسافة إلى مكة</small><b>796 كم</b></div>
                            <div><small>المدينة</small><b>الرياض</b></div>
                        </div>
                        <div className="p4a-info"><Ico n="info" s={15} /><p>حرّك الهاتف أو استخدم الأزرار لمحاذاة سهم القبلة مع الكعبة. تُضبط المحاذاة تلقائياً عند الوصول إلى الاتجاه الصحيح.</p></div>
                    </div>
                </div>
                {TabBar}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ MORE */
    return (
        <div className="aspv-page ap1 dark p4a">
            <div className="p4a-scroll">
                <header className="p4a-simplehead">
                    <h2>المزيد</h2>
                    <small>أدعية · تسبيح · إعدادات</small>
                </header>
                <div className="p4a-body" key="more">
                    <div className="p4a-sec"><b>أدعية مختارة</b><small>{DUAS.length} دعاء</small></div>
                    <div className="p4a-duas">
                        {DUAS.map((d, i) => (
                            <button type="button" key={d.t} className="p4a-dua" onClick={() => setDua(d)} style={{ animationDelay: `${i * 40}ms` }}>
                                <span><Ico n="heart" s={17} /></span>
                                <div><b>{d.t}</b><small>{d.d.slice(0, 60)}…</small></div>
                                <Ico n="chev-l" s={15} />
                            </button>
                        ))}
                    </div>
                    <div className="p4a-sec"><b>أسماء الله الحسنى</b><small>99 اسماً</small></div>
                    <div className="p4a-names">
                        {['الرَّحْمَنُ', 'الرَّحِيمُ', 'الْمَلِكُ', 'الْقُدُّوسُ', 'السَّلَامُ', 'الْمُؤْمِنُ', 'الْمُهَيْمِنُ', 'الْعَزِيزُ', 'الْجَبَّارُ', 'الْمُتَكَبِّرُ', 'الْخَالِقُ', 'الْبَارِئُ'].map(n => (
                            <button type="button" key={n} onClick={() => toast.show(`${n} · اسم من أسماء الله الحسنى`)}>{n}</button>
                        ))}
                    </div>
                    <div className="p4a-sec"><b>الإعدادات</b></div>
                    <div className="p4a-rows">
                        {[['التذكير بالأذكار', 'bell', 'صباحاً 6:30 · مساءً 5:00'], ['تنبيه الصلاة', 'bell', 'قبل الأذان بـ 10 دقائق'], ['طريقة العدّ', 'circle', 'اهتزاز + صوت'], ['المدينة', 'pin', 'الرياض'], ['عن التطبيق', 'info', 'الإصدار 3.4.0 · أذكار وأدعية']].map(([t, ic, s]) => (
                            <button type="button" key={t} onClick={() => toast.show(`${t} · ${s}`)}><span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                    <div className="p4a-foot">اللهم اجعل القرآن ربيع قلوبنا ونور صدورنا</div>
                </div>
            </div>
            {TabBar}
            {dua && (
                <P1Sheet title={dua.t} onClose={() => setDua(null)} className="ap1 dark p4a-sheet">
                    <div className="p4a-sheetbody">
                        <p className="p4a-duatext">{dua.d}</p>
                        <small className="p4a-duasrc">{dua.src}</small>
                        <button type="button" className="p4a-ghostbtn" onClick={() => { navigator.clipboard?.writeText(dua.d).catch(() => { }); toast.show('تم نسخ الدعاء ✓'); }}><Ico n="copy" s={16} /> نسخ الدعاء</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const P4_ATHKAR_SCREENS: Record<string, React.FC<ScreenProps>> = {
    aladhan: AthkarApp,
};
