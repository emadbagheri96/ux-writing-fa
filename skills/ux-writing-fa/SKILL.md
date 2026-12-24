---
name: ux-writing-fa
description: >-
  Write and review Persian (فارسی) interface copy like a senior Persian content designer — buttons that name the action and object («حذف پروژه»، «ذخیره تغییرات»، never «تایید»، «ثبت»، «اوکی» or «کلیک کنید»), calm non-blaming errors in two sentences or fewer that say what happened and how to fix it (never «خطایی رخ داد»، «ورودی نامعتبر»، «خطای ۴۰۲» or raw error.message), destructive confirmations that name the thing and repeat the action with no «آیا مطمئن هستید؟» ever (and «واگرد» toast instead when reversible), forward-pointing empty states, outcome-first toasts («آیدا از تیم طراحی حذف شد»، never «عملیات با موفقیت انجام شد»), one name per concept in a glossary (ورود یا لاگین، ایمیل یا پست الکترونیکی — never both), proper Persian typography (ZWNJ/نیم‌فاصله، Persian ی/ک، Persian numerals ۰–۹، guillemets «»، Persian comma «،»، question mark «؟»، ellipsis «…»), natural modern Persian without bureaucratic prose (شد نه گردید، است نه می‌باشد، کنید نه نمایید، برای نه جهت), zero «لطفاً» in controls, consistent register (شما یا تو — never mixed), and real Persian plurals (no «عکس(ها)» and singular noun after numbers like «۳ فایل»). Ships a zero-dependency linter/builder (ux-writing-fa.js) and a source checker (check-ux-writing-fa.mjs) for JSX/TSX, Vue, Svelte, HTML, bilingual ternaries (isFa ? … : …), and Persian locale JSONs. Use when writing, editing, or reviewing any Persian user-facing string — buttons, links, dialogs, form errors, validation messages, toasts, empty states, placeholders, settings, menus, tooltips, fa.json or fa fields.
---

# UX writing — فارسی (`ux-writing-fa`)

Most Persian interface copy is either translated word-for-word from English or copied from bureaucratic forms: the dialog asks «آیا مطمئن هستید؟» with «تایید» and «انصراف», the form yells «ورودی نامعتبر است!» under an email field, the toast says «عملیات با موفقیت انجام شد», half the verbs miss their half-space (`می شود` instead of `می‌شود`), Arabic `ي`/`ك` slip in, digits jump between `3` and `۳`, and one screen says «لاگین» while the next says «ورود».

This skill writes every Persian string from the same rulebook: **به زبان آدم، کوتاه و دقیق بگویید چه اتفاقی می‌افتد — دکمه کار را نام می‌برد، خطا مشکل و راه‌حل را می‌گوید، تایید حذف اسم چیز را می‌آورد، و هر مفهوم در کل محصول فقط یک نام دارد.**

## The moments

| موقعیت | نقش متن | بودجه | سازنده |
| --- | --- | --- | --- |
| دکمه، لینک، منو یا تب | فعل/مصدر + مفعول: «ذخیره تغییرات»، «حذف پروژه»، «پرداخت ۲۴۰ تومان». لینک یعنی مقصد: «مطالعه راهنمای صورت‌حساب». «انصراف»، «بستن»، «بعدی»، «قبلی» و «تمام» به‌تنهایی مجازند | **۱ تا ۴ کلمه**، ≤ ۲۶ کاراکتر | `button(verb, object)` |
| عمل تخریبی و همیشگی | تیتر نام عمل و چیز را به‌صورت سوال می‌پرسد؛ بدنه پیامد را می‌گوید و ختم می‌شود به «این کار قابل بازگشت نیست.»؛ دکمه همان فعل را تکرار می‌کند؛ «انصراف» می‌ماند | تیتر ≤ ۸ کلمه، بدنه ≤ ۲ جمله | `confirm({ verb, thing, kind, consequence, who })` |
| عمل برگشت‌پذیر | بدون دیالوگ. کار را انجام دهید و نوتیفیکیشن با «واگرد» نشان دهید | اعلان ≤ ۶۴ کاراکتر، واگرد **۵ تا ۸ ثانیه** | `confirm({ …, undoable: true })` → `prefer: "undo"` |
| خطا | چه اتفاقی افتاد (ساده، گذشته، بدون سرزنش)، دلیل اگر کمک می‌کند، سپس راه‌حل. کد خطا در خط دوم و کمرنگ‌تر | **≤ ۲ جمله**، ≤ ۱۴۰ کاراکتر | `error({ what, why, fix, code })` |
| خطای فیلد | چه چیزی لازم است، همراه مثال: «ایمیل کامل را وارد کنید؛ مثلاً: ali@company.ir». هرگز «نامعتبر است» | ۱ جمله | `error({ fix })` |
| پایان یک کار | اول مفعول، بعد فعل گذشته: «آیدا از تیم طراحی حذف شد»، «دعوت‌نامه برای سارا ارسال شد». در صورت امکان با «واگرد» | ≤ ۱۰ کلمه، ۱ جمله | `toast({ verb, thing, where, undo })` |
| حالت خالی | اینجا چه چیزی قرار می‌گیرد، چرا به درد می‌خورد و ۱ دکمه برای ساخت اولین مورد | تیتر ≤ ۶ کلمه، بدنه ۱ تا ۲ جمله، **۱ دکمه اصلی** | `empty({ thing, purpose })` |
| نتیجه جستجو/فیلتر خالی | عبارتی که پیدا نشد داخل گیومه «…» و راه خروج | تیتر + ۱ جمله + «پاک کردن فیلترها» | `empty({ things, query })` |
| در حال انجام | دقیق و صادقانه درباره پیشرفت: «در حال بارگذاری ۳ از ۱۲ فایل…» | ۱ خط | — |

## The numbers, and why

- **دکمه‌ها: ۱ تا ۴ کلمه، حداکثر ۲۶ کاراکتر.** دکمه باید در یک نگاه خوانده شود و در حالت RTL و موبایل نشکند.
- **خطاها: حداکثر ۲ جمله، حداکثر ۱۴۰ کاراکتر.** جمله اول می‌گوید چه شد، جمله دوم می‌گوید چه کار کنید. جمله سوم معمولاً عذرخواهی اضافه یا جزئیات فنی است.
- **جملات: زیر ۲۰ کلمه.** در حالت خطا و استرس، خواندن جمله طولانی سخت‌تر می‌شود.
- **دو کلمه اول بار معنا را می‌کشند.** «حذف پروژه»، نه «عملیات حذف پروژه»؛ «۳ دعوت‌نامه در انتظار»، نه «در حال حاضر سه دعوت‌نامه وجود دارد…».
- **اعداد به‌صورت رقم فارسی (`۰–۹`).** «۳ فایل»، نه «سه فایل». «یک» در عبارت‌های طبیعی («یک گام دیگر»، «هیچ‌کس») می‌تواند کلمه بماند.
- **حداکثر یک علامت تعجب (`!`) در هر صفحه، آن هم فقط برای موفقیت.** هرگز در خطا، هشدار یا دیالوگ تخریبی.
- **صفر «لطفاً» در دکمه‌ها و برچسب‌ها.** دکمه دستور/عمل است، نه خواهش. در پیام‌های خطای روتین هم حذفش کنید؛ فقط وقتی از کاربر لطفی می‌خواهید («لطفاً تا پایان انتقال، این صفحه را باز نگه دارید») نگهش دارید.

## The style

- **نام کار را بنویسید، نه نام دکمه را.** «تایید»، «ثبت»، «اوکی»، «بله»، «ادامه» و «کلیک کنید» نمی‌گویند چه اتفاقی می‌افتد. بنویسید «حذف پروژه»، «ارسال دعوت‌نامه»، «ساخت حساب»، «ذخیره تغییرات».
- **هرگز «آیا مطمئن هستید؟».** این سوال فقط تردید می‌سازد. سوال واقعی را بپرسید: «پروژه «نقشه راه فصل ۴» حذف شود؟»، پیامدش را بنویسید و روی دکمه بنویسید «حذف پروژه». اگر عمل برگشت‌پذیر است، دیالوگ نسازید و از «واگرد» استفاده کنید.
- **خطاها مشکل و راه‌حل را می‌گویند، بدون سرزنش.** به‌جای «ورودی نامعتبر»، «خطایی رخ داد»، «اوپس» یا نمایش `error.message` بنویسید: «کارت شما پذیرفته نشد. کارت دیگری را امتحان کنید یا با بانک تماس بگیرید.» از واژه‌های سرزنشگر («نامعتبر»، «اشتباه»، «شما باید»، «یادتان رفت») دوری کنید.
- **حالت‌های خالی به جلو اشاره می‌کنند.** بنویسید اینجا چه قرار می‌گیرد و یک دکمه برای شروع بدهید. هرگز «داده‌ای وجود ندارد» یا صفحه خالی رها نکنید.
- **اعلان‌ها (Toast) با مفعول شروع می‌شوند.** «فایل «گزارش» ذخیره شد» — نه «موفق!»، «انجام شد» یا «عملیات با موفقیت انجام شد».
- **یک مفهوم، یک نام.** در کل محصول یک واژه ثابت داشته باشید (`ux-writing-fa.json`): «ورود» (نه لاگین/لاگ‌این)، «خروج» (نه لاگ‌اوت)، «ایمیل» (نه پست الکترونیکی/ای‌میل)، «رمز عبور» (نه پسورد/کلمه عبور)، «حساب کاربری» (نه اکانت)، «جستجو» (نه سرچ). تفاوت فعل‌ها را نگه دارید: **حذف** (همیشگی)، **برداشتن** (خروج از یک فهرست/تیم)، **بایگانی** (پنهان و قابل بازیابی).
- **فارسی معیار و طبیعی، نه اداری.** «شد» نه «گردید»، «است» نه «می‌باشد»، «نیست» نه «نمی‌باشد»، «کنید» نه «نمایید»، «کرد» نه «نمود»، «برای» نه «به‌منظور»/«جهت»، «دوباره» نه «مجدداً».
- **نیم‌فاصله (ZWNJ) و رسم‌الخط فارسی.** پیشوند `می‌`/`نمی‌`، پسوند `ها`/`های`/`تر`/`ترین`، صفت‌های مفعولی (`ذخیره‌شده`) و ترکیب‌هایی مانند `به‌صورت`، `به‌روز`، `یک‌بارمصرف` با نیم‌فاصله نوشته می‌شوند. فقط از حروف فارسی `ی` و `ک` (نه `ي` و `ك` عربی) استفاده کنید.
- **نشانه‌گذاری فارسی.** گیومه `«…»` به‌جای `"…"`, ویرگول فارسی `،`، علامت سوال فارسی `؟`، سه‌نقطه واقعی `…` به‌جای `...`.
- **ارقام فارسی (`۰–۹`)** در متن رابط کاربری؛ اما آدرس اینترنتی، ایمیل، مسیر فایل و کدهای فنی (`GA4`, `v2.23`, `HTTP 404`, `WebP`) دست‌نخورده می‌مانند.
- **لحن ثابت در خطاب (`شما` یا `تو`).** در یک محصول یا همه جا «شما» بگویید یا همه جا «تو» — هیچ‌وقت روی یک صفحه یا در یک محصول قاطی‌شان نکنید.
- **جمع فارسی بدون `(ها)` و مفرد بعد از عدد.** هرگز «عکس(ها)» یا «فایل(ها)» ننویسید؛ و بعد از عدد اسم **مفرد** می‌آید: «۳ فایل»، نه «۳ فایل‌ها». از `plural(n, { one: "فایل", zero: "فایلی نیست" })` استفاده کنید.
- **فعل بی‌طرف نسبت به دستگاه.** به‌جای «کلیک کنید» یا «لمس کنید»، وقتی هر دو دستگاه ممکن است بنویسید «انتخاب کنید» یا نام دکمه را بیاورید.
- **زبان فراگیر و بی‌توهین.** «فهرست مجاز/مسدود» (نه لیست سفید/سیاه)، «اصلی/فرعی» (نه مستر/اسلیو)، «داده نمونه» (نه داده ساختگی). کلمات تحقیرکننده مثل «به‌سادگی»، «فقط کافیه»، «واضح است» را حذف کنید: برای کسی که گیر کرده، این‌ها آزاردهنده‌اند.
- **Placeholders مثال نشان می‌دهند، labels توضیح می‌دهند.** داخل placeholder بنویسید `مثلاً: ali@company.ir`، نه «لطفاً ایمیل خود را وارد کنید».

### جدول لحن در لحظه‌های مختلف

| موقعیت | لحن | مثال |
| --- | --- | --- |
| موفقیت | گرم و کوتاه؛ حداکثر یک `!` | «دعوت‌نامه برای سارا ارسال شد» |
| روتین | خنثی و روشن | «ذخیره تغییرات» |
| در حال انجام | دقیق و صادقانه | «در حال بارگذاری ۳ از ۱۲ فایل…» |
| خطا | آرام و مشخص؛ بدون شوخی و بدون `!` | «ارتباط با دستیار برقرار نشد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.» |
| تخریبی | جدی و دقیق؛ با نام چیز | «پروژه «نقشه راه فصل ۴» حذف شود؟» |
| شروع کار | مشوق؛ یک ایده در هر صفحه | «اولین پروژه خود را بسازید» |

## Workflow

### 1. متن‌های مشکل‌دار را پیدا کنید

```bash
node <this-skill>/scripts/check-ux-writing-fa.mjs app components lib
```

این اسکریپت فایل‌های JSX/TSX, Vue, Svelte, Astro, HTML (شامل شرط‌های دوزبانه `isFa ? '...' : '...'` و کلیدهای `fa: '...'`) و فایل‌های JSON فارسی (`fa.json`, `fa-IR.json`, `locales/fa/*.json`) را می‌خواند و فقط رشته‌های فارسی را بررسی می‌کند تا نویز انگلیسی صفر باشد.

### 2. واژه‌نامه را یک‌بار بنویسید

`ux-writing-fa.json` را در ریشه پروژه بسازید (از `examples/ux-writing-fa.json` شروع کنید): اصطلاح‌های مصوب، `register` (`"shoma"` یا `"to"`), `digits` (`"fa"` یا `"latn"`), نام‌های برند و پوشه‌های نادیده‌گرفته‌شده (`ignore`). در `AGENTS.md` به آن ارجاع دهید.

### 3. با سازنده‌ها بازنویسی کنید

فایل `scripts/ux-writing-fa.js` یک ماژول ES بدون وابستگی است:

```js
import { confirm, error, empty, toast, button, plural, fix, lint, TERMS } from "./lib/ux-writing-fa.js";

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

plural(3, { one: "فایل", zero: "فایلی نیست" }); // "۳ فایل"
button("حذف", "پروژه");                          // "حذف پروژه"
fix("لطفاً 3 فایل ها را بررسی نمایید...", { terms: TERMS }); // "۳ فایل‌ها را بررسی کنید…"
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
- `check-ux-writing-fa.mjs` بدون یافته `✗` یا با توضیح موارد باقی‌مانده `?` اجرا می‌شود.
- اعلام کنید چه بخش‌هایی بررسی نشده‌اند (ایمیل‌ها، پیام‌های سمت سرور، رشته‌های پویای رانتایم).

## Edge cases

- **RTL و ترکیب با انگلیسی.** نام‌های برند، کدها و مسیرها (`Google Calendar`, `https://…`, `GA4`) در کنار متن فارسی بدون تغییر رقم و با فاصله استاندارد نوشته می‌شوند؛ برای جلوگیری از بهم‌ریختگی جهت در نمایش، از `<bdi>` یا `dir="ltr"` روی کدها/لینک‌ها استفاده کنید.
- **متون حقوقی، بانکی و قراردادها.** پوشه‌های حقوقی را در `ignore` بگذارید و به‌جای بازنویسی خودکار، فقط علامت‌گذاری کنید.
- **کلمات دارای نیم‌فاصله واقعی در برابر کلمات پیوسته.** قواعد `zwnj()` فقط جاهایی را اصلاح می‌کنند که فاصله اشتباه وجود دارد (`می شود` → `می‌شود`) و کلمات پیوسته‌ای مانند `میز`، `میدان`، `تنها` یا `انتها` را نمی‌شکنند.
- **محصولات با لحن «تو».** اگر برند شما صمیمی است، در `ux-writing-fa.json` مقدار `"register": "to"` بگذارید تا چک‌کننده استفاده ناخواسته از «شما» را علامت بزند.
- **اعداد در شناسه‌ها و ورژن‌ها.** کدهای سفارش، شماره‌تلفن یا نسخه‌های نرم‌افزار (`v2.23.0`) با ارقام لاتین یا طبق سیاست محصول دست‌نخورده می‌مانند.

## Runtime reference

```
lint(text, { role, terms, names, register, digits, context }) → [{ rule, sure, message, at, len, suggest? }]
  role       button | title | label | error | toast | empty | placeholder | tooltip | body (default)
  terms      your glossary { "ورود": ["لاگین", "لاگ‌این"] } (default check uses TERMS in scanner)
  names      words/brands kept untouched
  register   "shoma" | "to" (optional)
  digits     "fa" (default) | "latn"
  context    { verb, thing, kind }
  rules      vague-button · vague-link · vague-toast · are-you-sure · generic-error · blame · no-fix · exclamation
             please · bureaucratic · zwnj · persian-chars · digits · punctuation · terms · numerals · register
             inclusive · device-verb · front-load · placeholder · plural · length
fix(text, { role, terms, names, digits }) → string
button(verb, object) → "حذف پروژه"
confirm({ verb, thing, kind, consequence, who, undoable }) → { title, body, confirm, cancel, tone } | { prefer: "undo", toast }
error({ what, why, fix, code }) → { message, detail?, tone }
empty({ thing, things, purpose, query, action }) → { title, body, action }
toast({ verb, thing, where, undo }) → { message, action?, tone }
plural(n, { one, other, zero }, locale = "fa-IR") → "۳ فایل"
persianChars(text) · zwnj(text) · persianDigits(text) · punctuation(text) · numerals(text)
deBureaucratic(text) · dropPlease(text) · frontLoad(text) · inclusive(text) · readability(text)
glossary(terms) → { find(text), replace(text), check(strings) → [{ word, variants }] }
scan(root, opts) · overlay(root, opts) · squiggle(color)
constants   LIMITS · TONE · TERMS
```

## Checker reference

```
node scripts/check-ux-writing-fa.mjs [dirs…] [options]
  --only <rules>   comma separated: vague, are-you-sure, errors, please, bureaucratic, zwnj,
                   typography, terms, numerals, register, inclusive, plural, tone
  --json           machine-readable output
  --check          exit 1 when there are ✗ findings (CI, pre-commit)
  --all            list every ? finding instead of folding them per file
```

Reads JSX/TSX, JS/TS, Vue, Svelte, Astro, HTML (including `isFa ? '…' : '…'` ternaries and `fa: '…'` fields), and Persian locale JSONs (`fa.json`, `fa-IR.json`, `locales/fa/*.json`). Automatically skips strings without Persian script (`[\u0600-\u06FF]`) so bilingual repositories produce zero English noise.

## Source & attribution

Inspired by and adapted for Persian (فارسی) from the original English [`ux-writing` skill](https://github.com/batuhankarasakal/Skills/tree/main/skills/ux-writing) by Batuhan Karasakal (MIT License).
