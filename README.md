<p align="center"><a href="README-fa.md">📖 نسخه فارسی</a></p>

<p align="center">
  <img src="logo.svg" alt="compare-slider logo" width="200" height="200">
</p>

<h1 align="center">compare-slider</h1>

<p align="center">Minimal, smooth before/after image comparison. Zero dependencies, no build step, no config — drop it in and drag.</p>

<p align="center">
  <a href="https://d1yak0.github.io/compare-slider/"><strong>Explore the live demo »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/D1YAK0/compare-slider/releases"><img src="https://img.shields.io/badge/version-1.0.0-brightgreen" alt="version 1.0.0"></a>
  <a href="https://d1yak0.github.io/compare-slider/"><img src="https://img.shields.io/badge/demo-live-brightgreen" alt="live demo"></a>
  <img src="https://img.shields.io/badge/size-17%20KB-green" alt="17 KB">
  <img src="https://img.shields.io/badge/gzip-5%20KB-green" alt="5 KB gzipped">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
</p>

<p align="center">
  <img src="banner.jpg" alt="compare-slider banner — glass before/after slider on dark neon green" width="100%">
</p>

```html
<div class="compare-slider">
  <img src="before.jpg" alt="Before">
  <img src="after.jpg" alt="After">
</div>
<script src="compare-slider.js"></script>
```

That's it. Drag the round glass handle in the middle, or focus it and use the arrow keys.

## Why

Before/after sliders are usually either a snippet you copy-paste and then maintain yourself, or a heavy component from a UI framework. This is one small file that does the one job well: a glass hairline divider, a frosted round knob, smooth gliding — nothing else.

## Install

**Script tag** (no build step):

```html
<script src="https://cdn.jsdelivr.net/gh/D1YAK0/compare-slider@main/compare-slider.js"></script>
```

**npm** (once published):

```sh
npm install compare-slider
```

## Usage

### Declarative

Any `.compare-slider` with two `<img>` children auto-inits on page load:

```html
<div class="compare-slider">
  <img src="before.jpg" alt="Before">
  <img src="after.jpg" alt="After">
</div>
```

### JavaScript

```js
const slider = new CompareSlider(document.querySelector('#hero'), {
  position: 30,           // start at 30% (default 50)
  orientation: 'vertical' // or 'horizontal' (default)
});

// Or from image URLs, no <img> children needed:
const s2 = CompareSlider.create(el, {
  before: 'before.jpg',
  after: 'after.jpg'
});

slider.setPosition(80);        // glides to 80%
slider.setPosition(25, { animate: false }); // jumps instantly
slider.getPosition();          // → 80
slider.destroy();              // removes the slider, leaves the images
```

Global defaults (before the script loads, or via `init`):

```js
CompareSlider.init({ labels: false, smooth: false });
// or: window.CompareSliderConfig = { labels: false };
// set window.CompareSliderNoAuto = true to skip auto-init entirely.
```

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `position` | `50` | Initial divider position, 0–100 |
| `orientation` | `'horizontal'` | `'horizontal'` or `'vertical'` |
| `labels` | `true` | Show the small Before/After pills |
| `beforeLabel` / `afterLabel` | `'Before'` / `'After'` | Label text (plain text only) |
| `smooth` | `true` | Animate `setPosition` moves |
| `before` / `after` | — | Image URLs instead of `<img>` children |

## Behavior

- **Drag the handle** — only the round glass knob in the middle moves the divider (mouse, touch, pen — Pointer Events), smoothed through `requestAnimationFrame`. Dragging or tapping the photos does nothing.
- **Keyboard**: the knob is focusable (`role="slider"`), arrow keys move it 5% (Shift: 10%), Home/End jump to 0/100.
- **`setPosition(n)`** glides the divider to `n` (unless `smooth: false`, or `prefers-reduced-motion` is set — then it jumps).
- **Images**: both fill the container with `object-fit: cover`; different-sized images just crop. The box takes its shape from the first image's aspect ratio.
- **Events** on the container: `compare:ready` once (`{ position }`), `compare:change` on every move (`{ position }`).

## What it doesn't do

No zoom, no magnifier, no image upload, no AI. If you need those, this is the wrong library — on purpose. It also doesn't style your page: one small injected `<style>` tag, and everything else is your CSS.

## License

MIT — Copyright (c) 2026 D1YAK0
