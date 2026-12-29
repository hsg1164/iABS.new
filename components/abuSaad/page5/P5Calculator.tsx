import React, { useEffect, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Calculator (آلة حاسبة · سجل العمليات)
   ===================================================================== */
type Op = '+' | '−' | '×' | '÷';
type Hist = { id: string; expr: string; result: string };

const SYM: Record<Op, string> = { '+': '+', '−': '−', '×': '×', '÷': '÷' };
const fmt = (n: number) => {
    if (!isFinite(n)) return 'خطأ';
    const abs = Math.abs(n);
    if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) return n.toExponential(6).replace('e+', 'e');
    const s = String(Math.round(n * 1e9) / 1e9);
    const [i, d] = s.split('.');
    return Number(i).toLocaleString('en-US') + (d ? '.' + d.slice(0, 8) : '');
};
const rawNum = (display: string) => Number(display.replace(/,/g, '')) || 0;
const calc = (a: number, b: number, op: Op) => op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : b === 0 ? NaN : a / b;

export const CalculatorApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [display, setDisplay] = useState('0');
    const [acc, setAcc] = useState<number | null>(null);
    const [op, setOp] = useState<Op | null>(null);
    const [waiting, setWaiting] = useState(false);
    const [expr, setExpr] = useState('');
    const [hist, setHist] = useState<Hist[]>([
        { id: 'h1', expr: '1,250 × 12 =', result: '15,000' },
        { id: 'h2', expr: '450 ÷ 3 =', result: '150' },
    ]);
    const [histOpen, setHistOpen] = useState(false);
    const [mode, setMode] = useState<'basic' | 'sci'>('basic');

    const press = (k: string) => {
        if (/^\d$/.test(k)) {
            if (waiting) { setDisplay(k); setWaiting(false); }
            else setDisplay(d => d === '0' ? k : d.length >= 12 ? d : d + k);
        } else if (k === '.') {
            if (waiting) { setDisplay('0.'); setWaiting(false); }
            else setDisplay(d => d.includes('.') ? d : d + '.');
        } else if (k === 'AC' || k === 'C') {
            setDisplay('0'); setAcc(null); setOp(null); setWaiting(false); setExpr('');
        } else if (k === '±') {
            setDisplay(d => d.startsWith('-') ? d.slice(1) : d === '0' ? d : '-' + d);
        } else if (k === '%') {
            setDisplay(d => fmt(rawNum(d) / 100));
        } else if (k === '√') {
            const v = rawNum(display); const r = v < 0 ? NaN : Math.sqrt(v);
            setDisplay(isNaN(r) ? 'خطأ' : fmt(r)); setExpr(`√(${fmt(v)})`); setWaiting(true);
        } else if (k === 'x²') {
            const v = rawNum(display); setDisplay(fmt(v * v)); setExpr(`(${fmt(v)})²`); setWaiting(true);
        } else if (k === '1/x') {
            const v = rawNum(display); setDisplay(v === 0 ? 'خطأ' : fmt(1 / v)); setExpr(`1/(${fmt(v)})`); setWaiting(true);
        } else if (k === '+' || k === '−' || k === '×' || k === '÷') {
            const cur = rawNum(display);
            if (acc !== null && op && !waiting) {
                const r = calc(acc, cur, op);
                setDisplay(isNaN(r) ? 'خطأ' : fmt(r));
                setAcc(isNaN(r) ? null : r);
                setExpr(`${fmt(acc)} ${SYM[op]} ${fmt(cur)} ${SYM[k]}`);
            } else {
                setAcc(cur);
                setExpr(`${fmt(cur)} ${SYM[k]}`);
            }
            setOp(k as Op); setWaiting(true);
        } else if (k === '=') {
            if (acc !== null && op) {
                const cur = rawNum(display);
                const r = calc(acc, cur, op);
                const e = `${fmt(acc)} ${SYM[op]} ${fmt(cur)} =`;
                const res = isNaN(r) ? 'خطأ' : fmt(r);
                setExpr(e); setDisplay(res);
                if (!isNaN(r)) { setHist(h => [{ id: 'h' + Date.now(), expr: e, result: res }, ...h].slice(0, 24)); setAcc(null); setOp(null); setWaiting(true); }
                toast.show(`النتيجة: ${res}`);
            } else {
                setExpr(`${fmt(rawNum(display))} =`);
            }
        }
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const k = e.key;
            if (/^\d$/.test(k) || k === '.' || k === '%' || k === '=') { press(k); e.preventDefault(); return; }
            if (k === '+') { press('+'); e.preventDefault(); }
            else if (k === '-') { press('−'); e.preventDefault(); }
            else if (k === '*') { press('×'); e.preventDefault(); }
            else if (k === '/') { press('÷'); e.preventDefault(); }
            else if (k === 'Enter') { press('='); e.preventDefault(); }
            else if (k === 'Backspace') {
                setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0'); e.preventDefault();
            } else if (k === 'Escape') { press('AC'); e.preventDefault(); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    const keys: { k: string; t: string; type: 'fn' | 'op' | 'num' | 'eq'; span?: number }[] = mode === 'basic' ? [
        { k: 'AC', t: display === '0' && !waiting ? 'AC' : 'C', type: 'fn' }, { k: '±', t: '±', type: 'fn' }, { k: '%', t: '%', type: 'fn' }, { k: '÷', t: '÷', type: 'op' },
        { k: '7', t: '7', type: 'num' }, { k: '8', t: '8', type: 'num' }, { k: '9', t: '9', type: 'num' }, { k: '×', t: '×', type: 'op' },
        { k: '4', t: '4', type: 'num' }, { k: '5', t: '5', type: 'num' }, { k: '6', t: '6', type: 'num' }, { k: '−', t: '−', type: 'op' },
        { k: '1', t: '1', type: 'num' }, { k: '2', t: '2', type: 'num' }, { k: '3', t: '3', type: 'num' }, { k: '+', t: '+', type: 'op' },
        { k: '0', t: '0', type: 'num', span: 2 }, { k: '.', t: '.', type: 'num' }, { k: '=', t: '=', type: 'eq' },
    ] : [
        { k: 'AC', t: 'AC', type: 'fn' }, { k: '√', t: '√x', type: 'fn' }, { k: 'x²', t: 'x²', type: 'fn' }, { k: '1/x', t: '1/x', type: 'fn' }, { k: '%', t: '%', type: 'fn' },
        { k: '7', t: '7', type: 'num' }, { k: '8', t: '8', type: 'num' }, { k: '9', t: '9', type: 'num' }, { k: '÷', t: '÷', type: 'op' }, { k: '±', t: '±', type: 'fn' },
        { k: '4', t: '4', type: 'num' }, { k: '5', t: '5', type: 'num' }, { k: '6', t: '6', type: 'num' }, { k: '×', t: '×', type: 'op' }, { k: '2nd', t: '2nd', type: 'fn' },
        { k: '1', t: '1', type: 'num' }, { k: '2', t: '2', type: 'num' }, { k: '3', t: '3', type: 'num' }, { k: '−', t: '−', type: 'op' }, { k: 'x!', t: 'x!', type: 'fn' },
        { k: '0', t: '0', type: 'num' }, { k: '.', t: '.', type: 'num' }, { k: '=', t: '=', type: 'eq', span: 3 },
    ];

    const onKeyPress = (k: string) => {
        if (k === '2nd') { toast.show('الأوضاع الثانوية: الجيب والجيب التمام والظل'); return; }
        if (k === 'x!') {
            const n = Math.max(0, Math.min(12, Math.floor(rawNum(display))));
            let r = 1; for (let i = 2; i <= n; i++) r *= i;
            setExpr(`${n}!`); setDisplay(fmt(r)); setWaiting(true); return;
        }
        press(k);
    };

    const displayLen = display.length;
    return (
        <div className={`aspv-page ap1 p5k${mode === 'sci' ? ' sci' : ''}`}>
            <header className="p5k-top">
                <button type="button" className="p5k-icbtn" onClick={() => setHistOpen(true)} aria-label="السجل"><Ico n="clock" s={19} /></button>
                <span className="p5k-chip">{op ? `${fmt(acc ?? 0)} ${SYM[op]}` : 'أساسية'}</span>
                <button type="button" className="p5k-icbtn" onClick={() => setMode(m => m === 'basic' ? 'sci' : 'basic')} aria-label="الوضع العلمي"><Ico n="grid" s={19} /></button>
            </header>

            <div className="p5k-display" dir="ltr">
                <div className="p5k-expr">{expr || '\u00A0'}</div>
                <div className={`p5k-num${displayLen > 9 ? ' sm' : displayLen > 7 ? ' md' : ''}${display === 'خطأ' ? ' err' : ''}`}>{display}</div>
            </div>

            <div className={`p5k-pad${mode === 'sci' ? ' sci' : ''}`} dir="ltr">
                {keys.map(b => (
                    <button
                        type="button" key={b.k}
                        className={`p5k-key ${b.type}${b.span ? ' span' + b.span : ''}${((b.k === 'AC' || b.k === 'C') && b.t === 'C') ? ' c' : ''}${op === b.k && waiting ? ' active-op' : ''}`}
                        style={b.span ? { gridColumn: `span ${b.span}` } : undefined}
                        onClick={() => onKeyPress(b.k)}
                    >{b.t}</button>
                ))}
            </div>
            <div className="p5k-hint">اضغط على الأزرار أو استخدم لوحة المفاتيح</div>

            {histOpen && (
                <P1Sheet title="سجل العمليات" onClose={() => setHistOpen(false)} className="ap1 p5k-sheet">
                    <div className="p5k-sheetbody">
                        {hist.length === 0 ? <div className="p5k-empty"><Ico n="clock" s={28} /><b>لا عمليات سابقة</b><small>ستظهر هنا كل العمليات التي تحسبها</small></div> : hist.map(h => (
                            <button type="button" key={h.id} className="p5k-hrow" onClick={() => { setDisplay(h.result); setExpr(''); setWaiting(true); setHistOpen(false); }}>
                                <div><small>{h.expr}</small><b>{h.result}</b></div>
                                <Ico n="chev-l" s={15} />
                            </button>
                        ))}
                        {hist.length > 0 && <button type="button" className="p5k-clear" onClick={() => { setHist([]); toast.show('تم مسح السجل ✓'); }}><Ico n="trash" s={15} /> مسح السجل</button>}
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
