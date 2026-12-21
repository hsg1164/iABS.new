// One-off: generate abs-legends-react/src/styles.scoped.css from styles.css
// Every selector is scoped under .lgx; keyframes renamed lgx-*; html/body
// page-level rules dropped or folded into .lgx.
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src', 'styles.css');
const OUT = path.join(__dirname, 'src', 'styles.scoped.css');

let css = fs.readFileSync(SRC, 'utf8');
// strip comments
css = css.replace(/\/\*[\s\S]*?\*\//g, '');

// pass 1: collect keyframe names
const kfNames = new Set();
for (const m of css.matchAll(/@keyframes\s+([A-Za-z_][\w-]*)/g)) kfNames.add(m[1]);

// helpers
function splitTop(s, sep) {
  const out = []; let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === sep && depth === 0) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

// paren-aware comma split for selector lists & animation shorthand lists
const splitCommas = s => splitTop(s, ',');

function scopeSelector(sel) {
  // returns { sel: string|null, kind: 'root'|'body'|'normal' }
  const s = sel.trim();
  if (!s) return { sel: null, kind: 'normal' };
  if (s === ':root') return { sel: '.lgx', kind: 'root' };
  if (s === 'html') return { sel: null, kind: 'normal' };
  if (s === 'body') return { sel: '.lgx', kind: 'body' };
  if (/^body::(before|after)$/.test(s)) return { sel: null, kind: 'normal' };
  return { sel: '.lgx ' + s, kind: 'normal' };
}

function filterDecls(decls, kind) {
  return decls.filter(d => {
    const m = d.match(/^\s*([\w-]+)\s*:/);
    if (!m) return true;
    const prop = m[1].toLowerCase();
    if (kind === 'root' && (prop === 'padding-top' || prop === 'padding-bottom')) {
      return !/env\(safe-area/.test(d);
    }
    if (kind === 'body' && ['margin', 'min-height', 'background'].includes(prop)) return false;
    return true;
  });
}

function scopeAnimations(decls) {
  return decls.map(d => {
    const m = d.match(/^\s*(animation(?:-name)?)\s*:\s*([\s\S]*)$/);
    if (!m) return d;
    const prop = m[1], val = m[2];
    const parts = splitCommas(val).map(seg => {
      const t = seg.trim();
      const nm = t.match(/^([A-Za-z_][\w-]*)/);
      if (nm && kfNames.has(nm[1])) return seg.replace(nm[1], 'lgx-' + nm[1]);
      return seg;
    });
    return `${prop}: ${parts.join(',')}`;
  });
}

function parseRules(str) {
  // returns array of {type:'rule'|'atrule', ...} preserving order
  const rules = [];
  let i = 0;
  while (i < str.length) {
    // skip whitespace
    while (i < str.length && /\s/.test(str[i])) i++;
    if (i >= str.length) break;
    // read prelude until { or ;
    let j = i, depth = 0, pre = '';
    while (j < str.length) {
      const ch = str[j];
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      else if (ch === '{' && depth === 0) break;
      else if (ch === ';' && depth === 0) { pre += ch; j++; break; }
      pre += ch; j++;
    }
    if (j >= str.length) break;
    if (str[j] === ';') { i = j + 1; continue; } // stray at-rule without block
    const prelude = pre.trim();
    // find matching close brace
    let k = j + 1, d = 1, body = '';
    while (k < str.length && d > 0) {
      if (str[k] === '{') d++;
      else if (str[k] === '}') { d--; if (d === 0) break; }
      body += str[k]; k++;
    }
    rules.push({ prelude, body: body.trim(), at: prelude.startsWith('@') });
    i = k + 1;
  }
  return rules;
}

function transformBody(body, insideMedia) {
  const rules = parseRules(body);
  const out = [];
  for (const r of rules) {
    if (r.at) {
      const m = r.prelude.match(/^@(\w+)/);
      const name = m ? m[1].toLowerCase() : '';
      if (name === 'keyframes') {
        const km = r.prelude.match(/@keyframes\s+([\w-]+)/);
        const nn = km ? 'lgx-' + km[1] : r.prelude;
        out.push(`@keyframes ${nn}{${r.body}}`);
      } else if (name === 'media' || name === 'supports') {
        const inner = transformBody(r.body, true);
        if (inner.trim()) out.push(`${r.prelude}{${inner}}`);
      } else {
        out.push(`${r.prelude}{${r.body}}`);
      }
      continue;
    }
    // normal rule
    const sels = splitCommas(r.prelude).map(scopeSelector);
    const kept = sels.filter(s => s.sel);
    if (!kept.length) continue;
    let decls = r.body.split(';').map(s => s.trim()).filter(Boolean);
    // determine kind: if every kept selector came from :root -> root; body -> body
    const kinds = new Set(kept.map(k => k.kind));
    let kind = 'normal';
    if (kinds.size === 1 && kinds.has('root')) kind = 'root';
    else if (kinds.size === 1 && kinds.has('body')) kind = 'body';
    decls = filterDecls(decls, kind);
    decls = scopeAnimations(decls);
    if (!decls.length) continue;
    const selText = kept.map(k => k.sel).join(',');
    out.push(`${selText}{${decls.join(';')}}`);
  }
  return out.join('\n');
}

const result = transformBody(css, false);
fs.writeFileSync(OUT, '/* Scoped copy of styles.css — all selectors under .lgx. Generated; edit styles.css + regenerate. */\n' + result + '\n');
console.log('keyframes renamed:', [...kfNames].join(', '));
console.log('written', OUT, result.length, 'chars');
