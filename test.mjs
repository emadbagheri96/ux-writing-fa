import test from 'node:test';
import assert from 'node:assert/strict';
import {
  lint,
  fix,
  button,
  confirm,
  error,
  empty,
  toast,
  plural,
  zwnj,
  persianChars,
  persianDigits,
  punctuation,
  deBureaucratic,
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

test('persianDigits converts UI digits while preserving URLs and technical tokens', () => {
  assert.equal(
    persianDigits('آدرس https://example.com/v2/page و GA4 و v2.23 و 3 فایل'),
    'آدرس https://example.com/v2/page و GA4 و v2.23 و ۳ فایل'
  );
});

test('persianChars normalizes Arabic ي/ك without touching Latin tokens', () => {
  assert.equal(persianChars('تایپ عربي و كتاب با WebP'), 'تایپ عربی و کتاب با WebP');
});

test('punctuation converts ellipsis, commas, question marks, and quotes to Persian style', () => {
  assert.equal(punctuation('سوال؟ درست, "پروژه"...'), 'سوال؟ درست، «پروژه»…');
});

test('deBureaucratic rewrites formal verbs without false positives on orientation nouns', () => {
  assert.equal(
    deBureaucratic('این عملیات انجام گردید و آماده می‌باشد. بررسی نمایید.'),
    'این عملیات انجام شد و آماده است. بررسی کنید.'
  );
  assert.equal(
    deBureaucratic('سیستم جهت عکس را اصلاح می‌کند.'),
    'سیستم جهت عکس را اصلاح می‌کند.'
  );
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
  assert.equal(confirm({ verb: 'بایگانی', thing: 'گزارش', undoable: true }).prefer, 'undo');

  const e = error({ what: 'کارت شما پذیرفته نشد', fix: 'کارت دیگری امتحان کنید', code: 402 });
  assert.equal(e.detail, 'کد خطا ۴۰۲');
  assert.equal(e.tone, 'error');

  assert.equal(empty({ thing: 'پروژه', query: 'گزارش' }).action, 'پاک کردن فیلترها');
  assert.equal(
    toast({ verb: 'حذف', thing: 'آیدا', where: 'از تیم طراحی', undo: true }).message,
    'آیدا از تیم طراحی حذف شد'
  );
});

test('lint detects vague buttons, errors, plurals, glossary terms, register, and placeholders', () => {
  assert.ok(lint('تایید', { role: 'button' }).some((x) => x.rule === 'vague-button' && x.sure));
  assert.ok(lint('آیا مطمئن هستید؟', { role: 'title' }).some((x) => x.rule === 'are-you-sure' && x.sure));
  assert.ok(lint('خطایی رخ داد', { role: 'error' }).some((x) => x.rule === 'generic-error' && x.sure));
  assert.ok(lint('انتخاب عکس(ها)', { role: 'button' }).some((x) => x.rule === 'plural' && x.sure));
  assert.equal(lint('موارد (سوابق، لوگوها)', { role: 'body' }).filter((x) => x.rule === 'plural').length, 0);
  assert.ok(lint('۳ فایل‌ها پیدا شد', { role: 'body' }).some((x) => x.rule === 'plural' && x.sure));
  assert.ok(lint('ورود با لاگین', { terms: TERMS }).some((x) => x.rule === 'terms' && x.sure));
  assert.ok(lint('دکمه را بزن', { register: 'shoma' }).some((x) => x.rule === 'register'));
  assert.ok(lint('لطفاً نام را وارد کنید', { role: 'placeholder' }).some((x) => x.rule === 'placeholder'));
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
