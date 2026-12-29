import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, P1Switch, useToast, P1Toast } from '../page1/P1Kit';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Wallet (بطاقات · Apple Pay · عمليات · تذاكر)
   ===================================================================== */
type Tx = { id: string; name: string; cat: string; ic: string; amount: number; when: string; pending?: boolean; color: string };
type Card = { id: string; kind: 'apple' | 'bank' | 'wallet' | 'pass'; title: string; sub: string; last4: string; balance: string; grad: string; fg: string; network?: string; txs: Tx[]; frozen?: boolean; pass?: { from: string; to: string; date: string; seat: string; gate: string; code: string } };

const INITIAL: Card[] = [
    {
        id: 'apple', kind: 'apple', title: 'Apple Card', sub: 'أبو سعد', last4: '1042', balance: '3,480.25 ر.س', grad: 'linear-gradient(135deg, #f8fafc 0%, #e5e7eb 48%, #cbd5e1 100%)', fg: '#111827', network: 'Mastercard',
        txs: [
            { id: 't1', name: 'App Store', cat: 'اشتراكات', ic: 'appstore', amount: -44.99, when: 'اليوم · 9:12 ص', color: '#007aff' },
            { id: 't2', name: 'كافيه ديوان', cat: 'مقاهي', ic: 'food', amount: -27.5, when: 'أمس · 4:30 م', color: '#b45309' },
            { id: 't3', name: 'استرداد Daily Cash', cat: 'مكافآت', ic: 'gift', amount: 12.4, when: 'أمس · 8:00 ص', color: '#16a34a' },
            { id: 't4', name: 'تسوق النخيل', cat: 'تسوق', ic: 'bag', amount: -318.0, when: 'الاثنين', color: '#db2777' },
        ],
    },
    {
        id: 'rajhi', kind: 'bank', title: 'مدى · مصرف الراجحي', sub: 'بطاقة مدى', last4: '4821', balance: '12,640.80 ر.س', grad: 'linear-gradient(135deg, #0f5132 0%, #146c43 45%, #1a9b5c 100%)', fg: '#ffffff', network: 'mada',
        txs: [
            { id: 't5', name: 'بندة العليا', cat: 'بقالة', ic: 'cart', amount: -186.35, when: 'اليوم · 11:40 ص', color: '#16a34a' },
            { id: 't6', name: 'محطة ساسكو', cat: 'وقود', ic: 'car', amount: -95.0, when: 'أمس', color: '#0ea5e9' },
            { id: 't7', name: 'راتب شهري', cat: 'تحويل', ic: 'bank', amount: 14500, when: '25 ديسمبر', color: '#2563eb' },
            { id: 't8', name: 'فاتورة stc', cat: 'فواتير', ic: 'wifi', amount: -389.0, when: '22 ديسمبر', color: '#7c3aed' },
        ],
    },
    {
        id: 'stc', kind: 'wallet', title: 'stc pay', sub: 'محفظة رقمية', last4: '7710', balance: '742.60 ر.س', grad: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 50%, #a855f7 100%)', fg: '#ffffff', network: 'stc pay',
        txs: [
            { id: 't9', name: 'تحويل إلى خالد', cat: 'تحويل', ic: 'send', amount: -150, when: 'أمس · 9:05 م', color: '#7c3aed' },
            { id: 't10', name: 'هنقرستيشن', cat: 'طعام', ic: 'food', amount: -68.25, when: 'أمس · 8:30 م', color: '#f97316' },
            { id: 't11', name: 'تعبئة رصيد', cat: 'إيداع', ic: 'plusc', amount: 300, when: '20 ديسمبر', color: '#16a34a' },
        ],
    },
    {
        id: 'starbucks', kind: 'wallet', title: 'ستاربكس', sub: 'بطاقة مكافآت', last4: '0093', balance: '24 نجمة', grad: 'linear-gradient(135deg, #064e3b 0%, #047857 55%, #10b981 100%)', fg: '#ffffff', network: 'Starbucks Rewards',
        txs: [
            { id: 't12', name: 'لاتيه كبير', cat: 'مكافآت', ic: 'food', amount: 0, when: 'اليوم', color: '#047857' },
            { id: 't13', name: 'قهوة اليوم', cat: 'مكافآت', ic: 'food', amount: 0, when: 'أمس', color: '#047857' },
        ],
    },
    {
        id: 'flynas', kind: 'pass', title: 'طيران ناس', sub: 'الرياض → دبي', last4: 'XY15', balance: 'صعود 14:20', grad: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #4f46e5 100%)', fg: '#ffffff', network: 'boarding pass',
        pass: { from: 'الرياض RUH', to: 'دبي DXB', date: '28 ديسمبر · 14:20', seat: '12A', gate: 'B14', code: 'IABS15' },
        txs: [{ id: 't14', name: 'درجة الضيافة', cat: 'إضافات', ic: 'food', amount: -45, when: 'أمس', color: '#4f46e5' }],
    },
];

const BARCODE = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2];

export const WalletApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [cards, setCards] = useState<Card[]>(INITIAL);
    const [active, setActive] = useState('apple');
    const [addOpen, setAddOpen] = useState(false);
    const [detail, setDetail] = useState<Card | null>(null);
    const [payOpen, setPayOpen] = useState(false);
    const [payState, setPayState] = useState<'idle' | 'reading' | 'done'>('idle');
    const [addKind, setAddKind] = useState<'bank' | 'wallet' | 'pass'>('bank');
    const [fNumber, setFNumber] = useState('');
    const [fName, setFName] = useState('');
    const [fTitle, setFTitle] = useState('');
    const [autoAdd, setAutoAdd] = useState(true);

    const card = cards.find(c => c.id === active) || cards[0];
    const liveDetail = detail ? (cards.find(c => c.id === detail.id) || detail) : null;

    const addCard = () => {
        const digits = fNumber.replace(/\D/g, '');
        if (digits.length < 4 || !fName.trim()) { toast.show('أدخل رقم البطاقة والاسم'); return; }
        const last4 = digits.slice(-4);
        const isPass = addKind === 'pass';
        const nc: Card = {
            id: 'c' + Date.now(), kind: addKind, title: fTitle.trim() || (addKind === 'bank' ? 'بطاقة مدى' : addKind === 'wallet' ? 'بطاقة رقمية' : 'تذكرة سفر'),
            sub: fName.trim(), last4, balance: isPass ? 'صعود 18:45' : '0.00 ر.س',
            grad: addKind === 'bank' ? 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #3b82f6 100%)' : addKind === 'wallet' ? 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 50%, #ef4444 100%)' : 'linear-gradient(135deg, #0f172a 0%, #334155 50%, #64748b 100%)',
            fg: '#fff', network: addKind === 'bank' ? 'mada' : addKind === 'wallet' ? 'wallet' : 'pass',
            txs: isPass ? [] : [{ id: 'tn' + Date.now(), name: 'بطاقة جديدة', cat: 'تفعيل', ic: 'check', amount: 0, when: 'الآن', color: '#16a34a' }],
            pass: isPass ? { from: 'الرياض RUH', to: 'جدة JED', date: '30 ديسمبر · 18:45', seat: '8C', gate: 'A3', code: 'IABS15' } : undefined,
        };
        setCards(cs => [...cs, nc]); setActive(nc.id); setAddOpen(false); setFNumber(''); setFName(''); setFTitle(''); setAddKind('bank');
        toast.show('تمت إضافة البطاقة إلى المحفظة ✓');
    };

    const toggleFreeze = (c: Card) => {
        setCards(cs => cs.map(x => x.id === c.id ? { ...x, frozen: !x.frozen } : x));
        setDetail(d => d && d.id === c.id ? { ...d, frozen: !d.frozen } : d);
        toast.show(c.frozen ? 'تم إلغاء تجميد البطاقة ✓' : 'تم تجميد البطاقة مؤقتاً');
    };

    const startPay = () => { setPayOpen(true); setPayState('reading'); setTimeout(() => setPayState('done'), 1500); };
    const payDone = () => {
        setCards(cs => cs.map(c => c.id === card.id ? { ...c, txs: [{ id: 'tp' + Date.now(), name: 'Apple Pay · متجر التجزئة', cat: 'تسوق', ic: 'bag', amount: -129.0, when: 'الآن', color: '#111827' }, ...c.txs] } : c));
        setPayOpen(false); setPayState('idle'); toast.show('تم الدفع بنجاح · -129.00 ر.س ✓');
    };

    const summary = useMemo(() => {
        const spent = card.txs.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
        return { spent, count: card.txs.length };
    }, [card]);

    const CardFace: React.FC<{ c: Card; small?: boolean }> = ({ c, small }) => (
        <div className={`p5wl-face k-${c.kind}${small ? ' sm' : ''}`} style={{ background: c.grad, color: c.fg }}>
            <div className="p5wl-shine" />
            <div className="p5wl-ftop">
                <b>{c.title}</b>
                {c.network && <span>{c.network}</span>}
            </div>
            <div className="p5wl-chip"><i /><i /><i /></div>
            <div className="p5wl-fnum">•••• •••• •••• {c.last4}</div>
            <div className="p5wl-fbot">
                <div><small>{c.pass ? 'المسار' : 'حامل البطاقة'}</small><b>{c.pass ? `${c.pass.from} ← ${c.pass.to}` : c.sub}</b></div>
                <div><small>{c.pass ? 'التاريخ' : 'الرصيد'}</small><b>{c.pass ? c.pass.date : c.balance}</b></div>
            </div>
            {c.frozen && <span className="p5wl-frozen">مجمّدة</span>}
            {c.kind === 'pass' && c.pass && <div className="p5wl-gate"><span>بوابة <b>{c.pass.gate}</b></span><span>مقعد <b>{c.pass.seat}</b></span></div>}
        </div>
    );

    /* ---------------- DETAIL ---------------- */
    if (liveDetail) {
        const c = liveDetail;
        return (
            <div className="aspv-page ap1 p5wl">
                <header className="p5wl-top">
                    <button type="button" className="p5wl-icbtn" onClick={() => setDetail(null)} aria-label="رجوع"><Ico n="chev-r" s={20} /></button>
                    <b>{c.title}</b>
                    <button type="button" className="p5wl-icbtn" onClick={() => toast.show('قائمة الخيارات: تجميد · حذف · معلومات')} aria-label="المزيد"><Ico n="sliders" s={18} /></button>
                </header>
                <div className="p5wl-scroll">
                    <div className="p5wl-bigcard"><CardFace c={c} /></div>
                    {c.pass ? (
                        <>
                            <div className="p5wl-barcode"><div>{BARCODE.map((w, i) => <i key={i} style={{ width: `${w * 2}px`, background: c.fg }} />)}</div><b>{c.pass.code}</b><small>أظهر الرمز عند بوابة الصعود</small></div>
                            <div className="p5wl-passgrid">
                                <div><small>الرحلة</small><b>{c.pass.from}</b></div>
                                <div><small>الوجهة</small><b>{c.pass.to}</b></div>
                                <div><small>المقعد</small><b>{c.pass.seat}</b></div>
                                <div><small>البوابة</small><b>{c.pass.gate}</b></div>
                            </div>
                            <button type="button" className="p5wl-primary" onClick={() => toast.show('تمت إضافة التذكرة إلى التقويم ✓')}><Ico n="calendar" s={17} /> إضافة إلى التقويم</button>
                        </>
                    ) : (
                        <>
                            <div className="p5wl-actrow">
                                <button type="button" onClick={() => toggleFreeze(c)}><span><Ico n="lock" s={19} /></span>{c.frozen ? 'إلغاء التجميد' : 'تجميد'}</button>
                                <button type="button" onClick={() => toast.show('تفاصيل البطاقة: انتهاء 09/29 · CVV مخفي')}><span><Ico n="info" s={19} /></span>تفاصيل</button>
                                <button type="button" onClick={() => toast.show('تم إخفاء البطاقة من قائمة البطاقات')}><span><Ico n="x" s={19} /></span>إخفاء</button>
                            </div>
                            <div className="p5wl-barcode"><div>{BARCODE.map((w, i) => <i key={i} style={{ width: `${w * 2}px`, background: '#111827' }} />)}</div><b>•••• {c.last4}</b><small>رمز البطاقة للدفع في المتاجر</small></div>
                            <div className="p5wl-sec"><b>عمليات البطاقة</b><small>{c.txs.length} عملية</small></div>
                            <div className="p5wl-txs">
                                {c.txs.map(t => (
                                    <div key={t.id} className="p5wl-tx">
                                        <span style={{ background: t.color + '1a', color: t.color }}><Ico n={t.ic} s={18} /></span>
                                        <div><b>{t.name}</b><small>{t.cat} · {t.when}</small></div>
                                        <em className={t.amount > 0 ? 'plus' : ''}>{t.amount === 0 ? 'مجاناً' : `${t.amount > 0 ? '+' : '−'}${Math.abs(t.amount).toFixed(2)}`}</em>
                                    </div>
                                ))}
                                {c.txs.length === 0 && <div className="p5wl-empty"><Ico n="card" s={26} /><b>لا عمليات بعد</b></div>}
                            </div>
                        </>
                    )}
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ---------------- HOME ---------------- */
    return (
        <div className="aspv-page ap1 p5wl">
            <header className="p5wl-head">
                <h2>المحفظة</h2>
                <button type="button" className="p5wl-icbtn" onClick={() => toast.show('ترتيب البطاقات: اسحب البطاقات أفقياً')} aria-label="ترتيب"><Ico n="list" s={19} /></button>
                <button type="button" className="p5wl-plusbtn" onClick={() => setAddOpen(true)} aria-label="إضافة بطاقة"><Ico n="plus" s={21} /></button>
            </header>

            <div className="p5wl-scroll">
                <div className="p5wl-carousel">
                    {cards.map(c => (
                        <button type="button" key={c.id} className={`p5wl-cardwrap${active === c.id ? ' on' : ''}`} onClick={() => { if (active === c.id) setDetail(c); else setActive(c.id); }}>
                            <CardFace c={c} />
                        </button>
                    ))}
                </div>
                <div className="p5wl-dots">{cards.map(c => <i key={c.id} className={active === c.id ? 'on' : ''} onClick={() => setActive(c.id)} />)}</div>

                <div className="p5wl-actions">
                    <button type="button" onClick={() => { setDetail(card); }}><span><Ico n="info" s={19} /></span>تفاصيل البطاقة</button>
                    <button type="button" onClick={() => { setPayState('idle'); startPay(); }}><span><Ico n="card" s={19} /></span>الدفع Apple Pay</button>
                    <button type="button" onClick={() => setAddOpen(true)}><span><Ico n="plus" s={19} /></span>إضافة بطاقة</button>
                </div>

                <div className="p5wl-statrow">
                    <div><small>المصروف هذا الشهر</small><b>{summary.spent.toFixed(2)} <em>ر.س</em></b></div>
                    <div><small>عدد العمليات</small><b>{summary.count}</b></div>
                </div>

                <div className="p5wl-sec"><b>آخر العمليات</b><small>{card.title}</small></div>
                <div className="p5wl-txs">
                    {card.txs.map(t => (
                        <button type="button" key={t.id} className="p5wl-tx" onClick={() => toast.show(`${t.name} · ${t.when}`)}>
                            <span style={{ background: t.color + '1a', color: t.color }}><Ico n={t.ic} s={18} /></span>
                            <div><b>{t.name}</b><small>{t.cat} · {t.when}</small></div>
                            <em className={t.amount > 0 ? 'plus' : ''}>{t.amount === 0 ? 'مجاناً' : `${t.amount > 0 ? '+' : '−'}${Math.abs(t.amount).toFixed(2)}`} {t.amount !== 0 && <small>ر.س</small>}</em>
                        </button>
                    ))}
                </div>
                <div className="p5wl-foot"><Ico n="lock" s={12} /> المحفظة مشفّرة وآمنة على جهازك</div>
            </div>

            {/* add card sheet */}
            {addOpen && (
                <P1Sheet title="إضافة بطاقة" onClose={() => setAddOpen(false)} className="ap1 p5wl-sheet">
                    <div className="p5wl-sheetbody">
                        <div className="p5wl-kinds">
                            {([['bank', 'بطاقة مدى', 'card'], ['wallet', 'بطاقة رقمية', 'wallet'], ['pass', 'تذكرة سفر', 'plane']] as const).map(([k, l, ic]) => (
                                <button type="button" key={k} className={addKind === k ? 'on' : ''} onClick={() => setAddKind(k)}><span><Ico n={ic} s={20} /></span>{l}</button>
                            ))}
                        </div>
                        <label className="p5wl-flbl">رقم البطاقة أو الرمز</label>
                        <input className="p5wl-input" value={fNumber} onChange={e => setFNumber(e.target.value.replace(/[^\d\s]/g, '').slice(0, 19))} placeholder={addKind === 'pass' ? 'رمز الحجز مثل IABS15' : '4821 0000 0000 1042'} dir="ltr" inputMode="numeric" />
                        <label className="p5wl-flbl">{addKind === 'pass' ? 'اسم المسافر' : 'اسم حامل البطاقة'}</label>
                        <input className="p5wl-input" value={fName} onChange={e => setFName(e.target.value)} placeholder="أبو سعد" dir="rtl" />
                        <label className="p5wl-flbl">اسم البطاقة (اختياري)</label>
                        <input className="p5wl-input" value={fTitle} onChange={e => setFTitle(e.target.value)} placeholder={addKind === 'bank' ? 'مدى · بنك الرياض' : 'بطاقة الولاء'} dir="rtl" />
                        <div className="p5wl-srow"><div><b>إضافة تلقائية للمحفظة</b><small>سيتم استخدامها في Apple Pay مباشرة</small></div><P1Switch on={autoAdd} onChange={setAutoAdd} /></div>
                        <button type="button" className="p5wl-primary" onClick={addCard} disabled={!fName.trim() || fNumber.replace(/\D/g, '').length < 4}><Ico n="plus" s={16} /> إضافة البطاقة</button>
                    </div>
                </P1Sheet>
            )}

            {/* apple pay sheet */}
            {payOpen && (
                <P1Sheet title="Apple Pay" onClose={() => { if (payState !== 'reading') { setPayOpen(false); setPayState('idle'); } }} className="ap1 p5wl-sheet">
                    <div className="p5wl-sheetbody pay">
                        {payState === 'reading' && (
                            <div className="p5wl-paywait">
                                <div className="p5wl-paypulse"><Ico n="card" s={40} /></div>
                                <b>قرّب iPhone من قارئ الدفع…</b>
                                <small>جارٍ الدفع باستخدام {card.title} •••• {card.last4}</small>
                                <div className="p5wl-paywaves"><i /><i /><i /></div>
                            </div>
                        )}
                        {payState === 'done' && (
                            <div className="p5wl-paydone">
                                <span><Ico n="check" s={34} /></span>
                                <b>تم الدفع!</b>
                                <small>متجر التجزئة · {card.title} •••• {card.last4}</small>
                                <div className="p5wl-payamt">129.00 <em>ر.س</em></div>
                                <button type="button" className="p5wl-primary" onClick={payDone}>تم</button>
                            </div>
                        )}
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
