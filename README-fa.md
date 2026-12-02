<p align="center"><a href="README.md">📖 English version</a></p>

<p align="center">
  <img src="logo.svg" alt="لوگوی compare-slider" width="200" height="200">
</p>

<h1 align="center">compare-slider</h1>

<p align="center">مقایسه نرم و مینیمال قبل و بعدِ عکس‌ها. بدون وابستگی، بدون مرحله ساخت، بدون تنظیمات — اضافه‌اش کنید و بکشید.</p>

<p align="center">
  <a href="https://d1yak0.github.io/compare-slider/"><strong>دموی زنده را ببینید »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/D1YAK0/compare-slider/releases"><img src="https://img.shields.io/badge/version-1.0.0-brightgreen" alt="version 1.0.0"></a>
  <a href="https://d1yak0.github.io/compare-slider/"><img src="https://img.shields.io/badge/demo-live-brightgreen" alt="live demo"></a>
  <img src="https://img.shields.io/badge/size-17%20KB-green" alt="17 KB">
  <img src="https://img.shields.io/badge/gzip-5%20KB-green" alt="5 KB gzipped">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
</p>

<p align="center">
  <img src="banner.jpg" alt="بنر compare-slider" width="100%">
</p>

```html
<div class="compare-slider">
  <img src="before.jpg" alt="Before">
  <img src="after.jpg" alt="After">
</div>
<script src="compare-slider.js"></script>
```

همین. دستگیره شیشه‌ای گرد وسط را بکشید، یا روی آن فوکوس کنید و از کلیدهای جهت‌دار استفاده کنید.

## چرا

اسلایدرهای قبل/بعد معمولاً یا یک قطعه کد آماده‌اند که کپی می‌کنید و بعد خودتان نگهش می‌دارید، یا یک کامپوننت سنگین از یک فریم‌ورک رابط کاربری. این یک فایل کوچک است که همان یک کار را خوب انجام می‌دهد: یک خط نازک شیشه‌ای، یک دکمه گرد مات، سر خوردن نرم — و دیگر هیچ.

## نصب

**تگ اسکریپت** (بدون مرحله ساخت):

```html
<script src="https://cdn.jsdelivr.net/gh/D1YAK0/compare-slider@main/compare-slider.js"></script>
```

**npm** (بعد از انتشار):

```sh
npm install compare-slider
```

## استفاده

### اعلانی (Declarative)

هر `.compare-slider` که دو فرزند `<img>` داشته باشد، موقع لود صفحه خودبه‌خود راه می‌افتد:

```html
<div class="compare-slider">
  <img src="before.jpg" alt="Before">
  <img src="after.jpg" alt="After">
</div>
```

### جاوااسکریپت

```js
const slider = new CompareSlider(document.querySelector('#hero'), {
  position: 30,           // شروع از ۳۰٪ (پیش‌فرض ۵۰)
  orientation: 'vertical' // یا 'horizontal' (پیش‌فرض)
});

// یا از روی آدرس عکس‌ها، بدون نیاز به فرزند <img>:
const s2 = CompareSlider.create(el, {
  before: 'before.jpg',
  after: 'after.jpg'
});

slider.setPosition(80);        // با انیمیشن می‌رود روی ۸۰٪
slider.setPosition(25, { animate: false }); // فوری می‌پرد
slider.getPosition();          // → 80
slider.destroy();              // اسلایدر را برمی‌دارد، عکس‌ها می‌مانند
```

پیش‌فرض‌های کلی (قبل از لود اسکریپت، یا با `init`):

```js
CompareSlider.init({ labels: false, smooth: false });
// یا: window.CompareSliderConfig = { labels: false };
// برای اینکه راه‌اندازی خودکار انجام نشود: window.CompareSliderNoAuto = true
```

## گزینه‌ها

| گزینه | پیش‌فرض | چه می‌کند |
| --- | --- | --- |
| `position` | `50` | جای شروع خط جداکننده، ۰ تا ۱۰۰ |
| `orientation` | `'horizontal'` | `'horizontal'` یا `'vertical'` |
| `labels` | `true` | نمایش برچسب‌های کوچک Before/After |
| `beforeLabel` / `afterLabel` | `'Before'` / `'After'` | متن برچسب‌ها (فقط متن ساده) |
| `smooth` | `true` | انیمیشن‌دار کردن حرکت‌های `setPosition` |
| `before` / `after` | — | آدرس عکس‌ها به‌جای فرزند `<img>` |

## رفتار

- **کشیدن دستگیره** — فقط دکمه شیشه‌ای گرد وسط خط را حرکت می‌دهد (موس، لمس، قلم — با Pointer Events) و حرکت با `requestAnimationFrame` نرم می‌شود. کشیدن یا ضربه زدن روی عکس‌ها هیچ کاری نمی‌کند.
- **کیبورد**: دکمه قابل فوکوس است (`role="slider"`)، کلیدهای جهت‌دار ۵٪ حرکت می‌دهند (با Shift: ۱۰٪)، Home/End می‌پرند روی ۰ و ۱۰۰.
- **`setPosition(n)`** خط را با انیمیشن می‌برد روی `n` (مگر اینکه `smooth: false` باشد یا `prefers-reduced-motion` فعال باشد — آن‌وقت فوری می‌پرد).
- **عکس‌ها**: هر دو با `object-fit: cover` ظرف را پر می‌کنند؛ عکس‌های با اندازه متفاوت فقط برش می‌خورند. شکل جعبه از نسبت تصویر عکس اول گرفته می‌شود.
- **رویدادها** روی ظرف: `compare:ready` یک بار (`{ position }`)، `compare:change` با هر حرکت (`{ position }`).

## چه کاری نمی‌کند

نه زوم، نه ذره‌بین، نه آپلود عکس، نه هوش مصنوعی. اگر این‌ها را می‌خواهید، این کتابخانه اشتباهی است — عمداً. صفحه شما را هم استایل نمی‌دهد: فقط یک تگ کوچک `<style>` تزریق می‌کند و بقیه‌اش CSS خودتان است.

## لایسنس

MIT — Copyright (c) 2026 D1YAK0
