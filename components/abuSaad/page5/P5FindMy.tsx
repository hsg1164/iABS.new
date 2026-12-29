import React, { useEffect, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Avatar, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-c.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Find My (خريطة · أجهزة · عناصر · أشخاص)
   ===================================================================== */
type Dev = {
    id: string; name: string; kind: 'device' | 'item' | 'person'; ic: string; color: string; x: number; y: number; place: string; address: string;
    when: string; battery?: number; distance: string; eta: string; online: boolean; lost?: boolean; sound?: boolean; init?: string; from?: string; to?: string;
};

const DEVS: Dev[] = [
    { id: 'ip', name: 'iPhone 16 Pro', kind: 'device', ic: 'phone', color: '#1f2937', x: 54, y: 46, place: 'الرياض', address: 'حي النرجس · شارع أنس بن مالك', when: 'الآن', battery: 78, distance: '35 م', eta: 'دقيقتان', online: true },
    { id: 'ap', name: 'AirPods Pro', kind: 'device', ic: 'headphones', color: '#3b82f6', x: 30, y: 30, place: 'حي النرجس', address: 'المنزل · غرفة المكتب', when: 'منذ 5 دقائق', battery: 64, distance: '12 م', eta: 'دقيقة', online: true },
    { id: 'mb', name: 'MacBook Air', kind: 'device', ic: 'laptop', color: '#64748b', x: 72, y: 26, place: 'مركز الأعمال', address: 'طريق الملك فهد · برج المملكة', when: 'منذ ساعتين', battery: 42, distance: '4.2 كم', eta: '12 دقيقة', online: false },
    { id: 'ipad', name: 'iPad Pro', kind: 'device', ic: 'tv', color: '#8b5cf6', x: 68, y: 68, place: 'مقهى ديوان', address: 'حي الملقا · طريق الأمير محمد بن سلمان', when: 'منذ 25 دقيقة', battery: 91, distance: '2.8 كم', eta: '9 دقائق', online: true },
    { id: 'tag', name: 'AirTag · حقيبة السفر', kind: 'item', ic: 'tag', color: '#16a34a', x: 22, y: 66, place: 'مطار الملك خالد', address: 'صالة 5 · مواقف السيارات', when: 'منذ 10 دقائق', battery: 88, distance: '18.4 كم', eta: '24 دقيقة', online: true },
    { id: 'bag', name: 'AirTag · المفاتيح', kind: 'item', ic: 'key' as string, color: '#f59e0b', x: 46, y: 22, place: 'الرياض', address: 'المنزل · المدخل', when: 'الآن', battery: 31, distance: '8 م', eta: 'دقيقة', online: true },
    { id: 'p1', name: 'نورة العتيبي', kind: 'person', ic: 'person', color: '#db2777', x: 64, y: 42, place: 'حي العليا', address: 'تشارك موقعها معك', when: 'الآن', distance: '6.1 كم', eta: '15 دقيقة', online: true, init: 'ن', from: '#f472b6', to: '#db2777' },
    { id: 'p2', name: 'خالد العتيبي', kind: 'person', ic: 'person', color: '#2563eb', x: 36, y: 74, place: 'جامعة الملك سعود', address: 'تشارك موقعه معك', when: 'منذ 3 دقائق', distance: '9.7 كم', eta: '19 دقيقة', online: true, init: 'خ', from: '#60a5fa', to: '#2563eb' },
];

const MAP_URL = '/abu-saad/px/map-01.jpg';

export const FindMyApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [devs, setDevs] = useState<Dev[]>(DEVS);
    const [selId, setSelId] = useState('ip');
    const [tab, setTab] = useState<'device' | 'item' | 'person'>('device');
    const [route, setRoute] = useState(false);
    const [ringing, setRinging] = useState(false);
    const [lostOpen, setLostOpen] = useState(false);
    const [eraseOpen, setEraseOpen] = useState(false);
    const [lostPhone, setLostPhone] = useState('');
    const [lostMsg, setLostMsg] = useState('');

    const sel = devs.find(d => d.id === selId) || devs[0];
    const list = devs.filter(d => d.kind === tab);

    useEffect(() => {
        if (!ringing) return;
        const t = setTimeout(() => setRinging(false), 3500);
        return () => clearTimeout(t);
    }, [ringing]);

    const pickTab = (t: 'device' | 'item' | 'person') => {
        setTab(t); setRoute(false);
        const first = devs.find(d => d.kind === t); if (first) setSelId(first.id);
    };
    const toggleLost = () => {
        if (!sel.lost) { setLostPhone(''); setLostMsg(''); setLostOpen(true); return; }
        setDevs(ds => ds.map(d => d.id === sel.id ? { ...d, lost: false } : d)); toast.show('تم إيقاف وضع الفقد ✓');
    };
    const confirmLost = () => {
        if (!lostPhone.trim()) { toast.show('أدخل رقم هاتف للتواصل'); return; }
        setDevs(ds => ds.map(d => d.id === sel.id ? { ...d, lost: true } : d));
        setLostOpen(false); toast.show('وضع الفقد مفعّل · سيرى من يعثر عليه رسالتك');
    };
    const erase = () => {
        setDevs(ds => ds.map(d => d.id === sel.id ? { ...d, lost: false, online: false, when: 'تم المحو' } : d));
        setEraseOpen(false); toast.show('تم محو الجهاز عن بُعد ✓');
    };

    const Pin: React.FC<{ d: Dev }> = ({ d }) => (
        <button type="button" className={`p5fm-pin${d.id === selId ? ' on' : ''}${d.kind}`} style={{ left: `${d.x}%`, top: `${d.y}%` }} onClick={() => { setSelId(d.id); setRoute(false); }} aria-label={d.name}>
            {d.id === selId && <i className="pulse" />}
            <span style={{ background: d.color }}>{d.kind === 'person' ? <P1Avatar name={d.init || '؟'} size={30} from={d.from || '#60a5fa'} to={d.to || '#2563eb'} /> : <Ico n={d.ic === 'key' ? 'lock' : d.ic} s={16} />}</span>
            <b>{d.name.split(' · ')[0]}</b>
        </button>
    );

    return (
        <div className="aspv-page ap1 p5fm">
            <header className="p5fm-head">
                <h1>العثور على</h1>
                <button type="button" className="p5fm-icbtn" onClick={() => toast.show('يمكنك مشاركة موقعك مع الأصدقاء والعائلة')} aria-label="معلومة"><Ico n="info" s={19} /></button>
            </header>
            <div className="p5fm-seg">
                {([['device', 'الأجهزة', 'phone'], ['item', 'العناصر', 'tag'], ['person', 'الأشخاص', 'person']] as const).map(([k, l, ic]) => (
                    <button type="button" key={k} className={tab === k ? 'on' : ''} onClick={() => pickTab(k)}><Ico n={ic} s={15} /> {l}</button>
                ))}
            </div>

            <div className="p5fm-map">
                <img src={MAP_URL} alt="" className="p5fm-mapimg" />
                <div className="p5fm-mapshade" />
                {route && (
                    <svg className="p5fm-route" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path d="M50 50 C 42 42, 46 34, 40 28 S 44 16, 46 10" fill="none" stroke="#0a7cff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="4 3" />
                    </svg>
                )}
                {devs.map(d => <Pin key={d.id} d={d} />)}
                <div className="p5fm-legend"><span><i style={{ background: '#34c759' }} /> أنت</span><span><i style={{ background: '#0a7cff' }} /> {sel.online ? 'متصل' : 'غير متصل'}</span></div>
                <div className="p5fm-mapctl">
                    <button type="button" onClick={() => toast.show('تم توسيط الخريطة على موقعك الحالي')} aria-label="موقعي"><Ico n="pin" s={17} /></button>
                    <button type="button" onClick={() => toast.show('عرض الخريطة: قياسي · هجين · أقمار صناعية')} aria-label="طبقات"><Ico n="map" s={17} /></button>
                </div>
            </div>

            <div className="p5fm-panel">
                <div className="p5fm-list">
                    {list.map(d => (
                        <button type="button" key={d.id} className={`p5fm-chip${d.id === selId ? ' on' : ''}`} onClick={() => { setSelId(d.id); setRoute(false); }}>
                            <span style={{ background: d.kind === 'person' ? 'transparent' : d.color + '1c', color: d.color }}>{d.kind === 'person' ? <P1Avatar name={d.init || '؟'} size={30} from={d.from || '#60a5fa'} to={d.to || '#2563eb'} /> : <Ico n={d.ic === 'key' ? 'lock' : d.ic} s={16} />}</span>
                            <div><b>{d.name}</b><small>{d.place} · {d.when}</small></div>
                            {d.battery !== undefined && <em className={d.battery < 25 ? 'low' : ''}>{d.battery}%</em>}
                        </button>
                    ))}
                </div>

                <div className="p5fm-card">
                    <div className="p5fm-cardhead">
                        <span style={{ background: sel.color + '1c', color: sel.color }}>{sel.kind === 'person' ? <P1Avatar name={sel.init || '؟'} size={34} from={sel.from || '#60a5fa'} to={sel.to || '#2563eb'} /> : <Ico n={sel.ic === 'key' ? 'lock' : sel.ic} s={19} />}</span>
                        <div><b>{sel.name}</b><small>{sel.address}</small></div>
                        {sel.battery !== undefined && <em>{sel.battery}%</em>}
                    </div>
                    <div className="p5fm-status"><i className={sel.online ? 'on' : ''} /> {sel.lost ? 'وضع الفقد مفعّل' : sel.online ? `الموقع الحالي · ${sel.when}` : `آخر موقع معروف · ${sel.when}`}</div>
                    <div className="p5fm-row">
                        <button type="button" className={ringing ? 'on' : ''} onClick={() => { setRinging(true); toast.show(sel.kind === 'person' ? 'تم إرسال طلب موقع ✓' : 'جارٍ تشغيل الصوت… 🔔'); }}><span><Ico n={sel.kind === 'person' ? 'message' : 'volume'} s={19} /></span>{sel.kind === 'person' ? 'طلب الموقع' : ringing ? 'يرن الآن…' : 'تشغيل الصوت'}</button>
                        <button type="button" className={route ? 'on' : ''} onClick={() => { setRoute(r => !r); toast.show(route ? 'تم إغلاق الاتجاهات' : `الاتجاهات إلى ${sel.name} · ${sel.eta}`); }}><span><Ico n="compass" s={19} /></span>الاتجاهات</button>
                        {sel.kind === 'device' && <button type="button" onClick={() => toast.show('تمت مشاركة الموقع مع شخص ✓')}><span><Ico n="share" s={19} /></span>مشاركة</button>}
                    </div>
                    {route && (
                        <div className="p5fm-directions">
                            <div><b>{sel.eta}</b><small>الوقت المتوقع</small></div>
                            <div><b>{sel.distance}</b><small>المسافة</small></div>
                            <div><b>{sel.kind === 'person' ? 'سيارة' : 'مشي / سيارة'}</b><small>الوسيلة</small></div>
                            <button type="button" onClick={() => toast.show('تم فتح الخرائط للاتجاهات 🧭')}>فتح في الخرائط</button>
                        </div>
                    )}
                    {sel.kind === 'device' && (
                        <div className="p5fm-actions">
                            <button type="button" className={sel.lost ? 'on' : ''} onClick={toggleLost}><Ico n="lock" s={17} /> {sel.lost ? 'إيقاف وضع الفقد' : 'وضع الفقد'}</button>
                            <button type="button" className="del" onClick={() => setEraseOpen(true)}><Ico n="trash" s={17} /> محو هذا الجهاز</button>
                        </div>
                    )}
                    {sel.kind === 'item' && (
                        <div className="p5fm-actions">
                            <button type="button" onClick={() => toast.show('تم تعيين إشعار عند مغادرة المكان')}><Ico n="bell" s={17} /> إشعار عند الابتعاد</button>
                            <button type="button" className="del" onClick={() => toast.show('تمت إزالة العنصر من القائمة')}><Ico n="trash" s={17} /> إزالة</button>
                        </div>
                    )}
                    {sel.kind === 'person' && (
                        <div className="p5fm-actions">
                            <button type="button" onClick={() => toast.show(`محادثة مع ${sel.name}`)}><Ico n="message" s={17} /> إرسال رسالة</button>
                            <button type="button" className="del" onClick={() => toast.show('تم إيقاف مشاركة الموقع')}><Ico n="x" s={17} /> إيقاف مشاركة الموقع</button>
                        </div>
                    )}
                </div>
                <div className="p5fm-foot"><Ico n="lock" s={12} /> موقعك مشفّر ولا يُشارك إلا مع من تختار</div>
            </div>

            {lostOpen && (
                <P1Sheet title="تشغيل وضع الفقد" onClose={() => setLostOpen(false)} className="ap1 p5fm-sheet">
                    <div className="p5fm-sheetbody">
                        <p className="p5fm-lostdesc">سيتم قفل جهازك برمز، وسيظهر رقم هاتفك ورسالتك على شاشة القفل لمن يعثر عليه.</p>
                        <label className="p5fm-lbl">رقم الهاتف للتواصل</label>
                        <input className="p5fm-input" value={lostPhone} onChange={e => setLostPhone(e.target.value)} placeholder="05X XXX XXXX" dir="ltr" inputMode="tel" />
                        <label className="p5fm-lbl">رسالة على شاشة القفل (اختياري)</label>
                        <textarea className="p5fm-input" rows={2} value={lostMsg} onChange={e => setLostMsg(e.target.value)} placeholder="مثال: هذا الجوال مفقود، أرجو التواصل معي." dir="rtl" />
                        <button type="button" className="p5fm-primary" onClick={confirmLost} disabled={!lostPhone.trim()}>تفعيل وضع الفقد</button>
                        <button type="button" className="p5fm-cancel" onClick={() => setLostOpen(false)}>إلغاء</button>
                    </div>
                </P1Sheet>
            )}
            {eraseOpen && (
                <P1Sheet title="محو هذا الجهاز" onClose={() => setEraseOpen(false)} className="ap1 p5fm-sheet">
                    <div className="p5fm-sheetbody">
                        <div className="p5fm-warn"><span><Ico n="trash" s={24} /></span><b>هل تريد محو «{sel.name}»؟</b><p>سيتم حذف جميع البيانات والبطاقات والإعدادات نهائياً. لا يمكن التراجع عن هذا الإجراء.</p></div>
                        <button type="button" className="p5fm-primary danger" onClick={erase}>محو نهائي</button>
                        <button type="button" className="p5fm-cancel" onClick={() => setEraseOpen(false)}>إلغاء</button>
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
