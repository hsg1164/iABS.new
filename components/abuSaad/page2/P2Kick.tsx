import React, { useCallback, useEffect, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Toast, useToast } from '../page1/P1Kit';
import type { KCat, KClip, KLive, KVod } from './kickApi';
import { BrowseTab, HomeTab, clearHomeCache, type BrowseFocus } from './kickHomeBrowse';
import { FollowingTab, SearchTab } from './kickFollowSearch';
import { ChannelView, WatchView, type WatchTarget } from './kickChannelWatch';
import { Ico, loadFollows, saveFollows, useChannelData } from './kickUi';
import './page2-kick.css';

/* ============================ brand ============================ */
export const KickWordmark: React.FC<{ width?: number }> = ({ width = 72 }) => (
    <svg width={width} height={Math.round(width * 0.305)} viewBox="0 0 118 36" fill="none" aria-label="KICK">
        <path
            d="M0 0h11v12h5V6h5V0h12v10h-5v6h-5v4h5v6h5v10H21v-6h-5v-6h-5v12H0V0zm39 0h12v36H39V0zm18 0h26v10H69v16h14v10H57V0zm32 0h11v12h5V6h5V0h12v10h-5v6h-5v4h5v6h5v10h-12v-6h-5v-6h-5v12H89V0z"
            fill="#53FC18"
        />
    </svg>
);

type Dock = 'home' | 'browse' | 'following' | 'search';

type ViewState =
    | { type: 'channel'; slug: string }
    | { type: 'watch'; target: WatchTarget; from?: { type: 'channel'; slug: string } };

/* ============================ main app ============================ */
export const KickApp: React.FC<ScreenProps> = () => {
    const [splash, setSplash] = useState(true);
    const [dock, setDock] = useState<Dock>('home');
    const [view, setView] = useState<ViewState | null>(null);
    const [browseFocus, setBrowseFocus] = useState<BrowseFocus | null>(null);
    const [homeNonce, setHomeNonce] = useState(0);
    const [followed, setFollowed] = useState<Record<string, boolean>>(() => loadFollows());

    const toast = useToast();
    const iabs = useChannelData('iabs');

    useEffect(() => {
        const t = window.setTimeout(() => setSplash(false), 1150);
        return () => window.clearTimeout(t);
    }, []);

    /* ---------------- navigation ---------------- */
    const openChannel = useCallback((slug: string) => {
        const s = (slug || '').trim().toLowerCase();
        if (!s) return;
        setView({ type: 'channel', slug: s });
    }, []);

    const openLive = useCallback((s: KLive) => {
        setView({ type: 'watch', target: { kind: 'live', stream: s } });
    }, []);

    const openClip = useCallback((c: KClip) => {
        setView({ type: 'watch', target: { kind: 'clip', clip: c } });
    }, []);

    const openVod = useCallback((v: KVod) => {
        setView({ type: 'watch', target: { kind: 'vod', vod: v } });
    }, []);

    const openCat = useCallback((c: KCat) => {
        setView(null);
        setDock('browse');
        setBrowseFocus({ tab: 'live', cat: c, nonce: Date.now() });
    }, []);

    const switchDock = useCallback((d: Dock) => {
        setBrowseFocus(null);
        setDock(d);
    }, []);

    const seeAllLive = useCallback(() => {
        setView(null);
        setDock('browse');
        setBrowseFocus({ tab: 'live', cat: null, nonce: Date.now() });
    }, []);

    const seeAllClips = useCallback(() => {
        setView(null);
        setDock('browse');
        setBrowseFocus({ tab: 'clips', cat: null, nonce: Date.now() });
    }, []);

    const seeAllCats = useCallback(() => {
        setView(null);
        setDock('browse');
        setBrowseFocus({ tab: 'cats', cat: null, nonce: Date.now() });
    }, []);

    const goMyChannel = useCallback(() => {
        openChannel(iabs.data?.slug || 'iabs');
    }, [openChannel, iabs.data?.slug]);

    const refresh = useCallback(() => {
        clearHomeCache();
        setHomeNonce(n => n + 1);
        iabs.reload();
        setDock('home');
        setBrowseFocus(null);
        toast.show('جاري تحديث البيانات الحقيقية من Kick…');
    }, [iabs, toast]);

    const toggleFollow = useCallback((slug: string, name: string) => {
        const isFol = !!followed[slug];
        const next = { ...followed };
        if (isFol) delete next[slug];
        else next[slug] = true;
        setFollowed(next);
        saveFollows(next);
        toast.show(isFol ? `تم إلغاء متابعة ${name}` : `تتابع ${name} 💚`);
    }, [followed, toast]);

    const backFromView = useCallback(() => {
        setView(v => (v && v.type === 'watch' && v.from ? { type: 'channel', slug: v.from.slug } : null));
    }, []);

    const iabsCh = iabs.data;

    /* ==================== detail views (channel / player) ==================== */
    if (view) {
        return (
            <div className="aspv-page ap1 dark ap2-kt2">
                {splash && (
                    <div className="kt2-splash" onClick={() => setSplash(false)}>
                        <div className="kt2-splash-logo"><KickWordmark width={132} /></div>
                    </div>
                )}
                {view.type === 'channel' ? (
                    <ChannelView
                        slug={view.slug}
                        followed={followed}
                        toggleFollow={toggleFollow}
                        onBack={() => setView(null)}
                        onOpenLive={s => setView({ type: 'watch', target: { kind: 'live', stream: s }, from: { type: 'channel', slug: view.slug } })}
                        onOpenClip={c => setView({ type: 'watch', target: { kind: 'clip', clip: c }, from: { type: 'channel', slug: view.slug } })}
                        onOpenVod={v => setView({ type: 'watch', target: { kind: 'vod', vod: v }, from: { type: 'channel', slug: view.slug } })}
                        onOpenCat={openCat}
                    />
                ) : (
                    <WatchView
                        target={view.target}
                        followed={followed}
                        toggleFollow={toggleFollow}
                        onBack={backFromView}
                        onOpenChannel={openChannel}
                        onOpenLive={s => setView({ type: 'watch', target: { kind: 'live', stream: s }, from: view.from })}
                        onOpenClip={c => setView({ type: 'watch', target: { kind: 'clip', clip: c }, from: view.from })}
                        onOpenVod={v => setView({ type: 'watch', target: { kind: 'vod', vod: v }, from: view.from })}
                    />
                )}
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ==================== main kick app ==================== */
    return (
        <div className="aspv-page ap1 dark ap2-kt2">
            {splash && (
                <div className="kt2-splash" onClick={() => setSplash(false)}>
                    <div className="kt2-splash-logo"><KickWordmark width={132} /></div>
                </div>
            )}

            {/* header */}
            {dock !== 'search' ? (
                <header className="kt2-hd">
                    <KickWordmark width={72} />
                    <div className="kt2-hd-tools">
                        <button className="kt2-icbtn" aria-label="تحديث البيانات الحقيقية من Kick" onClick={refresh}>
                            <Ico n="refresh" s={17} />
                        </button>
                        <a className="kt2-icbtn" href="https://dashboard.kick.com/" target="_blank" rel="noopener noreferrer" aria-label="لوحة تحكم Kick">
                            <Ico n="external" s={16} />
                        </a>
                        <button className="kt2-mychan-btn" onClick={goMyChannel} aria-label="فتح قناتي iABS على Kick">
                            {iabsCh?.avatar
                                ? <img src={iabsCh.avatar} alt="" />
                                : <span className="kt2-mychan-avfallback">{(iabsCh?.name || 'i').charAt(0).toUpperCase()}</span>}
                            <span>قناتي</span>
                            {iabsCh?.live ? <i className="kt2-mychan-livedot" /> : null}
                        </button>
                    </div>
                </header>
            ) : null}

            {/* ==================== HOME ==================== */}
            {dock === 'home' && (
                <HomeTab
                    key={homeNonce}
                    iabs={iabsCh}
                    iabsLoading={iabs.loading}
                    iabsErr={iabs.err}
                    reloadIabs={iabs.reload}
                    onOpenChannel={openChannel}
                    onOpenLive={openLive}
                    onOpenClip={openClip}
                    onOpenVod={openVod}
                    onOpenCat={openCat}
                    onSeeAllLive={seeAllLive}
                    onSeeAllClips={seeAllClips}
                    onSeeAllCats={seeAllCats}
                />
            )}

            {/* ==================== BROWSE ==================== */}
            {dock === 'browse' && (
                <BrowseTab
                    key={browseFocus?.nonce ?? 0}
                    focus={browseFocus}
                    onOpenLive={openLive}
                    onOpenClip={openClip}
                    onOpenCat={openCat}
                />
            )}

            {/* ==================== FOLLOWING ==================== */}
            {dock === 'following' && (
                <FollowingTab
                    followed={followed}
                    toggleFollow={toggleFollow}
                    onOpenChannel={openChannel}
                    onOpenLive={openLive}
                    onOpenClip={openClip}
                    onExplore={seeAllLive}
                />
            )}

            {/* ==================== SEARCH ==================== */}
            {dock === 'search' && (
                <SearchTab
                    onClose={() => switchDock('home')}
                    onOpenChannel={s => { setDock('home'); openChannel(s); }}
                    onOpenLive={s => { setDock('home'); openLive(s); }}
                    onOpenCat={c => { setDock('browse'); setBrowseFocus({ tab: 'live', cat: c, nonce: Date.now() }); }}
                />
            )}

            {/* floating bottom dock */}
            <nav className="kt2-dock" aria-label="تنقل Kick">
                <button className={dock === 'home' ? 'on' : ''} aria-label="الرئيسية" onClick={() => switchDock('home')}>
                    <Ico n="home" s={22} filled={dock === 'home'} />
                </button>
                <button className={dock === 'browse' ? 'on' : ''} aria-label="تصفح" onClick={() => switchDock('browse')}>
                    <Ico n="tv" s={22} />
                </button>
                <button className="kt2-dock-plus kt2-dock-me" aria-label="قناتي iABS على Kick" onClick={goMyChannel}>
                    <span className="kt2-dock-av">
                        {iabsCh?.avatar ? <img src={iabsCh.avatar} alt="" /> : <b>{(iabsCh?.name || 'i').charAt(0).toUpperCase()}</b>}
                    </span>
                </button>
                <button className={dock === 'following' ? 'on' : ''} aria-label="المتابعة" onClick={() => switchDock('following')}>
                    <Ico n="heart" s={22} filled={dock === 'following'} />
                </button>
                <button className={dock === 'search' ? 'on' : ''} aria-label="بحث" onClick={() => switchDock('search')}>
                    <Ico n="search" s={22} />
                </button>
            </nav>

            <P1Toast msg={toast.msg} />
        </div>
    );
};
