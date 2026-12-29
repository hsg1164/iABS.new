import React, { useMemo, useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Avatar, P1Sheet, P1Toast, useNow, useToast, rFmt, rTime, ph } from './P1Kit';
import './page1-visual.css';

/* =====================================================================
   PHOTOS — يشبه تطبيق الصور في iOS (مكتبة + ذكريات + ألبومات + عارض)
   ===================================================================== */
type PhotoItem = { f: string; cap: string; place: string; album: string; span?: 'w' | 't' };
const photoSrc = (f: string) => `abu-saad/photos/photo/${f}`;
const srcOf = (p: PhotoItem) => photoSrc(p.f);
/* كل صور تطبيق الصور من مجلد public/abu-saad/photos/photo — photo4 إلى photo13 أولاً ثم بقية الصور ثم لقطات KICK */
type PhotoDef = [string, string, string, string, ('w' | 't')?];
const PHOTO_DEFS: PhotoDef[] = [
    ['photo4.png', 'النما فوق الطاولة 🐜', 'الرياض', 'النما 🐜', 't'],
    ['photo5.png', 'النما يرتاح على السرير 🐜', 'الرياض', 'النما 🐜'],
    ['photo6.png', 'النما نايم 😴', 'الرياض', 'النما 🐜', 't'],
    ['photo7.png', 'ذكريات الطفولة', 'أبها', 'ذكريات الطفولة'],
    ['photo8.png', 'طفولة — صورة قديمة', 'أبها', 'ذكريات الطفولة'],
    ['photo9.png', 'طفولة — بورتريه', 'أبها', 'ذكريات الطفولة'],
    ['photo10.png', 'طفولة — مناسبة', 'أبها', 'ذكريات الطفولة', 'w'],
    ['photo11.png', 'سيلفي بالفلاتر', 'الرياض', 'بورتريه'],
    ['photo12.png', 'طفولة — ابتسامة', 'أبها', 'ذكريات الطفولة', 'w'],
    ['photo13.png', 'النما على الصدر 🐜', 'الرياض', 'النما 🐜', 't'],
    ['0fc7382d-a47e-433e-9e7d-10cae2cd9665.jpg', 'النما 🐜', 'الرياض', 'النما 🐜', 't'],
    ['8cc5d4ed-1d9e-4c1c-9948-3688e5062dc1.jpg', 'النما قدام الشاشة 🐜', 'الرياض', 'النما 🐜', 't'],
    ['7465f934-7856-4ba6-8b21-3ef1d1d0ba00.jpg', 'الحرم المكي', 'مكة المكرمة', 'مكة المكرمة', 't'],
    ['86d519f5-bf52-42a8-92e5-8b3050235561.jpg', 'بورتريه أبو سعد', 'الرياض', 'بورتريه', 't'],
    ['943bc937-dbe2-4274-96c3-ae7a9a9daf35.jpg', 'بث مباشر من الجوال', 'الرياض', 'كواليس iABS', 't'],
    ['4ce8a878-1f18-4bdd-a143-f86d07c642b1.jpg', 'في السيارة مع الشلة', 'الرياض', 'مع الشلة', 't'],
    ['106bb4f5-2b3e-47e4-8bd4-e103ac15224b.jpg', 'ملاحة الطريق', 'الرياض', 'يوميات', 't'],
    ['HXWgNHLWAAA0-o1.png', 'لقطة بالمرآة', 'الرياض', 'بورتريه', 't'],
    ['G9rMKKZXwAAZ_me.png', 'مع الأخ iMSA3Dq', 'الرياض', 'مع الشلة', 'w'],
    ['HUoQd7_WoAAcbUH.png', 'سهرة مع الشلة', 'الرياض', 'مع الشلة', 'w'],
    ['HWkJ-gjWkAAPaTx.png', 'غرفة البث — كواليس iABS', 'الرياض', 'كواليس iABS', 'w'],
    ['HXOmTFIWgAADam0.png', 'لقطة مع الشلة', 'الرياض', 'مع الشلة', 'w'],
    ['89598459-d07a-4486-8a70-5c24a8fed63b.jpg', 'اليوم الوطني', 'الرياض', 'فعاليات', 'w'],
    ['HFsgR9GWQAAp00Z.png', 'شعار #StayOne', 'الرياض', 'كواليس iABS', 'w'],
    ['HBiR8pMWQAARBPh.png', 'فوازير رمضان 🌙', 'الرياض', 'فعاليات'],
    ['G4njZA1XMAARc_L.png', 'فعالية Level One', 'الرياض', 'فعاليات', 't'],
    ['KICK/IMG_5848.PNG', 'KICK — الأكثر رواجاً', 'الرياض', 'KICK', 't'],
    ['KICK/IMG_5849.PNG', 'KICK — البث المباشر', 'الرياض', 'KICK'],
    ['KICK/IMG_5850.PNG', 'KICK — تصنيفات البث', 'الرياض', 'KICK'],
    ['KICK/IMG_5851.PNG', 'KICK — مباشر الآن', 'الرياض', 'KICK'],
    ['KICK/IMG_5852.PNG', 'KICK — ألعاب مباشرة', 'الرياض', 'KICK', 't'],
    ['KICK/IMG_5853.PNG', 'KICK — قناة أبو سعد', 'الرياض', 'KICK'],
    ['KICK/IMG_5854.PNG', 'KICK — التصنيفات', 'الرياض', 'KICK'],
    ['KICK/IMG_5855.PNG', 'KICK — قنوات مقترحة', 'الرياض', 'KICK'],
    ['KICK/IMG_5856.PNG', 'KICK — بث مباشر', 'الرياض', 'KICK', 't'],
    ['KICK/IMG_5857.PNG', 'KICK — المتابَعون', 'الرياض', 'KICK', 't'],
    ['KICK/IMG_5858.PNG', 'KICK — البثوث', 'الرياض', 'KICK'],
    ['KICK/IMG_5859.PNG', 'KICK — مباشر', 'الرياض', 'KICK'],
    ['KICK/IMG_5861.PNG', 'KICK — القنوات المتابعة', 'الرياض', 'KICK'],
];
const PHOTOS: PhotoItem[] = PHOTO_DEFS.map(([f, cap, place, album, span]) => ({ f, cap, place, album, span }));
const albumPhotos = (album: string) => PHOTOS.filter(p => p.album === album);
const ALBUM_NAMES = ['النما 🐜', 'ذكريات الطفولة', 'مع الشلة', 'كواليس iABS', 'فعاليات', 'بورتريه', 'مكة المكرمة', 'يوميات', 'KICK'];
const ALBUMS = ALBUM_NAMES.map(n => ({ n, f: albumPhotos(n)[0].f }));
const MEMORIES = [
    { f: 'photo12.png', t: 'ذكريات الطفولة', album: 'ذكريات الطفولة' },
    { f: '0fc7382d-a47e-433e-9e7d-10cae2cd9665.jpg', t: 'النما 🐜', album: 'النما 🐜' },
    { f: 'HUoQd7_WoAAcbUH.png', t: 'مع الشلة', album: 'مع الشلة' },
    { f: 'HFsgR9GWQAAp00Z.png', t: 'كواليس iABS', album: 'كواليس iABS' },
];

const PhotosApp: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'library' | 'forYou' | 'albums' | 'search'>('library');
    const [seg, setSeg] = useState<'all' | 'months' | 'years'>('all');
    const [photos, setPhotos] = useState<PhotoItem[]>(() => PHOTOS);
    const [viewer, setViewer] = useState<number | null>(null);
    const [liked, setLiked] = useState<Record<string, boolean>>({ 'photo4.png': true, 'HUoQd7_WoAAcbUH.png': true });
    const [infoOpen, setInfoOpen] = useState(false);
    const [q, setQ] = useState('');
    const toast = useToast();
    const shown = seg === 'all' ? photos : seg === 'months' ? photos.slice(0, 12) : photos.slice(0, 3);
    const filtered = q.trim() ? photos.filter(p => (p.cap + ' ' + p.place + ' ' + p.album).includes(q.trim())) : [];
    const open = viewer !== null && photos.length ? photos[((viewer % photos.length) + photos.length) % photos.length] : null;
    const openKey = open?.f || '';
    const openAlbum = (album: string) => { const idx = photos.findIndex(p => p.album === album); if (idx >= 0) setViewer(idx); };
    const openFile = (f: string) => { const idx = photos.findIndex(p => p.f === f); setViewer(idx >= 0 ? idx : 0); };
    const sharePhoto = async (p: PhotoItem, live = false) => {
        const url = `${location.origin}${location.pathname.replace(/\/$/, '')}/${srcOf(p)}`;
        try {
            const nav = navigator as Navigator & { share?: (d: { title?: string; text?: string; url?: string }) => Promise<void> };
            if (nav.share) { await nav.share({ title: p.cap, text: `${p.cap} — ${p.place}`, url }); toast.show('تم فتح المشاركة'); return; }
            await navigator.clipboard?.writeText(url);
            toast.show('تم نسخ رابط الصورة');
        } catch { if (!live) toast.show('تم إلغاء المشاركة'); }
    };
    const likePhoto = (p: PhotoItem) => {
        const k = p.f;
        setLiked(v => {
            const next = { ...v, [k]: !v[k] };
            toast.show(next[k] ? 'أضيفت إلى المفضلة' : 'أزيلت من المفضلة');
            return next;
        });
    };
    const deletePhoto = (p: PhotoItem) => {
        setPhotos(v => v.filter(x => x.f !== p.f));
        setViewer(null); setInfoOpen(false);
        toast.show('تم حذف الصورة');
    };
    const openPhoto = (p: PhotoItem) => {
        const idx = photos.findIndex(x => x.f === p.f);
        if (idx >= 0) setViewer(idx);
    };

    return (
        <div className="aspv-page ap1 dark ap1-photos">
            <div className="ap1-head">
                <div><span className="ap1-date">{rFmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</span><h1 className="ap1-h1">الصور</h1></div>
                <div className="ap1-head-tools">
                    <button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button>
                    <P1Avatar name="أ" from="#ffb347" to="#ff6a3d" size={34} />
                </div>
            </div>

            {tab === 'library' && (
                <>
                    <div className="ap1-ph-seg"><div style={{ padding: '0 16px 10px' }}><div className="ap1-seg is-dark"><button className={seg === 'years' ? 'is-on' : ''} onClick={() => setSeg('years')}>سنوات</button><button className={seg === 'months' ? 'is-on' : ''} onClick={() => setSeg('months')}>أشهر</button><button className={seg === 'all' ? 'is-on' : ''} onClick={() => setSeg('all')}>جميع الصور</button></div></div></div>
                    {seg === 'all' && (
                        <div className="ap1-ph-memrow">
                            <div className="ap1-ph-memhead"><b>الذكريات</b><span>عرض الكل</span></div>
                            <div className="ap1-ph-mems">
                                {MEMORIES.map(m => {
                                    const list = photos.filter(p => p.album === m.album);
                                    if (!list.length) return null;
                                    return (
                                        <button key={m.t} className="ap1-ph-mem" onClick={() => openAlbum(m.album)}>
                                            <img src={photoSrc(m.f)} alt={m.t} loading="lazy" />
                                            <span className="ap1-ph-mem-txt"><b>{m.t}</b><small>{list.length} {list.length <= 10 ? 'صور' : 'صورة'}</small></span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                    {seg !== 'all' && <div className="ap1-ph-yearhead"><b>{seg === 'years' ? 'سنوات' : 'الأشهر'}</b><span>{photos.length} عنصراً</span></div>}
                    <div className="ap1-ph-grid">
                        {shown.map((p, i) => (
                            <button key={p.f + i} className={`ap1-ph-tile${p.span ? ' span-' + p.span : ''}`} onClick={() => openPhoto(p)}>
                                <img src={srcOf(p)} alt={p.cap} loading="lazy" />
                                {i === 0 && <span className="ap1-ph-live">LIVE</span>}
                            </button>
                        ))}
                    </div>
                    <div className="ap1-ph-info"><b>{photos.length} صورة · {rFmt(new Date(), { month: 'long', year: 'numeric' })}</b><span>متزامنة مع iCloud</span></div>
                </>
            )}

            {tab === 'forYou' && (
                <div className="ap1-ph-foryou">
                    <div className="ap1-ph-memhead"><b>ذكرياتك</b><span>اليوم</span></div>
                    <button className="ap1-ph-bigmem" onClick={() => openFile('photo12.png')}>
                        <img src={photoSrc('photo12.png')} alt="ذكريات الطفولة" />
                        <div><small>ذكرى · {rFmt(new Date(), { year: 'numeric' })}</small><b>ذكريات الطفولة 👦</b><p>{albumPhotos('ذكريات الطفولة').length} صور · أبها</p></div>
                    </button>
                    <div className="ap1-ph-memhead"><b>ألبومات مقترحة لك</b></div>
                    <div className="ap1-ph-foryou-grid">
                        {['النما 🐜', 'مع الشلة', 'كواليس iABS', 'KICK'].map(t => {
                            const list = photos.filter(p => p.album === t);
                            if (!list.length) return null;
                            return (
                                <button key={t} className="ap1-ph-foryou-card" onClick={() => openAlbum(t)}>
                                    <div className="ap1-ph-foryou-imgs">{[0, 1, 2, 3].map(j => { const it = list[j % list.length]; return <img key={j} src={photoSrc(it.f)} alt="" loading="lazy" />; })}</div>
                                    <b>{t}</b><small>{list.length <= 10 ? `${list.length} صور` : `${list.length} صورة`}</small>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {tab === 'albums' && (
                <div className="ap1-ph-albums">
                    <div className="ap1-ph-memhead"><b>ألبوماتي</b><span>+ جديد</span></div>
                    <div className="ap1-ph-albumgrid">
                        {ALBUMS.map((a, i) => {
                            const count = photos.filter(p => p.album === a.n).length;
                            return (
                                <button key={a.n} className="ap1-ph-album" onClick={() => { const idx = photos.findIndex(p => p.album === a.n); setViewer(idx >= 0 ? idx : Math.min(i, Math.max(0, photos.length - 1))); }}>
                                    <div className="ap1-ph-albumcover"><img src={photoSrc(a.f)} alt={a.n} loading="lazy" /></div>
                                    <b>{a.n}</b><small>{count} عنصر</small>
                                </button>
                            );
                        })}
                    </div>
                    <div className="ap1-ph-memhead"><b>أنواع الوسائط</b></div>
                    <div className="ap1-group" style={{ background: '#1c1c1e' }}>
                        {([['فيديو', 'video', '248'], ['بورتريه', 'face', '96'], ['بانوراما', 'crop', '31'], ['حركة بطيئة', 'clock', '12'], ['لقطات شاشة', 'eye', '4,180']] as [string, string, string][]).map(([n, ic, c]) => (
                            <div key={n} className="ap1-row" style={{ padding: '9px 14px' }}><span className="ap1-row-ic" style={{ background: '#2c2c2e', color: '#fff' }}><P1Icon n={ic} s={16} /></span><div className="ap1-row-main"><b>{n}</b></div><span className="ap1-row-val num">{c}</span><P1Icon n="chev-l" s={15} className="ap1-chevr" /></div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'search' && (
                <div className="ap1-ph-searchview">
                    <div className="ap1-search" style={{ background: 'rgba(118,118,128,.24)', color: '#fff' }}>
                        <P1Icon n="search" s={17} />
                        <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن صور أو أشخاص أو أماكن" dir="rtl" />
                    </div>
                    {!q.trim() ? (
                        <>
                            <div className="ap1-ph-memhead" style={{ padding: '0 18px' }}><b>بحث مقترح</b></div>
                            <div className="ap1-chips" style={{ paddingTop: 8 }}>{['الرياض', 'أبها', 'مكة المكرمة', 'النما', 'الطفولة', 'الشلة', 'كواليس', 'فعاليات', 'KICK', 'بورتريه'].map(t => <button key={t} className="ap1-chip" onClick={() => setQ(t)}>{t}</button>)}</div>
                            <div className="ap1-ph-searchgrid">{photos.slice(0, 9).map(p => <button key={p.f} onClick={() => openPhoto(p)}><img src={srcOf(p)} alt={p.cap} loading="lazy" /></button>)}</div>
                        </>
                    ) : filtered.length === 0 ? (
                        <div className="ap1-note-empty">لا توجد نتائج لـ «{q}»</div>
                    ) : (
                        <div className="ap1-ph-searchgrid">{filtered.map(p => <button key={p.f} onClick={() => openPhoto(p)}><img src={srcOf(p)} alt={p.cap} loading="lazy" /><span>{p.cap}</span></button>)}</div>
                    )}
                </div>
            )}

            <nav className="ap1-tabbar is-dark">
                {([['library', 'المكتبة', 'photos'], ['forYou', 'لك', 'heart'], ['albums', 'الألبومات', 'grid'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={23} filled={tab === k && ic === 'heart'} /><em>{l}</em></button>
                ))}
            </nav>

            {open && viewer !== null && (
                <div className="ap1-ph-viewer ap1-fade-in">
                    <div className="ap1-ph-vtop">
                        <button onClick={() => setViewer(null)}><P1Icon n="chev-r" s={22} /><span>المكتبة</span></button>
                        <div><button aria-label="مشاركة" onClick={() => sharePhoto(open)}><P1Icon n="share" s={20} /></button><button aria-label="مفضلة" className={liked[openKey] ? 'is-liked' : ''} onClick={() => likePhoto(open)}><P1Icon n="heart" s={20} filled={!!liked[openKey]} /></button><button aria-label="معلومات" onClick={() => setInfoOpen(true)}><P1Icon n="info" s={20} /></button></div>
                    </div>
                    <div className="ap1-ph-vstage"><img src={srcOf(open)} alt={open.cap} /><span className="ap1-ph-live">LIVE</span></div>
                    <div className="ap1-ph-vmeta">
                        <b>{open.cap}</b>
                        <small>{rFmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {rTime(new Date())} م</small>
                        <small>{open.place}، المملكة العربية السعودية</small>
                    </div>
                    {photos.length > 1 && (
                        <div className="ap1-ph-vfilm">{[0, 1, 2, 3, 4].map(i => { const idx = (((viewer + i + 1) % photos.length) + photos.length) % photos.length; return <button key={i} onClick={() => setViewer(idx)}><img src={srcOf(photos[idx])} alt="" loading="lazy" /></button>; })}</div>
                    )}
                    <div className="ap1-ph-vbar">
                        <button onClick={() => sharePhoto(open)}><P1Icon n="share" s={19} /><em>مشاركة</em></button>
                        <button onClick={() => likePhoto(open)} style={liked[openKey] ? { color: '#ff375f' } : undefined}><P1Icon n="heart" s={19} filled={!!liked[openKey]} /><em>مفضلة</em></button>
                        <button onClick={() => setInfoOpen(true)}><P1Icon n="info" s={19} /><em>معلومات</em></button>
                        <button onClick={() => deletePhoto(open)}><P1Icon n="trash" s={19} /><em>حذف</em></button>
                    </div>
                    {infoOpen && (
                        <P1Sheet onClose={() => setInfoOpen(false)} title="معلومات الصورة" className="dark">
                            <div className="ap1-ph-vmeta" style={{ padding: '4px 18px 22px' }}>
                                <b>{open.cap}</b>
                                <small>المكان: {open.place}، المملكة العربية السعودية</small>
                                <small>الملف: {srcOf(open).split('/').pop()}</small>
                                <small>الحجم: {srcOf(open).toLowerCase().endsWith('.png') ? 'PNG' : 'JPEG'} · متزامنة مع iCloud</small>
                                <small>التاريخ: {rFmt(new Date(), { day: 'numeric', month: 'long', year: 'numeric' })}</small>
                            </div>
                        </P1Sheet>
                    )}
                </div>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   CAMERA — كاميرا آيفون: عدسة حية، أوضاع، تكبير، تسجيل فيديو
   ===================================================================== */
const CameraApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [mode, setMode] = useState<'photo' | 'video' | 'portrait' | 'pano' | 'square'>('photo');
    const [zoom, setZoom] = useState(1);
    const [shots, setShots] = useState(0);
    const [flash, setFlash] = useState<'auto' | 'on' | 'off'>('auto');
    const [rec, setRec] = useState(false);
    const [recSec, setRecSec] = useState(0);
    const [flashPop, setFlashPop] = useState(false);
    const [live, setLive] = useState(true);
    const [scene, setScene] = useState(0);
    const scenes = ['riyadh-night', 'diriyah', 'ulra', 'jeddah3'];
    const modes: [typeof mode, string][] = [['video', 'فيديو'], ['portrait', 'بورتريه'], ['photo', 'صورة'], ['pano', 'بانوراما'], ['square', 'مربع']];
    React.useEffect(() => {
        if (!rec) { setRecSec(0); return; }
        const id = setInterval(() => setRecSec(s => s + 1), 1000);
        return () => clearInterval(id);
    }, [rec]);
    const snap = () => {
        if (mode === 'video') { setRec(r => !r); return; }
        setFlashPop(true); setShots(s => s + 1);
        setTimeout(() => setFlashPop(false), 140);
    };
    const zooms = [0.5, 1, 2, 5];
    return (
        <div className="aspv-page ap1 dark ap1-cam">
            <div className="ap1-cam-view">
                <img key={scenes[scene]} className="ap1-cam-scene" src={ph(scenes[scene])} alt="" style={{ transform: `scale(${1.06 + (zoom - 1) * 0.22})`, filter: mode === 'portrait' ? 'saturate(1.05)' : mode === 'pano' ? 'saturate(1.08)' : 'none' }} />
                {mode === 'portrait' && <div className="ap1-cam-portrait" />}
                <div className="ap1-cam-grid-lines" aria-hidden="true"><i /><i /><i /><i /></div>
                <div className="ap1-cam-level" aria-hidden="true"><i /></div>
                {flashPop && <div className="ap1-cam-flash" />}
                {rec && <div className="ap1-cam-recdot"><i /> {String(Math.floor(recSec / 60)).padStart(2, '0')}:{String(recSec % 60).padStart(2, '0')}</div>}
                <div className="ap1-cam-top">
                    <button className="ap1-cam-tool" onClick={() => setFlash(f => f === 'auto' ? 'on' : f === 'on' ? 'off' : 'auto')} aria-label="الفلاش"><P1Icon n="flash" s={16} filled={flash === 'on'} style={{ opacity: flash === 'off' ? 0.55 : 1 }} /><em>{flash === 'auto' ? 'تلقائي' : flash === 'on' ? 'تشغيل' : 'إيقاف'}</em></button>
                    <div className="ap1-cam-tools">
                        <button className={`ap1-cam-tool${live ? ' is-on' : ''}`} onClick={() => setLive(v => !v)}><P1Icon n="record" s={15} /><em>لايف</em></button>
                        <button className="ap1-cam-tool" onClick={() => setScene(s => (s + 1) % scenes.length)}><P1Icon n="camera" s={16} /><em>تبديل</em></button>
                    </div>
                </div>
            </div>
            <div className="ap1-cam-bottom">
                <div className="ap1-cam-zooms">
                    {zooms.map(z => <button key={z} className={zoom === z ? 'is-on' : ''} onClick={() => setZoom(z)}>{z === 0.5 ? '.5' : z === 1 ? '1x' : `${z}x`}</button>)}
                </div>
                <div className="ap1-cam-modes">
                    {modes.map(([m, l]) => <button key={m} className={mode === m ? 'is-on' : ''} onClick={() => { setMode(m); setRec(false); }}>{l}</button>)}
                </div>
                <div className="ap1-cam-controls">
                    <button className="ap1-cam-thumb" aria-label="آخر صورة" onClick={() => setScene(s => (s + 1) % scenes.length)}>
                        <img src={ph(scenes[(scene + 1) % scenes.length])} alt="" />
                        {shots > 0 && <b className="num">{shots}</b>}
                    </button>
                    <button className={`ap1-cam-shutter${mode === 'video' ? ' is-video' : ''}${rec ? ' is-rec' : ''}`} onClick={snap} aria-label={mode === 'video' ? 'تسجيل' : 'التقاط'}>
                        <span />
                    </button>
                    <button className="ap1-cam-flip" onClick={() => setScene(s => (s + 1) % scenes.length)} aria-label="قلب الكاميرا"><P1Icon n="camera" s={20} /></button>
                </div>
                <div className="ap1-cam-hint"><span className="num ltr">{rTime(now)}</span> · {mode === 'video' ? 'فيديو 4K · 60 إطاراً/ث' : mode === 'portrait' ? 'بورتريه · f/1.8' : mode === 'pano' ? 'بانوراما' : mode === 'square' ? 'مربع' : 'صورة 48 م.ب'}</div>
            </div>
        </div>
    );
};

/* =====================================================================
   MAPS — خرائط آبل: خريطة الرياض مع طرق ومعالم حقيقية واتجاهات
   ===================================================================== */
type Poi = { id: string; n: string; x: number; y: number; kind: string; addr: string };
const POIS: Poi[] = [
    { id: 'kingdom', n: 'برج المملكة', x: 168, y: 372, kind: 'معلم شهير', addr: 'طريق الملك فهد، العليا، الرياض' },
    { id: 'faisaliah', n: 'برج الفيصلية', x: 196, y: 396, kind: 'معلم شهير', addr: 'العليا، الرياض' },
    { id: 'kafd', n: 'مركز الملك عبدالله المالي', x: 216, y: 232, kind: 'مركز أعمال', addr: 'طريق الملك فهد، الرياض' },
    { id: 'boulevard', n: 'بوليفارد الرياض', x: 148, y: 272, kind: 'ترفيه', addr: 'الجنادرية، الرياض' },
    { id: 'diriyah', n: 'حي الطريف — الدرعية', x: 98, y: 250, kind: 'موقع تاريخي', addr: 'الدرعية، الرياض' },
    { id: 'masmak', n: 'قصر المصمك', x: 232, y: 430, kind: 'موقع تاريخي', addr: 'الديرة، الرياض' },
    { id: 'airport', n: 'مطار الملك خالد الدولي', x: 342, y: 120, kind: 'مطار', addr: 'طريق المطار، الرياض' },
    { id: 'wef', n: 'واجهة الرياض', x: 262, y: 260, kind: 'وجهة', addr: 'طريق الملك سعود، الرياض' },
];
const MapsApp: React.FC<ScreenProps> = () => {
    const [sel, setSel] = useState<Poi>(POIS[0]);
    const [cat, setCat] = useState('الكل');
    const [route, setRoute] = useState(false);
    const [q, setQ] = useState('');
    const cats = ['الكل', 'مطاعم', 'قهوة', 'بنزين', 'مواقف', 'صيدليات', 'مستشفيات'];
    const [sheetOpen, setSheetOpen] = useState(true);
    const [sat, setSat] = useState(false);
    const toast = useToast();
    const sharePlace = async (p: Poi) => {
        const txt = `${p.n} — ${p.addr}`;
        try {
            const nav = navigator as Navigator & { share?: (d: { title?: string; text?: string }) => Promise<void> };
            if (nav.share) { await nav.share({ title: p.n, text: txt }); toast.show('تم فتح المشاركة'); return; }
            await navigator.clipboard?.writeText(txt);
            toast.show('تم نسخ موقع المكان');
        } catch { /* cancelled */ }
    };
    const goRoute = (dest?: Poi) => { if (dest) setSel(dest); setRoute(true); setSheetOpen(false); };
    const catList: Record<string, string[]> = {
        'مطاعم': ['مطعم نجد Village', 'نمران', 'مطعم القرية النجدية', 'توكي'],
        'قهوة': ['ميلة', 'جافا تايم', 'قهوة الساعة', 'بيت القهوة'],
        'بنزين': ['محطة الدريس', 'محطة سهيل', 'بترومين', 'نفط الشرق'],
        'مواقف': ['مواقف برج المملكة', 'مواقف بوليفارد', 'مواقف جامعة الملك سعود'],
        'صيدليات': ['النهدي', 'الدواء', 'صيدلية العزبي'],
        'مستشفيات': ['مستشفى المملكة', 'مستشفى التخصصي', 'الدكتور سليمان الحبيب'],
    };
    const routeTime = '27 دقيقة';
    return (
        <div className="aspv-page ap1 light ap1-maps">
            <div className="ap1-maps-canvas">
                <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={sat ? { filter: 'hue-rotate(82deg) saturate(1.35) brightness(.84) contrast(1.05)' } : undefined}>
                    <defs>
                        <linearGradient id="ap1MapBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#eef2e6" /><stop offset="1" stopColor="#e3eadd" /></linearGradient>
                        <pattern id="ap1MapBlocks" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="none" /><rect x="4" y="4" width="16" height="14" rx="2" fill="#f3efe6" /><rect x="25" y="4" width="16" height="14" rx="2" fill="#f3efe6" /><rect x="4" y="24" width="16" height="16" rx="2" fill="#f3efe6" /><rect x="25" y="24" width="16" height="16" rx="2" fill="#f3efe6" /></pattern>
                    </defs>
                    <rect width="390" height="844" fill="url(#ap1MapBg)" />
                    <rect width="390" height="844" fill="url(#ap1MapBlocks)" opacity="0.7" />
                    {/* green parks / wadi */}
                    <path d="M-10 470 C 60 490 80 540 70 620 C 64 680 20 720 -10 740 Z" fill="#cfe6b9" />
                    <path d="M300 320 C 340 300 380 320 400 360 L 400 470 C 350 450 320 400 300 320 Z" fill="#cfe6b9" />
                    <path d="M20 120 C 80 140 130 150 190 120 C 230 100 280 60 340 80" fill="none" stroke="#a9d4f5" strokeWidth="10" strokeLinecap="round" />
                    <ellipse cx="330" cy="520" rx="46" ry="30" fill="#d6e9c4" />
                    {/* minor roads */}
                    {[70, 130, 190, 250, 310, 370, 430, 490, 560, 630, 700, 770].map(y => <line key={y} x1="0" y1={y} x2="390" y2={y} stroke="#ffffff" strokeWidth={y % 60 === 10 ? 3 : 2} opacity="0.85" />)}
                    {[36, 88, 140, 196, 250, 304, 352].map(x => <line key={x} x1={x} y1="0" x2={x} y2="844" stroke="#ffffff" strokeWidth="2" opacity="0.85" />)}
                    {/* highways */}
                    <path d="M150 0 C 158 140 172 260 180 340 C 188 440 178 560 160 700 L 150 844" fill="none" stroke="#d8c89a" strokeWidth="16" />
                    <path d="M150 0 C 158 140 172 260 180 340 C 188 440 178 560 160 700 L 150 844" fill="none" stroke="#ffeeaa" strokeWidth="11" />
                    <path d="M0 320 C 90 316 200 322 390 310" fill="none" stroke="#d8c89a" strokeWidth="14" />
                    <path d="M0 320 C 90 316 200 322 390 310" fill="none" stroke="#ffeeaa" strokeWidth="9" />
                    <path d="M40 0 C 60 90 110 170 180 250 C 250 330 300 420 320 560 C 332 640 340 720 350 844" fill="none" stroke="#c9c9cd" strokeWidth="9" />
                    <path d="M40 0 C 60 90 110 170 180 250 C 250 330 300 420 320 560 C 332 640 340 720 350 844" fill="none" stroke="#ffffff" strokeWidth="6" />
                    <path d="M0 560 C 90 548 200 552 390 540" fill="none" stroke="#c9c9cd" strokeWidth="9" />
                    <path d="M0 560 C 90 548 200 552 390 540" fill="none" stroke="#ffffff" strokeWidth="6" />
                    {/* route */}
                    {route && (
                        <>
                            <path d="M180 380 L 180 320 L 300 316 L 306 150 L 342 124" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M180 380 L 180 320 L 300 316 L 306 150 L 342 124" fill="none" stroke="#0a84ff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                        </>
                    )}
                    {/* labels */}
                    {[
                        ['الدرعية', 88, 230], ['العقيق', 80, 92], ['حطين', 206, 100], ['النرجس', 280, 76], ['الياسمين', 330, 110],
                        ['الملقا', 280, 168], ['الصحافة', 214, 176], ['العليا', 196, 344], ['الملز', 250, 380], ['السليمانية', 132, 400],
                        ['المربع', 210, 430], ['الديرة', 228, 468], ['البطحاء', 246, 520], ['المعذر', 136, 470], ['السفارات', 96, 540],
                        ['الشفا', 130, 600], ['العزيزية', 230, 600], ['الجنادرية', 220, 280], ['النظيم', 300, 580],
                    ].map(([t, x, y]) => <text key={t as string} x={x as number} y={y as number} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#75757b" style={{ paintOrder: 'stroke', stroke: 'rgba(255,255,255,.85)', strokeWidth: 3 }}>{t}</text>)}
                    <text x="176" y="620" textAnchor="middle" fontSize="9" fontWeight="700" fill="#9a9aa0" transform="rotate(-84 176 620)">طريق الملك فهد</text>
                </svg>
                {/* pins */}
                {POIS.map(p => (
                    <button key={p.id} className={`ap1-map-pin${sel.id === p.id ? ' is-on' : ''}`} style={{ left: p.x, top: p.y }} onClick={() => { setSel(p); setSheetOpen(true); setRoute(false); }} aria-label={p.n}>
                        <span>{p.id === 'airport' ? <P1Icon n="airplane" s={13} /> : p.id === 'kingdom' || p.id === 'faisaliah' || p.id === 'kafd' ? <P1Icon n="home" s={13} /> : p.id === 'diriyah' || p.id === 'masmak' ? <P1Icon n="flag" s={13} /> : <P1Icon n="pin" s={13} />}</span>
                    </button>
                ))}
                <div className="ap1-map-me" style={{ left: 180, top: 380 }} aria-label="موقعك الحالي"><i /></div>
                {route && <div className="ap1-map-eta num ltr">27 د</div>}
            </div>

            {sheetOpen && !route && (
                <div className="ap1-map-sheet">
                    <span className="ap1-sheet-grab" style={{ background: 'rgba(60,60,67,.3)' }} />
                    <div className="ap1-map-search">
                        <P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث في الخرائط" /><P1Icon n="mic" s={17} style={{ opacity: 0.55 }} />
                    </div>
                    <div className="ap1-chips">{cats.map(c => <button key={c} className={`ap1-chip${cat === c ? ' is-on' : ''}`} onClick={() => { setCat(c); setSel(null as unknown as Poi); }}>{c}</button>)}</div>
                    {q.trim() ? (
                        <div className="ap1-map-list">
                            {POIS.filter(p => p.n.includes(q.trim()) || p.kind.includes(q.trim())).map(p => (
                                <button key={p.id} className="ap1-map-row" onClick={() => { setSel(p); setQ(''); }}><span className="ap1-map-rowic"><P1Icon n="pin" s={16} /></span><div><b>{p.n}</b><small>{p.kind} · {p.addr}</small></div><P1Icon n="chev-l" s={15} className="ap1-chevr" /></button>
                            ))}
                            {POIS.filter(p => p.n.includes(q.trim()) || p.kind.includes(q.trim())).length === 0 && <div className="ap1-note-empty">لا توجد نتائج</div>}
                        </div>
                    ) : cat !== 'الكل' ? (
                        <div className="ap1-map-list">
                            {(catList[cat] || []).map(n => (
                                <button key={n} className="ap1-map-row" onClick={() => setSel({ id: n, n, x: 180, y: 380, kind: cat, addr: 'الرياض، المملكة العربية السعودية' })}><span className="ap1-map-rowic" style={{ background: '#ff9f0a' }}><P1Icon n="pin" s={15} /></span><div><b>{n}</b><small>{cat} · الرياض</small></div><span className="ap1-map-rowmeta num">2.4 كم</span></button>
                            ))}
                        </div>
                    ) : sel ? (
                        <div className="ap1-map-place">
                            <div className="ap1-map-place-head">
                                <div><b>{sel.n}</b><small>{sel.kind} · {sel.addr}</small></div>
                                <button className="ap1-map-close" onClick={() => setSheetOpen(false)}><P1Icon n="x" s={13} /></button>
                            </div>
                            <div className="ap1-map-place-img"><img src={ph('riyadh-night')} alt="" /><span>Look Around · Ⓟ</span></div>
                            <div className="ap1-map-place-acts">
                                <button className="primary" onClick={() => goRoute()}><P1Icon n="pin" s={16} /><span>الاتجاهات</span></button>
                                <button onClick={() => sharePlace(sel)}><P1Icon n="share" s={16} /><span>مشاركة</span></button>
                                <button onClick={() => toast.show('مفتوح الآن · حتى 11:00 م')}><P1Icon n="clock" s={16} /><span>فتح</span></button>
                            </div>
                            <div className="ap1-map-freqs">
                                {[['المنزل', 0], ['العمل', 2], ['النادي', 4], ['المطار', 6]].map(([t, pi], i) => <button key={t as string} onClick={() => goRoute(POIS[pi as number])}><span style={{ background: ['#0a84ff', '#ff9f0a', '#30d158', '#af52de'][i] }}><P1Icon n={i === 1 ? 'home' : i === 3 ? 'airplane' : i === 2 ? 'heart' : 'pin'} s={15} /></span><em>{t as string}</em></button>)}
                            </div>
                            <div className="ap1-map-legend"><P1Icon n="pin" s={14} /><span>الرياض، المملكة العربية السعودية</span><em className="num">24°42′N 46°40′E</em></div>
                        </div>
                    ) : (
                        <div className="ap1-map-freqs" style={{ paddingTop: 6 }}>{[['المنزل', 0], ['العمل', 2], ['النادي', 4], ['المطار', 6]].map(([t, pi], i) => <button key={t as string} onClick={() => goRoute(POIS[pi as number])}><span style={{ background: ['#0a84ff', '#ff9f0a', '#30d158', '#af52de'][i] }}><P1Icon n={i === 1 ? 'home' : i === 3 ? 'airplane' : i === 2 ? 'heart' : 'pin'} s={15} /></span><em>{t as string}</em></button>)}</div>
                    )}
                </div>
            )}

            {route && (
                <div className="ap1-map-route">
                    <button className="ap1-map-close" onClick={() => setRoute(false)}><P1Icon n="x" s={13} /></button>
                    <div className="ap1-map-route-head">
                        <div><b>مطار الملك خالد الدولي</b><small>من موقعك الحالي · طريق الملك فهد</small></div>
                    </div>
                    <div className="ap1-map-route-nums"><div><b className="num">27</b><small>دقيقة</small></div><div><b className="num">34.2</b><small>كم</small></div><div><b className="num">5:15</b><small>الوصول</small></div></div>
                    <button className="ap1-map-go" onClick={() => { setRoute(false); toast.show('بدأت الملاحة إلى مطار الملك خالد'); }}><P1Icon n="pin" s={16} /><span>ابدأ الملاحة</span></button>
                </div>
            )}

            <div className="ap1-map-fabcol">
                <button className="ap1-map-fab" onClick={() => { setSel(POIS[0]); setSheetOpen(true); setRoute(false); toast.show('موقعك الحالي: الرياض'); }} aria-label="موقعي"><P1Icon n="pin" s={19} /></button>
                <button className="ap1-map-fab" onClick={() => { setSat(v => !v); toast.show(sat ? 'الخريطة الافتراضية' : 'عرض الأقمار الصناعية'); }} aria-label="طبقة الخريطة" style={sat ? { background: '#0a84ff', color: '#fff' } : undefined}><P1Icon n="map" s={19} /></button>
            </div>
            {!sheetOpen && !route && <button className="ap1-map-open" onClick={() => setSheetOpen(true)}><P1Icon n="search" s={17} /><span>بحث في الخرائط</span></button>}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   APPLE TV — الرئيسية، الأصلي، الأفلام، المكتبة، مشغّل داخلي
   ===================================================================== */
const AppleMark: React.FC<{ s?: number }> = ({ s = 15 }) => (
    <svg width={s} height={s * 1.18} viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" /></svg>
);

type Show = { id: string; t: string; sub: string; f: string; tag: string; genre: string; year: string; dur: string; rating: string; desc: string; hero?: boolean };
const SHOWS: Show[] = [
    { id: 'riyadh', t: 'الرياض 2030', sub: 'فيلم Apple الأصلي', f: 'riyadh-night', tag: 'Apple TV+', genre: 'دراما · إثارة', year: '2026', dur: '1 س 52 د', rating: '4.8', desc: 'مهندس سعودي شاب يقود فريقاً لتسليم أكبر مشروع ذكي في الرياض قبل الموعد النهائي، بينما تتصاعد التحديات بين العائلة والطموح.', hero: true },
    { id: 'diriyah', t: 'ظلال الدرعية', sub: 'مسلسل أصلي', f: 'diriyah', tag: 'Apple TV+', genre: 'تاريخي · دراما', year: '2025', dur: '8 حلقات', rating: '4.7', desc: 'حكاية عائلية تمتد من أزقة الطريف قبل ثلاثة قرون حتى إعادة إحياء الدرعية اليوم، من خلال عين خطاط يحفظ أسرار المدينة.' },
    { id: 'alula', t: 'طريق العلا', sub: 'وثائقي', f: 'ulra', tag: 'Apple TV+', genre: 'وثائقي', year: '2026', dur: '6 حلقات', rating: '4.9', desc: 'رحلة سينمائية بين جبال العلا ومقابر الحِجر، مع علماء آثار ومصورين سعوديين يكتشفون طبقات حضارية عمرها آلاف السنين.' },
    { id: 'kabsa', t: 'على النار', sub: 'برنامج طبخ', f: 'kabsa2', tag: 'الأكثر مشاهدة', genre: 'لايف ستايل', year: '2026', dur: '12 حلقة', rating: '4.6', desc: 'طاهٍ سعودي يجوب مناطق المملكة يبحث عن أسرار الكبسة والمندي والجريش، من مطابخ البيوت إلى أشهر المطابخ.' },
    { id: 'jeddah', t: 'الواجهة', sub: 'مسلسل أصلي', f: 'jeddah3', tag: 'الجديد', genre: 'اجتماعي · دراما', year: '2026', dur: '10 حلقات', rating: '4.5', desc: 'مجموعة أصدقاء يجتمعون على كورنيش جدة لبدء مشروع بحري صغير، لكن البحر يحمل لهم مفاجآت لا تخلو من الكوميديا والدمعة.' },
    { id: 'kafd', t: 'المدينة الذكية', sub: 'مسلسل وثائقي', f: 'kafd2', tag: 'Apple TV+', genre: 'تقنية · وثائقي', year: '2025', dur: '4 حلقات', rating: '4.6', desc: 'كيف يبني المركز المالي في الرياض بيئة أعمال عالمية تجمع التقنية والاستثمار والتصميم في مكان واحد.' },
    { id: 'nabawi', t: 'نور المدينة', sub: 'وثائقي قصير', f: 'nabawi', tag: 'Apple TV+', genre: 'وثائقي', year: '2026', dur: '55 د', rating: '4.9', desc: 'جولة هادئة في أروقة المسجد النبوي بين الزوار والأفنية، مع صور فائقة الدقة ولقطات نادرة للتصميم المعماري.' },
    { id: 'camel', t: 'الصحراء العربية', sub: 'فيلم أصلي', f: 'camel', tag: 'الجديد', genre: 'مغامرة', year: '2026', dur: '1 س 44 د', rating: '4.4', desc: 'مصور ومنتج ينطلقان في رحلة عبر الربع الخالي على خطى قوافل الإبل، لتوثيق حياة الصحراء قبل أن تتغير.' },
    { id: 'makkah', t: 'بيت', sub: 'سلسلة قصيرة', f: 'haram2', tag: 'Apple TV+', genre: 'وثائقي', year: '2026', dur: '7 حلقات', rating: '4.8', desc: 'لقطات جوية خلابة للحرم المكي على مدار العام، بصوت من فريق التصوير الخاص.' },
];

const TVApp: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'home' | 'tvplus' | 'films' | 'library' | 'search'>('home');
    const [chip, setChip] = useState('الرئيسية');
    const [detail, setDetail] = useState<Show | null>(null);
    const [player, setPlayer] = useState<Show | null>(null);
    const [playing, setPlaying] = useState(true);
    const [progress, setProgress] = useState(0);
    const [mylist, setMylist] = useState<Record<string, boolean>>({});
    const [q, setQ] = useState('');
    const [muted, setMuted] = useState(false);
    const [captions, setCaptions] = useState(true);
    const toast = useToast();
    const stepShow = (dir: 1 | -1) => {
        if (!player) return;
        const i = SHOWS.findIndex(s => s.id === player.id);
        const next = SHOWS[(i + dir + SHOWS.length) % SHOWS.length];
        setPlayer(next); setPlaying(true); setProgress(0);
    };
    React.useEffect(() => {
        if (!player || !playing) return;
        const id = setInterval(() => setProgress(p => (p >= 100 ? 0 : p + 0.4)), 250);
        return () => clearInterval(id);
    }, [player, playing]);
    const list = SHOWS.filter(s => tab === 'films' ? true : tab === 'tvplus' ? s.tag === 'Apple TV+' : true);
    const openPlayer = (s: Show) => { setDetail(null); setPlayer(s); setPlaying(true); setProgress(0); };
    return (
        <div className="aspv-page ap1 dark ap1-tv">
            <div className="ap1-head" style={{ alignItems: 'center', paddingBottom: 4 }}>
                <div className="ap1-tv-brand"><AppleMark /><b>tv</b></div>
                <div className="ap1-head-tools">
                    <button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button>
                    <P1Avatar name="أ" from="#ffb347" to="#ff6a3d" size={34} />
                </div>
            </div>
            <div className="ap1-chips">{['الرئيسية', 'الأصلي', 'أفلام', 'رياضة', 'أطفال', 'تصنيفات'].map(t => <button key={t} className={`ap1-chip${chip === t ? ' is-on' : ''}`} onClick={() => { setChip(t); if (t === 'الأصلي') { setTab('tvplus'); } else if (t === 'الرئيسية') setTab('home'); }}>{t}</button>)}</div>

            {tab === 'search' ? (
                <>
                    <div className="ap1-search"><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن أفلام ومسلسلات" /></div>
                    <div className="ap1-tv-results">
                        {(q.trim() ? SHOWS.filter(s => (s.t + s.genre + s.sub).includes(q.trim())) : SHOWS).map(s => (
                            <button key={s.id} className="ap1-tv-resrow" onClick={() => setDetail(s)}><img src={ph(s.f)} alt="" loading="lazy" /><div><b>{s.t}</b><small>{s.sub} · {s.genre}</small><p>{s.desc}</p></div></button>
                        ))}
                    </div>
                </>
            ) : (
                <>
                    {!detail && !player && (
                        <div className="ap1-tv-hero" onClick={() => setDetail(SHOWS[0])} role="button">
                            <img src={ph('riyadh-night')} alt="" />
                            <div className="ap1-tv-hero-grad" />
                            <div className="ap1-tv-hero-txt">
                                <span className="ap1-tv-badge"><AppleMark /><b>tv+</b></span>
                                <small>{SHOWS[0].sub} · {SHOWS[0].genre}</small>
                                <h2>{SHOWS[0].t}</h2>
                                <p>{SHOWS[0].desc}</p>
                                <div className="ap1-tv-hero-btns">
                                    <button className="play" onClick={(e) => { e.stopPropagation(); openPlayer(SHOWS[0]); }}><P1Icon n="play" s={15} /> شاهد الآن</button>
                                    <button className="ghost" onClick={(e) => { e.stopPropagation(); setMylist(v => ({ ...v, riyadh: !v.riyadh })); }}><P1Icon n={mylist.riyadh ? 'check' : 'plus'} s={15} /> {mylist.riyadh ? 'في قائمتي' : 'قائمتي'}</button>
                                </div>
                            </div>
                            <span className="ap1-tv-hero-rating"><P1Icon n="star" s={11} filled /> {SHOWS[0].rating}</span>
                        </div>
                    )}

                    {!detail && !player && (
                        <>
                            <div className="ap1-tv-sechead"><b>متابعة المشاهدة</b><span>عرض الكل</span></div>
                            <div className="ap1-tv-cont">
                                <button className="ap1-tv-contcard" onClick={() => setDetail(SHOWS[1])}>
                                    <img src={ph('diriyah')} alt="" loading="lazy" />
                                    <div className="ap1-tv-continfo"><b>ظلال الدرعية</b><small>الحلقة 4 · بقي 12 دقيقة</small><div className="ap1-tv-prog"><i style={{ width: '72%' }} /></div></div>
                                </button>
                                <button className="ap1-tv-contcard" onClick={() => setDetail(SHOWS[3])}>
                                    <img src={ph('kabsa2')} alt="" loading="lazy" />
                                    <div className="ap1-tv-continfo"><b>على النار</b><small>الحلقة 2 · بقي 19 دقيقة</small><div className="ap1-tv-prog"><i style={{ width: '44%' }} /></div></div>
                                </button>
                            </div>
                            <div className="ap1-tv-sechead"><b>{tab === 'tvplus' ? 'برامج Apple TV+' : tab === 'films' ? 'أفلام مختارة' : 'الأكثر مشاهدة'}</b><span>عرض الكل</span></div>
                            <div className="ap1-tv-row">
                                {list.slice(0, 8).map(s => (
                                    <button key={s.id} className="ap1-tv-poster" onClick={() => setDetail(s)}>
                                        <div className="ap1-tv-poster-art"><img src={ph(s.f)} alt="" loading="lazy" /><i>{s.tag}</i><span className="ap1-tv-poster-badge"><AppleMark />b</span></div>
                                        <b>{s.t}</b><small>{s.genre}</small>
                                    </button>
                                ))}
                            </div>
                            <div className="ap1-tv-sechead"><b>تصنيفات رائجة</b></div>
                            <div className="ap1-tv-cats">
                                {[['دراما عربية', 'diriyah'], ['وثائقيات سعودية', 'ulra'], ['أفلام أكشن', 'kafd2'], ['عائلي', 'camel']].map(([t, f]) => (
                                    <button key={t} className="ap1-tv-cat" onClick={() => { setTab('home'); setChip('الرئيسية'); }}><img src={ph(f as string)} alt="" loading="lazy" /><b>{t}</b></button>
                                ))}
                            </div>
                        </>
                    )}

                    {detail && (
                        <div className="ap1-tv-detail ap1-fade-in">
                            <button className="ap1-tv-back" onClick={() => setDetail(null)}><P1Icon n="chev-r" s={18} /> رجوع</button>
                            <div className="ap1-tv-detail-art">
                                <img src={ph(detail.f)} alt="" />
                                <div className="ap1-tv-hero-grad" />
                                <div className="ap1-tv-detail-head"><span className="ap1-tv-badge"><AppleMark /><b>tv+</b></span><h2>{detail.t}</h2><small>{detail.sub} · {detail.genre}</small></div>
                            </div>
                            <div className="ap1-tv-detail-meta"><span className="num" style={{ color: '#8e8e93' }}>{detail.year}</span><span>{detail.dur}</span><span><P1Icon n="star" s={11} filled /> {detail.rating}</span><span>{detail.genre.split(' · ')[0]}</span></div>
                            <div className="ap1-tv-detail-btns">
                                <button className="play" onClick={() => openPlayer(detail)}><P1Icon n="play" s={16} /> شاهد الآن</button>
                                <button className="ghost" onClick={() => setMylist(v => ({ ...v, [detail.id]: !v[detail.id] }))}><P1Icon n={mylist[detail.id] ? 'check' : 'plus'} s={16} /> {mylist[detail.id] ? 'في قائمتي' : 'قائمتي'}</button>
                            </div>
                            <p className="ap1-tv-detail-desc">{detail.desc}</p>
                            <div className="ap1-tv-detail-facts"><div><small>التصنيف</small><b>+16 · قد يحتوي على مشاهد عنف</b></div><div><small>اللغات</small><b>العربية، الإنجليزية · ترجمة عربية</b></div><div><small>الصوت</small><b>Dolby Atmos · 4K HDR</b></div></div>
                            <div className="ap1-tv-sechead" style={{ padding: '0 18px' }}><b>الحلقات</b><span>الموسم 1</span></div>
                            {[1, 2, 3, 4].map(i => (
                                <button key={i} className="ap1-tv-ep" onClick={() => openPlayer(detail)}><span className="num">{i}</span><div><b>الحلقة {i}</b><small>{detail.dur} · {['البداية', 'الطريق', 'الاختيار', 'المواجهة'][i - 1]}</small></div><P1Icon n="download" s={18} /></button>
                            ))}
                        </div>
                    )}

                    {player && (
                        <div className="ap1-tv-player ap1-fade-in">
                            <img src={ph(player.f)} alt="" />
                            <div className="ap1-tv-player-grad" />
                            <div className="ap1-tv-player-top"><button onClick={() => setPlayer(null)} aria-label="إغلاق"><P1Icon n="x" s={20} /></button><b>{player.t}</b><button aria-label="المزيد" onClick={() => toast.show('خيارات: إضافة لقائمتي · مشاركة · معلومات')}><P1Icon n="more" s={20} /></button></div>
                            <div className="ap1-tv-player-center"><button onClick={() => setPlaying(p => !p)} aria-label="تشغيل">{playing ? <P1Icon n="pause" s={34} filled /> : <P1Icon n="play" s={34} filled />}</button></div>
                            <div className="ap1-tv-player-bottom">
                                <div className="ap1-tv-player-bar" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setProgress(Math.max(0, Math.min(100, ((r.right - e.clientX) / r.width) * 100))); }}><i style={{ width: `${progress}%` }} /></div>
                                <div className="ap1-tv-player-times num ltr"><span>{progress < 50 ? '00:' + String(Math.floor(progress * 0.6)).padStart(2, '0') : '01:' + String(Math.floor((progress - 50) * 1.1)).padStart(2, '0')}</span><span>{player.dur}</span></div>
                                <div className="ap1-tv-player-ctrls">
                                    <button aria-label="السابق" onClick={() => stepShow(-1)}><P1Icon n="prev" s={24} /></button>
                                    <button onClick={() => setPlaying(p => !p)} aria-label="تشغيل">{playing ? <P1Icon n="pause" s={30} filled /> : <P1Icon n="play" s={30} filled />}</button>
                                    <button aria-label="التالي" onClick={() => stepShow(1)}><P1Icon n="next" s={24} /></button>
                                    <button aria-label="الصوت" onClick={() => { setMuted(v => !v); toast.show(muted ? 'تم تشغيل الصوت' : 'تم كتم الصوت'); }} style={muted ? { opacity: .45 } : undefined}><P1Icon n="volume" s={22} /></button>
                                    <button aria-label="الترجمة" onClick={() => { setCaptions(v => !v); toast.show(captions ? 'تم إيقاف الترجمة' : 'تم تشغيل الترجمة'); }} style={captions ? undefined : { opacity: .45 }}><P1Icon n="eye" s={22} /></button>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}

            {!player && (
                <nav className="ap1-tabbar is-dark is-white-dark">
                    {([['home', 'الرئيسية', 'tv'], ['tvplus', 'الأصلي', 'tvplus'], ['films', 'الأفلام', 'play'], ['library', 'المكتبة', 'library'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                        <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => { setTab(k); setDetail(null); }}><P1Icon n={ic} s={22} /><em>{l}</em></button>
                    ))}
                </nav>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

export { PhotosApp, CameraApp, MapsApp, TVApp };
