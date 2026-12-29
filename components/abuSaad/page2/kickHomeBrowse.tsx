import React, { useCallback, useEffect, useState } from 'react';
import { P1Sheet } from '../page1/P1Kit';
import { fmtK } from './p2-real';
import {
    fetchGlobalClips, fetchHome, fetchLivestreams, fetchTopCategories,
    type KCat, type KChannel, type KClip, type KHome, type KLive, type KVod,
} from './kickApi';
import {
    Avatar, CatCard, ClipCard, ErrorBox, HClipCard, HVodCard, Ico, SkelCards, SmartImg, Spinner, StreamCard,
    fmtNum, timeAgo,
} from './kickUi';

/* ============================ shared ============================ */
const SecHead: React.FC<{ title: React.ReactNode; action?: string; onAction?: () => void }> = ({ title, action, onAction }) =>
    onAction ? (
        <button className="kt2-sec-hd kt2-sec-btn" onClick={onAction}>
            <h2>{title}</h2>
            {action ? <span className="kt2-seeall">{action}</span> : null}
        </button>
    ) : (
        <div className="kt2-sec-hd"><h2>{title}</h2></div>
    );

const uniqLive = (arr: KLive[]): KLive[] => {
    const seen = new Set<string>();
    const out: KLive[] = [];
    for (const s of arr) {
        const k = s.slug || s.id;
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push(s);
    }
    return out;
};

/* ============================ HOME ============================ */
let homeCache: KHome | null = null;
export const clearHomeCache = () => { homeCache = null; };

type HomeProps = {
    iabs: KChannel | null;
    iabsLoading: boolean;
    iabsErr: string | null;
    reloadIabs: () => void;
    onOpenChannel: (slug: string) => void;
    onOpenLive: (s: KLive) => void;
    onOpenClip: (c: KClip) => void;
    onOpenVod: (v: KVod) => void;
    onOpenCat: (c: KCat) => void;
    onSeeAllLive: () => void;
    onSeeAllClips: () => void;
    onSeeAllCats: () => void;
};

export const HomeTab: React.FC<HomeProps> = ({
    iabs, iabsLoading, iabsErr, reloadIabs,
    onOpenChannel, onOpenLive, onOpenClip, onOpenVod, onOpenCat,
    onSeeAllLive, onSeeAllClips, onSeeAllCats,
}) => {
    const [data, setData] = useState<KHome | null>(homeCache);
    const [loading, setLoading] = useState(!homeCache);
    const [err, setErr] = useState<string | null>(null);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        let alive = true;
        if (!homeCache) setLoading(true);
        setErr(null);
        fetchHome()
            .then(d => { if (!alive) return; homeCache = d; setData(d); setLoading(false); })
            .catch(e => { if (!alive) return; if (!homeCache) setErr(String(e?.message || 'error')); setLoading(false); });
        return () => { alive = false; };
    }, [tick]);

    const reload = () => { homeCache = null; setTick(t => t + 1); };

    const myClips = (iabs?.clips || []).slice(0, 10);
    const myVods = (iabs?.vods || []).slice(0, 10);

    return (
        <div className="kt2-body">
            {/* ===== قناتي iABS (بيانات حقيقية من Kick API) ===== */}
            {iabs ? (
                <button className="kt2-mychan" onClick={() => onOpenChannel(iabs.slug)} aria-label="فتح قناتي iABS على Kick">
                    <SmartImg src={iabs.live ? iabs.liveThumb : (iabs.banner || iabs.liveThumb)} alt="" className="kt2-mychan-bg" fallbackIcon="tv" eager />
                    <span className="kt2-mychan-shade" />
                    <span className="kt2-mychan-top">
                        <span className="kt2-mychan-tag"><i className="kt2-kdot" /> قناتي على Kick</span>
                        {iabs.live
                            ? <span className="kt2-mychan-live"><i /> LIVE · {fmtK(iabs.liveViewers)}</span>
                            : <span className="kt2-mychan-off">أوفلاين الآن</span>}
                    </span>
                    <span className="kt2-mychan-row">
                        <Avatar src={iabs.avatar} name={iabs.name} size={52} live={iabs.live} />
                        <span className="kt2-mychan-info">
                            <span className="kt2-mychan-name">
                                <b>{iabs.name}</b>
                                {iabs.verified ? <Ico n="verified" s={14} className="kt2-verif" /> : null}
                            </span>
                            <small>{fmtNum(iabs.followers)} متابع · {iabs.clips.length} لقطة{iabs.vods.length ? ` · ${iabs.vods.length} فيديو` : ''}</small>
                            <em dir="auto">{iabs.live ? iabs.liveTitle : (iabs.bio || `@${iabs.slug}`)}</em>
                        </span>
                        <span className="kt2-mychan-cta">فتح القناة <Ico n="chev-l" s={15} /></span>
                    </span>
                </button>
            ) : iabsLoading ? (
                <div className="kt2-skel kt2-skel-hero"><span className="kt2-skel-line w35" /><span className="kt2-skel-line w60" /><span className="kt2-skel-line w45" /></div>
            ) : (
                <div className="kt2-mychan-err">
                    <span><Ico n="info" s={18} /> تعذّر تحميل قناة iABS من Kick</span>
                    <button onClick={reloadIabs}>إعادة المحاولة</button>
                </div>
            )}

            {/* ===== آخر لقطات قناتي ===== */}
            {myClips.length ? (
                <>
                    <SecHead title={<>آخر لقطات <em>قناتي</em></>} action="القناة" onAction={() => onOpenChannel(iabs!.slug)} />
                    <div className="kt2-hrow">
                        {myClips.map(c => <HClipCard key={'myc-' + c.id} c={c} channelName={iabs!.name} onOpen={() => onOpenClip(c)} />)}
                    </div>
                </>
            ) : null}

            {/* ===== آخر فيديوهات قناتي (VOD حقيقية) ===== */}
            {myVods.length ? (
                <>
                    <SecHead title={<>آخر فيديوهات <em>قناتي</em></>} action="الفيديوهات" onAction={() => onOpenChannel(iabs!.slug)} />
                    <div className="kt2-hrow">
                        {myVods.map(v => <HVodCard key={'myv-' + v.id} v={v} onOpen={() => onOpenVod(v)} />)}
                    </div>
                </>
            ) : null}

            {/* ===== بيانات الصفحة الرئيسية الحقيقية ===== */}
            {loading && !data ? (
                <>
                    <SecHead title={<><em>Featured</em> Creators</>} />
                    <SkelCards row n={3} />
                    <SecHead title={<><em>Streams</em> For You</>} />
                    <SkelCards row n={3} />
                    <div className="kt2-home-loading"><Spinner sm /> جاري جلب البيانات الحقيقية من Kick…</div>
                </>
            ) : null}

            {err && !data ? (
                <ErrorBox title="تعذّر تحميل الصفحة الرئيسية من Kick" detail={err} onRetry={reload} />
            ) : null}

            {data ? (
                <>
                    {data.featured.length ? (
                        <>
                            <SecHead title={<><em>Featured</em> Creators</>} action="See all" onAction={onSeeAllLive} />
                            <div className="kt2-hrow">
                                {data.featured.map(s => <StreamCard key={'feat-' + s.slug} s={s} onOpen={() => onOpenLive(s)} />)}
                            </div>
                        </>
                    ) : null}

                    {data.forYou.length ? (
                        <>
                            <SecHead title={<><em>Streams</em> For You</>} action="See all" onAction={onSeeAllLive} />
                            <div className="kt2-hrow">
                                {data.forYou.slice(0, 16).map(s => <StreamCard key={'for-' + s.slug} s={s} onOpen={() => onOpenLive(s)} />)}
                            </div>
                        </>
                    ) : null}

                    {data.categories.length ? (
                        <>
                            <SecHead title={<><em>Categories</em> For You</>} action="See all" onAction={onSeeAllCats} />
                            <div className="kt2-hrow">
                                {data.categories.slice(0, 12).map(c => <CatCard key={'cat-' + c.id} c={c} onOpen={() => onOpenCat(c)} />)}
                            </div>
                        </>
                    ) : null}

                    {data.sections.map(sec => (sec.streams.length ? (
                        <React.Fragment key={'sec-' + sec.cat.id}>
                            <SecHead title={<>{sec.cat.name} <span className="kt2-chev">›</span></>} action="See all" onAction={() => onOpenCat(sec.cat)} />
                            <div className="kt2-hrow">
                                {sec.streams.map(s => <StreamCard key={`sec-${sec.cat.id}-${s.slug}`} s={s} onOpen={() => onOpenLive(s)} />)}
                            </div>
                        </React.Fragment>
                    ) : null))}

                    {data.clips.length ? (
                        <>
                            <SecHead title={<><em>Top</em> Clips</>} action="See all" onAction={onSeeAllClips} />
                            <div className="kt2-hrow">
                                {data.clips.slice(0, 12).map(c => (
                                    <HClipCard key={'gc-' + c.id} c={c} showChannel onOpen={() => onOpenClip(c)} />
                                ))}
                            </div>
                        </>
                    ) : null}

                    {!data.featured.length && !data.forYou.length ? (
                        <div className="kt2-empty">لا توجد بثوث مباشرة متاحة من Kick حالياً</div>
                    ) : null}
                </>
            ) : null}
        </div>
    );
};

/* ============================ BROWSE ============================ */
export type BrowseFocus = { tab?: 'cats' | 'live' | 'clips'; cat?: KCat | null; nonce: number };

type BrowseProps = {
    focus?: BrowseFocus | null;
    onOpenLive: (s: KLive) => void;
    onOpenClip: (c: KClip) => void;
    onOpenCat: (c: KCat) => void;
};

export const BrowseTab: React.FC<BrowseProps> = ({ focus, onOpenLive, onOpenClip, onOpenCat }) => {
    const [tab, setTab] = useState<'cats' | 'live' | 'clips'>(focus?.tab || 'cats');
    const [cat, setCat] = useState<KCat | null>(focus?.cat || null);
    const [lang, setLang] = useState<'all' | 'ar' | 'en'>('all');
    const [filterOpen, setFilterOpen] = useState(false);

    /* categories */
    const [cats, setCats] = useState<KCat[]>([]);
    const [catsLoading, setCatsLoading] = useState(true);
    const [catsErr, setCatsErr] = useState(false);
    const [catsTick, setCatsTick] = useState(0);
    useEffect(() => {
        let alive = true;
        setCatsLoading(true);
        setCatsErr(false);
        fetchTopCategories()
            .then(r => { if (alive) { setCats(r); setCatsLoading(false); } })
            .catch(() => { if (alive) { setCatsErr(true); setCatsLoading(false); } });
        return () => { alive = false; };
    }, [catsTick]);

    /* live streams (filtered from Kick API) */
    const [streams, setStreams] = useState<KLive[]>([]);
    const [liveLoading, setLiveLoading] = useState(false);
    const [liveErr, setLiveErr] = useState<string | null>(null);
    const [liveTick, setLiveTick] = useState(0);
    useEffect(() => {
        if (tab !== 'live') return;
        let alive = true;
        setLiveLoading(true);
        setLiveErr(null);
        const langs: ('ar' | 'en')[] = lang === 'all' ? ['ar', 'en'] : [lang];
        Promise.allSettled(langs.map(l => fetchLivestreams({ language: l, limit: 30, categoryId: cat?.id })))
            .then(res => {
                if (!alive) return;
                const ok = res.filter((r): r is PromiseFulfilledResult<KLive[]> => r.status === 'fulfilled');
                if (!ok.length) { setLiveErr('failed'); setLiveLoading(false); setStreams([]); return; }
                const merged = uniqLive(ok.flatMap(r => r.value)).sort((a, b) => b.viewers - a.viewers);
                setStreams(merged);
                setLiveLoading(false);
            })
            .catch(() => { if (alive) { setLiveErr('failed'); setLiveLoading(false); } });
        return () => { alive = false; };
    }, [tab, cat?.id, lang, liveTick]);

    /* clips (paged from Kick API) */
    const [clips, setClips] = useState<KClip[]>([]);
    const [clipsPage, setClipsPage] = useState(0);
    const [clipsHasMore, setClipsHasMore] = useState(true);
    const [clipsLoading, setClipsLoading] = useState(false);
    const [clipsErr, setClipsErr] = useState(false);
    const clipsBusy = React.useRef(false);
    const loadClips = useCallback(async (p: number) => {
        if (clipsBusy.current) return;
        clipsBusy.current = true;
        setClipsLoading(true);
        setClipsErr(false);
        try {
            const res = await fetchGlobalClips(p);
            setClips(prev => {
                if (p === 1) return res.clips;
                const seen = new Set(prev.map(x => x.id));
                return [...prev, ...res.clips.filter(c => !seen.has(c.id))];
            });
            setClipsPage(p);
            setClipsHasMore(res.hasMore && res.clips.length > 0);
        } catch {
            setClipsErr(true);
        } finally {
            clipsBusy.current = false;
            setClipsLoading(false);
        }
    }, []);
    useEffect(() => {
        if (tab === 'clips' && clipsPage === 0 && !clipsLoading && !clipsErr) loadClips(1);
    }, [tab, clipsPage, clipsLoading, clipsErr, loadClips]);

    return (
        <>
            <div className="kt2-subtabs" role="tablist">
                <button role="tab" aria-selected={tab === 'cats'} className={tab === 'cats' ? 'on' : ''} onClick={() => setTab('cats')}>Categories</button>
                <button role="tab" aria-selected={tab === 'live'} className={tab === 'live' ? 'on' : ''} onClick={() => setTab('live')}>Livestreams</button>
                <button role="tab" aria-selected={tab === 'clips'} className={tab === 'clips' ? 'on' : ''} onClick={() => setTab('clips')}>Clips</button>
                {tab === 'live' ? (
                    <button className="kt2-filter-btn" aria-label="تصفية البثوث" onClick={() => setFilterOpen(true)}>
                        <Ico n="sliders" s={18} />
                        {(cat || lang !== 'all') ? <i className="kt2-filter-dot" /> : null}
                    </button>
                ) : null}
            </div>

            <div className="kt2-body" style={{ paddingTop: 10 }}>
                {/* categories */}
                {tab === 'cats' && (
                    catsLoading && !cats.length ? <div className="kt2-catgrid">{Array.from({ length: 9 }).map((_, i) => <div key={i} className="kt2-skel kt2-skel-cat" />)}</div>
                        : catsErr && !cats.length ? <ErrorBox title="تعذّر تحميل الفئات من Kick" onRetry={() => setCatsTick(t => t + 1)} />
                            : cats.length ? (
                                <div className="kt2-catgrid">
                                    {cats.map(c => <CatCard key={'bcat-' + c.id} c={c} onOpen={() => onOpenCat(c)} />)}
                                </div>
                            ) : <div className="kt2-empty">لا توجد فئات متاحة حالياً</div>
                )}

                {/* livestreams */}
                {tab === 'live' && (
                    <>
                        {(cat || lang !== 'all') ? (
                            <div className="kt2-filterrow">
                                <div className="kt2-filter-tags">
                                    {cat ? <span className="kt2-tag">{cat.name}</span> : null}
                                    {lang !== 'all' ? <span className="kt2-tag">{lang === 'ar' ? 'العربية' : 'English'}</span> : null}
                                </div>
                                <button onClick={() => { setCat(null); setLang('all'); }}>Show all</button>
                            </div>
                        ) : null}
                        {liveLoading && !streams.length ? <SkelCards row={false} n={4} /> : null}
                        {liveErr && !streams.length ? <ErrorBox title="تعذّر تحميل البثوث المباشرة من Kick" onRetry={() => setLiveTick(t => t + 1)} /> : null}
                        {!liveLoading && !liveErr && !streams.length ? <div className="kt2-empty">لا توجد بثوث مباشرة مطابقة على Kick حالياً</div> : null}
                        {streams.map(s => <StreamCard key={'br-' + s.id} s={s} full onOpen={() => onOpenLive(s)} />)}
                        {liveLoading && streams.length ? <div className="kt2-more-loading"><Spinner sm /> جاري تحديث البثوث…</div> : null}
                    </>
                )}

                {/* clips */}
                {tab === 'clips' && (
                    <>
                        {clipsLoading && !clips.length ? (
                            <div className="kt2-cgrid">
                                {Array.from({ length: 6 }).map((_, i) => <div key={i} className="kt2-skel kt2-skel-ccard" />)}
                            </div>
                        ) : null}
                        {clipsErr && !clips.length ? <ErrorBox title="تعذّر تحميل اللقطات من Kick" onRetry={() => loadClips(1)} /> : null}
                        {clips.length ? (
                            <div className="kt2-cgrid">
                                {clips.map(c => <ClipCard key={'bcl-' + c.id} c={c} showChannel onOpen={() => onOpenClip(c)} />)}
                            </div>
                        ) : null}
                        {!clipsLoading && !clipsErr && !clips.length ? <div className="kt2-empty">لا توجد لقطات متاحة حالياً</div> : null}
                        {clips.length ? (
                            <div className="kt2-loadmore-wrap">
                                {clipsHasMore ? (
                                    <button className="kt2-loadmore" disabled={clipsLoading} onClick={() => loadClips(clipsPage + 1)}>
                                        {clipsLoading ? <><Spinner sm /> جاري التحميل…</> : 'تحميل المزيد من اللقطات'}
                                    </button>
                                ) : <span className="kt2-loadend">وصلت إلى نهاية اللقطات الحقيقية من Kick</span>}
                                {clipsErr ? <button className="kt2-loadmore" onClick={() => loadClips(clipsPage + 1)}>إعادة المحاولة</button> : null}
                            </div>
                        ) : null}
                    </>
                )}
            </div>

            {filterOpen ? (
                <P1Sheet title="تصفية البثوث المباشرة" onClose={() => setFilterOpen(false)} className="dark">
                    <div className="kt2-fsheet">
                        <label>اللغة</label>
                        <div className="kt2-fchips">
                            {([['all', 'الكل'], ['ar', 'العربية'], ['en', 'English']] as const).map(([k, l]) => (
                                <button key={k} className={`kt2-fchip${lang === k ? ' on' : ''}`} onClick={() => setLang(k)}>{l}</button>
                            ))}
                        </div>
                        <label>الفئة</label>
                        <div className="kt2-fchips">
                            <button className={`kt2-fchip${!cat ? ' on' : ''}`} onClick={() => setCat(null)}>كل الفئات</button>
                            {cats.map(c => (
                                <button key={'fc-' + c.id} className={`kt2-fchip${cat?.id === c.id ? ' on' : ''}`} onClick={() => setCat(c)}>
                                    {c.name}{c.viewers ? ` · ${fmtK(c.viewers)}` : ''}
                                </button>
                            ))}
                        </div>
                        <button className="kt2-apply-btn" onClick={() => setFilterOpen(false)}>عرض النتائج</button>
                    </div>
                </P1Sheet>
            ) : null}
        </>
    );
};
