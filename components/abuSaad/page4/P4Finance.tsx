import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, P1Switch, useToast, P1Toast } from '../page1/P1Kit';
import './page4-finance.css';

const Ico = P1Icon;

/* =====================================================================
   Page 4 — Finance: Al Rajhi · SNB · Tamara · Tabby · PayPal · stc pay
   One engine, three modes: bank / bnpl (installments) / wallet
   ===================================================================== */
type Kind = 'bank' | 'bnpl' | 'wallet';
type Brand = {
    id: string; name: string; ar: string; kind: Kind; tagline: string;
    brand: string; brandText: string; accent: string; bg: string; card: string; text: string; sub: string;
    cardGrad: string; cardGrad2: string; dark?: boolean;
};
const CFG: Record<string, Brand> = {
    alrajhi: { id: 'alrajhi', name: 'Al Rajhi', ar: 'مصرف الراجحي', kind: 'bank', tagline: 'مصرفك… بثقة', brand: '#1f4e9c', brandText: '#fff', accent: '#f2b705', bg: '#f2f6fc', card: '#ffffff', text: '#0d2547', sub: '#67788f', cardGrad: 'linear-gradient(135deg, #1f4e9c 0%, #14336b 55%, #0b2147 100%)', cardGrad2: 'linear-gradient(135deg, #f2b705, #c98f00)' },
    snb: { id: 'snb', name: 'SNB', ar: 'الأهلي SNB', kind: 'bank', tagline: 'البنك الأهلي السعودي', brand: '#00a651', brandText: '#fff', accent: '#0e4d33', bg: '#f3f9f5', card: '#ffffff', text: '#0e3a29', sub: '#638070', cardGrad: 'linear-gradient(135deg, #0c7a45 0%, #075534 55%, #04331f 100%)', cardGrad2: 'linear-gradient(135deg, #7dd3ae, #2f9e6e)' },
    tamara: { id: 'tamara', name: 'Tamara', ar: 'تمارا', kind: 'bnpl', tagline: 'قسّمها على 4… بدون فوائد', brand: '#ff7a45', brandText: '#fff', accent: '#ff7a45', bg: '#fff8f3', card: '#ffffff', text: '#2b1a12', sub: '#8a766b', cardGrad: 'linear-gradient(135deg, #ff9a6c 0%, #ff7a45 50%, #e2592a 100%)', cardGrad2: 'linear-gradient(135deg, #ffe0cf, #ffb794)' },
    tabby: { id: 'tabby', name: 'Tabby', ar: 'تابي', kind: 'bnpl', tagline: 'اشترِ الآن… وادفع لاحقاً', brand: '#ff4f7d', brandText: '#fff', accent: '#ff4f7d', bg: '#fff7fa', card: '#ffffff', text: '#2a1a22', sub: '#8c6f7a', cardGrad: 'linear-gradient(135deg, #ff7a9c 0%, #ff4f7d 52%, #d62c5c 100%)', cardGrad2: 'linear-gradient(135deg, #ffe1e9, #ffb3c6)' },
    paypal: { id: 'paypal', name: 'PayPal', ar: 'باي بال', kind: 'wallet', tagline: 'حوّل واستلم حول العالم', brand: '#003087', brandText: '#fff', accent: '#009cde', bg: '#f5f8fc', card: '#ffffff', text: '#0c2340', sub: '#6a7d94', cardGrad: 'linear-gradient(135deg, #0070ba 0%, #003087 60%, #001c4d 100%)', cardGrad2: 'linear-gradient(135deg, #009cde, #005ea6)' },
    stcpay: { id: 'stcpay', name: 'stc pay', ar: 'stc pay', kind: 'wallet', tagline: 'محفظتك الرقمية', brand: '#6c2bd9', brandText: '#fff', accent: '#53fcb8', bg: '#f7f4ff', card: '#ffffff', text: '#231541', sub: '#7a6e94', cardGrad: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 55%, #2e1065 100%)', cardGrad2: 'linear-gradient(135deg, #53fcb8, #14b8a6)' },
};

type Tx = { id: string; title: string; sub: string; amount: number; at: string; cat: string; icon: string; income?: boolean; pending?: boolean };
const SEED_TX: Tx[] = [
    { id: 't1', title: 'ستاربكس', sub: 'الرياض · الملقا', amount: -27, at: 'اليوم 09:42', cat: 'مقاهي', icon: 'food' },
    { id: 't2', title: 'راتب شهر ديسمبر', sub: 'إيداع راتب', amount: 18500, at: 'اليوم 08:00', cat: 'دخل', icon: 'wallet', income: true },
    { id: 't3', title: 'بنده', sub: 'الرياض · النرجس', amount: -184.35, at: 'أمس 21:10', cat: 'تسوق', icon: 'cart' },
    { id: 't4', title: 'تطبيق كريم', sub: 'رحلة إلى العمل', amount: -32, at: 'أمس 07:35', cat: 'مشاوير', icon: 'car' },
    { id: 't5', title: 'تحويل إلى عبدالله', sub: 'حوالة محلية', amount: -500, at: 'أمس 14:22', cat: 'تحويل', icon: 'send' },
    { id: 't6', title: 'فاتورة الكهرباء', sub: 'السعودية للكهرباء', amount: -214.6, at: '22 ديسمبر', cat: 'فواتير', icon: 'file' },
    { id: 't7', title: 'أمازون', sub: 'Amazon.sa', amount: -156.9, at: '21 ديسمبر', cat: 'تسوق', icon: 'bag' },
    { id: 't8', title: 'استرداد نقدي', sub: 'مكافآت البطاقة', amount: 25, at: '20 ديسمبر', cat: 'مكافآت', icon: 'gift', income: true },
];
type Beneficiary = { id: string; n: string; bank: string; acct: string; from: string; to: string; fav?: boolean; intl?: boolean };
const SEED_BEN: Beneficiary[] = [
    { id: 'b1', n: 'عبدالله الحربي', bank: 'مصرف الراجحي', acct: 'SA44 8000 0000 6080 1016 7519', from: '#f59e0b', to: '#b45309', fav: true },
    { id: 'b2', n: 'والدتي', bank: 'البنك الأهلي SNB', acct: 'SA03 1000 0000 1234 5678 9012', from: '#ec4899', to: '#831843', fav: true },
    { id: 'b3', n: 'محمد الشهري', bank: 'بنك الرياض', acct: 'SA12 2000 0000 9876 5432 1098', from: '#0ea5e9', to: '#1e3a8a' },
    { id: 'b4', n: 'شركة الماسة', bank: 'بنك الإنماء', acct: 'SA90 0500 0000 5555 4444 3333', from: '#22c55e', to: '#14532d', intl: true },
];
type Bill = { id: string; n: string; org: string; amount: number; due: string; icon: string; color: string; paid?: boolean };
const SEED_BILLS: Bill[] = [
    { id: 'bl1', n: 'الكهرباء', org: 'السعودية للكهرباء', amount: 214.6, due: '2026-12-28', icon: 'sparkle', color: '#f59e0b' },
    { id: 'bl2', n: 'المياه', org: 'شركة المياه الوطنية', amount: 78.5, due: '2026-12-30', icon: 'drop', color: '#0ea5e9' },
    { id: 'bl3', n: 'الجوال', org: 'stc', amount: 199, due: '2027-01-03', icon: 'phone', color: '#6c2bd9' },
    { id: 'bl4', n: 'الإنترنت', org: 'موبايلي فايبر', amount: 150, due: '2027-01-05', icon: 'wifi', color: '#16a34a' },
    { id: 'bl5', n: 'المخالفات', org: 'أبشر · المرور', amount: 150, due: '2027-01-10', icon: 'car', color: '#ef4444' },
];
type Store = { id: string; n: string; cat: string; from: string; to: string; emoji: string; min: number };
const STORES: Store[] = [
    { id: 's1', n: 'نون', cat: 'تسوق إلكتروني', from: '#feee00', to: '#c9bd00', emoji: '🛍️', min: 100 },
    { id: 's2', n: 'إكسترا', cat: 'إلكترونيات', from: '#0b5fff', to: '#063aa8', emoji: '💻', min: 200 },
    { id: 's3', n: 'أمازون', cat: 'تسوق إلكتروني', from: '#ff9900', to: '#b36a00', emoji: '📦', min: 100 },
    { id: 's4', n: 'جرير', cat: 'كتب وأجهزة', from: '#f5c400', to: '#b38f00', emoji: '📚', min: 100 },
    { id: 's5', n: 'إيس', cat: 'أثاث منزلي', from: '#e11d48', to: '#850f2c', emoji: '🛋️', min: 300 },
    { id: 's6', n: 'الراجحي للتمويل', cat: 'سيارات', from: '#1f4e9c', to: '#0b2147', emoji: '🚗', min: 500 },
    { id: 's7', n: 'فلاي ناس', cat: 'سفر وطيران', from: '#6c2c91', to: '#3b0f55', emoji: '✈️', min: 300 },
    { id: 's8', n: 'شي إن', cat: 'أزياء', from: '#1c1c1e', to: '#000000', emoji: '👗', min: 80 },
];
type Order = { id: string; store: string; emoji: string; total: number; paid: number; left: number; at: string; from: string; to: string };
const SEED_ORDERS: Order[] = [
    { id: 'TMR-88410', store: 'نون', emoji: '🛍️', total: 680, paid: 170, left: 3, at: 'قبل يومين', from: '#feee00', to: '#c9bd00' },
    { id: 'TMR-88117', store: 'إكسترا', emoji: '💻', total: 2400, paid: 600, left: 3, at: 'قبل 6 أيام', from: '#0b5fff', to: '#063aa8' },
];

const money = (n: number, cur = 'ر.س') => `${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })} ${cur}`;
const nowAt = () => new Intl.DateTimeFormat('ar-SA-u-gregory-nu-latn', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Riyadh' }).format(new Date());

const QrBox: React.FC<{ seed?: string; size?: number }> = ({ size = 168 }) => {
    const cells: boolean[] = [];
    for (let i = 0; i < 21 * 21; i++) cells.push(((i * 2654435761) >>> 0) % 7 < 3);
    const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= 14 && y < 7) || (x < 7 && y >= 14);
    return (
        <svg width={size} height={size} viewBox="0 0 21 21" className="p4fin-qr" shapeRendering="crispEdges">
            <rect width="21" height="21" fill="#fff" />
            {cells.map((c, i) => {
                const x = i % 21, y = Math.floor(i / 21);
                const ring = finder(x, y) ? (((x % 14) === 0 || (x % 14) === 6 || (y % 14) === 0 || (y % 14) === 6) || ((x % 14) >= 2 && (x % 14) <= 4 && (y % 14) >= 2 && (y % 14) <= 4)) : c && !((x >= 6 && x <= 8 && y < 9) || (y >= 6 && y <= 8 && x < 9) || (x >= 12 && x <= 14 && y < 9) || (y >= 12 && y <= 14 && x < 9));
                return ring ? <rect key={i} x={x} y={y} width="1" height="1" fill="#111" /> : null;
            })}
        </svg>
    );
};

const FinanceApp: React.FC<ScreenProps & { cfg: Brand }> = ({ cfg }) => {
    const toast = useToast();
    const kind = cfg.kind;
    const [tab, setTab] = useState('home');
    const [hide, setHide] = useState(false);
    const [balance, setBalance] = useState(kind === 'bank' ? 18420.55 : kind === 'bnpl' ? 6000 : 3240.8);
    const [txs, setTxs] = useState<Tx[]>(kind === 'bank' ? SEED_TX : kind === 'bnpl' ? [
        { id: 'n1', title: 'قسط نون', sub: 'القسط الثاني من 4', amount: -170, at: 'اليوم', cat: 'أقساط', icon: 'bag' },
        { id: 'n2', title: 'قسط إكسترا', sub: 'القسط الأول من 4', amount: -600, at: 'أمس', cat: 'أقساط', icon: 'laptop' },
        { id: 'n3', title: 'دفع مبكر', sub: 'إكسترا · خصم 5%', amount: 25, at: 'أمس', cat: 'مكافآت', icon: 'gift', income: true },
        { id: 'n4', title: 'شي إن', sub: 'طلب جديد · 4 أقساط', amount: 0, at: '20 ديسمبر', cat: 'مشتريات', icon: 'bag', pending: true },
    ] : [
        { id: 'w1', title: 'تحويل من عبدالله', sub: 'استلمت', amount: 450, at: 'اليوم', cat: 'تحويل', icon: 'send', income: true },
        { id: 'w2', title: 'شحن رصيد', sub: 'من بطاقة مدى •••• 4821', amount: 300, at: 'أمس', cat: 'شحن', icon: 'plus' },
        { id: 'w3', title: 'فاتورة الجوال', sub: 'stc', amount: -199, at: 'أمس', cat: 'فواتير', icon: 'phone' },
        { id: 'w4', title: 'شوب آند شيب', sub: 'الرياض بارك', amount: -86.5, at: '21 ديسمبر', cat: 'تسوق', icon: 'cart' },
        { id: 'w5', title: 'دفع QR', sub: 'كافيه دروب', amount: -27, at: '20 ديسمبر', cat: 'مقاهي', icon: 'qr' },
    ]);
    const [ben, setBen] = useState<Beneficiary[]>(SEED_BEN);
    const [bills, setBills] = useState<Bill[]>(SEED_BILLS.map(b => ({ ...b, paid: false })));
    const [orders, setOrders] = useState<Order[]>(SEED_ORDERS.map(o => ({ ...o, id: (cfg.id === 'tabby' ? 'TBY-' : 'TMR-') + o.id.split('-')[1] })));
    const [frozen, setFrozen] = useState(false);
    const [showCard, setShowCard] = useState(false);
    const [online, setOnline] = useState(true);
    const [notif, setNotif] = useState(true);

    // transfer
    const [xferOpen, setXferOpen] = useState(false);
    const [xStep, setXStep] = useState<'pick' | 'amount' | 'confirm' | 'done'>('pick');
    const [xBen, setXBen] = useState<Beneficiary | null>(null);
    const [xAmount, setXAmount] = useState('');
    const [xNote, setXNote] = useState('');
    const [newBen, setNewBen] = useState(false);
    const [nbName, setNbName] = useState(''); const [nbBank, setNbBank] = useState('مصرف الراجحي'); const [nbIban, setNbIban] = useState('');
    const [intl, setIntl] = useState('');
    const [xErr, setXErr] = useState('');
    const [lastX, setLastX] = useState<{ name: string; amount: number; bank: string; ref: string } | null>(null);

    // bills
    const [payBill, setPayBill] = useState<Bill | null>(null);
    // cards
    const [cardOpen, setCardOpen] = useState(false);
    const [limit, setLimit] = useState(15000);
    // bnpl
    const [buyStore, setBuyStore] = useState<Store | null>(null);
    const [buyAmt, setBuyAmt] = useState('');
    const [bErr, setBErr] = useState('');
    const [planOpen, setPlanOpen] = useState<Order | null>(null);
    // wallet
    const [topOpen, setTopOpen] = useState(false); const [topAmt, setTopAmt] = useState(''); const [topSrc, setTopSrc] = useState('مدى •••• 4821');
    const [qrOpen, setQrOpen] = useState(false); const [reqName, setReqName] = useState(''); const [reqAmt, setReqAmt] = useState('');
    const [fx, setFx] = useState<'SAR' | 'USD' | 'EUR'>('SAR');
    const [bankSheet, setBankSheet] = useState(false);
    const [requestOpen, setRequestOpen] = useState(false);

    const cur = fx === 'USD' ? '$' : fx === 'EUR' ? '€' : '';
    const displayBal = fx === 'USD' ? balance / 3.75 : fx === 'EUR' ? balance / 4.08 : balance;

    const addTx = (t: Omit<Tx, 'id'>) => setTxs(prev => [{ ...t, id: 'x-' + Date.now() }, ...prev]);

    /* ---------- transfer helpers ---------- */
    const startXfer = (b?: Beneficiary) => {
        if (b) { setXBen(b); setXStep('amount'); } else { setXBen(null); setXStep('pick'); }
        setXAmount(''); setXNote(''); setXErr(''); setXferOpen(true);
    };
    const nextAmount = () => {
        const n = Number(xAmount);
        if (!xAmount.trim() || !Number.isFinite(n) || n <= 0) { setXErr('أدخل مبلغاً صحيحاً'); return; }
        if (n > balance) { setXErr('الرصيد غير كافٍ لإتمام التحويل'); return; }
        if (n < 1) { setXErr('الحد الأدنى للتحويل 1 ر.س'); return; }
        if (xBen?.intl && n > 10000) { setXErr('الحد الأقصى للتحويل الدولي 10,000 ر.س'); return; }
        setXErr(''); setXStep('confirm');
    };
    const doXfer = () => {
        if (!xBen) return;
        const n = Number(xAmount);
        setBalance(b => b - n);
        addTx({ title: `تحويل إلى ${xBen.n}`, sub: xNote.trim() || 'حوالة محلية', amount: -n, at: `اليوم ${nowAt()}`, cat: 'تحويل', icon: 'send' });
        setLastX({ name: xBen.n, amount: n, bank: xBen.bank, ref: 'TR' + Math.floor(100000000 + Math.random() * 899999999) });
        setXStep('done');
        toast.show('تم التحويل بنجاح ✓');
    };
    const saveBen = () => {
        if (!nbName.trim() || nbIban.replace(/\s/g, '').length < 10) { setXErr('أدخل الاسم ورقم الآيبان بشكل صحيح'); return; }
        const b: Beneficiary = { id: 'b-' + Date.now(), n: nbName.trim(), bank: nbBank, acct: nbIban.trim(), from: '#0ea5e9', to: '#1e3a8a' };
        setBen(prev => [b, ...prev]); setXBen(b); setNewBen(false); setXErr(''); setXStep('amount');
        toast.show('تمت إضافة المستفيد ✓');
    };

    /* ---------- bills ---------- */
    const confirmPayBill = () => {
        if (!payBill) return;
        if (payBill.amount > balance) { toast.show('الرصيد غير كافٍ'); return; }
        setBalance(b => b - payBill.amount);
        setBills(prev => prev.map(x => x.id === payBill.id ? { ...x, paid: true } : x));
        addTx({ title: `فاتورة ${payBill.n}`, sub: payBill.org, amount: -payBill.amount, at: `اليوم ${nowAt()}`, cat: 'فواتير', icon: payBill.icon });
        toast.show(`تم سداد فاتورة ${payBill.n} ✓`);
        setPayBill(null);
    };

    /* ---------- bnpl ---------- */
    const calcPlan = (amt: number) => {
        const total = Math.round(amt * 1.0 * 100) / 100;
        const per = Math.round((total / 4) * 100) / 100;
        return { per, rest: total - per * 3, total };
    };
    const buyNow = () => {
        if (!buyStore) return;
        const n = Number(buyAmt);
        if (!Number.isFinite(n) || n < buyStore.min) { setBErr(`الحد الأدنى للتقسيط في ${buyStore.n} هو ${buyStore.min} ر.س`); return; }
        if (n > balance) { setBErr(`الحد المتاح للتقسيط ${money(balance)} فقط`); return; }
        const p = calcPlan(n);
        setBalance(b => b - p.total);
        const o: Order = { id: (cfg.id === 'tabby' ? 'TBY-' : 'TMR-') + Math.floor(10000 + Math.random() * 89999), store: buyStore.n, emoji: buyStore.emoji, total: p.total, paid: p.per, left: 3, at: 'الآن', from: buyStore.from, to: buyStore.to };
        setOrders(prev => [o, ...prev]);
        addTx({ title: `قسط ${buyStore.n}`, sub: 'القسط الأول من 4', amount: -p.per, at: `اليوم ${nowAt()}`, cat: 'أقساط', icon: 'bag' });
        setBuyStore(null); setBuyAmt(''); setBErr('');
        toast.show(`تمت الموافقة! قسّطنا ${money(p.total)} على 4 دفعات ✓`);
    };
    const payInstallment = (o: Order) => {
        const p = calcPlan(o.total);
        if (balance < p.per) { toast.show('الرصيد غير كافٍ'); return; }
        setBalance(b => b - p.per);
        setOrders(prev => prev.map(x => x.id === o.id ? { ...x, left: Math.max(0, x.left - 1), paid: x.paid + p.per } : x));
        addTx({ title: `قسط ${o.store}`, sub: `القسط ${5 - o.left} من 4`, amount: -p.per, at: `اليوم ${nowAt()}`, cat: 'أقساط', icon: 'bag' });
        setPlanOpen(null); toast.show('تم سداد القسط بنجاح ✓');
    };
    const payEarly = (o: Order) => {
        const p = calcPlan(o.total);
        const remain = o.left * p.per;
        if (balance < remain) { toast.show('الرصيد غير كافٍ'); return; }
        setBalance(b => b - remain);
        setOrders(prev => prev.map(x => x.id === o.id ? { ...x, left: 0, paid: o.total } : x));
        addTx({ title: `سداد مبكر · ${o.store}`, sub: 'استفدت من خصم السداد المبكر', amount: -remain, at: `اليوم ${nowAt()}`, cat: 'أقساط', icon: 'gift' });
        setPlanOpen(null); toast.show('تم السداد المبكر بالكامل 🎉');
    };

    /* ---------- wallet ---------- */
    const topUp = () => {
        const n = Number(topAmt);
        if (!Number.isFinite(n) || n < 10) { toast.show('أدخل مبلغاً لا يقل عن 10 ر.س'); return; }
        setBalance(b => b + n);
        addTx({ title: 'شحن رصيد', sub: 'من ' + topSrc, amount: n, at: `اليوم ${nowAt()}`, cat: 'شحن', icon: 'plus', income: true });
        setTopOpen(false); setTopAmt(''); toast.show(`تم شحن ${money(n)} ✓`);
    };
    const sendRequest = () => {
        const n = Number(reqAmt);
        if (!reqName.trim() || !Number.isFinite(n) || n <= 0) { toast.show('أدخل الاسم والمبلغ'); return; }
        setRequestOpen(false);
        toast.show(`تم إرسال طلب ${money(n)} إلى ${reqName.trim()} ✓`);
        addTx({ title: `طلب مبلغ من ${reqName.trim()}`, sub: 'طلب دفع · قيد الانتظار', amount: 0, at: `اليوم ${nowAt()}`, cat: 'تحويل', icon: 'send', pending: true });
        setReqName(''); setReqAmt('');
    };
    const doTopupBill = () => {
        setBalance(b => b + 100);
        addTx({ title: 'شحن رصيد من stc pay', sub: 'بطاقة مدى •••• 4821', amount: 100, at: `اليوم ${nowAt()}`, cat: 'شحن', icon: 'plus', income: true });
        toast.show('تم شحن 100 ر.س من stc pay ✓');
    };
    const resetDemo = () => { toast.show('تم تحديث البيانات ✓'); };

    const unpaidCount = bills.filter(b => !b.paid).length;
    const hiddenBal = hide ? '••••••' : `${cur}${displayBal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    /* ---------- small pieces ---------- */
    const TxRow: React.FC<{ t: Tx }> = ({ t }) => (
        <div className="p4fin-txrow">
            <span className="p4fin-txic"><Ico n={t.icon} s={18} /></span>
            <div className="p4fin-txmain"><b>{t.title}</b><small>{t.sub} · {t.at}</small></div>
            <div className={`p4fin-txamt${t.income ? ' plus' : ''}${t.pending ? ' pend' : ''}`}>
                {t.pending ? 'قيد الانتظار' : t.amount === 0 ? '—' : `${t.income ? '+' : '−'}${money(t.amount)}`}
                {t.pending && <em>معلق</em>}
            </div>
        </div>
    );

    const kindTabs: [string, string, string][] = kind === 'bank'
        ? [['home', 'الرئيسية', 'home'], ['accounts', 'الحسابات', 'wallet'], ['transfer', 'تحويل', 'send'], ['cards', 'البطاقات', 'card'], ['me', 'المزيد', 'grid']]
        : kind === 'bnpl'
            ? [['home', 'الرئيسية', 'home'], ['stores', 'المتاجر', 'bag'], ['transfer', 'قسّمها', 'card'], ['orders', 'طلباتي', 'file'], ['me', 'حسابي', 'person']]
            : [['home', 'الرئيسية', 'home'], ['transfer', 'تحويل', 'send'], ['bills', 'الفواتير', 'file'], ['qr', 'رمز QR', 'qr'], ['me', 'حسابي', 'person']];

    /* ================================================= HEADER */
    const header = (
        <header className="p4fin-head">
            <div className="p4fin-headrow">
                <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={40} />
                <div className="p4fin-hello"><small>مساء الخير 👋</small><b>أبو سعد</b></div>
                <span className="p4fin-brandlogo" dir="ltr">{cfg.id === 'alrajhi' ? <i className="p4fin-mark" /> : null}{cfg.name}</span>
                <button type="button" className="p4fin-bell" aria-label="الإشعارات" onClick={() => toast.show(notif ? 'لديك 2 إشعارات: تم إيداع الراتب · فاتورة الكهرباء مستحقة' : 'الإشعارات موقوفة')}><Ico n="bell" s={19} /><i /></button>
            </div>
        </header>
    );

    /* ================================================= HOME TAB */
    const homeTab = (
        <div className="p4fin-body" key="home">
            {kind === 'bank' && (
                <>
                    <div className="p4fin-balcard" style={{ background: cfg.cardGrad }}>
                        <div className="p4fin-balhead">
                            <span><small>الرصيد المتاح</small><b>{hiddenBal}<em>ر.س</em></b></span>
                            <button type="button" aria-label="إظهار الرصيد" onClick={() => setHide(h => !h)}><Ico n={hide ? 'eyeoff' : 'eye'} s={19} /></button>
                        </div>
                        <div className="p4fin-balacct"><span>الحساب الجاري</span><b dir="ltr">SA44 8000 •••• 7519</b></div>
                        <div className="p4fin-balacts">
                            <button type="button" onClick={() => startXfer()}><span><Ico n="send" s={18} /></span>تحويل</button>
                            <button type="button" onClick={() => { setTab('bills'); }}><span><Ico n="file" s={18} /></span>فواتير</button>
                            <button type="button" onClick={() => { setTab('cards'); }}><span><Ico n="card" s={18} /></span>البطاقات</button>
                            <button type="button" onClick={() => { setTab('accounts'); }}><span><Ico n="wallet" s={18} /></span>الحسابات</button>
                        </div>
                    </div>
                    <div className="p4fin-quick">
                        {[['إضافة مستفيد', 'user-plus', () => { xOpenNew(); setNewBen(true); }], ['سداد فاتورة', 'file', () => setTab('bills')], ['تحويل دولي', 'globe', () => startXfer(ben.find(b => b.intl))], ['البطاقة', 'card', () => setCardOpen(true)]].map(([l, ic, fn]) => (
                            <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span>{l as string}</button>
                        ))}
                    </div>
                    <div className="p4fin-txwrap">
                        <div className="p4fin-sec"><b>آخر العمليات</b><button type="button" onClick={() => { setTab('accounts'); }}>الكل <Ico n="chev-l" s={13} /></button></div>
                        {txs.slice(0, 6).map(t => <TxRow key={t.id} t={t} />)}
                    </div>
                    <div className="p4fin-promo" onClick={() => toast.show('عرض التمويل الشخصي: هامش ربح 4.2% · اطلب الآن')}>
                        <span><Ico n="sparkle" s={20} /></span><div><b>تمويل شخصي حتى 500,000 ر.س</b><small>موافقة فورية · هامش ربح تنافسي</small></div><Ico n="chev-l" s={16} />
                    </div>
                </>
            )}

            {kind === 'bnpl' && (
                <>
                    <div className="p4fin-balcard" style={{ background: cfg.cardGrad }}>
                        <div className="p4fin-balhead">
                            <span><small>الحد المتاح للتقسيط</small><b>{hiddenBal}<em>ر.س</em></b></span>
                            <button type="button" aria-label="إظهار" onClick={() => setHide(h => !h)}><Ico n={hide ? 'eyeoff' : 'eye'} s={19} /></button>
                        </div>
                        <div className="p4fin-bnplbar"><i style={{ width: `${Math.min(100, (balance / 8000) *100)}%` }} /><span>حدك الإجمالي 8,000 ر.س</span></div>
                        <div className="p4fin-balacts">
                            <button type="button" onClick={() => setTab('stores')}><span><Ico n="bag" s={18} /></span>تسوّق الآن</button>
                            <button type="button" onClick={() => { setTab('transfer'); }}><span><Ico n="card" s={18} /></span>قسّم مبلغاً</button>
                            <button type="button" onClick={() => setTab('orders')}><span><Ico n="file" s={18} /></span>طلباتي</button>
                            <button type="button" onClick={() => { setTab('me'); }}><span><Ico n="wallet" s={18} /></span>المحفظة</button>
                        </div>
                    </div>
                    <div className="p4fin-steps3">
                        {[['1', 'اختر المتجر', 'أو أي متجر شريك'], ['2', 'قسّمها على 4', 'بدون فوائد أو رسوم'], ['3', 'استلم فوراً', 'وادفع أول دفعة']].map(([n, t, s]) => (
                            <div key={n}><span>{n}</span><b>{t}</b><small>{s}</small></div>
                        ))}
                    </div>
                    <div className="p4fin-txwrap">
                        <div className="p4fin-sec"><b>أقساطك القادمة</b><button type="button" onClick={() => setTab('orders')}>إدارة <Ico n="chev-l" s={13} /></button></div>
                        {orders.map(o => {
                            const p = calcPlan(o.total);
                            return (
                                <button type="button" key={o.id} className="p4fin-instrow" onClick={() => setPlanOpen(o)}>
                                    <span className="p4fin-storeic" style={{ background: `linear-gradient(135deg, ${o.from}, ${o.to})` }}>{o.emoji}</span>
                                    <div><b>{o.store}</b><small>{o.left > 0 ? `القسط القادم ${money(p.per)} · متبقي ${o.left} أقساط` : 'مكتمل السداد ✓'}</small></div>
                                    <em className={o.left === 0 ? 'done' : ''}>{o.left > 0 ? `${money(p.per)}` : 'مكتمل'}</em>
                                </button>
                            );
                        })}
                    </div>
                    <div className="p4fin-txwrap">
                        <div className="p4fin-sec"><b>آخر النشاطات</b></div>
                        {txs.slice(0, 4).map(t => <TxRow key={t.id} t={t} />)}
                    </div>
                    <div className="p4fin-promo" onClick={() => setTab('stores')}><span><Ico n="gift" s={20} /></span><div><b>كاش باك 5% من نون وإكسترا</b><small>عند الدفع عبر {cfg.ar} خلال ديسمبر</small></div><Ico n="chev-l" s={16} /></div>
                </>
            )}

            {kind === 'wallet' && (
                <>
                    <div className="p4fin-balcard" style={{ background: cfg.cardGrad }}>
                        <div className="p4fin-balhead">
                            <span><small>{cfg.id === 'paypal' ? 'رصيد PayPal' : 'رصيد المحفظة'}</small><b>{hiddenBal}<em>ر.س</em></b></span>
                            <button type="button" aria-label="إظهار" onClick={() => setHide(h => !h)}><Ico n={hide ? 'eyeoff' : 'eye'} s={19} /></button>
                        </div>
                        <div className="p4fin-fxrow">
                            {(['SAR', 'USD', 'EUR'] as const).map(f => <button type="button" key={f} className={fx === f ? 'on' : ''} onClick={() => setFx(f)}>{f === 'SAR' ? 'ر.س SAR' : f === 'USD' ? '$ USD' : '€ EUR'}</button>)}
                        </div>
                        <div className="p4fin-balacts">
                            <button type="button" onClick={() => startXfer()}><span><Ico n="send" s={18} /></span>إرسال</button>
                            <button type="button" onClick={() => { if (cfg.id === 'paypal') setRequestOpen(true); else setQrOpen(true); }}><span><Ico n={cfg.id === 'paypal' ? 'download' : 'qr'} s={18} /></span>{cfg.id === 'paypal' ? 'طلب مبلغ' : 'استلام QR'}</button>
                            <button type="button" onClick={() => setTopOpen(true)}><span><Ico n="plus" s={18} /></span>شحن</button>
                            <button type="button" onClick={() => { setTab(cfg.id === 'paypal' ? 'bills' : 'qr'); }}><span><Ico n="file" s={18} /></span>{cfg.id === 'paypal' ? 'الفواتير' : 'رمز QR'}</button>
                        </div>
                    </div>
                    <div className="p4fin-quick">
                        {[['تحويل سريع', 'send', () => startXfer()], ['شحن الرصيد', 'plus', () => setTopOpen(true)], ['طلب مبلغ', 'download', () => setRequestOpen(true)], ['سجل العمليات', 'list', () => { setTab('me'); toast.show('سجل العمليات: ' + txs.length + ' عملية'); }]].map(([l, ic, fn]) => (
                            <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span>{l as string}</button>
                        ))}
                    </div>
                    <div className="p4fin-txwrap">
                        <div className="p4fin-sec"><b>النشاط الأخير</b><small>{txs.length} عملية</small></div>
                        {txs.map(t => <TxRow key={t.id} t={t} />)}
                    </div>
                </>
            )}
            <div className="p4fin-safe"><Ico n="shield" s={15} /> جميع عملياتك مشفّرة ومحمية · {cfg.ar}</div>
        </div>
    );

    const xOpenNew = () => { setXBen(null); setXStep('pick'); setXferOpen(true); setXErr(''); setXAmount(''); setXNote(''); };

    /* ================================================= OTHER TABS */
    const accountsTab = (
        <div className="p4fin-body" key="accounts">
            <div className="p4fin-pagehead"><h2>حساباتي</h2><small>إجمالي {hide ? '••••' : money(balance)}</small></div>
            {[
                { n: 'الحساب الجاري', no: 'SA44 8000 •••• 7519', bal: balance, ic: 'wallet', cur: 'ر.س' },
                { n: 'حساب التوفير', no: 'SA44 8000 •••• 2204', bal: 45000, ic: 'bank', cur: 'ر.س' },
                { n: 'وديعة لمدة 3 أشهر', no: 'OD-99231', bal: 25000, ic: 'chart', cur: 'ر.س' },
                { n: 'محفظة الأسهم', no: 'TADAWUL-8821', bal: 18320.4, ic: 'chart', cur: 'ر.س' },
            ].map(a => (
                <div key={a.n} className="p4fin-accrow">
                    <span><Ico n={a.ic} s={19} /></span>
                    <div><b>{a.n}</b><small dir="ltr">{a.no}</small></div>
                    <em>{hide ? '••••' : money(a.bal)}</em>
                </div>
            ))}
            <div className="p4fin-sec" style={{ marginTop: 14 }}><b>كشف الحساب</b><small>آخر 30 يوماً</small></div>
            <div className="p4fin-txwrap" style={{ margin: '0 14px' }}>
                {txs.map(t => <TxRow key={t.id} t={t} />)}
            </div>
            <div style={{ height: 12 }} />
        </div>
    );

    const billsTab = (
        <div className="p4fin-body" key="bills">
            <div className="p4fin-pagehead"><h2>الفواتير والمدفوعات</h2><small>{unpaidCount} فاتورة مستحقة</small></div>
            <div className="p4fin-billsum">
                <span><Ico n="file" s={20} /></span><div><small>إجمالي المستحق</small><b>{money(bills.filter(b => !b.paid).reduce((a, b) => a + b.amount, 0))}</b></div>
                <button type="button" onClick={() => { const first = bills.find(b => !b.paid); if (first) setPayBill(first); else toast.show('كل الفواتير مسددة ✓'); }}>سدد الكل</button>
            </div>
            <div className="p4fin-billlist">
                {bills.map(b => (
                    <div key={b.id} className={`p4fin-bill${b.paid ? ' paid' : ''}`}>
                        <span style={{ background: b.color + '1f', color: b.color }}><Ico n={b.icon} s={19} /></span>
                        <div><b>{b.n}</b><small>{b.org} · {b.paid ? 'مسددة ✓' : 'تستحق ' + b.due}</small></div>
                        <em>{money(b.amount)}</em>
                        {b.paid ? <i className="ok"><Ico n="check" s={15} /></i> : <button type="button" onClick={() => setPayBill(b)}>سداد</button>}
                    </div>
                ))}
            </div>
            <div className="p4fin-sec"><b>خدمات أخرى</b></div>
            <div className="p4fin-servgrid">
                {[['شحن رصيد', 'phone', () => setTopOpen(true)], ['سداد قرض', 'bank', () => toast.show('لا توجد أقساط مستحقة حالياً')], ['صدقة وزكاة', 'heart', () => toast.show('تم حساب الزكاة: 0 ر.س · لا تجب عليك')], ['تأمين المركبات', 'shield', () => toast.show('عرض التأمين الشامل: 1,240 ر.س سنوياً')]].map(([l, ic, fn]) => (
                    <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span><b>{l as string}</b></button>
                ))}
            </div>
        </div>
    );

    const cardsTab = (
        <div className="p4fin-body" key="cards">
            <div className="p4fin-pagehead"><h2>البطاقات</h2><small>{frozen ? 'مجمدّة' : 'نشطة'}</small></div>
            <div className={`p4fin-cardvis${frozen ? ' frozen' : ''}`} style={{ background: cfg.cardGrad }}>
                <div className="p4fin-cardtop"><b dir="ltr">{cfg.id === 'snb' ? 'SNB' : cfg.id === 'alrajhi' ? 'AL RAJHI' : cfg.name.toUpperCase()}</b><span><Ico n="wifi" s={20} /></span></div>
                <div className="p4fin-chip" />
                <b className="p4fin-cardnum" dir="ltr" onClick={() => { setShowCard(s => !s); toast.show(showCard ? 'تم إخفاء الرقم' : 'تم إظهار الرقم'); }}>{showCard ? '4821 7730 1294 5567' : '••••  ••••  ••••  4821'}</b>
                <div className="p4fin-cardfoot"><div><small>حامل البطاقة</small><b>ABU SAAD</b></div><div><small>الانتهاء</small><b dir="ltr">09/29</b></div><em dir="ltr">mada</em></div>
                {frozen && <div className="p4fin-frozenbar"><Ico n="lock" s={16} /> البطاقة مجمّدة</div>}
            </div>
            <div className="p4fin-cardset">
                <div className="p4fin-cardsetrow"><span><Ico n="lock" s={18} /></span><div><b>تجميد البطاقة</b><small>إيقاف مؤقت لكل العمليات</small></div><P1Switch on={frozen} onChange={() => { setFrozen(f => !f); toast.show(frozen ? 'تم تفعيل البطاقة ✓' : 'تم تجميد البطاقة 🔒'); }} /></div>
                <div className="p4fin-cardsetrow"><span><Ico n="globe" s={18} /></span><div><b>الدفع الإلكتروني</b><small>الشراء عبر الإنترنت</small></div><P1Switch on={online} onChange={() => { setOnline(o => !o); toast.show(online ? 'تم إيقاف الدفع الإلكتروني' : 'تم تفعيل الدفع الإلكتروني ✓'); }} /></div>
                <div className="p4fin-cardsetrow"><span><Ico n="eye" s={18} /></span><div><b>إظهار الأرقام</b><small>رقم البطاقة وCVV</small></div><P1Switch on={showCard} onChange={() => setShowCard(s => !s)} /></div>
            </div>
            <div className="p4fin-limbox">
                <div><small>الحد اليومي للسحب والشراء</small><b>{money(limit)}</b></div>
                <input type="range" min={1000} max={30000} step={500} value={limit} onChange={e => setLimit(Number(e.target.value))} />
                <div className="p4fin-limrow"><small>1,000</small><small>30,000</small></div>
            </div>
            <div className="p4fin-servgrid">
                {[['كشف البطاقة', 'file', () => toast.show('كشف البطاقة: 14 عملية هذا الشهر')], ['تغيير الرمز', 'keypad', () => toast.show('تم إرسال رمز التحقق إلى جوالك 📱')], ['بطاقة جديدة', 'plus', () => toast.show('طلب بطاقة إضافية قيد المعالجة ✓')], ['إيقاف دائم', 'trash', () => toast.show('لا يمكن الإيقاف الدائم — تواصل مع الفرع')]].map(([l, ic, fn]) => (
                    <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span><b>{l as string}</b></button>
                ))}
            </div>
        </div>
    );

    const storesTab = (
        <div className="p4fin-body" key="stores">
            <div className="p4fin-pagehead"><h2>تسوّق وقسّم</h2><small>{cfg.ar} · 4 دفعات بدون فوائد</small></div>
            <div className="p4fin-calcbox">
                <b>كم تبي تقسّم؟</b>
                <div className="p4fin-calcin"><input type="number" inputMode="numeric" value={buyAmt} onChange={e => setBuyAmt(e.target.value)} placeholder="أدخل المبلغ بالريال" /><span>ر.س</span></div>
                {Number(buyAmt) > 0 && (() => { const p = calcPlan(Number(buyAmt)); return (
                    <div className="p4fin-calcgrid">
                        <div><small>الدفعة الأولى</small><b>{money(p.per)}</b></div><div><small>كل شهر</small><b>{money(p.per)}</b></div><div><small>الإجمالي</small><b>{money(p.total)}</b></div>
                    </div>
                ); })()}
                <button type="button" className="p4fin-btn" onClick={() => { const s = STORES[0]; setBuyStore(s); setBErr(Number(buyAmt) > 0 ? '' : `الحد الأدنى للتقسيط في ${s.n} هو ${s.min} ر.س`); }}>قسّم المبلغ عبر متجر شريك</button>
            </div>
            <div className="p4fin-sec"><b>متاجر شريكة</b><small>{STORES.length} متجر</small></div>
            <div className="p4fin-storegrid">
                {STORES.map(s => (
                    <button type="button" key={s.id} onClick={() => { setBuyStore(s); setBuyAmt(''); setBErr(''); }}>
                        <span style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}>{s.emoji}</span>
                        <b>{s.n}</b><small>{s.cat} · من {s.min} ر.س</small>
                    </button>
                ))}
            </div>
        </div>
    );

    const ordersTab = (
        <div className="p4fin-body" key="orders">
            <div className="p4fin-pagehead"><h2>طلباتي</h2><small>{orders.length} طلب · {orders.filter(o => o.left > 0).length} نشط</small></div>
            {orders.map(o => {
                const p = calcPlan(o.total);
                const pct = Math.round(((4 - o.left) / 4) * 100);
                return (
                    <button type="button" key={o.id} className="p4fin-ordercard" onClick={() => setPlanOpen(o)}>
                        <div className="p4fin-orderhead"><span style={{ background: `linear-gradient(135deg, ${o.from}, ${o.to})` }}>{o.emoji}</span><div><b>{o.store}</b><small dir="ltr">{o.id}</small></div><em className={o.left === 0 ? 'done' : ''}>{o.left === 0 ? 'مكتمل ✓' : `${o.left} أقساط متبقية`}</em></div>
                        <div className="p4fin-orderprog"><i style={{ width: pct + '%' }} /></div>
                        <div className="p4fin-ordermeta"><span>الإجمالي <b>{money(o.total)}</b></span><span>المدفوع <b>{money(o.paid)}</b></span><span>القسط <b>{money(p.per)}</b></span></div>
                    </button>
                );
            })}
            {kind === 'bnpl' && (
                <>
                    <div className="p4fin-sec"><b>سجل الدفعات</b></div>
                    <div className="p4fin-txwrap">{txs.filter(t => t.cat === 'أقساط').map(t => <TxRow key={t.id} t={t} />)}</div>
                </>
            )}
            <div style={{ height: 10 }} />
        </div>
    );

    const meTab = (
        <div className="p4fin-body" key="me">
            <div className="p4fin-pagehead"><h2>{cfg.id === 'paypal' ? 'الحساب' : 'المزيد'}</h2><small>{cfg.ar}</small></div>
            <div className="p4fin-mecard">
                <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={56} />
                <div><b>أبو سعد</b><small>{cfg.id === 'stcpay' ? '+966 55 512 3456' : 'iabs@gmail.com'}</small><span>{cfg.id === 'stcpay' ? 'موثّق بمستوى 3 · حدود كاملة' : cfg.id === 'paypal' ? 'حساب موثّق ✓' : cfg.kind === 'bnpl' ? 'موثّق · حد ائتماني ممتاز' : 'عميل مميز · 12 سنة'}</span></div>
            </div>
            <div className="p4fin-servgrid" style={{ padding: '0 14px 10px' }}>
                {kind === 'bank' ? [['المستفيدون', 'user-plus', () => startXfer()], ['الفواتير', 'file', () => setTab('bills')], ['البطاقات', 'card', () => setTab('cards')], ['العروض', 'gift', () => toast.show('3 عروض متاحة لك 🎁')]].map(([l, ic, fn]) => (
                    <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span><b>{l as string}</b></button>
                )) : kind === 'wallet' ? [['شحن', 'plus', () => setTopOpen(true)], ['طلب مبلغ', 'download', () => setRequestOpen(true)], ['العملات', 'globe', () => { setFx(fx === 'SAR' ? 'USD' : fx === 'USD' ? 'EUR' : 'SAR'); toast.show('تم التبديل إلى ' + (fx === 'SAR' ? 'USD $' : fx === 'USD' ? 'EUR €' : 'SAR ر.س')); }], ['العروض', 'gift', () => toast.show('كاش باك 10% على شحن الرصيد 🎁')]].map(([l, ic, fn]) => (
                    <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span><b>{l as string}</b></button>
                )) : [['المتاجر', 'bag', () => setTab('stores')], ['طلباتي', 'file', () => setTab('orders')], ['الفواتير', 'card', () => setTab('bills')], ['العروض', 'gift', () => toast.show('كاش باك 5% هذا الأسبوع 🎁')]].map(([l, ic, fn]) => (
                    <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n={ic as string} s={20} /></span><b>{l as string}</b></button>
                ))}
            </div>
            <div className="p4fin-rows">
                <div className="p4fin-togrow"><span><Ico n="bell" s={18} /></span><div><b>إشعارات العمليات</b><small>تنبيه فوري لكل عملية</small></div><P1Switch on={notif} onChange={() => { setNotif(n => !n); toast.show(notif ? 'تم إيقاف الإشعارات' : 'تم تفعيل الإشعارات ✓'); }} /></div>
                {[['الأمان والبصمة', 'shield', 'مفعّل'], ['الأجهزة المرتبطة', 'keypad', 'iPhone 16 Pro'], ['اللغة', 'globe', 'العربية'], ['الوضع الليلي', 'moon', 'تلقائي'], ['عن التطبيق', 'info', 'الإصدار 2026.12']].map(([t, ic, s]) => (
                    <button type="button" key={t} onClick={() => toast.show(t + ' · ' + s)}><span><Ico n={ic} s={18} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                ))}
                <button type="button" className="p4fin-logout" onClick={() => toast.show('تم تسجيل الخروج (تجريبي)')}><span><Ico n="lock" s={18} /></span><div><b>تسجيل الخروج</b></div></button>
            </div>
            <div className="p4fin-safe" style={{ marginTop: 10 }}><Ico n="shield" s={15} /> {cfg.ar} · {cfg.tagline}</div>
        </div>
    );

    const transferTab = (
        <div className="p4fin-body" key="transfer">
            {kind === 'bnpl' ? (
                <>
                    <div className="p4fin-pagehead"><h2>قسّمها</h2><small>أي مبلغ من 100 ر.س</small></div>
                    <div className="p4fin-calcbox">
                        <b>المبلغ المطلوب تقسيطه</b>
                        <div className="p4fin-calcin"><input type="number" inputMode="numeric" value={buyAmt} onChange={e => setBuyAmt(e.target.value)} placeholder="0.00" /><span>ر.س</span></div>
                        {Number(buyAmt) > 0 && (() => { const p = calcPlan(Number(buyAmt)); return (
                            <>
                                <div className="p4fin-plan4">
                                    {['اليوم', 'بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'].map((l, i) => <div key={l}><small>{l}</small><b>{money(i === 0 ? p.per : p.per)}</b></div>)}
                                </div>
                                <div className="p4fin-calctot"><span>الإجمالي بدون أي فوائد</span><b>{money(p.total)}</b></div>
                            </>
                        ); })()}
                        {bErr && <div className="p4fin-err">{bErr}</div>}
                        <button type="button" className="p4fin-btn" onClick={() => { setBuyStore(STORES[0]); setBErr(''); if (Number(buyAmt) < 100) setBErr('الحد الأدنى 100 ر.س'); }}>متابعة التقسيط</button>
                    </div>
                    <div className="p4fin-sec"><b>متاجر يمكنك التقسيط منها</b></div>
                    <div className="p4fin-storegrid">{STORES.slice(0, 6).map(s => <button type="button" key={s.id} onClick={() => { setBuyStore(s); setBuyAmt(''); setBErr(''); }}><span style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}>{s.emoji}</span><b>{s.n}</b><small>{s.cat}</small></button>)}</div>
                </>
            ) : (
                <>
                    <div className="p4fin-pagehead"><h2>تحويل الأموال</h2><small>الرصيد: {hide ? '••••' : money(balance)}</small></div>
                    <div className="p4fin-benlist">
                        {ben.map(b => (
                            <button type="button" key={b.id} onClick={() => startXfer(b)}>
                                <P1Avatar name={b.n[0]} from={b.from} to={b.to} size={44} />
                                <div><b>{b.n} {b.fav && <Ico n="star" s={12} filled />}</b><small>{b.bank} · <i dir="ltr">{b.acct.slice(0, 9)}…</i></small></div>
                                <span className="p4fin-sendic"><Ico n="send" s={17} /></span>
                            </button>
                        ))}
                    </div>
                    <button type="button" className="p4fin-addben" onClick={() => { setNewBen(true); setXBen(null); setXStep('pick'); setXferOpen(true); setNbName(''); setNbIban(''); setXErr(''); }}><Ico n="user-plus" s={18} /> إضافة مستفيد جديد</button>
                    <div className="p4fin-sec"><b>تحويل سريع</b></div>
                    <div className="p4fin-quick">
                        {[['100', () => startXferWith(100)], ['500', () => startXferWith(500)], ['1000', () => startXferWith(1000)], ['2000', () => startXferWith(2000)]].map(([l, fn]) => <button type="button" key={l as string} onClick={fn as () => void}><span><Ico n="send" s={19} /></span>{l as string} ر.س</button>)}
                    </div>
                    <div className="p4fin-balancedue"><Ico n="info" s={15} /> التحويلات المحلية الفورية مجانية على مدار الساعة.</div>
                </>
            )}
        </div>
    );

    const startXferWith = (amt: number) => {
        const b = ben[0]; setXBen(b); setXAmount(String(amt)); setXNote(''); setXErr(''); setXStep('amount'); setXferOpen(true);
    };

    const qrTab = (
        <div className="p4fin-body" key="qr">
            <div className="p4fin-pagehead"><h2>رمز QR الخاص بي</h2><small>للاستلام والدفع</small></div>
            <div className="p4fin-qrcard">
                <P1Avatar name="أ" from="#f59e0b" to="#7c2d12" size={58} />
                <b>أبو سعد</b>
                <small>{cfg.id === 'stcpay' ? '+966 55 512 3456' : 'iabs@gmail.com'}</small>
                <div className="p4fin-qrwrap"><QrBox size={186} /></div>
                <p>اطلب من البائع مسح الرمز لدفع المبلغ مباشرة من محفظتك.</p>
                <div className="p4fin-qracts">
                    <button type="button" onClick={() => toast.show('تم نسخ رابط الدفع ✓')}><Ico n="link" s={17} /> نسخ الرابط</button>
                    <button type="button" onClick={() => toast.show('تم حفظ رمز QR في الصور ✓')}><Ico n="download" s={17} /> حفظ الرمز</button>
                </div>
            </div>
            <div className="p4fin-sec"><b>إعدادات الدفع</b></div>
            <div className="p4fin-rows" style={{ margin: '0 14px' }}>
                <div className="p4fin-togrow"><span><Ico n="qr" s={18} /></span><div><b>الدفع بالـ QR</b><small>السماح للبائعين بمسح رمزك</small></div><P1Switch on={online} onChange={() => { setOnline(o => !o); toast.show(online ? 'تم إيقاف الدفع بالـ QR' : 'تم تفعيل الدفع بالـ QR ✓'); }} /></div>
                <button type="button" onClick={() => { setTopOpen(true); }}><span><Ico n="plus" s={18} /></span><div><b>شحن الرصيد</b><small>من مدى أو Apple Pay</small></div><Ico n="chev-l" s={15} /></button>
                <button type="button" onClick={() => { setTab('bills'); }}><span><Ico n="file" s={18} /></span><div><b>سداد الفواتير</b><small>{unpaidCount} فاتورة مستحقة</small></div><Ico n="chev-l" s={15} /></button>
            </div>
            <div style={{ height: 10 }} />
        </div>
    );

    const renderTab = () => {
        if (tab === 'home') return homeTab;
        if (tab === 'accounts' && kind === 'bank') return accountsTab;
        if (tab === 'bills' && (kind === 'bank' || kind === 'wallet' || kind === 'bnpl')) return billsTab;
        if (tab === 'cards' && kind === 'bank') return cardsTab;
        if (tab === 'stores' && kind === 'bnpl') return storesTab;
        if (tab === 'orders' && kind === 'bnpl') return ordersTab;
        if (tab === 'qr' && kind === 'wallet') return qrTab;
        if (tab === 'transfer') return transferTab;
        if (tab === 'me') return meTab;
        return homeTab;
    };

    return (
        <div className={`aspv-page ap1 light p4fin p4fin--${cfg.id} p4fin-${kind}`}>
            {header}
            <div className="p4fin-scroll" key={tab}>{renderTab()}</div>

            <nav className="p4fin-nav">
                {kindTabs.map(([k, l, ic]) => (
                    <button type="button" key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
                        <Ico n={ic} s={22} filled={tab === k} /><span>{l}</span>
                        {k === 'bills' && unpaidCount > 0 && <i>{unpaidCount}</i>}
                    </button>
                ))}
            </nav>

            {/* ============ transfer flow ============ */}
            {xferOpen && (
                <P1Sheet title={xStep === 'pick' ? (kind === 'wallet' ? 'إرسال الأموال' : 'تحويل الأموال') : xStep === 'amount' ? 'مبلغ التحويل' : xStep === 'confirm' ? 'تأكيد التحويل' : 'تم التحويل'} onClose={() => setXferOpen(false)} className="ap1 light p4fin-sheet">
                    <div className="p4fin-sheetbody">
                        {xStep === 'pick' && !newBen && (
                            <>
                                <div className="p4fin-sheetsearch"><Ico n="search" s={17} /><input placeholder="ابحث عن مستفيد" aria-label="بحث" onChange={() => { }} /></div>
                                {ben.map(b => (
                                    <button type="button" key={b.id} className="p4fin-benopt" onClick={() => { setXBen(b); setXStep('amount'); setXErr(''); }}>
                                        <P1Avatar name={b.n[0]} from={b.from} to={b.to} size={38} />
                                        <div><b>{b.n}</b><small>{b.bank} · {b.acct.slice(0, 9)}…</small></div>
                                        <Ico n="chev-l" s={15} />
                                    </button>
                                ))}
                                <button type="button" className="p4fin-addben" onClick={() => { setNewBen(true); setXErr(''); }}><Ico n="user-plus" s={17} /> مستفيد جديد</button>
                            </>
                        )}
                        {xStep === 'pick' && newBen && (
                            <>
                                <label className="p4fin-field"><span>اسم المستفيد</span><input value={nbName} onChange={e => setNbName(e.target.value)} placeholder="مثال: خالد العتيبي" /></label>
                                <label className="p4fin-field"><span>البنك</span><select value={nbBank} onChange={e => setNbBank(e.target.value)}>{['مصرف الراجحي', 'البنك الأهلي SNB', 'بنك الرياض', 'بنك الإنماء', 'بنك البلاد', 'البنك العربي'].map(b => <option key={b}>{b}</option>)}</select></label>
                                <label className="p4fin-field"><span>رقم الآيبان أو الحساب</span><input dir="ltr" value={nbIban} onChange={e => setNbIban(e.target.value)} placeholder="SA00 0000 0000 0000 0000 0000" /></label>
                                {xErr && <div className="p4fin-err">{xErr}</div>}
                                <button type="button" className="p4fin-btn" onClick={saveBen}>حفظ المستفيد ومتابعة</button>
                                <button type="button" className="p4fin-btn ghost" onClick={() => { setNewBen(false); setXErr(''); }}>رجوع للمستفيدين</button>
                            </>
                        )}
                        {xStep === 'amount' && xBen && (
                            <>
                                <div className="p4fin-toben"><P1Avatar name={xBen.n[0]} from={xBen.from} to={xBen.to} size={46} /><div><small>التحويل إلى</small><b>{xBen.n}</b><em>{xBen.bank} · {xBen.acct.slice(0, 12)}…</em></div><button type="button" onClick={() => { setXStep('pick'); setXBen(null); setXErr(''); }}>تغيير</button></div>
                                <div className="p4fin-ambox">
                                    <small>المبلغ</small>
                                    <div className="p4fin-amin"><input type="number" inputMode="decimal" autoFocus value={xAmount} onChange={e => { setXAmount(e.target.value); setXErr(''); }} placeholder="0.00" /><span>ر.س</span></div>
                                    <div className="p4fin-amchips">{[100, 250, 500, 1000, 2500].map(v => <button type="button" key={v} onClick={() => { setXAmount(String(v)); setXErr(''); }}>{v}</button>)}</div>
                                </div>
                                <label className="p4fin-field"><span>ملاحظة (اختياري)</span><input value={xNote} onChange={e => setXNote(e.target.value)} placeholder="مثال: إيجار الشهر" /></label>
                                <div className="p4fin-avail"><span>الرصيد المتاح</span><b>{money(balance)}</b></div>
                                {xErr && <div className="p4fin-err">{xErr}</div>}
                                <button type="button" className="p4fin-btn" onClick={nextAmount}>التالي</button>
                            </>
                        )}
                        {xStep === 'confirm' && xBen && (
                            <>
                                <div className="p4fin-confirmbox">
                                    <small>سيتم تحويل</small>
                                    <b className="p4fin-cfamount">{money(Number(xAmount))}</b>
                                    <div className="p4fin-cfrow"><span>إلى</span><b>{xBen.n}</b></div>
                                    <div className="p4fin-cfrow"><span>البنك</span><b>{xBen.bank}</b></div>
                                    <div className="p4fin-cfrow"><span>الحساب</span><b dir="ltr">{xBen.acct}</b></div>
                                    <div className="p4fin-cfrow"><span>الرسوم</span><b className="free">مجاناً</b></div>
                                    {xNote && <div className="p4fin-cfrow"><span>الملاحظة</span><b>{xNote}</b></div>}
                                    <div className="p4fin-cfrow total"><span>الإجمالي</span><b>{money(Number(xAmount))}</b></div>
                                </div>
                                <div className="p4fin-authrow"><Ico n="shield" s={16} /><span>تأكيد العملية ببصمة الوجه Face ID</span><Ico n="face" s={20} /></div>
                                <button type="button" className="p4fin-btn" onClick={doXfer}>تأكيد وتحويل الآن</button>
                                <button type="button" className="p4fin-btn ghost" onClick={() => setXStep('amount')}>تعديل</button>
                            </>
                        )}
                        {xStep === 'done' && lastX && (
                            <div className="p4fin-success">
                                <span><Ico n="check" s={36} sw={2.6} /></span>
                                <h2>تم التحويل بنجاح!</h2>
                                <b>{money(lastX.amount)}</b>
                                <small>إلى {lastX.name} · {lastX.bank}</small>
                                <div className="p4fin-receipt">
                                    <div><span>رقم المرجع</span><b dir="ltr">{lastX.ref}</b></div>
                                    <div><span>الحالة</span><b className="ok">مكتملة ✓</b></div>
                                    <div><span>التاريخ</span><b>اليوم · {nowAt()}</b></div>
                                    <div><span>الرصيد المتبقي</span><b>{money(balance)}</b></div>
                                </div>
                                <button type="button" className="p4fin-btn" onClick={() => { setXferOpen(false); setXStep('pick'); setXBen(null); }}>تم</button>
                                <button type="button" className="p4fin-btn ghost" onClick={() => toast.show('تم إرسال الإيصال إلى بريدك 📧')}><Ico n="mail" s={16} /> إرسال الإيصال</button>
                            </div>
                        )}
                    </div>
                </P1Sheet>
            )}

            {/* ============ pay bill confirm ============ */}
            {payBill && (
                <P1Sheet title={`سداد فاتورة ${payBill.n}`} onClose={() => setPayBill(null)} className="ap1 light p4fin-sheet">
                    <div className="p4fin-sheetbody">
                        <div className="p4fin-confirmbox">
                            <span className="p4fin-billic" style={{ background: payBill.color + '1f', color: payBill.color }}><Ico n={payBill.icon} s={26} /></span>
                            <small>{payBill.org}</small>
                            <b className="p4fin-cfamount">{money(payBill.amount)}</b>
                            <div className="p4fin-cfrow"><span>رقم العقد / الحساب</span><b dir="ltr">100{Math.floor(100000 + Math.random() * 899999)}</b></div>
                            <div className="p4fin-cfrow"><span>تاريخ الاستحقاق</span><b>{payBill.due}</b></div>
                            <div className="p4fin-cfrow"><span>الرسوم</span><b className="free">مجاناً</b></div>
                            <div className="p4fin-cfrow total"><span>الإجمالي</span><b>{money(payBill.amount)}</b></div>
                        </div>
                        <div className="p4fin-authrow"><Ico n="shield" s={16} /><span>من حسابك الجاري · {money(balance)}</span><Ico n="face" s={20} /></div>
                        <button type="button" className="p4fin-btn" onClick={confirmPayBill}>تأكيد الدفع</button>
                        <button type="button" className="p4fin-btn ghost" onClick={() => setPayBill(null)}>إلغاء</button>
                    </div>
                </P1Sheet>
            )}

            {/* ============ card sheet ============ */}
            {cardOpen && (
                <P1Sheet title="بطاقتي" onClose={() => setCardOpen(false)} className="ap1 light p4fin-sheet">
                    <div className="p4fin-sheetbody">
                        <div className={`p4fin-cardvis${frozen ? ' frozen' : ''}`} style={{ background: cfg.cardGrad }}>
                            <div className="p4fin-cardtop"><b dir="ltr">{cfg.id === 'snb' ? 'SNB' : 'AL RAJHI'}</b><span><Ico n="wifi" s={20} /></span></div>
                            <div className="p4fin-chip" />
                            <b className="p4fin-cardnum" dir="ltr">{showCard ? '4821 7730 1294 5567' : '••••  ••••  ••••  4821'}</b>
                            <div className="p4fin-cardfoot"><div><small>حامل البطاقة</small><b>ABU SAAD</b></div><div><small>الانتهاء</small><b dir="ltr">09/29</b></div><em dir="ltr">mada</em></div>
                        </div>
                        <button type="button" className="p4fin-btn" onClick={() => { setShowCard(s => !s); }}><Ico n="eye" s={17} /> {showCard ? 'إخفاء الأرقام' : 'إظهار الأرقام'}</button>
                        <button type="button" className="p4fin-btn ghost" onClick={() => { setFrozen(f => !f); toast.show(frozen ? 'تم تفعيل البطاقة ✓' : 'تم تجميد البطاقة 🔒'); }}><Ico n="lock" s={17} /> {frozen ? 'إلغاء التجميد' : 'تجميد البطاقة'}</button>
                    </div>
                </P1Sheet>
            )}

            {/* ============ BNPL store sheet ============ */}
            {buyStore && (
                <P1Sheet title={`التقسيط من ${buyStore.n}`} onClose={() => { setBuyStore(null); setBErr(''); }} className="ap1 light p4fin-sheet">
                    <div className="p4fin-sheetbody">
                        <div className="p4fin-storehero" style={{ background: `linear-gradient(135deg, ${buyStore.from}, ${buyStore.to})` }}>
                            <span>{buyStore.emoji}</span><div><b>{buyStore.n}</b><small>{buyStore.cat} · الحد الأدنى {buyStore.min} ر.س</small></div>
                        </div>
                        <div className="p4fin-ambox">
                            <small>قيمة المشتريات</small>
                            <div className="p4fin-amin"><input type="number" inputMode="numeric" autoFocus value={buyAmt} onChange={e => { setBuyAmt(e.target.value); setBErr(''); }} placeholder="0.00" /><span>ر.س</span></div>
                            <div className="p4fin-amchips">{[200, 500, 1000, 2000, 3000].map(v => <button type="button" key={v} onClick={() => { setBuyAmt(String(v)); setBErr(''); }}>{v}</button>)}</div>
                        </div>
                        {Number(buyAmt) >= buyStore.min && (() => { const p = calcPlan(Number(buyAmt)); return (
                            <div className="p4fin-plan4">
                                {['اليوم', 'بعد شهر', 'بعد شهرين', 'بعد 3 أشهر'].map(l => <div key={l}><small>{l}</small><b>{money(p.per)}</b></div>)}
                            </div>
                        ); })()}
                        {bErr && <div className="p4fin-err">{bErr}</div>}
                        <div className="p4fin-avail"><span>الحد المتاح</span><b>{money(balance)}</b></div>
                        <button type="button" className="p4fin-btn" onClick={buyNow}>موافقة فورية · قسّمها على 4</button>
                        <small className="p4fin-nofee"><Ico n="shield" s={13} /> بدون فوائد أو رسوم خفية · موافقة فورية</small>
                    </div>
                </P1Sheet>
            )}

            {/* ============ BNPL order sheet ============ */}
            {planOpen && (() => {
                const o = planOpen; const p = calcPlan(o.total); const nxt = 5 - o.left;
                return (
                    <P1Sheet title={`طلب ${o.id}`} onClose={() => setPlanOpen(null)} className="ap1 light p4fin-sheet">
                        <div className="p4fin-sheetbody">
                            <div className="p4fin-orderhero"><span style={{ background: `linear-gradient(135deg, ${o.from}, ${o.to})` }}>{o.emoji}</span><div><b>{o.store}</b><small>{o.left > 0 ? `متبقي ${o.left} أقساط · القسط القادم ${nxt - 1 > 4 ? '' : nxt} من 4` : 'تم سداد الطلب بالكامل ✓'}</small></div></div>
                            <div className="p4fin-plan4">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className={i < nxt ? 'paid' : i === nxt ? 'due' : ''}>
                                        <small>{i < nxt ? 'مدفوع ✓' : i === nxt ? 'مستحق' : `القسط ${i}`}</small><b>{money(p.per)}</b>
                                    </div>
                                ))}
                            </div>
                            <div className="p4fin-cfrow"><span>إجمالي الطلب</span><b>{money(o.total)}</b></div>
                            <div className="p4fin-cfrow"><span>المدفوع</span><b>{money(o.paid)}</b></div>
                            <div className="p4fin-cfrow"><span>المتبقي</span><b>{money(Math.max(0, o.total - o.paid))}</b></div>
                            {o.left > 0 ? (
                                <>
                                    <button type="button" className="p4fin-btn" onClick={() => payInstallment(o)}>سداد القسط القادم · {money(p.per)}</button>
                                    <button type="button" className="p4fin-btn ghost" onClick={() => payEarly(o)}>سداد مبكر كامل · {money(o.left * p.per)}</button>
                                </>
                            ) : <div className="p4fin-paidok"><Ico n="check" s={20} /> تم سداد جميع الأقساط</div>}
                        </div>
                    </P1Sheet>
                );
            })()}

            {/* ============ top-up sheet ============ */}
            {topOpen && (
                <P1Sheet title="شحن الرصيد" onClose={() => setTopOpen(false)} className="ap1 light p4fin-sheet">
                    <div className="p4fin-sheetbody">
                        <div className="p4fin-ambox">
                            <small>المبلغ المراد شحنه</small>
                            <div className="p4fin-amin"><input type="number" inputMode="numeric" autoFocus value={topAmt} onChange={e => setTopAmt(e.target.value)} placeholder="0.00" /><span>ر.س</span></div>
                            <div className="p4fin-amchips">{[50, 100, 200, 500, 1000].map(v => <button type="button" key={v} onClick={() => setTopAmt(String(v))}>{v}</button>)}</div>
                        </div>
                        <div className="p4fin-payopts">
                            {[['مدى •••• 4821', 'card', 'بطاقة مدى'], ['Apple Pay', 'wallet', 'دفع سريع'], ['تحويل بنكي', 'bank', 'من حسابك البنكي']].map(([n, ic, s]) => (
                                <button type="button" key={n} className={topSrc === n ? 'on' : ''} onClick={() => setTopSrc(n)}><span><Ico n={ic} s={18} /></span><div><b>{n}</b><small>{s}</small></div>{topSrc === n && <Ico n="check" s={16} />}</button>
                            ))}
                        </div>
                        <button type="button" className="p4fin-btn" onClick={topUp}>شحن الآن</button>
                    </div>
                </P1Sheet>
            )}

            {/* ============ request money sheet ============ */}
            {requestOpen && (
                <P1Sheet title="طلب مبلغ" onClose={() => setRequestOpen(false)} className="ap1 light p4fin-sheet">
                    <div className="p4fin-sheetbody">
                        <label className="p4fin-field"><span>من</span><input value={reqName} onChange={e => setReqName(e.target.value)} placeholder="اسم الشخص أو بريده" /></label>
                        <label className="p4fin-field"><span>المبلغ (ر.س)</span><input type="number" inputMode="numeric" value={reqAmt} onChange={e => setReqAmt(e.target.value)} placeholder="0.00" /></label>
                        <div className="p4fin-cfrow" style={{ padding: '0 4px' }}><span>طريقة الطلب</span><b>رابط دفع قابل للمشاركة</b></div>
                        <button type="button" className="p4fin-btn" onClick={sendRequest}>إرسال الطلب</button>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};

export const P4_FINANCE_SCREENS: Record<string, React.FC<ScreenProps>> = Object.fromEntries(
    Object.keys(CFG).map(id => {
        const Comp: React.FC<ScreenProps> = props => <FinanceApp {...props} cfg={CFG[id]} />;
        return [id, Comp];
    }),
);
