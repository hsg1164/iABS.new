import React, { useEffect, useMemo, useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Sheet, useToast, useNow, rFmt, ph } from './P1Kit';
import './page1-media2.css';

/* =====================================================================
   STOCKS — الأسهم: تاسي، قائمة المتابعة، أخبار السوق، بحث
   ===================================================================== */
type Stock = { id: string; sym: string; n: string; price: number; chg: number; seed: number; sector: string; mcap: string; pe: string; vol: string; div: string; high: number; low: number };
const STOCKS: Stock[] = [
    { id: 'aramco', sym: '2222', n: 'أرامكو السعودية', price: 28.45, chg: 1.2, seed: 1, sector: 'الطاقة', mcap: '6.85 تريليون ر.س', pe: '15.8', vol: '142.3 م', div: '4.2%', high: 28.72, low: 28.01 },
    { id: 'rajhi', sym: '1120', n: 'مصرف الراجحي', price: 96.8, chg: 0.65, seed: 2, sector: 'البنوك', mcap: '241.8 مليار ر.س', pe: '19.4', vol: '38.1 م', div: '3.1%', high: 97.35, low: 95.9 },
    { id: 'sabic', sym: '2010', n: 'سابك', price: 71.2, chg: -0.4, seed: 3, sector: 'البتروكيماويات', mcap: '213.6 مليار ر.س', pe: '26.2', vol: '21.7 م', div: '2.4%', high: 71.9, low: 70.8 },
    { id: 'stc', sym: '7010', n: 'stc', price: 43.15, chg: 0.9, seed: 4, sector: 'الاتصالات', mcap: '215.8 مليار ر.س', pe: '16.9', vol: '19.4 م', div: '5.6%', high: 43.4, low: 42.6 },
    { id: 'maaden', sym: '1211', n: 'معادن', price: 48.9, chg: 1.6, seed: 5, sector: 'التعدين', mcap: '180.4 مليار ر.س', pe: '31.5', vol: '27.9 م', div: '1.1%', high: 49.3, low: 48.0 },
    { id: 'albilad', sym: '1140', n: 'بنك البلاد', price: 38.9, chg: 1.0, seed: 6, sector: 'البنوك', mcap: '58.4 مليار ر.س', pe: '14.2', vol: '16.3 م', div: '2.9%', high: 39.2, low: 38.3 },
    { id: 'alahli', sym: '1180', n: 'مصرف الإنماء', price: 27.55, chg: 0.2, seed: 7, sector: 'البنوك', mcap: '55.1 مليار ر.س', pe: '13.8', vol: '18.6 م', div: '3.4%', high: 27.8, low: 27.3 },
    { id: 'habib', sym: '4013', n: 'مجموعة د. سليمان الحبيب', price: 248.6, chg: -0.3, seed: 8, sector: 'الرعاية الصحية', mcap: '87.2 مليار ر.س', pe: '35.7', vol: '4.2 م', div: '1.3%', high: 251.0, low: 247.2 },
    { id: 'acwa', sym: '2082', n: 'أكوا باور', price: 312.4, chg: 2.1, seed: 9, sector: 'المرافق', mcap: '114.5 مليار ر.س', pe: '28.3', vol: '6.8 م', div: '0.9%', high: 315.0, low: 305.2 },
    { id: 'mobily', sym: '7020', n: 'موبايلي', price: 62.3, chg: 0.4, seed: 10, sector: 'الاتصالات', mcap: '47.9 مليار ر.س', pe: '17.1', vol: '9.2 م', div: '4.8%', high: 62.7, low: 61.8 },
    { id: 'kayan', sym: '2350', n: 'كيان السعودية', price: 11.24, chg: -0.6, seed: 11, sector: 'البتروكيماويات', mcap: '16.9 مليار ر.س', pe: '—', vol: '33.4 م', div: '—', high: 11.4, low: 11.1 },
    { id: 'arakan', sym: '4300', n: 'دار الأركان', price: 18.72, chg: -1.1, seed: 12, sector: 'العقار', mcap: '20.2 مليار ر.س', pe: '12.6', vol: '29.7 م', div: '2.2%', high: 19.05, low: 18.55 },
];
const RANGES = [{ k: '1D', l: 'يوم', v: 0.84, seed: 1, trend: 0.02 }, { k: '1W', l: 'أسبوع', v: 1.92, seed: 2, trend: 0.06 }, { k: '1M', l: 'شهر', v: 3.45, seed: 3, trend: 0.1 }, { k: '3M', l: '3 أشهر', v: -1.12, seed: 4, trend: -0.04 }, { k: '1Y', l: 'سنة', v: 12.8, seed: 5, trend: 0.18 }, { k: '5Y', l: '5 سنوات', v: 38.4, seed: 6, trend: 0.32 }];
const genSeries = (seed: number, trend: number, n = 42) => Array.from({ length: n }, (_, i) => 100 + trend * i + Math.sin(i * 0.65 + seed) * 3.2 + Math.sin(i * 1.7 + seed * 2.3) * 1.1 + Math.cos(i * 0.32 + seed) * 1.6);
const makePath = (vals: number[], w: number, h: number, pad = 5) => {
    const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
    return vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${(i / (vals.length - 1) * w).toFixed(1)} ${(pad + (1 - (v - min) / span) * (h - pad * 2)).toFixed(1)}`).join(' ');
};
const num = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const chgTxt = (c: number) => `${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}%`;

const Spark: React.FC<{ seed: number; up: boolean; w?: number; h?: number }> = ({ seed, up, w = 46, h = 22 }) => {
    const d = useMemo(() => makePath(genSeries(seed, up ? 0.22 : -0.22, 16), w, h, 3), [seed, up, w, h]);
    return <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path d={d} fill="none" stroke={up ? '#30d158' : '#ff453a'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};
const AreaChart: React.FC<{ seed: number; trend: number; up: boolean; h?: number; id: string }> = ({ seed, trend, up, h = 120, id }) => {
    const W = 342;
    const vals = useMemo(() => genSeries(seed, trend, 46), [seed, trend]);
    const line = useMemo(() => makePath(vals, W, h, 8), [vals, h]);
    const area = `${line} L ${W} ${h} L 0 ${h} Z`;
    const col = up ? '#30d158' : '#ff453a';
    return (
        <svg width="100%" height={h} viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" className="ap1-stk-area" aria-hidden="true">
            <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col} stopOpacity="0.32" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
            <path d={area} fill={`url(#${id})`} />
            <path d={line} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
    );
};
const MKT_NEWS = [
    { t: 'تاسي يغلق مرتفعاً بدعم من البنوك والطاقة', s: 'الاقتصادية', time: 'قبل 25 دقيقة', f: 'kafd2', body: ['أغلق المؤشر العام للسوق السعودي (تاسي) جلسة اليوم مرتفعاً بنسبة 0.84% عند مستوى 11,248.32 نقطة، وسط تداولات بلغت قيمتها 5.4 مليار ريال.', 'وقاد قطاع البنوك الارتفاعات بدعم من مصرف الراجحي وبنك البلاد، فيما ساهم سهم أرامكو السعودية في دعم المؤشر بعد إعلانه عن توزيعات أرباح جديدة.', 'وقال محللون إن السوق يتجه لاستقبال أرباح الربع الرابع بإيجابية مع تحسن أسعار النفط واستمرار مشاريع الرؤية.'] },
    { t: 'أكوا باور تعلن عن مشروع طاقة شمسية جديد', s: 'أرقام', time: 'قبل ساعة', f: 'riyadh-night', body: ['أعلنت شركة أكوا باور عن توقيع اتفاقية لتطوير محطة طاقة شمسية جديدة بقدرة 2,000 ميجاوات في منطقة الرياض.', 'ومن المتوقع أن يبدأ الإنتاج التجاري خلال 18 شهراً، على أن تصل القدرة الإجمالية للمحطة إلى 3,600 ميجاوات.', 'وارتفع سهم الشركة بنسبة 2.1% عند 312.40 ريال في ختام الجلسة.'] },
    { t: 'أرامكو: توزيعات أرباح بقيمة 108 مليارات ريال', s: 'واس', time: 'قبل 3 ساعات', f: 'diriyah', body: ['أعلنت أرامكو السعودية توزيعات أرباح للربع الرابع بقيمة 27 مليار دولار، مؤكدة التزامها بسياسة التوزيع الأساسية للمساهمين.', 'وأشارت الشركة إلى أن التوزيعات ستكون متاحة للمساهمين المسجلين في تاريخ الاستحقاق.'] },
];
const StocksApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'watch' | 'news' | 'search'>('watch');
    const [range, setRange] = useState('1D');
    const [watch, setWatch] = useState<string[]>(['aramco', 'rajhi', 'stc', 'sabic', 'acwa', 'maaden', 'alahli', 'habib']);
    const [sel, setSel] = useState<Stock | null>(null);
    const [selRange, setSelRange] = useState('1D');
    const [q, setQ] = useState('');
    const [article, setArticle] = useState<typeof MKT_NEWS[number] | null>(null);
    const toast = useToast();
    const r = RANGES.find(x => x.k === range)!;
    const sr = RANGES.find(x => x.k === selRange)!;
    const watchStocks = STOCKS.filter(s => watch.includes(s.id));
    const searchRes = STOCKS.filter(s => (s.n + s.sym + s.sector).includes(q.trim()));
    const addWatch = (id: string) => { setWatch(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]); toast.show(watch.includes(id) ? 'تمت الإزالة من المتابعة' : 'تمت الإضافة إلى المتابعة'); };

    return (
        <div className="aspv-page ap1 dark ap1-stk">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <div><span className="ap1-date">{rFmt(now, { weekday: 'long', day: 'numeric', month: 'long' })}</span><h1 className="ap1-h1">الأسهم</h1></div>
                <div className="ap1-head-tools"><button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button><button className="ap1-icbtn" aria-label="المزيد" onClick={() => toast.show('القائمة محدثة حتى إغلاق اليوم')}><P1Icon n="more" s={21} /></button></div>
            </div>

            {tab === 'watch' && (
                <>
                    <div className="ap1-stk-index">
                        <div className="ap1-stk-indexhead"><div><b>المؤشر العام — تاسي</b><small>TASI · Tadawul All Share Index</small></div><span className={r.v >= 0 ? 'up' : 'down'}>{chgTxt(r.v)}</span></div>
                        <div className="ap1-stk-indexprice num ltr">11,248.32</div>
                        <small className="ap1-stk-indexchg num ltr" style={{ color: r.v >= 0 ? '#30d158' : '#ff453a' }}>{r.v >= 0 ? '+' : '−'}{Math.abs(Math.round(r.v * 11.248 * 10) / 10)} اليوم · {r.l}</small>
                        <AreaChart seed={r.seed} trend={r.trend} up={r.v >= 0} h={118} id="ap1StkIdx" />
                        <div className="ap1-stk-ranges">{RANGES.map(x => <button key={x.k} className={range === x.k ? 'is-on' : ''} onClick={() => setRange(x.k)}>{x.l}</button>)}</div>
                        <div className="ap1-stk-mktstats">
                            <div><small>قيمة التداول</small><b className="num">5.42 مليار</b></div>
                            <div><small>الأسهم المتداولة</small><b className="num">218.4 مليون</b></div>
                            <div><small>الصفقات</small><b className="num">412,850</b></div>
                        </div>
                    </div>

                    <div className="ap1-stk-sechead"><b>الأكثر نشاطاً</b><button onClick={() => setTab('search')}>بحث</button></div>
                    <div className="ap1-stk-actives">
                        {[...STOCKS].sort((a, b) => parseFloat(b.vol) - parseFloat(a.vol)).slice(0, 4).map(s => (
                            <button key={s.id} className="ap1-stk-activecard" onClick={() => { setSel(s); setSelRange('1D'); }}>
                                <span className="ap1-stk-sym" style={{ background: 'linear-gradient(135deg,#3a3a3c,#1c1c1e)' }}>{s.sym}</span>
                                <div><b>{s.n}</b><small className="num ltr">{num(s.price)} ر.س</small></div>
                                <em className={s.chg >= 0 ? 'up' : 'down'}>{chgTxt(s.chg)}</em>
                                <Spark seed={s.seed} up={s.chg >= 0} w={52} h={22} />
                            </button>
                        ))}
                    </div>

                    <div className="ap1-stk-sechead"><b>قائمة المتابعة</b><span className="num">{watchStocks.length} رمز</span></div>
                    <div className="ap1-stk-list">
                        {watchStocks.map(s => (
                            <button key={s.id} className="ap1-stk-row" onClick={() => { setSel(s); setSelRange('1D'); }}>
                                <span className="ap1-stk-logo">{s.n.slice(0, 1)}</span>
                                <div className="ap1-stk-rowmain"><b>{s.n}</b><small className="num ltr">{s.sym} · {s.sector}</small></div>
                                <Spark seed={s.seed} up={s.chg >= 0} />
                                <div className="ap1-stk-rowprice"><b className="num ltr">{num(s.price)}</b><em className={s.chg >= 0 ? 'up' : 'down'}>{chgTxt(s.chg)}</em></div>
                            </button>
                        ))}
                        {watchStocks.length === 0 && <div className="ap1-note-empty">أضف أسهمك لمتابعتها من البحث</div>}
                    </div>
                    <p className="ap1-stk-foot">بيانات السوق السعودي (تداول) · آخر تحديث {rFmt(now, { hour: '2-digit', minute: '2-digit' }, 'en-GB')} · الأسعار بالريال السعودي</p>
                </>
            )}

            {tab === 'news' && (
                <div className="ap1-stk-news">
                    {MKT_NEWS.map((n, i) => (
                        <button key={n.t} className={`ap1-stk-newscard${i === 0 ? ' is-lead' : ''}`} onClick={() => setArticle(n)}>
                            <img src={ph(n.f)} alt="" loading="lazy" />
                            <div><small>{n.s} · {n.time}</small><b>{n.t}</b>{i === 0 && <p>{n.body[0]}</p>}</div>
                        </button>
                    ))}
                    <div className="ap1-stk-sechead"><b>ملخص السوق</b></div>
                    <div className="ap1-stk-summary">
                        {[['القطاع الأفضل أداءً', 'الرعاية الصحية', '+1.8%', true], ['القطاع الأقل أداءً', 'العقار', '−0.9%', false], ['الأعلى تداولاً', 'أرامكو السعودية', '142.3 م', true], ['الأكثر ارتفاعاً', 'أكوا باور', '+2.1%', true], ['الأكثر انخفاضاً', 'دار الأركان', '−1.1%', false]] .map(([k, n, v, up]) => (
                            <div key={k as string}><span><small>{k}</small><b>{n}</b></span><em className={up ? 'up' : 'down'}>{v}</em></div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'search' && (
                <div className="ap1-stk-searchview">
                    <div className="ap1-search" style={{ background: 'rgba(118,118,128,.24)', color: '#fff' }}><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن شركة أو رمز" autoFocus /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>
                    <div className="ap1-stk-sechead"><b>{q.trim() ? 'النتائج' : 'جميع الأسهم'}</b><span className="num">{q.trim() ? searchRes.length : STOCKS.length} شركة</span></div>
                    <div className="ap1-stk-list">
                        {(q.trim() ? searchRes : STOCKS).map(s => (
                            <div key={s.id} className="ap1-stk-srow">
                                <button className="ap1-stk-smain" onClick={() => { setSel(s); setSelRange('1D'); }}>
                                    <span className="ap1-stk-logo">{s.n.slice(0, 1)}</span>
                                    <div className="ap1-stk-rowmain"><b>{s.n}</b><small className="num ltr">{s.sym} · {s.sector}</small></div>
                                    <div className="ap1-stk-rowprice"><b className="num ltr">{num(s.price)}</b><em className={s.chg >= 0 ? 'up' : 'down'}>{chgTxt(s.chg)}</em></div>
                                </button>
                                <button className={`ap1-stk-add${watch.includes(s.id) ? ' is-on' : ''}`} onClick={() => addWatch(s.id)} aria-label="إضافة للمتابعة"><P1Icon n={watch.includes(s.id) ? 'check' : 'plus'} s={15} sw={2.4} /></button>
                            </div>
                        ))}
                        {q.trim() && searchRes.length === 0 && <div className="ap1-note-empty">لا توجد نتائج لـ «{q}»</div>}
                    </div>
                </div>
            )}

            {sel && (
                <div className="ap1-sheet-wrap" role="dialog">
                    <div className="ap1-sheet-dim" onClick={() => setSel(null)} />
                    <div className="ap1-sheet dark ap1-stk-detail">
                        <span className="ap1-sheet-grab" />
                        <div className="ap1-stk-dhead">
                            <button onClick={() => setSel(null)} className="ap1-stk-dclose"><P1Icon n="x" s={15} /></button>
                            <span className="ap1-stk-sym">{sel.sym}</span>
                            <div><b>{sel.n}</b><small>{sel.sector} · تداول</small></div>
                            <button className={`ap1-stk-add${watch.includes(sel.id) ? ' is-on' : ''}`} onClick={() => addWatch(sel.id)}><P1Icon n={watch.includes(sel.id) ? 'check' : 'plus'} s={15} sw={2.4} /></button>
                        </div>
                        <div className="ap1-stk-dprice"><b className="num ltr">{num(sel.price)}</b><span>ر.س</span></div>
                        <small className="ap1-stk-dchg" style={{ color: sel.chg >= 0 ? '#30d158' : '#ff453a' }}>{chgTxt(sel.chg)} · {sel.chg >= 0 ? '+' : '−'}{num(Math.abs(sel.price * sel.chg / 100))} اليوم ({sr.l})</small>
                        <AreaChart seed={sel.seed + sr.seed} trend={sr.trend} up={sel.chg >= 0} h={130} id="ap1StkDet" />
                        <div className="ap1-stk-ranges" style={{ margin: '2px 0 10px' }}>{RANGES.map(x => <button key={x.k} className={selRange === x.k ? 'is-on' : ''} onClick={() => setSelRange(x.k)}>{x.l}</button>)}</div>
                        <div className="ap1-stk-dstats">
                            {[['الفتح', num(sel.price * 0.996)], ['الإغلاق السابق', num(sel.price - sel.price * sel.chg / 100)], ['نطاق اليوم', `${num(sel.low)} – ${num(sel.high)}`], ['الحجم', sel.vol], ['القيمة السوقية', sel.mcap], ['مكرر الربحية', sel.pe], ['عائد التوزيع', sel.div], ['العملة', 'ر.س (SAR)']].map(([k, v]) => (
                                <div key={k}><small>{k}</small><b className="num ltr">{v}</b></div>
                            ))}
                        </div>
                        <div className="ap1-stk-dnews">
                            <b>أخبار ذات صلة</b>
                            {MKT_NEWS.slice(0, 2).map(n => <button key={n.t} onClick={() => { setSel(null); setTab('news'); }}><img src={ph(n.f)} alt="" /><span><small>{n.s}</small><em>{n.t}</em></span></button>)}
                        </div>
                    </div>
                </div>
            )}
            {article && (
                <div className="ap1-stk-article ap1-fade-in">
                    <div className="ap1-stk-artnav"><button onClick={() => setArticle(null)}><P1Icon n="chev-r" s={22} /><span>الأخبار</span></button><button onClick={() => toast.show('تم حفظ الخبر')}><P1Icon n="bookmark" s={19} /></button></div>
                    <img src={ph(article.f)} alt="" />
                    <div className="ap1-stk-artbody"><small>{article.s} · {article.time}</small><h2>{article.t}</h2>{article.body.map((p, i) => <p key={i}>{p}</p>)}<p className="ap1-stk-artdisc">المحتوى المعروض لأغراض العرض التوضيحي فقط ولا يُعد توصية استثمارية.</p></div>
                </div>
            )}

            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar is-dark">
                {([['watch', 'المتابعة', 'chart'], ['news', 'الأخبار', 'news'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={22} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

/* =====================================================================
   NEWS — أخبار آبل: قصص مختارة، تصنيفات، قارئ أخبار، News+
   ===================================================================== */
type NewsCat = 'home' | 'saudi' | 'world' | 'biz' | 'tech' | 'sport' | 'life';
type Article = { id: string; t: string; sub: string; cat: NewsCat; src: string; time: string; f: string; plus?: boolean; body: string[] };
const ARTICLES: Article[] = [
    { id: 'a1', t: 'الرياض تستعد لاستضافة أكبر ملتقى للتقنية في المنطقة', sub: 'أكثر من 200 ألف زائر و120 دولة يشاركون في الحدث', cat: 'saudi', src: 'واس', time: 'قبل 40 دقيقة', f: 'kafd2', plus: true, body: ['تستعد الرياض لاستضافة النسخة الجديدة من أكبر ملتقى للتقنية والابتكار في منطقة الشرق الأوسط، بمشاركة أكثر من 200 ألف زائر من 120 دولة وشركات عالمية في مجالات الذكاء الاصطناعي والحوسبة السحابية والتقنية المالية.', 'ويقام الملتقى في مركز الرياض للمعارض والمؤتمرات على مدى أربعة أيام، ويتضمن أكثر من 300 جلسة حوارية وورش عمل وجلسات إطلاق منتجات جديدة.', 'وقال المنظمون إن صندوق الاستثمارات العامة وشركاء من القطاع الخاص أطلقوا برامج لدعم الشركات الناشئة السعودية، بمشاركة أكثر من 1,800 شركة ناشئة من مختلف مناطق المملكة.'] },
    { id: 'a2', t: 'تاسي يغلق مرتفعاً بدعم من البنوك والطاقة', sub: 'قيمة التداولات تتجاوز 5.4 مليار ريال', cat: 'biz', src: 'الاقتصادية', time: 'قبل ساعة', f: 'riyadh-night', body: ['أغلق المؤشر العام للسوق السعودي (تاسي) جلسة اليوم مرتفعاً عند 11,248.32 نقطة، وسط تداولات بلغت قيمتها 5.4 مليار ريال.', 'وقاد قطاع البنوك الارتفاعات، فيما ساهمت أسهم الطاقة في دعم المؤشر بعد إعلان أرامكو عن توزيعات أرباح جديدة.', 'ويرى محللون أن اقتراب إعلان نتائج الربع الرابع يعزز شهية الاستثمار في السوق السعودي.'] },
    { id: 'a3', t: 'الدرعية التاريخية: مرحلة جديدة تجعل الطريف وجهة عالمية', sub: 'تجربة ثقافية متكاملة بين الماضي والحاضر', cat: 'saudi', src: 'الرياض', time: 'قبل ساعتين', f: 'diriyah', plus: true, body: ['كشفت هيئة تطوير بوابة الدرعية عن مراحل جديدة من مشروع إعادة إحياء حي الطريف التاريخي، المدرج في قائمة التراث العالمي لليونسكو.', 'ويشمل المشروع فنادق تراثية ومطاعم ومسارات ثقافية تحكي قصة الدولة السعودية الأولى، مع الحفاظ على العمارة الطينية الأصيلة.', 'وتستهدف الدرعية استقبال ملايين الزوار سنوياً ضمن مستهدفات رؤية المملكة 2030 في قطاع السياحة.'] },
    { id: 'a4', t: 'العلا تتصدر قوائم أفضل الوجهات العالمية لعام 2027', sub: 'الحِجر ومرايا وجبل الفيل في مقدمة التجارب', cat: 'world', src: 'National Geographic', time: 'قبل 3 ساعات', f: 'ulra', plus: true, body: ['اختارت مجلة عالمية متخصصة في السفر محافظة العلا ضمن أفضل الوجهات السياحية في العالم لعام 2027، مشيدة بالمزيج الفريد بين الآثار والتجارب الفاخرة.', 'وتضم العلا مواقع الحِجر (مدائن صالح) أول موقع سعودي مسجل في اليونسكو، إضافة إلى قاعة مرايا العاكسة ومحمية شرعان الطبيعية.', 'ويقول مسؤولو الوجهة إن موسم العلا يستقبل هذا العام فعاليات فنية وعروضاً موسيقية عالمية تحت سماء الصحراء.'] },
    { id: 'a5', t: 'الخطوط السعودية تطلق مسارات جديدة إلى 12 وجهة عالمية', sub: 'توسع في أسطول طائرات بوينغ 787', cat: 'biz', src: 'أرقام', time: 'قبل 4 ساعات', f: 'jeddah', body: ['أعلنت الخطوط الجوية السعودية عن إطلاق مسارات دولية جديدة تشمل 12 وجهة في آسيا وأوروبا وأمريكا الشمالية، ضمن خطة التوسع التي أطلقتها المجموعة.', 'وتسعى الناقلة إلى ربط المملكة بأكثر من 200 وجهة عالمية بحلول عام 2030، مع أسطول يضم أحدث طائرات بوينغ 787 وأيرباص A320neo.', 'وأكدت الشركة أن الحجوزات متاحة للرحلات الجديدة بدءاً من الشهر المقبل.'] },
    { id: 'a6', t: 'القهوة السعودية… قهوة عالمية بكل الفخر', sub: 'بين فن الضيافة وأصالة الهيل', cat: 'life', src: 'سيدتي', time: 'قبل 5 ساعات', f: 'coffee', body: ['تحتل القهوة السعودية مكانة خاصة في وجدان المجتمع، فهي رمز للكرم والضيافة تقدم مع التمر في المجالس والمناسبات.', 'وتشهد أسواق المملكة نمواً متسارعاً في مشاريع تحميص القهوة والمقاهي المتخصصة، مع اهتمام متزايد بمصادر القهوة الخولانية واليمنية الفاخرة.', 'وتقدم القهوة السعودية اليوم في أفخم الفنادق والمطاعم كتجربة تراثية حية.'] },
    { id: 'a7', t: 'الهلال يواصل صدارة الدوري بديربي قوي أمام النصر', sub: 'الملاعب السعودية تشتعل بأقوى المواجهات', cat: 'sport', src: 'الرياضية', time: 'قبل 6 ساعات', f: 'boulevard', body: ['شهدت المملكة أرينا مواجهة قوية بين الهلال والنصر ضمن الجولة الجارية من الدوري السعودي للمحترفين، وسط حضور جماهيري تجاوز 25 ألف مشجع.', 'وانتهت المباراة بأداء هجومي مميز من الفريقين، في ظل اهتمام عالمي متزايد بالدوري السعودي ونجومه.', 'ويستعد المنتخب السعودي خلال الأشهر المقبلة لكأس العالم 2034 التي تستضيفها المملكة.'] },
    { id: 'a8', t: 'كورنيش جدة مساءً… عروس البحر الأحمر تتألق', sub: 'وجهة السياح المفضلة في الصيف', cat: 'saudi', src: 'عكاظ', time: 'أمس', f: 'jeddah3', body: ['يزداد إقبال الزوار والسياح على كورنيش جدة في ساعات المساء، للاستمتاع بالإطلالة البحرية والمطاعم والمقاهي الممتدة على طول الواجهة.', 'وتعد واجهة جدة البحرية من أكبر الواجهات في العالم، وتضم مجسمات فنية ومسارات للمشي وملاعب أطفال.', 'وتشهد المدينة حركة سياحية نشطة خلال عطلات نهاية الأسبوع.'] },
    { id: 'a9', t: 'شركات سعودية ناشئة تجذب استثمارات جديدة في الذكاء الاصطناعي', sub: 'توسع كبير في قطاع التقنية المالية', cat: 'tech', src: 'تقنية', time: 'أمس', f: 'kafd', plus: true, body: ['شهد قطاع التقنية في المملكة إغلاق عدد من جولات التمويل لشركات ناشئة متخصصة في الذكاء الاصطناعي والتقنية المالية، بقيم تجاوزت 600 مليون ريال خلال الشهر الجاري.', 'وتسعى الشركات إلى التوسع في أسواق الخليج، مع الاستفادة من البيئة التنظيمية التي توفرها الجهات المختصة.', 'ويؤكد مستثمرون أن الكفاءات السعودية الشابة تلعب دوراً محورياً في نجاح هذه الشركات.'] },
    { id: 'a10', t: 'المسجد النبوي يستقبل ملايين الزوار في موسم رمضان', sub: 'خدمات متكاملة لتسهيل رحلة الزوار', cat: 'saudi', src: 'واس', time: 'أمس', f: 'nabawi', body: ['تستعد أروقة المسجد النبوي في المدينة المنورة لاستقبال ملايين الزوار خلال شهر رمضان المبارك، ضمن خطط تشغيلية متكاملة.', 'وتشمل الخدمات توسعة الساحات، ومظلات خارجية، ونقاط توزيع للمياه، وفرقاً تطوعية لتنظيم حركة الزوار.', 'ويرتبط المسجد النبوي بقصة هجرة النبي صلى الله عليه وسلم، وقد شهد على مدى القرون توسعات متعاقبة.'] },
    { id: 'a11', t: 'أسعار الكبسة… بين المتعة والاتقان في المطابخ السعودية', sub: 'طبق يعشق الجميع إتقانه', cat: 'life', src: 'الأكل', time: 'أمس', f: 'kabsa2', body: ['تبقى الكبسة سيدة المائدة السعودية في المناسبات والأعياد والعزائم، وتختلف طرق إعدادها بين منطقة وأخرى.', 'وتحرص المطابخ السعودية على اختيار الأرز البسمتي والتوابل الأصلية، مع طبخها على نار هادئة لساعات.', 'ويعد طبق الكبسة اليوم أحد أشهر الأطباق العربية أمام الزوار الدوليين.'] },
    { id: 'a12', t: 'صحارى وطن… جمال الربع الخالي في عيون الرحالة', sub: 'رحلة توثيق حية لحياة البداوة', cat: 'saudi', src: 'مراسل', time: 'أمس', f: 'camel', body: ['يقدم المصورون الرحالة توثيقاً حياً لصحراء الربع الخالي، أكبر صحراء رملية متصلة في العالم، وما تحمله من سحر وهدوء.', 'وتعد هذه الرحلات فرصة للتعرف على حياة البدو وقوافل الإبل وتقاليد الضيافة العربية الأصيلة.', 'ويوصي خبراء الصحراء باصطحاب مرشدين محليين ومراعاة إجراءات السلامة.'] },
];
const NEWS_CATS: [NewsCat, string][] = [['home', 'الرئيسية'], ['saudi', 'السعودية'], ['world', 'العالم'], ['biz', 'أعمال'], ['tech', 'تقنية'], ['sport', 'رياضة'], ['life', 'لايف ستايل']];

const NewsApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'today' | 'plus' | 'audio' | 'search'>('today');
    const [cat, setCat] = useState<NewsCat>('home');
    const [open, setOpen] = useState<Article | null>(null);
    const [saved, setSaved] = useState<Record<string, boolean>>({ a3: true });
    const [q, setQ] = useState('');
    const [playAudio, setPlayAudio] = useState<string | null>(null);
    const [audioP, setAudioP] = useState(0);
    const toast = useToast();
    useEffect(() => {
        if (!playAudio) return;
        const id = setInterval(() => setAudioP(p => (p >= 100 ? 0 : p + 1.2)), 350);
        return () => clearInterval(id);
    }, [playAudio]);
    const shown = cat === 'home' ? ARTICLES : ARTICLES.filter(a => a.cat === cat);
    const searchRes = ARTICLES.filter(a => (a.t + a.sub + a.src).includes(q.trim()));
    const hero = shown[0];

    if (open) {
        return (
            <div className="aspv-page ap1 light ap1-news2">
                <div className="ap1-news-artnav">
                    <button onClick={() => setOpen(null)}><P1Icon n="chev-r" s={22} /><span>الأخبار</span></button>
                    <div><button onClick={() => { setSaved(v => ({ ...v, [open.id]: !v[open.id] })); toast.show(saved[open.id] ? 'تمت الإزالة من المحفوظات' : 'تم الحفظ في News+'); }} className={saved[open.id] ? 'is-on' : ''} aria-label="حفظ"><P1Icon n="bookmark" s={19} filled={!!saved[open.id]} /></button><button aria-label="مشاركة" onClick={() => toast.show('تم نسخ الرابط')}><P1Icon n="share" s={19} /></button></div>
                </div>
                <img className="ap1-news-artimg" src={ph(open.f)} alt="" />
                <div className="ap1-news-artbody">
                    <small>{open.plus ? 'News+ · ' : ''}{open.src} · {open.time}</small>
                    <h1>{open.t}</h1>
                    <p className="ap1-news-artsub">{open.sub}</p>
                    {open.body.map((p, i) => <p key={i}>{p}</p>)}
                    <div className="ap1-news-artmore"><small>اقرأ أيضاً</small>{ARTICLES.filter(a => a.id !== open.id).slice(0, 3).map(a => <button key={a.id} onClick={() => { setOpen(a); }}><img src={ph(a.f)} alt="" /><span><small>{a.src}</small><b>{a.t}</b></span></button>)}</div>
                </div>
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-news2">
            <div className="ap1-head" style={{ alignItems: 'center', paddingBottom: 2 }}>
                <div><span className="ap1-date">{rFmt(now, { weekday: 'long', day: 'numeric', month: 'long' })}</span><h1 className="ap1-h1">الأخبار</h1></div>
                <div className="ap1-head-tools"><button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button><button className="ap1-icbtn" aria-label="الإعدادات" onClick={() => toast.show('تخصيص الأخبار متاح في الإعدادات')}><P1Icon n="more" s={21} /></button></div>
            </div>

            {tab === 'today' && (
                <>
                    <div className="ap1-chips">{NEWS_CATS.map(([k, l]) => <button key={k} className={`ap1-chip${cat === k ? ' is-on' : ''}`} onClick={() => setCat(k)}>{l}</button>)}</div>
                    {hero && (
                        <button className="ap1-news-hero" onClick={() => setOpen(hero)}>
                            <img src={ph(hero.f)} alt="" />
                            <div className="ap1-news-hero-grad" />
                            <div className="ap1-news-hero-txt">
                                <span>{hero.plus ? 'News+ · ' : ''}{hero.src}</span>
                                <h2>{hero.t}</h2>
                                <p>{hero.sub}</p>
                            </div>
                        </button>
                    )}
                    <div className="ap1-news-list">
                        {shown.slice(1).map(a => (
                            <button key={a.id} className="ap1-news-card" onClick={() => setOpen(a)}>
                                <div><small>{a.plus ? 'News+ · ' : ''}{a.src} · {a.time}</small><b>{a.t}</b><p>{a.sub}</p></div>
                                <img src={ph(a.f)} alt="" loading="lazy" />
                            </button>
                        ))}
                    </div>
                    <div className="ap1-news-end">لقد قرأت جميع الأخبار · {shown.length} قصة</div>
                </>
            )}

            {tab === 'plus' && (
                <>
                    <div className="ap1-news-plushero">
                        <span className="ap1-news-pluslogo">+News</span>
                        <b>أكثر من 500 قصة مختارة أسبوعياً</b>
                        <p>مجلات حصرية، صحف عالمية، ومحتوى صوتي — أول شهر مجاناً ثم 34.99 ر.س شهرياً.</p>
                        <button onClick={() => toast.show('تم تفعيل التجربة المجانية')}>ابدأ تجربتك المجانية</button>
                    </div>
                    <div className="ap1-news-sechead"><b>خاص بـ News+</b></div>
                    <div className="ap1-news-plusgrid">
                        {ARTICLES.filter(a => a.plus).map(a => (
                            <button key={a.id} onClick={() => setOpen(a)}><img src={ph(a.f)} alt="" loading="lazy" /><b>{a.t}</b><small>{a.src}</small></button>
                        ))}
                    </div>
                    <div className="ap1-news-sechead"><b>مجلاتنا</b></div>
                    <div className="ap1-news-mags">
                        {[['الاقتصاد السعودي', 'أعمال', '#0a84ff', 'kafd'], ['رحلة العرب', 'سفر', '#ff9f0a', 'jeddah'], ['الرياضيات', 'ثقافة', '#30d158', 'diriyah'], ['مذاق الوطن', 'طعام', '#ff375f', 'kabsa2']].map(([n, c, col, f]) => (
                            <button key={n} className="ap1-news-mag" onClick={() => { const a = ARTICLES.find(x => x.f === f) || ARTICLES[0]; setOpen(a); toast.show(`مجلة ${n} · ${c}`); }}><img src={ph(f)} alt="" loading="lazy" /><span style={{ background: col as string }}>{c}</span><b>{n}</b></button>
                        ))}
                    </div>
                </>
            )}

            {tab === 'audio' && (
                <>
                    <div className="ap1-news-sechead"><b>نشرات صوتية</b></div>
                    <div className="ap1-news-audiolist">
                        {[['نشرة الرياض الصباحية', 'أهم أخبار المملكة والعالم في 8 دقائق', 'riyadh-night', '8 د'], ['أسواق اليوم', 'ملخص تداولات تاسي وأسعار النفط', 'kafd2', '6 د'], ['العلا.. حكاية أرض', 'وثائقي صوتي عن حضارة العلا', 'ulra', '22 د']].map(([t, s, f, d]) => (
                            <div key={t} className={`ap1-news-audio${playAudio === t ? ' is-playing' : ''}`}>
                                <img src={ph(f)} alt="" loading="lazy" />
                                <div><b>{t}</b><small>{s} · {d}</small>{playAudio === t && <span className="ap1-news-audioprog"><i style={{ width: `${audioP}%` }} /></span>}</div>
                                <button onClick={() => { setPlayAudio(playAudio === t ? null : t); setAudioP(0); }} aria-label="تشغيل"><P1Icon n={playAudio === t ? 'pause' : 'play'} s={18} filled /></button>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {tab === 'search' && (
                <>
                    <div className="ap1-search"><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن مواضيع وأخبار" autoFocus /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>
                    {!q.trim() ? (
                        <>
                            <div className="ap1-news-sechead"><b>مواضيع رائجة</b></div>
                            <div className="ap1-chips">{['الرياض', 'العلا', 'تاسي', 'الدرعية', 'الهلال', 'القهوة', 'نيوم', 'الطيران'].map(t => <button key={t} className="ap1-chip" onClick={() => setQ(t)}>{t}</button>)}</div>
                        </>
                    ) : (
                        <div className="ap1-news-list">
                            {searchRes.map(a => <button key={a.id} className="ap1-news-card" onClick={() => setOpen(a)}><div><small>{a.src} · {a.time}</small><b>{a.t}</b><p>{a.sub}</p></div><img src={ph(a.f)} alt="" loading="lazy" /></button>)}
                            {searchRes.length === 0 && <div className="ap1-note-empty">لا توجد أخبار لـ «{q}»</div>}
                        </div>
                    )}
                </>
            )}

            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar">
                {([['today', 'اليوم', 'news'], ['plus', 'News+', 'star'], ['audio', 'الصوت', 'radio'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)} style={k === 'plus' ? { color: tab === k ? '#ff375f' : '#8e8e93' } : undefined}><P1Icon n={ic} s={22} filled={tab === k && ic === 'star'} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

/* =====================================================================
   PODCASTS — البودكاست: استمع الآن، المتصفح، المكتبة، البحث + مشغّل
   ===================================================================== */
type PodEp = { t: string; dur: number; date: string; desc: string };
type PodShow = { id: string; n: string; host: string; desc: string; c1: string; c2: string; cat: string; eps: PodEp[] };
const SHOWS: PodShow[] = [
    { id: 'finjan', n: 'فنجان', host: 'ثمانية', desc: 'بودكاست أسبوعي يستضيف شخصيات ملهمة ويحاورهم في تجاربهم وقراراتهم، حلقة كل يوم ثلاثاء.', c1: '#2b1a12', c2: '#8a4b2a', cat: 'أعمال', eps: [{ t: 'كيف تبني علامة سعودية محبوبة؟', dur: 3920, date: 'أمس', desc: 'في هذه الحلقة نستضيف مؤسس علامة سعودية ناجحة للحديث عن بداياته وأول متجر وفكرة التوسع الخليجي.' }, { t: 'الاستثمار في الشركات الناشئة', dur: 2710, date: 'الثلاثاء الماضي', desc: 'حوار عن صناديق الاستثمار الجريء في السعودية وكيف تختار الأفكار التي تستحق الدعم.' }, { t: 'من الرياض إلى العالم', dur: 3480, date: 'قبل أسبوع', desc: 'قصص شباب سعوديين وصلوا بمنتجاتهم إلى أسواق عالمية.' }] },
    { id: 'sawalef', n: 'سوالف بزنس', host: 'ثمانية', desc: 'سوالف وحكايات من عالم ريادة الأعمال والإدارة.', c1: '#0f2a43', c2: '#1d6fa5', cat: 'أعمال', eps: [{ t: 'أسرار التسعير الناجح', dur: 3300, date: 'أمس', desc: 'كيف تسعّر منتجك أو خدمتك؟ حلقة عملية عن التسعير وأخطاء الشركات الشائعة.' }, { t: 'بناء فريق من الصفر', dur: 2985, date: 'الأحد', desc: 'أول 10 موظفين هم أهم 10 موظفين؛ كيف تختارهم وتقودهم.' }] },
    { id: 'hawamesh', n: 'هوامش', host: 'ثمانية', desc: 'قراءة في أفكار الكتب وتطبيقاتها في حياتنا اليومية.', c1: '#1f2d1a', c2: '#5b8a3c', cat: 'ثقافة', eps: [{ t: 'ماذا يفعل العادات الصغيرة بنا؟', dur: 2460, date: 'أمس', desc: 'قراءة في قوة العادات الصغيرة والتراكم التدريجي في بناء الحياة.' }, { t: 'فن اللامبالاة بالمشتتات', dur: 2280, date: 'الأربعاء الماضي', desc: 'كيف نحافظ على تركيزنا في زمن الإشعارات.' }] },
    { id: 'mustashar', n: 'المستشار', host: 'بودكاست سعودي', desc: 'حوارات هادئة في التطوير الذاتي والعمل والحياة.', c1: '#3a1c3f', c2: '#b055c8', cat: 'تطوير', eps: [{ t: 'تنظيم اليوم بذكاء', dur: 1980, date: 'أمس', desc: 'أدوات وطرق عملية لترتيب المهام والتركيز على ما يهم.' }, { t: 'العمل عن بُعد', dur: 2120, date: 'الجمعة', desc: 'تجربة العمل الحر من الرياض مع عملاء حول العالم.' }] },
    { id: 'techsa', n: 'تك سعودي', host: 'محمد الحربي', desc: 'أخبار التقنية والذكاء الاصطناعي بالعربية.', c1: '#0d1b3a', c2: '#4a6cf7', cat: 'تقنية', eps: [{ t: 'الذكاء الاصطناعي في السعودية', dur: 2520, date: 'أمس', desc: 'أبرز مشاريع الذكاء الاصطناعي في المملكة وفرص العمل الجديدة.' }, { t: 'أفضل الهواتف لعام 2027', dur: 1740, date: 'قبل يومين', desc: 'مقارنة بين أحدث الأجهزة واستخداماتها اليومية.' }] },
    { id: 'taraf', n: 'أطراف الحديث', host: 'خالد', desc: 'قصص وحكايات من التراث والتراث السعودي بروح شبابية.', c1: '#3a1a1a', c2: '#c0563e', cat: 'تراث', eps: [{ t: 'أسرار القهوة الخولانية', dur: 2880, date: 'أمس', desc: 'رحلة في زراعة القهوة ومحمصاتها الشعبية.' }, { t: 'قصص الطريق من الرياض إلى العلا', dur: 3120, date: 'الجمعة', desc: 'حكايات السفر على طريق الحج القديم.' }] },
];
const POD_CATS = [['أعمال', '#0a84ff', 'chart'], ['ثقافة', '#ff9f0a', 'bookmark'], ['تقنية', '#5e5ce6', 'podcasts'], ['رياضة', '#30d158', 'star'], ['تراث', '#ff375f', 'flag'], ['تطوير', '#bf5af2', 'heart']] as [string, string, string][];
const mmss = (sec: number) => { const s = Math.max(0, Math.floor(sec)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`; };
const PodCover: React.FC<{ show: PodShow; size?: number; radius?: number }> = ({ show, size, radius = 16 }) => (
    <div className="ap1-pod-cover" style={{ width: size || '100%', height: size || '100%', borderRadius: radius, background: `radial-gradient(circle at 28% 18%, ${show.c2}, ${show.c1} 78%)` }}>
        <i /><b>{show.n}</b><small>{show.host}</small>
    </div>
);

const PodcastsApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [tab, setTab] = useState<'home' | 'browse' | 'library' | 'search'>('home');
    const [playing, setPlaying] = useState<{ showId: string; ep: number } | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [pos, setPos] = useState(0);
    const [speed, setSpeed] = useState(1);
    const [full, setFull] = useState(false);
    const [muted, setMuted] = useState(false);
    const [q, setQ] = useState('');
    const [followed, setFollowed] = useState<Record<string, boolean>>({ finjan: true, hawamesh: true, techsa: true });
    const [browseCat, setBrowseCat] = useState('أعمال');
    const [saved, setSaved] = useState<Record<string, boolean>>({ 'finjan-0': true, 'techsa-1': true });
    const toast = useToast();
    const curShow = playing ? SHOWS.find(s => s.id === playing.showId)! : null;
    const curEp = curShow && playing ? curShow.eps[playing.ep] : null;
    useEffect(() => {
        if (!isPlaying || !curEp) return;
        const id = setInterval(() => setPos(p => { if (p + speed >= curEp.dur) { setIsPlaying(false); return 0; } return p + speed; }), 1000);
        return () => clearInterval(id);
    }, [isPlaying, speed, curEp]);
    const playEp = (showId: string, ep: number) => {
        if (playing && playing.showId === showId && playing.ep === ep) { setIsPlaying(p => !p); return; }
        setPlaying({ showId, ep }); setPos(0); setIsPlaying(true);
    };
    const jump = (d: number) => setPos(p => Math.max(0, Math.min(curEp ? curEp.dur : 0, p + d)));
    const searchShows = SHOWS.filter(s => (s.n + s.host + s.desc + s.cat).includes(q.trim()));
    const showKey = (s: PodShow, i: number) => `${s.id}-${i}`;

    return (
        <div className="aspv-page ap1 light ap1-pod">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <h1 className="ap1-h1">البودكاست</h1>
                <div className="ap1-head-tools"><button className="ap1-icbtn" aria-label="بحث" onClick={() => setTab('search')}><P1Icon n="search" s={21} /></button><button className="ap1-icbtn" aria-label="المكتبة" onClick={() => setTab('library')}><P1Icon n="library" s={21} /></button></div>
            </div>

            {tab === 'home' && (
                <div className="ap1-pod-home">
                    <div className="ap1-pod-sechead"><b>متابعة</b><span>برامجك</span></div>
                    <div className="ap1-pod-follow">
                        {[0, 1, 2, 3].map(i => {
                            const s = SHOWS[i], ep = s.eps[0];
                            return (
                                <div key={s.id} className="ap1-pod-fcard">
                                    <div className="ap1-pod-fart"><PodCover show={s} radius={14} /></div>
                                    <div className="ap1-pod-ftxt"><small>{s.host}</small><b>{ep.t}</b><span>{ep.date} · {mmss(ep.dur)}</span></div>
                                    <button className="ap1-pod-playfab" onClick={() => playEp(s.id, 0)} aria-label="تشغيل"><P1Icon n={playing?.showId === s.id && playing.ep === 0 && isPlaying ? 'pause' : 'play'} s={16} filled /></button>
                                </div>
                            );
                        })}
                    </div>

                    <div className="ap1-pod-sechead"><b>استمع الآن</b></div>
                    <div className="ap1-pod-epcards">
                        {SHOWS.slice(0, 4).map(s => {
                            const ep = s.eps[0];
                            return (
                                <button key={s.id} className="ap1-pod-epcard" onClick={() => playEp(s.id, 0)}>
                                    <div className="ap1-pod-epcover"><PodCover show={s} radius={14} /></div>
                                    <div><small>{s.n} · {s.host}</small><b>{ep.t}</b><p>{ep.desc}</p><span>{ep.date} · {mmss(ep.dur)}</span></div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="ap1-pod-sechead"><b>الفئات</b></div>
                    <div className="ap1-pod-cats">
                        {POD_CATS.map(([n, c, ic]) => (
                            <button key={n} onClick={() => { setBrowseCat(n); setTab('browse'); }}><span style={{ background: c }}><P1Icon n={ic} s={20} /></span><em>{n}</em></button>
                        ))}
                    </div>

                    <div className="ap1-pod-sechead"><b>الأكثر استماعاً</b><span>هذا الأسبوع</span></div>
                    <div className="ap1-pod-chart">
                        {SHOWS.map((s, i) => (
                            <button key={s.id} className="ap1-pod-chartrow" onClick={() => playEp(s.id, 0)}>
                                <span className="ap1-pod-rank num">{i + 1}</span>
                                <div className="ap1-pod-chartcover"><PodCover show={s} radius={10} /></div>
                                <div className="ap1-pod-charttxt"><b>{s.n}</b><small>{s.host} · {s.cat}</small></div>
                                <span className="ap1-pod-eps num">{s.eps.length} حلقات</span>
                            </button>
                        ))}
                    </div>
                    <div style={{ height: 126 }} />
                </div>
            )}

            {tab === 'browse' && (
                <div className="ap1-pod-browse">
                    <div className="ap1-chips ap1-pod-bcat">{POD_CATS.map(([n]) => <button key={n} className={`ap1-chip${browseCat === n ? ' is-on' : ''}`} onClick={() => setBrowseCat(n)}>{n}</button>)}</div>
                    {SHOWS.filter(s => s.cat === browseCat || (browseCat === 'تطوير' && s.cat === 'تطوير')).map(s => (
                        <div key={s.id} className="ap1-pod-showrow">
                            <div className="ap1-pod-showcover"><PodCover show={s} radius={14} /></div>
                            <div className="ap1-pod-showtxt">
                                <b>{s.n}</b><small>{s.host} · {s.eps.length} حلقات</small><p>{s.desc}</p>
                                <button className={`ap1-pod-followbtn${followed[s.id] ? ' is-on' : ''}`} onClick={() => { setFollowed(v => ({ ...v, [s.id]: !v[s.id] })); toast.show(followed[s.id] ? 'تم إلغاء المتابعة' : 'تمت متابعة البودكاست'); }}><P1Icon n={followed[s.id] ? 'check' : 'plus'} s={13} sw={2.4} />{followed[s.id] ? 'تتابع' : 'متابعة'}</button>
                            </div>
                            <div className="ap1-pod-showeps">{s.eps.map((ep, i) => <button key={i} onClick={() => playEp(s.id, i)}><span><P1Icon n="play" s={13} filled /></span><b>{ep.t}</b><small>{mmss(ep.dur)}</small></button>)}</div>
                        </div>
                    ))}
                    {SHOWS.filter(s => s.cat === browseCat).length === 0 && <div className="ap1-note-empty">لا توجد برامج في هذه الفئة حالياً</div>}
                    <div style={{ height: 126 }} />
                </div>
            )}

            {tab === 'library' && (
                <div className="ap1-pod-lib">
                    <div className="ap1-pod-libsec"><b>البرامج المتابعة</b><span>{Object.values(followed).filter(Boolean).length}</span></div>
                    <div className="ap1-pod-libgrid">
                        {SHOWS.filter(s => followed[s.id]).map(s => (
                            <button key={s.id} className="ap1-pod-libitem" onClick={() => { setBrowseCat(s.cat); setTab('browse'); }}><PodCover show={s} radius={14} /><b>{s.n}</b><small>{s.host}</small></button>
                        ))}
                    </div>
                    <div className="ap1-pod-libsec"><b>الحلقات المحفوظة</b><span>{Object.values(saved).filter(Boolean).length}</span></div>
                    <div className="ap1-pod-savedlist">
                        {SHOWS.flatMap(s => s.eps.map((ep, i) => ({ s, ep, i }))).filter(x => saved[showKey(x.s, x.i)]).map(x => (
                            <button key={showKey(x.s, x.i)} className="ap1-pod-savedrow" onClick={() => playEp(x.s.id, x.i)}>
                                <div className="ap1-pod-savedcover"><PodCover show={x.s} radius={10} /></div>
                                <div><b>{x.ep.t}</b><small>{x.s.n} · {mmss(x.ep.dur)}</small></div>
                                <P1Icon n="play" s={16} filled className="ap1-pod-savedplay" />
                            </button>
                        ))}
                    </div>
                    <div className="ap1-pod-libsec"><b>الأحدث</b></div>
                    <div className="ap1-pod-savedlist">
                        {SHOWS.slice(0, 3).map(s => <button key={s.id} className="ap1-pod-savedrow" onClick={() => playEp(s.id, 1)}><div className="ap1-pod-savedcover"><PodCover show={s} radius={10} /></div><div><b>{s.eps[1].t}</b><small>{s.n} · {s.eps[1].date} · {mmss(s.eps[1].dur)}</small></div></button>)}
                    </div>
                    <div style={{ height: 126 }} />
                </div>
            )}

            {tab === 'search' && (
                <div className="ap1-pod-searchview">
                    <div className="ap1-search"><P1Icon n="search" s={17} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="البرامج والحلقات والمواضيع" autoFocus /><button onClick={() => setQ('')}><P1Icon n="x" s={14} /></button></div>
                    {!q.trim() ? (
                        <>
                            <div className="ap1-pod-sechead"><b>فئات شائعة</b></div>
                            <div className="ap1-chips">{['أعمال', 'تقنية', 'ثقافة', 'تطوير', 'تراث'].map(t => <button key={t} className="ap1-chip" onClick={() => setQ(t)}>{t}</button>)}</div>
                        </>
                    ) : (
                        <div className="ap1-pod-searchres">
                            {searchShows.map(s => (
                                <div key={s.id} className="ap1-pod-sresrow">
                                    <div className="ap1-pod-srescover"><PodCover show={s} radius={12} /></div>
                                    <div><b>{s.n}</b><small>{s.host} · {s.cat}</small><p>{s.desc}</p></div>
                                    <button className={`ap1-pod-followbtn${followed[s.id] ? ' is-on' : ''}`} onClick={() => { setFollowed(v => ({ ...v, [s.id]: !v[s.id] })); toast.show(followed[s.id] ? 'تم إلغاء المتابعة' : 'تمت متابعة البودكاست'); }}><P1Icon n={followed[s.id] ? 'check' : 'plus'} s={13} sw={2.4} />{followed[s.id] ? 'تتابع' : 'متابعة'}</button>
                                </div>
                            ))}
                            {searchShows.length === 0 && <div className="ap1-note-empty">لا توجد نتائج لـ «{q}»</div>}
                        </div>
                    )}
                </div>
            )}

            {/* mini player */}
            {curShow && curEp && (
                <div className="ap1-pod-mini">
                    <button className="ap1-pod-minimain" onClick={() => setFull(true)}>
                        <div className="ap1-pod-minist">
                            <div className="ap1-pod-minicover"><PodCover show={curShow} radius={9} /></div>
                            <div><b>{curEp.t}</b><small>{curShow.n} · {mmss(pos)}</small></div>
                        </div>
                    </button>
                    <button onClick={() => setIsPlaying(p => !p)} aria-label="تشغيل">{isPlaying ? <P1Icon n="pause" s={20} filled /> : <P1Icon n="play" s={20} filled />}</button>
                    <button onClick={() => jump(30)} aria-label="تقديم 30 ثانية"><span className="ap1-pod-skip">30</span><P1Icon n="next" s={14} /></button>
                    <div className="ap1-pod-miniprog"><i style={{ width: `${curEp.dur ? (pos / curEp.dur) * 100 : 0}%` }} /></div>
                </div>
            )}

            {/* full player */}
            {full && curShow && curEp && playing && (
                <div className="ap1-pod-full ap1-fade-in" style={{ background: `linear-gradient(180deg, ${curShow.c2} 0%, ${curShow.c1} 52%, #0a0a0c 100%)` }}>
                    <div className="ap1-pod-fulltop">
                        <button onClick={() => setFull(false)} aria-label="إغلاق"><P1Icon n="chev-d" s={22} /></button>
                        <div><small>قيد التشغيل من</small><b>{curShow.n}</b></div>
                        <button aria-label="المزيد" onClick={() => toast.show('خيارات الحلقة: مشاركة · حفظ · سرعة التشغيل')}><P1Icon n="more" s={21} /></button>
                    </div>
                    <div className="ap1-pod-fullart"><PodCover show={curShow} radius={22} /></div>
                    <div className="ap1-pod-fullinfo">
                        <div><b>{curEp.t}</b><small>{curShow.host} · {curEp.date}</small></div>
                        <button className={saved[showKey(curShow, playing.ep)] ? 'is-on' : ''} onClick={() => { setSaved(v => ({ ...v, [showKey(curShow, playing.ep)]: !v[showKey(curShow, playing.ep)] })); toast.show(saved[showKey(curShow, playing.ep)] ? 'تمت الإزالة من المحفوظات' : 'تم حفظ الحلقة'); }} aria-label="حفظ"><P1Icon n="bookmark" s={20} filled={!!saved[showKey(curShow, playing.ep)]} /></button>
                    </div>
                    <div className="ap1-pod-fullbar">
                        <div className="ap1-pod-fulltrack" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setPos(Math.max(0, Math.min(curEp.dur, ((r.right - e.clientX) / r.width) * curEp.dur))); }}><i style={{ width: `${(pos / curEp.dur) * 100}%` }} /></div>
                        <div className="ap1-pod-fulltimes num ltr"><span>{mmss(pos)}</span><span>−{mmss(curEp.dur - pos)}</span></div>
                    </div>
                    <div className="ap1-pod-fullctrls">
                        <button onClick={() => setSpeed(s => s === 1 ? 1.25 : s === 1.25 ? 1.5 : s === 1.5 ? 2 : 1)} className="ap1-pod-speed num ltr">{speed}x</button>
                        <button onClick={() => jump(-15)} aria-label="إرجاع 15"><P1Icon n="prev" s={26} /></button>
                        <button className="ap1-pod-bigplay" onClick={() => setIsPlaying(p => !p)} aria-label="تشغيل">{isPlaying ? <P1Icon n="pause" s={32} filled /> : <P1Icon n="play" s={32} filled />}</button>
                        <button onClick={() => jump(30)} aria-label="تقديم 30"><P1Icon n="next" s={26} /></button>
                        <button aria-label="الصوت" onClick={() => { setMuted(v => !v); toast.show(muted ? 'تم تشغيل الصوت' : 'تم كتم الصوت'); }} style={muted ? { opacity: .45 } : undefined}><P1Icon n="volume" s={22} /></button>
                    </div>
                    <div className="ap1-pod-fulldesc"><b>حول هذه الحلقة</b><p>{curEp.desc}</p></div>
                    {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
                </div>
            )}

            {toast.msg && !full && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            <nav className="ap1-tabbar is-purple">
                {([['home', 'استمع الآن', 'podcasts'], ['browse', 'المتصفح', 'compass'], ['library', 'المكتبة', 'library'], ['search', 'بحث', 'search']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={22} filled={tab === k && ic === 'podcasts'} /><em>{l}</em></button>
                ))}
            </nav>
        </div>
    );
};

export { StocksApp, NewsApp, PodcastsApp };
