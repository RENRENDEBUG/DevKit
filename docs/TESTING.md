# Testing and verification

This document records how DevKit is tested, the latest verification run, and what is intentionally not covered.

## Last verified snapshot

- **Date:** 2026-12-22
- **Environment:** Windows, Node.js 24.20.0, pnpm 11.8.0, Google Chrome 159 (Playwright `channel: chrome`), production build served by `vite preview`
- **Commands:** `pnpm typecheck`, `pnpm test`, `pnpm build`, `PW_CHANNEL=chrome pnpm test:e2e`, plus the visual screenshot script against the dev server

| Check | Result |
| --- | --- |
| `pnpm typecheck` | Pass (`tsc --noEmit`) |
| `pnpm test` | **9 files, 118 tests passed** |
| `pnpm build` | Pass (Vite 7.1.7; Monaco chunk-size warning expected) |
| `pnpm test:e2e` | **29 passed, 2 skipped** (desktop + mobile projects) |
| Visual QA | Screenshots captured with no browser errors and no mobile horizontal overflow |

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
| `tests/app/app.test.tsx` | 12 | homepage 30 cards and workspace sections, category filter, tool route + recents, real tool UI, Ctrl+K search flow, Escape/empty state, theme persistence, Chinese switch, favorites toggle, recent history clear, 404s |
| **Total** | **118** | |

Test design notes:

- Network tests inject fetch implementations and construct `Response` objects; they never call third-party services.
- Component tests render the real provider stack inside `MemoryRouter`; the JSON Formatter (Monaco) is excluded from unit navigation flows because Monaco is covered in Playwright instead.
- `src/test/setup.ts` imports jest-dom, cleans up Testing Library after each test, stubs `matchMedia` and provides a no-op `scrollIntoView` for jsdom.

## End-to-end tests (Playwright)

Command:

```bash
pnpm exec playwright install chromium   # once, or use PW_CHANNEL=chrome with local Chrome
pnpm build
pnpm test:e2e
```

Config: `playwright.config.ts` starts `pnpm preview` at `http://127.0.0.1:4173`, reuses an existing server locally, runs retries in CI only, and collects a trace/screenshot on failure.

Projects:
- **chromium** — Desktop Chrome.
- **mobile** — Pixel 7; `tests/e2e/tools.spec.ts` is ignored here, while responsive shell tests run in both projects.

### `tests/e2e/app.spec.ts` (10 tests per project)

- Homepage hero, stats, favorites/recent empty panels, 30 cards, six category sections, GitHub link, no horizontal overflow, no page errors.
- Ctrl+K opens search, input is focused, typing filters to Base64, keyboard/selection navigates to the tool.
- Search trigger click, empty-state message, Escape closes.
- Category navigation (desktop sidebar or mobile drawer) → 5 cards → tool route.
- All 30 tool URLs load without 404 or tool error (desktop only).
- Dark/light switch persists across reload (desktop and mobile).
- Language switch to Chinese persists across reload.
- Favorites and recent flows with persistence and Clear history.
- Unknown route shows 404 and links home.
- Mobile drawer opens, Escape closes, navigation closes drawer, no overflow (mobile only).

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

- Real browser screenshots via `scripts/capture-screenshots.mjs` from the dev server using Chrome:
  - home dark desktop (full and fold), home light desktop,
  - search dialog with "json" results,
  - JSON Formatter with Monaco fetched and formatted output,
  - Base64 tool with real output,
  - mobile fold and mobile navigation drawer.
- Reviewed visually: dark/light contrast, sidebar category label fit, cards without "in development" badges, tool header/breadcrumb layout, code editor theme, search dialog layering, mobile spacing and overflow.
- Console/page errors are collected by the screenshot script and by Playwright page-error listeners; none were reported in the final runs.
- Manual Monaco check confirmed: typing JSON yields formatted output, indent switching works, invalid input shows a localized JSON error with line/column, and no browser errors are logged.

## Manual real-network check

In addition to the mocked automated flows, a manual browser check was run on 2026-12-22 against the dev server with real network access:

| Flow | Result |
| --- | --- |
| API Tester → `https://api.github.com/zen` with `Accept: application/json` | HTTP 200, body rendered as text, no browser errors |
| DNS Lookup → `example.com` A via AliDNS | DNS status 0, two A answers returned and rendered |
| DNS Lookup → Cloudflare / Google DoH | Endpoints were unreachable from this test network (connection reset/timeout), so AliDNS was added as a third selectable provider |

This is why the provider list is Cloudflare, Google and AliDNS. Real-provider reachability depends on region, ISP and CORS policy. Automated CI does not call these endpoints; it uses mocked/intercepted responses.

## What is not covered

- **Live external DNS and API provider calls** are not part of automated tests; they depend on network access, CORS policies and provider availability. Deterministic mocks exercise the request and rendering paths. A manual check can use `example.com` in DNS Lookup (AliDNS worked in this environment) and any CORS-enabled URL in API Tester from a network-connected browser.
- **Image Compression** unit tests cover validation/math/naming, while full Canvas encoding is covered by one small PNG E2E flow; large photos and every browser codec combination are not exhaustively tested.
- **Accessibility** is implemented with semantic HTML, labels, focus management and reduced-motion support, but no automated axe/Lighthouse audit is wired into CI yet.
- **Cross-browser** automated runs use Chromium. Firefox and WebKit are not in the CI matrix; the APIs used (fetch, Canvas, Clipboard fallback, Web Crypto, Workers) are supported by current evergreen browsers, but this is not automatically verified.
- **Visual regression** snapshots are not compared pixel-by-pixel; screenshots are for documentation/manual review.
- **Real-host deployment** (Vercel/Netlify rewrites) was not exercised against live platform accounts; configs are provided and reviewed.

## Reproducing locally

```powershell
# from DevKit/
pnpm install
pnpm typecheck
pnpm test
pnpm build

$env:PW_CHANNEL='chrome'
pnpm test:e2e

# optional visual QA (needs the dev server running)
pnpm dev   # in another terminal
node scripts/capture-screenshots.mjs
```

For CI, `allowBuilds` for esbuild is configured in `pnpm-workspace.yaml`; Playwright installs its bundled Chromium and does not set `PW_CHANNEL`. See `.github/workflows/ci.yml`.
