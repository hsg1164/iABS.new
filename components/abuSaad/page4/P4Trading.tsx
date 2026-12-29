import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast, P1Seg } from '../page1/P1Kit';
import './page4-trading.css';

const Ico = P1Icon;

/* =====================================================================
   Page 4 — TradingView: live candles, watchlist, order ticket, positions
   ===================================================================== */
type Sym = { s: string; n: string; ar: string; base: number; dec: number; cur: string; cat: string; vol: number; icon: string; color: string };
const SYMS: Sym[] = [
    { s: 'BTCUSD', n: 'Bitcoin', ar: 'بيتكوين', base: 96420, dec: 0, cur: 'USD', cat: 'عملات رقمية', vol: 4.2, icon: '₿', color: '#f7931a' },
    { s: 'ETHUSD', n: 'Ethereum', ar: 'إيثريوم', base: 3382.4, dec: 2, cur: 'USD', cat: 'عملات رقمية', vol: 3.1, icon: 'Ξ', color: '#627eea' },
    { s: 'XAUUSD', n: 'Gold', ar: 'الذهب', base: 2648.7, dec: 2, cur: 'USD', cat: 'معادن', vol: 1.2, icon: 'Au', color: '#f5c542' },
    { s: '2222.SR', n: 'Saudi Aramco', ar: 'أرامكو السعودية', base: 28.15, dec: 2, cur: 'SAR', cat: 'السوق السعودي', vol: 1.4, icon: 'أ', color: '#00a651' },
    { s: '1120.SR', n: 'Al Rajhi Bank', ar: 'مصرف الراجحي', base: 96.4, dec: 2, cur: 'SAR', cat: 'السوق السعودي', vol: 1.9, icon: 'ر', color: '#1f4e9c' },
    { s: '2010.SR', n: 'SABIC', ar: 'سابك', base: 71.8, dec: 2, cur: 'SAR', cat: 'السوق السعودي', vol: 1.6, icon: 'س', color: '#5b8def' },
    { s: 'AAPL', n: 'Apple Inc', ar: 'آبل', base: 234.6, dec: 2, cur: 'USD', cat: 'أسهم أمريكية', vol: 2.0, icon: '', color: '#a2aaad' },
    { s: 'TSLA', n: 'Tesla', ar: 'تسلا', base: 412.3, dec: 2, cur: 'USD', cat: 'أسهم أمريكية', vol: 4.8, icon: 'T', color: '#e82127' },
    { s: 'NVDA', n: 'NVIDIA', ar: 'إنفيديا', base: 138.9, dec: 2, cur: 'USD', cat: 'أسهم أمريكية', vol: 3.4, icon: 'N', color: '#76b900' },
    { s: 'EURUSD', n: 'Euro / US Dollar', ar: 'يورو / دولار', base: 1.0428, dec: 4, cur: 'USD', cat: 'فوركس', vol: 0.6, icon: '€', color: '#4f7cff' },
    { s: 'TASI', n: 'TASI Index', ar: 'المؤشر العام تاسي', base: 12084.6, dec: 1, cur: 'SAR', cat: 'مؤشرات', vol: 1.1, icon: '📈', color: '#22c55e' },
    { s: 'US30', n: 'Dow Jones 30', ar: 'داو جونز', base: 43210, dec: 0, cur: 'USD', cat: 'مؤشرات', vol: 1.0, icon: '📊', color: '#60a5fa' },
];

type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };
const TFS: { k: string; l: string; step: number }[] = [
    { k: '5', l: '5د', step: 5 * 60000 }, { k: '15', l: '15د', step: 15 * 60000 }, { k: '60', l: '1س', step: 3600000 },
    { k: '240', l: '4س', step: 4 * 3600000 }, { k: 'D', l: 'يوم', step: 86400000 }, { k: 'W', l: 'أسبوع', step: 7 * 86400000 },
];
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function genCandles(sym: Sym, tf: string): Candle[] {
    const step = TFS.find(t => t.k === tf)!.step;
    const r = rng(hash(sym.s + tf));
    const n = 88;
    const vol = sym.vol / 100 * Math.sqrt(step / 300000);
    let price = sym.base * (0.96 + r() * 0.06);
    const out: Candle[] = [];
    const trend = (r() - 0.42) * vol * 0.35;
    for (let i = 0; i < n; i++) {
        const drift = trend + (r() - 0.5) * vol * 2.1;
        const o = price;
        let c = o * (1 + drift);
        const hi = Math.max(o, c) * (1 + r() * vol * 0.9);
        const lo = Math.min(o, c) * (1 - r() * vol * 0.9);
        out.push({ t: Date.now() - (n - i) * step, o, h: hi, l: lo, c, v: Math.round((0.4 + r()) * sym.base * 30) });
        price = c;
    }
    return out;
}
const fmtPrice = (v: number, sym: Sym) => v.toLocaleString('en-US', { minimumFractionDigits: sym.dec, maximumFractionDigits: sym.dec });
const fmtVol = (v: number) => v >= 1e9 ? (v / 1e9).toFixed(2) + 'B' : v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v));
const pipe = (sym: Sym) => (sym.dec >= 4 ? '0.0001' : sym.dec === 0 ? '1' : '0.01');

/* synthetic positions */
type Pos = { id: string; sym: string; side: 'buy' | 'sell'; qty: number; entry: number; lev: number; tp?: number; sl?: number; at: string };
type Alert = { id: string; sym: string; price: number; dir: 'above' | 'below'; on: boolean };
const SEED_POS: Pos[] = [
    { id: 'p1', sym: 'BTCUSD', side: 'buy', qty: 0.15, entry: 94820, lev: 2, at: 'أمس 10:24' },
    { id: 'p2', sym: '2222.SR', side: 'buy', qty: 200, entry: 27.8, lev: 1, at: 'أمس 12:05', tp: 30.5, sl: 26.2 },
    { id: 'p3', sym: 'XAUUSD', side: 'sell', qty: 1, entry: 2662.4, lev: 5, at: 'اليوم 09:15' },
];
const IDEAS: { id: string; sym: string; side: 'buy' | 'sell'; title: string; author: string; time: string; likes: number; body: string; from: string; to: string }[] = [
    { id: 'i1', sym: 'BTCUSD', side: 'buy', title: 'بيتكوين يستهدف 100 ألف بعد اختراق القمة المحلية', author: 'محمد الفهد', time: 'قبل 12 دقيقة', likes: 284, body: 'الزخم الشرائي واضح مع تداول السعر فوق المتوسط المتحرك 50. أي تصحيح نحو 94,200 يمثل فرصة شراء جيدة بأهداف 98,500 ثم 102,000 ووقف تحت 91,800.', from: '#38bdf8', to: '#1d4ed8' },
    { id: 'i2', sym: '2222.SR', side: 'buy', title: 'أرامكو: توزيعات قوية ودعم عند 27.60', author: 'سارة التميمي', time: 'قبل ساعة', likes: 156, body: 'السهم يتداول في نطاق تجميعي منذ أسبوعين مع أحجام متزايدة. الاختراق فوق 28.50 يفتح الطريق إلى 30.00. وقف الخسارة تحت 27.20.', from: '#f472b6', to: '#9d174d' },
    { id: 'i3', sym: 'XAUUSD', side: 'sell', title: 'الذهب يواجه مقاومة عند 2665 دولار', author: 'خالد القحطاني', time: 'قبل 3 ساعات', likes: 98, body: 'شمعة انعكاسية على الإطار اليومي مع تشبع شرائي. نتوقع تصحيحاً نحو 2620 ثم 2605. الشراء فقط فوق 2672 بإغلاق يومي.', from: '#fbbf24', to: '#92400e' },
    { id: 'i4', sym: 'TASI', side: 'buy', title: 'تاسي نحو 12,500 بدعم من البنوك', author: 'فهد الدوسري', time: 'قبل 5 ساعات', likes: 74, body: 'قطاع البنوك يقود السوق مع نتائج قوية. المؤشر يحافظ على 12,000 كدعم رئيسي، واستهدفه التالي 12,500 ثم 12,800.', from: '#4ade80', to: '#166534' },
];

const TradingViewApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [symS, setSymS] = useState('BTCUSD');
    const sym = SYMS.find(s => s.s === symS)!;
    const [tf, setTf] = useState('60');
    const [tab, setTab] = useState<'chart' | 'watch' | 'ideas' | 'positions' | 'me'>('chart');
    const [candles, setCandles] = useState<Candle[]>(() => genCandles(sym, '60'));
    const [price, setPrice] = useState<number>(() => genCandles(sym, '60').slice(-1)[0].c);
    const [ind, setInd] = useState({ ma: true, vol: true, bb: false });
    const [symSheet, setSymSheet] = useState(false);
    const [symQ, setSymQ] = useState('');
    const [order, setOrder] = useState<{ side: 'buy' | 'sell' } | null>(null);
    const [qty, setQty] = useState('0.1');
    const [lev, setLev] = useState(1);
    const [tpsl, setTpsl] = useState(false);
    const [tp, setTp] = useState(''); const [sl, setSl] = useState('');
    const [positions, setPositions] = useState<Pos[]>(SEED_POS);
    const [bAl, setBal] = useState(12500);
    const [alertOpen, setAlertOpen] = useState(false);
    const [alertPrice, setAlertPrice] = useState('');
    const [alerts, setAlerts] = useState<Alert[]>([
        { id: 'a1', sym: 'BTCUSD', price: 98000, dir: 'above', on: true },
        { id: 'a2', sym: '2222.SR', price: 28.5, dir: 'above', on: true },
    ]);
    const [liked, setLiked] = useState<Record<string, boolean>>({});
    const [ideaOpen, setIdeaOpen] = useState<typeof IDEAS[number] | null>(null);
    const [symFilter, setSymFilter] = useState('الكل');
    const chartRef = useRef<HTMLDivElement | null>(null);

    /* switch symbol */
    useEffect(() => {
        const cs = genCandles(sym, tf);
        setCandles(cs); setPrice(cs[cs.length - 1].c);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [symS, tf]);

    /* live ticks */
    useEffect(() => {
        const id = window.setInterval(() => {
            setCandles(cs => {
                if (!cs.length) return cs;
                const last = { ...cs[cs.length - 1] };
                const vol = sym.vol / 100 * 0.12;
                const move = (Math.random() - 0.5) * vol * 2 * last.c;
                last.c = Math.max(0.0001, last.c + move);
                last.h = Math.max(last.h, last.c); last.l = Math.min(last.l, last.c);
                last.v += Math.round(Math.random() * sym.base * 2);
                const next = [...cs.slice(0, -1), last];
                setPrice(last.c);
                return next;
            });
            // alerts check
        }, 1600);
        return () => window.clearInterval(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [symS]);

    /* alert trigger */
    useEffect(() => {
        setAlerts(prev => {
            let changed = false;
            const nx = prev.map(a => {
                if (!a.on || a.sym !== symS) return a;
                const hit = a.dir === 'above' ? price >= a.price : price <= a.price;
                if (hit) { changed = true; toast.show(`🔔 تنبيه: ${sym.ar} ${a.dir === 'above' ? 'تجاوز' : 'كسر'} ${fmtPrice(a.price, sym)}`); }
                return hit ? { ...a, on: false } : a;
            });
            return changed ? nx : prev;
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [price]);

    const chg = ((price - candles[0].o) / candles[0].o) * 100;
    const up = chg >= 0;
    const high24 = Math.max(...candles.slice(-24).map(c => c.h));
    const low24 = Math.min(...candles.slice(-24).map(c => c.l));
    const lastC = candles[candles.length - 1];

    const closes = useMemo(() => candles.map(c => c.c), [candles]);
    const ma20 = useMemo(() => closes.map((_, i) => i < 19 ? null : closes.slice(i - 19, i + 1).reduce((a, b) => a + b, 0) / 20), [closes]);
    const ma50 = useMemo(() => closes.map((_, i) => i < 49 ? null : closes.slice(i - 49, i + 1).reduce((a, b) => a + b, 0) / 50), [closes]);

    /* chart geometry */
    const W = 360, chartH = 246, volH = 48, padT = 8;
    const vis = candles.slice(-46);
    const hi = Math.max(...vis.map(c => c.h), ...(ind.bb ? vis.map((c, i) => (ma20[closes.length - vis.length + i] || c.c) * 1.02) : []));
    const lo = Math.min(...vis.map(c => c.l), ...(ind.bb ? vis.map((c, i) => (ma20[closes.length - vis.length + i] || c.c) * 0.98) : []));
    const span = (hi - lo) || 1;
    const y = (p: number) => padT + (1 - (p - lo) / span) * (chartH - padT * 2);
    const cw = W / vis.length;
    const maxV = Math.max(...vis.map(c => c.v), 1);
    const startIdx = closes.length - vis.length;

    const pathOf = (arr: (number | null)[]) => {
        let d = '';
        arr.slice(startIdx).forEach((v, i) => {
            if (v == null) return;
            const x = i * cw + cw / 2;
            d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y(v).toFixed(1)}`;
        });
        return d;
    };
    const gridLevels = [0, 1, 2, 3, 4].map(i => hi - (span / 4) * i);

    const openOrder = (side: 'buy' | 'sell') => { setOrder({ side }); setQty(String(Number((50 / price).toFixed(sym.dec > 2 ? 4 : 2)) || 0.1)); setLev(1); setTpsl(false); setTp(''); setSl(''); };
    const qtyN = Math.max(0, Number(qty) || 0);
    const notional = qtyN * price;
    const margin = lev > 0 ? notional / lev : notional;
    const estFee = notional * 0.0004;
    const confirmOrder = () => {
        if (!order) return;
        if (qtyN <= 0) { toast.show('أدخل كمية صحيحة'); return; }
        if (margin > bAl) { toast.show('الرصيد غير كافٍ للهامش المطلوب'); return; }
        const p: Pos = { id: 'pos-' + Date.now(), sym: symS, side: order.side, qty: qtyN, entry: price, lev, tp: Number(tp) || undefined, sl: Number(sl) || undefined, at: 'الآن' };
        setPositions(prev => [p, ...prev]);
        setBal(b => b - estFee);
        setOrder(null); setTab('positions');
        toast.show(`تم فتح صفقة ${order.side === 'buy' ? 'شراء' : 'بيع'} على ${sym.ar} ✓`);
    };

    const pnlOf = (p: Pos) => {
        const s = SYMS.find(x => x.s === p.sym) || sym;
        const cur = p.sym === symS ? price : s.base;
        return (p.side === 'buy' ? cur - p.entry : p.entry - cur) / p.entry * p.qty * p.entry;
    };
    const closePos = (p: Pos) => {
        const pnl = pnlOf(p);
        setBal(b => b + pnl);
        setPositions(prev => prev.filter(x => x.id !== p.id));
        toast.show(`تم إغلاق الصفقة · ${pnl >= 0 ? 'ربح' : 'خسارة'} ${Math.abs(pnl).toFixed(2)} $`);
    };

    const addAlert = () => {
        const n = Number(alertPrice);
        if (!Number.isFinite(n) || n <= 0) { toast.show('أدخل سعراً صحيحاً للتنبيه'); return; }
        setAlerts(prev => [{ id: 'al-' + Date.now(), sym: symS, price: n, dir: n > price ? 'above' : 'below', on: true }, ...prev]);
        setAlertOpen(false); setAlertPrice('');
        toast.show('تم إنشاء التنبيه 🔔');
    };

    const cats = ['الكل', ...Array.from(new Set(SYMS.map(s => s.cat)))];
    const watchList = SYMS.filter(s => (symFilter === 'الكل' || s.cat === symFilter) && (!symQ.trim() || `${s.s} ${s.n} ${s.ar}`.toLowerCase().includes(symQ.trim().toLowerCase())));
    const priceOf = (s: Sym) => { if (s.s === symS) return price; const cs = genCandles(s, '60'); return cs[cs.length - 1].c; };
    const chgOf = (s: Sym) => { const cs = genCandles(s, '60'); return ((cs[cs.length - 1].c - cs[0].o) / cs[0].o) * 100; };
    const totalPnl = positions.reduce((a, p) => a + pnlOf(p), 0);

    const selectSym = (s: string) => { setSymS(s); setSymSheet(false); setSymQ(''); setTab('chart'); };

    const fmt = (v: number) => fmtPrice(v, sym);

    return (
        <div className="aspv-page ap1 dark p4tv">
            {/* top header */}
            <header className="p4tv-top">
                <button type="button" className="p4tv-symbtn" onClick={() => setSymSheet(true)}>
                    <span className="p4tv-symic" style={{ background: `${sym.color}22`, color: sym.color }}>{sym.icon || sym.s[0]}</span>
                    <div><b>{sym.ar}</b><small dir="ltr">{sym.s} · {sym.cat}</small></div>
                    <Ico n="chev-d" s={15} />
                </button>
                <button type="button" className="p4tv-alertbtn" aria-label="تنبيه" onClick={() => { setAlertPrice(String(Math.round(price * 1.01))); setAlertOpen(true); }}><Ico n="bell" s={19} />{alerts.some(a => a.on && a.sym === symS) && <i />}</button>
                <button type="button" className="p4tv-alertbtn" aria-label="بحث" onClick={() => { setSymSheet(true); setSymQ(''); }}><Ico n="search" s={19} /></button>
            </header>

            {tab === 'chart' && (
                <>
                    <div className="p4tv-pricebar">
                        <div className="p4tv-bigprice" style={{ color: up ? '#26a69a' : '#ef5350' }} dir="ltr">{fmt(price)}<small>{sym.cur}</small></div>
                        <span className={`p4tv-chg ${up ? 'up' : 'dn'}`} dir="ltr">{up ? '▲' : '▼'} {Math.abs(chg).toFixed(2)}%</span>
                        <div className="p4tv-stats">
                            <span><small>افتتاح</small><b dir="ltr">{fmt(lastC.o)}</b></span>
                            <span><small>أعلى</small><b dir="ltr">{fmt(high24)}</b></span>
                            <span><small>أدنى</small><b dir="ltr">{fmt(low24)}</b></span>
                            <span><small>حجم</small><b dir="ltr">{fmtVol(lastC.v)}</b></span>
                        </div>
                    </div>

                    <div className="p4tv-chartwrap">
                        <div className="p4tv-tfs">
                            {TFS.map(t => <button type="button" key={t.k} className={tf === t.k ? 'on' : ''} onClick={() => setTf(t.k)}>{t.l}</button>)}
                            <span className="p4tv-live"><i /> مباشر</span>
                        </div>
                        <div className="p4tv-chart" ref={chartRef}>
                            <svg viewBox={`0 0 ${W} 320`} preserveAspectRatio="none" className="p4tv-svg">
                                </svg>
                            <svg viewBox={`0 0 ${W} 320`} className="p4tv-svgmain">
                                {/* grid + price axis */}
                                {gridLevels.map((p, i) => (
                                    <g key={i}>
                                        <line x1="0" x2={W - 50} y1={y(p)} y2={y(p)} stroke="rgba(255,255,255,.055)" strokeWidth="1" />
                                        <text x={W - 46} y={y(p) + 3.5} fill="#787b86" fontSize="9.5" fontWeight="600" fontFamily="-apple-system, Segoe UI, sans-serif">{fmtPrice(p, sym)}</text>
                                    </g>
                                ))}
                                {/* volume */}
                                {ind.vol && vis.map((c, i) => {
                                    const h = (c.v / maxV) * volH;
                                    return <rect key={i} x={i * cw + cw * 0.2} y={chartH + 8 - h + 40} width={cw * 0.6} height={h} fill={c.c >= c.o ? 'rgba(38,166,154,.35)' : 'rgba(239,83,80,.35)'} rx="0.8" />;
                                })}
                                {/* BB */}
                                {ind.bb && vis.map((c, i) => {
                                    const m = ma20[startIdx + i]; if (m == null) return null;
                                    const top = y(m * 1.02), bot = y(m * 0.98);
                                    return <line key={i} x1={i * cw + cw / 2} x2={i * cw + cw / 2} y1={top} y2={bot} stroke="rgba(124,77,255,.25)" strokeWidth="1" />;
                                })}
                                {/* candles */}
                                {vis.map((c, i) => {
                                    const good = c.c >= c.o;
                                    const col = good ? '#26a69a' : '#ef5350';
                                    const x = i * cw + cw / 2;
                                    const bodyTop = y(Math.max(c.o, c.c));
                                    const bodyH = Math.max(1.4, Math.abs(y(c.o) - y(c.c)));
                                    const isLast = i === vis.length - 1;
                                    return (
                                        <g key={i}>
                                            <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth="1" />
                                            <rect x={x - Math.max(1.8, cw * 0.32)} y={bodyTop} width={Math.max(3.6, cw * 0.64)} height={bodyH} fill={isLast ? col : (good ? '#26a69a' : '#ef5350')} rx="0.8" />
                                        </g>
                                    );
                                })}
                                {/* MAs */}
                                {ind.ma && <path d={pathOf(ma20)} fill="none" stroke="#f5c542" strokeWidth="1.4" strokeLinejoin="round" />}
                                {ind.ma && <path d={pathOf(ma50)} fill="none" stroke="#42a5f5" strokeWidth="1.4" strokeLinejoin="round" />}
                                {/* last price line */}
                                <line x1="0" x2={W} y1={y(price)} y2={y(price)} stroke={up ? '#26a69a' : '#ef5350'} strokeWidth="1" strokeDasharray="3 3" opacity=".8" />
                                <g transform={`translate(${W - 50} ${Math.max(10, Math.min(300, y(price) - 9))})`} className="p4tv-lasttag">
                                    <rect width="50" height="18" rx="3" fill={up ? '#26a69a' : '#ef5350'} />
                                    <text x="25" y="12.5" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700" fontFamily="-apple-system, Segoe UI, sans-serif">{fmtPrice(price, sym)}</text>
                                </g>
                            </svg>
                        </div>
                        <div className="p4tv-indrow">
                            {([['ma', 'MA 20/50'], ['vol', 'الحجم'], ['bb', 'بولينجر']] as [keyof typeof ind, string][]).map(([k, l]) => (
                                <button type="button" key={k} className={ind[k] ? 'on' : ''} onClick={() => setInd(s => ({ ...s, [k]: !s[k] }))}>{l}</button>
                            ))}
                            <button type="button" onClick={() => toast.show('الأدوات: خط الاتجاه، فيبوناتشي، القنوات')}><Ico n="sliders" s={14} /> أدوات</button>
                        </div>
                    </div>
                </>
            )}

            {tab === 'watch' && (
                <div className="p4tv-panel">
                    <div className="p4tv-wsearch"><Ico n="search" s={16} /><input value={symQ} onChange={e => setSymQ(e.target.value)} placeholder="بحث عن رمز أو شركة…" aria-label="بحث" />{symQ && <button type="button" onClick={() => setSymQ('')}><Ico n="x" s={14} /></button>}</div>
                    <div className="p4tv-catchips">{cats.map(c => <button type="button" key={c} className={symFilter === c ? 'on' : ''} onClick={() => setSymFilter(c)}>{c}</button>)}</div>
                    <div className="p4tv-wlist">
                        {watchList.map(s => {
                            const p0 = priceOf(s), ch = chgOf(s);
                            return (
                                <button type="button" key={s.s} className={`p4tv-wrow${s.s === symS ? ' on' : ''}`} onClick={() => selectSym(s.s)}>
                                    <span className="p4tv-symic" style={{ background: `${s.color}22`, color: s.color }}>{s.icon || s.s[0]}</span>
                                    <div><b>{s.ar}</b><small dir="ltr">{s.s} · {s.n}</small></div>
                                    <span className="p4tv-wprice"><b dir="ltr">{fmtPrice(s.s === symS ? price : p0, s)}</b><small className={ch >= 0 ? 'up' : 'dn'} dir="ltr">{ch >= 0 ? '+' : ''}{ch.toFixed(2)}%</small></span>
                                </button>
                            );
                        })}
                        {!watchList.length && <div className="p4tv-empty"><Ico n="search" s={30} /><b>لا نتائج مطابقة</b></div>}
                    </div>
                </div>
            )}

            {tab === 'ideas' && (
                <div className="p4tv-panel">
                    <div className="p4tv-panelhead"><b>أفكار وتوصيات</b><small>مجتمع TradingView</small></div>
                    {IDEAS.map(it => {
                        const s = SYMS.find(x => x.s === it.sym)!;
                        return (
                            <div role="button" tabIndex={0} key={it.id} className="p4tv-ideacard" onClick={() => setIdeaOpen(it)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIdeaOpen(it); } }}>
                                <div className="p4tv-ideahead">
                                    <span className="p4tv-symic" style={{ background: `${s.color}22`, color: s.color }}>{s.icon || s.s[0]}</span>
                                    <div><b dir="ltr">{s.s}</b><small>{s.ar}</small></div>
                                    <em className={it.side === 'buy' ? 'buy' : 'sell'} dir="ltr">{it.side === 'buy' ? 'شراء Buy' : 'بيع Sell'}</em>
                                </div>
                                <b className="p4tv-ideatitle">{it.title}</b>
                                <p>{it.body}</p>
                                <div className="p4tv-ideafoot">
                                    <span style={{ background: `linear-gradient(135deg, ${it.from}, ${it.to})` }}>{it.author[0]}</span>
                                    <small>{it.author} · {it.time}</small>
                                    <button type="button" className={liked[it.id] ? 'on' : ''} onClick={e => { e.stopPropagation(); setLiked(l => ({ ...l, [it.id]: !l[it.id] })); }}><Ico n="heart" s={14} filled={!!liked[it.id]} /> {it.likes + (liked[it.id] ? 1 : 0)}</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {tab === 'positions' && (
                <div className="p4tv-panel">
                    <div className="p4tv-possum">
                        <div><small>الرصيد</small><b dir="ltr">${bAl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></div>
                        <div><small>الربح/الخسارة العائمة</small><b dir="ltr" className={totalPnl >= 0 ? 'up' : 'dn'}>{totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}</b></div>
                        <div><small>الصفقات المفتوحة</small><b>{positions.length}</b></div>
                    </div>
                    <div className="p4tv-panelhead"><b>الصفقات المفتوحة</b><small>تحديث لحظي</small></div>
                    {positions.map(p => {
                        const s = SYMS.find(x => x.s === p.sym)!;
                        const pnl = pnlOf(p);
                        const pct = (pnl / (p.entry * p.qty) * 100) * p.lev;
                        return (
                            <div key={p.id} className="p4tv-poscard">
                                <div className="p4tv-poshead">
                                    <span className="p4tv-symic" style={{ background: `${s.color}22`, color: s.color }}>{s.icon || s.s[0]}</span>
                                    <div><b>{s.ar}</b><small dir="ltr">{s.s} · {p.at} · x{p.lev}</small></div>
                                    <em className={p.side === 'buy' ? 'buy' : 'sell'}>{p.side === 'buy' ? 'شراء' : 'بيع'}</em>
                                </div>
                                <div className="p4tv-posgrid">
                                    <span><small>الكمية</small><b dir="ltr">{p.qty}</b></span>
                                    <span><small>سعر الدخول</small><b dir="ltr">{fmtPrice(p.entry, s)}</b></span>
                                    <span><small>السعر الحالي</small><b dir="ltr">{fmtPrice(p.sym === symS ? price : s.base, s)}</b></span>
                                    <span><small>الربح/الخسارة</small><b dir="ltr" className={pnl >= 0 ? 'up' : 'dn'}>{pnl >= 0 ? '+' : ''}${pnl.toFixed(2)} ({pct >= 0 ? '+' : ''}{pct.toFixed(1)}%)</b></span>
                                </div>
                                {(p.tp || p.sl) && <div className="p4tv-postp">{p.tp && <span>هدف: <b dir="ltr">{fmtPrice(p.tp, s)}</b></span>}{p.sl && <span>وقف: <b dir="ltr">{fmtPrice(p.sl, s)}</b></span>}</div>}
                                <div className="p4tv-posacts">
                                    <button type="button" onClick={() => closePos(p)}>إغلاق الصفقة</button>
                                    <button type="button" onClick={() => { setSymS(p.sym); setTab('chart'); }}>عرض الشارت</button>
                                </div>
                            </div>
                        );
                    })}
                    {!positions.length && <div className="p4tv-empty"><Ico n="chart" s={34} /><b>لا صفقات مفتوحة</b><p>افتح صفقة من الشارت وستظهر هنا مع الربح والخسارة اللحظية.</p><button type="button" onClick={() => setTab('chart')}>الذهاب للشارت</button></div>}
                    <div className="p4tv-panelhead"><b>التنبيهات</b><button type="button" onClick={() => { setAlertPrice(String(Math.round(price * 1.01))); setAlertOpen(true); }}><Ico n="plus" s={14} /> تنبيه جديد</button></div>
                    {alerts.map(a => (
                        <div key={a.id} className="p4tv-alertrow">
                            <span><Ico n="bell" s={16} /></span>
                            <div><b dir="ltr">{a.sym}</b><small>{a.dir === 'above' ? 'أعلى من' : 'أقل من'} {fmtPrice(a.price, SYMS.find(x => x.s === a.sym) || sym)}</small></div>
                            <button type="button" className={`p4tv-tog${a.on ? ' on' : ''}`} onClick={() => setAlerts(prev => prev.map(x => x.id === a.id ? { ...x, on: !x.on } : x))}>{a.on ? 'مفعّل' : 'موقوف'}</button>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'me' && (
                <div className="p4tv-panel">
                    <div className="p4tv-panelhead"><b>الحساب</b><small>حساب تجريبي</small></div>
                    <div className="p4tv-mecard">
                        <span className="p4tv-meav">أ</span>
                        <div><b>أبو سعد</b><small>usera1b2c3 · خطة Premium</small></div>
                        <em>Premium</em>
                    </div>
                    <div className="p4tv-possum">
                        <div><small>الرصيد</small><b dir="ltr">${bAl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></div>
                        <div><small>الربح العائم</small><b dir="ltr" className={totalPnl >= 0 ? 'up' : 'dn'}>{totalPnl >= 0 ? '+' : ''}${totalPnl.toFixed(2)}</b></div>
                        <div><small>صفقات</small><b>{positions.length}</b></div>
                    </div>
                    <div className="p4tv-rows">
                        {[['إضافة رصيد تجريبي', 'plus', () => { setBal(b => b + 10000); toast.show('تمت إضافة $10,000 رصيد تجريبي ✓'); }], ['التنبيهات', 'bell', () => setTab('positions')], ['الأفكار والتوصيات', 'sparkle', () => setTab('ideas')], ['سجل الصفقات', 'clock', () => toast.show('سجل الصفقات: 24 صفقة هذا الشهر')], ['الإعدادات', 'settings', () => toast.show('الإعدادات: الوضع الداكن · شموع خضراء/حمراء')], ['المساعدة', 'info', () => toast.show('مركز المساعدة: تعلم التداول من الصفر')]].map(([t, ic, fn]) => (
                            <button type="button" key={t as string} onClick={fn as () => void}><span><Ico n={ic as string} s={17} /></span><b>{t as string}</b><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                    <div className="p4tv-disclaim"><Ico n="shield" s={14} /> التداول ينطوي على مخاطر عالية. هذه بيانات تجريبية لأغراض العرض فقط.</div>
                </div>
            )}

            {/* bottom action bar */}
            {tab === 'chart' && (
                <div className="p4tv-actions">
                    <button type="button" className="sell" onClick={() => openOrder('sell')}><span>بيع</span><b dir="ltr">{fmt(Math.max(0.0001, price * 0.9999))}</b></button>
                    <div className="p4tv-mid">
                        <button type="button" onClick={() => { setSymS('BTCUSD'); setTab('chart'); }} aria-label="شارت"><Ico n="chart" s={20} /></button>
                    </div>
                    <button type="button" className="buy" onClick={() => openOrder('buy')}><span>شراء</span><b dir="ltr">{fmt(price * 1.0001)}</b></button>
                </div>
            )}

            <nav className="p4tv-nav">
                {([['chart', 'الشارت', 'chart'], ['watch', 'القائمة', 'list'], ['ideas', 'أفكار', 'sparkle'], ['positions', 'الصفقات', 'briefcase'], ['me', 'حسابي', 'person']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                    <button type="button" key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><Ico n={ic} s={20} filled={tab === k} /><span>{l}</span>{k === 'positions' && positions.length > 0 && <i>{positions.length}</i>}</button>
                ))}
            </nav>

            {/* symbol sheet */}
            {symSheet && (
                <P1Sheet title="اختر الرمز" onClose={() => { setSymSheet(false); setSymQ(''); }} className="ap1 dark p4tv-sheet">
                    <div className="p4tv-sheetbody">
                        <div className="p4tv-wsearch"><Ico n="search" s={16} /><input autoFocus value={symQ} onChange={e => setSymQ(e.target.value)} placeholder="BTC، أرامكو، ذهب…" aria-label="بحث" />{symQ && <button type="button" onClick={() => setSymQ('')}><Ico n="x" s={14} /></button>}</div>
                        <div className="p4tv-sheetlist">
                            {watchList.map(s => {
                                const ch = chgOf(s);
                                return (
                                    <button type="button" key={s.s} className={s.s === symS ? 'on' : ''} onClick={() => selectSym(s.s)}>
                                        <span className="p4tv-symic" style={{ background: `${s.color}22`, color: s.color }}>{s.icon || s.s[0]}</span>
                                        <div><b>{s.ar}</b><small dir="ltr">{s.s} · {s.n}</small></div>
                                        <span className="p4tv-wprice"><b dir="ltr">{fmtPrice(priceOf(s), s)}</b><small className={ch >= 0 ? 'up' : 'dn'} dir="ltr">{ch >= 0 ? '+' : ''}{ch.toFixed(2)}%</small></span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </P1Sheet>
            )}

            {/* order sheet */}
            {order && (
                <P1Sheet title={`${order.side === 'buy' ? 'شراء' : 'بيع'} ${sym.ar}`} onClose={() => setOrder(null)} className="ap1 dark p4tv-sheet">
                    <div className="p4tv-sheetbody">
                        <div className="p4tv-ordtop">
                            <div><small>السعر الحالي</small><b dir="ltr">{fmt(price)} <em>{sym.cur}</em></b></div>
                            <em className={order.side === 'buy' ? 'buy' : 'sell'}>{order.side === 'buy' ? 'شراء · Long' : 'بيع · Short'}</em>
                        </div>
                        <label className="p4tv-field"><span>الكمية ({sym.s})</span>
                            <div className="p4tv-qtyin"><button type="button" onClick={() => { const step = sym.dec > 2 ? 0.001 : sym.dec === 0 ? 1 : 0.01; setQty(String(Number(Math.max(step, qtyN - step).toFixed(4)))); }}>−</button><input type="number" inputMode="decimal" value={qty} onChange={e => setQty(e.target.value)} /><button type="button" onClick={() => { const step = sym.dec > 2 ? 0.001 : sym.dec === 0 ? 1 : 0.01; setQty(String(Number((qtyN + step).toFixed(4)))); }}>+</button></div>
                        </label>
                        <div className="p4tv-qchips">{[25, 50, 75, 100].map(p => <button type="button" key={p} onClick={() => { const target = (bAl * lev * p / 100) / price; setQty(String(Number(target.toFixed(sym.dec > 2 ? 4 : 2)))); }}>{p}%</button>)}</div>
                        <label className="p4tv-field"><span>الرافعة المالية: <b dir="ltr">x{lev}</b></span><input type="range" min={1} max={20} step={1} value={lev} onChange={e => setLev(Number(e.target.value))} /><div className="p4tv-levmarks"><small>x1</small><small>x5</small><small>x10</small><small>x20</small></div></label>
                        <div className="p4tv-toggle"><span><Ico n="shield" s={16} /> جني الأرباح / وقف الخسارة</span><button type="button" className={`p4tv-tog${tpsl ? ' on' : ''}`} onClick={() => setTpsl(t => !t)}>{tpsl ? 'مفعّل' : 'إيقاف'}</button></div>
                        {tpsl && (
                            <div className="p4tv-tprow">
                                <label className="p4tv-field"><span>جني الأرباح (TP)</span><input type="number" inputMode="decimal" value={tp} onChange={e => setTp(e.target.value)} placeholder={fmt(order.side === 'buy' ? price * 1.03 : price * 0.97)} /></label>
                                <label className="p4tv-field"><span>وقف الخسارة (SL)</span><input type="number" inputMode="decimal" value={sl} onChange={e => setSl(e.target.value)} placeholder={fmt(order.side === 'buy' ? price * 0.98 : price * 1.02)} /></label>
                            </div>
                        )}
                        <div className="p4tv-ordsum">
                            <div><span>القيمة الاسمية</span><b dir="ltr">${notional.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b></div>
                            <div><span>الهامش المطلوب</span><b dir="ltr">${margin.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b></div>
                            <div><span>العمولة التقديرية</span><b dir="ltr">${estFee.toFixed(2)}</b></div>
                            <div><span>الرصيد المتاح</span><b dir="ltr">${bAl.toLocaleString('en-US', { maximumFractionDigits: 2 })}</b></div>
                        </div>
                        <button type="button" className={`p4tv-confirm ${order.side}`} onClick={confirmOrder}>{order.side === 'buy' ? 'تأكيد أمر الشراء' : 'تأكيد أمر البيع'}</button>
                        <small className="p4tv-ordnote">لن يتم تنفيذ أي أوامر حقيقية — التداول تجريبي بالكامل.</small>
                    </div>
                </P1Sheet>
            )}

            {/* alert sheet */}
            {alertOpen && (
                <P1Sheet title="تنبيه سعري" onClose={() => setAlertOpen(false)} className="ap1 dark p4tv-sheet">
                    <div className="p4tv-sheetbody">
                        <div className="p4tv-ordtop"><div><small>{sym.ar}</small><b dir="ltr">{sym.s} · {fmt(price)}</b></div><em className="buy"><Ico n="bell" s={16} /></em></div>
                        <label className="p4tv-field"><span>نبّهني عندما يصل السعر إلى</span><input type="number" inputMode="decimal" autoFocus value={alertPrice} onChange={e => setAlertPrice(e.target.value)} placeholder={fmt(price * 1.02)} /></label>
                        <div className="p4tv-qchips">{[1, 2, 3, -1, -2].map(p => <button type="button" key={p} onClick={() => setAlertPrice(String(Number((price * (1 + p / 100)).toFixed(sym.dec > 2 ? 4 : 2))))}>{p > 0 ? '+' : ''}{p}%</button>)}</div>
                        <button type="button" className="p4tv-confirm buy" onClick={addAlert}>إنشاء التنبيه</button>
                    </div>
                </P1Sheet>
            )}

            {/* idea sheet */}
            {ideaOpen && (() => {
                const s = SYMS.find(x => x.s === ideaOpen.sym)!;
                return (
                    <P1Sheet title="فكرة تداول" onClose={() => setIdeaOpen(null)} className="ap1 dark p4tv-sheet">
                        <div className="p4tv-sheetbody">
                            <div className="p4tv-ordtop"><div><small>{ideaOpen.author} · {ideaOpen.time}</small><b dir="ltr">{s.s} · {s.ar}</b></div><em className={ideaOpen.side === 'buy' ? 'buy' : 'sell'}>{ideaOpen.side === 'buy' ? 'شراء' : 'بيع'}</em></div>
                            <h3 className="p4tv-ideatitlebig">{ideaOpen.title}</h3>
                            <p className="p4tv-ideabody">{ideaOpen.body}</p>
                            <div className="p4tv-ordsum"><div><span>الرمز</span><b dir="ltr">{s.s}</b></div><div><span>الاتجاه</span><b>{ideaOpen.side === 'buy' ? 'شراء' : 'بيع'}</b></div><div><span>الكاتب</span><b>{ideaOpen.author}</b></div><div><span>الإعجابات</span><b>{ideaOpen.likes + (liked[ideaOpen.id] ? 1 : 0)}</b></div></div>
                            <button type="button" className="p4tv-confirm buy" onClick={() => { setSymS(s.s); setIdeaOpen(null); setTab('chart'); }}>فتح الشارت</button>
                        </div>
                    </P1Sheet>
                );
            })()}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const P4_TRADING_SCREENS: Record<string, React.FC<ScreenProps>> = { tradingview: TradingViewApp };
