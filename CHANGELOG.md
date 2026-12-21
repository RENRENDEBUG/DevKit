# Changelog

All notable changes to DevKit are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project aims to follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- **GitHub Pages deployment:** `.github/workflows/pages.yml` builds the site with the derived Pages base path (`/DevKit/`), adds a `404.html` SPA fallback, and deploys on every push to `main`. The public site is live at <https://renrendebug.github.io/DevKit/>; READMEs and package metadata link to it.
- **Published repository metadata:** project/GitHub links and `package.json` repository metadata now point to `https://github.com/RENRENDEBUG/DevKit`; `.env.example` and deployment docs use the real repository as the default and remain overridable via `VITE_GITHUB_URL`.
- **Redesigned frontend:** deep-navy dashboard homepage with a blue-gradient illustrated hero (original SVG), lightning-bolt logo, 72px sticky header, 236px desktop sidebar, five-column color-coded tool cards, and Recently Used / Favorites / Open Source panels above a compact footer. The page fits a 1536×1024 fold; light theme, tablet and mobile layouts were restyled to match.
- **Settings page** (`/settings`): theme and language controls, favorites/recent counts, clear favorites, clear history, reset all preferences, and a privacy link.
- **About page** (`/about`): project mission, privacy summary, tool/category/stack overview and external project links.
- **Per-tool tone mapping** (`src/tools/accents.ts`) shared by cards, search, sidebar lists and tool headers; new `HeroIllustration` component.
- **Recent timestamps:** `recentUsedAt` is stored per tool and rendered as localized relative time (`src/lib/relativeTime.ts`); older preference data is migrated.
- **Homepage expansion:** 10 featured tools are shown by default; View All / Explore All Tools reveals all 30. `recentUsedAt` drives the Recently Used panel; Settings and About are reachable from the new sidebar while search remains in the header.
- Additional tests for the homepage expansion, populated panels, Settings/About routes, recent-history clearing and relative-time formatting.

### Changed
- Local Playwright end-to-end runs, screenshot capture and visual QA now default to **Microsoft Edge** (`channel: 'msedge'`) instead of Chrome. CI explicitly sets `PW_CHANNEL=chromium` and still uses Playwright's bundled Chromium.
- `PW_CHANNEL` now accepts `msedge`/`edge` (local default), `chrome`, and `chromium`/`bundled`/`playwright`; invalid values fail fast with a clear error.
- Renamed the desktop Playwright project from `chromium` to `desktop`; it uses the `Desktop Edge` device profile when Edge is selected.
- Updated README (English and Chinese), CONTRIBUTING, TESTING, ARCHITECTURE, DECISIONS, issue templates and screenshots for the Edge-based local workflow.
- Verified the complete suite with Microsoft Edge 159.0.4402.72 locally; CI workflow remains Chromium-based.
- Re-ran the real-network smoke check in Edge: API Tester → GitHub API returned HTTP 200; DNS Lookup → AliDNS returned two A records for `example.com`; no browser errors.
- Updated the test suite and documentation for the redesign: 122 Vitest unit/component tests across 10 files and 31 passing Playwright tests (2 conditionally skipped) with Microsoft Edge; README (both languages), ARCHITECTURE, TESTING, DECISIONS and the docs screenshots were refreshed.
- Vercel deployment now uses a catch-all SPA rewrite to `index.html`, so direct visits to `/settings` and `/about` (and the app's 404 page) work in production instead of requiring the old `/tools/*`/`/category/*`-only rewrites.
- Improved the GitHub landing page: both READMEs now lead with a Live Demo badge and the full public URL, followed by a tighter value/privacy introduction and quick links. The GitHub repository description, Website link and Topics now describe and point to the live app.

### Fixed
- CI: pinned both GitHub Actions jobs to `ubuntu-24.04` because `ubuntu-latest` now resolves to Ubuntu 26.04, which Playwright 1.55.1 does not support; the E2E job previously failed at `playwright install --with-deps chromium` before running tests. Playwright upgrade is tracked as the longer-term fix (D23).

## [0.1.0] — 2026-12-22

The first public-ready release ships all 30 tools in six categories, the full bilingual interface, favorites/history, SEO basics, documentation, tests and CI.

### Added

#### Product
- 30 functional tools with independent `/tools/:slug` routes:
  - **JSON & Data:** JSON Formatter (Monaco), JSON Validator (line/column errors), JSON Minifier, JSON Diff, YAML Converter.
  - **Encoding & Decoding:** Base64 (standard + URL-safe), URL Encoder/Decoder, HTML Entity Converter, Unicode Converter, JWT Decoder (inspection only).
  - **Developer Utilities:** UUID Generator, Regex Tester (time-limited Web Worker), SQL Formatter, JavaScript Formatter, CSS Formatter (Prettier loaded on demand).
  - **Time & Numbers:** Timestamp Converter, Unix Time, Number Base Converter (BigInt, bases 2–36), Byte Converter, Cron Parser.
  - **Network & APIs:** HTTP Status Lookup, API Tester (direct browser requests, CORS disclosed), HTTP Header Parser, DNS Lookup (Cloudflare, Google and AliDNS DoH), IP Calculator.
  - **Images & More:** Image Compressor, Image to Base64, Hash Generator, Markdown Preview (raw HTML and remote images disabled), Color Converter.
- Registry-driven homepage, category pages, sidebar, global `Ctrl+K` / `Cmd+K` search, favorites and recently used tools.
- Favorites and recent history persisted in `localStorage`; search supports arrows, Enter and Escape, with focus management.
- Dark theme by default and a light theme, persisted before first paint to avoid flashing.
- English and Simplified Chinese interfaces with typed locale resources and runtime persistence.
- Lazy-loaded tool chunks; Monaco workers bundled locally; no CDN dependencies.
- Responsive layouts for desktop, tablet and mobile (navigation drawer under `lg`), skip link, focus rings, `prefers-reduced-motion`, semantic landmarks.
- Per-route document titles/descriptions, Open Graph/Twitter meta tags, favicon and robots.txt.

#### Security and privacy
- Local-first processing for 28 of 30 tools; only API Tester and DNS Lookup make user-initiated network requests, each with explicit in-page disclosure.
- JWT warning that decoding does not verify signatures.
- API Tester CORS warning and error reminder; no CORS bypass or proxy.
- Markdown rendered without raw HTML; remote images replaced with a placeholder; external links are `noopener noreferrer nofollow`.
- Input limits for text, regex, Markdown, URLs, images and image dimensions, regex matches, DNS answers and API responses.
- Regex evaluation runs in a Web Worker with a 1-second timeout to prevent catastrophic backtracking from freezing the UI.
- No `eval`, `new Function`, `dangerouslySetInnerHTML` or `innerHTML` usage.
- pnpm 11 `allowBuilds` allow-list (esbuild only).

#### Developer experience
- Strict TypeScript configuration, including key-parity checking for locale resources.
- 118 Vitest unit/component tests across 9 files covering JSON/YAML, encoding/JWT, developer helpers, time/numbers, network/API helpers, media helpers, registry, search, i18n and app shell behaviour.
- 29 passing Playwright tests (2 conditionally skipped) covering desktop + Pixel 7 layouts and real tool flows, including mocked CORS API/DNS endpoints.
- Screenshot capture script and real QA screenshots under `docs/screenshots/`.
- GitHub Actions CI with typecheck/test/build and Playwright jobs.
- Vercel and Netlify deployment configs with SPA rewrites for tool/category routes.
- MIT license, README (English + Simplified Chinese), CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, architecture/decision/testing docs, issue templates and pull request template.

### Known notes
- `VITE_GITHUB_URL` defaults to `https://github.com/devkit-tools/devkit`, a placeholder. Set it to the real repository URL before publishing.
- There is no hosted demo URL in this repository; deploy `dist/` to any static host with SPA fallback.
- DNS Lookup and API Tester depend on the selected provider, network access, and the target's CORS policy. Offline or CORS-blocked requests fail with a clear message. In the build environment, Cloudflare and Google DoH endpoints timed out, so AliDNS was added and live-verified; API Tester was live-verified against the GitHub API. Automated tests still use mocked endpoints.
- DNS and API UI tests use mocked CORS-enabled endpoints in CI so they do not depend on external network access. Real-provider queries still require the user's browser to reach the selected DoH provider (Cloudflare, Google or AliDNS).
- The Monaco editor chunk is intentionally lazy and therefore large (~3.3 MB raw / ~851 KB gzip); it is only fetched on the JSON Formatter page. Further trimming is tracked as a performance idea.
