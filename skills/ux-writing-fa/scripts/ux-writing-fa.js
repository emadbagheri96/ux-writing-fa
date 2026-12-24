// ux-writing-fa.js — linter and copy builder for Persian (فارسی) interface text.
// Zero dependencies; runs in the browser, in Node, and in CI/build steps.
//
//   import { lint, fix, confirm, error, empty, toast, button, plural, scan } from "./ux-writing-fa.js";
//
// Roles: button, title, label, error, toast, empty, placeholder, tooltip, body.

/* ---------- limits & tone ---------- */
export const LIMITS = {
  button:      { words: 4, chars: 26 },
  title:       { words: 8, chars: 52 },
  label:       { words: 4, chars: 32 },
  tooltip:     { words: 14, chars: 84 },
  toast:       { words: 10, chars: 64, sentences: 1 },
  error:       { words: 28, chars: 140, sentences: 2 },
  empty:       { words: 25, chars: 140, sentences: 2 },
  placeholder: { words: 6, chars: 36 },
  body:        { sentenceWords: 20 },
};

export const TONE = {
  success:     { exclamation: 1, please: false, sorry: false, voice: "گرم و کوتاه: بگویید چه انجام شد و در صورت نیاز قدم بعدی را بدهید", example: "دعوت‌نامه برای سارا ارسال شد" },
  routine:     { exclamation: 0, please: false, sorry: false, voice: "خنثی و ساده: فعل و مفعول، نه بیشتر", example: "ذخیره تغییرات" },
  waiting:     { exclamation: 0, please: false, sorry: false, voice: "صادقانه درباره پیشرفت و زمان", example: "در حال بارگذاری ۳ از ۱۲ فایل…" },
  error:       { exclamation: 0, please: false, sorry: "فقط وقتی تقصیر ماست", voice: "آرام و مشخص: چه شد و چه باید کرد؛ بدون شوخی", example: "ارتباط برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید." },
  destructive: { exclamation: 0, please: false, sorry: false, voice: "جدی و دقیق: نام عمل و چیز و پیامد", example: "پروژه «نقشه راه فصل ۴» حذف شود؟" },
  onboarding:  { exclamation: 1, please: false, sorry: false, voice: "مشوق و ساده: یک ایده در هر صفحه", example: "اولین پروژه خود را بسازید" },
};

/* ---------- vocabularies ---------- */
const VAGUE_BUTTON = new Map(Object.entries({
  "تایید": "عمل واقعی را نام ببرید: «حذف پروژه»، «ارسال کد»",
  "تأیید": "عمل واقعی را نام ببرید: «حذف پروژه»، «ارسال کد»",
  "ثبت": "چه چیزی ثبت می‌شود: «ثبت درخواست»، «ثبت نظر»، «ذخیره تغییرات»",
  "اوکی": "فعل مشخص: «ذخیره تغییرات»، «متوجه شدم» برای اعلان",
  "باشه": "فعل مشخص: «ذخیره تغییرات»، «متوجه شدم» برای اعلان",
  "بله": "عمل مشخص: «حذف پروژه»، «خروج از جلسه»",
  "خیر": "جایگزین مشخص: «نگه داشتن پروژه»، «انصراف»",
  "نه": "جایگزین مشخص: «نگه داشتن پروژه»، «انصراف»",
  "ارسال": "چه چیزی ارسال می‌شود: «ارسال پیام»، «ارسال دعوت‌نامه»",
  "ادامه": "مقصد یا مرحله بعدی: «ادامه به پرداخت»",
  "اعمال": "چه چیزی اعمال می‌شود: «اعمال فیلترها»، «اعمال کد تخفیف»",
  "کلیک کنید": "مقصد لینک یا نام عمل را بنویسید: «مطالعه راهنما»",
  "اینجا کلیک کنید": "مقصد لینک را به‌عنوان متن لینک بنویسید: «راهنمای صورت‌حساب»",
  "اینجا": "مقصد لینک را بنویسید، نه «اینجا»",
  "بیشتر": "چه چیزی نمایش داده می‌شود: «نمایش ۸ مورد دیگر»، «گزینه‌های بیشتر»",
  "بیشتر بدانید": "درباره چه چیزی: «آشنایی با سطح دسترسی»",
  "ادامه مطلب": "نام یا موضوع مطلب را مشخص کنید",
  "مشاهده بیشتر": "مشخص کنید چه چیزی نمایش داده می‌شود",
  "برو": "مقصد یا عمل را بنویسید",
  "انجام": "عمل واقعی را بنویسید",
}));
const SOFT_BUTTON = new Set(["ارسال", "اعمال", "ادامه", "بیشتر", "مشاهده بیشتر"]);
const VAGUE_TOAST = new Set([
  "موفق",
  "موفقیت",
  "انجام شد",
  "ذخیره شد",
  "به‌روزرسانی شد",
  "به روز رسانی شد",
  "ثبت شد",
  "عملیات موفق",
  "عملیات با موفقیت انجام شد",
  "با موفقیت انجام شد",
  "با موفقیت ذخیره شد",
]);

const GENERIC_ERROR = [
  [/خطایی رخ داد|خطا رخ داد|مشکلی پیش آمد|اشکالی پیش آمد/u, "مشخص نمی‌کند دقیقاً چه شد"],
  [/خطای (?:ناشناخته|نامشخص|داخلی)/u, "علت و راه‌حل را نمی‌گوید"],
  [/^\s*(?:خطا|ناموفق|اوپس|ای وای|خطای سرور)[.!…]*\s*$/u, "تک‌کلمه‌ای است؛ بگویید چه نشد و چه باید کرد"],
  [/^\s*(?:اوپس|وای|ای وای)\b/u, "شوخی یا لحن هیجانی در لحظه خطا مناسب نیست"],
  [/^\s*(?:ورودی|مقدار|داده|درخواست)\s+نامعتبر(?:\s+است)?[.!]*\s*$/u, "نمی‌گوید چه فرمتی انتظار می‌رود"],
  [/(?:عملیات|درخواست)\s+(?:با خطا مواجه شد|ناموفق بود)[.!]*\s*$/u, "مشخص نمی‌کند کدام درخواست و چه راه‌حلی"],
  [/\b(?:null|undefined|NaN|\[object Object\])\b/, "مقدار فنی از کد را در رابط کاربری نشان می‌دهد"],
  [/\b[a-z]+(?:_[a-z]+)+\b/, "کد خطای فنی API را به‌جای زبان کاربر نشان می‌دهد"],
];

const BLAME = /(?:^|[^\p{L}\u200c])(نامعتبر|غلط|غیرمجاز|اشتباه|شما باید|یادتان رفت|فراموش کردید|نتوانستید)(?![\p{L}\u200c])/u;
const NEXT_STEP = /(تلاش کنید|بررسی کنید|وارد کنید|انتخاب کنید|بزنید|تماس بگیرید|بفرستید|ارسال کنید|دوباره|به‌روزرسانی|به‌روز کنید|تازه کنید|تغییر دهید|اصلاح کنید|پاک کنید|بارگذاری|نصب کنید|وصل شوید|متصل|بنویسید|استفاده کنید|مراجعه کنید|ببینید|بگذارید|بخوانید|بگردید|امتحان کنید|ایجاد کنید|حذف کنید|قرار دهید|تکمیل کنید)/u;

export const TERMS = {
  "ورود": ["لاگین", "لاگ‌این", "لاگ این", "ساین‌این", "ساین این"],
  "خروج": ["لاگ‌اوت", "لاگ اوت", "لاگاوت", "ساین‌اوت", "ساین اوت"],
  "ایمیل": ["پست الکترونیک", "پست الکترونیکی", "ای‌میل", "ای میل"],
  "رمز عبور": ["پسورد", "کلمه عبور", "گذرواژه"],
  "نام کاربری": ["یوزرنیم", "یوزر نیم"],
  "حساب کاربری": ["اکانت"],
  "جستجو": ["سرچ"],
  "لینک": ["پیوند"],
  "وب‌سایت": ["وبسایت", "وب سایت"],
};

const BUREAUCRATIC = [
  [/گردیده\s+است/gu, "شده است", true],
  [/گردید(?![\p{L}\u200c])/gu, "شد", true],
  [/نمی‌باشد|نمی باشد/gu, "نیست", true],
  [/می‌باشد|می باشد/gu, "است", true],
  [/نمایید(?![\p{L}\u200c])/gu, "کنید", true],
  [/نمودند(?![\p{L}\u200c])/gu, "کردند", true],
  [/نمود(?![\p{L}\u200c])/gu, "کرد", false],
  [/به‌منظور|به منظور/gu, "برای", false],
  [/مجدداً|مجددا(?![\p{L}\u200c])/gu, "دوباره", false],
  [/(?<![\p{L}\u200c])جهت(?=\s+(?!(?:عکس|تصویر|صفحه|نمایش|متن|نوشتار|فونت|چیدمان|آواتار|فلش|حرکت|مسیر|باد|جریان))[\p{L}])/gu, "برای", false],
];

const INCLUSIVE = [
  [/فهرست سفید|لیست سفید|وایت‌لیست|وایت لیست/gu, "فهرست مجاز", true],
  [/فهرست سیاه|لیست سیاه|بلک‌لیست|بلک لیست/gu, "فهرست مسدود", true],
  [/مستر\s*\/\s*اسلیو/gu, "اصلی/فرعی", true],
  [/داده\s*ساختگی|دیتای\s*ساختگی/gu, "داده نمونه", false],
];

const MINIMIZERS = /(?<![\p{L}\u200c])(به‌سادگی|به سادگی|سادگی|فقط کافیه|فقط کافیست|به راحتی|به‌راحتی|واضح است|بدیهی است)(?![\p{L}\u200c])/u;
const DEVICE_VERB = /(?<![\p{L}\u200c])(کلیک کنید|کلیک کن|لمس کنید|لمس کن|تپ کنید)(?![\p{L}\u200c])/u;
const FILLER = [
  [/^\s*لطفاً\s+توجه داشته باشید که\s+/u, ""],
  [/^\s*لطفا\s+توجه داشته باشید که\s+/u, ""],
  [/^\s*توجه داشته باشید که\s+/u, ""],
  [/^\s*متأسفانه[،,]?\s+/u, ""],
  [/^\s*متاسفانه[،,]?\s+/u, ""],
  [/^\s*به نظر می‌رسد\s+/u, ""],
  [/^\s*به نظر می رسد\s+/u, ""],
  [/^\s*شما می‌توانید\s+/u, null],
  [/^\s*شما می توانید\s+/u, null],
  [/^\s*به‌منظور\s+/u, "برای "],
  [/^\s*جهت\s+/u, "برای "],
];

const NUMBER_WORDS = ["صفر", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه", "ده", "یازده", "دوازده"];
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

// Register markers (formal plural "شما" vs informal singular "تو")
const SHOMA_RE = /(?<![\p{L}\u200c])(شما|وارد کنید|انتخاب کنید|تلاش کنید|بررسی کنید|بزنید|ذخیره کنید|حذف کنید|ببینید|بسازید|خودتان|حسابتان|ایمیلتان|رمزتان)(?![\p{L}\u200c])/u;
const TO_RE = /(?<![\p{L}\u200c])(تو|وارد کن|انتخاب کن|تلاش کن|بررسی کن|بزن|ذخیره کن|حذف کن|ببین|بساز|خودت|حسابت|ایمیلت|رمزت)(?![\p{L}\u200c])/u;

/* ---------- helpers ---------- */
const hasPersian = s => /[\u0600-\u06FF]/.test(String(s ?? ""));
const toFaDigits = s => String(s).replace(/[0-9]/g, d => FA_DIGITS[+d]).replace(/[٠-٩]/g, d => FA_DIGITS[AR_DIGITS.indexOf(d)]);
const words = s => String(s ?? "").match(/[\p{L}\p{N}\u200c][\p{L}\p{N}\u200c'.-]*/gu) ?? [];
const sentences = s => String(s ?? "").split(/(?<=[.!؟…])\s+/u).filter(x => x.trim());
const end = s => /[.!؟…]$/.test(s.trim()) ? s.trim() : s.trim() + ".";
const norm = s => String(s ?? "").replace(/[\s\u00a0]+/g, " ").replace(/^[\s.!؟…:]+|[\s.!؟…:]+$/g, "").trim();
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const boundRe = (pattern, flags = "gu") => new RegExp(`(?<![\\p{L}\\p{N}\\u200c])(?:${pattern})(?![\\p{L}\\p{N}\\u200c])`, flags);

// Protect URLs, emails, paths, and Latin alphanumeric tokens (GA4, v2.23, HTTP 404, WebP) from transforms
function withProtected(text, fn) {
  const tokens = [];
  const encodeIdx = i => [...String(i)].map(d => String.fromCharCode(0xE020 + Number(d))).join("");
  const decodeIdx = s => Number([...s].map(ch => ch.charCodeAt(0) - 0xE020).join(""));
  const masked = String(text ?? "").replace(
    /https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\/[\w./-]+|\b[A-Za-z]+\d+[A-Za-z0-9.]*\b|\bv\d+(?:\.\d+)+\b|\b(?:HTTP|HTML|CSS|UTF|TLS|SHA|ES|IPv|ISO|BCP)[ -]?\d+(?:\.\d+)*\b/gi,
    m => { tokens.push(m); return `\uE000${encodeIdx(tokens.length - 1)}\uE001`; }
  );
  return fn(masked).replace(/\uE000([\uE020-\uE029]+)\uE001/g, (_, idx) => tokens[decodeIdx(idx)]);
}

/* ---------- safe transforms ---------- */
export function persianChars(text) {
  return withProtected(text, t => t.replace(/ي|ى/g, "ی").replace(/ك/g, "ک"));
}

export function zwnj(text) {
  return withProtected(text, t => {
    let s = t;
    // می شود → می‌شود, نمی توانم → نمی‌توانم (only when separated by whitespace)
    s = s.replace(/(?<![\p{L}\u200c])(ن?می)[ \t]+(?=[\p{L}])/gu, "$1\u200c");
    // پروژه ها → پروژه‌ها, فایل های → فایل‌های, بزرگ تر → بزرگ‌تر, بهترین → unaffected
    s = s.replace(/(?<=[\p{L}])[ \t]+(ها(?:ی|یی|یم|یت|یش|یمان|یتان|یشان)?|تر(?:ین)?)(?![\p{L}\u200c])/gu, "\u200c$1");
    // Common spaced Persian compounds
    s = s
      .replace(/(?<![\p{L}\u200c])به\s+صورت(?![\p{L}\u200c])/gu, "به‌صورت")
      .replace(/(?<![\p{L}\u200c])به\s+روز(?=\s|رسانی|آوری|$|[.!؟،])/gu, "به‌روز")
      .replace(/(?<![\p{L}\u200c])به\s+طور(?![\p{L}\u200c])/gu, "به‌طور")
      .replace(/(?<![\p{L}\u200c])به\s+راحتی(?![\p{L}\u200c])/gu, "به‌راحتی")
      .replace(/(?<![\p{L}\u200c])به\s+سادگی(?![\p{L}\u200c])/gu, "به‌سادگی")
      .replace(/(?<![\p{L}\u200c])به\s+زودی(?![\p{L}\u200c])/gu, "به‌زودی")
      .replace(/(?<![\p{L}\u200c])به\s+سرعت(?![\p{L}\u200c])/gu, "به‌سرعت")
      .replace(/(?<![\p{L}\u200c])به\s+منظور(?![\p{L}\u200c])/gu, "به‌منظور")
      .replace(/(?<![\p{L}\u200c])یک\s+بارمصرف(?![\p{L}\u200c])/gu, "یک‌بارمصرف")
      .replace(/(?<![\p{L}\u200c])یک\s+جا(?![\p{L}\u200c])/gu, "یک‌جا")
      .replace(/(?<![\p{L}\u200c])هم\s+چنین(?![\p{L}\u200c])/gu, "همچنین")
      .replace(/(?<![\p{L}\u200c])وب\s+سایت(?![\p{L}\u200c])/gu, "وب‌سایت")
      .replace(/(?<![\p{L}\u200c])دعوت\s+نامه(?![\p{L}\u200c])/gu, "دعوت‌نامه")
      .replace(/(?<![\p{L}\u200c])ذخیره\s+شده(?![\p{L}\u200c])/gu, "ذخیره‌شده")
      .replace(/(?<![\p{L}\u200c])ثبت\s+نام(?!\s+کاربری)(?![\p{L}\u200c])/gu, "ثبت‌نام")
      .replace(/(?<![\p{L}\u200c])کسب\s+و\s*کار(?![\p{L}\u200c])/gu, "کسب‌وکار");
    return s;
  });
}

export function persianDigits(text) {
  return withProtected(text, t => toFaDigits(t));
}

export function punctuation(text) {
  return withProtected(text, t => {
    let s = t;
    s = s.replace(/\.{3,}/g, "…");
    // Straight quotes around Persian text → guillemets «…»
    s = s.replace(/"([^"\n]*[\u0600-\u06FF][^"\n]*)"/gu, "«$1»");
    // Persian question mark after Persian letters/digits/closing guillemet
    s = s.replace(/(?<=[\u0600-\u06FF۰-۹»])\s*\?/gu, "؟");
    // Persian comma between Persian characters/guillemets
    s = s.replace(/(?<=[\u0600-\u06FF۰-۹»]),(?=\s*[\u0600-\u06FF۰-۹«])/gu, "،");
    return s;
  });
}

export function numerals(text) {
  const wordsPattern = NUMBER_WORDS.slice(2).map(escRe).join("|");
  return withProtected(text, t =>
    t.replace(
      new RegExp(`(?<![\\p{L}\\p{N}\\u200c])(${wordsPattern})(?=[ \\t]+(?!(?:بار|موردیه))[\\u0600-\\u06FF])`, "gu"),
      w => FA_DIGITS[NUMBER_WORDS.indexOf(w)] ?? toFaDigits(NUMBER_WORDS.indexOf(w))
    )
  );
}

export function dropPlease(text) {
  return String(text ?? "")
    .replace(/^\s*لطفاً[،,]?\s+/u, "")
    .replace(/^\s*لطفا[،,]?\s+/u, "")
    .replace(/[،,]?\s+لطفاً(?=[\s.!؟،]|$)/gu, "")
    .replace(/[،,]?\s+لطفا(?=[\s.!؟،]|$)/gu, "")
    .replace(/(?<![\p{L}\u200c])لطفاً\s+/gu, "")
    .replace(/(?<![\p{L}\u200c])لطفا\s+/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function deBureaucratic(text) {
  let s = String(text ?? "");
  for (const [re, to] of BUREAUCRATIC) s = s.replace(re, to);
  return s;
}

export function frontLoad(text) {
  for (const [re, to] of FILLER) {
    if (to !== null && re.test(text)) return text.replace(re, to).trim();
  }
  return text;
}

export function inclusive(text) {
  let s = String(text ?? "");
  for (const [re, to] of INCLUSIVE) s = s.replace(re, to);
  return s;
}

export function glossary(terms = TERMS) {
  const normKey = s => String(s).replace(/[\s\u200c-]+/g, " ").trim();
  const to = new Map(Object.entries(terms).flatMap(([word, bad]) => bad.map(b => [normKey(b), word])));
  const alts = [...new Set(Object.values(terms).flat())]
    .sort((a, b) => b.length - a.length)
    .map(b => escRe(b).replace(/[\s\u200c-]+/g, "[\\s\\u200c-]+"));
  const re = alts.length ? boundRe(alts.join("|")) : null;
  const find = text => {
    if (!re) return [];
    const s = String(text ?? "");
    return [...s.matchAll(re)]
      .map(m => ({ at: m.index, len: m[0].length, found: m[0], word: to.get(normKey(m[0])) }))
      .filter(h => h.word && h.found !== h.word);
  };
  const replace = text => {
    if (!re) return String(text ?? "");
    return String(text ?? "").replace(re, m => to.get(normKey(m)) ?? m);
  };
  return {
    find,
    replace,
    terms,
    check(strings) {
      const seen = {};
      const count = (word, v) => { const o = (seen[word] ??= {}); o[v] = (o[v] ?? 0) + 1; };
      for (const s of strings) {
        for (const h of find(s)) count(h.word, h.found);
        for (const word of Object.keys(terms)) {
          const wr = boundRe(escRe(word));
          if (wr.test(String(s))) count(word, word);
        }
      }
      return Object.entries(seen)
        .filter(([, v]) => Object.keys(v).length > 1)
        .map(([word, variants]) => ({ word, variants }));
    },
  };
}

// Persian rule: noun after a number stays singular (۳ فایل، NOT ۳ فایل‌ها).
export function plural(n, forms, locale = "fa-IR") {
  if (n === 0 && forms.zero) return forms.zero;
  const label = forms.one ?? forms.other;
  return `${new Intl.NumberFormat(locale).format(n)} ${label}`;
}

export function readability(text) {
  const ws = words(text), ss = sentences(text);
  const s = Math.max(1, ss.length), w = ws.length;
  return {
    words: w,
    sentences: ss.length,
    longest: Math.max(0, ...ss.map(x => words(x).length)),
    avgWords: Math.round((w / s) * 10) / 10,
  };
}

/* ---------- linter ---------- */
export function lint(text, { role = "body", terms = {}, names = [], register, digits = "fa", context = {} } = {}) {
  const out = [];
  const t = String(text ?? "");
  const n = norm(t);
  if (!n || !hasPersian(t)) return out;
  const add = (rule, sure, message, suggest, at = 0, len = t.length) =>
    out.push({ rule, sure, message, at, len, ...(suggest && suggest !== t ? { suggest } : {}) });

  const isControl = role === "button" || role === "label" || role === "title";
  const { verb, thing, kind } = context;

  // 1. Vague buttons / links / toasts
  if (role === "toast" && VAGUE_TOAST.has(n)) {
    add("vague-toast", true, `«${t.trim()}» نمی‌گوید دقیقاً چه شد. با مفعول و فعل گذشته بنویسید: «فایل گزارش ذخیره شد».`, verb && thing ? toast({ verb, thing }).message : null);
  }
  if (role === "button" && VAGUE_BUTTON.has(n)) {
    const rule = /اینجا|کلیک|بیشتر|مطلب/.test(n) ? "vague-link" : "vague-button";
    const s = verb ? button(verb, kind ?? thing ?? "") : null;
    add(rule, !SOFT_BUTTON.has(n), `«${t.trim()}» نمی‌گوید چه اتفاقی می‌افتد. ${VAGUE_BUTTON.get(n)}.`, s);
  } else if (role === "button" && /اینجا کلیک کنید|کلیک کنید/.test(t)) {
    add("vague-link", true, "متن لینک باید بدون نیاز به متن اطراف مفهوم باشد. مقصد لینک را بنویسید.");
  }

  // 2. "Are you sure?"
  const ays = t.match(/آیا\s+(?:از\s+[^\n؟?]+\s+)?(?:مطمئن|اطمینان)\s+(?:هستید|دارید)[^؟?]*[؟?]?/u);
  if (ays) {
    add("are-you-sure", true, "«آیا مطمئن هستید؟» فقط تردید می‌سازد. نام عمل و چیز را بپرسید: «پروژه «نقشه راه» حذف شود؟».", verb && thing ? `${kind ? kind + " " : ""}«${thing}» ${verb} شود؟` : null, ays.index, ays[0].length);
  }

  // 3. Errors: generic, blame, no-fix, exclamation
  if (role === "error" || role === "toast" || role === "body" || role === "title" || role === "empty") {
    for (const [re, why] of GENERIC_ERROR) {
      const m = t.match(re);
      if (!m) continue;
      if (role !== "error" && !/خطا|مشکل|اوپس|ناموفق|null|undefined/.test(m[0])) continue;
      add("generic-error", true, `«${m[0].trim()}» ${why}. بگویید چه شد و راه‌حل چیست.`, null, m.index, m[0].length);
      break;
    }
  }
  if (role === "error") {
    const bm = !out.some(x => x.rule === "generic-error") && t.match(BLAME);
    if (bm) add("blame", false, `«${bm[1]}» کاربر را سرزنش می‌کند. بنویسید چه چیزی لازم است؛ مثلاً «ایمیل کامل وارد کنید».`, null, bm.index + bm[0].indexOf(bm[1]), bm[1].length);
    if (!out.some(x => x.rule === "generic-error") && !NEXT_STEP.test(t) && words(t).length > 2) {
      add("no-fix", false, "مشکل را می‌گوید اما قدم بعدی را نه. یک راه‌حل اضافه کنید (مثلاً «دوباره تلاش کنید»).");
    }
    const ex = t.indexOf("!");
    if (ex >= 0) add("exclamation", true, "پیام خطا نباید فریاد بزند. با نقطه تمامش کنید.", t.replace(/!+/g, "."), ex, 1);
  } else if ((t.match(/!/g) ?? []).length > 1) {
    add("exclamation", false, "بیش از یک علامت تعجب. در کل صفحه حداکثر یکی و فقط برای موفقیت.", t.replace(/!+(?=.*!)/g, "."));
  }

  // 4. "لطفاً"
  const pl = t.match(/(?<![\p{L}\u200c])(لطفاً|لطفا)(?![\p{L}\u200c])/u);
  if (pl) {
    add("please", isControl, isControl ? "«لطفاً» در دکمه و برچسب اضافه است؛ برچسب نام عمل است، نه خواهش." : "«لطفاً» در خطاها و مراحل عادی تملق‌گونه است. فقط برای درخواست کمک از کاربر نگهش دارید.", dropPlease(t), pl.index, pl[0].length);
  }

  // 5. Bureaucratic prose
  for (const [re, to, sure] of BUREAUCRATIC) {
    re.lastIndex = 0;
    const m = re.exec(t);
    if (m) {
      add("bureaucratic", sure, `«${m[0]}» لحن اداری دارد. فارسی طبیعی‌تر: «${to}».`, deBureaucratic(t), m.index, m[0].length);
      break;
    }
  }

  // 6. Arabic characters (ي / ك)
  const arChar = withProtected(t, s => s).match(/[ييك]/u);
  const badAr = t.match(/[يكى]/u);
  if (badAr) {
    const fixed = persianChars(t);
    if (fixed !== t) add("persian-chars", true, `حرف عربی «${badAr[0]}» پیدا شد. از «ی» و «ک» فارسی استفاده کنید.`, fixed, badAr.index, 1);
  }

  // 7. Missing ZWNJ (نیم‌فاصله)
  const zFixed = zwnj(t);
  if (zFixed !== t) {
    const m = withProtected(t, s => s).match(/(?<![\p{L}\u200c])(ن?می)[ \t]+[\p{L}]+|[\p{L}]+[ \t]+(ها(?:ی|یی)?|تر(?:ین)?)(?![\p{L}\u200c])|به\s+(صورت|روز|طور|راحتی|سادگی|زودی|سرعت|منظور)|یک\s+بارمصرف|ذخیره\s+شده|ثبت\s+نام|وب\s+سایت/u);
    add("zwnj", true, "نیم‌فاصله (ZWNJ) جا افتاده است؛ خوانایی و جستجوپذیری را پایین می‌آورد.", zFixed, m?.index ?? 0, m?.[0].length ?? t.length);
  }

  // 8. Digits (Latin / Arabic-Indic in Persian text)
  if (digits === "fa") {
    const dFixed = persianDigits(t);
    if (dFixed !== t) {
      const dm = withProtected(t, s => s).match(/[0-9٠-٩]+/);
      add("digits", false, `ارقام غیرفارسی «${dm?.[0] ?? ""}» در متن فارسی. از ارقام فارسی (۰–۹) استفاده کنید.`, dFixed, dm?.index ?? 0, dm?.[0].length ?? 1);
    }
  }

  // 9. Punctuation (..., ?, , and "…" around Persian)
  const pFixed = punctuation(t);
  if (pFixed !== t) {
    add("punctuation", false, "نشانه‌گذاری غیراستاندارد فارسی (… به جای ...، «؟»، «،»، یا گیومه «…»).", pFixed);
  }

  // 10. Glossary terms
  const g = glossary(terms);
  for (const h of g.find(t)) {
    add("terms", true, `«${h.found}»: در این محصول از «${h.word}» استفاده می‌کنیم. یک مفهوم، یک نام.`, g.replace(t), h.at, h.len);
  }

  // 11. Spelled-out numbers (۲..۱۲)
  const nwPat = NUMBER_WORDS.slice(2).map(escRe).join("|");
  const nw = t.match(new RegExp(`(?<![\\p{L}\\p{N}\\u200c])(${nwPat})(?=[ \\t]+[\\u0600-\\u06FF])`, "u"));
  if (nw) {
    const idx = NUMBER_WORDS.indexOf(nw[1]);
    add("numerals", false, `عدد را با رقم فارسی بنویسید: «${FA_DIGITS[idx] ?? idx}». چشم کاربر روی رقم سریع‌تر می‌ایستد.`, numerals(t), nw.index, nw[0].length);
  }

  // 12. Register mismatch (شما vs تو)
  if (register === "shoma" && TO_RE.test(t)) {
    const m = t.match(TO_RE);
    add("register", false, `لحن غیررسمی «${m[1]}» با تنظیم رسمی محصول («شما») هم‌خوان نیست.`, null, m.index, m[1].length);
  } else if (register === "to" && SHOMA_RE.test(t)) {
    const m = t.match(SHOMA_RE);
    add("register", false, `لحن رسمی «${m[1]}» با تنظیم صمیمی محصول («تو») هم‌خوان نیست.`, null, m.index, m[1].length);
  }

  // 13. Inclusive wording & minimizers
  for (const [re, to, sure] of INCLUSIVE) {
    re.lastIndex = 0;
    const m = re.exec(t);
    if (m) add("inclusive", sure, `«${m[0]}»: به‌جای آن بنویسید «${to}».`, inclusive(t), m.index, m[0].length);
  }
  const mn = t.match(MINIMIZERS);
  if (mn && role !== "button") add("inclusive", false, `«${mn[1]}» ممکن است به کاربری که گیر کرده حس ناتوانی بدهد. حذفش کنید.`, null, mn.index, mn[1].length);

  // 14. Device-specific verbs
  const dv = t.match(DEVICE_VERB);
  if (dv && role !== "button") add("device-verb", false, `«${dv[1]}» وابسته به دستگاه است. اگر لمسی هم ممکن است، بنویسید «انتخاب کنید» یا نام دکمه را بیاورید.`, null, dv.index, dv[1].length);

  // 15. Front-loading filler
  for (const [re, to] of FILLER) {
    if (re.test(t)) {
      add("front-load", false, "با کلمه مهم شروع کنید: کاربر دو کلمه اول خط را می‌خواند.", to === null ? null : frontLoad(t));
      break;
    }
  }

  // 16. Placeholder instruction vs example
  if (role === "placeholder" && /^(?:لطفاً\s+)?(?:اینجا\s+)?(?:وارد کنید|بنویسید|تایپ کنید)|(?:وارد کنید|بنویسید)\.{0,3}$/u.test(t.trim()) && !/مثلاً|مثال:/u.test(t)) {
    add("placeholder", false, "placeholder با اولین حرف پاک می‌شود: توضیح را در برچسب بگذارید و اینجا مثال بیاورید (مثلاً: ali@company.ir).");
  }

  // 17. Persian plurals: "(ها)" and plural "ها" after a number
  const parenPlural = t.match(/\(\s*ها\s*\)/u);
  if (parenPlural) {
    add("plural", true, "جمع با «(ها)» خوانایی را خراب می‌کند. فرم درست را با plural() بسازید (مثلاً «انتخاب عکس» یا «۳ عکس»).", null, parenPlural.index, parenPlural[0].length);
  }
  const numPlural = t.match(/([۰-۹0-9]+)\s+([\u0600-\u06FF]+)\u200c?ها(?![\p{L}\u200c])/u);
  if (numPlural && !/سال‌ها|بارها/.test(numPlural[0])) {
    const fixedPlural = t.replace(numPlural[0], `${numPlural[1]} ${numPlural[2]}`);
    add("plural", true, `در فارسی بعد از عدد، اسم مفرد می‌آید: «${numPlural[1]} ${numPlural[2]}»، نه «${numPlural[0]}».`, fixedPlural, numPlural.index, numPlural[0].length);
  }

  // 18. Length budget
  const L = LIMITS[role];
  const ws = words(t);
  if (L?.words && ws.length > L.words) add("length", false, `${toFaDigits(ws.length)} کلمه برای ${role}؛ بودجه پیشنهادی ${toFaDigits(L.words)} کلمه است.`);
  else if (L?.chars && t.length > L.chars) add("length", false, `${toFaDigits(t.length)} کاراکتر برای ${role}؛ زیر ${toFaDigits(L.chars)} نگه دارید.`);
  if (L?.sentences && sentences(t).length > L.sentences) add("length", false, `${toFaDigits(sentences(t).length)} جمله؛ برای ${role} حداکثر ${toFaDigits(L.sentences)} جمله مجاز است.`);
  if (role === "body" || role === "empty" || role === "error") {
    const r = readability(t);
    if (r.longest > 25) add("length", false, `یک جمله ${toFaDigits(r.longest)} کلمه‌ای. جملات را زیر ۲۰ کلمه نگه دارید.`);
  }

  return out;
}

/* ---------- safe auto-fix ---------- */
export function fix(text, { role = "body", terms = {}, digits = "fa" } = {}) {
  let s = String(text ?? "");
  s = persianChars(s);
  s = glossary(terms).replace(s);
  s = deBureaucratic(s);
  s = inclusive(s);
  s = dropPlease(s);
  s = frontLoad(s);
  s = zwnj(s);
  s = numerals(s);
  s = punctuation(s);
  if (digits === "fa") s = persianDigits(s);
  if (role === "error") s = s.replace(/!+/g, ".");
  return s;
}

/* ---------- builders ---------- */
export function button(verb, object = "") {
  return zwnj(`${verb} ${object}`.trim().replace(/\s+/g, " "));
}

export function confirm({ verb = "حذف", thing, kind = "مورد", consequence, who, undoable = false } = {}) {
  const named = thing ? `«${thing}»` : `این ${kind}`;
  if (undoable) {
    return { prefer: "undo", toast: toast({ verb, thing: thing ?? kind, undo: true }) };
  }
  const target = consequence ?? `این ${kind}`;
  return {
    title: zwnj(`${kind} ${named} ${verb} شود؟`),
    body: zwnj(`این کار ${target}${who ? ` را برای ${who}` : " را"} برای همیشه ${verb} می‌کند. این کار قابل بازگشت نیست.`),
    confirm: button(verb, kind),
    cancel: "انصراف",
    tone: "destructive",
  };
}

export function error({ what, why, fix: next, code } = {}) {
  const message = [what, why, next]
    .filter(Boolean)
    .map(s => end(String(s).trim()))
    .join(" ")
    .replace(/!+/g, ".");
  return {
    message: zwnj(message),
    ...(code != null ? { detail: `کد خطا ${toFaDigits(code)}` } : {}),
    tone: "error",
  };
}

export function empty({ thing = "مورد", things, purpose, query, action } = {}) {
  const pluralName = things ?? zwnj(`${thing}ها`);
  if (query != null) {
    return {
      title: zwnj(`${thing}ی با عبارت «${query}» پیدا نشد`),
      body: "جستجوی دیگری را امتحان کنید یا فیلترها را پاک کنید.",
      action: action ?? "پاک کردن فیلترها",
    };
  }
  return {
    title: zwnj(`هنوز ${thing}ی ندارید`),
    body: purpose ? zwnj(end(purpose.trim())) : zwnj(`${pluralName} اینجا نمایش داده می‌شوند.`),
    action: action ?? button("ساخت", thing),
  };
}

export function toast({ verb = "ذخیره", thing = "مورد", where, undo = false } = {}) {
  const msg = zwnj(`${thing}${where ? ` ${where}` : ""} ${verb} شد`.replace(/\s+/g, " ").trim());
  return {
    message: msg,
    ...(undo ? { action: "واگرد" } : {}),
    tone: "success",
  };
}

/* ---------- DOM scan & dev overlay ---------- */
const ROLE_OF = [
  ["button", "button,[role=button],[role=menuitem],[role=tab],[role=option],a[href],input[type=submit],input[type=button]"],
  ["title", "h1,h2,h3,h4,h5,h6,[role=heading],[role=dialog] [id][class*=title],dialog [class*=title],legend,th"],
  ["label", "label,[class*=label]:not(:has(*))"],
  ["error", "[role=alert],[aria-invalid=true]~*,[class*=error]:not(:has(*)),[data-copy-role=error]"],
  ["toast", "[role=status],[aria-live],[class*=toast]:not(:has(*))"],
  ["body", "p,li,dd,figcaption"],
];

export function scan(root = document.body, { terms, names, register, digits = "fa", visible = true } = {}) {
  const found = [], seen = new Set(), strings = [];
  const visibleEl = el => !visible || (el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden");
  const take = (el, role, text) => {
    text = (text ?? "").replace(/\s+/g, " ").trim();
    if (!text || !hasPersian(text) || seen.has(el) || [...seen].some(s => s.contains(el))) return;
    seen.add(el);
    strings.push(text);
    const issues = lint(text, { role: el.dataset?.copyRole ?? role, terms, names, register, digits });
    found.push({ el, role, text, issues });
  };
  for (const [role, sel] of ROLE_OF) {
    for (const el of root.querySelectorAll(sel)) {
      if (visibleEl(el)) take(el, role, el.value && el.tagName === "INPUT" ? el.value : el.innerText ?? el.textContent);
    }
  }
  for (const el of root.querySelectorAll("[placeholder]")) {
    if (visibleEl(el) && hasPersian(el.placeholder)) {
      strings.push(el.placeholder);
      found.push({ el, role: "placeholder", text: el.placeholder, issues: lint(el.placeholder, { role: "placeholder", terms, names, register, digits }) });
    }
  }
  const mixed = glossary(terms ?? TERMS).check(strings);
  const shomaHits = strings.filter(s => SHOMA_RE.test(s)).length;
  const toHits = strings.filter(s => TO_RE.test(s)).length;
  const registerMix = shomaHits > 0 && toHits > 0 ? { shoma: shomaHits, to: toHits } : null;
  return Object.assign(found.filter(f => f.issues.length), { terms: mixed, registerMix, strings: strings.length });
}

export const squiggle = (color = "#e5484d") =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="6" height="4" viewBox="0 0 6 4"><path d="M0 3 Q1.5 0 3 2 T6 1" fill="none" stroke="${color}" stroke-width="1.1" stroke-linecap="round"/></svg>`)}`;

export function overlay(root = document.body, opts = {}) {
  const layer = document.createElement("div");
  const list = scan(root, opts);
  layer.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:2147483646";
  for (const f of list) {
    const r = document.createRange();
    r.selectNodeContents(f.el);
    const box = [...r.getClientRects()].filter(b => b.width)[0] ?? f.el.getBoundingClientRect();
    const sure = f.issues.some(i => i.sure);
    const u = document.createElement("span");
    u.title = f.issues.map(i => `${i.rule}: ${i.message}${i.suggest ? `\n→ ${i.suggest}` : ""}`).join("\n\n");
    u.style.cssText = `position:absolute;pointer-events:auto;left:${box.left + scrollX}px;top:${box.bottom + scrollY - 1}px;width:${box.width}px;height:4px;` +
      `background:url("${squiggle(sure ? "#e5484d" : "#f5a524")}") repeat-x 0 0/6px 4px`;
    layer.append(u);
  }
  document.body.append(layer);
  return { el: layer, findings: list, remove: () => layer.remove() };
}
