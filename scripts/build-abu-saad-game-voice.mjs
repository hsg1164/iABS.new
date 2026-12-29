// ============================================================
//  Abu Saad — "دعوة قصر باور" voice folder builder
//  Reads:  components/abuSaad/game/callScript.json
//  Writes: public/abu-saad/game/voice/<seq>-<lineId>/النص.txt
//          components/abuSaad/game/voiceFolders.json
//          public/abu-saad/game/voice/00-الفهرس.md
//          public/abu-saad/game/voice/تعليمات-التسجيل.txt
//          public/abu-saad/game/voice/استوديو-التسجيل.html
//          public/abu-saad/game/دليل-السكربت-الكامل.md
//  Never deletes existing recordings — safe to re-run any time.
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SCRIPT_PATH = path.join(ROOT, 'components', 'abuSaad', 'game', 'callScript.json');
const VOICE_DIR = path.join(ROOT, 'public', 'abu-saad', 'game', 'voice');
const GAME_DIR = path.join(ROOT, 'public', 'abu-saad', 'game');
const FOLDERS_JSON = path.join(ROOT, 'components', 'abuSaad', 'game', 'voiceFolders.json');

const script = JSON.parse(fs.readFileSync(SCRIPT_PATH, 'utf8').replace(/^\uFEFF/, ''));
const { meta, lines, questions, lastChance, endings } = script;
const EXT = ['mp3', 'm4a', 'wav', 'ogg', 'webm'];
const SPEAKER_AR = { shong: 'شونق', abu: 'أبو سعد', sfx: 'مؤثر صوتي' };

/* ---------------- validation ---------------- */
const errors = [];
const used = new Set();
const ref = (id, where) => {
    if (!lines[id]) { errors.push(`سطر غير موجود: "${id}" (${where})`); return; }
    used.add(id);
};
for (const q of questions) {
    ref(q.prompt, `${q.id}.prompt`);
    if (!Array.isArray(q.options) || q.options.length !== 3) errors.push(`${q.id}: لازم 3 خيارات أساسية بالضبط`);
    const kinds = q.options.map(o => o.kind);
    if (kinds.filter(k => k === 'correct').length !== 1) errors.push(`${q.id}: لازم خيار صحيح واحد`);
    if (kinds.filter(k => k === 'wrong').length !== 2) errors.push(`${q.id}: لازم خياران خاطئان`);
    for (const o of q.options) {
        ref(o.line, `${q.id}.${o.id}.line`);
        (o.reaction || []).forEach(r => ref(r, `${q.id}.${o.id}.reaction`));
        for (const r of o.recovery || []) {
            ref(r.line, `${q.id}.${r.id}.line`);
            (r.reaction || []).forEach(x => ref(x, `${q.id}.${r.id}.reaction`));
            for (const c of r.choices || []) {
                ref(c.line, `${q.id}.${r.id}.${c.id}.line`);
                (c.reaction || []).forEach(x => ref(x, `${q.id}.${r.id}.${c.id}.reaction`));
                if (c.promptLine) ref(c.promptLine, `${q.id}.${r.id}.${c.id}.promptLine`);
            }
            if (r.promptLine) ref(r.promptLine, `${q.id}.${r.id}.promptLine`);
        }
        if (o.promptLine) ref(o.promptLine, `${q.id}.${o.id}.promptLine`);
    }
}
for (const lc of lastChance) ref(lc.line, `lastChance.${lc.id}`);
for (const [k, e] of Object.entries(endings)) (e.lines || []).forEach(l => ref(l, `endings.${k}`));
for (const id of used) if (!Object.prototype.hasOwnProperty.call(lines, id)) errors.push(`مرجع غير معروف: ${id}`);
if (errors.length) {
    console.error('❌ أخطاء في السكربت:\n - ' + errors.join('\n - '));
    process.exit(1);
}

/* ---------------- folder mapping ---------------- */
const ids = Object.keys(lines);
const folders = {};
ids.forEach((id, i) => {
    folders[id] = `${String(i + 1).padStart(3, '0')}-${id}`;
});

fs.mkdirSync(VOICE_DIR, { recursive: true });
fs.mkdirSync(GAME_DIR, { recursive: true });

const BOM = '\uFEFF';
const MAX_CHARS = 500;
for (const id of ids) {
    if (lines[id].text.length > MAX_CHARS) {
        console.error(`❌ النص "${id}" طوله ${lines[id].text.length} حرف (أعلى من ${MAX_CHARS}). قسّمه في callScript.json قبل البناء.`);
        process.exit(1);
    }
}
const readText = (id) => {
    const l = lines[id];
    const head = [
        `# ${String(ids.indexOf(id) + 1).padStart(3, '0')} | ${id.toUpperCase()} | المتحدث: ${SPEAKER_AR[l.speaker]}`,
        `النبرة: ${l.tone}`,
        `القسم: ${l.section}`,
        l.optional ? 'ملاحظة: اختياري (بدونه اللعبة تولّد نغمة تلقائيًا).' : '',
        '',
        'النص المطلوب قراءته:',
        '',
        l.text,
        '',
        'التسجيل: احفظ الملف في هذا المجلد باسم voice.mp3 (أو voice.m4a / voice.wav / voice.ogg / voice.webm)',
    ].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\r\n');
    return head + '\r\n';
};

let longestTxt = 0;
for (const id of ids) {
    const dir = path.join(VOICE_DIR, folders[id]);
    fs.mkdirSync(dir, { recursive: true });
    const body = readText(id);
    longestTxt = Math.max(longestTxt, body.length);
    if (body.length > MAX_CHARS) {
        console.error(`❌ ملف النص "${id}" طوله ${body.length} حرف (أعلى من ${MAX_CHARS}). قصّر الترويسة أو قسّم النص.`);
        process.exit(1);
    }
    fs.writeFileSync(path.join(dir, 'النص.txt'), BOM + body, 'utf8');
}

fs.writeFileSync(FOLDERS_JSON, JSON.stringify(folders, null, 2) + '\n', 'utf8');

/* ---------------- detect existing recordings (any audio filename in the folder) ---------------- */
const AUDIO_EXTS = ['mp3', 'm4a', 'wav', 'ogg', 'webm', 'opus', 'aac', 'flac'];
const FILES_JSON = path.join(ROOT, 'components', 'abuSaad', 'game', 'voiceFiles.json');
const recordings = {};
for (const id of ids) {
    const dir = path.join(VOICE_DIR, folders[id]);
    let names = [];
    try {
        names = fs.readdirSync(dir).filter(n => AUDIO_EXTS.includes(path.extname(n).slice(1).toLowerCase()) && fs.statSync(path.join(dir, n)).isFile());
    } catch { /* folder missing */ }
    if (!names.length) continue;
    const official = EXT.map(e => `voice.${e}`).find(n => names.some(x => x.toLowerCase() === n));
    const pick = official || names
        .map(n => ({ n, t: fs.statSync(path.join(dir, n)).mtimeMs }))
        .sort((a, b) => b.t - a.t)[0].n;
    recordings[id] = `${folders[id]}/${pick}`;
}
fs.writeFileSync(FILES_JSON, JSON.stringify(recordings, null, 2) + '\n', 'utf8');
const recCount = Object.keys(recordings).length;
console.log(`🎙️ التسجيلات المكتشفة: ${recCount} من ${ids.length}${recCount < ids.length ? ' (الباقي يشتغل بالنص تلقائيًا)' : ' — كاملة ✅'}`);

/* ---------------- index markdown ---------------- */
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
let sections = [];
for (const id of ids) { const s = lines[id].section; if (!sections.includes(s)) sections.push(s); }
let md = `# فهرس التسجيلات — لعبة أبو سعد: ${meta.title}\n\n`;
md += `> ${ids.length} مقطع صوتي. كل مقطع له مجلد خاص فيه ملف \`النص.txt\`.\n`;
md += `> ضع التسجيل داخل مجلد المقطع باسم \`voice.mp3\` (أو \`voice.m4a\` / \`voice.wav\` / \`voice.ogg\` / \`voice.webm\`).\n\n`;
md += `- **افتح لوحة التسجيل التفاعلية:** \`استوديو-التسجيل.html\` (تعرض النصوص وتتحقق من التسجيلات الجاهزة).\n`;
md += `- **دليل التسجيل:** \`تعليمات-التسجيل.txt\`\n`;
md += `- **السكربت الكامل مع كل الفروع:** \`../دليل-السكربت-الكامل.md\`\n\n`;
for (const sec of sections) {
    md += `## ${sec}\n\n| # | المجلد | المتحدث | النص | النبرة |\n|---:|---|---|---|---|\n`;
    for (const id of ids) {
        const l = lines[id];
        if (l.section !== sec) continue;
        md += `| ${Number(folders[id].slice(0, 3))} | \`${folders[id]}\` | ${SPEAKER_AR[l.speaker]} | ${esc(l.text)} | ${esc(l.tone)}${l.optional ? ' *(اختياري)*' : ''} |\n`;
    }
    md += '\n';
}
fs.writeFileSync(path.join(VOICE_DIR, '00-الفهرس.md'), BOM + md, 'utf8');

/* ---------------- recording instructions ---------------- */
const guide = `تعليمات التسجيل — لعبة أبو سعد: ${meta.title}
════════════════════════════════════════════════════════════

عدد المقاطع: ${ids.length} مقطع (منها مقطع واحد اختياري: 001-ring نغمة الاتصال).
مكان المجلدات: public/abu-saad/game/voice/
طريقة تشغيل اللعبة: افتح «جوال أبو سعد» (/phone) — أول ما يفتح الجوال تجيك مكالمة واردة عادية من شونق، أو اتصل به من تطبيق الهاتف (جهة الاتصال «شونق»).
طول النصوص: كل نص أقل من 500 حرف (أطول نص ${Math.max(...ids.map(i => lines[i].text.length))} حرف، وأطول ملف نص ${longestTxt} حرف) — أي نص يتجاوز 500 حرف يتقسّم تلقائيًا لفولدرات إضافية.

طريقة التسجيل:
1) افتح مجلد أي مقطع، واقرأ النص الموجود في ملف "النص.txt" (فقط الجزء اللي بين الخطين).
2) المتحدث موضّح أعلى النص:
   • شونق (أبو شايع): واثق، عفوي، سعودي، يزعل إذا قلّ الأدب.
   • أبو سعد: اللاعب — خفيف الدم، سعودي، ينادي شونق دائمًا "أبو شايع".
   • مؤثر صوتي: نغمة الاتصال (اختياري).
3) احفظ التسجيل الصوتي داخل نفس مجلد المقطع بأي اسم (المفضّل voice.mp3).
   الصيغ المدعومة: mp3 / m4a / wav / ogg / webm — أي ملف صوتي داخل المجلد يلتقطه النظام تلقائيًا
   (إذا سجّلت بصيغة m4a من الآيفون، فقط حطه داخل المجلد ولا تحتاج تحويل ولا إعادة تسمية).
4) لا تغيّر أسماء المجلدات، ولا تحذف ملف "النص.txt".
5) بعد ما تخلص تسجيل أي مقطع، حدّث اللعبة (أو صفحة الاستوديو) — اللعبة تفحص وجود التسجيل تلقائيًا،
   وإذا المقطع ما له تسجيل بعد تعرض النص وتكمل المكالمة بدون صوت.

نصائح تسجيل سريعة:
• سجّل في مكان هادئ بدون صدى قوي، والمايك قريب من الفم (شبر تقريبًا).
• اقرأ النبرة المكتوبة في أعلى النص — هي اللي تعطي الشخصية روحها.
• لا تستعجل؛ خلي الوقفات الطبيعية موجودة، واللعبة تضيف فاصل قصير بين الأسطر.
• التزم بالنص قدر الإمكان؛ تقدر تضيف "ههه" أو "يا رجل" الخفيفة لو طلعت طبيعية.
• راجع النص كامل أول مرة قبل ما تبدأ (ملف "دليل-السكربت-الكامل.md").

ترتيب تسجيل مقترح (عشان تخلص المسار الأساسي أول):
001-ring (اختياري) ← 003-s01 ← 004-p01 ← 005-s02 ← مسار الإجابات الصحيحة (المقاطع اللي تنتهي بـ a)
ثم مقاطع الردود الخاطئة والاعتذارات، وأخيرًا مقاطع التحذير والحظر.
كل مقاطع المسار الأساسي الصحيح موجودة تحت أقسام "البداية" و"التفاعل الأول ... الخامس" في "00-الفهرس.md".

ملاحظة تقنية:
• أسماء المجلدات مربوطة بملف components/abuSaad/game/voiceFolders.json — لا تعدّلها يدويًا.
• لتحديث ملفات النص والفهرس بعد أي تعديل على السكربت: npm run game:voice
• الاستوديو التفاعلي: افتح public/abu-saad/game/voice/استوديو-التسجيل.html في المتصفح.
`;
fs.writeFileSync(path.join(VOICE_DIR, 'تعليمات-التسجيل.txt'), BOM + guide.replace(/\n/g, '\r\n'), 'utf8');

/* ---------------- standalone recording studio HTML ---------------- */
const studioData = ids.map((id, i) => ({
    id, seq: i + 1, folder: folders[id], speaker: lines[id].speaker, speakerAr: SPEAKER_AR[lines[id].speaker],
    section: lines[id].section, tone: lines[id].tone, text: lines[id].text, optional: !!lines[id].optional,
    audio: recordings[id] ? recordings[id].split('/').map(encodeURIComponent).join('/') : null,
}));
const studioHtml = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>استوديو تسجيل «${meta.title}» — لعبة أبو سعد</title>
<style>
:root{--bg:#0b0714;--card:#16101f;--card2:#1d1529;--line:rgba(245,199,107,.16);--gold:#f5c76b;--gold2:#ffe3a3;--txt:#f7f1e6;--mut:#a79bb5;--shong:#f59e0b;--abu:#2dd4bf;--ok:#34d399;--bad:#fb7185;--radius:18px}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(1100px 600px at 85% -10%,rgba(245,199,107,.16),transparent 60%),radial-gradient(900px 600px at 0% 10%,rgba(124,58,237,.22),transparent 55%),var(--bg);color:var(--txt);font-family:"Tajawal","Segoe UI",Tahoma,Arial,sans-serif;line-height:1.65;min-height:100vh}
.wrap{max-width:980px;margin:0 auto;padding:28px 18px 80px}
header.top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.brand small{display:block;color:var(--gold);font-weight:700;letter-spacing:.4px}
.brand h1{margin:4px 0 6px;font-size:clamp(24px,4vw,36px);font-family:"Changa","Tajawal",sans-serif;line-height:1.25}
.brand p{margin:0;color:var(--mut);font-size:14px;max-width:600px}
.prog{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px;min-width:250px}
.prog b{font-family:"Changa",sans-serif;font-size:22px;color:var(--gold2)}
.prog small{color:var(--mut);display:block;font-size:12px;margin-bottom:6px}
.bar{height:8px;background:rgba(255,255,255,.08);border-radius:99px;overflow:hidden;margin-top:8px}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--gold),#f59e0b);border-radius:99px;transition:width .4s}
.toolbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:14px 0 20px;position:sticky;top:0;z-index:5;background:rgba(11,7,20,.86);backdrop-filter:blur(10px);padding:10px 0;border-bottom:1px solid var(--line)}
.chip{border:1px solid var(--line);background:var(--card);color:var(--txt);padding:7px 14px;border-radius:99px;cursor:pointer;font:inherit;font-size:13px;font-weight:700}
.chip.on{background:var(--gold);color:#1b1206;border-color:var(--gold)}
section.sec{margin:26px 0 10px;display:flex;align-items:center;gap:10px}
section.sec h2{font-size:17px;margin:0;font-family:"Changa","Tajawal",sans-serif;color:var(--gold2)}
section.sec span{font-size:12px;color:var(--mut);border:1px solid var(--line);border-radius:99px;padding:1px 9px}
.card{background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line);border-radius:var(--radius);padding:16px 18px;margin:12px 0;transition:border-color .25s,transform .25s}
.card:hover{border-color:rgba(245,199,107,.4)}
.card.done{border-color:rgba(52,211,153,.4)}
.card.missing{border-color:rgba(251,113,133,.22)}
.chead{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.num{font-family:"Changa",sans-serif;color:var(--gold);font-size:15px;background:rgba(245,199,107,.1);border:1px solid var(--line);border-radius:9px;padding:1px 8px}
.spk{font-size:12px;font-weight:800;border-radius:99px;padding:2px 10px}
.spk.shong{background:rgba(245,158,11,.16);color:#fbbf24;border:1px solid rgba(245,158,11,.35)}
.spk.abu{background:rgba(45,212,191,.13);color:#5eead4;border:1px solid rgba(45,212,191,.32)}
.spk.sfx{background:rgba(167,139,250,.16);color:#c4b5fd;border:1px solid rgba(167,139,250,.35)}
.tone{font-size:12px;color:var(--mut)}
.folder{font-size:11px;color:var(--mut);margin-inline-start:auto;font-family:Consolas,monospace;direction:ltr}
.txt{font-size:clamp(18px,2.4vw,22px);font-weight:700;line-height:1.9;margin:6px 0 12px;color:#fff}
.foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.status{font-size:12px;font-weight:800;border-radius:99px;padding:3px 11px}
.status.ok{background:rgba(52,211,153,.14);color:#6ee7b7;border:1px solid rgba(52,211,153,.35)}
.status.no{background:rgba(251,113,133,.1);color:#fda4af;border:1px solid rgba(251,113,133,.24)}
.status.chk{background:rgba(255,255,255,.06);color:var(--mut);border:1px solid var(--line)}
audio{height:36px;max-width:100%;flex:1;min-width:200px}
.hint{color:var(--mut);font-size:12px;margin-inline-start:auto}
.hidden{display:none!important}
footer.note{margin-top:34px;color:var(--mut);font-size:13px;border-top:1px solid var(--line);padding-top:16px}
code{background:rgba(255,255,255,.07);border-radius:6px;padding:1px 6px;direction:ltr;display:inline-block}
@media(max-width:640px){.folder{margin-inline-start:0;width:100%}.hint{margin-inline-start:0}.prog{width:100%}}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div class="brand">
      <small>لعبة أبو سعد • استوديو التسجيل</small>
      <h1>${meta.title} 🎙️</h1>
      <p>هذه اللوحة تقرأ مجلدات التسجيلات مباشرة: كل مقطع جاهز يظهر له مشغّل صوتي تلقائيًا. سجّل الصوت وحطه داخل مجلد المقطع باسم <code>voice.mp3</code> ثم حدّث الصفحة.</p>
    </div>
    <div class="prog">
      <small>تقدم التسجيل</small>
      <b><span id="done">0</span> / <span id="total">0</span></b>
      <div class="bar"><i id="barFill"></i></div>
      <small id="progNote" style="margin-top:6px">جارٍ فحص المجلدات…</small>
    </div>
  </header>
  <div class="toolbar">
    <button class="chip on" data-filter="all">الكل</button>
    <button class="chip" data-filter="missing">غير مسجّل</button>
    <button class="chip" data-filter="done">جاهز ✓</button>
    <button class="chip" data-filter="shong">شونق</button>
    <button class="chip" data-filter="abu">أبو سعد</button>
    <button class="chip" data-filter="sfx">مؤثرات</button>
  </div>
  <main id="list"></main>
  <footer class="note">
    التسمية المفضّلة للملف هي <code>voice.mp3</code> — أي ملف صوتي داخل المجلد يُلتقط تلقائيًا (mp3 / m4a / wav / ogg / webm).
    إذا فتحت الصفحة من القرص مباشرة (file://) لازم يكون المتصفح يسمح بتحميل الملفات المحلية (Chrome/Edge عادة يسمح).
    لتشغيلها عبر السيرفر: <code>npm run dev</code> ثم افتح <code>/abu-saad/game/voice/استوديو-التسجيل.html</code>.
  </footer>
</div>
<script>
const DATA = ${JSON.stringify(studioData)};
const EXTS = ${JSON.stringify(EXT)};
const state = { filter: 'all', found: new Set(), checked: new Set() };
const list = document.getElementById('list');
const chips = [...document.querySelectorAll('.chip')];
const totalEl = document.getElementById('total');
const doneEl = document.getElementById('done');
const barFill = document.getElementById('barFill');
const progNote = document.getElementById('progNote');
totalEl.textContent = DATA.length;

function matches(item) {
  const f = state.filter;
  if (f === 'all') return true;
  if (f === 'missing') return state.checked.has(item.id) && !state.found.has(item.id);
  if (f === 'done') return state.found.has(item.id);
  return item.speaker === f;
}
function render() {
  list.innerHTML = '';
  let lastSec = '';
  for (const it of DATA) {
    if (!matches(it)) continue;
    if (it.section !== lastSec) {
      lastSec = it.section;
      const h = document.createElement('section'); h.className = 'sec';
      h.innerHTML = '<h2>' + it.section + '</h2><span>' + DATA.filter(x => x.section === it.section).length + ' مقاطع</span>';
      list.appendChild(h);
    }
    const card = document.createElement('article');
    card.className = 'card ' + (state.found.has(it.id) ? 'done' : state.checked.has(it.id) ? 'missing' : '');
    card.dataset.id = it.id;
    card.innerHTML =
      '<div class="chead"><span class="num">' + String(it.seq).padStart(3, '0') + '</span>' +
      '<span class="spk ' + it.speaker + '">' + it.speakerAr + (it.speaker === 'shong' ? ' — أبو شايع' : '') + '</span>' +
      '<span class="tone">🎭 ' + it.tone + '</span>' +
      '<span class="folder">voice/' + it.folder + '/</span></div>' +
      '<div class="txt">' + it.text + '</div>' +
      '<div class="foot"><span class="status chk">جارٍ الفحص…</span><span class="hint">' + (it.optional ? 'اختياري' : '') + '</span></div>';
    list.appendChild(card);
    probe(it, card);
  }
}
function probe(item, card) {
  const status = card.querySelector('.status');
  const foot = card.querySelector('.foot');
  const cands = [];
  if (item.audio) {
    const ext = (item.audio.split('.').pop() || '').toLowerCase();
    cands.push({ url: item.audio, label: ext || 'ملف' });
  }
  EXTS.forEach(e => cands.push({ url: item.folder + '/voice.' + e, label: e }));
  const tryUrl = (i) => {
    if (i >= cands.length) {
      state.checked.add(item.id);
      status.className = 'status no'; status.textContent = 'لم يُسجَّل بعد';
      card.classList.remove('done'); card.classList.add('missing');
      if (state.filter === 'missing' && !matches(item)) card.classList.add('hidden');
      updateProgress();
      return;
    }
    const url = cands[i].url;
    const audio = new Audio();
    audio.preload = 'metadata';
    let settled = false;
    const fail = () => {
      if (settled) return; settled = true;
      audio.removeAttribute('src'); try { audio.load(); } catch (e) {}
      tryUrl(i + 1);
    };
    const ok = () => {
      if (settled) return; settled = true;
      state.found.add(item.id); state.checked.add(item.id);
      status.className = 'status ok'; status.textContent = 'جاهز ✓ (' + cands[i].label + ')';
      card.classList.remove('missing'); card.classList.add('done');
      const player = document.createElement('audio');
      player.controls = true; player.preload = 'none'; player.src = url;
      foot.insertBefore(player, status);
      updateProgress(); renderFilterState();
    };
    audio.addEventListener('loadedmetadata', ok, { once: true });
    audio.addEventListener('loadeddata', ok, { once: true });
    audio.addEventListener('error', fail, { once: true });
    audio.src = url;
    setTimeout(() => { if (!settled && audio.readyState === 0) fail(); }, 4500);
  };
  tryUrl(0);
}
function renderFilterState() {
  if (state.filter === 'missing' || state.filter === 'done') {
    // keep UI responsive without rebuilding audio players: rebuild only the list
    render();
  }
}
function updateProgress() {
  const found = state.found.size;
  const checked = state.checked.size;
  doneEl.textContent = found;
  barFill.style.width = (checked ? (found / DATA.length) * 100 : 0) + '%';
  progNote.textContent = checked < DATA.length
    ? 'تم فحص ' + checked + ' من ' + DATA.length + ' مجلد…'
    : (found === DATA.length ? '🎉 كل المقاطع مسجّلة وجاهزة!' : 'باقي ' + (DATA.length - found) + ' مقطع بدون تسجيل.');
}
chips.forEach(c => c.addEventListener('click', () => {
  chips.forEach(x => x.classList.toggle('on', x === c));
  state.filter = c.dataset.filter;
  render();
}));
render();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(VOICE_DIR, 'استوديو-التسجيل.html'), studioHtml, 'utf8');

/* ---------------- full script markdown ---------------- */
const Q_TITLE = Object.fromEntries(questions.map((q, i) => [q.id, `التفاعل ${['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس'][i] || (i + 1)}: ${q.title}`]));
const qLabel = (go) => (go === 'finish' ? 'النهايات (حسب النقاط)' : Q_TITLE[go] || go);
const kindLabel = (k) => ({
    fix: '✅ تصحيح الموقف / اعتذار (يهدّي الوضع ويُكمل)',
    stubborn: '😤 عناد وتبرير (يرفع العصبية → آخر فرصة)',
    hangup: '📴 انسحاب / إغلاق (تنتهي المكالمة)',
    block: '🚫 إهانة مباشرة (حظر فوري)',
    drop: '⚠️ استفزاز وانسحاب (إنهاء — ويتحول لحظر إذا كان فيه تحذير سابق)',
    lastchance: '🔀 خيارات أخيرة: اعتذار سريع (يكمل) أو انسحاب (تنتهي المكالمة)',
}[k] || k);
const say = (id) => `**${SPEAKER_AR[lines[id].speaker]}:** «${lines[id].text}»`;
let doc = `# لعبة أبو سعد — ${meta.title}\n\n## السكربت الكامل (النسخة المُحسَّنة) + دليل التسجيل\n\n`;
doc += `> هذه النسخة هي المصدر الرسمي لكلام اللعبة. أي تعديل هنا لازم ينعكس على \`components/abuSaad/game/callScript.json\` ثم تشغيل \`npm run game:voice\`.\n\n`;
doc += `## ١) الفكرة\n\n`;
doc += `أبو سعد صانع محتوى سعودي، وفي يوم من الأيام يتصل عليه **شونق** (اللي أبو سعد يناديه دائمًا **أبو شايع**) — من أشهر صناع المحتوى في السعودية — ويعزمه على تصوير جديد في **قصر باور**.\n\n`;
doc += `- **اللاعب:** أبو سعد.\n- **المتصل:** شونق (أبو شايع).\n- **المكالمة:** مكالمة واحدة متواصلة بدون إعادة اتصال.\n- **المحتوى:** ٥ تفاعلات أساسية، في كل تفاعل ٣ خيارات (خيار صحيح واحد + خياران خاطئان بنتائج مختلفة).\n- **النقاط:** ٥ نقاط كحد أقصى — نقطة واحدة لكل إجابة صحيحة من أول محاولة في التفاعل الأساسي.\n- **الهدف:** الوصول إلى قصر باور بعلاقة ممتازة مع شونق ونتيجة ٥/٥.\n\n`;
doc += `## ٢) نظام اللعب والعواقب\n\n`;
doc += `| الحالة | تأثيرها |\n|---|---|\n| ✅ إجابة صحيحة | +١ نقطة، عصبية شونق −١، وشونق يرتاح أكثر. |\n| ⚠️ خطأ بسيط (رد بارد / غير متعاون) | ٠ نقطة، عصبية شونق +١، ثم تظهر ٣ خيارات لتصحيح الموقف. |\n| 🔥 خطأ فادح (قلة احترام / تهديد / استهزاء) | ٠ نقطة، عصبية شونق +٢، ثم تظهر خيارات التصحيح. |\n| 🤝 تصحيح / اعتذار | عصبية شونق −١ وتكمل المكالمة بدون نقطة (التحذير السابق يبقى مسجّلًا). |\n| 😤 عناد وتبرير | عصبية +١، شونق يعطي **آخر فرصة**: اعتذار (يكمل) / عناد (حظر) / إهانة (حظر). |\n| 📴 انسحاب | تنتهي المكالمة فورًا وتضيع الدعوة (يتحول إلى حظر إذا كان فيه تحذير سابق). |\n| 🚫 إهانة مباشرة | حظر فوري. |\n\n`;
doc += `### قواعد التصعيد\n\n`;
doc += `1. **التحذير:** إذا وصلت عصبية شونق إلى ٣ (مثل تكرار الأخطاء الفادحة) أو اختار أبو سعد العناد، يقول شونق التحذير: ${say('s_warn')} — وتظهر شارة «آخر تحذير».\n2. **بعد التحذير:** أي خطأ جديد في موقف أساسي، أو استفزاز، أو إهانة = إنهاء المكالمة وحظر أبو سعد فورًا بدون إكمال بقية المواقف.\n3. **العصبية ٤:** إذا وصلت عصبية شونق إلى الحد الأقصى يحظر أبو سعد فورًا حتى لو ما صار تحذير قبلها.\n4. **الاعتذار:** يهدّي الوضع ويسمح بمواصلة المكالمة، لكنه لا يمحو التحذير ولا يعطي نقطة.\n5. **الخيارات في اللعبة تظهر مبعثرة** في كل مرة حتى لا يحفظ اللاعب ترتيب الإجابات.\n6. **النبرة تتدرج:** شونق لا يعصب من أول خطأ بسيط؛ يتضايق، ثم يحذر، ثم يحظر.\n\n`;
doc += `### النهايات (حسب النقاط من ٥)\n\n| النقاط | النهاية | الجمل الأخيرة |\n|---|---|---|\n| ٥ / ٥ | 👑 الدعوة الملكية — أفضل نهاية | ${endings.best.lines.map(l => '`' + l + '`').join(' ← ')} |\n| ٣ – ٤ | ✨ علاقة ممتازة | ${endings.great.lines.map(l => '`' + l + '`').join(' ← ')} |\n| ١ – ٢ | 😬 علاقة متوترة | ${endings.tense.lines.map(l => '`' + l + '`').join(' ← ')} |\n| ٠ / ٥ | 🚫 نهاية سيئة (حظر) | ${endings.zero.lines.map(l => '`' + l + '`').join(' ← ')} |\n\nبالإضافة إلى نهايتين أثناء المكالمة: **📴 انقطاع المكالمة** (انسحاب) و**🚫 الحظر الفوري** (إهانة أو استفزاز بعد التحذير).\n\n`;
doc += `## ٣) البداية (قبل أول تفاعل)\n\n`;
doc += `> 📞 اتصال وارد: **شونق** — ترررررن… ترررررن…\n\n`;
doc += `${say('s01')}\n\n${say('p01')}\n\n${say('s02')}\n\n`;
doc += `---\n\n## ٤) التفاعلات الأساسية\n\n`;
for (const q of questions) {
    doc += `### ${Q_TITLE[q.id]}\n\n**سؤال شونق:** «${lines[q.prompt].text}»\n\n`;
    q.options.forEach((o, i) => {
        const L = 'ABC'[i];
        if (o.kind === 'correct') {
            doc += `#### الخيار ${L} — ✅ الإجابة الصحيحة (+١ نقطة)\n\n`;
            doc += `${say(o.line)}\n\n`;
            (o.reaction || []).forEach(r => { doc += `${say(r)}\n\n`; });
            doc += `⬅️ الانتقال إلى: **${qLabel(o.go)}**${o.promptLine ? ` (بسؤال: «${lines[o.promptLine].text}»)` : ''}.\n\n`;
        } else {
            const sev = o.severity === 'harsh' ? '🔥 خطأ فادح (+٢ عصبية)' : '⚠️ خطأ بسيط (+١ عصبية)';
            doc += `#### الخيار ${L} — ${sev}\n\n`;
            doc += `${say(o.line)}\n\n${(o.reaction || []).map(say).join('\n\n')}\n\n`;
            doc += `**خيارات التصحيح:**\n\n`;
            (o.recovery || []).forEach((r, ri) => {
                doc += `${ri + 1}. ${kindLabel(r.kind)}\n   - أبو سعد: «${lines[r.line].text}»\n`;
                (r.reaction || []).forEach(x => { doc += `   - ${SPEAKER_AR[lines[x].speaker]}: «${lines[x].text}»\n`; });
                if (r.kind === 'fix') doc += `   - ➡️ يكمل إلى: **${qLabel(r.go)}**${r.promptLine ? ` — بسؤال: «${lines[r.promptLine].text}»` : ''}\n`;
                if (r.kind === 'stubborn') doc += `   - ➡️ آخر فرصة (تفاصيل تحت).\n`;
                if (r.note) doc += `   - 🎬 النتيجة عند الإنهاء: ${r.note}\n`;
                for (const c of r.choices || []) {
                    doc += `   - ↳ خيار إضافي — **${c.kind === 'fix' ? 'اعتذار' : c.kind === 'hangup' ? 'انسحاب' : c.kind}**: «${lines[c.line].text}»\n`;
                    (c.reaction || []).forEach(x => { doc += `     - ${SPEAKER_AR[lines[x].speaker]}: «${lines[x].text}»\n`; });
                    if (c.kind === 'fix') doc += `     - ➡️ يكمل إلى **${qLabel(c.go)}**${c.promptLine ? ` — بسؤال: «${lines[c.promptLine].text}»` : ''}\n`;
                    if (c.note) doc += `     - 🎬 النتيجة: ${c.note}\n`;
                }
            });
            doc += `\n`;
        }
    });
    doc += `---\n\n`;
}
doc += `## ٥) آخر فرصة (بعد العناد والتبرير)\n\n`;
doc += `بعد أي خيار «عناد وتبرير» يقول شونق جملته الحازمة ثم يطلق التحذير الأخير: «${lines.s_warn.text}»، وبعدها تظهر لأبو سعد هذه الخيارات الثلاثة:\n\n`;
doc += `1. **اعتذار:** «${lines.lc_sorry.text}»\n   - شونق: «${lines.s_lc_accept.text}» ➡️ يكمل للتفاعل التالي (مع بقاء التحذير مسجّلًا).\n`;
doc += `2. **عناد:** «${lines.lc_stubborn.text}»\n   - شونق: «${lines.s_block.text}» ➡️ 🚫 حظر فوري.\n`;
doc += `3. **إهانة:** «${lines.lc_insult.text}»\n   - شونق: «${lines.s_block_insult.text}» ➡️ 🚫 حظر فوري.\n\n`;
doc += `> ملاحظة: في التفاعل الأول يوجد مسار عناد خاص بعد الرد البارد (الخيار «إيه وش فيها؟ مو لازم أوافق على كل شيء تقوله») ينتهي بنفس التحذير ثم خيارين: اعتذار سريع (يكمل) أو انسحاب «أجل، الله معك» (تنتهي المكالمة).\n\n---\n\n## ٦) النهايات\n\n`;
for (const [key, e] of Object.entries(endings)) {
    doc += `### ${e.title} — ${e.tag}\n\n`;
    if (e.note) doc += `> ${e.note}\n\n`;
    (e.lines || []).forEach(l => { doc += `${say(l)}\n\n`; });
    doc += `${e.desc}\n\n**المشهد الأخير:** ${e.epilogue}\n\n`;
}
doc += `### نهايات منتصف المكالمة (الانسحاب والحظر)\n\n`;
doc += `- **📴 انقطاع المكالمة (انسحاب):** شونق يغلق الخط بعد اعتراض أو انسحاب أبو سعد. لا نقاط إضافية، وتضيع الدعوة.\n- **🚫 الحظر الفوري:** بعد إهانة مباشرة أو استمرار العناد بعد التحذير، يقول شونق جملته الأخيرة ثم ينهي المكالمة ويحظر الرقم — وتظهر شاشة «تم حظرك».\n\n---\n\n## ٧) دليل التسجيل الصوتي\n\n`;
doc += `- عدد المقاطع: **${ids.length}** (منها مقطع اختياري واحد: نغمة الاتصال \`ring\`).\n- طول النصوص: كل نص أقل من 500 حرف (أطول نص ${Math.max(...ids.map(i => lines[i].text.length))} حرف، وأطول ملف \`النص.txt\` ${longestTxt} حرف) — وأي نص يتجاوز 500 حرف يتقسّم لفولدرات إضافية.\n- مجلد التسجيلات: \`public/abu-saad/game/voice/\`\n- لكل مقطع مجلد خاص باسم \`<الرقم>-<المعرّف>\` وداخله \`النص.txt\` + ملف التسجيل \`voice.mp3\` (أو \`voice.m4a\` / \`voice.wav\` / \`voice.ogg\` / \`voice.webm\`).\n- لوحة المتابعة: \`public/abu-saad/game/voice/استوديو-التسجيل.html\`\n- ترتيب مجلدات المقاطع: انظر \`public/abu-saad/game/voice/00-الفهرس.md\`.\n- بعد حفظ أي تسجيل، اللعبة تلتقطه تلقائيًا؛ وإذا المقطع بدون تسجيل تعرض اللعبة النص وتكمل بدون صوت.\n`;
fs.writeFileSync(path.join(GAME_DIR, 'دليل-السكربت-الكامل.md'), BOM + doc, 'utf8');

/* ---------------- report ---------------- */
const stats = {};
for (const id of ids) { const s = lines[id].speaker; stats[s] = (stats[s] || 0) + 1; }
console.log(`✅ تم بناء ${ids.length} مجلد تسجيل داخل: public/abu-saad/game/voice/`);
console.log(`   شونق: ${stats.shong || 0} | أبو سعد: ${stats.abu || 0} | مؤثرات: ${stats.sfx || 0}`);
console.log(`   voiceFolders.json + 00-الفهرس.md + استوديو-التسجيل.html + دليل-السكربت-الكامل.md`);
