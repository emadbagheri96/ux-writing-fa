import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  lint,
  fix,
  button,
  confirm,
  error,
  empty,
  toast,
  plural,
  indefinite,
  pluralizeNoun,
  zwnj,
  persianChars,
  persianDigits,
  punctuation,
  numerals,
  deBureaucratic,
  deColloquial,
  glossary,
  readability,
  TERMS,
} from './skills/ux-writing-fa/scripts/ux-writing-fa.js';

test('zwnj inserts half-spaces safely without splitting joined words', () => {
  assert.equal(zwnj('میز میدان تنها انتها بهترین'), 'میز میدان تنها انتها بهترین');
  assert.equal(zwnj('فایل ها می شود به صورت ذخیره شده'), 'فایل‌ها می‌شود به‌صورت ذخیره‌شده');
  assert.equal(zwnj('خطا در ثبت نام کاربری'), 'خطا در ثبت نام کاربری');
  assert.equal(zwnj('ثبت نام جدید'), 'ثبت‌نام جدید');
});

test('zwnj handles silent-he enclitics, UI compounds, non-joining letters, and broken ZWNJs', () => {
  assert.equal(zwnj('گزینه ای انتخاب نشده و به روز رسانی آماده است'), 'گزینه‌ای انتخاب نشده و به‌روزرسانی آماده است');
  assert.equal(zwnj('پیش نمایش و پیش فرض و همگام سازی'), 'پیش‌نمایش و پیش‌فرض و همگام‌سازی');
  assert.equal(zwnj('کار ها و روز ها و فایل ها'), 'کارها و روزها و فایل‌ها');
  assert.equal(zwnj('فایل\u200c\u200cها و می \u200cشود'), 'فایل‌ها و می‌شود');
  assert.equal(zwnj('فایل ذخیره شده است'), 'فایل ذخیره شده است');
  assert.equal(zwnj('که ای و به ام'), 'که ای و به ام');
});

test('persianDigits converts UI digits while preserving URLs and technical tokens', () => {
  assert.equal(
    persianDigits('آدرس https://example.com/v2/page و GA4 و v2.23 و 3 فایل'),
    'آدرس https://example.com/v2/page و GA4 و v2.23 و ۳ فایل'
  );
});

test('persianChars normalizes Arabic ي/ك/ى, Kurdish ە, and invisible Unicode junk', () => {
  assert.equal(persianChars('تایپ عربي و كتاب با WebP'), 'تایپ عربی و کتاب با WebP');
  assert.equal(persianChars('فایل\u200bهای پروژە\u0640جدید'), 'فایلهای پروژهجدید');
});

test('punctuation converts ellipsis, commas, semicolons, question marks, quotes, and spacing', () => {
  assert.equal(punctuation('سوال؟ درست, "پروژه"...'), 'سوال؟ درست، «پروژه»…');
  assert.equal(punctuation('سلام ، چطورید ؟ این; آن « تست »'), 'سلام، چطورید؟ این؛ آن «تست»');
});

test('numerals converts spelled-out counts without breaking "نه" (no) or idioms', () => {
  assert.equal(numerals('سه فایل و دوازده صفحه'), '۳ فایل و ۱۲ صفحه');
  assert.equal(numerals('نه مشکل از اتصال است و نه تنها این'), 'نه مشکل از اتصال است و نه تنها این');
  assert.equal(numerals('نه فایل در صف است'), '۹ فایل در صف است');
  assert.equal(numerals('ورود دو مرحله‌ای و دو برابر'), 'ورود دو مرحله‌ای و دو برابر');
});

test('deBureaucratic and deColloquial rewrite formal/spoken prose cleanly', () => {
  assert.equal(
    deBureaucratic('این عملیات انجام گردید و آماده می‌باشد. بررسی نمایید.'),
    'این عملیات انجام شد و آماده است. بررسی کنید.'
  );
  assert.equal(
    deBureaucratic('سیستم جهت عکس را اصلاح می‌کند.'),
    'سیستم جهت عکس را اصلاح می‌کند.'
  );
  assert.equal(
    deColloquial('این فایل دیگه واسه دانلود آماده نمی‌شه.'),
    'این فایل دیگر برای دانلود آماده نمی‌شود.'
  );
});

test('Persian morphology helpers handle silent ه, vowels, and non-joining endings', () => {
  assert.equal(indefinite('پروژه'), 'پروژه‌ای');
  assert.equal(indefinite('فایل'), 'فایلی');
  assert.equal(indefinite('ویدیو'), 'ویدیویی');
  assert.equal(indefinite('کالا'), 'کالایی');
  assert.equal(indefinite('گروه'), 'گروهی');
  assert.equal(pluralizeNoun('پروژه'), 'پروژه‌ها');
  assert.equal(pluralizeNoun('کار'), 'کارها');
});

test('builders produce clean Persian UI copy objects', () => {
  assert.equal(button('حذف', 'پروژه'), 'حذف پروژه');
  assert.equal(plural(0, { one: 'فایل', zero: 'فایلی نیست' }), 'فایلی نیست');
  assert.equal(plural(3, { one: 'فایل' }), '۳ فایل');

  const c = confirm({
    verb: 'حذف',
    thing: 'نقشه راه فصل ۴',
    kind: 'پروژه',
    consequence: '۱۲ صفحه و ۳۸ دیدگاه آن',
    who: 'همه اعضای تیم',
  });
  assert.equal(c.title, 'پروژه «نقشه راه فصل ۴» حذف شود؟');
  assert.equal(c.confirm, 'حذف پروژه');
  assert.equal(c.cancel, 'انصراف');
  assert.equal(confirm({ verb: 'حذف', kind: 'پروژه' }).title, 'این پروژه حذف شود؟');
  assert.equal(confirm({ verb: 'حذف کردن', thing: 'گزارش', kind: 'فایل' }).title, 'فایل «گزارش» حذف شود؟');
  assert.equal(confirm({ verb: 'بایگانی', thing: 'گزارش', undoable: true }).prefer, 'undo');

  const e = error({ what: 'کارت شما پذیرفته نشد', fix: 'کارت دیگری امتحان کنید', code: 402 });
  assert.equal(e.detail, 'کد خطا ۴۰۲');
  assert.equal(e.tone, 'error');

  const emp = empty({ thing: 'پروژه', purpose: 'پروژه‌ها کارها را یک‌جا نگه می‌دارند' });
  assert.equal(emp.title, 'هنوز پروژه‌ای ندارید');
  assert.equal(emp.action, 'ساخت پروژه');
  assert.equal(empty({ thing: 'پروژه' }).body, 'پروژه‌ها اینجا نمایش داده می‌شوند.');
  assert.equal(empty({ thing: 'پروژه', query: 'گزارش' }).title, 'پروژه‌ای با عبارت «گزارش» پیدا نشد');
  assert.equal(empty({ thing: 'پروژه', query: 'گزارش' }).action, 'پاک کردن فیلترها');

  assert.equal(
    toast({ verb: 'حذف', thing: 'آیدا', where: 'از تیم طراحی', undo: true }).message,
    'آیدا از تیم طراحی حذف شد'
  );
});

test('lint detects vague buttons, errors, plurals, glossary terms, register, style, and placeholders', () => {
  assert.ok(lint('تایید', { role: 'button' }).some((x) => x.rule === 'vague-button' && x.sure));
  assert.ok(lint('آیا مطمئن هستید؟', { role: 'title' }).some((x) => x.rule === 'are-you-sure' && x.sure));
  assert.ok(lint('خطایی رخ داد', { role: 'error' }).some((x) => x.rule === 'generic-error' && x.sure));
  assert.ok(lint('این فیلد الزامی است', { role: 'error' }).some((x) => x.rule === 'generic-error'));
  assert.ok(lint('انتخاب عکس(ها)', { role: 'button' }).some((x) => x.rule === 'plural' && x.sure));
  assert.equal(lint('موارد (سوابق، لوگوها)', { role: 'body' }).filter((x) => x.rule === 'plural').length, 0);
  assert.ok(lint('۳ فایل‌ها پیدا شد', { role: 'body' }).some((x) => x.rule === 'plural' && x.sure));
  assert.ok(lint('ورود با لاگین', { terms: TERMS }).some((x) => x.rule === 'terms' && x.sure));
  assert.ok(lint('دکمه را بزن', { register: 'shoma' }).some((x) => x.rule === 'register'));
  assert.ok(lint('فایل را حذف کن', { register: 'shoma' }).some((x) => x.rule === 'register'));
  assert.ok(lint('ایمیل خود را وارد کنید', { register: 'to' }).some((x) => x.rule === 'register'));
  assert.ok(lint('این فایل دیگه دانلود نمی‌شه', { style: 'standard' }).some((x) => x.rule === 'colloquial'));
  assert.ok(lint('لطفاً نام را وارد کنید', { role: 'placeholder' }).some((x) => x.rule === 'placeholder'));
});

test('names option protects brand and domain tokens in lint and fix', () => {
  assert.equal(
    lint('ورود به لاگین‌یار', { terms: TERMS, names: ['لاگین‌یار'] }).filter((x) => x.rule === 'terms').length,
    0
  );
  assert.equal(
    lint('صفحه لاگین', { terms: TERMS, names: ['لاگین'] }).filter((x) => x.rule === 'terms').length,
    0
  );
  assert.equal(
    fix('ورود با سرویس به روز 24', { names: ['به روز 24'] }),
    'ورود با سرویس به روز 24'
  );
});

test('fix applies safe rewrites and glossary.check detects mixed terms', () => {
  assert.equal(
    fix('لطفاً 3 فایل ها را برای لاگین بررسی نمایید...', { terms: TERMS }),
    '۳ فایل‌ها را برای ورود بررسی کنید…'
  );
  const mixed = glossary(TERMS).check(['ورود به حساب', 'صفحه لاگین']);
  assert.equal(mixed.length, 1);
  assert.equal(mixed[0].word, 'ورود');
});

test('readability counts words and sentences cleanly', () => {
  const r = readability('ارتباط برقرار نشد. اتصال اینترنت را بررسی کنید.');
  assert.equal(r.words, 8);
  assert.equal(r.sentences, 2);
});

test('check-ux-writing-fa.mjs CLI scans JSX, bilingual ternaries, toast calls, and JSON with line numbers', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ux-fa-'));
  try {
    fs.writeFileSync(
      path.join(tmp, 'App.tsx'),
      [
        'export function App({ lang }: { lang: string }) {',
        '  const notify = () => toast.success("عملیات با موفقیت انجام شد");',
        '  return (',
        '    <div>',
        '      <button onClick={() => notify()}>تایید</button>',
        '      <p>{lang === "fa" ? "قیمت 100 تومان و 200 ریال" : "Price"}</p>',
        '      <p>ایمیل خود را وارد کنید و سپس دکمه را بزن</p>',
        '    </div>',
        '  );',
        '}',
      ].join('\n'),
      'utf8'
    );
    fs.writeFileSync(
      path.join(tmp, 'fa.json'),
      JSON.stringify({
        actions: { submit: 'ثبت' },
        messages: { broken: 'گزینه ای انتخاب نشده است' },
      }, null, 2),
      'utf8'
    );

    const script = path.resolve('skills/ux-writing-fa/scripts/check-ux-writing-fa.mjs');
    const raw = execFileSync(process.execPath, [script, tmp, '--json'], { encoding: 'utf8' });
    const report = JSON.parse(raw);

    assert.equal(report.files, 2);
    assert.ok(report.findings.some((f) => f.rule === 'vague' && f.snippet.includes('تایید')));
    assert.ok(report.findings.some((f) => f.rule === 'vague' && f.snippet.includes('عملیات با موفقیت انجام شد')));
    assert.ok(report.findings.some((f) => f.rule === 'zwnj' && f.file.endsWith('fa.json') && f.line > 0));
    assert.ok(report.findings.some((f) => f.rule === 'terms' && f.msg.includes('تومان')));
    assert.ok(report.registerMix && report.registerMix.shoma >= 1 && report.registerMix.to >= 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
