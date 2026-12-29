import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1TabBar, P1Sheet, useToast, P1Toast, ph } from '../page1/P1Kit';
import { YT_ME, YT_VIDEOS as YT_REAL, fmtK, fmtN, durFmt, timeAgo } from './p2-real';
import './page2-video.css';

type P = ScreenProps;
const Ico = P1Icon;

type Item = { p: string; t: string; d?: string; badge?: string; live?: boolean };
/* horizontal shelf card */
const Card: React.FC<Item & { onClick?: () => void; wide?: boolean }> = ({ p, t, d, badge, live, onClick, wide }) => (
    <button className={`ap2-thumb${wide ? ' wide' : ''}`} onClick={onClick}>
        <span className="ap2-thumb-img"><img src={ph(p)} alt="" />{live ? <em className="ap2-thumb-live"><i /> مباشر</em> : badge ? <em className="ap2-thumb-dur">{badge}</em> : null}</span>
        <b>{t}</b>{d && <small>{d}</small>}
    </button>
);

/* =====================================================================
   1) YouTube
   ===================================================================== */
type YtV = { id: string; p: string; img?: string; t: string; ch: string; av: string; c: string; dur: string; v: string; w: string; live?: boolean; desc?: string; url?: string };
const pic = (v: YtV) => v.img || ph(v.p);
const isAbs = (ch: string) => ch === 'ABS' || ch.includes('iABS');
const YT_VIDS: YtV[] = [
    { id: 'y0', p: 'gaming-setup', t: '🔴 بث مباشر: GTA V RP — محيا القحطاني العسكري 🚔 | FiveM', ch: 'ABS', av: 'أ', c: '#f59e0b', dur: 'مباشر', live: true, v: '12.4K يشاهدون الآن', w: 'بدأ قبل ١ ساعة', desc: 'بث مباشر من الرياض — سيرفر MT RP. محيا القحطاني ومحيا وكمنجه وفارتولو وحميد واسحاق وأبا الحارث (CIA). #StayOne' },
    ...YT_REAL.map((r): YtV => ({ id: 'yt' + r.id, p: 'gaming-setup', img: r.thumb, t: r.title, ch: 'ABS', av: 'أ', c: '#f59e0b', dur: durFmt(r.dur), v: fmtK(r.views) + ' مشاهدة', w: timeAgo(r.posted), desc: `${fmtN(r.likes)} إعجاب · ${fmtK(r.views)} مشاهدة · ${fmtN(YT_ME.followers)} مشترك\n${r.url}`, url: r.url })),
    { id: 'y-sport', p: 'sport-stadium', t: 'ملخص الهلال × النصر 🔥 كل الأهداف', ch: 'دوري روشن', av: 'ر', c: '#0ea5e9', dur: '08:21', v: '1.2M مشاهدة', w: 'قبل يومين', desc: 'ديربي الرياض — ملخص المباراة.' },
    { id: 'y-bld', p: 'boulevard', t: 'موسم الرياض ٢٠٢٦: جولة بالبوليفارد 🎡', ch: 'iABS', av: 'أ', c: '#f59e0b', dur: '10:55', v: '52K مشاهدة', w: 'قبل ٤ أيام', desc: 'أجواء موسم الرياض 🎡' },
    { id: 'y-food', p: 'kabsa2', t: 'تحدي الكبسة الحارة 🌶️ مع الشلة | من يقدر يكمل؟', ch: 'iABS', av: 'أ', c: '#f59e0b', dur: '12:08', v: '88K مشاهدة', w: 'قبل أسبوع', desc: 'تحدي الكبسة مع inormal وyousef1098 وireim 😂' },
];
const YT_SHORTS = [{ p: 'gaming-setup', t: 'لما المود ينام بالبث 😂', v: '2.1M' }, { p: 'kafd', t: 'أجمل أبراج الرياض 🌃', v: '980K' }, { p: 'camel', t: 'النما 🐜😂', v: '640K' }, { p: 'food-burger', t: 'أفضل برقر بالرياض 🍔', v: '412K' }];
const YT_CHIPS = ['الكل', 'ألعاب', 'بث مباشر', 'GTA', 'رياضة', 'موسيقى', 'أخبار', 'طبخ', 'كوميديا'];

const YtLogo: React.FC = () => (
    <span className="yt-logo"><svg width="30" height="21" viewBox="0 0 30 21" aria-hidden="true"><rect width="30" height="21" rx="6" fill="#ff0033" /><path d="M12 6l8 4.5-8 4.5z" fill="#fff" /></svg><b>YouTube</b><sup>SA</sup></span>
);

export const YouTubeApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [watch, setWatch] = useState<YtV | null>(null);
    const [liked, setLiked] = useState(false);
    const [subbed, setSubbed] = useState(true);
    const [chip, setChip] = useState('الكل');
    const toast = useToast();
    if (watch) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-yt yt-watch">
                <div className="yt-player">
                    <button className="yt-player-close" aria-label="رجوع" onClick={() => setWatch(null)}><Ico n="x" s={18} /></button>
                    <img src={pic(watch)} alt="" />
                    <span className="yt-p-ic"><Ico n="play" s={28} filled /></span>
                    <div className="yt-p-bar"><i style={{ width: '38%' }} /><em>{watch.live ? 'مباشر' : '07:14'}</em><em>{watch.live ? '' : '18:42'}</em></div>
                </div>
                <div className="ap2-body">
                    <h3 className="yt-title">{watch.t}</h3>
                    <div className="yt-meta"><span>{watch.v} · {watch.w}</span></div>
                    <div className="yt-acts">
                        <button className={liked ? 'on' : ''} onClick={() => setLiked(l => !l)}><Ico n="like" s={19} />12K</button>
                        <button onClick={() => toast.show('تم تسجيل تقييمك')}><Ico n="like" s={19} style={{ transform: 'rotate(180deg)' }} />لا يعجبني</button>
                        <button onClick={() => toast.show('تم نسخ الرابط')}><Ico n="share" s={18} />مشاركة</button>
                        <button onClick={() => toast.show('حُفظ في «شاهد لاحقاً»')}><Ico n="download" s={18} />حفظ</button>
                        <button aria-label="المزيد" onClick={() => toast.show('خيارات الفيديو')}><Ico n="more" s={18} /></button>
                    </div>
                    <div className="yt-channel">
                        <P1Avatar name={watch.av} from={watch.c} to="#7c2d12" size={40} />
                        <div><b>{watch.ch}</b><small>{isAbs(watch.ch) ? fmtK(YT_ME.followers) + ' مشترك · موثّق' : 'قناة رياضية'}</small></div>
                        <button className={subbed ? 'ap2-btn' : 'ap2-pill'} onClick={() => { setSubbed(s => !s); toast.show(subbed ? 'أُلغي الاشتراك' : 'تم الاشتراك 🔔'); }}>{subbed ? 'مشترك ✓' : 'اشترك'}</button>
                    </div>
                    <div className="yt-desc"><b>{watch.v} · {watch.w}</b><p>{watch.desc}</p></div>
                    <div className="yt-sec">التعليقات <span>842</span></div>
                    {[{ n: 'inormal', t: 'كفو يا ملك القبول والاستمرارية 👑' }, { n: 'iMSA3Dq', t: 'أخوي اليوم مسوي جو 🔥' }, { n: 'yousef1098', t: 'أفضل بث بالتاريخ 😂' }].map(c => (
                        <div key={c.n} className="yt-com"><P1Avatar name={c.n.slice(0, 1)} from="#334155" to="#0f172a" size={32} /><div><small>{c.n} · قبل ساعة</small><p>{c.t}</p></div></div>
                    ))}
                    <div className="yt-sec">التالي</div>
                    {YT_VIDS.filter(v => v.id !== watch.id).slice(0, 5).map(v => (
                        <button key={v.id} className="yt-nextrow" onClick={() => { setWatch(v); setLiked(false); setSubbed(true); }}>
                            <span className="yt-nimg"><img src={pic(v)} alt="" /><em>{v.live ? 'مباشر' : v.dur}</em></span>
                            <div><b>{v.t}</b><small>{v.ch} · {v.v}</small></div>
                        </button>
                    ))}
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    const list = chip === 'الكل' ? YT_VIDS : YT_VIDS.filter(v => chip === 'بث مباشر' ? v.live : chip === 'ألعاب' ? isAbs(v.ch) : chip === 'رياضة' ? v.ch.includes('روشن') : true);
    return (
        <div className="aspv-page ap1 dark ap2 ap2-yt">
            <header className="yt-hd"><YtLogo /><span className="ap1-head-tools"><button className="ap1-icbtn yt-ic" aria-label="بحث" onClick={() => toast.show('ابحث عن مقاطع iABS 👑')}><Ico n="search" s={22} /></button><button className="ap1-icbtn yt-ic" aria-label="إشعارات" onClick={() => toast.show('لا توجد إشعارات جديدة 🔔')}><Ico n="bell" s={21} /></button></span></header>
            {tab === 'home' && (<>
                <div className="ap1-chips yt-chips">{YT_CHIPS.map(c => <button key={c} className={`ap1-chip${chip === c ? ' is-on' : ''}`} onClick={() => setChip(c)}>{c}</button>)}</div>
                <div className="ap2-body">
                    <div className="yt-hero" onClick={() => setWatch(YT_VIDS[0])}>
                        <div className="yt-hero-img"><img src={pic(YT_VIDS[0])} alt="" /><em className="ap2-thumb-live"><i /> مباشر</em><span className="yt-hero-play"><Ico n="play" s={24} filled /></span></div>
                        <div className="yt-hero-info"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={34} /><div><b>{YT_VIDS[0].t}</b><small>{YT_VIDS[0].ch} · {YT_VIDS[0].v}</small></div><Ico n="more" s={18} /></div>
                    </div>
                    {list.filter(v => v.id !== 'y0').map(v => (
                        <button key={v.id} className="yt-card" onClick={() => { setWatch(v); setLiked(false); }}>
                            <span className="yt-cimg"><img src={pic(v)} alt="" /><em>{v.live ? 'مباشر' : v.dur}</em></span>
                            <div className="yt-cinfo"><P1Avatar name={v.av} from={v.c} to="#7c2d12" size={34} /><div><b>{v.t}</b><small>{v.ch} · {v.v} · {v.w}</small></div><Ico n="more" s={16} /></div>
                        </button>
                    ))}
                </div>
            </>)}
            {tab === 'shorts' && (
                <div className="yt-shorts">
                    {YT_SHORTS.map((s, i) => (
                        <div key={i} className="yt-short ap2-cover"><img src={ph(s.p)} alt="" /><div className="yt-short-side"><button aria-label="إعجاب" onClick={() => toast.show('أعجبك 👍')}><Ico n="like" s={26} /><em>24K</em></button><button aria-label="تعليق"><Ico n="comment" s={26} /><em>840</em></button><button aria-label="مشاركة" onClick={() => toast.show('تمت المشاركة')}><Ico n="share" s={26} /><em>مشاركة</em></button></div><div className="yt-short-info"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={34} /><b>@iABS</b><span className="ap2-btn">اشترك</span><p>{s.t}</p><small><Ico n="music" s={11} /> {s.v} مشاهدة</small></div></div>
                    ))}
                </div>
            )}
            {tab === 'subs' && (
                <div className="ap2-body">
                    <div className="yt-sec">الاشتراكات</div>
                    <div className="ap1-chips">{['الكل', 'iABS', 'دوري روشن', 'Kick', 'stc'].map((c, i) => <span key={c} className={`ap1-chip${i === 0 ? ' is-on' : ''}`}>{c}</span>)}</div>
                    {YT_VIDS.map(v => (
                        <button key={v.id} className="yt-card" onClick={() => setWatch(v)}>
                            <span className="yt-cimg"><img src={pic(v)} alt="" /><em>{v.live ? 'مباشر' : v.dur}</em></span>
                            <div className="yt-cinfo"><P1Avatar name={v.av} from={v.c} to="#7c2d12" size={34} /><div><b>{v.t}</b><small>{v.ch} · {v.v} · {v.w}</small></div></div>
                        </button>
                    ))}
                </div>
            )}
            {tab === 'you' && (
                <div className="ap2-body">
                    <div className="yt-you"><P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={58} img={YT_ME.avatar || undefined} /><div><b>{YT_ME.name} <Ico n="verified" s={14} className="ap2-verified" /></b><small>@{YT_ME.handle} · {fmtK(YT_ME.followers)} مشترك</small></div><Ico n="chev-l" s={18} /></div>
                    <div className="yt-hist ap2-scrollx">{[...YT_VIDS].reverse().map(v => <div key={v.id} className="yt-hitem"><span><img src={pic(v)} alt="" /></span><em>{v.t.slice(0, 22)}…</em></div>)}</div>
                    <div className="yt-sec">القوائم والتاريخ</div>
                    {[['clock', 'السجل'], ['bookmark', 'قوائم التشغيل'], ['download', 'التنزيلات'], ['video', 'مقاطعي'], ['like', 'الفيديوهات التي أعجبتني'], ['book', 'شاهد لاحقاً']].map(([i, t]) => (
                        <button key={t} className="yt-yourow" onClick={() => toast.show(t)}><span><Ico n={i} s={19} /></span>{t}<Ico n="chev-l" s={16} className="ap1-chevr" /></button>
                    ))}
                </div>
            )}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'shorts', l: 'شورتس', icon: 'video' }, { k: 'subs', l: 'الاشتراكات', icon: 'tv' }, { k: 'you', l: 'أنت', icon: 'person' }]} value={tab} onChange={setTab} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   2) Netflix
   ===================================================================== */
type NfItem = { t: string; p: string; meta: string; match?: string; desc: string; eps?: string[] };
const NF_ITEMS: NfItem[] = [
    { t: 'مهمة الرياض', p: 'poster-city', meta: 'فيلم · 2026', match: '98%', desc: 'عميل سري يعود إلى الرياض لمهمة أخيرة قبل الفجر — أكشن وإثارة في شوارع العاصمة.', eps: [] },
    { t: 'عاصفة الشمال', p: 'poster-desert', meta: 'مسلسل · 2 جزء', match: '96%', desc: 'قافلة تعبر صحراء النفود بعد عاصفة، وتكتشف سراً دفيناً تحت الرمال.', eps: ['الحلقة 1: الغبار', 'الحلقة 2: الواحة', 'الحلقة 3: الدليل', 'الحلقة 4: الليل'] },
    { t: 'طريق الملك فهد', p: 'poster-drama', meta: 'مسلسل · 10 حلقات', match: '94%', desc: 'حكايات متقاطعة لسكان الرياض من الفجر إلى منتصف الليل.', eps: ['الحلقة 1: الزحام', 'الحلقة 2: المقهى', 'الحلقة 3: المطر'] },
    { t: 'ليلة العلا', p: 'hegra2', meta: 'وثائقي · 2026', match: '99%', desc: 'رحلة سينمائية بين مقابر مدائن صالح ونقوش الحجر — إنتاج سعودي.', eps: [] },
    { t: 'الحارة', p: 'diriyah', meta: 'مسلسل · جزء واحد', match: '91%', desc: 'أطفال حي الدرعية في مغامرة لا تنسى.', eps: ['الحلقة 1', 'الحلقة 2', 'الحلقة 3'] },
    { t: 'الهدف', p: 'sport-stadium', meta: 'فيلم · 2025', match: '95%', desc: 'لاعب من حي شعبي يحلم بالاحتراف.', eps: [] },
    { t: 'بحر جدة', p: 'jeddah', meta: 'مسلسل · 8 حلقات', match: '93%', desc: 'عائلة صيادين على الكورنيش بين الحاضر والماضي.', eps: ['الحلقة 1', 'الحلقة 2', 'الحلقة 3'] },
    { t: 'خلف الكواليس', p: 'gaming-setup', meta: 'وثائقي · 2026', match: '97%', desc: 'داخل غرفة بث iABS — كيف يصنع محمد القحطاني لياليه الطويلة.', eps: [] },
    { t: 'مملكة الصحراء', p: 'alula', meta: 'فيلم · 2024', match: '90%', desc: 'مغامرة في الربع الخالي.', eps: [] },
    { t: 'ساعة الصفر', p: 'riyadh-night', meta: 'فيلم · 2026', match: '92%', desc: 'إثارة في أبراج الرياض بعد منتصف الليل.', eps: [] },
    { t: 'أبراج', p: 'kafd', meta: 'مسلسل · 6 حلقات', match: '89%', desc: 'صراع في عالم المال داخل مركز الملك عبدالله المالي.', eps: ['الحلقة 1', 'الحلقة 2'] },
    { t: 'الطائف', p: 'taif', meta: 'فيلم · 2023', match: '88%', desc: 'رحلة عائلية إلى جبال الطائف والورد.', eps: [] },
];
const NF_ROWS: { title: string; ids: number[] }[] = [
    { title: 'الأكثر رواجاً', ids: [0, 1, 3, 2, 5, 7] },
    { title: 'أفلام سعودية', ids: [4, 8, 9, 11, 10] },
    { title: 'مسلسلات عربية', ids: [2, 1, 6, 10] },
    { title: 'وثائقيات', ids: [3, 7, 4] },
];

export const NetflixApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [sel, setSel] = useState<NfItem | null>(null);
    const [mylist, setMylist] = useState<Record<string, boolean>>({ 'ليلة العلا': true });
    const toast = useToast();
    const hero = NF_ITEMS[0];
    return (
        <div className="aspv-page ap1 dark ap2 ap2-nf">
            <header className="nf-hd"><span className="nf-logo">NETFLIX</span><span className="nf-hd-tabs"><button className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}>الرئيسية</button><button className={tab === 'series' ? 'on' : ''} onClick={() => setTab('series')}>مسلسلات</button><button className={tab === 'films' ? 'on' : ''} onClick={() => setTab('films')}>أفلام</button><button className={tab === 'mylist' ? 'on' : ''} onClick={() => setTab('mylist')}>قائمتي</button></span><P1Avatar name="أ" from="#e50914" to="#5c0006" size={30} /></header>
            {tab === 'home' && (<>
                <div className="nf-hero">
                    <img src={ph(hero.p)} alt="" />
                    <div className="nf-hero-shade" />
                    <div className="nf-hero-info">
                        <em className="nf-hero-tag">فيلم رقم 1 في السعودية اليوم</em>
                        <b className="nf-hero-title">{hero.t}</b>
                        <small>2026 · +16 · 1 س 58 د · أكشن</small>
                        <div className="nf-hero-btns"><button className="nf-play" onClick={() => toast.show('جاري تشغيل ' + hero.t)}><Ico n="play" s={18} filled /> تشغيل</button><button className="nf-my" onClick={() => { setMylist(m => ({ ...m, [hero.t]: !m[hero.t] })); toast.show(mylist[hero.t] ? 'أُزيل من قائمتي' : 'أُضيف إلى قائمتي'); }}><Ico n={mylist[hero.t] ? 'check' : 'plus'} s={18} /> قائمتي</button><button className="nf-info-btn" aria-label="معلومات" onClick={() => setSel(hero)}><Ico n="info" s={18} /></button></div>
                    </div>
                </div>
                {NF_ROWS.map(row => (
                    <div key={row.title} className="nf-row">
                        <div className="nf-rowhead"><b>{row.title}</b><span>عرض الكل</span></div>
                        <div className="ap2-hrow">{row.ids.map(i => { const it = NF_ITEMS[i]; return (
                            <button key={it.t} className={`nf-poster${it.t === 'الهدف' ? ' top10' : ''}`} onClick={() => setSel(it)}>
                                <span><img src={ph(it.p)} alt="" /><em>{it.meta.split(' · ')[0]}</em></span><b>{it.t}</b>
                            </button>
                        ); })}</div>
                    </div>
                ))}
                <div className="nf-foot"><span>NETFLIX</span><small>شاهد في أي وقت. إلغاء في أي وقت.</small></div>
            </>)}
            {tab === 'series' && <div className="ap2-body"><div className="nf-rowhead"><b>المسلسلات</b></div><div className="nf-grid">{NF_ITEMS.filter(i => i.meta.includes('مسلسل')).map(it => <button key={it.t} className="nf-poster" onClick={() => setSel(it)}><span><img src={ph(it.p)} alt="" /><em>مسلسل</em></span><b>{it.t}</b></button>)}</div></div>}
            {tab === 'films' && <div className="ap2-body"><div className="nf-rowhead"><b>الأفلام</b></div><div className="nf-grid">{NF_ITEMS.filter(i => i.meta.includes('فيلم')).map(it => <button key={it.t} className="nf-poster" onClick={() => setSel(it)}><span><img src={ph(it.p)} alt="" /><em>فيلم</em></span><b>{it.t}</b></button>)}</div></div>}
            {tab === 'mylist' && (
                <div className="ap2-body">
                    <div className="nf-rowhead"><b>قائمتي</b><span>{Object.values(mylist).filter(Boolean).length} عنصر</span></div>
                    <div className="nf-grid">{(Object.keys(mylist).filter(k => mylist[k]).length ? Object.keys(mylist).filter(k => mylist[k]) : ['ليلة العلا']).map(t => { const it = NF_ITEMS.find(x => x.t === t)!; return <button key={t} className="nf-poster" onClick={() => setSel(it)}><span><img src={ph(it.p)} alt="" /><em>{it.meta.split(' · ')[0]}</em></span><b>{t}</b></button>; })}</div>
                    <div className="nf-empty"><b>أضف المزيد</b><p>اضغط + على أي عنوان ليظهر هنا.</p><button className="ap2-pill" onClick={() => setTab('home')}>تصفّح الرئيسية</button></div>
                </div>
            )}
            {sel && (
                <P1Sheet onClose={() => setSel(null)} className="dark nf-sheet">
                    <div className="nf-sheet-hero"><img src={ph(sel.p)} alt="" /><button className="nf-sheet-x" aria-label="إغلاق" onClick={() => setSel(null)}><Ico n="x" s={16} /></button><div className="nf-sheet-xt"><b>{sel.t}</b><div className="nf-sheet-btns"><button className="nf-play" onClick={() => { toast.show('جاري تشغيل ' + sel.t); setSel(null); }}><Ico n="play" s={17} filled /> تشغيل</button><button className="nf-my" onClick={() => { setMylist(m => ({ ...m, [sel.t]: !m[sel.t] })); toast.show(mylist[sel.t] ? 'أُزيل من قائمتي' : 'أُضيف إلى قائمتي'); }}><Ico n={mylist[sel.t] ? 'check' : 'plus'} s={17} /></button></div></div></div>
                    <div className="nf-sheet-body">
                        <div className="nf-sheet-meta"><span className="nf-match">{sel.match} ملائم</span><span>{sel.meta}</span><span className="nf-hd-badge">HD</span></div>
                        <p>{sel.desc}</p>
                        <small className="nf-cast">بطولة: سعوديون · إخراج: إنتاج سعودي · التصنيف: +16</small>
                        {sel.eps && sel.eps.length > 0 && (<><div className="nf-sec">الحلقات</div>{sel.eps.map((e, i) => <div key={i} className="nf-ep"><span>{i + 1}</span><div><b>{e}</b><small>٤٥ د</small></div><Ico n="play" s={16} /></div>)}</>)}
                        <div className="nf-sec">عناوين مشابهة</div>
                        <div className="ap2-hrow">{NF_ITEMS.filter(x => x.t !== sel.t).slice(0, 5).map(x => <button key={x.t} className="nf-poster" onClick={() => setSel(x)}><span><img src={ph(x.p)} alt="" /></span><b>{x.t}</b></button>)}</div>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   3) Shahid
   ===================================================================== */
type ShItem = {
    t: string;
    cat: 'مسلسلات' | 'برامج' | 'أفلام' | 'رياضة' | 'أطفال';
    p: string;
    poster: string;
    meta: string;
    eps: string;
    desc: string;
    badge?: string;
};

const SH_ITEMS: ShItem[] = [
    {
        t: 'رشاش',
        cat: 'مسلسلات',
        p: 'poster-desert',
        poster: 'https://m.media-amazon.com/images/M/MV5BODQ5MTBjYjEtODM0NS00ZmVkLTg4ZTQtZmUxMjlhNzNlNDFiXkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'أكشن · جريمة · 2021',
        eps: '٨ حلقات',
        badge: 'حصري · الأكثر مشاهدة',
        desc: 'دراما أكشن سعودية مستوحاة من أحداث حقيقية حول مطاردة أخطر عصابة في الثمانينات.',
    },
    {
        t: 'شباب البومب',
        cat: 'برامج',
        p: 'poster-city',
        poster: 'https://m.media-amazon.com/images/M/MV5BNjdhZWVkYWEtZWIzMS00ZTNkLThiMGYtZDFmNDA1MzQ1YjcwXkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'كوميدي · 2026',
        eps: '٣٠ حلقة',
        badge: 'حصري · جديد',
        desc: 'عامر ورفاقه يعودون بمواقف شبابية وكوميدية جديدة من شوارع الرياض.',
    },
    {
        t: 'Interstellar',
        cat: 'أفلام',
        p: 'stars',
        poster: 'https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'فيلم · خيال علمي · 2014',
        eps: 'ساعتان ٤٩ د',
        badge: 'VIP · 4K',
        desc: 'فريق رواد فضاء يسافر عبر ثقب دودي للبحث عن كوكب جديد لإنقاذ البشرية.',
    },
    {
        t: 'Top Gun: Maverick',
        cat: 'أفلام',
        p: 'plane',
        poster: 'https://m.media-amazon.com/images/M/MV5BMDBkZDNjMWEtOTdmMi00NmExLTg5MmMtNTFlYTJlNWY5YTdmXkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'فيلم · أكشن وطيران · 2022',
        eps: 'ساعتان ١١ د',
        badge: 'أكشن',
        desc: 'الطيار الأسطوري مافريك يعود لتدريب نخبة من طياري المقاتلات في مهمة مستحيلة.',
    },
    {
        t: 'John Wick: Chapter 4',
        cat: 'أفلام',
        p: 'riyadh-night',
        poster: 'https://m.media-amazon.com/images/M/MV5BY2Q2ZmI5ZjUtNWVhMC00YzJkLTlmYjMtY2RmZDhkNzEzYjZhXkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'فيلم · أكشن وإثارة · 2023',
        eps: 'ساعتان ٤٩ د',
        desc: 'جون ويك يواجه أخطر تحالف دولي لاستعادة حريته في معركة أخيرة.',
    },
    {
        t: 'طاش ما طاش',
        cat: 'مسلسلات',
        p: 'poster-drama',
        poster: 'https://m.media-amazon.com/images/M/MV5BYzMzMWMyMzQtNDk2OS00ZTY5LTkwNDctMGFhYmRiNGFlYzMzXkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'كوميدي · كلاسيك',
        eps: '١٨ موسم',
        desc: 'الثنائي الشهير ناصر القصبي وعبدالله السدحان بمواقف اجتماعية ساخرة لا تُنسى.',
    },
    {
        t: 'سكة سفر',
        cat: 'مسلسلات',
        p: 'driving',
        poster: 'https://m.media-amazon.com/images/M/MV5BYjA1ZGI1NzgtYTA1YS00M2U1LTkzOTMtZjUxNWM2ZGE2ZGNkXkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'مغامرة · كوميدي',
        eps: '٣ مواسم',
        desc: 'ثلاثة إخوة يواجهون مواقف ومقالب لا تنتهي في محطة سفر على الطريق السريع.',
    },
    {
        t: 'Oppenheimer',
        cat: 'أفلام',
        p: 'kafd',
        poster: 'https://m.media-amazon.com/images/M/MV5BN2JkMDc5MGQtZjg3YS00NmFiLWIyZmQtZTJmNTM5MjVmYTQ4XkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'فيلم · دراما وتاريخ · 2023',
        eps: '٣ ساعات',
        desc: 'القصة الحقيقية للعالم روبرت أوبنهايمر وصناعة القنبلة الذرية.',
    },
    {
        t: 'الهيبة',
        cat: 'مسلسلات',
        p: 'hegra2',
        poster: 'https://m.media-amazon.com/images/M/MV5BOGY0ZDc4MTAtYzA4YS00M2I2LWEzNTgtNmViMTQzMzgxNzg0XkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'دراما · أكشن',
        eps: '٥ مواسم',
        desc: 'جبل شيخ الجبل وصراعات العائلات والنفوذ في قرية الهيبة.',
    },
    {
        t: 'Squid Game',
        cat: 'مسلسلات',
        p: 'gaming-setup',
        poster: 'https://m.media-amazon.com/images/M/MV5BMDcxYjg1OTctYmUxZi00ZjhjLWIwNTMtNmI2M2Y4OTU1YWU2XkEyXkFqcGc@._V1_UX600_.jpg',
        meta: 'إثارة · دراما',
        eps: 'موسمان',
        desc: 'مئات المتسابقين يخوضون ألعاب طفولة قاتلة للفوز بجائزة مالية ضخمة.',
    },
];

const SH_LIVE = [
    { n: 'MBC 1', c: '#c8102e', p: 'أخبار المساء' }, { n: 'MBC 2', c: '#1e3a8a', p: 'فيلم الليلة' }, { n: 'MBC 3', c: '#f59e0b', p: 'أطفال' },
    { n: 'SBC', c: '#0f766e', p: 'برنامج الصباح' }, { n: 'SSC 1', c: '#7c3aed', p: 'دوري روشن' }, { n: 'العربية', c: '#b91c1c', p: 'أخبار' },
    { n: 'MBC Action', c: '#111827', p: 'أكشن' }, { n: 'MBC Drama', c: '#be185d', p: 'دراما' }, { n: 'MBC Masr', c: '#0e7490', p: 'مسلسلات' },
];

export const ShahidApp: React.FC<P> = () => {
    const [sel, setSel] = useState<ShItem | null>(null);
    const [chip, setChip] = useState('الكل');
    const [live, setLive] = useState<typeof SH_LIVE[number] | null>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [q, setQ] = useState('');
    const toast = useToast();

    const imgOf = (it: ShItem) => it.poster || ph(it.p);

    const filtered = useMemo(() => {
        const s = q.trim().toLowerCase();
        return SH_ITEMS.filter(it => {
            if (chip !== 'الكل' && chip !== 'قنوات مباشرة' && it.cat !== chip) return false;
            if (s && !it.t.toLowerCase().includes(s) && !it.meta.toLowerCase().includes(s) && !it.desc.toLowerCase().includes(s)) return false;
            return true;
        });
    }, [chip, q]);

    const heroItem = filtered[0] || SH_ITEMS[0];

    if (live) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-sh sh-live">
                <div className="sh-player"><img src={ph('sport-stadium')} alt="" /><button className="sh-pclose" onClick={() => setLive(null)} aria-label="إغلاق"><Ico n="chev-r" s={20} /></button><span className="sh-plive"><i /> مباشر</span><div className="sh-ptv"><b style={{ background: live.c }}>{live.n}</b><span>يُبث الآن</span></div></div>
                <div className="ap2-body">
                    <div className="sh-liveinfo"><b>{live.n} <span className="sh-plive2"><i /> مباشر</span></b><p>{live.p} · بث مباشر بجودة HD</p></div>
                    <div className="sh-sec">القنوات المباشرة</div>
                    <div className="sh-livegrid">{SH_LIVE.map(l => <button key={l.n} className={`sh-chtile${l.n === live.n ? ' on' : ''}`} onClick={() => setLive(l)}><b style={{ background: l.c }}>{l.n}</b><small>{l.p}</small></button>)}</div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-sh">
            <header className="sh-hd">
                <span className="sh-logo">شاهد<span className="sh-logo-dot" /></span>
                <span className="sh-vip">VIP</span>
                <span className="ap1-head-tools">
                    <button className="ap1-icbtn sh-ic" aria-label="بحث" onClick={() => setSearchOpen(v => !v)}><Ico n="search" s={21} /></button>
                    <button className="ap1-icbtn sh-ic" aria-label="حسابي" onClick={() => toast.show('أبو سعد · شاهد VIP')}><Ico n="person" s={21} /></button>
                </span>
            </header>
            {searchOpen && (
                <div className="sh-searchbar">
                    <Ico n="search" s={15} />
                    <input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن فيلم أو مسلسل..." aria-label="بحث في شاهد" dir="auto" />
                    {q && <button onClick={() => setQ('')}>×</button>}
                </div>
            )}
            <div className="ap1-chips">
                {['الكل', 'أفلام', 'مسلسلات', 'برامج', 'رياضة', 'أطفال', 'قنوات مباشرة'].map(c => (
                    <button key={c} className={`ap1-chip${chip === c ? ' is-on' : ''}`} onClick={() => setChip(c)}>{c}</button>
                ))}
            </div>
            <div className="ap2-body">
                {chip === 'قنوات مباشرة' ? (
                    <>
                        <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">قنوات مباشرة</b><span className="ap2-sub">MBC · SSC · SBC</span></div>
                        <div className="sh-livegrid">{SH_LIVE.map(l => <button key={l.n} className="sh-chtile" onClick={() => setLive(l)}><b style={{ background: l.c }}>{l.n}<em className="sh-live-dot"><i /> مباشر</em></b><small>{l.p}</small></button>)}</div>
                    </>
                ) : (
                    <>
                        <div className="sh-hero ap2-cover" onClick={() => setSel(heroItem)}>
                            <img src={imgOf(heroItem)} alt={heroItem.t} />
                            <div className="sh-hero-info">
                                <em className="sh-new">{heroItem.badge || 'حصري · VIP'}</em>
                                <b>{heroItem.t}</b>
                                <p>{heroItem.desc}</p>
                                <button className="ap2-pill sh-watch" onClick={(e) => { e.stopPropagation(); toast.show('جاري تشغيل ' + heroItem.t); }}>
                                    <Ico n="play" s={15} filled /><span>شاهد الآن</span>
                                </button>
                            </div>
                        </div>
                        <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">{chip === 'الكل' ? 'الأكثر مشاهدة' : chip}</b><span className="ap2-sub">{filtered.length} عمل</span></div>
                        <div className="ap2-hrow">
                            {filtered.map(it => (
                                <button key={it.t} className="ap2-thumb" onClick={() => setSel(it)}>
                                    <span className="ap2-thumb-img"><img src={imgOf(it)} alt={it.t} /><em className="ap2-thumb-dur">{it.eps}</em></span>
                                    <b>{it.t}</b>
                                    <small>{it.meta}</small>
                                </button>
                            ))}
                        </div>
                        <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">قنوات مباشرة</b><span className="ap2-sub">MBC · SSC · SBC</span></div>
                        <div className="sh-livegrid">{SH_LIVE.slice(0, 6).map(l => <button key={l.n} className="sh-chtile" onClick={() => setLive(l)}><b style={{ background: l.c }}>{l.n}<em className="sh-live-dot"><i /> مباشر</em></b><small>{l.p}</small></button>)}</div>
                        <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">أفلام عالمية وعربية</b></div>
                        <div className="ap2-hrow">
                            {SH_ITEMS.filter(x => x.cat === 'أفلام' || x.cat === 'مسلسلات').map(it => (
                                <button key={it.t} className="ap2-thumb" onClick={() => setSel(it)}>
                                    <span className="ap2-thumb-img"><img src={imgOf(it)} alt={it.t} /><em className="ap2-thumb-dur">{it.eps}</em></span>
                                    <b>{it.t}</b>
                                    <small>{it.meta}</small>
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>
            <P1TabBar dark items={[{ k: 'h', l: 'الرئيسية', icon: 'home' }, { k: 'live', l: 'مباشر', icon: 'live' }, { k: 'hd', l: 'شاهد VIP', icon: 'star' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value="h" onChange={(k) => k === 'live' ? setLive(SH_LIVE[0]) : toast.show(k === 'hd' ? 'شاهد VIP — ٣٠ يوم مجاناً' : 'حسابي')} />
            {sel && (
                <P1Sheet onClose={() => setSel(null)} className="dark sh-sheet">
                    <div className="nf-sheet-hero"><img src={imgOf(sel)} alt={sel.t} /><button className="nf-sheet-x" aria-label="إغلاق" onClick={() => setSel(null)}><Ico n="x" s={16} /></button><div className="nf-sheet-xt"><b>{sel.t}</b><div className="nf-sheet-btns"><button className="nf-play" onClick={() => { toast.show('جاري تشغيل ' + sel.t); setSel(null); }}><Ico n="play" s={17} filled /> شاهد</button></div></div></div>
                    <div className="nf-sheet-body"><div className="nf-sheet-meta"><span className="sh-new2">حصري</span><span>{sel.meta}</span><span className="nf-hd-badge">HD</span></div><p>{sel.desc}</p><small className="nf-cast">{sel.eps} · تصنيف +12</small><div className="nf-sec">حلقات مختارة</div>{[1, 2, 3].map(n => <div key={n} className="nf-ep"><span>{n}</span><div><b>الحلقة {n}</b><small>٣٨ د</small></div><Ico n="play" s={16} /></div>)}</div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   4) Prime Video
   ===================================================================== */
const PV_ITEMS = [
    { t: 'العميل الأخير', p: 'poster-drama', meta: 'فيلم · 2026', desc: 'عميل سابق يعود لعالم الجاسوسية في الرياض.' },
    { t: 'صحراء', p: 'poster-desert', meta: 'مسلسل · موسم 1', desc: 'قافلة في الربع الخالي بعد العاصفة.' },
    { t: 'حارس الرياض', p: 'riyadh-night', meta: 'فيلم · 2025', desc: 'حارس ليلي يواجه مؤامرة.' },
    { t: 'سباق', p: 'sport-stadium', meta: 'فيلم · 2026', desc: 'لاعب يطارد حلمه.' },
    { t: 'وادي العلا', p: 'alula', meta: 'وثائقي', desc: 'سحر العلا من السماء.' },
    { t: 'المرفأ', p: 'jeddah2', meta: 'مسلسل · 8 حلقات', desc: 'دراما عائلية على ساحل جدة.' },
    { t: 'كهوف', p: 'hegra2', meta: 'مغامرة', desc: 'فريق آثار يكتشف كهفاً قديماً.' },
    { t: 'كواليس', p: 'gaming-setup', meta: 'وثائقي', desc: 'عن صناعة البث والألعاب.' },
    { t: 'الطريق 40', p: 'kafd', meta: 'فيلم', desc: 'رحلة على طريق الرياض–الدمام.' },
    { t: 'ورد', p: 'taif', meta: 'وثائقي', desc: 'ورد الطائف في موسم القطاف.' },
];
const PV_CHANNELS = [{ n: 'beIN', c: '#6d1b7b' }, { n: 'MBC+', c: '#c8102e' }, { n: 'SSC', c: '#7c3aed' }, { n: 'OSN', c: '#0f172a' }];
export const PrimeVideoApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [sel, setSel] = useState<typeof PV_ITEMS[number] | null>(null);
    const toast = useToast();
    return (
        <div className="aspv-page ap1 dark ap2 ap2-pv">
            <header className="pv-hd"><span className="pv-logo">prime<em>video</em><i /></span><span className="ap1-head-tools"><button className="ap1-icbtn pv-ic" aria-label="بحث" onClick={() => toast.show('ابحث في Prime Video')}><Ico n="search" s={21} /></button><button className="ap1-icbtn pv-ic" aria-label="حساب" onClick={() => setTab('profile')}><Ico n="person" s={21} /></button></span></header>
            {tab === 'home' && (<>
                <div className="pv-hero">
                    <img src={ph(PV_ITEMS[0].p)} alt="" />
                    <div className="pv-hero-shade" />
                    <div className="pv-hero-info"><em>Prime Original</em><b>العميل الأخير</b><small>2026 · فيلم · +16 · 1 س 52 د</small><p>عميل سابق يعود لعالم الجاسوسية في الرياض.</p><div className="pv-btns"><button className="pv-play" onClick={() => toast.show('جاري التشغيل…')}><Ico n="play" s={17} filled /> تشغيل</button><button className="pv-add" onClick={() => toast.show('أُضيف إلى قائمتي')}><Ico n="plus" s={17} /> قائمتي</button></div></div>
                </div>
                <div className="pv-chips"><span className="ap1-chip is-on">مميز لك</span><span className="ap1-chip">فيلم عربي</span><span className="ap1-chip">مسلسلات</span><span className="ap1-chip">الأكثر مشاهدة</span></div>
                <div className="ap2-hrow">{PV_ITEMS.map(it => <button key={it.t} className="ap2-thumb" onClick={() => setSel(it)}><span className="ap2-thumb-img"><img src={ph(it.p)} alt="" /><em className="ap2-thumb-dur">Included</em></span><b>{it.t}</b><small>{it.meta}</small></button>)}</div>
                <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">اشترك في القنوات</b><span className="ap2-sub">عرض الكل</span></div>
                <div className="ap2-hrow">{PV_CHANNELS.map(c => <button key={c.n} className="pv-chcard" onClick={() => toast.show('قناة ' + c.n + ' · 19 ر.س/شهر')}><b style={{ background: c.c }}>{c.n}</b><small>19 ر.س/شهر · تجربة مجانية</small></button>)}</div>
            </>)}
            {tab === 'live' && <div className="ap2-body"><div className="pv-chips" style={{ paddingTop: 10 }}><span className="ap1-chip is-on">قنوات مباشرة</span></div><div className="sh-livegrid">{PV_CHANNELS.map(c => <button key={c.n} className="sh-chtile" onClick={() => toast.show('بث مباشر · ' + c.n)}><b style={{ background: c.c }}>{c.n}<em className="sh-live-dot"><i /> مباشر</em></b><small>بث مباشر</small></button>)}</div><div className="nf-sec">يُعرض الآن</div>{PV_ITEMS.slice(0, 4).map(it => <div key={it.t} className="nf-ep" onClick={() => setSel(it)}><span><img src={ph(it.p)} alt="" style={{ width: 44, height: 44, borderRadius: 6, objectFit: 'cover' }} /></span><div><b>{it.t}</b><small>{it.meta}</small></div><Ico n="play" s={16} /></div>)}</div>}
            {tab === 'downloads' && <div className="ap2-body"><div className="ap2-empty"><Ico n="download" s={30} /><b>لا توجد تنزيلات</b><p>نزّل الأفلام والمسلسلات لمشاهدتها بدون إنترنت.</p><button className="ap2-pill" onClick={() => setTab('home')}>تصفّح</button></div></div>}
            {tab === 'profile' && <div className="ap2-body"><div className="yt-you"><P1Avatar name="أ" from="#00a8e1" to="#003d5c" size={54} /><div><b>أبو سعد</b><small>عضوية Prime</small></div></div>{[['bookmark', 'قائمتي'], ['download', 'التنزيلات'], ['user-plus', 'ملفات الشخصية'], ['settings', 'الإعدادات'], ['info', 'مساعدة']].map(([i, t]) => <button key={t} className="yt-yourow" onClick={() => toast.show(t)}><span><Ico n={i} s={19} /></span>{t}<Ico n="chev-l" s={16} className="ap1-chevr" /></button>)}</div>}
            <P1TabBar dark items={[{ k: 'home', l: 'الرئيسية', icon: 'home' }, { k: 'live', l: 'مباشر', icon: 'live' }, { k: 'downloads', l: 'تنزيلات', icon: 'download' }, { k: 'profile', l: 'حسابي', icon: 'person' }]} value={tab} onChange={setTab} />
            {sel && (
                <P1Sheet onClose={() => setSel(null)} className="dark pv-sheet">
                    <div className="nf-sheet-hero"><img src={ph(sel.p)} alt="" /><button className="nf-sheet-x" aria-label="إغلاق" onClick={() => setSel(null)}><Ico n="x" s={16} /></button><div className="nf-sheet-xt"><b>{sel.t}</b><div className="nf-sheet-btns"><button className="pv-play" onClick={() => { toast.show('جاري التشغيل…'); setSel(null); }}><Ico n="play" s={17} filled /> تشغيل</button></div></div></div>
                    <div className="nf-sheet-body"><div className="nf-sheet-meta"><span className="pv-inc">Included with Prime</span><span>{sel.meta}</span></div><p>{sel.desc}</p><small className="nf-cast">تصنيف +16 · جودة 4K HDR</small></div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   5) Twitch
   ===================================================================== */
const TW_LIVE = [
    { n: 'iABS', g: 'Grand Theft Auto V', t: 'MT RP — محيا العسكري 🚔', v: '12.4K', p: 'gaming-setup', c: '#f59e0b', tag: 'عربي' },
    { n: 'iMSA3Dq', g: 'Just Chatting', t: 'سوالف مع الشات ☕', v: '3.2K', p: 'poster-city', c: '#0ea5e9', tag: 'عربي' },
    { n: 'inormal', g: 'Grand Theft Auto V', t: 'مود البث الليلة', v: '1.8K', p: 'riyadh-night', c: '#f59e0b', tag: '' },
    { n: 'yousef1098', g: 'Counter-Strike 2', t: 'رنكد مع الشلة', v: '940', p: 'poster-cinema', c: '#6d28d9', tag: '' },
    { n: 'ireim', g: 'EA Sports FC 26', t: 'دوري روشن 🎮', v: '720', p: 'sport-stadium', c: '#22c55e', tag: '' },
    { n: 'shaddoh', g: 'Just Chatting', t: 'قهوة وسوالف', v: '510', p: 'coffee', c: '#ef4444', tag: '' },
];
const TW_CATS = [{ n: 'Grand Theft Auto V', v: '24.8K مشاهد', p: 'poster-city' }, { n: 'Just Chatting', v: '18.2K', p: 'coffee' }, { n: 'Counter-Strike 2', v: '9.4K', p: 'gaming-setup' }, { n: 'EA Sports FC 26', v: '6.1K', p: 'sport-stadium' }, { n: 'GTA RP', v: '4.2K', p: 'riyadh-night' }, { n: 'Fortnite', v: '3.8K', p: 'boulevard' }];
export const TwitchApp: React.FC<P> = () => {
    const [tab, setTab] = useState('follow');
    const [sel, setSel] = useState<typeof TW_LIVE[number] | null>(null);
    const toast = useToast();
    if (sel) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-tw tw-watch">
                <div className="tw-player"><img src={ph(sel.p)} alt="" /><button className="sh-pclose" onClick={() => setSel(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button><span className="sh-plive"><i /> مباشر</span><div className="tw-plive"><b>{sel.v} يشاهدون</b><em>{sel.g}</em></div></div>
                <div className="tw-wstreamer"><P1Avatar name={sel.n.slice(0, 1)} from={sel.c} to="#111827" size={42} /><div><b>{sel.n}</b><small>{sel.t}</small></div><button className="ap2-pill" onClick={() => toast.show('تتابع ' + sel.n)}>متابعة</button></div>
                <div className="tw-chat">
                    {[['inormal', 'كفو يا وحش 🔥'], ['yousef1098', 'أفضل RP بالتاريخ 😂'], ['maryamqa', 'داخلين كلنا 👑'], ['shaddoh', 'المنارة؟'], ['sipdai', 'الصوت واضح 👌']].map(([u, t]) => (
                        <div key={u}><b style={{ color: '#a78bfa' }}>{u}</b><span>{t}</span></div>
                    ))}
                </div>
                <div className="tw-chatbox"><input placeholder="أرسل رسالة" aria-label="أرسل رسالة" /><button aria-label="إرسال" onClick={() => toast.show('أُرسلت الرسالة')}><Ico n="send" s={17} /></button></div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-tw">
            <header className="tw-hd"><P1Avatar name="أ" from="#9146ff" to="#4c1d95" size={32} /><span className="tw-tabs"><button className={tab === 'follow' ? 'on' : ''} onClick={() => setTab('follow')}>متابَع</button><button className={tab === 'browse' ? 'on' : ''} onClick={() => setTab('browse')}>تصفّح</button></span><button aria-label="بحث" onClick={() => toast.show('ابحث عن بثوث Twitch')}><Ico n="search" s={21} /></button><button aria-label="إشعارات" onClick={() => toast.show('iABS بدأ البث المباشر!')}><Ico n="bell" s={21} /></button></header>
            <div className="ap2-body">
                <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">{tab === 'follow' ? 'القنوات المباشرة' : 'الفئات'}</b><span className="ap2-sub">حسب المتابعين</span></div>
                {tab === 'follow' ? (
                    <div className="tw-grid">{TW_LIVE.map(s => (
                        <button key={s.n} className="tw-card" onClick={() => setSel(s)}>
                            <span className="tw-thumb"><img src={ph(s.p)} alt="" /><em className="tw-live"><i /> مباشر</em><b className="tw-viewers">{s.v}</b></span>
                            <div className="tw-cinfo"><P1Avatar name={s.n.slice(0, 1)} from={s.c} to="#111827" size={32} /><div><b>{s.n}</b><small>{s.g}</small><small className="tw-ttl">{s.t}</small></div></div>
                        </button>
                    ))}</div>
                ) : (
                    <div className="tw-grid">{[...TW_CATS, ...TW_CATS.slice(0, 2)].map((c, i) => (
                        <button key={i} className="tw-card" onClick={() => toast.show('فئة ' + c.n)}><span className="tw-thumb"><img src={ph(c.p)} alt="" /><b className="tw-viewers">{c.v}</b></span><div className="tw-ccat"><b>{c.n}</b></div></button>
                    ))}</div>
                )}
                <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">مقترح لك</b></div>
                <div className="ap2-hrow">{TW_LIVE.slice(2).map(s => <button key={s.n} className="ap2-thumb" onClick={() => setSel(s)}><span className="ap2-thumb-img"><img src={ph(s.p)} alt="" /><em className="tw-live"><i /> مباشر</em></span><b>{s.n}</b><small>{s.g} · {s.v}</small></button>)}</div>
            </div>
            <P1TabBar dark items={[{ k: 'a', l: 'الرئيسية', icon: 'home' }, { k: 'b', l: 'متابَع', icon: 'heart' }, { k: 'c', l: 'تصفّح', icon: 'compass' }, { k: 'd', l: 'الملف', icon: 'person' }]} value={tab === 'follow' ? 'b' : 'c'} onChange={(k) => k === 'b' ? setTab('follow') : k === 'c' ? setTab('browse') : toast.show('Twitch')} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};

/* =====================================================================
   6) Kick
   ===================================================================== */
const KICK_LIVE = [
    { rank: 1, n: 'iABS', t: 'MT RP — GTA V | محيا القحطاني 🚔', g: 'Grand Theft Auto V', v: '24.8K', p: 'gaming-setup', c: '#f59e0b', ar: 'SA', title: 'ملك القبول والاستمرارية 👑' },
    { rank: 2, n: 'iMSA3Dq', t: 'RP مع الشلة + سوالف', g: 'Grand Theft Auto V', v: '8.2K', p: 'poster-city', c: '#0ea5e9', ar: 'SA', title: 'ستريمر كيك' },
    { rank: 3, n: 'xqc', t: 'Variety gaming', g: 'Just Chatting', v: '62K', p: 'poster-cinema', c: '#6366f1', ar: 'US', title: '' },
    { rank: 4, n: 'inormal', t: 'مود بث iABS', g: 'Grand Theft Auto V', v: '4.1K', p: 'riyadh-night', c: '#f59e0b', ar: 'SA', title: '' },
    { rank: 5, n: 'kaicenat', t: 'IRL stream', g: 'IRL', v: '41K', p: 'boulevard', c: '#ef4444', ar: 'US', title: '' },
    { rank: 6, n: 'yousef1098', t: 'CS2 ranked', g: 'Counter-Strike 2', v: '2.2K', p: 'poster-desert', c: '#6d28d9', ar: 'SA', title: '' },
];
const KICK_CATS = [{ n: 'Grand Theft Auto V', v: '45.2K', p: 'poster-city' }, { n: 'Just Chatting', v: '38.9K', p: 'coffee' }, { n: 'IRL', v: '21.4K', p: 'boulevard' }, { n: 'Counter-Strike 2', v: '18.1K', p: 'gaming-setup' }, { n: 'Slots & Casino', v: '12.6K', p: 'poster-cinema' }, { n: 'EA Sports FC 26', v: '9.8K', p: 'sport-stadium' }];
export const KickApp: React.FC<P> = () => {
    const [tab, setTab] = useState('home');
    const [sel, setSel] = useState<typeof KICK_LIVE[number] | null>(null);
    const toast = useToast();
    if (sel) {
        return (
            <div className="aspv-page ap1 dark ap2 ap2-kt kt-watch">
                <div className="tw-player"><img src={ph(sel.p)} alt="" /><button className="sh-pclose" onClick={() => setSel(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button><span className="sh-plive"><i /> مباشر</span><div className="tw-plive"><b>{sel.v} يشاهدون</b><em>{sel.g}</em></div></div>
                <div className="tw-wstreamer"><P1Avatar name={sel.n.slice(0, 1)} from={sel.c} to="#111827" size={42} /><div><b>{sel.n} <em className="kt-flag">{sel.ar}</em></b><small>{sel.t}</small></div><button className="kt-follow" onClick={() => toast.show('تتابع ' + sel.n + ' على Kick')}>متابعة</button></div>
                <div className="kt-chat">
                    {[['iMSA3Dq', 'أخوي 👑🔥'], ['inormal', 'البث ولا أروع'], ['yousef1098', 'محيا العسكري داخل 🚔'], ['ireim', 'كمنجه وين رايح؟ 😂'], ['maryamqa', '#StayOne'], ['shaddoh', '24.8K مشاهد 🚀']].map(([u, t]) => (
                        <div key={u}><b>{u}</b><span>{t}</span></div>
                    ))}
                </div>
                <div className="kt-chatbox"><input placeholder="أرسل رسالة إلى الشات" aria-label="أرسل رسالة" /><button aria-label="إرسال" onClick={() => toast.show('أُرسلت الرسالة')}><Ico n="send" s={17} /></button></div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }
    return (
        <div className="aspv-page ap1 dark ap2 ap2-kt">
            <header className="kt-hd"><span className="kt-logo">KICK</span><span className="kt-tabs"><button className={tab === 'home' ? 'on' : ''} onClick={() => setTab('home')}>الرائج</button><button className={tab === 'follow' ? 'on' : ''} onClick={() => setTab('follow')}>أتابع</button><button className={tab === 'cats' ? 'on' : ''} onClick={() => setTab('cats')}>فئات</button></span><button aria-label="بحث" onClick={() => toast.show('ابحث عن قناة أو فئة')}><Ico n="search" s={21} /></button></header>
            {tab === 'home' && (<>
                <div className="ap2-body">
                    <div className="kt-feature" onClick={() => setSel(KICK_LIVE[0])}>
                        <img src={ph('gaming-setup')} alt="" />
                        <div className="kt-fshade" />
                        <div className="kt-finfo"><span className="sh-plive"><i /> مباشر</span><b>iABS 👑</b><p>{KICK_LIVE[0].t}</p><small>{KICK_LIVE[0].g} · <strong>{KICK_LIVE[0].v}</strong> يشاهدون</small></div>
                        <span className="kt-fplay"><Ico n="play" s={22} filled /></span>
                    </div>
                    <div className="ap2-rowbetween ap2-pad kt-mt"><b className="ap2-h2">أعلى البثوث</b><span className="ap2-sub">عرض الكل</span></div>
                    <div className="ap2-hrow">{KICK_LIVE.slice(1, 6).map(s => <button key={s.n} className="ap2-thumb" onClick={() => setSel(s)}><span className="ap2-thumb-img"><img src={ph(s.p)} alt="" /><em className="tw-live"><i /> مباشر</em><em className="ap2-thumb-dur kt-viewers">{s.v}</em></span><b>{s.n}</b><small>{s.g}</small></button>)}</div>
                    <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">أعلى الفئات</b></div>
                    <div className="ap2-hrow">{KICK_CATS.map(c => <button key={c.n} className="kt-cat" onClick={() => toast.show(c.n)}><span><img src={ph(c.p)} alt="" /></span><b>{c.n}</b><small>{c.v} مشاهد</small></button>)}</div>
                    <div className="ap2-rowbetween ap2-pad"><b className="ap2-h2">ترتيب السعودية</b></div>
                    <div className="kt-rank">{KICK_LIVE.filter(s => s.ar === 'SA').map(s => (
                        <button key={s.n} className="kt-rankrow" onClick={() => setSel(s)}>
                            <span className="kt-rnum">{s.rank}</span><P1Avatar name={s.n.slice(0, 1)} from={s.c} to="#111827" size={42} />
                            <div><b>{s.n}</b><small>{s.t}</small></div><span className="kt-rv"><i className="ap2-live-dot" />{s.v}</span>
                        </button>
                    ))}</div>
                </div>
            </>)}
            {tab === 'follow' && <div className="ap2-body"><div className="ap2-empty"><Ico n="heart" s={30} /><b>القنوات التي تتابعها</b><p>iABS · iMSA3Dq · inormal — كلهم مباشرون الآن</p></div>{KICK_LIVE.filter(s => ['iABS', 'iMSA3Dq', 'inormal'].includes(s.n)).map(s => <button key={s.n} className="kt-rankrow" onClick={() => setSel(s)}><P1Avatar name={s.n.slice(0, 1)} from={s.c} to="#111827" size={42} /><div><b>{s.n}</b><small>{s.t}</small></div><span className="kt-rv"><i className="ap2-live-dot" />{s.v}</span></button>)}</div>}
            {tab === 'cats' && <div className="ap2-body"><div className="kt-catgrid">{KICK_CATS.map(c => <button key={c.n} className="kt-catcard ap2-cover" onClick={() => toast.show(c.n)}><img src={ph(c.p)} alt="" /><b>{c.n}</b><small>{c.v} مشاهد</small></button>)}</div></div>}
            <P1TabBar dark items={[{ k: 'home', l: 'الرائج', icon: 'home' }, { k: 'follow', l: 'أتابع', icon: 'heart' }, { k: 'cats', l: 'فئات', icon: 'grid' }, { k: 'me', l: 'حسابي', icon: 'person' }]} value={tab} onChange={(k) => k === 'me' ? toast.show('iABS 👑 · 124K متابع') : setTab(k)} />
            <P1Toast msg={toast.msg} />
        </div>
    );
};
