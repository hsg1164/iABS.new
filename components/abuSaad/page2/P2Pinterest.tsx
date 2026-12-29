import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Avatar, P1Icon, P1Sheet, P1TabBar, P1Toast, useToast } from '../page1/P1Kit';
import { MEDIA } from '../pages/media';
import { askGroq } from './p2-wa-ai';
import './page2-social.css';

const Ico = P1Icon;

export interface PnPhoto {
    id: string;
    url: string;
    largeUrl: string;
    title: string;
    author: string;
    cat: string;
    ratio?: number;
}

const CATS: { ar: string; en: string; keys: string[] }[] = [
    { ar: 'لك', en: 'nature forest modern architecture city airplane design', keys: ['nature', 'forest', 'architecture', 'city', 'travel', 'art', 'desert', 'sea', 'sky', 'interior'] },
    { ar: 'طبيعة', en: 'nature landscape waterfall mountains', keys: ['nature', 'landscape', 'mountain', 'waterfall', 'sunset', 'sky', 'desert'] },
    { ar: 'غابات', en: 'forest trees green woods mist', keys: ['forest', 'tree', 'nature', 'park', 'green'] },
    { ar: 'تصميم', en: 'graphic design minimal interior art', keys: ['art', 'interior', 'design', 'minimal', 'studio', 'decor'] },
    { ar: 'طيارات', en: 'airplane aviation aircraft sky flight', keys: ['plane', 'airplane', 'airport', 'sky', 'flight', 'travel'] },
    { ar: 'مباني', en: 'modern building skyscraper architecture', keys: ['building', 'architecture', 'tower', 'skyscraper', 'hotel', 'mosque'] },
    { ar: 'مدن', en: 'city skyline night street urban', keys: ['city', 'street', 'night', 'riyadh', 'urban', 'downtown'] },
    { ar: 'ديكور', en: 'interior design luxury living room', keys: ['interior', 'livingroom', 'bedroom', 'decor', 'sofa', 'lamp'] },
    { ar: 'سيارات', en: 'luxury supercar sports car', keys: ['car', 'supercar', 'suv', 'sedan', 'driving'] },
    { ar: 'بحار', en: 'ocean beach sea waves coast', keys: ['sea', 'beach', 'ocean', 'boat', 'island'] },
    { ar: 'فضاء', en: 'space galaxy nebula stars night sky', keys: ['space', 'stars', 'night', 'sky', 'moon'] },
];

const AR_EN_DICT: [RegExp, string][] = [
    [/مطار|مطارات/g, 'airport'],
    [/غاب[ةهات]*/g, 'forest'],
    [/طبيع[ةه]|شجر|أشجار/g, 'nature'],
    [/شلال|شلالات/g, 'waterfall'],
    [/طيار[ةهات]*|طائرات|طيران/g, 'airplane'],
    [/تصميم|تصاميم|تصميمات|جرافيك/g, 'design'],
    [/مباني|مبنى|عمارة|ابراج|أبراج/g, 'architecture'],
    [/مدن|مدينة|شارع|شوارع/g, 'city'],
    [/ديكور|أثاث|غرفة/g, 'interior'],
    [/بحر|بحار|شاطئ|محيط/g, 'ocean'],
    [/جبل|جبال/g, 'mountains'],
    [/صحراء|نفود|بر/g, 'desert'],
    [/سيار[ةهات]*|موتر/g, 'car'],
    [/فضاء|نجوم|قمر|مجرة/g, 'galaxy'],
    [/قهوة|كوفي|لاتيه/g, 'coffee'],
    [/مطر|شتاء|ثلج|غيم/g, 'winter'],
    [/غروب|شروق/g, 'sunset'],
    [/قط[ةهط]*|بسس/g, 'cat'],
    [/خيل|خيول|حصان/g, 'horse'],
    [/سفر|سياحة/g, 'travel'],
    [/أكل|طعام|طبخ/g, 'food'],
    [/رياضة|نادي|كورة/g, 'football'],
    [/برمجة|كمبيوتر|سيت اب/g, 'workspace'],
    [/مسجد|حرم|مكة|المدينة/g, 'mosque'],
    [/ملعب|استاد/g, 'stadium'],
];

const AR_TITLES: Record<string, string[]> = {
    'لك': ['إلهام بصري مميز', 'لقطة طبيعية خلابة', 'تصميم معماري حديث', 'أفق المدينة ليلاً', 'جمال الغابات الهادئة', 'تفاصيل فنية راقية'],
    'طبيعة': ['سحر الطبيعة البكر', 'شلالات وسط الجبال', 'أجواء هادئة ومريحة', 'إطلالة طبيعية آسرة'],
    'غابات': ['أعماق الغابة الخضراء', 'أشجار ضبابية ساحرة', 'ممر وسط الغابات', 'هدوء الطبيعة والغابات'],
    'تصميم': ['تصميم عصري أنيق', 'تناسق ألوان وإبداع', 'فكرة تصميم ملهمة', 'لمسة فنية حديثة'],
    'طيارات': ['إقلاع فوق السحاب', 'عالم الطيران والرحلات', 'إطلالة من نافذة الطائرة', 'طائرة في سماء صافية'],
    'مباني': ['هندسة معمارية مذهلة', 'ناطحات سحاب حديثة', 'واجهة زجاجية فاخرة', 'تصميم مبنى إبداعي'],
    'مدن': ['أضواء المدينة ليلاً', 'شوارع حية وعمارة', 'إطلالة بانورامية للمدينة', 'نبض المدن الحديثة'],
    'ديكور': ['ديكور داخلي فاخر', 'تنسيق غرفة معيشة', 'إضاءة دافئة ومريحة', 'أفكار أثاث مودرن'],
    'سيارات': ['تصميم رياضي جريء', 'سيارة فاخرة في المدينة', 'تفاصيل هيكل انسيابي', 'قوة وفخامة على الطريق'],
    'بحار': ['أمواج البحر الصافية', 'شاطئ هادئ وقت الغروب', 'مياه فيروزية ساحرة', 'نسيم البحر والأفق'],
    'فضاء': ['أعماق المجرة والنجوم', 'سماء مرصعة بالنجوم', 'مشهد كوني مذهل', 'ليل صافي تحت النجوم'],
};

function quickArabicToEnglish(q: string): { en: string; hasUnknownArabic: boolean } {
    let s = q.trim();
    if (!/[\u0600-\u06FF]/.test(s)) return { en: s, hasUnknownArabic: false };
    let matched = false;
    for (const [re, rep] of AR_EN_DICT) {
        re.lastIndex = 0;
        const next = s.replace(re, ` ${rep} `);
        if (next !== s) {
            matched = true;
            s = next;
        }
    }
    const leftovers = s.replace(/[^\u0600-\u06FF]/g, '').trim();
    return {
        en: s.replace(/[\u0600-\u06FF]+/g, ' ').replace(/\s+/g, ' ').trim(),
        hasUnknownArabic: !matched || leftovers.length > 3,
    };
}

function localPexelsFor(catAr: string, enQuery: string, page: number, strictSearch = false, displayLabel?: string): PnPhoto[] {
    const catCfg = CATS.find(c => c.ar === catAr) || CATS[0];
    const words = enQuery.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const allKeys = Object.keys(MEDIA);
    let matchedKeys = allKeys.filter(k =>
        words.some(w => k === w || k === w + 's' || w === k + 's') || (!strictSearch && catCfg.keys.some(ck => k === ck || k.includes(ck))),
    );
    if (strictSearch && matchedKeys.length === 0) return [];
    if (!strictSearch && matchedKeys.length < 8) {
        matchedKeys = [...matchedKeys, ...catCfg.keys.filter(k => MEDIA[k]), ...allKeys.slice(0, 24)];
    }
    const uniqueKeys = [...new Set(matchedKeys)];

    const list: PnPhoto[] = [];
    const titles = AR_TITLES[catAr] || AR_TITLES['لك'];
    for (let round = 0; round < 4; round++) {
        for (const k of uniqueKeys) {
            const arr = MEDIA[k];
            if (!arr?.length) continue;
            const idx = (page - 1 + round) % arr.length;
            const url = arr[idx];
            const id = `loc-${k}-${idx}-${page}-${round}`;
            if (list.some(x => x.url === url)) continue;
            list.push({
                id,
                url,
                largeUrl: url,
                title: strictSearch ? (displayLabel || enQuery) : titles[(list.length + round) % titles.length],
                author: 'Pexels Collection',
                cat: catAr,
                ratio: [128, 102, 138, 114, 94][list.length % 5],
            });
            if (list.length >= 30) return list;
        }
    }
    return list;
}

async function fetchDirectLive(enQ: string, page: number, perPage: number): Promise<PnPhoto[]> {
    try {
        const offset = (page - 1) * perPage;
        const wmUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(enQ)}&gsrlimit=${perPage}&gsroffset=${offset}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=700&format=json&origin=*`;
        const r = await fetch(wmUrl);
        if (r.ok) {
            const j: any = await r.json();
            const pages = Object.values(j?.query?.pages || {}) as any[];
            const wm = pages
                .map((pg: any, idx: number) => {
                    const ii = pg?.imageinfo?.[0];
                    const thumb = ii?.thumburl || ii?.url;
                    if (!thumb || !/image\/(jpeg|jpg|png|webp)/i.test(ii?.mime || '')) return null;
                    return {
                        id: `wm-${pg.pageid}-${page}-${idx}`,
                        url: thumb,
                        largeUrl: ii?.url || thumb,
                        title: String(pg.title || enQ).replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ').slice(0, 60),
                        author: 'Pexels / Commons',
                        cat: enQ,
                        ratio: ii?.thumbwidth && ii?.thumbheight ? Math.max(75, Math.min(155, Math.round((ii.thumbheight / ii.thumbwidth) * 100))) : [126, 98, 138, 112][idx % 4],
                    };
                })
                .filter(Boolean) as PnPhoto[];
            if (wm.length) return wm;
        }
    } catch { /* fallback below */ }

    try {
        const r = await fetch(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(enQ)}&page=${page}&page_size=${perPage}`);
        if (!r.ok) return [];
        const j: any = await r.json();
        return (j.results || [])
            .map((p: any, idx: number) => ({
                id: `ov-${p.id}-${page}-${idx}`,
                url: p.thumbnail || p.url,
                largeUrl: p.url || p.thumbnail,
                title: String(p.title || enQ).slice(0, 60),
                author: p.creator || 'Openverse',
                cat: enQ,
                ratio: p.width && p.height ? Math.max(75, Math.min(155, Math.round((p.height / p.width) * 100))) : [126, 98, 138, 112][idx % 4],
            }))
            .filter((p: PnPhoto) => p.url);
    } catch { return []; }
}

export const PinterestApp: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'home' | 'search' | 'saved' | 'notifs' | 'prof'>('home');
    const [cat, setCat] = useState('لك');
    const [q, setQ] = useState('');
    const [activeQuery, setActiveQuery] = useState('');
    const [pins, setPins] = useState<PnPhoto[]>(() => localPexelsFor('لك', CATS[0].en, 1));
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [pin, setPin] = useState<PnPhoto | null>(null);
    const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
    const [saved, setSaved] = useState<Record<string, PnPhoto>>(() => {
        try {
            const raw = localStorage.getItem('iabs_pn_saved_v1');
            return raw ? JSON.parse(raw) : {};
        } catch { return {}; }
    });
    const toast = useToast();
    const scrollRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const reqSeq = useRef(0);

    useEffect(() => {
        try { localStorage.setItem('iabs_pn_saved_v1', JSON.stringify(saved)); } catch { /* ignore */ }
    }, [saved]);

    const resolveEnglishQuery = useCallback(async (rawText: string, catAr: string): Promise<string> => {
        const trimmed = rawText.trim();
        if (!trimmed) {
            return (CATS.find(c => c.ar === catAr) || CATS[0]).en;
        }
        const { en, hasUnknownArabic } = quickArabicToEnglish(trimmed);
        if (!hasUnknownArabic && en) return en;

        // Translate any Arabic search phrase to clean English keywords for Pexels API
        try {
            const translated = await askGroq([
                { role: 'system', content: 'Translate the Arabic image search query into 2 to 4 concise English keywords for Pexels photo search. Output ONLY English words, nothing else.' },
                { role: 'user', content: trimmed },
            ], { temperature: 0.2, maxTokens: 30 });
            const cleanEn = translated.replace(/[^a-zA-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
            if (cleanEn) return cleanEn;
        } catch { /* fallback to dictionary or raw */ }
        return en || trimmed;
    }, []);

    const fetchPage = useCallback(async (targetPage: number, rawText: string, catAr: string, reset: boolean) => {
        const mySeq = ++reqSeq.current;
        setLoading(true);
        const enQ = await resolveEnglishQuery(rawText, catAr);
        if (mySeq !== reqSeq.current) return;

        if (reset && !rawText.trim()) {
            setPins(localPexelsFor(catAr, enQ, 1));
        } else if (reset && rawText.trim()) {
            setPins([]);
        }

        try {
            const r = await fetch(`/api/pexels?q=${encodeURIComponent(enQ)}&page=${targetPage}&per_page=24`);
            if (mySeq !== reqSeq.current) return;
            let incoming: PnPhoto[] = [];
            if (r.ok) {
                const j: any = await r.json();
                incoming = (j.photos || []).map((p: any, idx: number) => ({
                    id: `${p.id}-${targetPage}-${idx}`,
                    url: p.url,
                    largeUrl: p.largeUrl || p.url,
                    title: p.title || (rawText.trim() || catAr),
                    author: p.author || 'Pexels',
                    cat: catAr,
                    ratio: p.w && p.h ? Math.max(75, Math.min(155, Math.round((p.h / p.w) * 100))) : [126, 98, 138, 112][idx % 4],
                }));
            }
            if (!incoming.length) {
                incoming = await fetchDirectLive(enQ, targetPage, 24);
                if (mySeq !== reqSeq.current) return;
            }
            if (incoming.length) {
                setPins(prev => {
                    const base = reset ? (rawText.trim() ? [] : localPexelsFor(catAr, enQ, 1)) : prev;
                    const seen = new Set(base.map(x => x.url));
                    return [...base, ...incoming.filter(x => !seen.has(x.url))];
                });
                setPage(targetPage);
                setLoading(false);
                return;
            }
        } catch { /* fallback below */ }

        if (mySeq !== reqSeq.current) return;
        const directFallback = await fetchDirectLive(enQ, targetPage, 24);
        if (mySeq !== reqSeq.current) return;
        if (directFallback.length) {
            setPins(prev => {
                const base = reset ? (rawText.trim() ? [] : localPexelsFor(catAr, enQ, 1)) : prev;
                const seen = new Set(base.map(x => x.url));
                return [...base, ...directFallback.filter(x => !seen.has(x.url))];
            });
            setPage(targetPage);
            setLoading(false);
            return;
        }

        const localMore = localPexelsFor(catAr, enQ, targetPage + (reset ? 0 : 1), !!rawText.trim(), rawText.trim());
        setPins(prev => {
            const base = reset ? [] : prev;
            const seen = new Set(base.map(x => x.url));
            const unique = localMore.filter(x => !seen.has(x.url));
            return unique.length ? [...base, ...unique] : base;
        });
        setPage(targetPage);
        setLoading(false);
    }, [resolveEnglishQuery]);

    // Load initial Pexels photos on mount and when category changes
    useEffect(() => {
        if (!activeQuery) {
            void fetchPage(1, '', cat, true);
        }
    }, [cat, activeQuery, fetchPage]);

    // Debounced live search when user types
    useEffect(() => {
        const t = window.setTimeout(() => {
            const trimmed = q.trim();
            if (trimmed !== activeQuery) {
                setActiveQuery(trimmed);
                void fetchPage(1, trimmed, cat, true);
            }
        }, 420);
        return () => window.clearTimeout(t);
    }, [q, activeQuery, cat, fetchPage]);

    const onScrollFeed = () => {
        const el = scrollRef.current;
        if (!el || loading || tab !== 'home' && tab !== 'search') return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 280) {
            void fetchPage(page + 1, activeQuery, cat, false);
        }
    };

    const visiblePins = useMemo(() => {
        if (tab === 'saved' || tab === 'prof') return Object.values(saved);
        return pins.filter(p => !brokenIds[p.url]);
    }, [pins, brokenIds, tab, saved]);

    const toggleSave = (item: PnPhoto) => {
        setSaved(s => {
            const next = { ...s };
            if (next[item.url]) {
                delete next[item.url];
                toast.show('أُزيل من اللوحات');
            } else {
                next[item.url] = item;
                toast.show('تم الحفظ في لوحتك ✓');
            }
            return next;
        });
    };

    return (
        <div className="aspv-page ap1 light ap2 ap2-pn">
            <header className="pn-hd">
                <P1Avatar name="أ" from="#e60023" to="#7a0012" size={34} />
                <div className="pn-search">
                    <Ico n="search" s={16} />
                    <input
                        ref={searchInputRef}
                        value={q}
                        onChange={e => setQ(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter') {
                                const trimmed = q.trim();
                                setActiveQuery(trimmed);
                                void fetchPage(1, trimmed, cat, true);
                            }
                        }}
                        placeholder="ابحث بالعربي أو الإنجليزي (غابات، طيارات، تصميم...)"
                        aria-label="بحث في Pinterest"
                        dir="auto"
                    />
                    {q ? (
                        <button type="button" className="pn-clear" aria-label="مسح البحث" onClick={() => { setQ(''); setActiveQuery(''); }}>×</button>
                    ) : null}
                </div>
                <button className="ap1-icbtn" aria-label="المحفوظات" onClick={() => setTab('saved')}><Ico n="bookmark" s={20} /></button>
            </header>

            {(tab === 'home' || tab === 'search') && (
                <div className="ap1-chips pn-chips">
                    {CATS.map(c => (
                        <button
                            key={c.ar}
                            className={`ap1-chip${cat === c.ar && !activeQuery ? ' is-on' : ''}`}
                            onClick={() => { setQ(''); setActiveQuery(''); setCat(c.ar); if (scrollRef.current) scrollRef.current.scrollTop = 0; }}
                        >
                            {c.ar}
                        </button>
                    ))}
                </div>
            )}

            <div className="ap2-body" ref={scrollRef} onScroll={onScrollFeed}>
                {tab === 'notifs' ? (
                    <div className="pn-empty">
                        <b>التحديثات</b>
                        <p>تم تحديث خلاصة Pinterest بصور Pexels اللانهائية في الطبيعة والغابات والتصميم والطيران والمدن.</p>
                    </div>
                ) : (
                    <>
                        <div className="ap2-h2 ap2-pad">
                            {tab === 'saved' || tab === 'prof'
                                ? `اللوحة المحفوظة (${Object.keys(saved).length})`
                                : activeQuery
                                    ? `نتائج البحث: «${activeQuery}»`
                                    : `أفكار لك · ${cat}`}
                        </div>

                        {visiblePins.length === 0 && !loading ? (
                            <div className="pn-empty">
                                <b>{tab === 'saved' || tab === 'prof' ? 'ما حفظت صور للحين' : 'جرب كلمة بحث ثانية'}</b>
                                <p>{tab === 'saved' || tab === 'prof' ? 'اضغط على أي صورة واحفظها في لوحتك.' : 'اكتب مثلاً: غابات، طيارات، أبراج، تصميم، بحر'}</p>
                            </div>
                        ) : (
                            <div className="pn-mason">
                                {visiblePins.map(p => (
                                    <button key={p.id} className="pn-pin" onClick={() => setPin(p)}>
                                        <span className="pn-img" style={{ paddingBottom: `${p.ratio || 118}%` }}>
                                            <img
                                                src={p.url}
                                                alt={p.title}
                                                loading="lazy"
                                                onError={() => setBrokenIds(b => ({ ...b, [p.url]: true }))}
                                            />
                                            {saved[p.url] ? <span className="pn-saved-dot">✓</span> : null}
                                        </span>
                                        <b>{p.title}</b>
                                        <small>{p.author}</small>
                                    </button>
                                ))}
                            </div>
                        )}

                        {loading && (
                            <div className="pn-loading">
                                <span className="pn-spin" />
                                <span>جاري تحميل المزيد من الصور…</span>
                            </div>
                        )}
                    </>
                )}
            </div>

            {pin && (
                <P1Sheet title={pin.title} onClose={() => setPin(null)} className="ap1 light pn-sheet">
                    <div className="ap2-sheet-list">
                        <div className="pn-big"><img src={pin.largeUrl || pin.url} alt={pin.title} /></div>
                        <div className="ap2-rowbetween">
                            <small className="ap2-sub">{pin.author} · Pexels</small>
                            <button className="ap2-pill" onClick={() => toggleSave(pin)}>
                                {saved[pin.url] ? 'محفوظ ✓' : 'حفظ'}
                            </button>
                        </div>
                        <div className="pn-more">
                            <b className="ap2-h3">المزيد من الصور المشابهة</b>
                            <div className="ap2-grid3" style={{ padding: 0 }}>
                                {visiblePins.filter(x => x.url !== pin.url).slice(0, 6).map(x => (
                                    <img key={x.id} src={x.url} alt={x.title} onClick={() => setPin(x)} style={{ cursor: 'pointer' }} />
                                ))}
                            </div>
                        </div>
                    </div>
                </P1Sheet>
            )}

            <P1TabBar
                items={[
                    { k: 'home', l: 'الرئيسية', icon: 'home' },
                    { k: 'search', l: 'بحث', icon: 'search' },
                    { k: 'saved', l: 'المحفوظة', icon: 'bookmark' },
                    { k: 'notifs', l: 'إشعارات', icon: 'bell' },
                    { k: 'prof', l: 'الملف', icon: 'person' },
                ]}
                value={tab}
                onChange={k => {
                    setTab(k as typeof tab);
                    if (k === 'search') window.setTimeout(() => searchInputRef.current?.focus(), 60);
                }}
            />
            <P1Toast msg={toast.msg} />
        </div>
    );
};
