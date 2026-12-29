import React, { useEffect, useRef, useState } from 'react';
import { ScreenProps } from '../AppScreens';
import { P1Icon, P1Avatar, P1Sheet, useToast, useNow, rTime, ph } from './P1Kit';
import './page1-dock.css';

/* =====================================================================
   PHONE — الهاتف: المفضلة • الأخيرة • جهات الاتصال • المفاتيح • البريد الصوتي + مكالمة
   ===================================================================== */
type Contact = { id: string; n: string; num: string; label: string; g1: string; g2: string; letter: string; fav?: boolean; game?: boolean };
const CONTACTS: Contact[] = [
    { id: 'shong', n: 'شونق', num: '+966 55 757 0757', label: 'أبو شايع · قصر باور', g1: '#f5c76b', g2: '#8a4b12', letter: 'ش', fav: true, game: true },
    { id: 'c1', n: 'iMSA3Dq', num: '+966 55 123 4567', label: 'أخوي · ستريمر Kick', g1: '#7c3aed', g2: '#a855f7', letter: 'M', fav: true },
    { id: 'c2', n: 'الوالدة', num: '+966 50 987 6543', label: 'موبايل', g1: '#ff8a8a', g2: '#ff375f', letter: 'و', fav: true },
    { id: 'c3', n: 'iABS — فريق المحتوى', num: '+966 54 445 8890', label: 'عمل', g1: '#0a84ff', g2: '#30d158', letter: 'i', fav: true },
    { id: 'c4', n: 'inormal (مود)', num: '+966 56 220 7731', label: 'مود iABS', g1: '#ff9f0a', g2: '#ff6a3d', letter: 'ن', fav: true },
    { id: 'c5', n: 'yousef1098 (مود)', num: '+966 59 310 4482', label: 'مود iABS', g1: '#35c7a1', g2: '#1e8e74', letter: 'ي' },
    { id: 'c6', n: 'ireim (مود)', num: '+966 53 887 1120', label: 'مود iABS', g1: '#5ac8fa', g2: '#0a84ff', letter: 'ر' },
    { id: 'c7', n: 'shaddoh (مود)', num: '011 234 5678', label: 'مود iABS', g1: '#8e8e93', g2: '#48484a', letter: 'ش' },
    { id: 'c8', n: 'محيا القحطاني', num: '+966 56 771 2290', label: 'شخصية MT RP · عسكري', g1: '#b45309', g2: '#f59e0b', letter: 'م' },
    { id: 'c9', n: 'فارتولو', num: '+966 50 111 2233', label: 'شخصية MT RP · مواطن', g1: '#c0563e', g2: '#8a3a2a', letter: 'ف' },
    { id: 'c10', n: 'حميد', num: '+966 57 456 7788', label: 'شخصية MT RP · مواطن', g1: '#0ea5e9', g2: '#2563eb', letter: 'ح' },
    { id: 'c11', n: 'مطعم نجد Village', num: '011 998 7766', label: 'عمل', g1: '#2b1a12', g2: '#8a4b2a', letter: 'ن' },
    { id: 'c12', n: 'أبا الحارث', num: '+966 55 909 1234', label: 'شخصية MT RP · CIA', g1: '#475569', g2: '#0f172a', letter: 'أ' },
    /* ناس من واتساب (أفراد فقط — بدون أي قروبات) */
    { id: 'wa1', n: 'عز', num: '+966 55 610 4420', label: 'واتساب', g1: '#25d366', g2: '#128c7e', letter: 'ع' },
    { id: 'wa2', n: 'مصعب', num: '+966 54 338 9117', label: 'واتساب', g1: '#22c55e', g2: '#0f766e', letter: 'م' },
    { id: 'wa3', n: 'أبو جيزن', num: '+966 56 902 3345', label: 'واتساب', g1: '#f59e0b', g2: '#b45309', letter: 'ج' },
    { id: 'wa4', n: 'نورمال', num: '+966 55 418 7702', label: 'واتساب · مود iABS', g1: '#0ea5e9', g2: '#1e40af', letter: 'ن' },
    { id: 'wa5', n: 'علي', num: '+966 59 224 6618', label: 'واتساب · مود iABS', g1: '#2563eb', g2: '#1e3a8a', letter: 'ع' },
    { id: 'wa6', n: 'عبدالله العتيبي', num: '+966 50 771 2290', label: 'واتساب · مود iABS', g1: '#16a34a', g2: '#166534', letter: 'ع' },
    { id: 'wa7', n: 'شدو', num: '+966 53 660 1184', label: 'واتساب · مود iABS', g1: '#ea580c', g2: '#9a3412', letter: 'ش' },
    { id: 'wa8', n: 'شانزل', num: '+966 57 813 4406', label: 'واتساب · مود iABS', g1: '#9333ea', g2: '#581c87', letter: 'ش' },
    { id: 'wa9', n: 'روابي', num: '+966 58 209 7731', label: 'واتساب · مود iABS', g1: '#db2777', g2: '#831843', letter: 'ر' },
    { id: 'wa10', n: 'يزيد', num: '+966 55 940 2218', label: 'واتساب · مود iABS', g1: '#0f766e', g2: '#134e4a', letter: 'ي' },
    { id: 'wa11', n: 'فطامي', num: '+966 56 137 8842', label: 'واتساب · مود iABS', g1: '#e11d48', g2: '#881337', letter: 'ف' },
    { id: 'wa12', n: 'شهد', num: '+966 50 382 1179', label: 'واتساب · مود iABS', g1: '#7c3aed', g2: '#4c1d95', letter: 'ش' },
    { id: 'wa13', n: 'محمد 505', num: '+966 59 715 3320', label: 'واتساب · مود iABS', g1: '#ca8a04', g2: '#713f12', letter: 'م' },
    { id: 'wa14', n: 'جنى', num: '+966 53 248 9901', label: 'واتساب · مود iABS', g1: '#c026d3', g2: '#701a75', letter: 'ج' },
    { id: 'wa15', n: 'محمد HSG', num: '+966 55 803 6645', label: 'واتساب · مود iABS', g1: '#0284c7', g2: '#075985', letter: 'م' },
    { id: 'wa16', n: 'عواش', num: '+966 58 446 2708', label: 'واتساب · مود iABS', g1: '#059669', g2: '#065f46', letter: 'ع' },
    { id: 'wa17', n: 'وجدان', num: '+966 54 129 5523', label: 'واتساب · مود iABS', g1: '#d97706', g2: '#78350f', letter: 'و' },
    { id: 'wa18', n: 'سيبداي', num: '+966 56 374 8016', label: 'واتساب · مود iABS', g1: '#64748b', g2: '#334155', letter: 'س' },
    { id: 'wa19', n: 'ريناد', num: '+966 57 620 4432', label: 'واتساب · مود iABS', g1: '#be185d', g2: '#831843', letter: 'ر' },
    { id: 'wa20', n: 'أحمدو', num: '+966 50 518 3097', label: 'واتساب · مود iABS', g1: '#0d9488', g2: '#115e59', letter: 'أ' },
    { id: 'wa21', n: 'مريم', num: '+966 59 472 6630', label: 'واتساب · مود iABS', g1: '#4f46e5', g2: '#312e81', letter: 'م' },
];
type CallRec = { id: string; n: string; type: 'in' | 'out' | 'miss'; time: string; num: string; g1: string; g2: string; letter: string; game?: boolean };
const RECENTS: CallRec[] = [
    { id: 'shong-r', n: 'شونق', type: 'miss', time: 'الآن', num: '+966 55 757 0757', g1: '#f5c76b', g2: '#8a4b12', letter: 'ش', game: true },
    { id: 'r1', n: 'iMSA3Dq', type: 'out', time: '9:12 ص', num: '+966 55 123 4567', g1: '#7c3aed', g2: '#a855f7', letter: 'M' },
    { id: 'r2', n: 'inormal (مود)', type: 'miss', time: '8:47 ص', num: '+966 56 220 7731', g1: '#ff9f0a', g2: '#ff6a3d', letter: 'ن' },
    { id: 'r3', n: 'الوالدة', type: 'in', time: 'أمس 9:35 م', num: '+966 50 987 6543', g1: '#ff8a8a', g2: '#ff375f', letter: 'و' },
    { id: 'r4', n: 'iABS — فريق المحتوى', type: 'out', time: 'أمس 4:10 م', num: '+966 54 445 8890', g1: '#0a84ff', g2: '#30d158', letter: 'i' },
    { id: 'r5', n: 'yousef1098 (مود)', type: 'in', time: 'أمس 2:02 م', num: '+966 59 310 4482', g1: '#35c7a1', g2: '#1e8e74', letter: 'ي' },
    { id: 'r6', n: 'محيا القحطاني', type: 'miss', time: 'أمس 11:20 ص', num: '+966 56 771 2290', g1: '#b45309', g2: '#f59e0b', letter: 'م' },
    { id: 'r7', n: 'ireim (مود)', type: 'out', time: 'الأحد 1:15 م', num: '+966 53 887 1120', g1: '#5ac8fa', g2: '#0a84ff', letter: 'ر' },
];
const VOICEMAILS = [
    { id: 'v1', n: 'الوالدة', time: 'أمس 9:36 م', dur: 24, txt: 'أبو سعد، لا تنسى تمر علينا العصر وتجيب معك الخبز من المخبز.', g1: '#ff8a8a', g2: '#ff375f', letter: 'و' },
    { id: 'v2', n: 'iMSA3Dq', time: 'أمس 4:12 م', dur: 41, txt: 'يا محمد، بث الليلة في MT RP الساعة 10، لا تتأخر علينا.', g1: '#7c3aed', g2: '#a855f7', letter: 'M' },
    { id: 'v3', n: 'inormal (مود)', time: 'السبت 1:40 م', dur: 12, txt: 'أبو سعد، تم تجهيز الشات والمودات للبث القادم — #StayOne.', g1: '#ff9f0a', g2: '#ff6a3d', letter: 'ن' },
];

const PhoneApp: React.FC<ScreenProps> = () => {
    const [tab, setTab] = useState<'fav' | 'recents' | 'contacts' | 'keypad' | 'vm'>('fav');
    const [dial, setDial] = useState('');
    const [q, setQ] = useState('');
    const [info, setInfo] = useState<Contact | null>(null);
    const [call, setCall] = useState<{ n: string; num: string; g1: string; g2: string; letter: string } | null>(null);
    const [callState, setCallState] = useState<'calling' | 'active'>('calling');
    const [sec, setSec] = useState(0);
    const [muted, setMuted] = useState(false);
    const [speaker, setSpeaker] = useState(false);
    const [vmPlay, setVmPlay] = useState<string | null>(null);
    const [vmPos, setVmPos] = useState(0);
    const [contacts, setContacts] = useState<Contact[]>(CONTACTS);
    const [recents, setRecents] = useState<CallRec[]>(RECENTS);
    const [editRec, setEditRec] = useState(false);
    const [favOpen, setFavOpen] = useState(false);
    const [sms, setSms] = useState<{ c: Contact; text: string } | null>(null);
    const [noBal, setNoBal] = useState<string | null>(null);
    const toast = useToast();
    useEffect(() => {
        if (!call) return;
        setCallState('calling'); setSec(0); setMuted(false); setSpeaker(false);
        const t1 = setTimeout(() => setCallState('active'), 2200);
        return () => clearTimeout(t1);
    }, [call]);
    useEffect(() => {
        if (!call || callState !== 'active') return;
        const id = setInterval(() => setSec(s => s + 1), 1000);
        return () => clearInterval(id);
    }, [call, callState]);
    useEffect(() => {
        if (!vmPlay) return;
        const id = setInterval(() => setVmPos(p => p + 1), 1000);
        return () => clearInterval(id);
    }, [vmPlay]);
    const startCall = (c: { n: string; num: string; g1: string; g2: string; letter: string; game?: boolean }) => {
        /* الرصيد صفر — تظهر رسالة «ما معك رصيد» لأي شخص (بما فيهم شونق) */
        setInfo(null);
        setNoBal(c.n);
    };
    const favs = contacts.filter(c => c.fav);
    const searchContacts = contacts.filter(c => (c.n + c.num).includes(q.trim()));
    const toggleFav = (id: string) => setContacts(v => v.map(c => c.id === id ? { ...c, fav: !c.fav } : c));
    const keys: [string, string][] = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
    const callTxt = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const contactRow = (c: Contact, onCall = true) => (
        <div key={c.id} className="ap1-ph-row">
            <button className="ap1-ph-rowmain" onClick={() => onCall ? startCall(c) : setInfo(c)}>
                <P1Avatar name={c.letter} from={c.g1} to={c.g2} size={42} />
                <div><b>{c.n}</b><small>{c.label}</small></div>
            </button>
            <button className="ap1-ph-info" aria-label="معلومات" onClick={() => setInfo(c)}>i</button>
        </div>
    );

    return (
        <div className="aspv-page ap1 light ap1-ph">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <h1 className="ap1-h1">{tab === 'fav' ? 'المفضلة' : tab === 'recents' ? 'الأخيرة' : tab === 'contacts' ? 'جهات الاتصال' : tab === 'keypad' ? 'المفاتيح' : 'البريد الصوتي'}</h1>
                <div className="ap1-head-tools">
                    {tab === 'fav' && <button className="ap1-icbtn" aria-label="إضافة" onClick={() => setFavOpen(true)}><P1Icon n="plus" s={21} /></button>}
                    {tab === 'recents' && <button className="ap1-icbtn" aria-label="تحرير" onClick={() => setEditRec(v => !v)}><span style={{ fontSize: 14 }}>{editRec ? 'تم' : 'تحرير'}</span></button>}
                </div>
            </div>

            {tab === 'fav' && (
                <div className="ap1-ph-list">
                    {favs.map(c => (
                        <div key={c.id} className="ap1-ph-row">
                            <button className="ap1-ph-rowmain" onClick={() => startCall(c)}>
                                <div className="ap1-ph-favtxt"><b>{c.n}</b><small>{c.label}</small></div>
                            </button>
                            <span className="ap1-ph-favphone"><P1Icon n="phone" s={15} /></span>
                            <button className="ap1-ph-info" aria-label="معلومات" onClick={() => setInfo(c)}>i</button>
                        </div>
                    ))}
                    <p className="ap1-ph-hint">اضغط على الاسم للاتصال، أو على i لعرض التفاصيل</p>
                </div>
            )}

            {tab === 'recents' && (
                <div className="ap1-ph-list">
                    {recents.length === 0 && <p className="ap1-ph-hint">لا توجد مكالمات حديثة</p>}
                    {(() => {
                        const row = (r: CallRec) => (
                            <div key={r.id} className="ap1-ph-row">
                                <button className="ap1-ph-rowmain" onClick={() => startCall({ n: r.n, num: r.num, g1: r.g1, g2: r.g2, letter: r.letter, game: r.game })}>
                                    <P1Icon n="phone" s={15} style={{ color: r.type === 'miss' ? '#ff3b30' : '#0a84ff' }} />
                                    <div style={{ marginRight: 4 }}><b style={{ color: r.type === 'miss' ? '#ff3b30' : '#1c1c1e' }}>{r.n}</b><small>{r.type === 'miss' ? `فائتة · ${r.time}` : r.type === 'out' ? `صادرة · ${r.time}` : `واردة · ${r.time}`}</small></div>
                                </button>
                                {editRec
                                    ? <button className="ap1-ph-info" aria-label="حذف" style={{ color: '#ff3b30' }} onClick={() => { setRecents(v => v.filter(x => x.id !== r.id)); toast.show('تم حذف المكالمة'); }}><P1Icon n="trash" s={15} /></button>
                                    : <button className="ap1-ph-info" aria-label="معلومات" onClick={() => toast.show(r.num)}>i</button>}
                            </div>
                        );
                        const today = recents.slice(0, 3), earlier = recents.slice(3);
                        return (<>{today.length > 0 && <><div className="ap1-ph-sect">اليوم</div>{today.map(row)}</>}{earlier.length > 0 && <><div className="ap1-ph-sect">أمس</div>{earlier.map(row)}</>}</>);
                    })()}
                </div>
            )}

            {tab === 'contacts' && (
                <>
                    <div className="ap1-search"><P1Icon n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="بحث" /></div>
                    <div className="ap1-ph-list">{searchContacts.map(c => contactRow(c, false))}</div>
                    <div className="ap1-ph-count num">{searchContacts.length} جهة اتصال</div>
                </>
            )}

            {tab === 'keypad' && (
                <div className="ap1-ph-keypad">
                    <div className="ap1-ph-dialbox">
                        <div className="ap1-ph-dial num ltr">{dial || ' '}</div>
                        {dial && <button className="ap1-ph-del" onClick={() => setDial(d => d.slice(0, -1))} aria-label="حذف"><P1Icon n="x" s={14} /></button>}
                    </div>
                    <div className="ap1-ph-keys">
                        {keys.map(([k, l]) => (
                            <button key={k} className="ap1-ph-key" onClick={() => setDial(d => (d + k).slice(0, 16))}>
                                <b className="ltr">{k}</b>{l && <em className="ltr">{l}</em>}
                            </button>
                        ))}
                    </div>
                    <button className={`ap1-ph-callbtn${dial ? '' : ' is-off'}`} aria-label="اتصال" onClick={() => { if (!dial) return; setNoBal(dial); setDial(''); }}><P1Icon n="phone" s={26} filled /></button>
                    <div className="ap1-ph-keypadfoot">اتصال عبر STC</div>
                </div>
            )}

            {tab === 'vm' && (
                <div className="ap1-ph-vm">
                    <div className="ap1-ph-vmhead"><b>التحويل إلى البريد الصوتي</b><span>مفعّل</span></div>
                    {VOICEMAILS.map(v => (
                        <div key={v.id} className="ap1-ph-vmrow">
                            <P1Avatar name={v.letter} from={v.g1} to={v.g2} size={42} />
                            <div className="ap1-ph-vmmain">
                                <div><b>{v.n}</b><span>{v.time}</span></div>
                                <button className="ap1-ph-vmplay" onClick={() => { if (vmPlay === v.id) { setVmPlay(null); } else { setVmPlay(v.id); setVmPos(0); } }}>
                                    <span><P1Icon n={vmPlay === v.id ? 'pause' : 'play'} s={11} filled /></span>
                                    <i><em style={{ width: vmPlay === v.id ? `${Math.min(100, (vmPos / v.dur) * 100)}%` : '0%' }} /></i>
                                    <small className="num">{vmPlay === v.id ? `${v.dur - Math.min(v.dur, vmPos)}ث` : `${v.dur}ث`}</small>
                                </button>
                                <p>«{v.txt}»</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* contact info sheet */}
            {info && !call && (
                <P1Sheet onClose={() => setInfo(null)}>
                    <div className="ap1-ph-sheet">
                        <P1Avatar name={info.letter} from={info.g1} to={info.g2} size={78} />
                        <b className="ap1-ph-sheetname">{info.n}</b>
                        <div className="ap1-ph-sheetacts">
                            {[['phone', 'مكالمة', '#30d158'], ['message', 'رسالة', '#30d158'], ['video', 'FaceTime', '#30d158'], ['mail', 'بريد', '#0a84ff']].map(([ic, l, c]) => (
                                <button key={l} onClick={() => { if (ic === 'phone') { const target = info; setInfo(null); startCall(target); } else if (ic === 'message') { const target = info; setInfo(null); setSms({ c: target, text: '' }); } else if (ic === 'video') { toast.show(`بدء مكالمة FaceTime مع ${info.n}`); } else { toast.show(`بريد إلى ${info.n}`); } }}><span style={{ color: c as string }}><P1Icon n={ic} s={17} /></span><em>{l}</em></button>
                            ))}
                        </div>
                        <div className="ap1-ph-sheetcard">
                            <div><small>{info.label}</small><b className="num ltr">{info.num}</b></div>
                            <button onClick={() => startCall(info)} className="ap1-ph-sheetcall"><P1Icon n="phone" s={15} /> اتصال</button>
                        </div>
                        <div className="ap1-ph-sheetcard">
                            <button className="ap1-ph-sheetrow" onClick={() => { const cur = contacts.find(c => c.id === info.id); if (cur) { toggleFav(info.id); setInfo({ ...cur, fav: !cur.fav }); toast.show(cur.fav ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة'); } }}><P1Icon n="star" s={16} /><span>{contacts.find(c => c.id === info.id)?.fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}</span></button>
                            <button className="ap1-ph-sheetrow" onClick={async () => { try { await navigator.clipboard?.writeText(`${info.n} — ${info.num}`); } catch { /* noop */ } toast.show('تم نسخ معلومات جهة الاتصال'); }}><P1Icon n="share" s={16} /><span>مشاركة جهة الاتصال</span></button>
                            <button className="ap1-ph-sheetrow" onClick={() => { const target = info; setInfo(null); setSms({ c: target, text: '' }); }}><P1Icon n="message" s={16} /><span>إرسال رسالة</span></button>
                        </div>
                    </div>
                </P1Sheet>
            )}

            {favOpen && !call && (
                <P1Sheet onClose={() => setFavOpen(false)} title="إضافة إلى المفضلة">
                    <div className="ap1-ph-list" style={{ paddingBottom: 14 }}>
                        {contacts.map(c => (
                            <div key={c.id} className="ap1-ph-row">
                                <button className="ap1-ph-rowmain" onClick={() => { toggleFav(c.id); toast.show(c.fav ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة'); }}>
                                    <P1Avatar name={c.letter} from={c.g1} to={c.g2} size={38} />
                                    <div><b>{c.n}</b><small>{c.label}</small></div>
                                </button>
                                <button className="ap1-ph-info" aria-label="مفضلة" style={{ color: c.fav ? '#ff9f0a' : '#8e8e93' }} onClick={() => { toggleFav(c.id); toast.show(c.fav ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة'); }}><P1Icon n="star" s={18} filled={!!c.fav} /></button>
                            </div>
                        ))}
                    </div>
                </P1Sheet>
            )}

            {sms && !call && (
                <P1Sheet onClose={() => setSms(null)} title={`رسالة إلى ${sms.c.n}`} className="light">
                    <div style={{ padding: '4px 16px 10px' }}>
                        <div className="ap1-search" style={{ marginBottom: 10 }}><P1Icon n="message" s={16} /><input value={sms.text} autoFocus onChange={e => setSms(s => s ? { ...s, text: e.target.value } : s)} placeholder="اكتب رسالتك..." onKeyDown={e => { if (e.key === 'Enter' && sms.text.trim()) { setSms(null); toast.show(`تم إرسال الرسالة إلى ${sms.c.n}`); } }} /></div>
                        <button className="ap1-btn-primary" onClick={() => { if (!sms.text.trim()) { toast.show('اكتب نص الرسالة أولاً'); return; } const n = sms.c.n; setSms(null); toast.show(`تم إرسال الرسالة إلى ${n}`); }}>إرسال</button>
                    </div>
                </P1Sheet>
            )}

            {/* no balance alert — أي محاولة اتصال بشخص غير شونق */}
            {noBal !== null && (
                <div className="ap1-ph-nobal" role="alertdialog" aria-modal="true" aria-label="ما معك رصيد" data-nobal={noBal}>
                    <div className="ap1-ph-nobal-dim" onClick={() => setNoBal(null)} />
                    <div className="ap1-ph-nobal-card">
                        <span className="ap1-ph-nobal-ic" aria-hidden="true">
                            <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" /></svg>
                        </span>
                        <b className="ap1-ph-nobal-title">ما معك رصيد</b>
                        <p className="ap1-ph-nobal-msg">
                            عشان تتصل <b>{noBal}</b> لازم يكون في رصيد — رصيدك الحالي ما يكفي لإجراء المكالمة.
                        </p>
                        <div className="ap1-ph-nobal-bal"><span>رصيد STC</span><b className="num ltr">0.00 ر.س</b></div>
                        <button type="button" className="ap1-ph-nobal-ok" onClick={() => setNoBal(null)}>حسنًا</button>
                    </div>
                </div>
            )}

            {/* call overlay */}
            {call && (
                <div className="ap1-ph-call ap1-fade-in">
                    <div className="ap1-ph-calltop"><small>{callState === 'calling' ? 'STC 5G' : `STC 5G · ${callTxt}`}</small></div>
                    <div className="ap1-ph-callwho">
                        <P1Avatar name={call.letter} from={call.g1} to={call.g2} size={96} />
                        <h2>{call.n}</h2>
                        <p className="num ltr">{call.num}</p>
                        <span className="num ltr">{callState === 'calling' ? '…جاري الاتصال' : callTxt}</span>
                        <div className="ap1-ph-wave">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ height: callState === 'active' && !muted ? `${18 + (i % 3) * 10}%` : '8%' }} />)}</div>
                    </div>
                    <div className="ap1-ph-callgrid">
                        {[['mute', muted ? 'إلغاء الكتم' : 'كتم الصوت', muted, () => setMuted(v => !v)], ['keypad', 'لوحة المفاتيح', false, () => toast.show('لوحة المفاتيح')], ['volume', speaker ? 'إلغاء مكبر الصوت' : 'مكبر الصوت', speaker, () => setSpeaker(v => !v)], ['plus', 'إضافة مكالمة', false, () => toast.show('إضافة مكالمة')], ['video', 'FaceTime', false, () => toast.show('FaceTime')], ['person', 'جهات الاتصال', false, () => { setCall(null); setTab('contacts'); }]] .map(([ic, l, on, fn]) => (
                            <button key={l as string} className={(on as boolean) ? 'is-on' : ''} onClick={fn as () => void}><span><P1Icon n={ic as string} s={20} /></span><em>{l}</em></button>
                        ))}
                    </div>
                    <button className="ap1-ph-end" onClick={() => { setCall(null); }} aria-label="إنهاء المكالمة"><span><P1Icon n="phone" s={26} filled /></span></button>
                    {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
                </div>
            )}

            {!call && (
                <nav className="ap1-tabbar">
                    {([['fav', 'المفضلة', 'star'], ['recents', 'الأخيرة', 'clock'], ['contacts', 'جهات الاتصال', 'person'], ['keypad', 'المفاتيح', 'keypad'], ['vm', 'البريد الصوتي', 'voicemail']] as [typeof tab, string, string][]).map(([k, l, ic]) => (
                        <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><P1Icon n={ic} s={22} filled={tab === k && ic === 'star'} /><em>{l}</em></button>
                    ))}
                </nav>
            )}
            {!call && toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

/* =====================================================================
   SAFARI — سفاري: صفحة البدء • المفضلة • تقرير الخصوصية • مواقع حقيقية
   ===================================================================== */
type FavSite = { n: string; url: string; l: string; c1: string; c2: string };
const FAVS: FavSite[] = [
    { n: 'Apple', url: 'apple.com/sa', l: 'A', c1: '#1c1c1e', c2: '#4a4a4f' },
    { n: 'المملكة', url: 'my.gov.sa', l: 'س', c1: '#0b6e4f', c2: '#2a9d6f' },
    { n: 'أبشر', url: 'absher.sa', l: 'أ', c1: '#1b7a3d', c2: '#3fae5a' },
    { n: 'أرامكو', url: 'aramco.com', l: 'أ', c1: '#007a3d', c2: '#38a169' },
    { n: 'طيران ناس', url: 'flynas.com', l: 'F', c1: '#5b2d8e', c2: '#9b5de5' },
    { n: 'ويكيبيديا', url: 'ar.wikipedia.org/الرياض', l: 'W', c1: '#2c2c2e', c2: '#57575c' },
    { n: 'الطقس', url: 'weather.com/riyadh', l: 'ط', c1: '#0a84ff', c2: '#5ac8fa' },
    { n: 'الرياض', url: 'riyadh.sa', l: 'ر', c1: '#0a84ff', c2: '#30d158' },
];
const TRACKERS = [
    { n: 'Analytics Saudi', c: 6 }, { n: 'Meta Pixel', c: 4 }, { n: 'Google Analytics', c: 5 }, { n: 'TikTok Ads', c: 3 }, { n: 'AdMob', c: 4 }, { n: 'Snap Pixel', c: 3 }, { n: 'X Ads', c: 2 },
];
const SafariApp: React.FC<ScreenProps> = () => {
    const [page, setPage] = useState<'start' | 'site' | 'results'>('start');
    const [url, setUrl] = useState('');
    const [addr, setAddr] = useState('');
    const [q, setQ] = useState('');
    const [privacy, setPrivacy] = useState(false);
    const [tabsOpen, setTabsOpen] = useState(false);
    const [tabs, setTabs] = useState<{ id: string; t: string; u: string }[]>([{ id: 't1', t: 'ابدأ', u: '' }, { id: 't2', t: 'Apple', u: 'apple.com/sa' }, { id: 't3', t: 'الرياض — ويكيبيديا', u: 'ar.wikipedia.org/الرياض' }]);
    const [tabId, setTabId] = useState('t1');
    type Snap = { page: 'start' | 'site' | 'results'; url: string; q: string; addr: string };
    const [backStack, setBackStack] = useState<Snap[]>([]);
    const [fwdStack, setFwdStack] = useState<Snap[]>([]);
    const toast = useToast();
    const snap = (): Snap => ({ page, url, q, addr });
    const pushHist = () => { setBackStack(v => [...v.slice(-24), snap()]); setFwdStack([]); };
    const applySnap = (s: Snap) => { setPage(s.page); setUrl(s.url); setQ(s.q); setAddr(s.addr); };
    const goBack = () => {
        if (!backStack.length) { if (page !== 'start') { pushHist(); setPage('start'); setAddr(''); setQ(''); } return; }
        const prev = backStack[backStack.length - 1];
        setBackStack(v => v.slice(0, -1));
        setFwdStack(v => [...v, snap()]);
        applySnap(prev);
    };
    const goForward = () => {
        if (!fwdStack.length) return;
        const next = fwdStack[fwdStack.length - 1];
        setFwdStack(v => v.slice(0, -1));
        setBackStack(v => [...v, snap()]);
        applySnap(next);
    };
    const go = (u: string) => {
        const clean = u.replace(/^https?:\/\//, '').trim();
        if (!clean) return;
        pushHist();
        if (!clean.includes('.')) { setQ(clean); setPage('results'); setAddr(clean); setTabs(v => v.map(t => t.id === tabId ? { ...t, t: `بحث: ${clean}`, u: '' } : t)); return; }
        setUrl(clean); setPage('site'); setAddr(clean);
        setTabs(v => v.map(t => t.id === tabId ? { ...t, t: clean, u: clean } : t));
    };
    const home = () => { if (page !== 'start') pushHist(); setPage('start'); setAddr(''); setQ(''); };
    const newTab = () => { const id = 't' + Date.now(); setTabs(v => [...v, { id, t: 'ابدأ', u: '' }]); setTabId(id); setBackStack([]); setFwdStack([]); setPage('start'); setAddr(''); setQ(''); setTabsOpen(false); };
    const pickTab = (id: string) => { setTabId(id); setTabsOpen(false); const t = tabs.find(x => x.id === id); if (t && t.u) go(t.u); else home(); };
    const host = url.split('/')[0];
    const isApple = host.includes('apple.com');
    const isWiki = host.includes('wikipedia');
    const isGov = host.includes('my.gov.sa');
    const isAbsher = host.includes('absher');
    const isWeather = host.includes('weather');
    const isFlynas = host.includes('flynas');
    const results: [string, string, string][] = !q.trim() ? [] : q.includes('طقس') ? [['الطقس في الرياض — 24° مشمس', 'weather.com/riyadh', 'حالة الطقس اليومية ودرجات الحرارة في الرياض خلال الأسبوع القادم.']] : [['الرياض — ويكيبيديا', 'ar.wikipedia.org/الرياض', 'الرياض هي عاصمة المملكة العربية السعودية وأكبر مدنها، ومركزها السياسي والاقتصادي.']];
    const genericRes: [string, string, string][] = [['أخبار الرياض اليوم', 'riyadh.sa', 'آخر أخبار العاصمة ومشاريعها التنموية.'], ['الطقس في الرياض', 'weather.com/riyadh', 'توقعات الطقس ودرجات الحرارة.'], ['حجز تذاكر العلا', 'flynas.com', 'رحلات مباشرة من الرياض إلى العلا.'], ['الخدمات الحكومية', 'my.gov.sa', 'بوابة الخدمات الإلكترونية للمملكة.']];
    const searchResults = q.trim() ? [...results, ...genericRes.filter(r => !results.some(x => x[1] === r[1]))] : genericRes;
    const startSearch = (text: string) => { pushHist(); setQ(text); setPage('results'); setAddr(text); };

    return (
        <div className="aspv-page ap1 light ap1-saf">
            {page === 'start' && (
                <>
                    <div className="ap1-head" style={{ paddingBottom: 2 }}><h1 className="ap1-h1">ابدأ</h1><button className="ap1-saf-edit" onClick={() => toast.show('تخصيص صفحة البدء')}>تحرير</button></div>
                    <div className="ap1-saf-sechead"><b>المفضلة</b><span>المواقع</span></div>
                    <div className="ap1-saf-favs">
                        {FAVS.map(f => (
                            <button key={f.url} className="ap1-saf-fav" onClick={() => go(f.url)}>
                                <span style={{ background: `linear-gradient(150deg, ${f.c1}, ${f.c2})` }}><b className="ltr">{f.l}</b></span>
                                <em>{f.n}</em>
                            </button>
                        ))}
                    </div>
                    <button className="ap1-saf-privacy" onClick={() => setPrivacy(true)}>
                        <span className="ap1-saf-shield"><P1Icon n="lock" s={18} /></span>
                        <div><b>تقرير الخصوصية</b><small>تم منع 27 متعقباً عبر المواقع</small></div>
                        <P1Icon n="chev-l" s={15} className="ap1-chevr" />
                    </button>
                    <div className="ap1-saf-sechead"><b>المواقع المقترحة</b><span>الخصوصية أولاً</span></div>
                    <div className="ap1-saf-suggest">
                        {[['Apple السعودية', 'apple.com/sa', 'prod-phone', 'أحدث منتجات Apple والأسعار بالريال السعودي'], ['الرياض — ويكيبيديا', 'ar.wikipedia.org/الرياض', 'riyadh-night', 'عاصمة المملكة ومركزها الاقتصادي'], ['بوابة الخدمات الحكومية', 'my.gov.sa', 'kafd2', 'خدمات حكومية إلكترونية للمواطنين والمقيمين'], ['طيران ناس', 'flynas.com', 'ulra', 'عروض الرحلات الداخلية والدولية']].map(([t, u, f, d]) => (
                            <button key={u} className="ap1-saf-srow" onClick={() => go(u)}><img src={ph(f)} alt="" loading="lazy" /><div><small>{u.split('/')[0]}</small><b>{t}</b><p>{d}</p></div></button>
                        ))}
                    </div>
                    <div style={{ height: 120 }} />
                </>
            )}

            {page === 'results' && (
                <>
                    <div className="ap1-saf-reshead"><button onClick={home}><P1Icon n="chev-r" s={22} /><span>ابدأ</span></button><b>نتائج البحث</b></div>
                    <div className="ap1-saf-resq"><small>نتائج البحث عن</small><b>«{q}»</b></div>
                    <div className="ap1-saf-reslist">
                        {searchResults.map(([t, u, d]) => (
                            <button key={u} className="ap1-saf-resrow" onClick={() => go(u)}><small>{u}</small><b>{t}</b><p>{d}</p></button>
                        ))}
                    </div>
                    <div style={{ height: 120 }} />
                </>
            )}

            {page === 'site' && (
                <div className="ap1-saf-page">
                    {isApple && (
                        <div className="ap1-site-apple">
                            <div className="ap1-site-applenav"><b className="ltr">Apple</b><span>المتجر</span><span>Mac</span><span>iPhone</span><span>Watch</span></div>
                            <div className="ap1-site-applehero">
                                <small>جديد</small><h1>iPhone 17 Pro</h1><p>مصمم للذكاء. مصنوع من التيتانيوم.</p><div className="ap1-site-appleprice">من 4,499 ر.س</div>
                                <div className="ap1-site-applebtns"><button onClick={() => toast.show('تمت إضافة iPhone 17 Pro إلى السلة')}>اشترِ الآن</button><button onClick={() => toast.show('iPhone 17 Pro · شريحة A19 Pro · كاميرا 48 م.ب · تيتانيوم')}>تعرّف على المزيد</button></div>
                                <div className="ap1-site-applephone"><i /><b>iPhone 17 Pro Max</b><span>شريحة A19 Pro · كاميرا 48 م.ب</span></div>
                            </div>
                            <div className="ap1-site-appletiles">
                                {[['MacBook Air M5', 'من 4,299 ر.س', 'خفيف. قوي. ذكي.'], ['Apple Watch Series 11', 'من 1,799 ر.س', 'صحة أفضل. كل يوم.'], ['AirPods Pro 3', 'من 949 ر.س', 'عزل ضجيج متكيّف.'], ['iPad Air M3', 'من 2,499 ر.س', 'قوة في كل لمسة.']].map(([t, p, s]) => (
                                    <button key={t} className="ap1-site-appletile" onClick={() => toast.show(`تفاصيل ${t}`)}><b>{t}</b><small>{s}</small><em>{p}</em></button>
                                ))}
                            </div>
                            <div className="ap1-site-applefoot"><small>الأسعار تشمل ضريبة القيمة المضافة 15%. الشحن مجاني لجميع مدن المملكة خلال 2–4 أيام عمل.</small><b>apple.com/sa</b></div>
                        </div>
                    )}
                    {isWiki && (
                        <div className="ap1-site-wiki">
                            <div className="ap1-site-wikinav"><span>W</span><div><b>ويكيبيديا</b><small>الموسوعة الحرة</small></div></div>
                            <h1>الرياض</h1><small className="ap1-site-wikisub">من ويكيبيديا، الموسوعة الحرة</small>
                            <img src={ph('riyadh-night')} alt="الرياض" />
                            <small className="ap1-site-wikicap">أفق مدينة الرياض ليلاً — طريق الملك فهد</small>
                            <p><b>الرياض</b> هي عاصمة المملكة العربية السعودية وأكبر مدنها، وتقع في وسط شبه الجزيرة العربية على هضبة نجد، ويبلغ عدد سكانها أكثر من 7 ملايين نسمة.</p>
                            <p>تعد الرياض المركز السياسي والاقتصادي للمملكة، وتضم مقر الوزارات والهيئات الحكومية ومجلس الشورى، إضافة إلى المركز المالي (KAFD) والعديد من الشركات الكبرى.</p>
                            <p>من معالمها البارزة: برج المملكة، وبرج الفيصلية، وحي الطريف في الدرعية، وقصر المصمك، وواحة الملك سلمان للعلوم.</p>
                            <div className="ap1-site-wikitable"><div><small>الدولة</small><b>المملكة العربية السعودية</b></div><div><small>المنطقة</small><b>منطقة الرياض</b></div><div><small>المساحة</small><b>1,973 كم²</b></div><div><small>الارتفاع</small><b>600 م</b></div><div><small>التوقيت</small><b>GMT+3</b></div></div>
                        </div>
                    )}
                    {isGov && (
                        <div className="ap1-site-gov">
                            <div className="ap1-site-govnav"><b className="ltr">gov.sa</b><div><b>my.gov.sa</b><small>بوابة الخدمات الحكومية</small></div></div>
                            <div className="ap1-site-govhero"><h1>خدمات حكومية… بضغطة واحدة</h1><p>بوابة موحدة تربطك بأكثر من 2000 خدمة إلكترونية من مختلف الجهات الحكومية في المملكة.</p><div className="ap1-site-govsearch">ابحث عن خدمة…</div></div>
                            <div className="ap1-site-govgrid">
                                {['أبشر', 'توكلنا', 'نفاذ', 'سبل', 'مدد', 'مساند', 'قوى', 'بلدي'].map(n => <button key={n} onClick={() => toast.show(`فتح خدمة ${n}`)}><span>{n.slice(0, 1)}</span><b>{n}</b></button>)}
                            </div>
                            <div className="ap1-site-govlist">
                                {['إصدار وتجديد الهوية الوطنية', 'تجديد رخصة القيادة', 'الاستعلام عن المخالفات المرورية', 'حجز موعد في الأحوال المدنية', 'طلب تأشيرة زيارة عائلية'].map(t => <button key={t} onClick={() => toast.show(t)}><P1Icon n="check" s={14} /><span>{t}</span><P1Icon n="chev-l" s={13} className="ap1-chevr" /></button>)}
                            </div>
                        </div>
                    )}
                    {isAbsher && (
                        <div className="ap1-site-absher">
                            <div className="ap1-site-abshernav"><span>أبشر</span><small>أفراد</small></div>
                            <div className="ap1-site-absherhero"><h1>أنجز معاملاتك إلكترونياً</h1><p>منصة أبشر أفراد — وزارة الداخلية، المملكة العربية السعودية.</p></div>
                            <div className="ap1-site-abshergrid">
                                {[['الأحوال المدنية', 'إصدار وتجديد الهوية', '#1b7a3d'], ['الجوازات', 'تأشيرات وإقامات', '#0a84ff'], ['المرور', 'رخص ومخالفات', '#ff9f0a'], ['التأمين', 'الاستعلام والتأمين', '#5e5ce6']].map(([t, s, c]) => (
                                    <button key={t} onClick={() => toast.show(t)}><span style={{ background: c as string }}><P1Icon n="check" s={18} /></span><b>{t}</b><small>{s}</small></button>
                                ))}
                            </div>
                            <div className="ap1-site-abshernote">الخدمة متاحة على مدار الساعة — يرجى عدم مشاركة رمز التحقق مع أي شخص.</div>
                        </div>
                    )}
                    {isWeather && (
                        <div className="ap1-site-weather">
                            <div className="ap1-site-weatherhero"><small>الرياض، السعودية</small><b>24°</b><span>مشمس · الإحساس 26°</span><em>العظمى 28° · الصغرى 16°</em></div>
                            <div className="ap1-site-weatherhours">{[['الآن', 24, 'مشمس'], ['3 م', 26, 'مشمس'], ['6 م', 22, 'صافٍ'], ['9 م', 19, 'صافٍ'], ['12 ص', 17, 'بارد'], ['3 ص', 16, 'بارد']].map(([h, t, s]) => <div key={h as string}><small>{h}</small><P1Icon n="sun" s={18} /><b className="num">{t}°</b><em>{s}</em></div>)}</div>
                            <div className="ap1-site-weatherweek">{[['السبت', 28, 16, 'مشمس'], ['الأحد', 27, 15, 'غائم جزئياً'], ['الاثنين', 25, 14, 'غائم'], ['الثلاثاء', 26, 15, 'مشمس'], ['الأربعاء', 29, 17, 'مشمس']].map(([d, hi, lo, s]) => <div key={d as string}><b>{d}</b><em>{s}</em><span className="num ltr">{hi}° / {lo}°</span></div>)}</div>
                        </div>
                    )}
                    {isFlynas && (
                        <div className="ap1-site-flynas">
                            <div className="ap1-site-flynasnav"><b className="ltr">flynas</b><span>وجهات</span><span>عروض</span></div>
                            <div className="ap1-site-flynashero"><small>خصم 30% لفترة محدودة</small><h1>الرياض ← العلا</h1><p>اكتشف جمال العلا مع طيران ناس، واستمتع برحلة مباشرة ساعة و45 دقيقة.</p><div><b>199 ر.س</b><small>للاتجاه الواحد</small></div><button onClick={() => toast.show('تم البحث عن الرحلات')}>احجز الآن</button></div>
                            <div className="ap1-site-flynasroutes">{[['الرياض → جدة', 'من 189 ر.س'], ['الرياض → أبها', 'من 240 ر.س'], ['الرياض → الدمام', 'من 149 ر.س'], ['جدة → العلا', 'من 210 ر.س']].map(([r, p]) => <div key={r}><b>{r}</b><span className="num ltr">{p}</span></div>)}</div>
                        </div>
                    )}
                    {!isApple && !isWiki && !isGov && !isAbsher && !isWeather && !isFlynas && (
                        <div className="ap1-site-generic">
                            <div className="ap1-site-genericnav"><b>{host}</b><span>رئيسية</span><span>خدمات</span><span>اتصل بنا</span></div>
                            <img src={ph(host.includes('aramco') ? 'kafd' : host.includes('riyadh') ? 'riyadh-night' : 'olaya')} alt="" />
                            <h1>{host.includes('aramco') ? 'أرامكو السعودية' : host.includes('riyadh') ? 'أمانة منطقة الرياض' : host}</h1>
                            <p>{host.includes('aramco') ? 'أرامكو السعودية شركة الطاقة والكيميائيات المتكاملة عالمياً، تعمل على توفير الطاقة بموثوقية ومسؤولية لتعزيز النمو والازدهار.' : host.includes('riyadh') ? 'أمانة منطقة الرياض — خدمات البلدية، التراخيص، الرخص التجارية والأنشطة الترفيهية في مدينة الرياض.' : 'مرحباً بك في الموقع الرسمي. تصفح الأقسام والخدمات المتاحة.'}</p>
                            <div className="ap1-site-genericcards">{[['الرؤية', 'نعمل على تحقيق مستهدفات رؤية 2030'], ['الخدمات', 'خدمات إلكترونية على مدار الساعة'], ['الأخبار', 'آخر الأخبار والمستجدات']].map(([t, s]) => <div key={t}><b>{t}</b><small>{s}</small></div>)}</div>
                        </div>
                    )}
                    <div style={{ height: 130 }} />
                </div>
            )}

            {/* bottom browser bar */}
            <div className="ap1-saf-bottom">
                <div className="ap1-saf-addr">
                    <P1Icon n="lock" s={12} />
                    <input value={addr} onChange={e => setAddr(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(addr); }} placeholder="ابحث أو أدخل موقعاً" autoFocus={false} />
                    <P1Icon n="mic" s={15} style={{ opacity: .55 }} />
                </div>
                <div className="ap1-saf-tools">
                    <button onClick={goBack} aria-label="رجوع" className={backStack.length || page !== 'start' ? '' : 'is-dim'}><P1Icon n="chev-r" s={21} /></button>
                    <button onClick={goForward} aria-label="الأمام" className={fwdStack.length ? '' : 'is-dim'}><P1Icon n="chev-l" s={21} /></button>
                    <button aria-label="مشاركة" onClick={async () => { try { await navigator.clipboard?.writeText(`https://${addr || 'apple.com/sa'}`); toast.show('تم نسخ الرابط'); } catch { toast.show('تعذر نسخ الرابط'); } }}><P1Icon n="share" s={19} /></button>
                    <button aria-label="إضافة إلى المفضلة" onClick={() => toast.show(page === 'site' ? 'تمت الإضافة إلى المفضلة' : 'افتح موقعاً أولاً')}><P1Icon n="bookmark" s={19} /></button>
                    <button aria-label="التبويبات" onClick={() => setTabsOpen(true)} className="ap1-saf-tabsbtn"><P1Icon n="grid" s={19} /><i className="num">{tabs.length}</i></button>
                </div>
            </div>

            {privacy && (
                <P1Sheet onClose={() => setPrivacy(false)} title="تقرير الخصوصية">
                    <div className="ap1-saf-privsheet">
                        <div className="ap1-saf-privnum"><b className="num">27</b><span>متعقباً تم منعه</span></div>
                        <div className="ap1-saf-privcard">
                            {TRACKERS.map(t => <div key={t.n}><small className="ltr">{t.n}</small><b className="num ltr">{t.c}</b></div>)}
                        </div>
                        <p>يمنع Safari المتصفحات من تتبعك عبر المواقع باستخدام الحماية من التتبع الذكي. يتم الإبلاغ عن عدد المتعقبات المحظورة خلال آخر 30 يوماً.</p>
                    </div>
                </P1Sheet>
            )}
            {tabsOpen && (
                <P1Sheet onClose={() => setTabsOpen(false)} title="التبويبات المفتوحة">
                    <div className="ap1-saf-tabslist">
                        {tabs.map(t => (
                            <div key={t.id} className="ap1-saf-tabrow">
                                <button onClick={() => pickTab(t.id)}><div><b>{t.t}</b><small>{t.u || 'صفحة البدء'}</small></div>{tabId === t.id && <P1Icon n="check" s={15} style={{ color: '#0a84ff' }} />}</button>
                                <button aria-label="إغلاق" onClick={() => { setTabs(v => v.filter(x => x.id !== t.id)); if (tabId === t.id) home(); }}><P1Icon n="x" s={13} /></button>
                            </div>
                        ))}
                        <button className="ap1-saf-newtab" onClick={newTab}><P1Icon n="plus" s={16} /> تبويب جديد</button>
                    </div>
                </P1Sheet>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

/* =====================================================================
   MESSAGES — الرسائل: قائمة المحادثات + محادثات iMessage/SMS + إرسال
   ===================================================================== */
type Msg = { me?: boolean; t?: string; code?: string; img?: string; time: string; read?: boolean };
type Chat = { id: string; n: string; g1: string; g2: string; letter: string; sub: string; verified?: boolean; msgs: Msg[]; unread?: number };
const INIT_CHATS: Chat[] = [
    { id: 'imsa3dq', n: 'iMSA3Dq', g1: '#7c3aed', g2: '#a855f7', letter: 'M', sub: 'iMessage', verified: true, msgs: [
        { t: 'يا محمد، بث الليلة في MT RP الساعة 10', time: '8:15 ص' },
        { me: true, t: 'أبشر، أجهز الجهاز وأدخل معك', time: '8:16 ص', read: true },
        { t: 'خلنا نلعب قضية جديدة مع العيال — فارتولو وحميد بيجون', time: '8:17 ص' },
        { me: true, t: 'تم، ملك القبول والاستمرارية 👑 #StayOne', time: '8:20 ص', read: true },
        { t: 'هههههههه الله يسعدك، موعدنا', time: '8:21 ص' },
    ] },
    { id: 'stc', n: 'stc', g1: '#4f008c', g2: '#7a1fc4', letter: 'S', sub: 'SMS', msgs: [
        { t: 'رمز التحقق الخاص بك من stc هو: ', code: '482913', time: '9:40 ص' },
        { t: 'لا تشارك الرمز مع أي شخص. صالح لمدة 5 دقائق.', time: '9:40 ص' },
    ], unread: 2 },
    { id: 'rajhi', n: 'الراجحي', g1: '#0b5d3b', g2: '#1e9e6a', letter: 'ر', sub: 'SMS', msgs: [
        { t: 'مصرف الراجحي: تم إيداع راتب شهر ديسمبر بمبلغ 16,500.00 ر.س في حسابك المنتهي بـ 4471.', time: 'أمس 9:00 ص' },
        { me: true, t: 'شكراً', time: 'أمس 9:05 ص', read: true },
    ], unread: 1 },
    { id: 'mama', n: 'الوالدة', g1: '#ff8a8a', g2: '#ff375f', letter: 'و', sub: 'iMessage', msgs: [
        { t: 'أبو سعد، متى بتجي؟', time: 'أمس 8:10 م' },
        { me: true, t: 'بجي بعد صلاة العشاء إن شاء الله', time: 'أمس 8:12 م', read: true },
        { t: 'طيب يا ولدي، خلني أجهز لك العشاء', time: 'أمس 8:13 م' },
        { img: 'kabsa2', time: 'أمس 9:05 م' },
        { t: 'الكبسة جاهزة، بانتظارك', time: 'أمس 9:06 م' },
    ] },
    { id: 'absher', n: 'أبشر', g1: '#1b7a3d', g2: '#3fae5a', letter: 'أ', sub: 'SMS', msgs: [
        { t: 'أبشر: رمز التحقق الخاص بك هو: ', code: '730245', time: 'أمس 4:22 م' },
        { t: 'صالح لمدة 10 دقائق. لا تشاركه مع أحد.', time: 'أمس 4:22 م' },
    ] },
    { id: 'hunger', n: 'HungerStation', g1: '#ff5a1f', g2: '#ff9f0a', letter: 'H', sub: 'SMS', msgs: [
        { t: 'طلبك رقم HS-773102 في الطريق إليك. الوصول المتوقع 2:10 م.', time: 'أمس 1:42 م' },
        { t: 'مندوبنا أحمد استلم طلبك من مطعم نجد Village.', time: 'أمس 1:35 م' },
    ], unread: 1 },
    { id: 'inormal', n: 'inormal', g1: '#ff9f0a', g2: '#ff6a3d', letter: 'ن', sub: 'iMessage', msgs: [
        { t: 'أبو سعد، جهزت جدول المودات للبث القادم', time: 'الأحد 11:20 ص' },
        { me: true, t: 'يعطيك العافية، بشوفه الحين', time: 'الأحد 11:25 ص', read: true },
        { t: 'المودات جاهزين: yousef1098 و ireim و shaddoh — بانتظار ملاحظاتك', time: 'الأحد 11:26 ص' },
    ] },
];
const REPLIES: Record<string, string> = {
    imsa3dq: 'تمام، أشوفك في البث إن شاء الله 👑', mama: 'الله يبارك فيك يا ولدي، بانتظارك.', stc: 'شكراً لتواصلك مع stc. تم استلام طلبك وسنوافيك بالتفاصيل.', rajhi: 'شكراً لتواصلك مع مصرف الراجحي.', absher: 'تم استلام استفسارك وسيتم الرد عليك خلال 24 ساعة.', hunger: 'شكراً لتواصلك مع HungerStation.', inormal: 'تم، الشات تحت السيطرة — #StayOne.',
};

const MessagesApp: React.FC<ScreenProps> = () => {
    const now = useNow();
    const [chats, setChats] = useState<Chat[]>(INIT_CHATS);
    const [chatId, setChatId] = useState<string | null>(null);
    const [text, setText] = useState('');
    const [typing, setTyping] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'known' | 'unknown' | 'unread'>('all');
    const [compose, setCompose] = useState(false);
    const [newTo, setNewTo] = useState('');
    const [mq, setMq] = useState('');
    const toast = useToast();
    const endRef = useRef<HTMLDivElement | null>(null);
    const chat = chats.find(c => c.id === chatId) || null;
    useEffect(() => {
        let el: HTMLElement | null = endRef.current?.parentElement || null;
        while (el && !el.classList.contains('asp-screen')) {
            if (el.scrollHeight > el.clientHeight) { el.scrollTop = el.scrollHeight; break; }
            el = el.parentElement;
        }
    }, [chat?.msgs.length, typing, chatId]);
    const lastMsg = (c: Chat) => { const m = c.msgs[c.msgs.length - 1]; return m.code ? `رمز التحقق ${m.code}` : m.t || (m.img ? 'صورة' : ''); };
    const lastTime = (c: Chat) => { const m = c.msgs[c.msgs.length - 1]; return m.time; };
    const list = chats.filter(c => {
        if (mq.trim() && !(c.n + lastMsg(c)).includes(mq.trim())) return false;
        if (filter === 'all') return true;
        if (filter === 'unread') return !!c.unread;
        if (filter === 'known') return !c.verified;
        return !!c.verified;
    });
    const openChat = (id: string) => { setChatId(id); setChats(v => v.map(c => c.id === id ? { ...c, unread: 0 } : c)); setText(''); };
    const send = () => {
        if (!text.trim() || !chatId) return;
        const id = chatId;
        const t = text.trim(); setText('');
        setChats(v => v.map(c => c.id === id ? { ...c, msgs: [...c.msgs, { me: true, t, time: rTime(now) + ' ص', read: false }] } : c));
        if (REPLIES[id]) {
            setTyping(id);
            setTimeout(() => {
                setTyping(cur => cur === id ? null : cur);
                setChats(v => v.map(c => c.id === id ? { ...c, msgs: [...c.msgs, { t: REPLIES[id], time: rTime(new Date()) + ' ص' }] } : c));
            }, 1400);
        }
    };
    const copyCode = (code: string) => { try { navigator.clipboard?.writeText(code); } catch { /* ignore */ } toast.show('تم نسخ الرمز'); };
    const startNew = (c: Chat) => {
        if (!chats.some(x => x.id === c.id)) setChats(v => [c, ...v]);
        setCompose(false); setNewTo(''); setChatId(c.id);
    };
    const newChats: Chat[] = [
        { id: 'yousef', n: 'yousef1098', g1: '#35c7a1', g2: '#1e8e74', letter: 'ي', sub: 'iMessage', msgs: [] },
        { id: 'ireim', n: 'ireim', g1: '#5ac8fa', g2: '#0a84ff', letter: 'ر', sub: 'iMessage', msgs: [] },
        { id: 'shaddoh', n: 'shaddoh', g1: '#8e8e93', g2: '#48484a', letter: 'ش', sub: 'iMessage', msgs: [] },
        { id: 'artalo', n: 'فارتولو', g1: '#c0563e', g2: '#8a3a2a', letter: 'ف', sub: 'iMessage', msgs: [] },
    ];

    if (chat) {
        return (
            <div className="aspv-page ap1 light ap1-msg">
                <div className="ap1-msg-nav">
                    <button onClick={() => setChatId(null)}><P1Icon n="chev-r" s={24} /><em className="num">{list.length}</em></button>
                    <button className="ap1-msg-navmid" onClick={() => toast.show(`${chat.n} · ${chat.sub}`)}>
                        <P1Avatar name={chat.letter} from={chat.g1} to={chat.g2} size={34} />
                        <span><b>{chat.n}</b><P1Icon n="chev-l" s={10} /></span>
                    </button>
                    <button aria-label="FaceTime" onClick={() => toast.show('بدء مكالمة FaceTime')}><P1Icon n="video" s={21} /></button>
                </div>
                <div className="ap1-msg-thread">
                    <div className="ap1-msg-date">اليوم {rTime(now)} ص</div>
                    {chat.msgs.map((m, i) => (
                        <div key={i} className={`ap1-msg-bubblewrap${m.me ? ' is-me' : ''}`}>
                            {m.img ? (
                                <div className="ap1-msg-photo"><img src={ph(m.img)} alt="" /></div>
                            ) : m.code ? (
                                <div className="ap1-msg-bubble ap1-msg-otp">
                                    <span>{m.t}</span>
                                    <b className="num">{m.code}</b>
                                    <button onClick={() => copyCode(m.code!)}>نسخ الرمز</button>
                                </div>
                            ) : (
                                <div className="ap1-msg-bubble">{m.t}</div>
                            )}
                            {m.me && <small className="ap1-msg-receipt">{m.read ? 'تمت القراءة' : 'تم التسليم'}</small>}
                        </div>
                    ))}
                    {typing === chat.id && <div className="ap1-msg-bubblewrap"><div className="ap1-msg-bubble ap1-msg-typing"><i /><i /><i /></div></div>}
                    <div ref={endRef} />
                </div>
                <div className="ap1-msg-composer">
                    <button aria-label="إضافة" onClick={() => toast.show('إضافة صورة أو تطبيق')}><P1Icon n="plus" s={21} /></button>
                    <div className="ap1-msg-input">
                        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} placeholder={chat.sub === 'SMS' ? 'رسالة نصية' : 'رسالة iMessage'} />
                        {!text && <span className="ap1-msg-audio" onClick={() => toast.show('تسجيل رسالة صوتية')}><P1Icon n="mic" s={17} /></span>}
                    </div>
                    {text.trim()
                        ? <button className="ap1-msg-send" onClick={send} aria-label="إرسال"><P1Icon n="chev-u" s={20} sw={2.6} /></button>
                        : <button className="ap1-msg-cam" onClick={() => toast.show('الكاميرا')} aria-label="كاميرا"><P1Icon n="camera" s={20} /></button>}
                </div>
                {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
            </div>
        );
    }

    return (
        <div className="aspv-page ap1 light ap1-msg">
            <div className="ap1-head" style={{ paddingBottom: 2 }}>
                <h1 className="ap1-h1">الرسائل</h1>
                <div className="ap1-head-tools">
                    <button className="ap1-icbtn" aria-label="إنشاء رسالة" onClick={() => setCompose(true)}><P1Icon n="compose" s={21} /></button>
                </div>
            </div>
            <div className="ap1-search"><P1Icon n="search" s={16} /><input value={mq} onChange={e => setMq(e.target.value)} placeholder="بحث" /></div>
            <div className="ap1-chips">{([['all', 'الكل'], ['unread', 'غير مقروء'], ['known', 'معروفون'], ['unknown', 'غير معروفين']] as [typeof filter, string][]).map(([k, l]) => <button key={k} className={`ap1-chip${filter === k ? ' is-on' : ''}`} onClick={() => setFilter(k)}>{l}</button>)}</div>
            <div className="ap1-msg-list">
                {list.map(c => (
                    <button key={c.id} className={`ap1-msg-row${c.unread ? ' is-unread' : ''}`} onClick={() => openChat(c.id)}>
                        <P1Avatar name={c.letter} from={c.g1} to={c.g2} size={48} />
                        <div className="ap1-msg-rowmain">
                            <div><b>{c.n}{c.verified && <P1Icon n="check" s={11} />}</b><span>{lastTime(c)}</span></div>
                            <p>{lastMsg(c)}</p>
                        </div>
                        <span className="ap1-msg-rowright">{c.unread ? <b className="num">{c.unread}</b> : <P1Icon n="chev-l" s={14} className="ap1-chevr" />}</span>
                    </button>
                ))}
                {list.length === 0 && <div className="ap1-note-empty">لا توجد محادثات هنا</div>}
            </div>
            {compose && (
                <P1Sheet onClose={() => setCompose(false)} title="محادثة جديدة">
                    <div className="ap1-msg-composehead"><div className="ap1-msg-toline"><small>إلى:</small><input value={newTo} onChange={e => setNewTo(e.target.value)} placeholder="اسم أو رقم" autoFocus /></div></div>
                    <div className="ap1-msg-newlist">
                        {newChats.filter(c => !newTo.trim() || c.n.includes(newTo.trim())).map(c => (
                            <button key={c.id} className="ap1-msg-newrow" onClick={() => startNew(c)}><P1Avatar name={c.letter} from={c.g1} to={c.g2} size={40} /><div><b>{c.n}</b><small>{c.sub}</small></div><P1Icon n="plus" s={16} style={{ color: '#0a84ff' }} /></button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            {toast.msg && <div className="ap1-toast"><P1Icon n="check" s={15} /><span>{toast.msg}</span></div>}
        </div>
    );
};

export { PhoneApp, SafariApp, MessagesApp };
