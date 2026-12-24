---
name: ux-writing-fa
description: >-
  Write, review, and lint Persian (فارسی) interface copy like a senior Persian UX writer:
  action-named buttons («ذخیره تغییرات»، never «تایید»/«ثبت»), calm fix-oriented errors,
  destructive confirmations without «آیا مطمئن هستید؟», outcome-first toasts, ZWNJ (نیم‌فاصله),
  Persian ی/ک and ۰–۹ digits, standard punctuation («»، ؟، …), natural non-bureaucratic tone,
  consistent register (شما/تو), style (معیار/محاوره‌ای), and glossary terms. Use whenever
  writing, editing, translating, or auditing Persian UI strings, microcopy, fa.json locales,
  or bilingual React/Vue/Svelte/HTML apps (بازنویسی متن فارسی، میکروکپی، نیم‌فاصله، پیام خطا).
---

# UX writing — فارسی (`ux-writing-fa`)

Most Persian interface copy is either translated word-for-word from English or copied from bureaucratic forms: the dialog asks «آیا مطمئن هستید؟» with «تایید» and «انصراف», the form yells «ورودی نامعتبر است!» under an email field, the toast says «عملیات با موفقیت انجام شد», verbs and enclitics miss their half-space (`می شود`, `گزینه ای`), Arabic `ي`/`ك` slip in, digits jump between `3` and `۳`, and one screen says «لاگین» while the next says «ورود».

This skill writes every Persian string from one rulebook: **به زبان آدم، کوتاه و دقیق بگویید چه اتفاقی می‌افتد — دکمه کار را نام می‌برد، خطا مشکل و راه‌حل را می‌گوید، تایید حذف اسم چیز را می‌آورد، و هر مفهوم در کل محصول فقط یک نام دارد.**

## On-demand references

Read these deeper playbooks only when the task calls for them:

- **Orthography, ZWNJ, digits, punctuation & BiDi/RTL:** [references/persian-orthography.md](./references/persian-orthography.md)
- **Before/after UI copy patterns (Auth/OTP, Checkout/تومان, Forms, Modals, Toasts, Empty states):** [references/copy-patterns-fa.md](./references/copy-patterns-fa.md)
- **Register (`شما`/`تو`), Style (`معیار`/`محاوره‌ای`), and Glossary equivalents:** [references/register-and-glossary.md](./references/register-and-glossary.md)

## The moments

| موقعیت | نقش متن | بودجه | سازنده |
| --- | --- | --- | --- |
| دکمه، لینک، منو یا تب | فعل/مصدر + مفعول: «ذخیره تغییرات»، «حذف پروژه»، «پرداخت ۲۴۰٬۰۰۰ تومان». لینک یعنی مقصد: «مطالعه راهنمای صورت‌حساب». «انصراف»، «بستن»، «بعدی»، «قبلی» و «تمام» به‌تنهایی مجازند | **۱ تا ۴ کلمه**، ≤ ۲۶ کاراکتر | `button(verb, object)` |
| عمل تخریبی و همیشگی | تیتر نام عمل و چیز را به‌صورت سوال می‌پرسد؛ بدنه پیامد را می‌گوید و ختم می‌شود به «این کار قابل بازگشت نیست.»؛ دکمه همان فعل را تکرار می‌کند؛ «انصراف» می‌ماند | تیتر ≤ ۸ کلمه، بدنه ≤ ۲ جمله | `confirm({ verb, thing, kind, consequence, who })` |
| عمل برگشت‌پذیر | بدون دیالوگ. کار را انجام دهید و اعلان با «واگرد» نشان دهید | اعلان ≤ ۶۴ کاراکتر، واگرد **۵ تا ۸ ثانیه** | `confirm({ …, undoable: true })` → `prefer: "undo"` |
| خطا | چه اتفاقی افتاد (ساده، گذشته، بدون سرزنش)، دلیل اگر کمک می‌کند، سپس راه‌حل. کد خطا در خط دوم و کمرنگ‌تر | **≤ ۲ جمله**، ≤ ۱۴۰ کاراکتر | `error({ what, why, fix, code })` |
| خطای فیلد | چه چیزی لازم است، همراه مثال: «ایمیل کامل را وارد کنید؛ مثلاً: ali@company.ir». هرگز «نامعتبر است» یا «این فیلد الزامی است» | ۱ جمله | `error({ fix })` |
| پایان یک کار | اول مفعول، بعد فعل گذشته: «آیدا از تیم طراحی حذف شد»، «دعوت‌نامه برای سارا ارسال شد». در صورت امکان با «واگرد» | ≤ ۱۰ کلمه، ۱ جمله | `toast({ verb, thing, where, undo })` |
| حالت خالی | اینجا چه چیزی قرار می‌گیرد، چرا به درد می‌خورد و ۱ دکمه برای ساخت اولین مورد | تیتر ≤ ۶ کلمه، بدنه ۱ تا ۲ جمله، **۱ دکمه اصلی** | `empty({ thing, purpose })` |
| نتیجه جستجو/فیلتر خالی | عبارتی که پیدا نشد داخل گیومه «…» و راه خروج | تیتر + ۱ جمله + «پاک کردن فیلترها» | `empty({ thing, query })` |
| در حال انجام | دقیق و صادقانه درباره پیشرفت: «در حال بارگذاری ۳ از ۱۲ فایل…» | ۱ خط | — |

## Core rules

- **نام کار را بنویسید، نه نام دکمه را.** «تایید»، «ثبت»، «اوکی»، «بله»، «ادامه» و «کلیک کنید» نمی‌گویند چه اتفاقی می‌افتد. بنویسید «حذف پروژه»، «ارسال دعوت‌نامه»، «ساخت حساب»، «ذخیره تغییرات».
- **هرگز «آیا مطمئن هستید؟».** سوال واقعی را بپرسید: «پروژه «نقشه راه فصل ۴» حذف شود؟»، پیامدش را بنویسید و روی دکمه بنویسید «حذف پروژه». اگر عمل برگشت‌پذیر است، دیالوگ نسازید و از «واگرد» استفاده کنید.
- **خطاها مشکل و راه‌حل را می‌گویند، بدون سرزنش.** هرگز «ورودی نامعتبر»، «خطایی رخ داد»، «چیز اشتباهی رخ داد»، «اوپس» یا `error.message` نمایش ندهید. حداکثر ۲ جمله، ≤ ۱۴۰ کاراکتر، بدون علامت تعجب (`!`).
- **اعلان‌ها (Toast) با مفعول شروع می‌شوند.** «فایل «گزارش» ذخیره شد» — نه «موفق!»، «انجام شد» یا «عملیات با موفقیت انجام شد».
- **یک مفهوم، یک نام.** در کل محصول یک واژه ثابت داشته باشید (`ux-writing-fa.json`): «ورود» (نه لاگین)، «ایمیل» (نه پست الکترونیکی)، «رمز عبور» (نه پسورد). هرگز **تومان** و **ریال** را در یک محصول قاطی نکنید.
- **فارسی معیار و طبیعی، نه اداری و نه گرته‌برداری.** «شد» نه «گردید»، «است» نه «می‌باشد»، «کنید» نه «نمایید»، «برای» نه «به‌منظور»/«جهت». لحن معیار و محاوره‌ای («می‌شود» و «می‌شه») را در یک محصول مخلوط نکنید.
- **نیم‌فاصله (ZWNJ) و رسم‌الخط فارسی.** پیشوند `می‌`/`نمی‌`، پسوند `ها`/`تر`/`ترین` بعد از حروف متصل، پسوند نکره و فعل بعد از های غیرملفوظ (`پروژه‌ای`، `گزینه‌ای`، `داده‌اید`)، و ترکیب‌هایی مانند `به‌روزرسانی`، `پیش‌نمایش`، `به‌صورت`، `یک‌بارمصرف`. فقط حروف فارسی `ی`/`ک` (بدون `ي`/`ك` عربی یا فاصله صفرعرض `\u200b`).
- **نشانه‌گذاری و ارقام فارسی.** گیومه `«…»`، ویرگول `،`، نقطه‌ویرگول `؛`، علامت سوال `؟`، سه‌نقطه `…`؛ بدون فاصله قبل از نشانه. ارقام فارسی (`۰–۹`) در متن UI، اما URL، ایمیل، مسیر فایل و کدهای فنی (`GA4`, `v2.23`, `HTTP 404`, `WebP`) دست‌نخورده می‌مانند.
- **لحن ثابت (`شما` یا `تو`) و صفر «لطفاً» در کنترل‌ها.** روی یک صفحه یا در کل محصول `شما` و `تو` را مخلوط نکنید.
- **جمع فارسی بدون `(ها)` و مفرد بعد از عدد.** «۳ فایل»، نه «۳ فایل‌ها» و نه «فایل(ها)». از `plural(n, { one: "فایل", zero: "فایلی نیست" })` استفاده کنید.
- **فیلدهای ایرانی و RTL.** شماره موبایل (`۰۹۱۲۳۴۵۶۷۸۹`)، ایمیل، کد ملی، شماره شبا و URL در ورودی `dir="ltr"` می‌گیرند؛ در متن فارسی، عبارت‌های انگلیسی/لینک‌ها را با `<bdi>` بپوشانید تا جهت نقطه‌گذاری به‌هم نریزد.
- **Placeholders مثال نشان می‌دهند، labels توضیح می‌دهند.** داخل placeholder بنویسید `مثلاً: ali@company.ir`، نه «لطفاً ایمیل خود را وارد کنید».

## Workflow

### 1. متن‌های مشکل‌دار را پیدا کنید

```bash
node <this-skill>/scripts/check-ux-writing-fa.mjs app components lib
```

این اسکریپت فایل‌های JSX/TSX, JS/TS, Vue, Svelte, Astro, HTML (شامل شرط‌های دوزبانه `isFa ? … : …`, `lang === 'fa' ? … : …`, `dir === 'rtl' ? … : …`، کلیدهای `fa: '…'`، پراپ‌های UI و فراخوانی‌های `toast.*`/`setError`) و فایل‌های JSON فارسی (`fa.json`, `fa-IR.json`, `locales/fa/*.json`) را با شماره خط دقیق بررسی می‌کند و رشته‌های غیرفارسی را نادیده می‌گیرد.

### 2. واژه‌نامه و سیاست لحن را یک‌بار تنظیم کنید

`ux-writing-fa.json` را در ریشه پروژه بسازید (از [examples/ux-writing-fa.json](./examples/ux-writing-fa.json) شروع کنید): اصطلاح‌های مصوب (`terms`)، خطاب (`register`: `"shoma"` یا `"to"`), سبک (`style`: `"standard"` یا `"colloquial"`), ارقام (`digits`: `"fa"` یا `"latn"`), نام‌های برند محافظت‌شده (`names`) و پوشه‌های نادیده‌گرفته‌شده (`ignore`).

### 3. با سازنده‌ها و اصلاح‌گر بازنویسی کنید

فایل [scripts/ux-writing-fa.js](./scripts/ux-writing-fa.js) یک ماژول ES بدون وابستگی است:

```js
import {
  confirm, error, empty, toast, button, plural,
  indefinite, pluralizeNoun, fix, lint, TERMS,
} from "./scripts/ux-writing-fa.js";

confirm({ verb: "حذف", thing: "نقشه راه فصل ۴", kind: "پروژه", consequence: "۱۲ صفحه و ۳۸ دیدگاه آن", who: "همه اعضای تیم" });
// { title: "پروژه «نقشه راه فصل ۴» حذف شود؟", body: "این کار ۱۲ صفحه و ۳۸ دیدگاه آن را برای همه اعضای تیم برای همیشه حذف می‌کند. این کار قابل بازگشت نیست.", confirm: "حذف پروژه", cancel: "انصراف", tone: "destructive" }

confirm({ verb: "بایگانی", thing: "نقشه راه فصل ۴", undoable: true });
// { prefer: "undo", toast: { message: "«نقشه راه فصل ۴» بایگانی شد", action: "واگرد", tone: "success" } }

error({ what: "کارت شما پذیرفته نشد", fix: "کارت دیگری را امتحان کنید یا با بانک تماس بگیرید", code: 402 });
// { message: "کارت شما پذیرفته نشد. کارت دیگری را امتحان کنید یا با بانک تماس بگیرید.", detail: "کد خطا ۴۰۲", tone: "error" }

empty({ thing: "پروژه", purpose: "پروژه‌ها کارها، اسناد و فایل‌های تیم را یک‌جا نگه می‌دارند" });
// { title: "هنوز پروژه‌ای ندارید", body: "پروژه‌ها کارها، اسناد و فایل‌های تیم را یک‌جا نگه می‌دارند.", action: "ساخت پروژه" }

toast({ verb: "حذف", thing: "آیدا", where: "از تیم طراحی", undo: true });
// { message: "آیدا از تیم طراحی حذف شد", action: "واگرد", tone: "success" }

plural(3, { one: "فایل", zero: "فایلی نیست" });           // "۳ فایل"
indefinite("پروژه");                                       // "پروژه‌ای"
pluralizeNoun("پروژه");                                    // "پروژه‌ها"
button("حذف", "پروژه");                                    // "حذف پروژه"
fix("لطفاً 3 فایل ها را برای لاگین بررسی نمایید...", { terms: TERMS });
// "۳ فایل‌ها را برای ورود بررسی کنید…"
```

### 4. صفحه زنده را بررسی کنید

در کنسول مرورگر روی صفحه فارسی:

```js
const { scan, overlay } = await import("/src/lib/ux-writing-fa.js");
scan(document.body);
overlay(document.body);
```

### 5. بازبینی نهایی

- هر صفحه را با صدای بلند از بالا به پایین بخوانید.
- همه دیالوگ‌های حذف نام چیز را در تیتر و تکرار فعل را روی دکمه دارند و هیچ‌کدام «آیا مطمئن هستید؟» نمی‌گویند.
- هیچ خطایی `error.message` یا عبارت‌های مبهم مثل «خطایی رخ داد» نشان نمی‌دهد.
- `check-ux-writing-fa.mjs --check` بدون یافته `✗` (یا با توضیح موارد `?`) پاس می‌شود.
- اعلام کنید چه بخش‌هایی بررسی نشده‌اند (ایمیل‌ها، پیامک‌ها، پیام‌های سمت سرور، رشته‌های پویای رانتایم).

## Runtime reference

```
lint(text, { role, terms, names, register, style, digits, context }) → [{ rule, sure, message, at, len, suggest? }]
  role       button | title | label | error | toast | empty | placeholder | tooltip | body (default)
  terms      your glossary { "ورود": ["لاگین", "لاگ‌این"] } (default check uses TERMS in scanner)
  names      brand/domain tokens kept untouched by all transforms & glossary checks
  register   "shoma" | "to" (optional)
  style      "standard" | "colloquial" (optional)
  digits     "fa" (default) | "latn"
  context    { verb, thing, kind }
  rules      vague-button · vague-link · vague-toast · are-you-sure · generic-error · blame · no-fix · exclamation
             please · bureaucratic · colloquial · zwnj · persian-chars · digits · punctuation · terms · numerals
             register · inclusive · device-verb · front-load · placeholder · plural · length
fix(text, { role, terms, names, style, digits }) → string
button(verb, object) → "حذف پروژه"
confirm({ verb, thing, kind, consequence, who, undoable }) → { title, body, confirm, cancel, tone } | { prefer: "undo", toast }
error({ what, why, fix, code }) → { message, detail?, tone }
empty({ thing, things, purpose, query, action }) → { title, body, action }
toast({ verb, thing, where, undo }) → { message, action?, tone }
plural(n, { one, other, zero }, locale = "fa-IR") → "۳ فایل"
indefinite(noun) → "پروژه‌ای" | "ویدیویی" | "فایلی"
pluralizeNoun(noun) → "پروژه‌ها" | "کارها"
persianChars(text, names) · zwnj(text, names) · persianDigits(text, names) · punctuation(text, names) · numerals(text, names)
deBureaucratic(text, names) · deColloquial(text, names) · dropPlease(text) · frontLoad(text) · inclusive(text, names) · readability(text)
glossary(terms) → { find(text, names), replace(text, names), check(strings, names) → [{ word, variants }] }
scan(root, opts) · overlay(root, opts) · squiggle(color)
constants   LIMITS · TONE · TERMS
```

## Checker reference

```
node scripts/check-ux-writing-fa.mjs [dirs…] [options]
  --only <rules>   comma separated: vague, are-you-sure, errors, please, bureaucratic, style,
                   zwnj, typography, terms, numerals, register, inclusive, plural, tone
  --config <path>  explicit path to ux-writing-fa.json (auto-discovered upward by default)
  --json           machine-readable output (includes findings, terms, registerMix)
  --check          exit 1 when there are ✗ findings (CI, pre-commit)
  --all            list every ? finding instead of folding them per file
```

## Source & attribution

Inspired by and adapted for Persian (فارسی) from the original English [`ux-writing` skill](https://github.com/batuhankarasakal/Skills/tree/main/skills/ux-writing) by Batuhan Karasakal (MIT License).
