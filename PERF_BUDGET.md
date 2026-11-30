# Fixzit Web Performance Budget & Empirical LCP Record

## 1. Single Source of Truth (`perf-budget.json`)
All CI checks, Playwright assertions, and automated metric scripts read directly from `perf-budget.json`:

```json
{
  "html": 51200,
  "total": 358400,
  "lcp": 1800,
  "cls": 0.02,
  "tbt": 150,
  "inp": null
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
- **LCP Render Latency**:
  - Desktop: `331.8 ms` (Fast cold load)
  - Mobile (Slow 4G + 4× CPU Throttling): `728.0 ms`
  - Budget: $\le 1800\text{ ms}$ (**PASSED**)

### Corrective Resource Preload Action
1. **Removed False Preload**: Removed `fetchpriority="high"` and image preloading for the 36x36px header logo, which is NOT the LCP element.
2. **Preload ONLY The True LCP Dependency**:
   ```html
   <link rel="preload" as="font" type="font/woff2" href="assets/fonts/bricolage-grotesque-latin.woff2" crossorigin>
   ```
   Preloading the Latin subset of the heading font ensures that glyph rasterization for the `<h1>` element begins immediately on initial render, preventing layout reflow and font swap delay.
3. **Verified Initial Paint H1 Opacity**: Confirmed via computed style inspection that the `<h1>` element has `opacity: 1` at first paint (no opacity 0 stagger animation), avoiding artificial LCP inflation.

---

## 3. Cumulative Layout Shift (CLS) Analysis & Metric Overrides
In accordance with **AMENDMENT C**, font loading avoids layout shift via:
1. **Self-Hosted WOFF2 Fonts**: No external network blocking to `fonts.googleapis.com` or third-party DNS lookups.
2. **`font-display: optional`**: The browser utilizes a 100ms block period and zero swap period if cached, smoothly rendering fallback system font or preloaded web font without triggering delayed layout shifts.
3. **Metric Overrides**: `@font-face` definitions specify `ascent-override: 95%`, `descent-override: 25%`, and `size-adjust: 100%` on local fallbacks to ensure typography line boxes match exact system font metrics.
4. **Explicit Media Dimensions**:
   - Logo: `aspect-ratio: 1 / 1; width: 36px; height: 36px;`
   - NovaCut Project Preview: `width="1024" height="488" style="aspect-ratio: 1024 / 488;"`
   - Hero Wall Showcase: `contain: layout paint` with static card pre-rendering.
   - Verified CLS: **0.000** (Strictly meets `< 0.02` budget).

---

## 4. Transfer Payload Budget vs Reality

| Resource | Budget (`perf-budget.json`) | Actual Measured Payload | Budget Status |
|---|---|---|---|
| **Initial HTML (`index.html`)** | $\le 51,200\text{ bytes}$ (50 KB) | **45,232 bytes** (44.17 KB) | **PASSED** (11.7% under budget) |
| **Styles (`main.css` + `tokens.css`)** | Included in Total | **38,158 bytes** (37.26 KB) | **PASSED** |
| **Scripts (`main.js`)** | Included in Total | **17,064 bytes** (16.66 KB) | **PASSED** |
| **Preloaded LCP Font (`bricolage-grotesque-latin.woff2`)** | Included in Total | **76,888 bytes** (75.08 KB) | **PASSED** |
| **Header Brand Media (`logo-header.avif`)** | Included in Total | **4,907 bytes** (4.79 KB) | **PASSED** |
| **Total Initial Transfer Weight** | $\le 358,400\text{ bytes}$ (350 KB) | **182,249 bytes** (177.98 KB) | **PASSED** (49.2% under budget) |

---

## 5. Interaction to Next Paint (INP) & Total Blocking Time (TBT)
1. **Total Blocking Time (TBT)**:
   - Budget: $\le 150\text{ ms}$
   - Re-measured Desktop TBT: **0 ms**
   - Re-measured Mobile TBT: **80 ms** (84 ms in Lighthouse 13.6.0)
   - Status: **PASSED**
2. **Interaction to Next Paint (INP)**:
   - Status: **INP pending field RUM**
   - Rationale: Core Web Vitals INP is strictly a 75th percentile Real User Monitoring (RUM) field metric aggregated over real user interactions; synthetic lab Lighthouse runs do not report field INP.
   - Empirical Synthetic Interaction Profiling (Playwright + Event Timing API):
     - Desktop Interactions ($N=8$): **p75 INP = 72 ms** (Max: 72 ms)
     - Mobile Interactions ($N=8$): **p75 INP = 40 ms** (Max: 64 ms)
     - Includes chip toggles, drawer open/close, brief form input/submission, and clipboard actions.
