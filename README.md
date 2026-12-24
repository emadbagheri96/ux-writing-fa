# ux-writing-fa

Persian (**فارسی**) UX writing agent skill — a zero-dependency copy linter, safe auto-fixer, copy builders, DOM scanner/overlay, and source checker built natively for Persian interfaces.

> **Source & attribution**: Inspired by and adapted for Persian from the original English [`ux-writing` skill](https://github.com/batuhankarasakal/Skills/tree/main/skills/ux-writing) in [`batuhankarasakal/Skills`](https://github.com/batuhankarasakal/Skills) by **Batuhan Karasakal** (MIT License).

## What makes it Persian-native

| Area | Avoid | Standard |
| --- | --- | --- |
| Buttons & links | `تایید`، `ثبت`، `اوکی`، `کلیک کنید` | `حذف پروژه`، `ذخیره تغییرات`، `مطالعه راهنما` |
| Destructive confirmation | `آیا مطمئن هستید؟` | `پروژه «نقشه راه فصل ۴» حذف شود؟` + `این کار قابل بازگشت نیست.` (or `واگرد` toast if reversible) |
| Errors | `خطایی رخ داد!`، `ورودی نامعتبر`، raw `error.message` | `کارت شما پذیرفته نشد. کارت دیگری امتحان کنید.` + `کد خطا ۴۰۲` on a secondary line |
| Toasts | `عملیات با موفقیت انجام شد` | `آیدا از تیم طراحی حذف شد` (+ `واگرد`) |
| ZWNJ (نیم‌فاصله) | `می شود`، `فایل ها`، `به صورت` | `می‌شود`، `فایل‌ها`، `به‌صورت` (without splitting joined words like `میز`, `میدان`, `تنها`, or `ثبت نام کاربری`) |
| Persian characters | Arabic `ي` / `ك` | Standard Persian `ی` / `ک` |
| Persian digits | `3 فایل` in UI copy | `۳ فایل` (protects URLs, emails, paths, and tokens like `GA4`, `v2.23`, `WebP`) |
| Punctuation | `...`، `?`، `,`، `"پروژه"` | `…`، `؟`، `،`، `«پروژه»` |
| Natural tone | `گردید`، `می‌باشد`، `نمایید`، `جهت` (excluding noun uses like `جهت عکس`) | `شد`، `است`، `کنید`، `برای` |
| Plurals | `انتخاب عکس(ها)`، `۳ فایل‌ها` | `انتخاب عکس`، `۳ فایل` (noun stays singular after numbers) |
| Terminology & register | Mixing `لاگین`/`ورود`, `وبسایت`/`وب‌سایت`, or `تو`/`شما` | One canonical term per concept in `ux-writing-fa.json` |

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
  scripts/ux-writing-fa.js
  scripts/check-ux-writing-fa.mjs
```

## Source checker CLI

Scans JSX/TSX, JS/TS, Vue, Svelte, Astro, HTML (including bilingual `isFa ? '…' : '…'` ternaries and `fa: '…'` fields), and Persian locale JSONs (`fa.json`, `fa-IR.json`, `locales/fa/*.json`). Strings without Persian script are automatically skipped so bilingual repositories produce zero English noise.

```bash
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib --check
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib --only zwnj,terms,plural
node skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs app components lib --json
```

Start your glossary by copying `skills/ux-writing-fa/examples/ux-writing-fa.json` to `ux-writing-fa.json` at the repo root.

## Runtime API (`ux-writing-fa.js`)

Zero dependencies — works in Node, browsers, and CI:

```js
import {
  lint, fix, button, confirm, error, empty, toast, plural,
  zwnj, persianChars, persianDigits, punctuation, deBureaucratic,
  glossary, readability, scan, overlay, TERMS,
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

error({
  what: "کارت شما پذیرفته نشد",
  fix: "کارت دیگری امتحان کنید",
  code: 402,
});
// { message: "کارت شما پذیرفته نشد. کارت دیگری امتحان کنید.", detail: "کد خطا ۴۰۲", tone: "error" }

plural(3, { one: "فایل", zero: "فایلی نیست" }); // "۳ فایل"
fix("لطفاً 3 فایل ها را برای لاگین بررسی نمایید...", { terms: TERMS });
// "۳ فایل‌ها را برای ورود بررسی کنید…"
```

## Tests

```bash
node --test test.mjs
```

## License

MIT License — see [LICENSE](LICENSE).

Inspired by and adapted from [`batuhankarasakal/Skills` (`skills/ux-writing`)](https://github.com/batuhankarasakal/Skills/tree/main/skills/ux-writing), Copyright (c) 2026 Batuhan Karasakal (MIT License).
