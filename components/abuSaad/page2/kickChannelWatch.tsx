import React, { useEffect, useState } from 'react';
import { fmtK } from './p2-real';
import {
    fetchVodUrl,
    liveFromChannel,
    type KCat,
    type KChannel,
    type KClip,
    type KLive,
    type KVod,
} from './kickApi';
import {
    Avatar,
    ClipCard,
    ErrorBox,
    HClipCard,
    HlsPlayer,
    HVodCard,
    Ico,
    SmartImg,
    Spinner,
    chatUrl,
    displayClipTitle,
    fmtDate,
    fmtNum,
    fmtShort,
    langLabel,
    liveUrl,
    playerUrl,
    timeAgo,
    useChannelData,
} from './kickUi';

export type WatchTarget =
    | { kind: 'live'; stream: KLive }
    | { kind: 'clip'; clip: KClip }
    | { kind: 'vod'; vod: KVod };

const vodUrl = (slug: string, id: string) => `https://kick.com/${encodeURIComponent(slug)}?video=${encodeURIComponent(id)}`;

/* =====================================================================
   CHANNEL VIEW — صفحة القناة الحقيقية (غلاف/أفاتار/بايو/لقطات/فيديوهات)
   ===================================================================== */
type ChannelViewProps = {
    slug: string;
    followed: Record<string, boolean>;
    toggleFollow: (slug: string, name: string) => void;
    onBack: () => void;
    onOpenLive: (s: KLive) => void;
    onOpenClip: (c: KClip) => void;
    onOpenVod: (v: KVod) => void;
    onOpenCat: (c: KCat) => void;
};

export const ChannelView: React.FC<ChannelViewProps> = ({
    slug, followed, toggleFollow, onBack, onOpenLive, onOpenClip, onOpenVod, onOpenCat,
}) => {
    const { data, loading, err, reload } = useChannelData(slug);
    const [tab, setTab] = useState<'clips' | 'videos' | 'about'>('clips');

    useEffect(() => { setTab('clips'); }, [slug]);

    if (loading && !data) {
        return (
            <div className="kt2-watch kt2-chv">
                <div className="kt2-body kt2-chv-scroll">
                    <div className="kt2-chv-skel">
                        <span className="kt2-skel-cover" />
                        <div className="kt2-chv-head">
                            <span className="kt2-skel-av kt2-chv-skel-av" />
                            <div className="kt2-chinfo">
                                <span className="kt2-skel-line w50" />
                                <span className="kt2-skel-line w30" />
                            </div>
                        </div>
                        <div className="kt2-chv-skel-lines">
                            <span className="kt2-skel-line w90" />
                            <span className="kt2-skel-line w75" />
                            <span className="kt2-skel-line w60" />
                        </div>
                        <div className="kt2-chv-stats">
                            {Array.from({ length: 3 }).map((_, i) => <span key={i} className="kt2-skel kt2-skel-stat" />)}
                        </div>
                        <div className="kt2-chv-loading"><Spinner sm /> جاري تحميل القناة من Kick…</div>
                    </div>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="kt2-watch kt2-chv">
                <div className="kt2-chv-top kt2-chv-top-solid">
                    <button className="kt2-pbtn" aria-label="رجوع" onClick={onBack}><Ico n="chev-l" s={20} /></button>
                    <a className="kt2-pbtn" href={liveUrl(slug)} target="_blank" rel="noopener noreferrer" aria-label="فتح على Kick"><Ico n="external" s={16} /></a>
                </div>
                <div className="kt2-body kt2-chv-scroll">
                    <ErrorBox
                        title={`تعذّر تحميل قناة @${slug}`}
                        detail={err || 'القناة غير موجودة أو لا يمكن الوصول إلى Kick حالياً'}
                        onRetry={reload}
                    />
                    <div className="kt2-goto-kick">
                        <a className="kt2-ghost-btn" href={liveUrl(slug)} target="_blank" rel="noopener noreferrer">
                            <Ico n="external" s={15} /> فتح القناة على Kick
                        </a>
                    </div>
                </div>
            </div>
        );
    }

    const ch = data;
    const isFol = !!followed[ch.slug];
    const liveCount = ch.clips.length;
    const vodCount = ch.vods.length;

    return (
        <div className="kt2-watch kt2-chv">
            <div className="kt2-body kt2-chv-scroll">
                {/* cover + top bar */}
                <div className="kt2-chv-cover">
                    <SmartImg
                        src={ch.banner || ch.liveThumb || ch.avatar}
                        alt=""
                        className="kt2-chv-cover-img"
                        fallbackIcon="tv"
                        eager
                    />
                    <span className="kt2-chv-cover-shade" />
                    <div className="kt2-chv-top">
                        <button className="kt2-pbtn" aria-label="رجوع" onClick={onBack}><Ico n="chev-l" s={20} /></button>
                        <div className="kt2-p-right">
                            <a className="kt2-pbtn" href={chatUrl(ch.slug)} target="_blank" rel="noopener noreferrer" aria-label="دردشة القناة على Kick">
                                <Ico n="comment" s={15} />
                            </a>
                            <a className="kt2-pbtn" href={liveUrl(ch.slug)} target="_blank" rel="noopener noreferrer" aria-label="فتح القناة على Kick">
                                <Ico n="external" s={15} />
                            </a>
                        </div>
                    </div>
                </div>

                {/* identity */}
                <div className="kt2-chv-head">
                    <Avatar src={ch.avatar} name={ch.name} size={86} live={ch.live} className="kt2-chv-av" />
                    <div className="kt2-chv-id">
                        <div className="kt2-chv-name">
                            <b>{ch.name}</b>
                            {ch.verified && <Ico n="verified" s={17} className="kt2-verif" />}
                        </div>
                        <span className="kt2-chv-slug">@{ch.slug}</span>
                        {ch.live
                            ? <span className="kt2-chv-livepill"><i /> مباشر الآن · {fmtK(ch.liveViewers)} مشاهد</span>
                            : <span className="kt2-chv-offpill"><Ico n="moon" s={12} /> أوفلاين حالياً</span>}
                    </div>
                </div>

                {/* actions */}
                <div className="kt2-chv-actions">
                    {ch.live ? (
                        <button className="kt2-sub-btn kt2-chv-watch" onClick={() => onOpenLive(liveFromChannel(ch))}>
                            <Ico n="play" s={13} filled /> مشاهدة البث المباشر
                        </button>
                    ) : null}
                    <button
                        className={`kt2-fol-btn kt2-chv-fol${isFol ? ' on' : ''}`}
                        onClick={() => toggleFollow(ch.slug, ch.name)}
                    >
                        <Ico n="heart" s={14} filled={isFol} /> {isFol ? 'متابَع' : 'متابعة'}
                    </button>
                    <a className="kt2-ghost-btn kt2-chv-ext" href={liveUrl(ch.slug)} target="_blank" rel="noopener noreferrer">
                        <Ico n="external" s={14} /> Kick
                    </a>
                </div>

                {ch.bio ? <p className="kt2-chv-bio" dir="auto">{ch.bio}</p> : null}

                {/* stats */}
                <div className="kt2-chv-stats">
                    <div className="kt2-chv-stat"><b>{fmtNum(ch.followers)}</b><small>متابع</small></div>
                    <div className="kt2-chv-stat"><b>{fmtNum(liveCount)}</b><small>لقطة</small></div>
                    <div className="kt2-chv-stat"><b>{fmtNum(vodCount)}</b><small>فيديو</small></div>
                    {ch.live ? <div className="kt2-chv-stat is-live"><b>{fmtK(ch.liveViewers)}</b><small>مشاهد الآن</small></div> : null}
                </div>

                {/* recent categories */}
                {ch.recentCats.length ? (
                    <div className="kt2-chv-cats">
                        <span className="kt2-chv-cats-lbl">الفئات</span>
                        <div className="kt2-chv-chips">
                            {ch.recentCats.slice(0, 8).map(c => (
                                <button key={'chcat-' + c.id} className="kt2-tag kt2-chv-chip" onClick={() => onOpenCat(c)}>
                                    {c.thumb ? <img src={c.thumb} alt="" loading="lazy" /> : null}
                                    <span>{c.name}</span>
                                    {c.viewers > 0 ? <em>{fmtK(c.viewers)}</em> : null}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : null}

                {/* tabs */}
                <div className="kt2-subtabs kt2-chv-tabs" role="tablist">
                    <button role="tab" aria-selected={tab === 'clips'} className={tab === 'clips' ? 'on' : ''} onClick={() => setTab('clips')}>
                        اللقطات {liveCount ? <span className="kt2-chv-count">{liveCount}</span> : null}
                    </button>
                    <button role="tab" aria-selected={tab === 'videos'} className={tab === 'videos' ? 'on' : ''} onClick={() => setTab('videos')}>
                        الفيديوهات {vodCount ? <span className="kt2-chv-count">{vodCount}</span> : null}
                    </button>
                    <button role="tab" aria-selected={tab === 'about'} className={tab === 'about' ? 'on' : ''} onClick={() => setTab('about')}>
                        نبذة
                    </button>
                </div>

                {/* ---------------- clips ---------------- */}
                {tab === 'clips' && (
                    <div className="kt2-chv-panel">
                        {liveCount ? (
                            <div className="kt2-chclips">
                                {ch.clips.map(c => (
                                    <ClipCard key={'chc-' + c.id} c={c} channelName={ch.name} onOpen={() => onOpenClip(c)} />
                                ))}
                            </div>
                        ) : (
                            <div className="kt2-empty-card">
                                <Ico n="video" s={28} />
                                <b>لا توجد لقطات لهذه القناة</b>
                                <small>لم تنشر Kick أي لقطة (Clip) من بثوث @{ch.slug} حتى الآن.</small>
                            </div>
                        )}
                    </div>
                )}

                {/* ---------------- videos (VOD) ---------------- */}
                {tab === 'videos' && (
                    <div className="kt2-chv-panel">
                        {vodCount ? (
                            <div className="kt2-vodlist">
                                {ch.vods.map(v => (
                                    <button key={'chv-' + v.id} className="kt2-vodrow" onClick={() => onOpenVod(v)} aria-label={`تشغيل فيديو ${v.title}`}>
                                        <span className="kt2-vodrow-thumb">
                                            <SmartImg src={v.thumb} alt="" fallbackIcon="video" />
                                            {v.duration ? <span className="kt2-dur-badge">{fmtShort(v.duration)}</span> : null}
                                            <span className="kt2-playbadge kt2-playbadge-sm"><Ico n="play" s={14} filled /></span>
                                        </span>
                                        <span className="kt2-vodrow-info">
                                            <b dir="auto">{v.title || 'فيديو مسجّل'}</b>
                                            <small dir="auto">
                                                {[v.cat, `${fmtK(v.views)} مشاهدة`, timeAgo(v.startTime)].filter(Boolean).join(' · ')}
                                            </small>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="kt2-empty-card">
                                <Ico n="video" s={28} />
                                <b>لا توجد فيديوهات مسجّلة</b>
                                <small>لا تتوفر بثوث سابقة (VOD) لقناة @{ch.slug} على Kick حالياً.</small>
                            </div>
                        )}
                    </div>
                )}

                {/* ---------------- about ---------------- */}
                {tab === 'about' && (
                    <div className="kt2-chv-panel">
                        <div className="kt2-chv-about-card">
                            <h3>نبذة</h3>
                            {ch.bio
                                ? <p dir="auto">{ch.bio}</p>
                                : <small className="kt2-chv-muted">لا توجد نبذة مكتوبة لهذه القناة على Kick.</small>}
                        </div>

                        {ch.socials.length ? (
                            <div className="kt2-chv-about-card">
                                <h3>حسابات التواصل</h3>
                                <div className="kt2-chv-socials">
                                    {ch.socials.map(s => (
                                        <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
                                            <span className="kt2-chv-social-ico"><Ico n="link" s={15} /></span>
                                            <span className="kt2-chv-social-txt">
                                                <b>{s.label}</b>
                                                <small dir="auto">{s.handle}</small>
                                            </span>
                                            <Ico n="external" s={14} />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {ch.recentCats.length ? (
                            <div className="kt2-chv-about-card">
                                <h3>آخر الفئات التي بثّت فيها</h3>
                                <div className="kt2-chv-chips">
                                    {ch.recentCats.map(c => (
                                        <button key={'acat-' + c.id} className="kt2-tag kt2-chv-chip" onClick={() => onOpenCat(c)}>
                                            {c.thumb ? <img src={c.thumb} alt="" loading="lazy" /> : null}
                                            <span>{c.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        <div className="kt2-chv-about-card">
                            <h3>معلومات القناة</h3>
                            <dl className="kt2-chv-info">
                                <div><dt>المعرّف على Kick</dt><dd>@{ch.slug}</dd></div>
                                <div><dt>Channel ID</dt><dd>{ch.id}</dd></div>
                                <div><dt>الحالة</dt><dd>{ch.live ? `مباشر · ${ch.liveCat || 'بدون فئة'}` : 'أوفلاين'}</dd></div>
                                {ch.live && ch.liveStartedAt ? <div><dt>بدأ البث</dt><dd>{timeAgo(ch.liveStartedAt)}</dd></div> : null}
                                <div><dt>المتابعون</dt><dd>{fmtNum(ch.followers)}</dd></div>
                                <div><dt>اللقطات</dt><dd>{fmtNum(liveCount)}</dd></div>
                                <div><dt>الفيديوهات</dt><dd>{fmtNum(vodCount)}</dd></div>
                            </dl>
                            <div className="kt2-chv-about-links">
                                <a className="kt2-ghost-btn" href={liveUrl(ch.slug)} target="_blank" rel="noopener noreferrer">
                                    <Ico n="external" s={14} /> القناة على Kick
                                </a>
                                <a className="kt2-ghost-btn" href={chatUrl(ch.slug)} target="_blank" rel="noopener noreferrer">
                                    <Ico n="comment" s={14} /> دردشة القناة
                                </a>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

/* =====================================================================
   WATCH VIEW — مشغّل البث المباشر (iframe رسمي) + الكليبات/VOD (HLS)
   ===================================================================== */
type WatchProps = {
    target: WatchTarget;
    followed: Record<string, boolean>;
    toggleFollow: (slug: string, name: string) => void;
    onBack: () => void;
    onOpenChannel: (slug: string) => void;
    onOpenLive: (s: KLive) => void;
    onOpenClip: (c: KClip) => void;
    onOpenVod: (v: KVod) => void;
};

const ChannelStrip: React.FC<{
    slug: string; name: string; avatar?: string; verified?: boolean; live?: boolean;
    followed: Record<string, boolean>;
    toggleFollow: (slug: string, name: string) => void;
    onOpenChannel: (slug: string) => void;
}> = ({ slug, name, avatar, verified, live, followed, toggleFollow, onOpenChannel }) => {
    const isFol = !!followed[slug];
    return (
        <div className="kt2-streamer-bar kt2-strip">
            <button className="kt2-strip-id" onClick={() => onOpenChannel(slug)} aria-label={`فتح قناة ${name}`}>
                <Avatar src={avatar} name={name} size={38} live={live} />
                <span className="kt2-streamer-meta">
                    <span className="kt2-sname-row">
                        <b>{name}</b>
                        {verified && <Ico n="verified" s={14} className="kt2-verif" />}
                    </span>
                    <small dir="auto">@{slug} · عرض القناة</small>
                </span>
            </button>
            <button className={`kt2-fol-btn${isFol ? ' on' : ''}`} onClick={() => toggleFollow(slug, name)}>
                {isFol ? 'متابَع ✓' : '+ متابعة'}
            </button>
        </div>
    );
};

const ChannelExtras: React.FC<{
    ch: KChannel | null;
    loading: boolean;
    err: string | null;
    retry: () => void;
    excludeClip?: string;
    excludeVod?: string;
    onOpenChannel: (slug: string) => void;
    onOpenClip: (c: KClip) => void;
    onOpenVod: (v: KVod) => void;
}> = ({ ch, loading, err, retry, excludeClip, excludeVod, onOpenChannel, onOpenClip, onOpenVod }) => {
    if (!ch && loading) {
        return (
            <div className="kt2-watch-more">
                <div className="kt2-chv-loading"><Spinner sm /> جاري تحميل بيانات القناة…</div>
            </div>
        );
    }
    if (!ch && err) {
        return (
            <div className="kt2-watch-more">
                <button className="kt2-mini-btn" onClick={retry}><Ico n="refresh" s={13} /> إعادة تحميل بيانات القناة</button>
            </div>
        );
    }
    if (!ch) return null;

    const clips = ch.clips.filter(c => c.id !== excludeClip);
    const vods = ch.vods.filter(v => v.id !== excludeVod);

    return (
        <div className="kt2-watch-more">
            {ch.bio ? (
                <div className="kt2-watch-bio">
                    <h3>عن القناة</h3>
                    <p dir="auto">{ch.bio}</p>
                </div>
            ) : null}

            {clips.length ? (
                <>
                    <div className="kt2-sec-hd">
                        <h2>لقطات <em>{ch.name}</em></h2>
                        <button className="kt2-seeall" onClick={() => onOpenChannel(ch.slug)}>القناة</button>
                    </div>
                    <div className="kt2-hrow">
                        {clips.slice(0, 10).map(c => (
                            <HClipCard key={'wcl-' + c.id} c={c} channelName={ch.name} onOpen={() => onOpenClip(c)} />
                        ))}
                    </div>
                </>
            ) : null}

            {vods.length ? (
                <>
                    <div className="kt2-sec-hd">
                        <h2>فيديوهات <em>{ch.name}</em></h2>
                        <button className="kt2-seeall" onClick={() => onOpenChannel(ch.slug)}>القناة</button>
                    </div>
                    <div className="kt2-hrow">
                        {vods.slice(0, 10).map(v => (
                            <HVodCard key={'wvd-' + v.id} v={v} onOpen={() => onOpenVod(v)} />
                        ))}
                    </div>
                </>
            ) : null}
        </div>
    );
};

const LiveWatch: React.FC<WatchProps & { stream: Extract<WatchTarget, { kind: 'live' }>['stream'] }> = ({
    stream, onBack, onOpenChannel, followed, toggleFollow, onOpenClip, onOpenVod,
}) => {
    const { data, loading, err, reload } = useChannelData(stream.slug);
    const viewers = data?.live ? data.liveViewers : stream.viewers;
    const title = (data?.live ? data.liveTitle : '') || stream.title || `بث ${stream.name} المباشر`;

    return (
        <div className="kt2-watch">
            <div className="kt2-player kt2-liveframe">
                <iframe
                    className="kt2-live-iframe"
                    src={playerUrl(stream.slug)}
                    title={`بث ${stream.name} المباشر على Kick`}
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    allowFullScreen
                    referrerPolicy="no-referrer"
                />
                <div className="kt2-pctrl kt2-pctrl-live">
                    <div className="kt2-ptop">
                        <button className="kt2-pbtn" aria-label="رجوع" onClick={onBack}><Ico n="chev-l" s={20} /></button>
                        <div className="kt2-p-right">
                            <span className="kt2-live-pill"><i /> LIVE</span>
                            <span className="kt2-pview"><Ico n="eye" s={13} /> {fmtK(viewers)}</span>
                            <a className="kt2-pbtn" href={liveUrl(stream.slug)} target="_blank" rel="noopener noreferrer" aria-label="فتح على Kick">
                                <Ico n="external" s={15} />
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <div className="kt2-body kt2-watch-body">
                <ChannelStrip
                    slug={stream.slug}
                    name={stream.name}
                    avatar={data?.avatar || stream.avatar}
                    verified={data?.verified ?? stream.verified}
                    live
                    followed={followed}
                    toggleFollow={toggleFollow}
                    onOpenChannel={onOpenChannel}
                />

                <div className="kt2-watch-info">
                    <h1 dir="auto">{title}</h1>
                    <div className="kt2-watch-meta">
                        {stream.cat ? <span className="kt2-tag">{stream.cat}</span> : null}
                        {stream.lang ? <span className="kt2-tag">{langLabel(stream.lang)}</span> : null}
                        {stream.mature ? <span className="kt2-tag kt2-tag-18">18+</span> : null}
                        {stream.startedAt ? <span className="kt2-watch-dot">بدأ {timeAgo(stream.startedAt)}</span> : null}
                    </div>
                </div>

                <div className="kt2-watch-actions">
                    <a className="kt2-cta-primary" href={chatUrl(stream.slug)} target="_blank" rel="noopener noreferrer">
                        <Ico n="comment" s={16} /> افتح الدردشة الحقيقية على Kick
                    </a>
                    <a className="kt2-ghost-btn" href={liveUrl(stream.slug)} target="_blank" rel="noopener noreferrer">
                        <Ico n="external" s={14} /> افتح على Kick
                    </a>
                    <button className="kt2-ghost-btn" onClick={() => onOpenChannel(stream.slug)}>
                        <Ico n="tv" s={14} /> صفحة القناة
                    </button>
                </div>

                <div className="kt2-chatnote">
                    <Ico n="comment" s={15} />
                    <span>البث يعمل مباشرة من Kick. الدردشة الحقيقية وإرسال الرسائل يتطلبان فتح دردشة القناة على Kick بحسابك.</span>
                </div>

                {data ? (
                    <div className="kt2-chv-stats kt2-watch-stats">
                        <div className="kt2-chv-stat"><b>{fmtNum(data.followers)}</b><small>متابع</small></div>
                        <div className="kt2-chv-stat"><b>{fmtNum(data.clips.length)}</b><small>لقطة</small></div>
                        <div className="kt2-chv-stat"><b>{fmtNum(data.vods.length)}</b><small>فيديو</small></div>
                        <div className="kt2-chv-stat is-live"><b>{fmtK(viewers)}</b><small>مشاهد الآن</small></div>
                    </div>
                ) : null}

                <ChannelExtras
                    ch={data}
                    loading={loading}
                    err={err}
                    retry={reload}
                    excludeVod={undefined}
                    excludeClip={undefined}
                    onOpenChannel={onOpenChannel}
                    onOpenClip={onOpenClip}
                    onOpenVod={onOpenVod}
                />
            </div>
        </div>
    );
};

const MediaWatch: React.FC<WatchProps & { target: Extract<WatchTarget, { kind: 'clip' | 'vod' }> }> = ({
    target, onBack, onOpenChannel, followed, toggleFollow, onOpenClip, onOpenVod, onOpenLive,
}) => {
    const isClip = target.kind === 'clip';
    const clip = target.kind === 'clip' ? target.clip : null;
    const vod = target.kind === 'vod' ? target.vod : null;

    const slug = clip ? clip.channelSlug : (vod?.channelSlug || '');
    const channelName = clip ? clip.channelName : (vod?.channelName || '');
    const fallbackUrl = clip ? liveUrl(slug) : vodUrl(slug, vod!.id);
    const title = clip ? displayClipTitle(clip) : (vod?.title || 'فيديو مسجّل');
    const poster = clip ? clip.thumb : vod?.thumb;

    const { data, loading: chLoading, err: chErr, reload: reloadCh } = useChannelData(slug || null);

    const [src, setSrc] = useState<string | null>(clip ? clip.src : null);
    const [srcLoading, setSrcLoading] = useState(!clip);
    const [srcErr, setSrcErr] = useState<string | null>(null);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        if (clip) {
            setSrc(clip.src);
            setSrcLoading(false);
            setSrcErr(clip.src ? null : 'رابط اللقطة غير متوفر من Kick');
            return;
        }
        if (!vod) return;
        let alive = true;
        setSrcLoading(true);
        setSrcErr(null);
        setSrc(null);
        fetchVodUrl(vod.channelId, vod.id)
            .then(u => { if (alive) { setSrc(u); setSrcLoading(false); } })
            .catch(() => { if (alive) { setSrcErr('تعذّر جلب رابط تشغيل الفيديو من Kick'); setSrcLoading(false); } });
        return () => { alive = false; };
    }, [clip, vod, tick]);

    const retry = () => { setTick(t => t + 1); };

    const chLive = !!data?.live;
    const liveStream: KLive | null = data && data.live ? liveFromChannel(data) : null;

    const topOverlay = (
        <div className="kt2-pctrl kt2-pctrl-live kt2-pctrl-media">
            <div className="kt2-ptop">
                <button className="kt2-pbtn" aria-label="رجوع" onClick={onBack}><Ico n="chev-l" s={20} /></button>
                <div className="kt2-p-right">
                    <span className="kt2-pview"><Ico n="eye" s={13} /> {fmtK(clip ? clip.views : (vod?.views || 0))}</span>
                    <a className="kt2-pbtn" href={fallbackUrl} target="_blank" rel="noopener noreferrer" aria-label="فتح على Kick">
                        <Ico n="external" s={15} />
                    </a>
                </div>
            </div>
        </div>
    );

    return (
        <div className="kt2-watch">
            <HlsPlayer
                src={src}
                loading={srcLoading}
                errText={srcErr}
                onRetry={retry}
                fallbackUrl={fallbackUrl}
                poster={poster}
                top={topOverlay}
            />

            <div className="kt2-body kt2-watch-body">
                <ChannelStrip
                    slug={slug}
                    name={data?.name || channelName}
                    avatar={data?.avatar || (clip ? clip.channelAvatar : vod?.channelAvatar)}
                    verified={data?.verified}
                    live={chLive}
                    followed={followed}
                    toggleFollow={toggleFollow}
                    onOpenChannel={onOpenChannel}
                />

                <div className="kt2-watch-info">
                    <h1 dir="auto">{title}</h1>
                    <div className="kt2-watch-meta">
                        <span className="kt2-tag kt2-kind-tag">{isClip ? 'لقطة' : 'فيديو مسجّل'}</span>
                        {(clip ? clip.cat : vod?.cat) ? <span className="kt2-tag">{clip ? clip.cat : vod?.cat}</span> : null}
                        {!isClip && vod?.lang ? <span className="kt2-tag">{langLabel(vod.lang)}</span> : null}
                        {clip?.creator ? <span className="kt2-watch-dot">بواسطة @{clip.creator}</span> : null}
                        {(clip ? clip.createdAt : vod?.startTime)
                            ? <span className="kt2-watch-dot">{fmtDate(clip ? clip.createdAt : vod?.startTime)}</span>
                            : null}
                    </div>
                    <div className="kt2-watch-statsline">
                        <span><Ico n="eye" s={14} /> {fmtNum(clip ? clip.views : (vod?.views || 0))} مشاهدة</span>
                        {clip ? <span><Ico n="heart" s={14} /> {fmtNum(clip.likes)} إعجاب</span> : null}
                        {clip?.duration ? <span><Ico n="clock" s={14} /> {fmtShort(clip.duration)}</span> : null}
                        {!isClip && vod?.duration ? <span><Ico n="clock" s={14} /> {fmtShort(vod.duration)}</span> : null}
                    </div>
                </div>

                <div className="kt2-watch-actions">
                    <a className="kt2-cta-primary" href={fallbackUrl} target="_blank" rel="noopener noreferrer">
                        <Ico n="external" s={16} /> {isClip ? 'فتح اللقطة على Kick' : 'فتح الفيديو على Kick'}
                    </a>
                    <button className="kt2-ghost-btn" onClick={() => onOpenChannel(slug)}>
                        <Ico n="tv" s={14} /> صفحة القناة
                    </button>
                    {chLive && liveStream ? (
                        <button className="kt2-ghost-btn kt2-ghost-live" onClick={() => onOpenLive(liveStream)}>
                            <i /> القناة مباشرة الآن
                        </button>
                    ) : null}
                    <a className="kt2-ghost-btn" href={chatUrl(slug)} target="_blank" rel="noopener noreferrer">
                        <Ico n="comment" s={14} /> الدردشة على Kick
                    </a>
                </div>

                <ChannelExtras
                    ch={data}
                    loading={chLoading}
                    err={chErr}
                    retry={reloadCh}
                    excludeClip={clip?.id}
                    excludeVod={vod?.id}
                    onOpenChannel={onOpenChannel}
                    onOpenClip={onOpenClip}
                    onOpenVod={onOpenVod}
                />
            </div>
        </div>
    );
};

export const WatchView: React.FC<WatchProps> = (props) => {
    if (props.target.kind === 'live') {
        return <LiveWatch {...props} stream={props.target.stream} />;
    }
    return <MediaWatch {...props} target={props.target} />;
};
