import React, { useEffect, useMemo, useState } from 'react';
import type { ScreenProps } from '../AppScreen';
import { P1Icon, P1Sheet, P1Switch, useToast, P1Toast } from '../page1/P1Kit';
import { px } from '../pages/media';
import './page5-b.css';

const Ico = P1Icon;

/* =====================================================================
   Page 5 — Journal (مذكراتي · لحظات · اقتراحات)
   ===================================================================== */
type Mood = 'great' | 'good' | 'ok' | 'tired' | 'sad';
type JEntry = { id: string; title: string; body: string; mood: Mood; date: number; photos: string[]; tags: string[]; fav: boolean };

const MOODS: { k: Mood; e: string; l: string; c: string }[] = [
    { k: 'great', e: '😄', l: 'رائع', c: '#f59e0b' },
    { k: 'good', e: '🙂', l: 'جيد', c: '#22c55e' },
    { k: 'ok', e: '😐', l: 'عادي', c: '#64748b' },
    { k: 'tired', e: '😮‍💨', l: 'متعب', c: '#8b5cf6' },
    { k: 'sad', e: '😔', l: 'حزين', c: '#3b82f6' },
];
const moodOf = (k: Mood) => MOODS.find(m => m.k === k) || MOODS[1];

const PROMPTS: { t: string; d: string; ic: string; c: string; tag: string }[] = [
    { t: 'لحظة مميزة اليوم', d: 'ما الشيء الجميل الذي حدث اليوم؟ اكتب عنه ولو بسطرين.', ic: 'sparkle', c: '#f59e0b', tag: 'امتنان' },
    { t: 'شخص ممتن له', d: 'من الشخص الذي أسعدك اليوم؟ ولماذا؟', ic: 'heart', c: '#ec4899', tag: 'علاقات' },
    { t: 'درس تعلمته', d: 'ما الدرس الذي تعلمته اليوم؟ كيف ستطبقه غداً؟', ic: 'book', c: '#8b5cf6', tag: 'تطوير' },
    { t: 'هدف الغد', d: 'ما أهم 3 أشياء تريد إنجازها غداً؟', ic: 'flag', c: '#0d9488', tag: 'أهداف' },
    { t: 'قهوة وتأمل', d: 'صف مكانك الحالي وما تشعر به الآن.', ic: 'sun', c: '#b45309', tag: 'يقظة' },
];

const seedEntries = (): JEntry[] => {
    const now = Date.now();
    return [
        { id: 'j1', title: 'صباح هادئ في الرياض', body: 'استيقظت مبكراً قبل الجميع، حضّرت قهوتي وجلست قرب النافذة. الجو اليوم لطيف جداً والسماء صافية.\n\nقرأت 15 صفحة من كتابي الجديد وحددت أولوياتي لليوم: إنهاء التصميم، والرد على رسائل العمل، ثم رياضة المشي مساءً.', mood: 'great', date: now - 3600e3 * 3, photos: [px('coffee', 0), px('sky', 0)], tags: ['امتنان', 'صباح'], fav: true },
        { id: 'j2', title: 'جولة مع الأصدقاء', body: 'خرجنا بعد العصر إلى الممشى، مشينا قرابة ساعة وضحكنا كثيراً. توقفنا عند محل عصير وتذكرنا أيام الجامعة.\n\nلحظات بسيطة مثل هذه هي ما يجعل الأسبوع أجمل.', mood: 'good', date: now - 86400e3, photos: [px('hike', 0)], tags: ['علاقات', 'لحظات'], fav: false },
        { id: 'j3', title: 'يوم طويل ومتعب', body: 'كان اليوم مليئاً بالاجتماعات المتتالية، ولم أجد وقتاً للغداء إلا متأخراً. لكنني أنجزت معظم المهام واستحق التعب.', mood: 'tired', date: now - 86400e3 * 2, photos: [], tags: ['عمل'], fav: false },
        { id: 'j4', title: 'فكرة مشروع جديدة', body: 'خطرت لي فكرة تطبيق يساعد الطلاب على تنظيم مواعيد الاختبارات وتذكيرهم تلقائياً. دوّنت الملاحظات الأساسية وسأبدأ برسم الشاشات هذا الأسبوع.', mood: 'ok', date: now - 86400e3 * 4, photos: [px('laptop', 0)], tags: ['تطوير', 'أفكار'], fav: false },
    ];
};
const LS = 'iabs-journal-v1';
const load = (): JEntry[] => { try { const r = localStorage.getItem(LS); if (r) { const j = JSON.parse(r); if (Array.isArray(j) && j.length) return j as JEntry[]; } } catch { /* ignore */ } return seedEntries(); };

const dayLabel = (ts: number) => {
    const d = new Date(ts), n = new Date();
    const dd = Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400e3);
    if (dd === 0) return `اليوم · ${d.toLocaleTimeString('ar-SA-u-nu-latn', { hour: '2-digit', minute: '2-digit' })}`;
    if (dd === 1) return 'أمس';
    return d.toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
};

export const JournalApp: React.FC<ScreenProps> = () => {
    const toast = useToast();
    const [entries, setEntries] = useState<JEntry[]>(load);
    const [composing, setComposing] = useState<false | { id?: string; title?: string; body?: string; mood?: Mood; photos?: string[]; tags?: string[] }>(false);
    const [view, setView] = useState<JEntry | null>(null);
    const [q, setQ] = useState('');
    const [moodFilter, setMoodFilter] = useState<Mood | 'all'>('all');
    const [prompt, setPrompt] = useState<typeof PROMPTS[0] | null>(null);
    const [settings, setSettings] = useState(false);
    const [photoOpen, setPhotoOpen] = useState(false);
    const [remind, setRemind] = useState(true);

    // compose fields
    const [cTitle, setCTitle] = useState('');
    const [cBody, setCTitleBody] = useState('');
    const [cMood, setCMood] = useState<Mood>('good');
    const [cPhotos, setCPhotos] = useState<string[]>([]);
    const [cTags, setCTags] = useState<string[]>([]);
    const [cTag, setCTag] = useState('');

    useEffect(() => { try { localStorage.setItem(LS, JSON.stringify(entries)); } catch { /* ignore */ } }, [entries]);

    const openCompose = (p?: typeof PROMPTS[0] | null, existing?: JEntry) => {
        if (existing) { setCTitle(existing.title); setCTitleBody(existing.body); setCMood(existing.mood); setCPhotos(existing.photos); setCTags(existing.tags); setComposing({ id: existing.id }); }
        else { setCTitle(p ? p.t : ''); setCTitleBody(p ? `${p.d}\n\n` : ''); setCMood('good'); setCPhotos([]); setCTags(p ? [p.tag] : []); setComposing({}); }
        setPrompt(null); setView(null); setPhotoOpen(false);
    };
    const saveEntry = () => {
        if (!cBody.trim() && !cTitle.trim()) { toast.show('اكتب شيئاً في المذكرة أولاً'); return; }
        const title = cTitle.trim() || 'مذكرة بدون عنوان';
        if (composing && composing.id) {
            setEntries(es => es.map(e => e.id === composing.id ? { ...e, title, body: cBody.trim(), mood: cMood, photos: cPhotos, tags: cTags.length ? cTags : e.tags } : e));
            toast.show('تم تحديث المذكرة ✓');
        } else {
            const ne: JEntry = { id: 'j' + Date.now(), title, body: cBody.trim(), mood: cMood, date: Date.now(), photos: cPhotos, tags: cTags, fav: false };
            setEntries(es => [ne, ...es]);
            toast.show('تم حفظ المذكرة في يومياتك ✓');
        }
        setComposing(false);
    };
    const toggleFav = (id: string) => setEntries(es => es.map(e => e.id === id ? { ...e, fav: !e.fav } : e));
    const remove = (id: string) => { setEntries(es => es.filter(e => e.id !== id)); setView(null); toast.show('تم حذف المذكرة'); };

    const filtered = useMemo(() => {
        let l = [...entries].sort((a, b) => b.date - a.date);
        if (moodFilter !== 'all') l = l.filter(e => e.mood === moodFilter);
        if (q.trim()) { const s = q.trim(); l = l.filter(e => e.title.includes(s) || e.body.includes(s) || e.tags.some(t => t.includes(s))); }
        return l;
    }, [entries, q, moodFilter]);

    const totalPhotos = entries.reduce((s, e) => s + e.photos.length, 0);
    const streak = Math.min(entries.length, 7);

    /* ============================================================ COMPOSE */
    if (composing) {
        return (
            <div className="aspv-page ap1 p5j">
                <header className="p5j-top">
                    <button type="button" className="p5j-tbtn" onClick={() => setComposing(false)}>إلغاء</button>
                    <b className="p5j-ttl">{composing.id ? 'تعديل المذكرة' : 'مذكرة جديدة'}</b>
                    <button type="button" className="p5j-save" onClick={saveEntry} disabled={!cBody.trim() && !cTitle.trim()}>حفظ</button>
                </header>
                <div className="p5j-scroll">
                    <div className="p5j-moodpick">
                        <small>كيف تشعر الآن؟</small>
                        <div>{MOODS.map(m => <button type="button" key={m.k} className={cMood === m.k ? 'on' : ''} style={{ background: cMood === m.k ? m.c + '22' : undefined, borderColor: cMood === m.k ? m.c : undefined }} onClick={() => setCMood(m.k)}><span>{m.e}</span>{m.l}</button>)}</div>
                    </div>
                    <input className="p5j-ctitle" value={cTitle} onChange={e => setCTitle(e.target.value)} placeholder="عنوان المذكرة" dir="rtl" />
                    <div className="p5j-date"><Ico n="calendar" s={13} /> {new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    <textarea className="p5j-cbody" rows={9} value={cBody} onChange={e => setCTitleBody(e.target.value)} placeholder="ابدأ الكتابة بحرية… ما الذي يدور في ذهنك؟" dir="rtl" />
                    {cPhotos.length > 0 && (
                        <div className="p5j-attach">
                            {cPhotos.map((p, i) => (
                                <div key={i}><img src={p} alt="" /><button type="button" onClick={() => setCPhotos(ps => ps.filter((_, x) => x !== i))} aria-label="إزالة"><Ico n="x" s={13} /></button></div>
                            ))}
                        </div>
                    )}
                    <div className="p5j-cacts">
                        <button type="button" onClick={() => setPhotoOpen(o => !o)}><Ico n="camera" s={17} /> إضافة صورة</button>
                        <button type="button" onClick={() => { const t = window.prompt('أضف وسماً', cTag || 'يوميات'); if (t && t.trim()) { setCTags(ts => ts.includes(t.trim()) ? ts : [...ts, t.trim()]); setCTag(''); } }}><Ico n="tag" s={17} /> إضافة وسم</button>
                    </div>
                    {photoOpen && (
                        <div className="p5j-photopick">
                            {(['coffee', 'sky', 'hike', 'design', 'dest', 'coffee2'] as const).map((k, i) => {
                                const src = px(k, i % 2);
                                return <button type="button" key={k} onClick={() => { setCPhotos(ps => [...ps, src]); setPhotoOpen(false); toast.show('تمت إضافة الصورة ✓'); }}><img src={src} alt="" loading="lazy" /></button>;
                            })}
                        </div>
                    )}
                    {cTags.length > 0 && <div className="p5j-tags">{cTags.map(t => <span key={t}>#{t}<button type="button" onClick={() => setCTags(ts => ts.filter(x => x !== t))} aria-label="إزالة"><Ico n="x" s={11} /></button></span>)}</div>}
                    <div className="p5j-promptcard">
                        <Ico n="sparkle" s={15} />
                        <p>{PROMPTS[Math.floor(Math.random() * PROMPTS.length)].d}</p>
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ DETAIL */
    if (view) {
        const live = entries.find(e => e.id === view.id) || view;
        const m = moodOf(live.mood);
        return (
            <div className="aspv-page ap1 p5j">
                <header className="p5j-top">
                    <button type="button" className="p5j-tbtn" onClick={() => setView(null)}><Ico n="chev-r" s={19} /></button>
                    <b className="p5j-ttl">{dayLabel(live.date)}</b>
                    <button type="button" className="p5j-tbtn" onClick={() => openCompose(null, live)}>تعديل</button>
                </header>
                <div className="p5j-scroll">
                    <div className="p5j-dhead">
                        <span className="p5j-dmood" style={{ background: m.c + '1f', color: m.c }}>{m.e} {m.l}</span>
                        <button type="button" className={`p5j-fav${live.fav ? ' on' : ''}`} onClick={() => toggleFav(live.id)} aria-label="مفضلة"><Ico n="star" s={19} filled={live.fav} /></button>
                    </div>
                    <h1 className="p5j-dtitle">{live.title}</h1>
                    {live.photos.length > 0 && (
                        <div className={`p5j-dphotos n-${Math.min(live.photos.length, 3)}`}>
                            {live.photos.map((p, i) => <img key={i} src={p} alt="" loading="lazy" />)}
                        </div>
                    )}
                    <div className="p5j-dbody">
                        {live.body.split('\n').map((l, i) => l.trim() ? <p key={i}>{l}</p> : <br key={i} />)}
                    </div>
                    {live.tags.length > 0 && <div className="p5j-tags">{live.tags.map(t => <span key={t}>#{t}</span>)}</div>}
                    <div className="p5j-dacts">
                        <button type="button" onClick={() => { navigator.clipboard?.writeText(`${live.title}\n\n${live.body}`).catch(() => { }); toast.show('تم نسخ المذكرة ✓'); }}><Ico n="copy" s={16} /> نسخ</button>
                        <button type="button" onClick={() => toast.show('تمت مشاركة المذكرة ✓')}><Ico n="share" s={16} /> مشاركة</button>
                        <button type="button" className="del" onClick={() => remove(live.id)}><Ico n="trash" s={16} /> حذف</button>
                    </div>
                </div>
                <P1Toast msg={toast.msg} />
            </div>
        );
    }

    /* ============================================================ HOME */
    return (
        <div className="aspv-page ap1 p5j">
            <header className="p5j-homehead">
                <div><h2>Journal</h2><small>يومياتك · لحظاتك · أفكارك</small></div>
                <button type="button" className="p5j-iconbtn" onClick={() => setSettings(true)} aria-label="الإعدادات"><Ico n="settings" s={19} /></button>
                <button type="button" className="p5j-newbtn" onClick={() => openCompose(null)} aria-label="مذكرة جديدة"><Ico n="compose" s={19} /></button>
            </header>
            <div className="p5j-scroll">
                <div className="p5j-datebar">
                    <b>{new Date().toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })}</b>
                    <span><Ico n="fire" s={13} /> {streak} أيام متتالية</span>
                </div>

                <button type="button" className="p5j-hero" onClick={() => setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])}>
                    <span className="p5j-heroic"><Ico n="pen" s={22} /></span>
                    <div><b>ما الذي يشغل بالك اليوم؟</b><small>ابدأ بكتابة مذكرة جديدة أو اختر اقتراحاً</small></div>
                    <Ico n="chev-l" s={18} />
                </button>

                <div className="p5j-sec"><b>اقتراحات لك</b><small>اضغط للبدء</small></div>
                <div className="p5j-sugs">
                    {PROMPTS.map((p, i) => (
                        <button type="button" key={p.t} className="p5j-sug" onClick={() => setPrompt(p)} style={{ animationDelay: `${i * 40}ms` }}>
                            <span style={{ background: p.c + '1c', color: p.c }}><Ico n={p.ic} s={19} /></span>
                            <b>{p.t}</b><small>{p.d}</small>
                            <em>#{p.tag}</em>
                        </button>
                    ))}
                </div>

                <div className="p5j-stats">
                    <div><b>{entries.length}</b><small>مذكرة</small></div>
                    <div><b>{totalPhotos}</b><small>صورة</small></div>
                    <div><b>{entries.filter(e => e.fav).length}</b><small>مفضلة</small></div>
                </div>

                <div className="p5j-sec"><b>يومياتي</b><small>{filtered.length} مذكرة</small></div>
                <div className="p5j-search"><Ico n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث في المذكرات" dir="rtl" />{q && <button type="button" onClick={() => setQ('')} aria-label="مسح"><Ico n="x" s={14} /></button>}</div>
                <div className="p5j-moods">
                    <button type="button" className={moodFilter === 'all' ? 'on' : ''} onClick={() => setMoodFilter('all')}>الكل</button>
                    {MOODS.map(m => <button type="button" key={m.k} className={moodFilter === m.k ? 'on' : ''} onClick={() => setMoodFilter(m.k)}>{m.e} {m.l}</button>)}
                </div>

                {filtered.length === 0 ? (
                    <div className="p5j-empty"><span><Ico n="book" s={30} /></span><b>لا مذكرات مطابقة</b><small>جرّب بحثاً آخر أو دوّن مذكرة جديدة</small><button type="button" onClick={() => openCompose(null)}><Ico n="plus" s={15} /> مذكرة جديدة</button></div>
                ) : (
                    <div className="p5j-list">
                        {filtered.map((e, i) => {
                            const m = moodOf(e.mood);
                            return (
                                <div key={e.id} role="button" tabIndex={0} className="p5j-card" onClick={() => setView(e)} style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}>
                                    {e.photos.length > 0 && <div className={`p5j-cphoto n-${Math.min(e.photos.length, 3)}`}>{e.photos.slice(0, 3).map((p, x) => <img key={x} src={p} alt="" loading="lazy" />)}</div>}
                                    <div className="p5j-cmain">
                                        <div className="p5j-cmeta"><span style={{ background: m.c + '1c', color: m.c }}>{m.e} {m.l}</span><small>{dayLabel(e.date)}</small>{e.fav && <Ico n="star" s={13} filled style={{ color: '#f59e0b' }} />}</div>
                                        <b>{e.title}</b>
                                        <p>{e.body.replace(/\n+/g, ' ').slice(0, 110)}…</p>
                                        {e.tags.length > 0 && <div className="p5j-ctags">{e.tags.map(t => <em key={t}>#{t}</em>)}</div>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                <div className="p5j-foot"><Ico n="lock" s={12} /> مذكراتك محفوظة على جهازك فقط</div>
            </div>

            {prompt && (
                <P1Sheet title="اقتراح اليوم" onClose={() => setPrompt(null)} className="ap1 p5j-sheet">
                    <div className="p5j-sheetbody">
                        <div className="p5j-promptbig"><span style={{ background: prompt.c + '1c', color: prompt.c }}><Ico n={prompt.ic} s={24} /></span><b>{prompt.t}</b><p>{prompt.d}</p><em>#{prompt.tag}</em></div>
                        <button type="button" className="p5j-primary" onClick={() => openCompose(prompt)}><Ico n="pen" s={16} /> ابدأ الكتابة</button>
                        <button type="button" className="p5j-ghost" onClick={() => setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)])}><Ico n="refresh" s={15} /> اقتراح آخر</button>
                    </div>
                </P1Sheet>
            )}

            {settings && (
                <P1Sheet title="الإعدادات" onClose={() => setSettings(false)} className="ap1 p5j-sheet">
                    <div className="p5j-sheetbody">
                        <div className="p5j-srow"><span><Ico n="bell" s={17} /></span><div><b>تذكير الكتابة</b><small>يومياً الساعة 9 مساءً</small></div><P1Switch on={remind} onChange={v => { setRemind(v); toast.show(v ? 'تم تفعيل التذكير اليومي ✓' : 'تم إيقاف التذكير'); }} /></div>
                        {[['وقت التذكير', 'clock', '9:00 م'], ['الخصوصية والقفل', 'lock', 'Face ID مفعّل'], ['النسخ الاحتياطي', 'cloud', 'مزامنة iCloud · آخر نسخة اليوم'], ['حول التطبيق', 'info', 'Journal · الإصدار 2.1']].map(([t, ic, s]) => (
                            <button type="button" key={t} className="p5j-srow" onClick={() => toast.show(`${t} · ${s}`)}><span><Ico n={ic} s={17} /></span><div><b>{t}</b><small>{s}</small></div><Ico n="chev-l" s={15} /></button>
                        ))}
                    </div>
                </P1Sheet>
            )}
            <P1Toast msg={toast.msg} />
        </div>
    );
};
