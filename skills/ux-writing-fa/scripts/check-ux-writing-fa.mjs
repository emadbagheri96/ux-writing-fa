#!/usr/bin/env node
// check-ux-writing-fa.mjs — scan JSX/TSX, Vue, Svelte, Astro, HTML, bilingual ternaries,
// fa: '…' entries, and Persian locale JSONs for Persian UX writing issues.
//
// Zero dependencies; rules live in ux-writing-fa.js beside this file.
//
//   node check-ux-writing-fa.mjs [dirs…] [--only rule,rule] [--config path] [--json] [--check] [--all]

import fs from 'node:fs';
import path from 'node:path';
import { lint, glossary, TERMS, SHOMA_RE, TO_RE } from './ux-writing-fa.js';

const hasFa = s => /[\u0600-\u06FF]/.test(s);

// ---------- args ----------
const argv = process.argv.slice(2);
const opt = { dirs: [], only: null, config: null, json: false, check: false, all: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--only') opt.only = new Set(argv[++i].split(',').map(s => s.trim()));
  else if (a === '--config') opt.config = argv[++i];
  else if (a === '--json') opt.json = true;
  else if (a === '--check') opt.check = true;
  else if (a === '--all') opt.all = true;
  else opt.dirs.push(a);
}
if (!opt.dirs.length) opt.dirs.push('.');

const RULES = [
  'vague', 'are-you-sure', 'errors', 'please', 'bureaucratic', 'style',
  'zwnj', 'typography', 'terms', 'numerals', 'register',
  'inclusive', 'plural', 'tone',
];
const on = r => !opt.only || opt.only.has(r);
const GROUP = {
  'vague-button': 'vague',
  'vague-link': 'vague',
  'vague-toast': 'vague',
  'are-you-sure': 'are-you-sure',
  'generic-error': 'errors',
  blame: 'errors',
  'no-fix': 'errors',
  exclamation: 'errors',
  please: 'please',
  bureaucratic: 'bureaucratic',
  colloquial: 'style',
  zwnj: 'zwnj',
  'persian-chars': 'typography',
  digits: 'typography',
  punctuation: 'typography',
  terms: 'terms',
  numerals: 'numerals',
  register: 'register',
  inclusive: 'inclusive',
  'device-verb': 'inclusive',
  plural: 'plural',
  'front-load': 'tone',
  length: 'tone',
  placeholder: 'tone',
};

// ---------- config ----------
const readJson = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const up = (dir, name) => {
  let d = path.resolve(dir);
  for (let i = 0; i < 6; i++) {
    const f = path.join(d, name);
    if (fs.existsSync(f)) return f;
    const p = path.dirname(d);
    if (p === d) break;
    d = p;
  }
  return null;
};
const cfgFile = opt.config ? path.resolve(opt.config) : opt.dirs.map(d => up(d, 'ux-writing-fa.json')).find(Boolean);
const cfg = cfgFile ? readJson(cfgFile) ?? {} : {};
const names = cfg.names ?? [];
const glossed = cfg.terms ?? null;
const register = cfg.register ?? undefined;
const style = cfg.style ?? undefined;
const digits = cfg.digits ?? 'fa';
const globRe = g => new RegExp('^' + g.split('**').map(p => p.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*')).join('.*') + '$');
const ignore = (cfg.ignore ?? []).map(globRe);
const multiLocaleFiles = (cfg.multiLocaleFiles ?? []).map(globRe);

// ---------- file walk ----------
const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', 'vendor',
  '.svelte-kit', '.nuxt', '.turbo', '.cache', '.output', '.vercel', '__snapshots__',
  '__tests__', '__mocks__', 'storybook-static', 'fixtures', '__fixtures__',
  '__stories__', 'stories', 'test', 'tests', 'e2e', 'cypress', 'playwright',
  'mocks', 'seeds', 'seed', 'dev-seeder',
]);
const CODE = new Set(['.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.vue', '.svelte', '.astro']);
const LOCALE_FA = /(^|[\\/])(fa|fa[-_]IR)(\.[\w-]+)?\.json$|[\\/](locales?|i18n|lang|langs|translations|messages|strings)[\\/](fa|fa[-_]IR)[\\/][^\\/]+\.json$/i;
const files = [];

function walk(p, top) {
  let st; try { st = fs.statSync(p); } catch { return; }
  if (st.isDirectory()) {
    const b = path.basename(p);
    if (!top && (SKIP_DIRS.has(b) || b.startsWith('.'))) return;
    for (const f of fs.readdirSync(p)) walk(path.join(p, f), false);
    return;
  }
  const ext = path.extname(p).toLowerCase(), base = path.basename(p), rel = p.split(path.sep).join('/');
  const relCwd = path.relative(process.cwd(), p).split(path.sep).join('/');
  if (ignore.some(re => re.test(rel) || re.test(relCwd))) return;
  const isMulti = ext === '.json' && multiLocaleFiles.some(re => re.test(rel) || re.test(relCwd));
  const isFaLocale = ext === '.json' && (LOCALE_FA.test(p) || isMulti);
  if (!CODE.has(ext) && !isFaLocale) return;
  if (/\.min\.|\.d\.ts$|\.test\.|\.spec\.|\.stories\.|\.config\.|^ux-writing(-fa)?\.js$/.test(base)) return;
  const src = fs.readFileSync(p, 'utf8');
  if (!isFaLocale && !hasFa(src)) return;
  if (src.length > 900_000 || (!isFaLocale && src.split('\n', 5).some(l => l.length > 3000))) return;
  files.push({ file: p, ext, src, locale: isFaLocale, multiLocale: isMulti });
}
opt.dirs.forEach(d => walk(d, true));

// ---------- helpers ----------
function lines(f) {
  if (!f.nl) {
    f.nl = [0];
    for (let i = 0; i < f.src.length; i++) if (f.src.charCodeAt(i) === 10) f.nl.push(i + 1);
  }
  return f.nl;
}
function lineAt(f, i) {
  const nl = lines(f);
  let lo = 0, hi = nl.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; nl[m] <= i ? lo = m : hi = m - 1; }
  return lo + 1;
}
const clip = s => { s = s.replace(/\s+/g, ' ').trim(); return s.length > 76 ? s.slice(0, 73) + '…' : s; };

const TAG_ROLE = [
  [/^(button|Button|a|Link|NavLink|MenuItem|DropdownMenuItem|Tab|TabsTrigger|[A-Z]\w*(Button|Action|Link|Cta|CTA))$/, 'button'],
  [/^(h[1-6]|Heading|Title|DialogTitle|ModalTitle|PageTitle|SectionTitle|legend|[A-Z]\w*Title)$/, 'title'],
  [/^(label|Label|FormLabel|FieldLabel|InputLabel)$/, 'label'],
  [/^(FormMessage|FormError|ErrorMessage|FieldError|ValidationMessage|AlertDescription)$/, 'error'],
  [/^(Toast|ToastTitle|ToastDescription)$/, 'toast'],
  [/^(EmptyState|EmptyDescription)$/, 'empty'],
  [/^(p|DialogDescription|CardDescription|Description|Text|Subtitle|[A-Z]\w*Description)$/, 'body'],
];
const ATTR_ROLE = [
  [/^(aria-label|ariaLabel|buttonText|buttonLabel|confirmText|cancelText|ctaText)$/, 'button'],
  [/^(title|heading|header|headline|dialogTitle|modalTitle)$/, 'title'],
  [/^(placeholder)$/, 'placeholder'],
  [/^(label)$/, 'label'],
  [/^(errorMessage|errorText|error|errorFa|validationMessage)$/, 'error'],
  [/^(tooltip)$/, 'tooltip'],
  [/^(emptyText)$/, 'empty'],
  [/^(description|message|helperText|hint|subtitle|body)$/, 'body'],
];
const ATTR_NAMES = 'placeholder|aria-label|ariaLabel|buttonText|buttonLabel|confirmText|cancelText|ctaText|title|heading|header|headline|dialogTitle|modalTitle|label|errorMessage|errorText|error|errorFa|validationMessage|tooltip|emptyText|description|message|helperText|hint|subtitle|body';
const ATTR_RE = new RegExp(`(?<![\\w-])(${ATTR_NAMES})\\s*[:=]\\s*(["'])((?:(?!\\2)[^\\\\]|\\\\.)*[\\u0600-\\u06FF](?:(?!\\2)[^\\\\]|\\\\.)*)\\2`, 'g');

const roleOf = (list, name) => list.find(([re]) => re.test(name))?.[1];
const keyRole = k => {
  const leaf = k.split('.').pop(), all = k.toLowerCase();
  if (/(^|[._-])(button|btn|cta|action|submit|cancel|confirm|ok|link|menu|tab|nav)([._-]|$)|(cta|button|btn|send|play|pause|close|continue|filter|readMore|viewAll|reset|copy|submit)$/i.test(leaf)) return 'button';
  if (/title|heading|header|headline|kicker/i.test(leaf)) return 'title';
  if (/placeholder/i.test(leaf)) return 'placeholder';
  if (/error|invalid|fail|required|denied|networkError/i.test(all)) return 'error';
  if (/toast|notification|snackbar|success|saved|deleted|copied/i.test(all)) return 'toast';
  if (/empty|nothing|no[-_]?(results|data|items)/i.test(all)) return 'empty';
  if (/tooltip|hint/i.test(leaf)) return 'tooltip';
  if (/label$/i.test(leaf)) return 'label';
  return 'body';
};

// Infer role for inline bilingual ternary/object strings from nearby context
function inferContextRole(src, idx) {
  const before = src.slice(Math.max(0, idx - 220), idx);
  if (/placeholder\s*=\s*\{/i.test(before.slice(-90))) return 'placeholder';
  if (/aria-label\s*=\s*\{|title\s*=\s*\{/i.test(before.slice(-90))) return 'button';
  if (/(?:set\w*Error|errorFa|errorMsg|error:|throw new Error|toast\.error|NextResponse\.json\(\s*\{\s*error)/i.test(before.slice(-140))) return 'error';
  if (/(?:setNotice|setStatus|setInfo|toast\(|toast\.success|notify)/i.test(before.slice(-140))) return 'toast';
  if (/<(?:button|Link|a)\b[^>]*$/i.test(before) || /<(?:button|Link|a)\b[^>]*>[^<]{0,60}$/is.test(before)) return 'button';
  if (/<h[1-6]\b[^>]*>[^<]{0,60}$/is.test(before)) return 'title';
  if (/<label\b[^>]*>[^<]{0,60}$/is.test(before)) return 'label';
  return 'body';
}

// ---------- collect strings ----------
const strings = [];
const seenAt = new Set();
const push = (f, at, text, role, how, dynamic = false) => {
  const clean = String(text ?? '').replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean || !hasFa(clean) || clean.length > 350) return;
  const sig = `${f.file}:${lineAt(f, at)}:${clean}`;
  if (seenAt.has(sig)) return;
  seenAt.add(sig);
  strings.push({ f, at, text: clean, role, how, dynamic });
};

function collectMarkup(f) {
  const src = f.src;
  // 1. Bilingual ternaries: isFa ? '…' : …, lang === 'fa' ? '…' : …, dir === 'rtl' ? '…' : …
  const ternaryRe = /(?:\bisFa|\bisPersian|\bisRtl|\blang\s*===?\s*['"]fa['"]|\blocale\s*===?\s*['"]fa(?:[-_]IR)?['"]|\bdir\s*===?\s*['"]rtl['"])\s*\?\s*(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g;
  for (const m of src.matchAll(ternaryRe)) {
    const raw = m[2];
    if (!hasFa(raw)) continue;
    const dynamic = /\$\{/.test(raw);
    const cleaned = raw.replace(/\$\{[^}]*\}/g, ' X ');
    push(f, m.index, cleaned, inferContextRole(src, m.index), 'bilingual?', dynamic);
  }
  // 2. Bilingual object properties: fa: '...'
  for (const m of src.matchAll(/\bfa\s*:\s*(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g)) {
    const raw = m[2];
    if (!hasFa(raw)) continue;
    const dynamic = /\$\{/.test(raw);
    const cleaned = raw.replace(/\$\{[^}]*\}/g, ' X ');
    const before = src.slice(Math.max(0, m.index - 160), m.index);
    const km = [...before.matchAll(/['"]([a-z][\w.-]+)['"]\s*:/gi)].at(-1);
    const role = km ? keyRole(km[1]) : inferContextRole(src, m.index);
    push(f, m.index, cleaned, role, km ? km[1] : 'fa:', dynamic);
  }
  // 3. Direct Persian string attributes & object fields (using ATTR_ROLE)
  for (const m of src.matchAll(ATTR_RE)) {
    const attrName = m[1];
    const role = roleOf(ATTR_ROLE, attrName) ?? 'body';
    push(f, m.index, m[3], role, attrName);
  }
  // 4. Toast / error / alert function calls with Persian string literals
  for (const m of src.matchAll(/\b(toast(?:\.(?:success|error|info|warning))?|set\w*Error|notify)\s*\(\s*(["'`])((?:(?!\2)[^\\]|\\.)*[\u0600-\u06FF](?:(?!\2)[^\\]|\\.)*)\2/g)) {
    const fn = m[1];
    const raw = m[3];
    const dynamic = /\$\{/.test(raw);
    const cleaned = raw.replace(/\$\{[^}]*\}/g, ' X ');
    const role = /error/i.test(fn) ? 'error' : 'toast';
    push(f, m.index, cleaned, role, `${fn}()`, dynamic);
  }
  // 5. Plain JSX/HTML elements with direct Persian text (handles arrow functions inside props)
  const jsxRe = /<([A-Za-z][\w.:-]*)(?:\s+(?:[^>"'{]|\{[^}]*\}|"[^"]*"|'[^']*')*)?>([^<>{]*[\u0600-\u06FF][^<>{]*)<\/\1>/g;
  for (const m of src.matchAll(jsxRe)) {
    const name = m[1].split('.').pop();
    const role = roleOf(TAG_ROLE, name) ?? 'body';
    push(f, m.index, m[2], role, `<${m[1]}>`);
  }
}

function collectLocale(f) {
  let data; try { data = JSON.parse(f.src); } catch { return; }
  let cursor = 0;
  const locate = (leafKey, rawVal) => {
    const escapedVal = JSON.stringify(rawVal);
    const idx = f.src.indexOf(escapedVal, cursor);
    if (idx >= 0) { cursor = idx + escapedVal.length; return idx; }
    const anyIdx = f.src.indexOf(escapedVal);
    if (anyIdx >= 0) return anyIdx;
    const keyIdx = f.src.indexOf(`"${leafKey}"`);
    return keyIdx >= 0 ? keyIdx : 0;
  };
  const walkObj = (o, keys) => {
    if (typeof o === 'string') {
      if (f.multiLocale && keys.at(-1) !== 'fa') return;
      if (!hasFa(o)) return;
      const k = f.multiLocale ? keys.slice(0, -1).join('.') : keys.join('.');
      const leaf = keys.at(-1) ?? '';
      const dynamic = /\{\{?[^}]+\}\}?/.test(o);
      const text = o.replace(/\{\{?\s*[\w.]+\s*(,[^}]*)?\}\}?/g, ' X ').trim();
      push(f, locate(leaf, o), text, keyRole(k), k, dynamic);
      return;
    }
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walkObj(v, [...keys, k]);
  };
  walkObj(data, []);
}

for (const f of files) f.locale ? collectLocale(f) : collectMarkup(f);

// ---------- lint ----------
const found = [];
const add = (rule, f, at, sure, snippet, msg) =>
  found.push({ rule, file: f.file, line: lineAt(f, at), sure, snippet: clip(snippet), msg });

for (const s of strings) {
  for (const x of lint(s.text, { role: s.role, names, terms: glossed ?? {}, register, style, digits })) {
    const rule = GROUP[x.rule];
    if (!rule || !on(rule)) continue;
    if (x.rule === 'length' && s.dynamic) continue;
    if (x.rule === 'no-fix' && (s.text.length < 12 || s.dynamic)) continue;
    if (x.rule === 'digits' && s.dynamic) continue;
    let sure = x.sure;
    if (rule === 'vague' && s.dynamic) sure = false;
    add(rule, s.f, s.at, sure, `${s.how}: "${s.text}"`, x.message + (x.suggest ? ` → "${x.suggest}"` : ''));
  }
}

// Cross-project term consistency (when no glossary file is present)
const terms = [];
if (on('terms') && !glossed) {
  const g = glossary(TERMS), groups = {};
  for (const s of strings) {
    for (const h of g.find(s.text, names)) ((groups[h.word] ??= {})[h.found] ??= []).push(s);
    for (const word of Object.keys(TERMS)) {
      const wr = new RegExp(`(?<![\\p{L}\\p{N}\\u200c])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}\\u200c])`, 'u');
      if (wr.test(s.text)) ((groups[word] ??= {})[word] ??= []).push(s);
    }
  }
  for (const [word, v] of Object.entries(groups)) {
    const forms = Object.entries(v).sort((a, b) => b[1].length - a[1].length);
    if (forms.length < 2) continue;
    const tally = forms.map(([k, l]) => `"${k}" ${l.length}×`).join(', ');
    terms.push({ word, variants: Object.fromEntries(forms.map(([k, l]) => [k, l.length])) });
    for (const [, list] of forms.slice(1)) {
      for (const s of list) {
        add('terms', s.f, s.at, true, `"${s.text}"`, `یک مفهوم با ${forms.length} نام مختلف (${tally}). یکی را در ux-writing-fa.json تثبیت کنید.`);
      }
    }
  }
}

// Cross-project currency consistency (never mix تومان and ریال in the same product)
if (on('terms')) {
  const toman = strings.filter(s => /(?<![\p{L}\u200c])تومان(?![\p{L}\u200c])/u.test(s.text));
  const rial = strings.filter(s => /(?<![\p{L}\u200c])ریال(?![\p{L}\u200c])/u.test(s.text));
  if (toman.length && rial.length) {
    const minority = toman.length >= rial.length ? rial : toman;
    for (const s of minority) {
      add('terms', s.f, s.at, false, `${s.how}: "${s.text}"`, `واحد پول در پروژه یکدست نیست («تومان» ${toman.length}× و «ریال» ${rial.length}×). یک واحد پول را در کل محصول ثابت نگه دارید.`);
    }
  }
}

// Cross-project register consistency (when register is not explicitly configured)
let registerMix = null;
if (on('register') && !register) {
  const shomaList = strings.filter(s => SHOMA_RE.test(s.text));
  const toList = strings.filter(s => TO_RE.test(s.text));
  if (shomaList.length && toList.length) {
    registerMix = { shoma: shomaList.length, to: toList.length };
    const minority = shomaList.length >= toList.length ? toList : shomaList;
    for (const s of minority) {
      add('register', s.f, s.at, false, `${s.how}: "${s.text}"`, `لحن خطاب در پروژه یکدست نیست («شما» ${shomaList.length}× و «تو» ${toList.length}×). مقدار "register" را در ux-writing-fa.json مشخص کنید.`);
    }
  }
}

// ---------- report ----------
const sure = found.filter(x => x.sure).length;
const unsure = found.filter(x => !x.sure).length;
const roles = strings.reduce((o, s) => (o[s.role] = (o[s.role] ?? 0) + 1, o), {});

if (opt.json) {
  console.log(JSON.stringify({ files: files.length, strings: strings.length, roles, glossary: cfgFile ?? null, register: register ?? null, style: style ?? null, digits, terms, registerMix, findings: found }, null, 2));
} else {
  console.log(`Scanned ${files.length} files, ${strings.length} Persian strings (${Object.entries(roles).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join(', ') || 'none'}).  glossary: ${cfgFile ? path.relative(process.cwd(), cfgFile) : 'none (default term groups)'} · digits: ${digits}${register ? ` · register: ${register}` : ''}${style ? ` · style: ${style}` : ''}\n`);
  for (const r of RULES) {
    const list = found.filter(x => x.rule === r).sort((a, b) => b.sure - a.sure || a.file.localeCompare(b.file) || a.line - b.line);
    if (!list.length) continue;
    console.log(`■ ${r}  ${list.filter(x => x.sure).length} ✗ · ${list.filter(x => !x.sure).length} ?`);
    const folded = new Map();
    for (const x of list) {
      const key = x.file + x.msg.replace(/«[^»]*»|"[^"]*"|\d+/g, '');
      const same = list.filter(y => !y.sure && !x.sure && y.file === x.file && y.msg.replace(/«[^»]*»|"[^"]*"|\d+/g, '') === x.msg.replace(/«[^»]*»|"[^"]*"|\d+/g, ''));
      if (!opt.all && !x.sure && same.length > 3) {
        if (folded.has(key)) continue;
        folded.set(key, 1);
        console.log(`    ? ${x.file}  ${same.length}× lines ${same.slice(0, 8).map(y => y.line).join(', ')}${same.length > 8 ? '…' : ''}`);
        console.log(`      e.g. ${x.snippet}: ${x.msg}`);
        continue;
      }
      console.log(`    ${x.sure ? '✗' : '?'} ${x.file}${x.line ? ':' + x.line : ''}  ${x.snippet}`);
      console.log(`      ${x.msg}`);
    }
    console.log('');
  }
  console.log(`${sure} problem${sure === 1 ? '' : 's'} (✗)${unsure ? `, ${unsure} to check by eye (?)` : ''}.`);
  console.log('Heuristic: read each finding in context before changing it.');
}

if (opt.check && sure) process.exit(1);
