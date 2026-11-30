# Fixzit Baseline Audit & Forensic Performance Analysis

## Executive Summary
This document provides a reproducible, empirical audit of `index.html` in `https://github.com/krish1k28/Fixzit-official`. All metrics, file sizes, and hash digests in this report are computed directly from the source file.

---

## 1. Asset Payload & Base64 Breakdown

### Reproducible Analysis Script
```python
import os, re, hashlib

file_path = 'index.html'
file_size = os.path.getsize(file_path)

with open(file_path, 'rb') as f:
    raw_bytes = f.read()

assert len(raw_bytes) == file_size, 'File length mismatch'

pattern = rb'data:image/[a-z]+;base64,[A-Za-z0-9+/=]+'
matches = list(re.finditer(pattern, raw_bytes))

# Slice decomposition to verify sum(parts) == os.path.getsize
parts = []
last_pos = 0
for m in matches:
    start, end = m.span()
    if start > last_pos:
        parts.append(raw_bytes[last_pos:start])
    parts.append(raw_bytes[start:end])
    last_pos = end
if last_pos < len(raw_bytes):
    parts.append(raw_bytes[last_pos:])

part_lengths = [len(p) for p in parts]
assert sum(part_lengths) == file_size, f'Assertion failed: {sum(part_lengths)} != {file_size}'
print('ASSERTION PASSED: sum(parts) == os.path.getsize(\"index.html\")')
```

### Empirical Decomposition
- **Total `index.html` size**: **2,235,241 bytes** (2.13 MB)
- **Total decomposition parts**: 11 (6 non-data-uri text sections + 5 Base64 data-uri strings)
- **Sum of all 11 parts**: **2,235,241 bytes**
- **Assertion**: `sum(parts) == os.path.getsize('index.html')` $\to$ **PASSED**
- **Total Base64 data**: **2,170,651 bytes** (**97.11%** of total file weight)
- **Non-Base64 code (HTML + CSS + JS)**: **64,590 bytes** (**2.89%** of total file weight)

---

## 2. Per-Asset Hash & Redundancy Table

| Occurrence # | DOM / Code Location | MIME Type | Byte Length (Base64) | SHA-256 Digest | Raw Image Size | Duplicate Group |
|---|---|---|---|---|---|---|
| **#1** | `<link rel="icon" href="...">` | `image/webp` | 632,487 bytes | `8bddfa12328e36073a8fd00008bd0fe539ab4f9edbbc451b01e0623b44b21246` | 474,346 bytes | Group A (Copy 1) |
| **#2** | `<a class="logo"><img src="...">` | `image/webp` | 632,487 bytes | `8bddfa12328e36073a8fd00008bd0fe539ab4f9edbbc451b01e0623b44b21246` | 474,346 bytes | Group A (Copy 2) |
| **#3** | `<div class="agent-id"><img src="...">` | `image/webp` | 632,487 bytes | `8bddfa12328e36073a8fd00008bd0fe539ab4f9edbbc451b01e0623b44b21246` | 474,346 bytes | Group A (Copy 3) |
| **#4** | `<div class="show-media"><img src="...">` | `image/jpeg` | 136,595 bytes | `a99e9cc7edd4a898f2d5e0569cced52efc745135447085882cd98405f2b5e1ed` | 102,428 bytes | Group B (Copy 1) |
| **#5** | `var SHOT_SRC="..."` (Inside `<script>`) | `image/jpeg` | 136,595 bytes | `a99e9cc7edd4a898f2d5e0569cced52efc745135447085882cd98405f2b5e1ed` | 102,428 bytes | Group B (Copy 2) |

### Redundancy Finding
- **Group A (Fixzit Logo WebP)**: The identical 474 KB WebP logo is embedded 3 separate times, accounting for **1,897,461 bytes** of redundant inline Base64 data.
- **Group B (NovaCut Screenshot JPEG)**: The identical 102 KB JPEG screenshot is embedded twice (once in HTML, once in JavaScript), accounting for **273,190 bytes** of redundant inline Base64 data.
- **Immediate Optimization Impact**: Extracting these two distinct images into external files shrinks the HTML file from 2.13 MB down to ~64 KB (**97.1% reduction** in initial HTML transfer).

---

## 3. Layout, Viewport & CSS Architectural Flaws

### 3.1 Fixed Pixel Units
- Found **262 fixed `px` CSS declarations** in the stylesheet.
- Key layout offenders:
  - Rigid wrapper: `.wrap { max-width: 1140px; margin: 0 auto; padding: 0 24px; }`
  - Rigid header: `nav { height: 68px; }`
  - Rigid touch elements: `.btn { height: 46px; }`, `.step-num { width: 42px; height: 42px; }`
  - Rigid icon sizes: `.logo img { width: 36px; height: 36px; }`
  - Rigid card and form padding: `.contact form { padding: 26px; }`

### 3.2 Viewport Units (`vh` vs `svh` / `dvh`)
- Found `min-height: calc(100vh - 68px);` on `.hero`.
- **Bug**: On mobile browsers (Safari iOS, Chrome Android), `100vh` calculates viewport height ignoring the dynamic URL toolbar. When the user scrolls, the toolbar expands/retracts, causing noticeable layout jumps and reflows. Per Amendment E, this must use `100svh`.

### 3.3 Non-Semantic Markup & Missing Accessibility
- **Tag Inventory**:
  - `<div>`: 106
  - `<span>`: 54
  - `<main>`: 1 (Lacks skip-link target, landmark labels)
  - `<section>`: 9
  - `<article>`: 3
  - `<aside>`: 0
  - `<header>`: 1
  - `<footer>`: 1
  - `<nav>`: 1
- **Critical Issues**:
  - No "Skip to main content" link for keyboard/screen-reader users.
  - Interactive stages in the Process section and workflow chips lack proper keyboard attributes (either `<button aria-pressed>` or full ARIA tabs).
  - Form fields lack `autocomplete` attributes and `aria-describedby` error associations.
  - Missing `:focus-visible` styling for interactive elements.
  - Missing `--color-placeholder` token causing low-contrast input placeholders.

---

## 4. Breakpoint Breakdown Analysis

| Viewport Width | Visual & Functional Failures in Current Site | Root Cause in CSS |
|---|---|---|
| **320 px** | Content squeezed against screen edges; horizontal scrolling risk; `.phone-pill` hidden so users cannot call; `.wrap` has 24px padding leaving only 272px for content. | Hardcoded `padding: 0 24px`, fixed `gap: 16px`, no fluid `clamp()`. |
| **375 px / 390 px** | Hero workflow chips wrap irregularly; stage buttons `.step-btn` with `46px 1fr` columns squeeze titles; contact form inputs feel constrained. | Fixed grid column templates without container queries (`container-type: inline-size`). |
| **768 px** | **Complete loss of navigation menu**: at $\le 920\text{px}$, `nav ul { display: none }` executes with no hamburger toggle or drawer provided! Users are stranded. | Rigid media query hiding navigation with no mobile drawer implementation. |
| **960 px** | Previous breakpoint was at 920px. Between 920px and 1024px, navigation text collides with action buttons. | Missing intermediate breakpoint and fluid header layout. |
| **1024 px** | Rigid 2-column grids (`1.05fr .95fr`, `1.15fr .85fr`) look disproportionate on tablet landscape. | Lack of intrinsic responsive grid layout (`repeat(auto-fit, minmax(...))`). |
| **1440 px+** | Vast empty margins around 1140px fixed container; typography fails to scale up for high-resolution displays. | Static font sizes and static `max-width: 1140px` instead of fluid clamp type. |

---

## 5. Performance Bottlenecks & GPU Thrashing

1. **Massive Inline Payload**: 2.23 MB HTML blocks TTFB and parser, preventing parallel streaming.
2. **Hero Marquee GPU Overhead**: The moving showcase wall renders 120 dynamic DOM card nodes with SVG mockups and 3D transforms (`perspective(1100px) rotateX(16deg) rotateZ(-4deg)`) running continuous linear animations without pausing when off-screen or when reduced motion is preferred.
3. **Render-Blocking External Font**: Google Fonts `<link rel="stylesheet">` blocks first paint because `preconnect` lacks `crossorigin` to `fonts.gstatic.com`.
4. **Layout Shifts (CLS)**: Unset aspect-ratio on images, causing reflows when images load.
