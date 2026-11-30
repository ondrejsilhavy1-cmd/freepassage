# CLAUDE.md

Guidance for working in this repository.

## Purpose

**Free Passage — Privacy Primer** is a single-page static website that argues for online privacy and lists recommended privacy tools. It is aimed at journalists, activists, survivors, legal and medical professionals, dissidents and everyone else. It contains:

- A **hero** with the "Free Passage" wordmark, the headline "Your Silence Is Not Consent." and 4 stats.
- **01 Manifesto**: the case against encryption bans, age/ID verification and mass surveillance.
- **02 Who This Is For**: six audience cards.
- **03 The Toolkit**: 28 curated, open-source-first tools in 7 collapsible categories (A–G: VPN & network, messaging & email, privacy finance, browser & search, operating systems, no-KYC directories, privacy news sources). The page states there are no affiliate links.
- **04 FAQ**: 8 expandable answers, some citing external sources.
- A footer linking to EFF SSD, Privacy Guides, EPIC and EFF.

The site describes itself as "No tracking · No cookies". The shipped code keeps that true: no third-party requests of any kind (see "Privacy guarantees").

## Stack

- Plain **HTML + inline CSS + inline vanilla JS**, all in `index.html`.
- No framework, no build step, no package manager, no dependencies.
- **No external resources at all.** Fonts are system font stacks; the only "image" is a tiny inline SVG noise texture (a `data:` URI in CSS).

## Privacy guarantees (do not break)

- A `<meta http-equiv="Content-Security-Policy">` in `<head>` enforces the claim:
  `default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'`.
  Any remote font, script, stylesheet, image, iframe or `fetch` you add **will be blocked**. That is intentional. If you genuinely need a local asset file (e.g. `favicon.svg`), add `'self'` to the relevant directive — never a third-party origin.
- Do not add Google Fonts, CDNs, analytics, embeds, or any remote CSS/JS/font/image. Self-host or don't use it.
- External links are plain navigations (`target="_blank" rel="noopener"`), which CSP does not affect.

## Visual system

Editorial, dossier-like: ink on paper, heavy rules, one signal-red accent.

**Colour** (CSS variables in `:root`):

| Var | Value | Use |
|---|---|---|
| `--paper` / `--paper-2` | `#f3f1eb` / `#e8e5dc` | page background / hover background |
| `--ink` / `--ink-2` | `#0e0e0d` / `#1a1917` | text, nav, hero, footer, open FAQ |
| `--text` | `#2b2a27` | long-form body copy |
| `--muted` | `#57554f` | secondary text on paper (≈6:1, AA) |
| `--muted-on-ink` / `--soft-on-ink` | `#a9a69d` / `#d3d0c7` | secondary text on ink (≥8:1) |
| `--line` / `--line-ink` | `#cdc9be` / `#2f2e2b` | decorative rules (not text) |
| `--accent` | `#c42d12` | accent on paper (≈5:1, AA for small text) |
| `--accent-hi` | `#ff5b35` | accent on ink (≈6:1) |
| `--accent-soft` | `rgba(196,45,18,.2)` | highlighter behind `<strong>` in the manifesto |

Do not use colours lighter than `--muted` for text on paper (the old `#888`/`#aaa`/`#ccc` failed AA).

**Type** (system fonts only, no downloads):
- `--display`: Helvetica Neue / system sans at weight 800–900, uppercase, tight negative tracking — headings, wordmark, tool names.
- `--sans`: system UI sans — body copy.
- `--mono`: `ui-monospace` stack — labels, numbers, nav, badges, URLs (the "dossier" layer).
- `--serif`: Iowan / Palatino / Charter / Georgia — manifesto lead paragraph and the italic sub-line.

**Motion** (all autonomous motion lives in the `@media (prefers-reduced-motion: no-preference)` block near the end of the `<style>`):
- Hero load: elements with `.rise` fade/slide up, staggered by an inline `--delay`.
- Headline "unredaction": each line of the `<h1>` is a `.redact` span whose `::after` bar starts covering the text and wipes away. Default (no animation) state is `scaleX(0)`, i.e. text visible.
- Searchlight wordmark: `.hero-big` ("FREE PAS SAGE") is outlined; a filled copy (`::after`, `content: attr(data-text)`) is masked by a radial gradient at `--mx/--my`. The light drifts via a CSS `@keyframes drift` (registered `@property` vars); on fine pointers JS makes it follow the mouse inside the hero (`.tracking`). Without JS or with reduced motion the wordmark is simply solid.
- Pulsing dot in the hero tag; scroll progress bar under the nav (CSS scroll-driven animation, `@supports (animation-timeline: scroll())`; invisible where unsupported).
- Scroll reveal: `.reveal` elements are hidden **only** when `html.js` is set **and** motion is allowed, and animate in once `.visible` is added. The manifesto `<strong>` highlighter draws in on reveal.
- Accordions animate height with the `grid-template-rows: 0fr ↔ 1fr` technique.
- Hover states (who cards flip to ink with an accent top bar; tool rows get an accent left bar; link underlines draw in) are wrapped in `@media (hover: hover)` where they'd otherwise stick on touch.
- A `prefers-reduced-motion: reduce` block also disables smooth scrolling and forces any remaining animation/transition durations to ~0.

There is **no custom cursor** any more; the system cursor is always used.

## Structure

```
.
├── index.html   # the whole site
├── CLAUDE.md
└── .gitignore
```

Layout of `index.html` (top to bottom):

1. `<head>`: meta (CSP, description, theme-color), title, one-line inline script adding `js` to `<html>`.
2. `<style>`: `@property` + `:root` tokens → base/focus/skip link → nav → hero → section shell (`.sec-head`) → manifesto → who → accordions (shared `.acc*`) → tools → FAQ → footer → breakpoints → motion → reduced motion.
3. `<a class="skip">` → `<header class="site-nav">` (`<nav>` with logo `href="#"`, links `#manifesto #who #tools #faq`, "No tracking · No cookies", `.progress`).
4. `<main id="main">`: hero `<section>`, then `<section class="section" id="manifesto|who|tools|faq">`, each starting with `<header class="sec-head">` (`.sec-num` + `<h2 class="sec-title">`).
5. `<footer>` (3 cells).
6. `<script>` (~90 lines).

Heading outline: `h1` hero headline → `h2` sections → `h3` audience titles / category buttons / FAQ questions → `h4` tool names.

**Accordion markup** (tool categories and FAQ share it):

```html
<div class="tool-category acc [open] reveal">          <!-- or class="faq-item acc reveal" -->
  <h3 class="acc-h">
    <button type="button" class="acc-btn cat-btn" id="cat-x-btn" aria-expanded="false" aria-controls="cat-x">…<span class="acc-icon" aria-hidden="true"></span></button>
  </h3>
  <div class="acc-panel" id="cat-x"><div class="acc-inner"> …content… </div></div>
</div>
```

Category ids are `cat-a`…`cat-g`; FAQ ids are `faq-1`…`faq-8`. Category A starts open (`open` class + `aria-expanded="true"`). Collapsed panels get `visibility: hidden` so their links are not tabbable. Without JS (`html` lacks `.js`) every panel is shown expanded.

**Tool item markup**: `<article class="tool-item">` → `.tool-idx`, `.tool-body` (`h4.tool-name`, `p.tool-desc`, `a.tool-url`), `.tool-badges` (`.badge-free | -open | -paid | -crypto`).

**Breakpoints** (mobile-first): base = phone; `≤600px` two-row nav; `601–899px` hides "No tracking" in nav; `≥600px` 2-col who grid; `≥700px` tool rows/category headers go horizontal; `≥900px` 2-col hero, 4 stats in a row, sticky manifesto statement, 3-col who grid and footer; `≥1100px` 2-col manifesto paragraphs.

## JS behaviour

One IIFE at the end of `<body>`:
1. **Scroll reveal** (`IntersectionObserver`, staggered 70 ms). If reduced motion is requested or IO is unavailable, everything gets `.visible` immediately. Runs first so a later error can't leave content hidden.
2. **Accordions**: syncs `aria-expanded` from the `open` class, toggles both on click. Native `<button>` gives Enter/Space and focus.
3. **Active nav link**: IO marks the section in view with `aria-current="true"` on its nav link (accent underline).
4. **Hero searchlight**: on `(hover: hover) and (pointer: fine)` without reduced motion, `pointermove` (rAF-throttled) sets `--mx/--my` on `.hero-big`.

No inline `onclick` handlers.

## Conventions

- External links use `target="_blank" rel="noopener"` and end with ` ↗`.
- Each tool category shows a hand-written count in `.cat-meta` (e.g. `5 Tools`). Update it when adding/removing a tool. Also update the hero stat (currently **28**, matching the 28 `.tool-item`s).
- Sections are numbered by hand (`01`–`04`), categories lettered by hand (`A`–`G`), tool indexes (`01`…) by hand. FAQ numbers are generated by a CSS counter.
- Keep copy and URLs as-is unless asked; do not "fix" external URLs silently.

## How to run locally

No build. Either open `index.html` directly in a browser, or serve the folder statically (e.g. `python3 -m http.server 8000` → http://localhost:8000). No internet connection is needed to render the page correctly.

## How to test

No automated tests, linter or CI. Check by hand:

1. **Nav**: every nav link scrolls to its section and lands below the sticky header; the active link gets an accent underline while scrolling.
2. **Accordions (mouse)**: click every category (A–G) and FAQ (1–8) header — expands/collapses, +/− icon flips.
3. **Keyboard**: Tab from the top — the first stop is "Skip to content" (visible on focus, jumps to main). Tab to category/FAQ buttons, toggle with Enter and Space, confirm a visible focus ring everywhere and that links inside closed panels are skipped.
4. **Screen reader / devtools**: buttons expose `aria-expanded` true/false correctly.
5. **Reduced motion**: enable "reduce motion" (OS setting, or DevTools → Rendering → Emulate `prefers-reduced-motion: reduce`). Reload: nothing animates, the wordmark is solid, headline has no bars, all sections are visible without scrolling into them, accordions snap, nav links jump (no smooth scroll).
6. **No-JS**: disable JavaScript — all content visible, all panels expanded, wordmark solid.
7. **Responsive**: check ~390px, ~600px, ~900px and ~1440px. No horizontal scrollbar; at ≤600px the nav shows a second row with the 4 section links (≥44px tap targets).
8. **No third-party requests**: DevTools → Network, reload — only the document itself (and maybe a blocked `/favicon.ico`). Console should show no CSP violations other than possibly the favicon.
9. **Contrast**: spot-check with a contrast tool; small text should be ≥4.5:1.
10. Optional: W3C HTML validator and a link checker over the external URLs.

## Deployment

Verified facts:

- The default branch is **`main`**.
- The repository has no README, `package.json`, GitHub Actions workflows, `vercel.json`, wrangler, railway, `Dockerfile` or netlify config.
- GitHub Pages is not enabled; the repo's homepage URL is empty; there are no GitHub Deployments.

Hosting and auto-deploy cannot be confirmed from the repo or from GitHub metadata. The live site is known to be on **Cloudflare Pages**, configured through Cloudflare's own dashboard — that integration is not visible here and **must not be reconfigured from this repo** (do not add wrangler/Pages config, `_headers`, `_redirects`, etc. unless the maintainer asks). Do not assume that pushing to a given branch publishes the site; ask the maintainer.

The site is one static file: any static host works with no build command and `index.html` as the entry point.

## Environment variables

None. No `.env`, no server-side code, no build-time configuration.

## Known issues / TODOs

- **Possibly outdated link:** Tails points to `tails.boum.org`; the project has moved to `tails.net`. Left as-is deliberately; change only if the maintainer agrees. Periodically check all external links — the FAQ cites dated news articles.
- **Hand-synced numbers:** section numbers, category letters, tool indexes and counts, and the hero "28" are all hard-coded.
- **Browser support for enhancements:** the searchlight drift needs `@property` (older browsers just show a static spotlight); the scroll progress bar needs CSS scroll-driven animations (currently Chromium/Safari; hidden elsewhere); the accordion height animation needs `grid-template-rows` transitions (otherwise it snaps). All degrade without breaking content.
- **Font rendering varies by OS** because only system fonts are used; the layout is sized to tolerate wider/narrower fallbacks. Check the hero wordmark on Windows (Segoe UI) and Linux if changing sizes.
- **CSP in a `<meta>` tag** cannot set `frame-ancestors`; if the host ever supports headers, the maintainer may want to move the CSP there. Don't change the Cloudflare setup from here.
- No README, LICENSE, favicon, or social/OpenGraph meta tags (a favicon would need to be a local file and `img-src 'self'`).
- `.gitignore` excludes `.env` files, OS/editor clutter and local tool folders (.vercel, .wrangler, node_modules). Keep secrets out of the repo.
