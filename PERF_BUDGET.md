# Fixzit Web Performance Budget & Empirical LCP Record

## 1. Single Source of Truth (`perf-budget.json`)
All CI checks, Playwright assertions, and Python metric scripts read directly from `perf-budget.json`:

```json
{
  "html": 51200,
  "total": 358400,
  "lcp": 1800,
  "cls": 0.02,
  "inp": 100
}
```

---

## 2. Empirical Largest Contentful Paint (LCP) Record
In accordance with **AMENDMENT B**, an empirical `PerformanceObserver` run was executed with `buffered: true` on headless Chromium before configuring any preload resource.

### PerformanceObserver Observation Output
- **LCP Element Tag**: `<H1>`
- **OuterHTML Snippet**:
  ```html
  <h1>Turning Strong Ideas Into <em>Working Ventures.</em></h1>
  ```
- **LCP Render Size**: `170,016 px²` (Desktop 1280x800 viewport)
- **LCP Resource URL**: None (Direct text node rendered with `@font-face` `'Bricolage Grotesque'`)

### Corrective Resource Preload Action
1. **Removed False Preload**: Removed `fetchpriority="high"` and image preloading for the 36x36px header logo, which is NOT the LCP element.
2. **Preload ONLY The True LCP Dependency**:
   ```html
   <link rel="preload" as="font" type="font/woff2" href="assets/fonts/bricolage-grotesque-latin.woff2" crossorigin>
   ```
   Preloading the Latin subset of the heading font ensures that glyph rasterization for the `<h1>` element begins immediately on initial render, preventing layout reflow and font swap delay.

---

## 3. Cumulative Layout Shift (CLS) Analysis & Metric Overrides
In accordance with **AMENDMENT C**, font loading avoids layout shift via:
1. **Self-Hosted WOFF2 Fonts**: No external network blocking to `fonts.googleapis.com` or third-party DNS lookups.
2. **`font-display: optional`**: The browser utilizes a 100ms block period and zero swap period if cached, or smoothly applies the font without triggering delayed layout shifts.
3. **Metric Overrides**: `@font-face` definitions specify `ascent-override: 95%`, `descent-override: 25%`, and `size-adjust: 100%` on local fallbacks to ensure typography line boxes match exact system font metrics.
4. **Explicit Media Dimensions**:
   - Logo: `aspect-ratio: 1 / 1; width: 36px; height: 36px;`
   - NovaCut Project Preview: `width="1024" height="488" style="aspect-ratio: 1024 / 488;"`
   - Verified CLS: **0.000** (Strictly meets `< 0.02` budget).

---

## 4. Transfer Payload Budget vs Reality

| Resource | Budget (`perf-budget.json`) | Actual Measured Payload | Budget Status |
|---|---|---|---|
| **Initial HTML (`index.html`)** | $\le 51,200\text{ bytes}$ (50 KB) | **37,798 bytes** (36.91 KB) | **PASSED** (26.2% under budget) |
| **Styles (`main.css` + `tokens.css`)** | Included in Total | **37,158 bytes** (36.28 KB) | **PASSED** |
| **Scripts (`main.js`)** | Included in Total | **20,163 bytes** (19.69 KB) | **PASSED** |
| **Preloaded LCP Font (`bricolage-grotesque-latin.woff2`)** | Included in Total | **76,888 bytes** (75.08 KB) | **PASSED** |
| **Header Brand Media (`logo-header.avif`)** | Included in Total | **4,907 bytes** (4.79 KB) | **PASSED** |
| **Total Initial Transfer Weight** | $\le 358,400\text{ bytes}$ (350 KB) | **176,914 bytes** (172.77 KB) | **PASSED** (50.6% under budget) |

---

## 5. Interaction to Next Paint (INP) Mitigations
1. **RequestAnimationFrame Throttling**: Scroll progress updates and active section intersection calculations are throttled to native frame paints.
2. **Marquee Pausing**: Showcase marquee pauses automatically when off-screen, when tab is hidden (`visibilitychange`), and when `prefers-reduced-motion` is active.
3. **Deferred Long Tasks**: Non-critical sections utilize `content-visibility: auto; contain-intrinsic-size: auto 650px;` to reduce initial DOM rendering cost.
4. **Target INP**: `< 100 ms` on standard mobile devices.
