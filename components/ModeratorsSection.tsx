import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Language } from '../types';
import moderatorProfiles from './moderatorProfiles.json';
import {
  MOD_LIVE_TTL_MS,
  avatarUrl,
  bannerUrl,
  dominantAccent,
  fallbackAccent,
  fetchLiveProfiles,
  isLiveStale,
  readColorCache,
  readLiveCache,
  writeColorCache,
  writeLiveCache,
  type ModLiveProfile,
} from '../utils/moderators';
import './ModeratorsSection.css';

// ============================================================
//  MODERATORS — قلعة iABS
//  - Live data from X (fxtwitter via /api/moderators): avatar, banner, bio
//    and followers refresh automatically.
//  - Accent color per moderator = dominant color of avatar + banner.
//  - Light images (200x200 avatars / 600x200 banners, lazy + async decode).
// ============================================================

interface WorkerRank {
  ar: string;
  en: string;
  star?: boolean;
  desc: { ar: string; en: string };
}

type RankKey = 'foreman' | 'star' | 'excellent' | 'diligent' | 'lazy' | 'useless' | 'active' | 'expert' | 'precise' | 'swift' | 'calm';

// أنواع العمال — كل واحد له اسم وصفة
const RANKS: Record<RankKey, WorkerRank> = {
  foreman:   { ar: 'رئيس العمال',     en: 'Foreman',       desc: { ar: 'أول الشفت وأول القرار',        en: 'First on shift, first to decide' } },
  star:      { ar: 'عامل متفوق',       en: 'Star Worker',   star: true, desc: { ar: 'شغله ما ينقال',               en: 'Work that speaks for itself' } },
  excellent: { ar: 'عامل ممتاز',       en: 'Excellent',     desc: { ar: 'يعتمد عليه بكل شي',             en: 'Reliable at everything' } },
  diligent:  { ar: 'عامل مجتهد',       en: 'Diligent',      desc: { ar: 'يشتغل من أول الدوام لآخره',     en: 'Works the whole shift' } },
  lazy:      { ar: 'عامل متخاذل',      en: 'Lazy',          desc: { ar: 'نايم على الدوام',                en: 'Asleep on shift' } },
  useless:   { ar: 'عامل ما له فايدة', en: 'Useless',       desc: { ar: 'حاضره زين بس شغله لا',          en: 'Great presence, zero output' } },
  active:    { ar: 'عامل نشيط',        en: 'Active',        desc: { ar: 'حاضر بكل تفاصيل الشغل',         en: 'On top of every detail' } },
  expert:    { ar: 'عامل خبير',        en: 'Expert',        desc: { ar: 'يعرف كل زوايا الشغل',           en: 'Knows every corner of the job' } },
  precise:   { ar: 'عامل دقيق',        en: 'Precise',       desc: { ar: 'ما يخطئ بحبة رمل',              en: 'Never misses a grain' } },
  swift:     { ar: 'عامل سريع',        en: 'Swift',         desc: { ar: 'ينجز قبل لا يبدأ غيره',         en: 'Done before others start' } },
  calm:      { ar: 'عامل هادئ',        en: 'Calm',          desc: { ar: 'يسكت ويشتغل',                  en: 'Silent but working' } },
};

interface RosterEntry {
  kick: string;
  x: string;
  boss?: boolean;
  rank: RankKey;
}

// القائد أولاً دائماً: ROSTER[0] هو رئيس العمال
const ROSTER: RosterEntry[] = [
  { kick: 'inormalq', x: 'inormalq', boss: true, rank: 'foreman' },
  { kick: '_iAli5', x: '_iAli5', rank: 'excellent' },
  { kick: 'iAbo3tab', x: 'iAbo3tab', rank: 'diligent' },
  { kick: 'SHADDDOH', x: 'SHADDDOH', rank: 'excellent' },
  { kick: 'Shanzleezayh', x: 'Shanzleezayh', rank: 'active' },
  { kick: 'rwubii', x: 'rwubii', rank: 'excellent' },
  { kick: 'IIYZL1', x: 'IIYZL1', rank: 'precise' },
  { kick: 'Fotaamii', x: 'Fotaamii', rank: 'excellent' },
  { kick: '4sshd', x: '4sshd', rank: 'expert' },
  { kick: 'mohmd505_', x: 'mohmd505_', rank: 'excellent' },
  { kick: 'jj4naa', x: 'jj4naa', rank: 'swift' },
  { kick: 'Moh_HSG', x: 'Moh_HSG', rank: 'star' },
  { kick: 'awash70_', x: 'awash70_', rank: 'excellent' },
  { kick: 'wjdann_38', x: 'wjdann_38', rank: 'lazy' },
  { kick: 'sipdai', x: 'sipdai', rank: 'useless' },
  { kick: 'unnFamiliarr', x: 'unnFamiliarr', rank: 'excellent' },
  { kick: '_A7MEDO_', x: '_A7MEDO_', rank: 'calm' },
  { kick: 'iluxl3', x: 'iluxl3', rank: 'excellent' },
];

interface ModProfile {
  name: string;
  handle: string;
  avatar: string;
  banner: string;
  bio: string;
  followers: number | null;
  live: boolean;
}

const compact = (n: number | null | undefined) => {
  if (n == null || !Number.isFinite(n)) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
};

// ---------- Icons ----------
const XLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const CrownIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M2.5 8.5 6.6 12 12 5l5.4 7 4.1-3.5L20 18.4H4L2.5 8.5z" />
    <rect x="4" y="19.2" width="16" height="2" rx="1" />
  </svg>
);

const GuardIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2.8 4.5 5.7v5.8c0 4.4 3.1 8.2 7.5 9.7 4.4-1.5 7.5-5.3 7.5-9.7V5.7L12 2.8z" />
    <path d="m9 12.2 2.1 2.1 4-4.2" />
  </svg>
);

const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="m12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9 2.9-6z" />
  </svg>
);

// ---------- Lazy images (low quality + decode async = no freeze) ----------
const AvatarImg: React.FC<{ src: string; alt: string; initial: string }> = ({ src, alt, initial }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return <span className="mod-initial">{initial}</span>;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
};

const BannerImg: React.FC<{ src: string }> = ({ src }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return null;
  return <img src={src} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={() => setFailed(true)} />;
};

const BASE = moderatorProfiles as Record<string, ModProfile>;
const EMPTY: ModProfile = { name: '', handle: '', avatar: '', banner: '', bio: '', followers: null, live: false };

const ModeratorsSection: React.FC<{ lang: Language; no?: string }> = ({ lang, no = '05' }) => {
  const ar = lang !== 'en';
  const pageRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [live, setLive] = useState<Record<string, ModLiveProfile>>(() => readLiveCache()?.data || {});
  const [colors, setColors] = useState<Record<string, string>>(() => readColorCache());

  const t = ar
    ? { followers: 'متابع', follow: 'تابع', defaultBio: 'من طاقم عمل iABS.', noBio: '—' }
    : { followers: 'Followers', follow: 'Follow', defaultBio: 'One of the iABS crew.', noBio: '—' };

  const merged = useMemo(() => {
    const out: Record<string, ModProfile> = {};
    for (const r of ROSTER) {
      const key = r.x.toLowerCase();
      const base = BASE[key] || { ...EMPTY, name: r.kick, handle: r.x };
      const l = live[key];
      out[key] = l
        ? {
            ...base,
            name: l.name || base.name,
            handle: l.handle || base.handle,
            avatar: l.avatar || base.avatar,
            banner: l.banner || '',
            bio: l.bio ?? base.bio,
            followers: l.followers ?? base.followers,
          }
        : base;
    }
    return out;
  }, [live]);

  /* reveal on scroll */
  useEffect(() => {
    const node = pageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') { setEntered(true); return; }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setEntered(true); obs.disconnect(); }
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  /* live profiles: show cache instantly, then refresh silently every 5 minutes */
  useEffect(() => {
    let dead = false;
    let ctrl: AbortController | null = null;
    const refresh = async (force: boolean) => {
      if (dead) return;
      const cache = readLiveCache();
      if (!force && !isLiveStale(cache)) return;
      ctrl?.abort();
      ctrl = new AbortController();
      const data = await fetchLiveProfiles(ROSTER.map(r => r.x), ctrl.signal);
      if (dead || ctrl.signal.aborted) return;
      const keys = Object.keys(data);
      if (!keys.length) return;
      writeLiveCache({ ...(readLiveCache()?.data || {}), ...data });
      setLive(prev => {
        let changed = false;
        const next = { ...prev };
        for (const k of keys) {
          const a = prev[k] || {};
          const b = data[k];
          if (a.name !== b.name || a.avatar !== b.avatar || a.banner !== b.banner || a.bio !== b.bio || a.followers !== b.followers) {
            next[k] = b;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    };
    refresh(false);
    const iv = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(true); }, MOD_LIVE_TTL_MS);
    const onVis = () => { if (document.visibilityState === 'visible') refresh(false); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('online', onVis);
    return () => {
      dead = true;
      ctrl?.abort();
      window.clearInterval(iv);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('online', onVis);
    };
  }, []);

  /* accent colors from avatar + banner (one at a time, idle, cached) */
  useEffect(() => {
    let dead = false;
    const cache = readColorCache();
    const tasks: Array<{ key: string; urls: string[] }> = [];
    const seen = new Set<string>();
    for (const r of ROSTER) {
      const p = merged[r.x.toLowerCase()];
      if (!p || (!p.avatar && !p.banner)) continue;
      const key = `${avatarUrl(p.avatar)}|${bannerUrl(p.banner, 300)}`;
      if (seen.has(key) || cache[key]) continue;
      seen.add(key);
      const urls: string[] = [];
      if (p.avatar) urls.push(avatarUrl(p.avatar, '200x200'));
      if (p.banner) urls.push(bannerUrl(p.banner, 300));
      tasks.push({ key, urls });
    }
    if (!tasks.length) return;

    const run = async () => {
      for (const task of tasks) {
        if (dead) return;
        const color = await dominantAccent(task.urls);
        if (dead) return;
        if (color) {
          cache[task.key] = color;
          writeColorCache(cache);
          setColors(prev => ({ ...prev, [task.key]: color }));
        }
        await new Promise<void>(res => {
          const w = window as any;
          if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(() => res(), { timeout: 700 });
          else window.setTimeout(res, 90);
        });
      }
    };

    const w = window as any;
    let idle: number | undefined;
    if (typeof w.requestIdleCallback === 'function') idle = w.requestIdleCallback(run, { timeout: 1600 });
    else idle = window.setTimeout(run, 400);

    return () => {
      dead = true;
      if (idle !== undefined) {
        if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
    };
  }, [merged]);

  const boss = ROSTER[0];
  const bossRank = RANKS[boss.rank];
  const rest = [...ROSTER.slice(1)].sort((a, b) => Number(RANKS[b.rank].star ?? false) - Number(RANKS[a.rank].star ?? false));
  const bossP = merged[boss.x.toLowerCase()] || { ...EMPTY, name: boss.kick, handle: boss.x };

  const accentOf = (r: RosterEntry, p: ModProfile) => {
    const key = `${avatarUrl(p.avatar)}|${bannerUrl(p.banner, 300)}`;
    return colors[key] || fallbackAccent(r.x.toLowerCase());
  };
  const style = (r: RosterEntry, p: ModProfile, delay?: string) => {
    const s: Record<string, string> = { '--ac': accentOf(r, p) };
    if (delay !== undefined) s['--delay'] = delay;
    return s as React.CSSProperties;
  };
  const xLink = (h: string) => `https://x.com/${h}`;

  const bossAvatar = avatarUrl(bossP.avatar, '400x400');
  const bossBanner = bannerUrl(bossP.banner, 1200);

  return (
    <div ref={pageRef} className={`mods-page${entered ? ' is-visible' : ''}`} dir={ar ? 'rtl' : 'ltr'}>
      <div className="mods-wrap">
        <header className="mods-heading">
          <span className="mods-number">{no}</span>
          <div>
            <b className="mods-tag">{ar ? 'طاقم النخبة' : 'ELITE CREW'}</b>
            <h2>{ar ? 'نخبة العاملين' : 'Elite Workforce'}</h2>
            <p>{ar ? 'الطاقم الكامل وحساباتهم الرسمية.' : 'The full crew and their official accounts.'}</p>
          </div>
          <i />
        </header>

        <section className="mod-feature" style={style(boss, bossP, '0s')} aria-label={bossP.name}>
          <div className="mod-feature-bg" aria-hidden="true">
            <BannerImg src={bossBanner} />
          </div>
          <div className="mod-feature-shade" aria-hidden="true" />

          <div className="mod-feature-top">
            <span className="mod-feature-badge"><CrownIcon className="mod-ico" /> {ar ? bossRank.ar : bossRank.en}</span>
            <a className="mod-x" href={xLink(boss.x)} target="_blank" rel="noopener noreferrer" aria-label={`@${boss.x} on X`}>
              <XLogo />
            </a>
          </div>

          <div className="mod-feature-side">
            <div className="mod-avatar boss">
              <span className="mod-avatar-ring" aria-hidden="true" />
              <span className="mod-avatar-img">
                <AvatarImg src={bossAvatar} alt={bossP.name} initial={bossP.name.charAt(0)} />
              </span>
              <i className={`dot${bossP.live ? ' on' : ''}`} />
              <CrownIcon className="mod-crown" />
            </div>
            <span className="mod-fol mod-pill" dir="ltr">{compact(bossP.followers)} <small>{t.followers}</small></span>
          </div>

          <div className="mod-feature-body">
            <h3>{bossP.name}</h3>
            <p className="mod-handle" dir="ltr">@{bossP.handle}</p>
            <a className="mod-follow big" href={xLink(boss.x)} target="_blank" rel="noopener noreferrer">
              <XLogo /> {t.follow}
            </a>
            <p className="mod-feature-bio">{bossP.bio || t.defaultBio}</p>
            <p className="mod-attr">{ar ? bossRank.desc.ar : bossRank.desc.en}</p>
          </div>
        </section>

        <div className="mods-grid">
          {rest.map((m, i) => {
            const p = merged[m.x.toLowerCase()] || { ...EMPTY, name: m.kick, handle: m.x };
            const av = avatarUrl(p.avatar, '200x200');
            const bn = bannerUrl(p.banner, 600);
            const rk = RANKS[m.rank];
            return (
              <article key={m.x} className={`mod-card${rk.star ? ' star' : ''}`} style={style(m, p, `${Math.min(i, 16) * 0.05}s`)}>
                <div className="mod-card-bg" aria-hidden="true">
                  <BannerImg src={bn} />
                </div>
                <div className="mod-card-top">
                  <span className={`mod-badge${rk.star ? ' star' : ''}`}>{rk.star ? <StarIcon className="mod-ico" /> : <GuardIcon className="mod-ico" />} {ar ? rk.ar : rk.en}</span>
                  <a className="mod-x" href={xLink(m.x)} target="_blank" rel="noopener noreferrer" aria-label={`@${m.x} on X`}>
                    <XLogo />
                  </a>
                </div>
                <div className="mod-card-main">
                  <div className="mod-avatar">
                    <span className="mod-avatar-ring" aria-hidden="true" />
                    <span className="mod-avatar-img">
                      <AvatarImg src={av} alt={p.name} initial={p.name.charAt(0) || m.kick.charAt(0)} />
                    </span>
                    <i className={`dot${p.live ? ' on' : ''}`} />
                    <CrownIcon className="mod-crown" />
                  </div>
                  <div className="mod-id">
                    <h4>{p.name}</h4>
                    <p className="mod-handle" dir="ltr">@{p.handle}</p>
                  </div>
                </div>
                <p className="mod-attr">{ar ? rk.desc.ar : rk.desc.en}</p>
                <p className="mod-bio">{p.bio || t.noBio}</p>
                <div className="mod-foot">
                  <b className="mod-fol" dir="ltr">{compact(p.followers)} <small>{t.followers}</small></b>
                  <a className="mod-follow" href={xLink(m.x)} target="_blank" rel="noopener noreferrer">
                    <XLogo /> {t.follow}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ModeratorsSection;
