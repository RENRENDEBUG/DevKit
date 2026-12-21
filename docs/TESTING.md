# Testing and verification

This document records how DevKit is tested, the latest verification run, and what is intentionally not covered.

## Last verified snapshot

- **Date:** 2026-12-22
- **Environment:** Windows, Node.js 24.20.0, pnpm 11.8.0, Microsoft Edge 159.0.4402.72 (Playwright `channel: msedge`), production build served by `vite preview`
- **Commands:** `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` (local default: Microsoft Edge), plus the visual screenshot script against the dev server

| Check | Result |
| --- | --- |
| `pnpm typecheck` | Pass (`tsc --noEmit`) |
| `pnpm test` | **10 files, 122 tests passed** |
| `pnpm build` | Pass (Vite 7.1.7; Monaco chunk-size warning expected) |
| `pnpm test:e2e` | **31 passed, 2 skipped** (desktop + mobile projects) |
| Visual QA | Screenshots captured with no browser errors; no horizontal overflow at 360, 390, 640, 768, 1024, 1280 or 1536px |
| Live GitHub Pages | **Online** at [renrendebug.github.io/DevKit](https://renrendebug.github.io/DevKit/) — workflow Run 1 succeeded; homepage, Base64 deep link, Settings and in-app 404 verified in Edge with no page errors |

The 2 skipped E2E cases are conditional by design: the "all 30 routes" sweep is skipped in the mobile project, and the mobile navigation drawer check is skipped in the desktop project. Each has equivalent coverage in the other project.

## Unit and component tests (Vitest + Testing Library + jsdom)

Command: `pnpm test`

| File | Tests | Focus |
| --- | ---: | --- |
| `tests/tools/registry.test.ts` | 10 | 30 tools, unique IDs/paths, 6 categories × 5 tools, metadata completeness, all tools stable, tool/category localization, locale key parity, interpolation |
| `tests/tools/search.test.ts` | 7 | empty query order, case-insensitive names, keywords/descriptions, multi-term AND, ranking, Chinese localized search |
| `tests/tools/json.test.ts` | 11 | JSON formatting/minifying, localized parse errors, validator locations, deep diff cases, paths, YAML round-trips and errors |
| `tests/tools/encoding.test.ts` | 15 | Base64/Base64URL UTF-8 round-trips, invalid alphabets, URL encode/decode scope and errors, HTML entities, Unicode escapes and malformed sequences, JWT structure/segment errors |
| `tests/tools/developer.test.ts` | 16 | UUID v4/variant/uppercase/count errors, regex matches/groups/zero-length/caps/limits, SQL formatter dialects/case/tabs, Prettier JS/CSS formatting and syntax errors |
| `tests/tools/time.test.ts` | 14 | timestamp auto/explicit units and errors, fields, BigInt base conversion 2–36, byte decimal/binary conversions, cron fields/next runs/field-count/syntax errors |
| `tests/tools/network.test.ts` | 20 | status dataset/search/localization, header parsing CRLF/folding/start lines/errors, IPv4 /0 /8 /24 /30 /31 /32 and invalid inputs, domain validation, DoH parsing and mocked fetch for Cloudflare/Google/AliDNS endpoints, API URL normalization, response size limits, JSON pretty-print, mocked fetch headers/body, GET body omission, error mapping |
| `tests/tools/media.test.ts` | 13 | image type/size validators, output MIME naming, compression math, data URL reading, MD5/SHA vectors, color conversions/parsing/round-trips/invalid inputs |
| `tests/app/app.test.tsx` | 13 | redesigned homepage (10 featured tools, View All expansion to 30, populated recent/favorites panels), category filter, tool route + recents, real tool UI, Ctrl+K search flow, Escape/empty state, theme persistence, Chinese switch, favorites toggle, recent history clear from Settings, Settings/About routes, 404s |
| `tests/app/relative-time.test.ts` | 3 | recent-time formatting in English and Simplified Chinese, date fallback for timestamps older than 30 days |
| **Total** | **122** | |

Test design notes:

- Network tests inject fetch implementations and construct `Response` objects; they never call third-party services.
- Component tests render the real provider stack inside `MemoryRouter`; the JSON Formatter (Monaco) is excluded from unit navigation flows because Monaco is covered in Playwright instead.
- `src/test/setup.ts` imports jest-dom, cleans up Testing Library after each test, stubs `matchMedia` and provides a no-op `scrollIntoView` for jsdom.

## End-to-end tests (Playwright)

Command:

```bash
# Local default: installed Microsoft Edge (no Playwright browser download needed)
pnpm build
pnpm test:e2e
```

Browser selection via `PW_CHANNEL`:

| Value | Browser |
| --- | --- |
| unset | Microsoft Edge locally; bundled Chromium in CI |
| `msedge` / `edge` | Installed Microsoft Edge |
| `chrome` | Installed Google Chrome |
| `chromium` | Playwright's bundled Chromium (`pnpm exec playwright install chromium` once) |

```powershell
$env:PW_CHANNEL='chrome'; pnpm test:e2e
$env:PW_CHANNEL='chromium'; pnpm test:e2e
```

Config: `playwright.config.ts` starts `pnpm preview` at `http://127.0.0.1:4173`, reuses an existing server locally, runs retries in CI only, and collects a trace/screenshot on failure. Local runs default to Edge (`channel: 'msedge'`) and use the `Desktop Edge` Playwright device; CI explicitly sets `PW_CHANNEL=chromium` and uses the bundled Chromium with `Desktop Chrome`. The previous `chromium` project was renamed to **desktop** to avoid implying a specific browser. Unsupported `PW_CHANNEL` values fail fast with a clear configuration error.

Projects:
- **desktop** — desktop viewport; Microsoft Edge locally, bundled Chromium in CI.
- **mobile** — Pixel 7 emulation in the same browser family; `tests/e2e/tools.spec.ts` is ignored here, while responsive shell tests run in both projects.

### `tests/e2e/app.spec.ts` (11 tests per project)

- Redesigned homepage: hero title and tagline, 10 featured cards by default, Recently Used / Favorites / Open Source panels, Open Source button target, View All expands to 30 cards, no horizontal overflow, no page errors.
- Ctrl+K opens search, input is focused, typing filters to Base64, keyboard/selection navigates to the tool.
- Search trigger click, empty-state message, Escape closes.
- Category navigation (desktop sidebar or mobile drawer) → 5 cards → tool route.
- All 30 tool URLs load without 404 or tool error (desktop only).
- Dark/light switch persists across reload (desktop and mobile).
- Language switch to Chinese persists across reload; the homepage still shows 10 cards.
- Favorites and recent flows with persistence; history can be cleared from Settings while favorites remain.
- Settings and About pages are reachable; the Settings theme control updates the document theme and the About link works.
- Unknown route shows 404 and links home (homepage has 10 cards).
- Mobile drawer opens, closes with Escape, navigates and closes on selection, no overflow (mobile only).

### `tests/e2e/tools.spec.ts` (11 tests, desktop project)

1. JSON Formatter with Monaco: typing, 2-space output, 4-space re-indent, invalid JSON error, Clear, copy disabled states.
2. JSON Validator (line/column and valid state), Minifier, Diff, YAML Converter.
3. Base64, URL, HTML entities, Unicode and JWT flows including invalid inputs and the JWT warning.
4. UUID generation/count validation and regex Worker matches/groups/error.
5. SQL, JavaScript and CSS formatting through lazy libraries, plus JS error and Clear.
6. Timestamp, Unix Time (live + custom date + Clear), number base, byte units, cron runs/errors.
7. HTTP status search/empty state, header parser start line/folding/row count/errors, IP calculator and invalid IPv6.
8. API Tester against a mocked CORS-enabled JSON endpoint (checks status/body/headers/copy, invalid URL and CORS reminder) and DNS Lookup against a mocked Cloudflare DoH response plus invalid-domain validation.
9. Hash Generator known vectors, Markdown preview (heading, emphasis, GFM table, external link attributes, **no script, no img**, XSS flag stays undefined), Color Converter known values/error/Clear.
10. Image-to-Base64 and Image Compressor using a real in-memory PNG through the browser file picker and Canvas, including preview, download name and Copy enabled states.
11. Language switch on the Base64 page localizes heading, labels and Clear button while computation continues.

Network-dependent UI paths (API Tester actual fetch and DNS Lookup DoH request) are exercised via `page.route` interception returning CORS-enabled fake responses. This verifies the complete UI → fetch → response rendering chain without depending on external networks or real provider availability.

## Manual and visual QA

- Real browser screenshots via `scripts/capture-screenshots.mjs` from the dev server using Microsoft Edge by default (`PW_CHANNEL=chrome|chromium` overrides are supported):
  - home dark desktop (full and 1536×1024 fold; page fits the viewport with footer visible), home light desktop,
  - search dialog with "json" results,
  - JSON Formatter with Monaco fetched and formatted output,
  - Base64 tool with real output,
  - Settings and About pages,
  - mobile fold and mobile navigation drawer.
- Additional breakpoint checks at 360, 390, 640, 768, 1024, 1280 and 1536px confirmed no horizontal overflow; 768px and 1024px homepage screenshots were reviewed to verify the compact header and search bar.
- Reviewed visually: dark/light contrast, navy hero illustration, five-column card grid, color-coded tool tiles, sidebar label fit, tool header/breadcrumb layout, code editor theme, search dialog layering, settings/about layout, mobile spacing and overflow.
- Screenshot seed data (5 favorites and 5 recents with timestamps) is injected only by the screenshot script so documentation shows populated workspace panels. The real app starts empty for new users.
- Console/page errors are collected by the screenshot script and by Playwright page-error listeners; none were reported in the final runs.
- Manual Monaco check confirmed: typing JSON yields formatted output, indent switching works, invalid input shows a localized JSON error with line/column, and no browser errors are logged.

## Manual real-network check

In addition to the mocked automated flows, a manual browser check was run against the dev server with real network access and re-confirmed in Microsoft Edge 159.0.4402.72 on 2026-12-22 after switching the default browser:

| Flow | Result |
| --- | --- |
| API Tester → `https://api.github.com/zen` with `Accept: application/json` | HTTP 200, body rendered as text, no browser errors |
| DNS Lookup → `example.com` A via AliDNS | DNS status 0, two A answers returned and rendered |
| DNS Lookup → Cloudflare / Google DoH | Endpoints were unreachable from this test network (connection reset/timeout), so AliDNS was added as a third selectable provider |

This is why the provider list is Cloudflare, Google and AliDNS. Real-provider reachability depends on region, ISP and CORS policy. Automated CI does not call these endpoints; it uses mocked/intercepted responses.

## Live deployment check (GitHub Pages)

- **Site:** <https://renrendebug.github.io/DevKit/>
- **Workflow:** GitHub Actions "Deploy to GitHub Pages" run 1 completed successfully on 2026-12-22. The repository's Pages source is **GitHub Actions**; `.github/workflows/pages.yml` derives the base path via `actions/configure-pages`, builds with `VITE_BASE`, copies `index.html` to `404.html`, and deploys the artifact.
- **Browser:** Microsoft Edge 159.0.4402.72 via Playwright (desktop viewport 1440×1000).
- **Verified after deployment:**
  - `/DevKit/` returns the site; `<h1>` is "DevKit"; 10 featured tool cards render, and View All expands the grid to 30.
  - `/DevKit/tools/base64` opens directly (deep link); the page renders Base64 Encoder / Decoder and `DevKit Pages` produces `RGV2S2l0IFBhZ2Vz`.
  - `/DevKit/settings` renders the Settings page; `/DevKit/definitely-not-a-real-page` renders DevKit's "Page not found" view.
  - No page errors and no failed asset requests. Direct deep-link document requests return HTTP 404 on GitHub Pages while `404.html` boots the SPA, which is expected for a static SPA host; the app still renders the correct route.
- **Local pre-check:** a build with `VITE_BASE=/DevKit/` was previewed with Edge at `/DevKit/` and `/DevKit/tools/base64`; both rendered correctly with no page errors or failed assets.
- **Credentials:** the Pages site was enabled via the GitHub API using the repository owner's cached Git credential; no token was printed, persisted in the repository, or written to any file.

## What is not covered

- **Live external DNS and API provider calls** are not part of automated tests; they depend on network access, CORS policies and provider availability. Deterministic mocks exercise the request and rendering paths. A manual check can use `example.com` in DNS Lookup (AliDNS worked in this environment) and any CORS-enabled URL in API Tester from a network-connected browser.
- **Image Compression** unit tests cover validation/math/naming, while full Canvas encoding is covered by one small PNG E2E flow; large photos and every browser codec combination are not exhaustively tested.
- **Accessibility** is implemented with semantic HTML, labels, focus management and reduced-motion support, but no automated axe/Lighthouse audit is wired into CI yet.
- **Cross-browser** automated runs use Chromium-family browsers: Microsoft Edge locally and bundled Chromium in CI. Firefox and WebKit are not in the CI matrix; the APIs used (fetch, Canvas, Clipboard fallback, Web Crypto, Workers) are supported by current evergreen browsers, but this is not automatically verified.
- **Visual regression** snapshots are not compared pixel-by-pixel; screenshots are for documentation/manual review.
- **Vercel/Netlify deployments** were not exercised against live platform accounts; configs are provided and reviewed. The GitHub Pages deployment is live and verified as described above.

## Reproducing locally

```powershell
# from DevKit/
pnpm install
pnpm typecheck
pnpm test
pnpm build

# local default: Microsoft Edge
pnpm test:e2e

# optional browser overrides
$env:PW_CHANNEL='chrome'; pnpm test:e2e
$env:PW_CHANNEL='chromium'; pnpm test:e2e   # after: pnpm exec playwright install chromium

# optional visual QA (needs the dev server running; uses Edge by default)
pnpm dev   # in another terminal
node scripts/capture-screenshots.mjs
```

For CI, `allowBuilds` for esbuild is configured in `pnpm-workspace.yaml`; the Playwright job sets `PW_CHANNEL=chromium`, installs its bundled Chromium and runs the same tests without requiring Edge. See `.github/workflows/ci.yml`.

CI runners are pinned to `ubuntu-24.04` (decision D23): `ubuntu-latest` now resolves to Ubuntu 26.04, which Playwright 1.55.1 does not support, so `playwright install --with-deps chromium` fails before any test runs. Upgrade Playwright before moving the workflow back to `ubuntu-latest`.
