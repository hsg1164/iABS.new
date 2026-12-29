import React, { useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, useToast, P1Toast } from '../page1/P1Kit';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Weather (الطقس · مدن · توقعات)
   ===================================================================== */
type Cond = 'sun' | 'partly' | 'cloud' | 'rain' | 'storm' | 'clear-night';
type City = {
    id: string; name: string; country: string; cond: Cond; temp: number; hi: number; lo: number; feels: number;
    desc: string; hum: number; wind: number; windDir: string; uv: number; uvLabel: string; vis: number; press: number; aqi: number; aqiLabel: string;
    sunrise: string; sunset: string; rainChance: number;
};

const CONDS: Record<Cond, { ic: string; l: string; grad: string }> = {
    sun: { ic: 'sun', l: 'مشمس', grad: 'linear-gradient(180deg, #1e5fa8 0%, #3b8ad9 42%, #7bb8ee 100%)' },
    partly: { ic: 'cloud', l: 'غائم جزئياً', grad: 'linear-gradient(180deg, #35578a 0%, #5b84b8 45%, #9ebcd8 100%)' },
    cloud: { ic: 'cloud', l: 'غائم', grad: 'linear-gradient(180deg, #48566b 0%, #6e7f95 48%, #a8b4c2 100%)' },
    rain: { ic: 'cloud-rain', l: 'ممطر', grad: 'linear-gradient(180deg, #27364d 0%, #3f5673 48%, #7189a6 100%)' },
    storm: { ic: 'cloud-rain', l: 'عواصف رعدية', grad: 'linear-gradient(180deg, #1c2333 0%, #343f5c 50%, #5b6685 100%)' },
    'clear-night': { ic: 'moon', l: 'صافٍ ليلاً', grad: 'linear-gradient(180deg, #0b1530 0%, #1c2c5a 48%, #3d4f80 100%)' },
};

const CITIES: City[] = [
    { id: 'ruh', name: 'الرياض', country: 'السعودية', cond: 'sun', temp: 31, hi: 34, lo: 21, feels: 30, desc: 'مشمس وصافٍ', hum: 18, wind: 12, windDir: 'شمالية', uv: 8, uvLabel: 'مرتفع جداً', vis: 16, press: 1012, aqi: 42, aqiLabel: 'جيد', sunrise: '06:01', sunset: '18:22', rainChance: 0 },
    { id: 'jed', name: 'جدة', country: 'السعودية', cond: 'partly', temp: 32, hi: 35, lo: 27, feels: 37, desc: 'غائم جزئياً · رطب', hum: 62, wind: 16, windDir: 'غربية', uv: 7, uvLabel: 'مرتفع', vis: 12, press: 1009, aqi: 58, aqiLabel: 'متوسط', sunrise: '06:08', sunset: '18:30', rainChance: 5 },
    { id: 'mak', name: 'مكة المكرمة', country: 'السعودية', cond: 'sun', temp: 35, hi: 39, lo: 26, feels: 37, desc: 'حار ومشمس', hum: 24, wind: 10, windDir: 'شرقية', uv: 10, uvLabel: 'أقصى', vis: 14, press: 1010, aqi: 45, aqiLabel: 'جيد', sunrise: '06:05', sunset: '18:27', rainChance: 0 },
    { id: 'abh', name: 'أبها', country: 'السعودية', cond: 'rain', temp: 19, hi: 23, lo: 13, feels: 18, desc: 'أمطار خفيفة متفرقة', hum: 74, wind: 14, windDir: 'جنوبية غربية', uv: 5, uvLabel: 'متوسط', vis: 8, press: 1016, aqi: 28, aqiLabel: 'ممتاز', sunrise: '05:59', sunset: '18:18', rainChance: 65 },
    { id: 'lhr', name: 'لندن', country: 'المملكة المتحدة', cond: 'cloud', temp: 12, hi: 14, lo: 7, feels: 10, desc: 'غائم مع احتمالية مطر', hum: 81, wind: 19, windDir: 'غربية', uv: 2, uvLabel: 'منخفض', vis: 10, press: 1006, aqi: 34, aqiLabel: 'جيد', sunrise: '07:32', sunset: '16:44', rainChance: 40 },
    { id: 'dxb', name: 'دبي', country: 'الإمارات', cond: 'sun', temp: 34, hi: 37, lo: 28, feels: 39, desc: 'مشمس · رطب', hum: 54, wind: 13, windDir: 'شمالية غربية', uv: 9, uvLabel: 'مرتفع جداً', vis: 12, press: 1008, aqi: 71, aqiLabel: 'متوسط', sunrise: '06:14', sunset: '18:38', rainChance: 0 },
    { id: 'ruh-night', name: 'الرياض', country: 'الآن · ليلاً', cond: 'clear-night', temp: 24, hi: 34, lo: 21, feels: 23, desc: 'سماء صافية', hum: 20, wind: 9, windDir: 'شمالية شرقية', uv: 0, uvLabel: 'منخفض', vis: 18, press: 1012, aqi: 38, aqiLabel: 'جيد', sunrise: '06:01', sunset: '18:22', rainChance: 0 },
];

const ALL_HOURS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
const DAYS = ['اليوم', 'غداً', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد', 'الاثنين'];
const NOW_H = new Date().getHours();

const hourLabel = (h: number) => h === NOW_H ? 'الآن' : h === 0 ? '12 ص' : h === 12 ? '12 م' : h < 12 ? `${h} ص` : `${h - 12} م`;

const hourlyFor = (c: City) => {
    const arr = [];
    for (let i = 0; i < 24; i++) {
        const h = (NOW_H + i) % 24;
        const base = c.temp;
        const curve = Math.cos(((h - 15) / 24) * 2 * Math.PI);
        const amp = (c.hi - c.lo) / 2;
        const t = Math.round(base + (curve - Math.cos(((NOW_H - 15) / 24) * 2 * Math.PI)) * amp * 0.9);
        let ic = CONDS[c.cond].ic;
        if (c.cond === 'sun' || c.cond === 'partly') ic = h < 6 || h > 18 ? 'moon' : i < 3 ? CONDS[c.cond].ic : 'sun';
        if (c.cond === 'rain' && (i + h) % 3 === 0) ic = 'cloud-rain';
        if (c.cond === 'clear-night' && h > 18 || h < 5) ic = 'moon';
        arr.push({ h, t, ic });
    }
    return arr;
};

const dailyFor = (c: City) => {
    const range = c.hi - c.lo;
    return DAYS.map((d, i) => {
        const hi = c.hi + Math.round(Math.sin(i * 1.4 + c.temp) * 2);
        const lo = c.lo + Math.round(Math.cos(i * 1.1 + c.temp) * 2);
        const sunSeq: Cond[] = ['sun', 'sun', 'partly', 'sun'];
        const rainSeq: Cond[] = ['rain', 'cloud', 'partly', 'rain', 'sun'];
        const mixSeq: Cond[] = ['partly', 'cloud', 'sun', 'rain'];
        const cond: Cond = i === 0 ? c.cond : c.cond === 'sun' ? sunSeq[i % 4] : c.cond === 'rain' ? rainSeq[i % 5] : mixSeq[i % 4];
        return { d, hi, lo, ic: CONDS[cond].ic, rain: cond === 'rain' ? 60 : i === 0 ? c.rainChance : (i * 7 + c.temp) % 25 };
    });
};

export const WeatherApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [cid, setCid] = useState('ruh');
    const [listOpen, setListOpen] = useState(false);
    const [addOpen, setAddOpen] = useState(false);
    const [q, setQ] = useState('');
    const [unit, setUnit] = useState<'C' | 'F'>('C');
    const [extra, setExtra] = useState<City[]>([]);

    const cities = useMemo(() => {
        const all = [...CITIES.filter(c => !c.id.endsWith('night')), ...extra];
        return all;
    }, [extra]);
    const city = CITIES.find(c => c.id === cid) || extra.find(c => c.id === cid) || CITIES[0];
    const cond = CONDS[city.cond];
    const hourly = useMemo(() => hourlyFor(city), [city]);
    const daily = useMemo(() => dailyFor(city), [city]);
    const maxH = Math.max(...hourly.map(h => h.t));
    const minH = Math.min(...hourly.map(h => h.t));
    const dMin = Math.min(...daily.map(d => d.lo));
    const dMax = Math.max(...daily.map(d => d.hi));
    const T = (v: number) => unit === 'C' ? Math.round(v) : Math.round(v * 9 / 5 + 32);

    const day = new Date();
    const dateTxt = day.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

    const EXTRAS: City[] = [
        { id: 'par', name: 'باريس', country: 'فرنسا', cond: 'partly', temp: 15, hi: 18, lo: 9, feels: 14, desc: 'غائم جزئياً', hum: 68, wind: 14, windDir: 'شمالية', uv: 3, uvLabel: 'منخفض', vis: 12, press: 1014, aqi: 36, aqiLabel: 'جيد', sunrise: '07:48', sunset: '17:52', rainChance: 20 },
        { id: 'tyo', name: 'طوكيو', country: 'اليابان', cond: 'cloud', temp: 20, hi: 22, lo: 14, feels: 20, desc: 'غائم', hum: 70, wind: 11, windDir: 'شرقية', uv: 4, uvLabel: 'متوسط', vis: 11, press: 1015, aqi: 30, aqiLabel: 'ممتاز', sunrise: '05:42', sunset: '17:10', rainChance: 30 },
        { id: 'ist', name: 'إسطنبول', country: 'تركيا', cond: 'rain', temp: 14, hi: 16, lo: 10, feels: 13, desc: 'أمطار خفيفة', hum: 78, wind: 17, windDir: 'شمالية غربية', uv: 2, uvLabel: 'منخفض', vis: 9, press: 1011, aqi: 48, aqiLabel: 'جيد', sunrise: '06:48', sunset: '17:26', rainChance: 55 },
        { id: 'cai', name: 'القاهرة', country: 'مصر', cond: 'sun', temp: 29, hi: 32, lo: 20, feels: 28, desc: 'مشمس', hum: 32, wind: 10, windDir: 'شمالية', uv: 8, uvLabel: 'مرتفع جداً', vis: 15, press: 1013, aqi: 64, aqiLabel: 'متوسط', sunrise: '06:02', sunset: '18:08', rainChance: 0 },
    ];
    const addList = EXTRAS.filter(c => !extra.some(e => e.id === c.id) && (!q.trim() || c.name.includes(q.trim()) || c.country.includes(q.trim())));

    return (
        <div className="aspv-page ap1 p5w" style={{ background: cond.grad }}>
            <div className="p5w-orb a" /><div className="p5w-orb b" />
            <header className="p5w-top">
                <button type="button" className="p5w-icbtn" onClick={() => setListOpen(true)} aria-label="المدن"><Ico n="list" s={20} /></button>
                <button type="button" className="p5w-icbtn" onClick={() => { setCid('ruh'); toast.show('تم تحديد موقعك الحالي: الرياض'); }} aria-label="موقعي"><Ico n="pin" s={19} /></button>
                <button type="button" className="p5w-icbtn" onClick={() => { setUnit(u => u === 'C' ? 'F' : 'C'); toast.show(unit === 'C' ? 'تم التحويل إلى فهرنهايت' : 'تم التحويل إلى مئوية'); }} aria-label="وحدة الحرارة" dir="ltr">°{unit}</button>
            </header>

            <div className="p5w-scroll" key={city.id + unit}>
                <section className="p5w-hero">
                    <h1>{city.name}</h1>
                    <span>{dateTxt}</span>
                    <div className="p5w-temp">{T(city.temp)}°</div>
                    <b>{city.desc}</b>
                    <em>العظمى {T(city.hi)}° · الصغرى {T(city.lo)}°</em>
                </section>

                <section className="p5w-card">
                    <div className="p5w-cardh"><Ico n="clock" s={14} /> توقعات الساعات القادمة</div>
                    <div className="p5w-hourly">
                        {hourly.map((h, i) => (
                            <div key={i} className={`p5w-h${i === 0 ? ' now' : ''}`}>
                                <span>{hourLabel(h.h)}</span>
                                <i className={h.ic === 'sun' ? 'sun' : h.ic === 'moon' ? 'moon' : h.ic === 'cloud-rain' ? 'rain' : 'cloud'}><Ico n={h.ic} s={20} filled={h.ic === 'sun' || h.ic === 'moon'} /></i>
                                <b>{T(h.t)}°</b>
                                <em className="p5w-hbar"><i style={{ height: `${18 + ((h.t - minH) / Math.max(1, maxH - minH)) * 26}px` }} /></em>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="p5w-card">
                    <div className="p5w-cardh"><Ico n="calendar" s={14} /> توقعات 10 أيام</div>
                    <div className="p5w-daily">
                        {daily.map((d, i) => {
                            const l = ((d.lo - dMin) / Math.max(1, dMax - dMin)) * 100;
                            const w = ((d.hi - d.lo) / Math.max(1, dMax - dMin)) * 100;
                            return (
                                <div key={i} className="p5w-d">
                                    <span>{d.d}</span>
                                    <i className="p5w-dic"><Ico n={d.ic} s={19} filled={d.ic === 'sun' || d.ic === 'moon'} /></i>
                                    <em className="p5w-rainp">{d.rain > 15 ? `${d.rain}%` : ''}</em>
                                    <small className="lo">{T(d.lo)}°</small>
                                    <div className="p5w-range"><i style={{ marginRight: `${100 - l - w}%`, width: `${Math.max(8, w)}%` }} /></div>
                                    <small className="hi">{T(d.hi)}°</small>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <div className="p5w-grid">
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="face" s={14} /> يبدو وكأنه</div>
                        <b className="p5w-big">{T(city.feels)}°</b>
                        <small>الرطوبة {city.hum}% تجعل الإحساس {city.feels > city.temp ? 'أدفأ' : 'أبرد'}</small>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="wind" s={14} /> الرياح</div>
                        <b className="p5w-big">{city.wind} <em>كم/س</em></b>
                        <small>{city.windDir} · هبات حتى {city.wind + 9} كم/س</small>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="sun" s={14} /> الأشعة فوق البنفسجية</div>
                        <b className="p5w-big">{city.uv}</b>
                        <small>{city.uvLabel} · احرص على واقي الشمس</small>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="drop" s={14} /> هطول الأمطار</div>
                        <b className="p5w-big">{city.rainChance}%</b>
                        <small>احتمالية الهطول خلال 24 ساعة</small>
                    </div>
                    <div className="p5w-card tile wide">
                        <div className="p5w-sunrow">
                            <div><div className="p5w-cardh"><Ico n="sun" s={14} /> الشروق</div><b>{city.sunrise}</b></div>
                            <div className="p5w-sunarc"><svg viewBox="0 0 200 60" width="100%" height="44"><path d="M6 54 Q100 -18 194 54" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeDasharray="4 5" /><circle cx="100" cy="12" r="7" fill="#fde047" stroke="#fff" strokeWidth="2" /></svg></div>
                            <div><div className="p5w-cardh"><Ico n="moon" s={14} /> الغروب</div><b>{city.sunset}</b></div>
                        </div>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="eye" s={14} /> مدى الرؤية</div>
                        <b className="p5w-big">{city.vis} <em>كم</em></b>
                        <small>رؤية {city.vis >= 14 ? 'ممتازة' : city.vis >= 10 ? 'جيدة' : 'منخفضة'}</small>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="chart" s={14} /> الضغط الجوي</div>
                        <b className="p5w-big">{city.press} <em>hPa</em></b>
                        <small>مستقر خلال اليوم</small>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="cloud" s={14} /> جودة الهواء</div>
                        <b className="p5w-big">{city.aqi}</b>
                        <small>{city.aqiLabel} · <span className="p5w-aqibar"><i style={{ width: `${Math.min(100, city.aqi)}%` }} /></span></small>
                    </div>
                    <div className="p5w-card tile">
                        <div className="p5w-cardh"><Ico n="drop" s={14} /> الرطوبة</div>
                        <b className="p5w-big">{city.hum}%</b>
                        <small>نقطة الندى {Math.round(city.temp - (100 - city.hum) / 5)}°</small>
                    </div>
                </div>
                <div className="p5w-foot">Weather · بيانات محدثة الآن</div>
            </div>

            {/* cities sheet */}
            {listOpen && (
                <P1Sheet title="الطقس في المدن" onClose={() => setListOpen(false)} className="ap1 p5w-sheet">
                    <div className="p5w-sheetbody">
                        {[{ ...city, label: 'موقعي الحالي' }, ...cities.filter(c => c.id !== city.id).map(c => ({ ...c, label: CONDS[c.cond].l }))].map((c, i) => (
                            <button type="button" key={c.id} className={`p5w-cityrow${c.id === city.id ? ' on' : ''}`} onClick={() => { setCid(c.id); setListOpen(false); }} style={{ background: i === 0 ? CONDS[c.cond].grad : undefined }}>
                                <div><b>{c.name}</b><small>{i === 0 ? 'موقعي الحالي' : CONDS[c.cond].l}</small></div>
                                <em>{T(c.temp)}°</em>
                                <span>{T(c.hi)}° / {T(c.lo)}°</span>
                            </button>
                        ))}
                        <button type="button" className="p5w-addbtn" onClick={() => { setListOpen(false); setAddOpen(true); setQ(''); }}><Ico n="plus" s={16} /> إضافة مدينة</button>
                    </div>
                </P1Sheet>
            )}
            {addOpen && (
                <P1Sheet title="إضافة مدينة" onClose={() => setAddOpen(false)} className="ap1 p5w-sheet">
                    <div className="p5w-sheetbody">
                        <div className="p5w-search"><Ico n="search" s={16} /><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث عن مدينة" dir="rtl" /></div>
                        {addList.length === 0 && <div className="p5w-empty"><Ico n="search" s={26} /><b>لا نتائج أخرى</b><small>تمت إضافة جميع المدن المتاحة</small></div>}
                        {addList.map(c => (
                            <button type="button" key={c.id} className="p5w-addrow" onClick={() => { setExtra(xs => [...xs, c]); setCid(c.id); setAddOpen(false); toast.show(`تمت إضافة ${c.name} إلى قائمتك ✓`); }}>
                                <span>{c.cond === 'sun' ? '☀️' : c.cond === 'rain' ? '🌧️' : '⛅'}</span>
                                <div><b>{c.name}</b><small>{c.country} · {c.desc}</small></div>
                                <em>{T(c.temp)}°</em>
                                <Ico n="plus" s={16} />
                            </button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
