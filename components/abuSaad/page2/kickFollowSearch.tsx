import React, { useEffect, useMemo, useState } from 'react';
import { fmtK } from './p2-real';
import {
    fetchChannelClips, fetchChannelCore, fetchLivestreams, fetchTopCategories, searchKick,
    type KCat, type KChannel, type KClip, type KLive, type KSearchResult,
} from './kickApi';
import {
    Avatar, CatCard, ChannelRow, ClipCard, ErrorBox, Ico, SkelCards, SmartImg, Spinner, StreamCard,
    fmtNum,
} from './kickUi';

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

/* ============================ FOLLOWING ============================ */
type FollowingProps = {
    followed: Record<string, boolean>;
    toggleFollow: (slug: string, name: string) => void;
    onOpenChannel: (slug: string) => void;
    onOpenLive: (s: KLive) => void;
    onOpenClip: (c: KClip) => void;
    onExplore: () => void;
};

type ChInfo = { ch?: KChannel; loading?: boolean; error?: boolean };

export const FollowingTab: React.FC<FollowingProps> = ({ followed, toggleFollow, onOpenChannel, onOpenLive, onOpenClip, onExplore }) => {
    const [tab, setTab] = useState<'channels' | 'live' | 'clips'>('channels');
    const slugs = useMemo(() => Object.keys(followed).filter(k => followed[k]), [followed]);
    const slugKey = slugs.join(',');

    /* قنوات المتابعة — بيانات حقيقية من Kick */
    const [info, setInfo] = useState<Record<string, ChInfo>>({});
    const [infoTick, setInfoTick] = useState(0);
    useEffect(() => {
        if (!slugKey) { setInfo({}); return; }
        let alive = true;
        const list = slugKey.split(',');
        setInfo(prev => {
            const o: Record<string, ChInfo> = {};
            list.forEach(s => { o[s] = prev[s]?.ch ? prev[s] : { loading: true }; });
            return o;
        });
        list.forEach(slug => {
            fetchChannelCore(slug)
                .then(ch => { if (alive) setInfo(p => ({ ...p, [slug]: { ch } })); })
                .catch(() => { if (alive) setInfo(p => ({ ...p, [slug]: { error: true } })); });
        });
        return () => { alive = false; };
    }, [slugKey, infoTick]);

    /* قنوات مقترحة (مباشرة الآن) */
    const [discover, setDiscover] = useState<KLive[]>([]);
    const [discoverLoading, setDiscoverLoading] = useState(true);
    useEffect(() => {
        let alive = true;
        Promise.allSettled([
            fetchLivestreams({ language: 'ar', limit: 20 }),
            fetchLivestreams({ language: 'en', limit: 20 }),
        ]).then(res => {
            if (!alive) return;
            const all = res.flatMap(r => r.status === 'fulfilled' ? r.value : []);
            setDiscover(uniqLive(all).sort((a, b) => b.viewers - a.viewers).slice(0, 14));
            setDiscoverLoading(false);
        });
        return () => { alive = false; };
    }, []);

    /* لقطات قنوات المتابعة */
    const [clips, setClips] = useState<KClip[]>([]);
    const [clipsLoading, setClipsLoading] = useState(false);
    const [clipsErr, setClipsErr] = useState(false);
    const [clipsTick, setClipsTick] = useState(0);
    useEffect(() => {
        if (tab !== 'clips') return;
        const list = slugKey ? slugKey.split(',') : [];
        if (!list.length) { setClips([]); setClipsErr(false); setClipsLoading(false); return; }
        let alive = true;
        setClipsLoading(true);
        setClipsErr(false);
        Promise.allSettled(list.map(s => fetchChannelClips(s))).then(res => {
            if (!alive) return;
            const ok = res.filter((r): r is PromiseFulfilledResult<KClip[]> => r.status === 'fulfilled');
            if (!ok.length) { setClipsErr(true); setClipsLoading(false); return; }
            const merged = ok.flatMap(r => r.value)
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setClips(merged.slice(0, 40));
            setClipsLoading(false);
        });
        return () => { alive = false; };
    }, [tab, slugKey, clipsTick]);

    const liveChannels = slugs
        .map(s => info[s]?.ch)
        .filter((c): c is KChannel => !!c && c.live);

    return (
        <>
            <div className="kt2-subtabs" role="tablist">
                <button role="tab" aria-selected={tab === 'channels'} className={tab === 'channels' ? 'on' : ''} onClick={() => setTab('channels')}>Channels</button>
                <button role="tab" aria-selected={tab === 'live'} className={tab === 'live' ? 'on' : ''} onClick={() => setTab('live')}>Livestreams</button>
                <button role="tab" aria-selected={tab === 'clips'} className={tab === 'clips' ? 'on' : ''} onClick={() => setTab('clips')}>Clips</button>
            </div>

            <div className="kt2-body" style={{ paddingTop: 8 }}>
                {tab === 'channels' && (
                    <>
                        {!slugs.length ? (
                            <div className="kt2-empty-card">
                                <Ico n="heart" s={28} />
                                <b>لم تتابع أي قناة بعد</b>
                                <small>افتح أي قناة من الرئيسية أو البحث واضغط «متابعة» لتظهر هنا بقنواتها الحقيقية.</small>
                                <button className="kt2-retry-btn" onClick={onExplore}>استكشف البثوث المباشرة</button>
                            </div>
                        ) : null}
                        {slugs.map(slug => {
                            const inf = info[slug];
                            const ch = inf?.ch;
                            if (ch) {
                                return (
                                    <ChannelRow
                                        key={'fol-' + slug}
                                        name={ch.name}
                                        slug={ch.slug}
                                        avatar={ch.avatar}
                                        verified={ch.verified}
                                        live={ch.live}
                                        sub={ch.live
                                            ? `${ch.liveCat || ch.recentCats[0]?.name || 'مباشر'} · ${fmtK(ch.liveViewers)} مشاهد`
                                            : `أوفلاين · ${fmtK(ch.followers)} متابع`}
                                        onOpen={() => onOpenChannel(ch.slug)}
                                        right={
                                            <button
                                                className={`kt2-ch-heart${followed[ch.slug] ? ' on' : ''}`}
                                                aria-label={`إلغاء متابعة ${ch.name}`}
                                                onClick={e => { e.stopPropagation(); toggleFollow(ch.slug, ch.name); }}
                                            >
                                                <Ico n="heart" s={21} filled={!!followed[ch.slug]} />
                                            </button>
                                        }
                                    />
                                );
                            }
                            if (inf?.error) {
                                return (
                                    <div key={'folerr-' + slug} className="kt2-chrow">
                                        <Avatar name={slug} size={42} />
                                        <div className="kt2-chinfo">
                                            <b>@{slug}</b>
                                            <small>تعذّر تحميل بيانات القناة من Kick</small>
                                        </div>
                                        <button className="kt2-mini-btn" onClick={() => setInfoTick(t => t + 1)}>إعادة المحاولة</button>
                                        <button className="kt2-ch-heart" aria-label={`إلغاء متابعة ${slug}`} onClick={() => toggleFollow(slug, slug)}>
                                            <Ico n="heart" s={20} />
                                        </button>
                                    </div>
                                );
                            }
                            return (
                                <div key={'fold-' + slug} className="kt2-chrow">
                                    <span className="kt2-skel-av" />
                                    <div className="kt2-chinfo">
                                        <span className="kt2-skel-line w40" />
                                        <span className="kt2-skel-line w60" />
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}

                {tab === 'live' && (
                    <>
                        {!slugs.length ? (
                            <div className="kt2-empty-card">
                                <Ico n="live" s={28} />
                                <b>لا توجد قنوات متابعة بعد</b>
                                <small>تابع قنواتك المفضلة ليظهر بثها المباشر هنا فوراً وبشكل حقيقي.</small>
                                <button className="kt2-retry-btn" onClick={onExplore}>اكتشف بثوث مباشرة</button>
                            </div>
                        ) : null}
                        {slugs.length && !liveChannels.length && slugs.every(s => info[s] && !info[s]?.loading) ? (
                            <div className="kt2-empty-card">
                                <Ico n="moon" s={28} />
                                <b>لا توجد قنوات متابعة تبث الآن</b>
                                <small>القنوات التي تتابعها أوفلاين حالياً — تابع قنوات جديدة مباشرة من الأسفل.</small>
                            </div>
                        ) : null}
                        {liveChannels.map(ch => (
                            <StreamCard key={'followlive-' + ch.slug} s={{
                                id: 'ch-' + ch.slug + '-' + ch.liveStartedAt,
                                slug: ch.slug, name: ch.name, title: ch.liveTitle,
                                cat: ch.liveCat || ch.recentCats[0]?.name || '',
                                catId: ch.liveCatId || ch.recentCats[0]?.id || 0,
                                catSlug: ch.liveCatSlug || ch.recentCats[0]?.slug || '',
                                lang: ch.liveLang, mature: false, viewers: ch.liveViewers,
                                thumb: ch.liveThumb, avatar: ch.avatar, verified: ch.verified,
                                startedAt: ch.liveStartedAt, tags: ch.liveTags,
                            }} full onOpen={() => onOpenLive({
                                id: 'ch-' + ch.slug + '-' + ch.liveStartedAt,
                                slug: ch.slug, name: ch.name, title: ch.liveTitle,
                                cat: ch.liveCat || ch.recentCats[0]?.name || '',
                                catId: ch.liveCatId || ch.recentCats[0]?.id || 0,
                                catSlug: ch.liveCatSlug || ch.recentCats[0]?.slug || '',
                                lang: ch.liveLang, mature: false, viewers: ch.liveViewers,
                                thumb: ch.liveThumb, avatar: ch.avatar, verified: ch.verified,
                                startedAt: ch.liveStartedAt, tags: ch.liveTags,
                            })} />
                        ))}
                    </>
                )}

                {tab === 'clips' && (
                    <>
                        {clipsLoading && !clips.length ? (
                            <div className="kt2-cgrid">
                                {Array.from({ length: 4 }).map((_, i) => <div key={i} className="kt2-skel kt2-skel-ccard" />)}
                            </div>
                        ) : null}
                        {clipsErr && !clips.length && slugs.length ? <ErrorBox title="تعذّر تحميل لقطات قنواتك من Kick" onRetry={() => setClipsTick(t => t + 1)} /> : null}
                        {!slugs.length ? (
                            <div className="kt2-empty-card">
                                <Ico n="video" s={28} />
                                <b>لا توجد لقطات لعرضها</b>
                                <small>تابع قنوات لتظهر أحدث لقطاتها الحقيقية من Kick هنا.</small>
                                <button className="kt2-retry-btn" onClick={onExplore}>اكتشف قنوات</button>
                            </div>
                        ) : null}
                        {clips.length ? (
                            <div className="kt2-cgrid">
                                {clips.map(c => <ClipCard key={'fcl-' + c.id} c={c} showChannel onOpen={() => onOpenClip(c)} />)}
                            </div>
                        ) : null}
                        {!clipsLoading && !clipsErr && slugs.length && !clips.length ? (
                            <div className="kt2-empty">لا توجد لقطات محفوظة لقنواتك على Kick حالياً</div>
                        ) : null}
                    </>
                )}

                {/* قنوات مباشرة مقترحة (حقيقية) */}
                <div className="kt2-sec-hd" style={{ marginTop: 10 }}>
                    <h2><em>Live</em> Channels For You</h2>
                </div>
                {discoverLoading ? (
                    <SkelCards row n={3} />
                ) : (
                    <div className="kt2-hrow kt2-sugg-row">
                        {discover.filter(s => !followed[s.slug]).map(s => {
                            const isFol = !!followed[s.slug];
                            return (
                                <div key={'sugg-' + s.slug} className="kt2-sugg">
                                    <button className="kt2-sugg-thumb" onClick={() => onOpenLive(s)} aria-label={`مشاهدة ${s.name}`}>
                                        <SmartImg src={s.thumb} alt="" fallbackIcon="live" />
                                        <span className="kt2-live-badge"><i /> LIVE</span>
                                        <span className="kt2-vpill kt2-vpill-r"><Ico n="eye" s={11} /> {fmtK(s.viewers)}</span>
                                    </button>
                                    <div className="kt2-sugg-meta">
                                        <Avatar src={s.avatar} name={s.name} size={26} />
                                        <div>
                                            <b>{s.name}</b>
                                            <small dir="auto">{s.cat || 'مباشر'}</small>
                                        </div>
                                    </div>
                                    <button className={`kt2-mini-fol${isFol ? ' on' : ''}`} onClick={() => toggleFollow(s.slug, s.name)}>
                                        {isFol ? 'تتابع ✓' : '+ متابعة'}
                                    </button>
                                </div>
                            );
                        })}
                        {!discoverLoading && !discover.filter(s => !followed[s.slug]).length ? (
                            <div className="kt2-empty">تتابع جميع القنوات المباشرة المقترحة حالياً 🎉</div>
                        ) : null}
                    </div>
                )}
            </div>
        </>
    );
};

/* ============================ SEARCH ============================ */
type SearchProps = {
    onClose: () => void;
    onOpenChannel: (slug: string) => void;
    onOpenLive: (s: KLive) => void;
    onOpenCat: (c: KCat) => void;
};

export const SearchTab: React.FC<SearchProps> = ({ onClose, onOpenChannel, onOpenLive, onOpenCat }) => {
    const [q, setQ] = useState('');
    const [res, setRes] = useState<KSearchResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState(false);
    const [tick, setTick] = useState(0);

    const [cats, setCats] = useState<KCat[]>([]);
    const [catsLoading, setCatsLoading] = useState(true);
    useEffect(() => {
        let alive = true;
        fetchTopCategories()
            .then(r => { if (alive) { setCats(r.slice(0, 9)); setCatsLoading(false); } })
            .catch(() => { if (alive) setCatsLoading(false); });
        return () => { alive = false; };
    }, []);

    const query = q.trim();
    useEffect(() => {
        if (query.length < 2) {
            setRes(null); setLoading(false); setErr(false);
            return;
        }
        let alive = true;
        setLoading(true);
        setErr(false);
        const timer = window.setTimeout(() => {
            searchKick(query)
                .then(r => { if (alive) { setRes(r); setLoading(false); } })
                .catch(() => { if (alive) { setErr(true); setRes(null); setLoading(false); } });
        }, 360);
        return () => { alive = false; window.clearTimeout(timer); };
    }, [query, tick]);

    const empty = !!res && !res.channels.length && !res.categories.length && !res.live.length;

    return (
        <>
            <div className="kt2-search-hd">
                <button className="kt2-pbtn kt2-search-back" aria-label="رجوع" onClick={onClose}><Ico n="chev-l" s={19} /></button>
                <div className="kt2-search-box">
                    <Ico n="search" s={16} />
                    <input
                        value={q}
                        onChange={e => setQ(e.target.value)}
                        placeholder="ابحث عن قناة، فئة، أو بث مباشر…"
                        aria-label="البحث في Kick"
                        dir="auto"
                        autoFocus
                        enterKeyHint="search"
                    />
                    {q ? <button onClick={() => setQ('')} aria-label="مسح البحث"><Ico n="x" s={14} /></button> : null}
                </div>
                <button className="kt2-search-close" onClick={onClose}>إلغاء</button>
            </div>

            <div className="kt2-body">
                {query.length < 2 ? (
                    <>
                        <div className="kt2-searchhint">ابحث مباشرة في قنوات وبثوث وفئات Kick الحقيقية</div>
                        <div className="kt2-sec-hd"><h2><em>Trending</em> Categories</h2></div>
                        {catsLoading ? (
                            <div className="kt2-catgrid">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="kt2-skel kt2-skel-cat" />)}</div>
                        ) : cats.length ? (
                            <div className="kt2-catgrid">
                                {cats.map(c => <CatCard key={'scat-' + c.id} c={c} onOpen={() => onOpenCat(c)} />)}
                            </div>
                        ) : (
                            <div className="kt2-empty">اكتب اسم قناة أو فئة أو بث للبحث في Kick</div>
                        )}
                    </>
                ) : loading ? (
                    <div className="kt2-search-loading"><Spinner /> جاري البحث في Kick…</div>
                ) : err ? (
                    <ErrorBox title="تعذّر البحث في Kick" detail="تحقق من اتصالك ثم أعد المحاولة" onRetry={() => setTick(t => t + 1)} />
                ) : empty ? (
                    <div className="kt2-empty">لا توجد نتائج حقيقية لـ «{query}» على Kick</div>
                ) : res ? (
                    <>
                        {res.live.length ? (
                            <>
                                <div className="kt2-sec-hd"><h2><em>Live</em> Now</h2><span className="kt2-seeall">{res.live.length} نتيجة</span></div>
                                <div className="kt2-hrow">
                                    {res.live.map(s => <StreamCard key={'slive-' + s.slug} s={s} onOpen={() => onOpenLive(s)} />)}
                                </div>
                            </>
                        ) : null}
                        {res.channels.length ? (
                            <>
                                <div className="kt2-sec-hd"><h2><em>Channels</em></h2><span className="kt2-seeall">{res.channels.length} نتيجة</span></div>
                                {res.channels.slice(0, 12).map(c => (
                                    <ChannelRow
                                        key={'sch-' + c.id}
                                        name={c.name}
                                        slug={c.slug}
                                        avatar={c.avatar}
                                        verified={c.verified}
                                        live={c.live}
                                        sub={c.avatar ? `${c.live ? 'مباشر الآن · ' : ''}${fmtNum(c.followers)} متابع` : `@${c.slug}`}
                                        onOpen={() => onOpenChannel(c.slug)}
                                    />
                                ))}
                            </>
                        ) : null}
                        {res.categories.length ? (
                            <>
                                <div className="kt2-sec-hd"><h2><em>Categories</em></h2></div>
                                <div className="kt2-catgrid">
                                    {res.categories.slice(0, 12).map(c => <CatCard key={'scatr-' + c.id} c={c} onOpen={() => onOpenCat(c)} />)}
                                </div>
                            </>
                        ) : null}
                    </>
                ) : null}
            </div>
        </>
    );
};
