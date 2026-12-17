# CLAUDE.md

Guidance for working in this repository.

## Purpose

**Free Passage — Privacy Primer** is a single-page static website that argues for online privacy and lists recommended privacy tools. It is aimed at journalists, activists, survivors, legal and medical professionals, dissidents and everyone else. It contains:

- A **Manifesto**: the case against encryption bans, age/ID verification and mass surveillance.
- **Who This Is For**: six audience cards.
- **Open-Weight AI** (`#models`, section 04): a short summary of the 2026 pressure on open-weight and open-source LLMs (TRACE Act, draft SAFE AI Act, US and Chinese proposals), a "Code is speech" block citing *Bernstein* and *Junger v. Daley* and noting that no court has ruled on model weights, and an always-open list of 10 places to download or run open models (Hugging Face, Pirate Face, ModelScope, Hugging Bay, FrostByte, Ollama, LM Studio, llama.cpp, Jan, GPT4All). Hugging Bay is huggingbay.xyz (the X account @huggingbay); the similarly named thehuggingbay.io is a separate project. Its sources are dated December 2026; re-check them when the bills move.
- **The Toolkit**: curated, open-source-first tools grouped into collapsible categories (VPN & network, messaging & email, privacy finance, browser & search, operating systems, no-KYC directories, privacy news sources). The page states there are no affiliate links.
- **Knowledge Archives** (`#libraries`, section 05): a short note on shadow libraries, domain seizures/resurfacing (including Anna's Archive returning at `annasarchive.io`), a live **Freedom Index** torrent-health widget backed by `functions/api/freedom-index.js`, and two always-open lists: **Uptime & Archives** (3: Shadow Library Uptime Monitor, and Internet Archive copies of Anna's Archive's torrents page and torrents.json) and **Libraries & Search** (10: Anna's Archive at `annasarchive.io`, WeLib, Liber3, OceanofPDF, BookSee, BDeBooks, EbookPDF, KUPDF, PDFCoffee, eBookoz). 13 resources in total. `pdfroom.com` and `epdf.pub` were deliberately left out.
- An **FAQ** with expandable answers, some citing external sources.
- A footer linking to EFF, Privacy Guides and EPIC.

The site describes itself as "No tracking · No cookies".

## Stack

- Plain **HTML + inline CSS + inline vanilla JavaScript** in `index.html`, plus one zero-dependency Cloudflare Pages Function (`functions/api/freedom-index.js`) served at `/api/freedom-index`.
- No framework, no build step, no package manager, no dependencies.
- The only external resource is **Google Fonts** (Barlow and Barlow Condensed), loaded from `fonts.googleapis.com`.
- The JS (about 30 lines at the end of the file) handles:
  - a custom cursor that follows the mouse (`#cursor`, with `.hover` growth on links, tool categories and audience cards)
  - opening and closing accordions (`toggleCat()` for tool categories, `toggleFaq()` for FAQ items)
  - a scroll-reveal animation using `IntersectionObserver`, which adds `.visible` to `.reveal` and `.manifesto-p` elements
  - fetching `/api/freedom-index` on load to render the live Freedom Index torrent-health widget in `#libraries`, with a graceful fallback link to `https://freedomindex.dogpat.ch/` if unavailable.

## Structure

```
.
├── index.html                     # the whole site (~1930 lines)
├── functions/
│   └── api/
│       └── freedom-index.js       # Cloudflare Pages Function -> GET /api/freedom-index
└── CLAUDE.md
```

Layout of `index.html`:

| Lines (approx.) | Content |
|---|---|
| 1–8 | `<head>`: meta, title, Google Fonts link |
| 9–776 | `<style>`: CSS variables in `:root` (`--black`, `--white`, `--mid`, `--display`, `--body`, …), then per-section styles, including `/* OPEN MODELS */` styles; responsive breakpoints at 900px and 600px |
| 780–792 | Cursor element and fixed `<nav>` (anchors `#manifesto`, `#who`, `#tools`, `#models`, `#libraries`, `#faq`) |
| 794–824 | Hero section, including 4 headline stats |
| 827–845 | `#manifesto` (section 01) |
| 848–891 | `#who`: six `.who-card` audience cards (section 02) |
| 894–1220 | `#tools`: `.tool-category` blocks (A, B, …), each containing `.tool-item` entries with `.tool-name`, `.tool-desc` and a `.tool-url` link (section 03) |
| 1228–1357 | `#models`: manifesto-style two-column body (`.models-block`, `.models-label`) with the problem summary and the code-is-speech text, then an always-open `.tool-category.models-resources` list of 10 `.tool-item` entries and a `.models-note` (section 04) |
| 1358–1600 | `#libraries`: intro, live Freedom Index widget (`#freedom-index-widget`), and two always-open lists of 13 `.tool-item` entries (section 05) |
| — | `#faq`: `.faq-item` blocks (section 06) |
| 1475–1491 | `<footer>` |
| 1492–1522 | `<script>` |

Conventions:
- External links use `target="_blank" rel="noopener"` and end with ` ↗`.
- Each tool category header shows a hand-written count (for example `5 Tools`). Update it whenever you add or remove a tool.
- Sections are numbered by hand (`01`–`06`) and tool categories are lettered by hand (`A`, `B`, …).
- The Knowledge Archives lists reuse the toolkit's `.tool-item` markup and the `.models-*` styles (shared via `.libraries-wrap` / `.libraries-resources` selectors). Their hand-written counts (`3 Resources`, `10 Resources`) must be updated when entries change. Neither is collapsible.
- `functions/api/freedom-index.js` fetches live Anna's Archive torrent health from `https://freedomindex.dogpat.ch/api/v1/status` (falling back to parsing `<script id="initial">` on `https://freedomindex.dogpat.ch/`) with an 8 s timeout and caches responses for 5 minutes (`Cache-Control: public, max-age=300`). Because it runs server-side on Cloudflare Pages, visitors' browsers do not contact `dogpat.ch` directly (zero cookies, zero tracking, no visitor IP leakage).
- The model resource list reuses the toolkit's `.tool-item` markup, so its hand-written count (`11 Resources`; item 11 is Venice, a hosted service rather than a download) must be updated when entries change. It is not collapsible (no `onclick`).

## How to run locally

No build is needed. Either:

- open `index.html` directly in a browser, or
- serve the folder statically, for example `python3 -m http.server 8000`, then open http://localhost:8000.

An internet connection is needed for the Google Fonts to load. Without it, the page falls back to a sans-serif font.

## How to test

The repo has no automated tests, linter or CI. Check changes by hand:

1. Load the page and check that every nav anchor scrolls to its section.
2. Click every tool category and FAQ header to check that it expands and collapses.
3. Scroll the page and check that the reveal animations play and no content stays invisible (elements start at `opacity: 0`).
4. Check the layout at desktop width, at ≤900px and at ≤600px (at ≤600px the nav links are hidden).
5. Optionally, validate the HTML (for example with the W3C validator) and run a link checker over the external URLs.

## Deployment

Verified facts:

- The default branch is **`main`**.
- The repository contains only `index.html`. There is no README, no `package.json`, no GitHub Actions workflows, and no `vercel.json`, wrangler, railway, `Dockerfile` or netlify config.
- **GitHub Pages is not enabled.**
- The repo's **homepage URL is empty**.
- The repo has **no GitHub Deployments**.

**Hosting and auto-deploy cannot be confirmed from the repo or from GitHub metadata.** If the site is hosted somewhere, that integration is not visible here. For example, it could be a hosting provider connected through its own dashboard, or a manual upload. Do not assume that pushing to `main` publishes the site. Ask the maintainer how it is deployed before relying on it.

Because the site is one static file, any static host works with no build command and `index.html` as the entry point.

## Environment variables

**None.** The code reads no environment variables. There is no `.env.example`, no server-side code and no build-time configuration.

## Known issues / TODOs

- **Hero tool count:** the hero stat says "28 Curated open-source tools", matching the 28 `.tool-item` entries in the toolkit (22 tools in A–E, 2 directories, 4 news sources). It does not count the 11 model resources in section 04 or the 13 library resources in section 05, so it stays at 28. Update it when toolkit items change.
- **The "No tracking" claim conflicts with Google Fonts.** The page says "No tracking · No cookies · No surveillance", yet it loads Google Fonts from Google's servers, which exposes visitors' IP addresses to Google. To keep the claim true, self-host the fonts.
- **Dead CSS** remains from a removed news-feed feature: `.feed-wrap`, `.feed-controls`, `.feed-btn`, `.feed-grid`, `.feed-card`, `.feed-source`, `.spinner` and `@keyframes spin`. None of these classes are used in the HTML, but the responsive rules still mention them.
- **Accessibility gaps:**
  - The accordions are `<div onclick>` elements, so they cannot be reached or operated by keyboard and have no `aria-expanded`.
  - `body { cursor: none }` hides the system cursor and relies on a JS cursor. If the JS fails, mouse users see no cursor.
  - There is no `prefers-reduced-motion` handling for the animations.
- **Possibly outdated link:** Tails points to `tails.boum.org`; the project has since moved to `tails.net`. Periodically check all external tool and citation links, since the FAQ cites dated news articles.
- **No mobile navigation:** at ≤600px the nav links are hidden and nothing replaces them.
- Section numbers, category letters and tool counts are all hard-coded and must be kept in sync by hand.
- There is no README, LICENSE, favicon, or social/OpenGraph meta tags.

## Repo hygiene
- `.gitignore` excludes `.env` files, OS/editor clutter and local tool folders (.vercel, .wrangler, node_modules). Keep secrets out of the repo.
