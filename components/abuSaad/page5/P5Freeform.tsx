import React, { useRef, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Freeform (infinite canvas · sticky notes · shapes · photos)
   ===================================================================== */
type ElKind = 'note' | 'text' | 'shape' | 'photo' | 'check';
type FEl = { id: string; kind: ElKind; x: number; y: number; w: number; h: number; text: string; color: string; img?: string; shape?: 'circle' | 'round' | 'pill'; done?: boolean; rot: number };
type Board = { id: string; name: string; els: FEl[] };

const NOTE_COLORS = ['#fde68a', '#fbcfe8', '#bfdbfe', '#bbf7d0', '#ddd6fe', '#fed7aa'];
const SHAPE_COLORS = ['#7c3aed', '#2563eb', '#0d9488', '#ea580c', '#e11d48', '#111827'];
const uid = () => Math.random().toString(36).slice(2, 8);

const mkBoard = (id: string, name: string, els: FEl[]): Board => ({ id, name, els });

const INITIAL: Board[] = [
    mkBoard('b1', 'خطة الأسبوع', [
        { id: 'e1', kind: 'text', x: 40, y: 28, w: 230, h: 46, text: 'أهداف هذا الأسبوع ✦', color: '#17133a', rot: 0 },
        { id: 'e2', kind: 'note', x: 42, y: 92, w: 138, h: 128, text: 'إنهاء تصميم الشاشة الرئيسية\nوالمراجعة مع الفريق', color: NOTE_COLORS[0], rot: -2 },
        { id: 'e3', kind: 'note', x: 200, y: 118, w: 138, h: 128, text: '3 تمارين رياضية\n+ مشي 8000 خطوة', color: NOTE_COLORS[2], rot: 2 },
        { id: 'e4', kind: 'photo', x: 52, y: 250, w: 170, h: 120, text: '', color: '#fff', img: px('design', 0), rot: -1 },
        { id: 'e5', kind: 'check', x: 246, y: 274, w: 150, h: 44, text: 'قراءة 20 صفحة', color: '#bbf7d0', done: true, rot: 0 },
        { id: 'e6', kind: 'check', x: 246, y: 326, w: 150, h: 44, text: 'ترتيب المكتب', color: '#fde68a', done: false, rot: 0 },
        { id: 'e7', kind: 'shape', x: 232, y: 392, w: 100, h: 100, text: '2026', color: '#7c3aed', shape: 'circle', rot: 0 },
    ]),
    mkBoard('b2', 'أفكار مشاريع', [
        { id: 'f1', kind: 'text', x: 40, y: 28, w: 250, h: 46, text: 'أفكار تستحق التجربة 💡', color: '#17133a', rot: 0 },
        { id: 'f2', kind: 'note', x: 44, y: 96, w: 145, h: 135, text: 'تطبيق لتتبع المصروفات اليومية', color: NOTE_COLORS[4], rot: 1 },
        { id: 'f3', kind: 'note', x: 208, y: 110, w: 145, h: 135, text: 'متجر للمنتجات المحلية', color: NOTE_COLORS[3], rot: -1.5 },
        { id: 'f4', kind: 'shape', x: 72, y: 264, w: 120, h: 120, text: 'ابدأ', color: '#2563eb', shape: 'round', rot: 0 },
        { id: 'f5', kind: 'photo', x: 222, y: 276, w: 160, h: 116, text: '', color: '#fff', img: px('art', 1), rot: 1 },
    ]),
    mkBoard('b3', 'لوحة العصف الذهني', [
        { id: 'g1', kind: 'text', x: 40, y: 28, w: 250, h: 46, text: 'عصف ذهني · إطلاق المنتج', color: '#17133a', rot: 0 },
        { id: 'g2', kind: 'shape', x: 130, y: 96, w: 150, h: 150, text: 'الفكرة', color: '#ea580c', shape: 'circle', rot: 0 },
        { id: 'g3', kind: 'note', x: 34, y: 270, w: 135, h: 120, text: 'الجمهور المستهدف', color: NOTE_COLORS[1], rot: -2 },
        { id: 'g4', kind: 'note', x: 190, y: 282, w: 135, h: 120, text: 'القنوات التسويقية', color: NOTE_COLORS[0], rot: 2 },
        { id: 'g5', kind: 'check', x: 44, y: 420, w: 170, h: 44, text: 'تحديد الميزانية', color: '#bfdbfe', done: false, rot: 0 },
    ]),
];

export const FreeformApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [boards, setBoards] = useState<Board[]>(INITIAL);
    const [bid, setBid] = useState('b1');
    const [sel, setSel] = useState<string | null>('e2');
    const [zoom, setZoom] = useState(1);
    const [boardsOpen, setBoardsOpen] = useState(false);
    const [palette, setPalette] = useState(false);
    const [photoPick, setPhotoPick] = useState(false);
    const [shapePick, setShapePick] = useState(false);
    const [renaming, setRenaming] = useState(false);
    const [rname, setRname] = useState('');
    const drag = useRef<{ id: string; px: number; py: number; ox: number; oy: number } | null>(null);

    const board = boards.find(b => b.id === bid) || boards[0];
    const selEl = board.els.find(e => e.id === sel) || null;
    const patch = (fn: (b: Board) => Board) => setBoards(bs => bs.map(b => b.id === board.id ? fn(b) : b));
    const updEl = (id: string, p: Partial<FEl>) => patch(b => ({ ...b, els: b.els.map(e => e.id === id ? { ...e, ...p } : e) }));
    const addEl = (e: Omit<FEl, 'id' | 'x' | 'y' | 'rot'>) => {
        const id = uid();
        const n = board.els.length;
        patch(b => ({ ...b, els: [...b.els, { ...e, id, x: 54 + (n % 4) * 26, y: 70 + (n % 5) * 24, rot: (n % 3 - 1) * 1.5 }] }));
        setSel(id);
        return id;
    };
    const delEl = (id: string) => { patch(b => ({ ...b, els: b.els.filter(e => e.id !== id) })); setSel(null); toast.show('تم حذف العنصر'); };
    const dupEl = (id: string) => {
        const e = board.els.find(x => x.id === id); if (!e) return;
        const nid = uid(); patch(b => ({ ...b, els: [...b.els, { ...e, id: nid, x: e.x + 16, y: e.y + 16 }] })); setSel(nid); toast.show('تم تكرار العنصر');
    };
    const bringFront = (id: string) => patch(b => { const e = b.els.find(x => x.id === id); return e ? { ...b, els: [...b.els.filter(x => x.id !== id), e] } : b; });

    const onDown = (e: React.PointerEvent, el: FEl) => {
        e.stopPropagation();
        setSel(el.id);
        try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { /* ignore */ }
        drag.current = { id: el.id, px: e.clientX, py: e.clientY, ox: el.x, oy: el.y };
    };
    const onMove = (e: React.PointerEvent) => {
        const d = drag.current; if (!d) return;
        const nx = Math.max(4, d.ox + (e.clientX - d.px) / zoom);
        const ny = Math.max(4, d.oy + (e.clientY - d.py) / zoom);
        updEl(d.id, { x: Math.round(nx), y: Math.round(ny) });
    };
    const onUp = () => { drag.current = null; };

    const newBoard = () => {
        const nb = mkBoard(uid(), `لوحة جديدة ${boards.length + 1}`, []);
        setBoards(bs => [...bs, nb]); setBid(nb.id); setSel(null); setBoardsOpen(false); toast.show('تم إنشاء لوحة جديدة ✓');
    };
    const delBoard = (id: string) => {
        if (boards.length <= 1) { toast.show('لا يمكن حذف اللوحة الأخيرة'); return; }
        const rest = boards.filter(b => b.id !== id);
        setBoards(rest); if (bid === id) setBid(rest[0].id); setBoardsOpen(false); toast.show('تم حذف اللوحة');
    };

    return (
        <div className="aspv-page ap1 p5fr" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            {/* top bar */}
            <header className="p5fr-top">
                <button type="button" className="p5fr-ic" onClick={() => setBoardsOpen(true)} aria-label="كل اللوحات"><Ico n="grid" s={19} /></button>
                <div className="p5fr-title" onClick={() => { setRname(board.name); setRenaming(true); }}><b>{board.name}</b><small>{board.els.length} عنصر · تُحفظ تلقائياً</small></div>
                <button type="button" className="p5fr-ic" onClick={() => toast.show('تم إنشاء رابط دعوة للتعاون على اللوحة ✓')} aria-label="تعاون"><Ico n="person" s={19} /></button>
                <button type="button" className="p5fr-done" onClick={() => toast.show('تم حفظ اللوحة ✓')}>تم</button>
            </header>

            {/* canvas */}
            <div className="p5fr-stage" onClick={() => setSel(null)}>
                <div className="p5fr-canvas" style={{ transform: `scale(${zoom})` }}>
                    {board.els.length === 0 && (
                        <div className="p5fr-empty">
                            <span><Ico n="plus" s={26} /></span>
                            <b>لوحة فارغة</b>
                            <small>اضغط + لإضافة ملاحظة أو نص أو شكل أو صورة</small>
                            <button type="button" onClick={e => { e.stopPropagation(); addEl({ kind: 'note', w: 140, h: 128, text: 'ملاحظة جديدة', color: NOTE_COLORS[0] }); }}>أضف ملاحظة</button>
                        </div>
                    )}
                    {board.els.map(el => {
                        const on = sel === el.id;
                        const style: React.CSSProperties = { left: el.x, top: el.y, width: el.w, height: el.h, transform: `rotate(${el.rot}deg)` };
                        return (
                            <div
                                key={el.id}
                                className={`p5fr-el k-${el.kind}${on ? ' on' : ''}`}
                                style={style}
                                onPointerDown={e => onDown(e, el)}
                                onDoubleClick={e => { e.stopPropagation(); if (el.kind === 'check') updEl(el.id, { done: !el.done }); }}
                            >
                                {el.kind === 'note' && <div className="p5fr-note" style={{ background: el.color }}><span>{el.text}</span><i /></div>}
                                {el.kind === 'text' && <div className="p5fr-text" contentEditable suppressContentEditableWarning onBlur={e => updEl(el.id, { text: e.currentTarget.innerText })} onPointerDown={e => { if (on && document.activeElement === e.currentTarget) e.stopPropagation(); }} style={{ color: el.color }}>{el.text}</div>}
                                {el.kind === 'shape' && <div className={`p5fr-shape ${el.shape || 'round'}`} style={{ background: el.color }}><b>{el.text}</b></div>}
                                {el.kind === 'photo' && <div className="p5fr-photo">{el.img ? <img src={el.img} alt="" draggable={false} /> : <Ico n="camera" s={26} />}</div>}
                                {el.kind === 'check' && (
                                    <button type="button" className={`p5fr-check${el.done ? ' done' : ''}`} style={{ background: el.color }} onPointerDown={e => e.stopPropagation()} onClick={e => { e.stopPropagation(); updEl(el.id, { done: !el.done }); }}>
                                        <span>{el.done && <Ico n="check" s={12} />}</span>{el.text}
                                    </button>
                                )}
                                {on && el.kind !== 'check' && <>
                                    <i className="p5fr-h tl" /><i className="p5fr-h tr" /><i className="p5fr-h bl" /><i className="p5fr-h br" />
                                </>}
                            </div>
                        );
                    })}
                </div>

                {/* zoom controls */}
                <div className="p5fr-zoom" onClick={e => e.stopPropagation()}>
                    <button type="button" onClick={() => setZoom(z => Math.max(0.5, +(z - 0.1).toFixed(2)))} aria-label="تصغير"><Ico n="minus" s={15} /></button>
                    <button type="button" onClick={() => setZoom(1)} dir="ltr">{Math.round(zoom * 100)}%</button>
                    <button type="button" onClick={() => setZoom(z => Math.min(1.6, +(z + 0.1).toFixed(2)))} aria-label="تكبير"><Ico n="plus" s={15} /></button>
                </div>

                {/* selection actions */}
                {selEl && (
                    <div className="p5fr-selfbar" onClick={e => e.stopPropagation()}>
                        {selEl.kind === 'note' && <button type="button" onClick={() => setPalette(true)}><Ico n="drop" s={16} /><span>لون</span></button>}
                        {selEl.kind === 'text' && <button type="button" onClick={() => setPalette(true)}><Ico n="drop" s={16} /><span>لون</span></button>}
                        {selEl.kind === 'shape' && <button type="button" onClick={() => setPalette(true)}><Ico n="drop" s={16} /><span>لون</span></button>}
                        {selEl.kind === 'photo' && <button type="button" onClick={() => setPhotoPick(true)}><Ico n="camera" s={16} /><span>تغيير</span></button>}
                        {(selEl.kind === 'note' || selEl.kind === 'text' || selEl.kind === 'check' || selEl.kind === 'shape') && (
                            selEl.kind === 'check' || selEl.kind === 'shape' || selEl.kind === 'note' ?
                                <button type="button" onClick={() => { const t = window.prompt('تعديل النص', selEl.text); if (t !== null) updEl(selEl.id, { text: t }); }}><Ico n="edit" s={16} /><span>تعديل</span></button> : null
                        )}
                        <button type="button" onClick={() => dupEl(selEl.id)}><Ico n="copy" s={16} /><span>تكرار</span></button>
                        <button type="button" onClick={() => bringFront(selEl.id)}><Ico n="plusc" s={16} /><span>للأمام</span></button>
                        <button type="button" className="del" onClick={() => delEl(selEl.id)}><Ico n="trash" s={16} /><span>حذف</span></button>
                    </div>
                )}
            </div>

            {/* toolbar */}
            <div className="p5fr-tools">
                <button type="button" onClick={() => { addEl({ kind: 'note', w: 140, h: 128, text: 'ملاحظة جديدة', color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)] }); toast.show('تمت إضافة ملاحظة — اسحبها لأي مكان'); }}><span className="y"><Ico n="notes" s={19} /></span>ملاحظة</button>
                <button type="button" onClick={() => { addEl({ kind: 'text', w: 180, h: 44, text: 'نص جديد', color: '#17133a' }); }}><span className="b"><Ico n="textformat" s={19} /></span>نص</button>
                <button type="button" onClick={() => setShapePick(true)}><span className="p"><Ico n="circle" s={19} /></span>شكل</button>
                <button type="button" onClick={() => setPhotoPick(true)}><span className="g"><Ico n="camera" s={19} /></span>صورة</button>
                <button type="button" onClick={() => { const id = addEl({ kind: 'check', w: 160, h: 44, text: 'مهمة جديدة', color: '#bbf7d0', done: false }); void id; }}><span className="t"><Ico n="check" s={19} /></span>مهمة</button>
                <button type="button" onClick={() => { setSel(null); toast.show('اضغط على أي عنصر لتحديده وسحبه'); }}><span className="r"><Ico n="sliders" s={19} /></span>سحب</button>
            </div>

            {/* boards sheet */}
            {boardsOpen && (
                <P1Sheet title="لوحاتي" onClose={() => setBoardsOpen(false)} className="ap1 p5fr-sheet">
                    <div className="p5fr-sheetbody">
                        {boards.map(b => (
                            <div key={b.id} className={`p5fr-brow${b.id === bid ? ' on' : ''}`}>
                                <button type="button" className="main" onClick={() => { setBid(b.id); setSel(null); setBoardsOpen(false); }}>
                                    <span className="prev">{b.els.slice(0, 4).map((e, i) => <i key={e.id} style={{ background: e.kind === 'photo' ? '#cbd5e1' : e.color, borderRadius: e.kind === 'shape' ? '50%' : 4, left: 6 + (i % 2) * 16, top: 6 + Math.floor(i / 2) * 16 }} />)}</span>
                                    <div><b>{b.name}</b><small>{b.els.length} عنصر · {b.id === bid ? 'اللوحة الحالية' : 'اضغط للفتح'}</small></div>
                                    {b.id === bid && <Ico n="check" s={16} />}
                                </button>
                                <button type="button" className="del" onClick={() => delBoard(b.id)} aria-label="حذف"><Ico n="trash" s={15} /></button>
                            </div>
                        ))}
                        <button type="button" className="p5fr-primary" onClick={newBoard}><Ico n="plus" s={16} /> لوحة جديدة</button>
                    </div>
                </P1Sheet>
            )}

            {/* rename sheet */}
            {renaming && (
                <P1Sheet title="اسم اللوحة" onClose={() => setRenaming(false)} className="ap1 p5fr-sheet">
                    <div className="p5fr-sheetbody">
                        <input className="p5fr-input" autoFocus value={rname} onChange={e => setRname(e.target.value)} placeholder="اسم اللوحة" dir="rtl" />
                        <button type="button" className="p5fr-primary" disabled={!rname.trim()} onClick={() => { patch(b => ({ ...b, name: rname.trim() })); setRenaming(false); toast.show('تم تغيير الاسم ✓'); }}>حفظ</button>
                    </div>
                </P1Sheet>
            )}

            {/* palette sheet */}
            {palette && selEl && (
                <P1Sheet title="اختر اللون" onClose={() => setPalette(false)} className="ap1 p5fr-sheet">
                    <div className="p5fr-sheetbody">
                        <div className="p5fr-colors">
                            {(selEl.kind === 'note' || selEl.kind === 'check' ? NOTE_COLORS : SHAPE_COLORS.concat(['#17133a'])).map(c => (
                                <button type="button" key={c} style={{ background: c }} className={selEl.color === c ? 'on' : ''} onClick={() => { updEl(selEl.id, { color: c }); setPalette(false); }} aria-label={c} />
                            ))}
                        </div>
                        {selEl.kind === 'shape' && (
                            <div className="p5fr-shapes">
                                {([['circle', 'دائرة'], ['round', 'مربع'], ['pill', 'شريط']] as const).map(([k, l]) => (
                                    <button type="button" key={k} className={selEl.shape === k ? 'on' : ''} onClick={() => { updEl(selEl.id, { shape: k }); setPalette(false); }}><i className={k} />{l}</button>
                                ))}
                            </div>
                        )}
                    </div>
                </P1Sheet>
            )}

            {/* shape picker */}
            {shapePick && (
                <P1Sheet title="إضافة شكل" onClose={() => setShapePick(false)} className="ap1 p5fr-sheet">
                    <div className="p5fr-sheetbody">
                        <div className="p5fr-shapes">
                            {([['circle', 'دائرة'], ['round', 'مربع'], ['pill', 'شريط']] as const).map(([k, l], i) => (
                                <button type="button" key={k} onClick={() => { setShapePick(false); addEl({ kind: 'shape', w: k === 'pill' ? 150 : 112, h: k === 'pill' ? 50 : 112, text: ['فكرة', 'مهم', 'جديد'][i], color: SHAPE_COLORS[i], shape: k }); }}><i className={k} style={{ background: SHAPE_COLORS[i] }} />{l}</button>
                            ))}
                        </div>
                    </div>
                </P1Sheet>
            )}

            {/* photo picker */}
            {photoPick && (
                <P1Sheet title="اختر صورة" onClose={() => setPhotoPick(false)} className="ap1 p5fr-sheet">
                    <div className="p5fr-sheetbody">
                        <div className="p5fr-photogrid">
                            {(['design', 'art', 'dest', 'coffee', 'fashion', 'sky', 'bag', 'laptop'] as const).map((k, i) => {
                                const src = px(k, i % 2);
                                return <button type="button" key={k} onClick={() => {
                                    if (selEl && selEl.kind === 'photo') updEl(selEl.id, { img: src });
                                    else addEl({ kind: 'photo', w: 168, h: 120, text: '', color: '#fff', img: src });
                                    setPhotoPick(false); toast.show('تمت إضافة الصورة ✓');
                                }}><img src={src} alt="" loading="lazy" /></button>;
                            })}
                        </div>
                    </div>
                </P1Sheet>
            )}

            <P1Toast msg={toast.msg} />
        </div>
    );
};
