/**
 * compare-slider.js v1.0.0 — minimal, smooth before/after image comparison.
 *
 * Zero dependencies. No build step. No telemetry. No network requests.
 *
 *   <div class="compare-slider">
 *     <img src="before.jpg" alt="Before">
 *     <img src="after.jpg" alt="After">
 *   </div>
 *   <script src="compare-slider.js"><\/script>
 *
 * That's it — every `.compare-slider` just works. Drag the glass
 * handle in the middle to move the divider (the photos themselves
 * don't move it). Or with JS:
 *   const s = new CompareSlider(document.querySelector('#hero'),
 *     { position: 30, orientation: 'vertical' });
 *   s.setPosition(80); // glides to 80%
 *
 * Options: position (0–100, default 50), orientation ('horizontal' |
 * 'vertical'), labels (default true), beforeLabel / afterLabel,
 * smooth (default true — animate setPosition moves). Global defaults via
 * CompareSlider.init({...}) or window.CompareSliderConfig; set
 * window.CompareSliderNoAuto to skip auto-init.
 * Events on the container: `compare:ready` (once), `compare:change`
 * ({ position }). The handle is keyboard accessible (role="slider",
 * arrows move it, Home/End jump to 0/100).
 *
 * MIT License — Copyright (c) 2026 D1YAK0
 * https://github.com/D1YAK0/compare-slider
 */
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var STYLE_ID = 'compare-slider-style';
  var AUTO_CLASS = 'compare-slider';
  var REDUCED_MOTION = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CSS = [
    '.cs { position: relative; overflow: hidden; aspect-ratio: 16 / 9; user-select: none; -webkit-user-select: none; background: #111; }',
    '.cs img { position: absolute; inset: 0; object-fit: cover; display: block; pointer-events: none; }',
    '.cs-after { position: absolute; inset: 0; }',
    '.cs-divider { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: rgba(255,255,255,.55); backdrop-filter: blur(8px) saturate(1.4); -webkit-backdrop-filter: blur(8px) saturate(1.4); box-shadow: 0 0 0 1px rgba(255,255,255,.18), 0 0 12px rgba(0,0,0,.35); z-index: 3; pointer-events: none; }',
    '.cs-vertical .cs-divider { top: auto; bottom: auto; left: 0; right: 0; width: auto; height: 2px; margin-left: 0; margin-top: -1px; }',
    '.cs-knob { position: absolute; z-index: 4; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; border: 1px solid rgba(255,255,255,.45); background: rgba(255,255,255,.18); color: #fff; box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 4px 16px rgba(0,0,0,.35); cursor: ew-resize; display: flex; align-items: center; justify-content: center; gap: 4px; padding: 0; touch-action: none; backdrop-filter: blur(8px) saturate(1.4); -webkit-backdrop-filter: blur(8px) saturate(1.4); }',
    '.cs-vertical .cs-knob { cursor: ns-resize; }',
    '.cs-knob:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }',
    '.cs-knob svg { width: 7px; height: 12px; fill: currentColor; filter: drop-shadow(0 1px 2px rgba(0,0,0,.55)); }',
    '.cs-vertical .cs-knob svg { width: 12px; height: 7px; }',
    '.cs-label { position: absolute; z-index: 2; padding: 4px 10px; border-radius: 999px; background: rgba(255,255,255,.18); color: #fff; border: 1px solid rgba(255,255,255,.45); box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 2px 8px rgba(0,0,0,.3); text-shadow: 0 1px 3px rgba(0,0,0,.55); font: 500 12px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; letter-spacing: .02em; pointer-events: none; backdrop-filter: blur(8px) saturate(1.4); -webkit-backdrop-filter: blur(8px) saturate(1.4); }',
    '.cs-label-before { top: 12px; left: 12px; }',
    '.cs-label-after { top: 12px; right: 12px; }',
    '.cs-vertical .cs-label-before { top: 12px; left: 12px; right: auto; }',
    '.cs-vertical .cs-label-after { top: auto; bottom: 12px; left: 12px; right: auto; }'
  ].join('\n');

  var ARROW_H = '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M7 0 L0 6 L7 12 Z"/></svg>' +
    '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M0 0 L7 6 L0 12 Z"/></svg>';
  var ARROW_V = '<svg viewBox="0 0 12 7" aria-hidden="true"><path d="M0 7 L6 0 L12 7 Z"/></svg>' +
    '<svg viewBox="0 0 12 7" aria-hidden="true"><path d="M0 0 L6 7 L12 0 Z"/></svg>';

  var defaults = {
    position: 50,
    orientation: 'horizontal',
    labels: true,
    beforeLabel: 'Before',
    afterLabel: 'After',
    smooth: true
  };

  if (global.CompareSliderConfig && typeof global.CompareSliderConfig === 'object') {
    merge(defaults, global.CompareSliderConfig);
  }

  function merge(target, source) {
    if (!source) return target;
    for (var key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) target[key] = source[key];
    }
    return target;
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function makeLabel(doc, cls, text) {
    var s = doc.createElement('span');
    s.className = cls;
    s.textContent = text;
    return s;
  }

  function injectStyle(doc) {
    if (doc.getElementById(STYLE_ID)) return;
    var style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    doc.head.appendChild(style);
  }

  function emit(el, name, detail) {    var event;
    if (typeof CustomEvent === 'function') {
      event = new CustomEvent(name, { bubbles: true, detail: detail });
    } else {
      // Very old browsers have no CustomEvent constructor.
      event = document.createEvent('CustomEvent');
      event.initCustomEvent(name, true, false, detail);
    }
    el.dispatchEvent(event);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function CompareSlider(element, options) {
    if (!element) throw new Error('CompareSlider: a container element is required.');
    if (element._compareSlider) return element._compareSlider;

    this.el = element;
    this.options = merge(merge({}, defaults), options || {});
    this.options.orientation = this.options.orientation === 'vertical' ? 'vertical' : 'horizontal';
    this.position = clamp(Number(this.options.position) || 0, 0, 100);
    this._raf = 0;
    this._anim = 0;
    this._dragging = false;
    this._moved = false;
    this._startX = 0;
    this._startY = 0;
    this._destroyed = false;

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);

    this._build();
    element._compareSlider = this;
    emit(element, 'compare:ready', { position: this.position });
  }

  CompareSlider.prototype._build = function () {
    var el = this.el;
    var doc = el.ownerDocument || document;
    injectStyle(doc);

    var beforeImg, afterImg;
    var opts = this.options;

    if (opts.before || opts.after) {
      // Images given as URLs — build the content from them.
      while (el.firstChild) el.removeChild(el.firstChild);
      beforeImg = doc.createElement('img');
      beforeImg.src = opts.before || '';
      beforeImg.alt = 'Before';
      afterImg = doc.createElement('img');
      afterImg.src = opts.after || '';
      afterImg.alt = 'After';
      el.appendChild(beforeImg);
      el.appendChild(afterImg);
    } else {
      var imgs = el.querySelectorAll('img');
      beforeImg = imgs[0];
      afterImg = imgs[1];
      if (!beforeImg || !afterImg) {
        throw new Error('CompareSlider: the container needs two <img> children (before, after) or before/after URLs in options.');
      }
    }

    this.beforeImg = beforeImg;
    this.afterImg = afterImg;

    // Wrap the after image so it can be clipped at the divider.
    var wrap = doc.createElement('div');
    wrap.className = 'cs-after';
    afterImg.parentNode.insertBefore(wrap, afterImg);
    wrap.appendChild(afterImg);
    this.afterWrap = wrap;

    // Labels (plain text only).
    this.labelBefore = null;
    this.labelAfter = null;
    if (opts.labels) {
      this.labelBefore = makeLabel(doc, 'cs-label cs-label-before', opts.beforeLabel);
      this.labelAfter = makeLabel(doc, 'cs-label cs-label-after', opts.afterLabel);
      el.appendChild(this.labelBefore);
      el.appendChild(this.labelAfter);
    }

    // Divider + knob (the knob is the keyboard handle).
    var divider = doc.createElement('div');
    divider.className = 'cs-divider';
    divider.setAttribute('aria-hidden', 'true');
    el.appendChild(divider);
    this.divider = divider;

    var knob = doc.createElement('button');
    knob.type = 'button';
    knob.className = 'cs-knob';
    knob.setAttribute('role', 'slider');
    knob.setAttribute('tabindex', '0');
    knob.setAttribute('aria-label', 'Comparison position');
    knob.setAttribute('aria-valuemin', '0');
    knob.setAttribute('aria-valuemax', '100');
    knob.innerHTML = opts.orientation === 'vertical' ? ARROW_V : ARROW_H;
    el.appendChild(knob);
    this.knob = knob;

    el.classList.add('cs');
    if (opts.orientation === 'vertical') el.classList.add('cs-vertical');

    // Shape the box from the first image once it loads; both images
    // fill it with object-fit: cover, so different sizes just crop.
    this._fitAspect();

    this._render();
    knob.addEventListener('pointerdown', this._onPointerDown);
    knob.addEventListener('keydown', this._onKeyDown);
  };

  CompareSlider.prototype._fitAspect = function () {
    var self = this;
    var img = this.beforeImg;
    function apply() {
      if (img.naturalWidth > 0) {
        self.el.style.aspectRatio = img.naturalWidth + ' / ' + img.naturalHeight;
      }
    }
    if (img.complete) apply();
    else img.addEventListener('load', apply, { once: true });
  };

  CompareSlider.prototype._render = function () {
    var p = this.position;
    var vertical = this.options.orientation === 'vertical';
    if (vertical) {
      this.afterWrap.style.clipPath = 'inset(' + p + '% 0 0 0)';
      this.divider.style.top = p + '%';
      this.knob.style.top = p + '%';
      this.knob.style.left = '50%';
    } else {
      this.afterWrap.style.clipPath = 'inset(0 0 0 ' + p + '%)';
      this.divider.style.left = p + '%';
      this.knob.style.left = p + '%';
      this.knob.style.top = '50%';
    }
    this.knob.setAttribute('aria-valuenow', String(Math.round(p)));
  };

  CompareSlider.prototype._set = function (position, fire) {
    this.position = clamp(position, 0, 100);
    this._render();
    if (fire !== false) emit(this.el, 'compare:change', { position: this.position });
  };

  CompareSlider.prototype.setPosition = function (position, opts) {
    opts = opts || {};
    var target = clamp(Number(position) || 0, 0, 100);
    var animate = opts.animate !== undefined ? opts.animate : this.options.smooth;
    if (this._anim) { cancelAnimationFrame(this._anim); this._anim = 0; }
    if (!animate || REDUCED_MOTION || Math.abs(target - this.position) < 0.01) {
      this._set(target);
      return this;
    }
    var self = this;
    var from = this.position;
    var start = null;
    var duration = 300;
    function step(ts) {
      if (self._destroyed) return;
      if (start === null) start = ts;
      var t = clamp((ts - start) / duration, 0, 1);
      self._set(from + (target - from) * easeOutCubic(t));
      if (t < 1) self._anim = requestAnimationFrame(step);
      else self._anim = 0;
    }
    this._anim = requestAnimationFrame(step);
    return this;
  };

  CompareSlider.prototype.getPosition = function () {
    return this.position;
  };

  // Position (0–100) under a pointer event, from the container's box.
  CompareSlider.prototype._posFromEvent = function (e) {
    var rect = this.el.getBoundingClientRect();
    if (this.options.orientation === 'vertical') {
      if (rect.height === 0) return this.position;
      return clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);
    }
    if (rect.width === 0) return this.position;
    return clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
  };

  CompareSlider.prototype._onPointerDown = function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    this._dragging = true;
    this._moved = false;
    this._startX = e.clientX;
    this._startY = e.clientY;
    if (this._anim) { cancelAnimationFrame(this._anim); this._anim = 0; }
    // Capture on the knob itself, so the drag keeps tracking even if
    // the pointer slides off it. Only the knob starts a drag.
    if (this.knob.setPointerCapture && e.pointerId !== undefined) {
      try { this.knob.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
    }
    document.addEventListener('pointermove', this._onPointerMove);
    document.addEventListener('pointerup', this._onPointerUp);
    document.addEventListener('pointercancel', this._onPointerUp);
  };

  CompareSlider.prototype._onPointerMove = function (e) {
    if (!this._dragging) return;
    if (Math.abs(e.clientX - this._startX) + Math.abs(e.clientY - this._startY) > 4) {
      this._moved = true;
    }
    if (!this._moved) return;
    if (this._raf) return;
    var self = this;
    var pos = this._posFromEvent(e);
    this._raf = requestAnimationFrame(function () {
      self._raf = 0;
      if (!self._dragging || self._destroyed) return;
      self._set(pos);
    });
  };

  CompareSlider.prototype._onPointerUp = function (e) {
    if (!this._dragging) return;
    this._dragging = false;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = 0; }
    document.removeEventListener('pointermove', this._onPointerMove);
    document.removeEventListener('pointerup', this._onPointerUp);
    document.removeEventListener('pointercancel', this._onPointerUp);
    // No tap-to-jump: only dragging the knob moves the divider.
  };

  CompareSlider.prototype._onKeyDown = function (e) {
    var vertical = this.options.orientation === 'vertical';
    var step = e.shiftKey ? 10 : 5;
    var handled = true;
    if (!vertical && e.key === 'ArrowLeft') this.setPosition(this.position - step, { animate: false });
    else if (!vertical && e.key === 'ArrowRight') this.setPosition(this.position + step, { animate: false });
    else if (vertical && e.key === 'ArrowUp') this.setPosition(this.position - step, { animate: false });
    else if (vertical && e.key === 'ArrowDown') this.setPosition(this.position + step, { animate: false });
    else if (e.key === 'Home') this.setPosition(0, { animate: false });
    else if (e.key === 'End') this.setPosition(100, { animate: false });
    else handled = false;
    if (handled) e.preventDefault();
  };

  CompareSlider.prototype.destroy = function () {
    if (this._destroyed) return;
    this._destroyed = true;
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._anim) cancelAnimationFrame(this._anim);
    this.knob.removeEventListener('pointerdown', this._onPointerDown);
    this.knob.removeEventListener('keydown', this._onKeyDown);
    document.removeEventListener('pointermove', this._onPointerMove);
    document.removeEventListener('pointerup', this._onPointerUp);
    document.removeEventListener('pointercancel', this._onPointerUp);
    // Unwrap the after image, remove our chrome, leave the images.
    if (this.afterWrap && this.afterWrap.parentNode === this.el) {
      this.el.insertBefore(this.afterImg, this.afterWrap);
      this.el.removeChild(this.afterWrap);
    }
    var chrome = [this.divider, this.knob, this.labelBefore, this.labelAfter];
    for (var i = 0; i < chrome.length; i++) {
      if (chrome[i] && chrome[i].parentNode) chrome[i].parentNode.removeChild(chrome[i]);
    }
    this.el.classList.remove('cs');
    this.el.classList.remove('cs-vertical');
    this.el.style.aspectRatio = '';
    this.afterImg.style.clipPath = '';
    delete this.el._compareSlider;
  };

  CompareSlider.create = function (element, options) {
    return new CompareSlider(element, options);
  };

  CompareSlider.createAll = function (root, options) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('.' + AUTO_CLASS);
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i]._compareSlider) continue;
      try {
        out.push(new CompareSlider(nodes[i], options));
      } catch (err) {
        // One bad container (e.g. missing images) must not break the rest.
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('CompareSlider: skipped a container — ' + err.message);
        }
      }
    }
    return out;
  };

  CompareSlider.init = function (options) {
    if (options) merge(defaults, options);
    return CompareSlider.createAll(document, null);
  };

  CompareSlider.version = VERSION;

  function autoInit() {
    if (global.CompareSliderNoAuto) return;
    CompareSlider.createAll(document, null);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }

  global.CompareSlider = CompareSlider;

})(typeof window !== 'undefined' ? window : this);
