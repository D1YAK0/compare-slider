---
name: compare-slider
description: Minimal before/after image comparison slider with compare-slider — drag a glass handle to compare two photos side by side. Use when a page needs to show a before/after (photo edit, restoration, design change, product comparison). Install via CDN or local file; no build step, no dependencies.
---

# compare-slider

A 17 KB (~5 KB gzip) snippet that turns two images into a smooth before/after slider. No dependencies, no framework, no CSS file, no build step.

## What it does — and what it doesn't

**It does:** show two images with a glass divider and a frosted round knob; drag the knob (mouse, touch, pen) to compare, glide it with `setPosition()`, move it with the keyboard; horizontal or vertical; Before/After label pills; fire `compare:ready` / `compare:change` events.

**It doesn't:** zoom, magnify, upload images, or use AI — deliberately left out to stay tiny. It doesn't style your page beyond one small injected `<style>` tag.

## Install

One tag, anywhere in the page (before `</body>` is fine):

```html
<script src="https://cdn.jsdelivr.net/gh/D1YAK0/compare-slider@main/compare-slider.js"></script>
```

Or download `compare-slider.js` from the repo and self-host it. `npm install compare-slider` once published.

## Usage — two ways

### 1. Declarative (auto-init)

Any `.compare-slider` with two `<img>` children auto-inits on page load:

```html
<div class="compare-slider">
  <img src="before.jpg" alt="Before">
  <img src="after.jpg" alt="After">
</div>
<script src="compare-slider.js"></script>
```

That's it. Drag the round glass handle in the middle, or focus it and use the arrow keys.

### 2. JavaScript

```js
const slider = new CompareSlider(document.querySelector('#hero'), {
  position: 30,            // start at 30% (default 50)
  orientation: 'vertical'  // or 'horizontal' (default)
});

// Or from image URLs, no <img> children needed:
const s2 = CompareSlider.create(el, {
  before: 'before.jpg',
  after: 'after.jpg'
});

slider.setPosition(80);                       // glides to 80%
slider.setPosition(25, { animate: false });   // jumps instantly
slider.getPosition();                         // → 80
slider.destroy();                             // removes the slider, leaves the images
```

Global defaults (before the script loads, or via `init`):

```js
CompareSlider.init({ labels: false, smooth: false });
// or: window.CompareSliderConfig = { labels: false };
// set window.CompareSliderNoAuto = true to skip auto-init entirely.
```

## JS API

| Call | Does what |
| --- | --- |
| `new CompareSlider(el, opts)` | build a slider on an element |
| `CompareSlider.create(el, opts)` | same, also accepts `before`/`after` image URLs |
| `CompareSlider.createAll(root)` | init every `.compare-slider` under root |
| `CompareSlider.init(options)` | change the global defaults |
| `slider.setPosition(n, { animate })` | move the divider (glides unless `animate: false` or `smooth: false`) |
| `slider.getPosition()` | current position, 0–100 |
| `slider.destroy()` | remove the slider chrome, leave the images |
| `CompareSlider.version` | `'1.0.0'` |

### Options

| Option | Default | Does what |
| --- | --- | --- |
| `position` | `50` | initial divider position, 0–100 |
| `orientation` | `'horizontal'` | `'horizontal'` or `'vertical'` |
| `labels` | `true` | show the small Before/After pills |
| `beforeLabel` / `afterLabel` | `'Before'` / `'After'` | label text (plain text only) |
| `smooth` | `true` | animate `setPosition` moves |
| `before` / `after` | — | image URLs instead of `<img>` children |

## Behavior

- **Only the knob moves it.** Dragging or tapping the photos does nothing — the divider moves only when the user drags the round glass handle (Pointer Events, smoothed through `requestAnimationFrame`).
- **Keyboard:** the knob is focusable (`role="slider"`), arrow keys move it 5% (Shift: 10%), Home/End jump to 0/100.
- **Images:** both fill the container with `object-fit: cover`; the box takes its shape from the first image's aspect ratio.
- **`prefers-reduced-motion` is respected** — glides become jumps.

## Events

CustomEvents on the container element:

| Event | Fires when | Detail |
| --- | --- | --- |
| `compare:ready` | slider initialized (once) | `{ position }` |
| `compare:change` | divider moved | `{ position }` |

## Safety rules — the honest part

- **Labels are plain text.** Rendered with `textContent` — HTML never runs.
- **One `<style>` tag, no CSS file, no network requests, no telemetry.**
- **Accessibility:** focusable knob with `role="slider"` and `aria-valuenow/min/max`, keyboard support, `prefers-reduced-motion` respected.
- **Malformed containers are skipped** (no images → `console.warn`, the rest still init).

## Testing

- **Drag the knob** — divider follows, `compare:change` fires.
- **Drag/tap the photos** — nothing moves.
- **Keyboard:** focus the knob, ArrowRight +5, Home → 0, End → 100.
- **Vertical:** `orientation: 'vertical'` — knob drags up/down.
- **What to check on each deploy:** sliders auto-init, knob drags smoothly, page has zero console errors.

## Common mistakes

1. **Dragging the photo and expecting it to move.** Only the middle knob drags — by design.
2. **Expecting zoom or upload.** Deliberately not included.
3. **Forgetting the container needs two images.** One `<img>` (or `before`/`after` URLs) each side — a single image inits nothing.

## Reference

- Demo + docs: <https://d1yak0.github.io/compare-slider/>
- Repo: <https://github.com/D1YAK0/compare-slider>
- README (English): <https://github.com/D1YAK0/compare-slider/blob/main/README.md>
- README (Persian): <https://github.com/D1YAK0/compare-slider/blob/main/README-fa.md>
