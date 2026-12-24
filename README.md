# ux-writing-fa

Persian (**فارسی**) UX writing agent skill — a zero-dependency copy linter, safe auto-fixer, Persian morphology helpers, copy builders, DOM scanner/overlay, source checker, and Persian UX reference playbooks.

> **Source & attribution**: Inspired by and adapted for Persian from the original English [`ux-writing` skill](https://github.com/batuhankarasakal/Skills/tree/main/skills/ux-writing) in [`batuhankarasakal/Skills`](https://github.com/batuhankarasakal/Skills) by **Batuhan Karasakal** (MIT License).

## What makes it Persian-native

| Area | Avoid | Standard |
| --- | --- | --- |
| Buttons & links | `تایید`، `ثبت`، `اوکی`، `کلیک کنید` | `حذف پروژه`، `ذخیره تغییرات`، `مطالعه راهنما` |
| Destructive confirmation | `آیا مطمئن هستید؟` | `پروژه «نقشه راه فصل ۴» حذف شود؟` + `این کار قابل بازگشت نیست.` (or `واگرد` toast if reversible) |
| Errors | `خطایی رخ داد!`، `ورودی نامعتبر`، `این فیلد الزامی است` | `کارت شما پذیرفته نشد. کارت دیگری امتحان کنید.` + `کد خطا ۴۰۲` on a secondary line |
| Toasts | `عملیات با موفقیت انجام شد` | `آیدا از تیم طراحی حذف شد` (+ `واگرد`) |
| ZWNJ (نیم‌فاصله) | `می شود`، `فایل ها`، `گزینه ای`، `به روز رسانی` | `می‌شود`، `فایل‌ها`، `گزینه‌ای`، `به‌روزرسانی` (without splitting `میز`، `میدان`، `تنها`، or `ثبت نام کاربری`) |
| Persian characters | Arabic `ي` / `ك` / `ـ` / invisible `\u200b` | Standard Persian `ی` / `ک` and clean Unicode |
| Persian digits | `3 فایل` in UI copy | `۳ فایل` (protects URLs, emails, paths, brand `names`, and tokens like `GA4`, `v2.23`, `WebP`) |
| Punctuation | `...`، `?`، `,`، `;`، `"پروژه"`، `سلام ،` | `…`، `؟`، `،`، `؛`، `«پروژه»`، `سلام،` |
| Natural tone & style | `گردید`، `می‌باشد`، `نمایید` or mixing `می‌شود`/`می‌شه` | `شد`، `است`، `کنید` with consistent `standard`/`colloquial` style |
| Plurals & morphology | `انتخاب عکس(ها)`، `۳ فایل‌ها`، `پروژهی` | `انتخاب عکس`، `۳ فایل`، `پروژه‌ای`، `پروژه‌ها` |
| Terminology, register & currency | Mixing `لاگین`/`ورود`, `تو`/`شما`, or `تومان`/`ریال` | Canonical glossary in `ux-writing-fa.json` + cross-file consistency checks |

## Install

Using the skills CLI:

```bash
npx skills add emadbagheri96/ux-writing-fa
```

Or copy the skill directory into your project:

```text
.agents/skills/ux-writing-fa/
  SKILL.md
  agents/openai.yaml
  examples/ux-writing-fa.json
  references/
    persian-orthography.md
    copy-patterns-fa.md
    register-and-glossary.md
  scripts/
    ux-writing-fa.js
    check-ux-writing-fa.mjs
```

## Source checker CLI

Scans JSX/TSX, JS/TS, Vue, Svelte, Astro, HTML (including bilingual ternaries like `isFa ? '…' : '…'` / `lang === 'fa' ? '…' : '…'`, `fa: '…'` fields, UI props, and `toast.*`/`setError` calls), and Persian locale JSONs (`fa.json`, `fa-IR.json`, `locales/fa/*.json`) with exact line numbers. Strings without Persian script are automatically skipped so bilingual repositories produce zero English noise.

```bash
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib --check
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib --only zwnj,terms,plural
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib --config ux-writing-fa.json --json
```

Start your glossary by copying `skills/ux-writing-fa/examples/ux-writing-fa.json` to `ux-writing-fa.json` at the repo root.

## Runtime API (`ux-writing-fa.js`)

Zero dependencies — works in Node, browsers, and CI:

```js
import {
  lint, fix, button, confirm, error, empty, toast, plural,
  indefinite, pluralizeNoun, zwnj, persianChars, persianDigits,
  punctuation, deBureaucratic, deColloquial, glossary, readability,
  scan, overlay, TERMS,
} from "./skills/ux-writing-fa/scripts/ux-writing-fa.js";

confirm({
  verb: "حذف",
  thing: "نقشه راه فصل ۴",
  kind: "پروژه",
  consequence: "۱۲ صفحه و ۳۸ دیدگاه آن",
  who: "همه اعضای تیم",
});
// {
//   title: "پروژه «نقشه راه فصل ۴» حذف شود؟",
//   body: "این کار ۱۲ صفحه و ۳۸ دیدگاه آن را برای همه اعضای تیم برای همیشه حذف می‌کند. این کار قابل بازگشت نیست.",
//   confirm: "حذف پروژه",
//   cancel: "انصراف",
//   tone: "destructive"
// }

empty({ thing: "پروژه", purpose: "پروژه‌ها کارها، اسناد و فایل‌های تیم را یک‌جا نگه می‌دارند" });
// {
//   title: "هنوز پروژه‌ای ندارید",
//   body: "پروژه‌ها کارها، اسناد و فایل‌های تیم را یک‌جا نگه می‌دارند.",
//   action: "ساخت پروژه"
// }

plural(3, { one: "فایل", zero: "فایلی نیست" }); // "۳ فایل"
fix("لطفاً 3 فایل ها را برای لاگین بررسی نمایید...", { terms: TERMS });
// "۳ فایل‌ها را برای ورود بررسی کنید…"
```

## Tests

```bash
npm test
# or
node --test test.mjs
```

## License

MIT License — see [LICENSE](LICENSE).

Inspired by and adapted from [`batuhankarasakal/Skills` (`skills/ux-writing`)](https://github.com/batuhankarasakal/Skills/tree/main/skills/ux-writing), Copyright (c) 2026 Batuhan Karasakal (MIT License).
