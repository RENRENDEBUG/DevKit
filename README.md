<div align="center">

  [![Live Demo](https://img.shields.io/badge/LIVE_DEMO-Open_DevKit-2f81f7?style=for-the-badge)](https://renrendebug.github.io/DevKit/)

  **👉 Open the live app: [https://renrendebug.github.io/DevKit/](https://renrendebug.github.io/DevKit/)**<br />
  No install, no account — open the link and use all 30 tools.

  <img src="public/favicon.svg" width="76" height="76" alt="DevKit logo" />
  <h1>DevKit</h1>
  <p><strong>The Open Source Developer Toolbox</strong></p>
  <p>30 focused, privacy-friendly developer tools that run in your browser.</p>

  [![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![React 19](https://img.shields.io/badge/React-19-149eca.svg)](https://react.dev)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org)
  [![Vite 7](https://img.shields.io/badge/Vite-7-646cff.svg)](https://vite.dev)

  **[English](README.md) · [简体中文](README.zh-CN.md)**
</div>

---

**30 tools. One link. Nothing to install.**

DevKit is a free, open-source developer toolbox for everyday engineering tasks: JSON formatting and validation, encoding and decoding, timestamps, network lookups, images, hashes, colors, Markdown and more. Every tool has its own URL with a focused input → output workflow, copy and clear actions, validation errors and empty states. The interface ships in a deep-navy dark theme (default) with a matching light theme, in English and Simplified Chinese.

**Privacy is the default.** 28 of the 30 tools run entirely in your browser. The two exceptions are explicit and clearly labelled: **API Tester** sends the request you configure directly to the URL you enter, and **DNS Lookup** sends your query to the DNS-over-HTTPS provider you select. There is no DevKit backend and no DevKit proxy.

**Quick links:** [Use online](https://renrendebug.github.io/DevKit/) · [Highlights](#highlights) · [The 30 tools](#the-30-tools) · [Run locally](#getting-started) · [Deploy your own](#deployment) · [Contributing](#contributing)

## Screenshots

![DevKit homepage in dark mode](docs/screenshots/home-dark-desktop-fold.png)

| Global search (`Ctrl+K` / `Cmd+K`) | JSON Formatter with Monaco |
| --- | --- |
| ![Search dialog](docs/screenshots/search-dialog.png) | ![JSON Formatter](docs/screenshots/tool-json-formatter.png) |

| Base64 Encoder / Decoder | Homepage in light theme |
| --- | --- |
| ![Base64 tool](docs/screenshots/tool-base64.png) | ![Homepage in light mode](docs/screenshots/home-light-desktop.png) |

| Settings | About |
| --- | --- |
| ![Settings page](docs/screenshots/settings.png) | ![About page](docs/screenshots/about.png) |

<p align="center">
  <img src="docs/screenshots/home-dark-mobile.png" width="300" alt="DevKit on a mobile viewport" />
</p>

## Highlights

- **30 working tools** in six categories — every tool has its own page, input area, output area, copy action, clear action, validation errors and an empty state.
- **Local-first by default** — formatting, validation, conversion, hashing, image work and token inspection happen in the browser. No content is uploaded to DevKit.
- **Professional developer UI** — a deep-navy dark theme (default) with blue gradient accents, a matching light theme, an illustrated hero, color-coded 5-column tool cards, and populated Recently Used / Favorites / Open Source panels. Responsive from 360 px phones to wide desktops.
- **Fast to navigate** — registry-driven homepage with 10 featured tools and a View All expansion, a category sidebar, global `Ctrl+K` / `Cmd+K` search with keyboard navigation, favorites and recently used tools (with relative timestamps) stored locally, plus dedicated Settings and About pages.
- **Bilingual from day one** — English (default) and Simplified Chinese, with all interface copy kept in typed translation resources.
- **Lazy by design** — every tool is a separate lazy-loaded chunk. Monaco is only loaded on the JSON Formatter page; Prettier is only downloaded when you format JavaScript or CSS.
- **Open-source ready** — MIT licensed, typed strict TypeScript, 120+ unit tests, Playwright end-to-end tests, CI, issue templates and deployment configs.

## The 30 tools

| Category | Tool | What it does |
| --- | --- | --- |
| JSON & Data | JSON Formatter | Format, indent and validate JSON with clear error positions. Monaco-powered. |
| JSON & Data | JSON Validator | Validate JSON and report precise line and column errors. |
| JSON & Data | JSON Minifier | Remove insignificant whitespace and report how much was saved. |
| JSON & Data | JSON Diff | Compare two JSON documents and highlight additions, removals and changes. |
| JSON & Data | YAML Converter | Convert YAML → JSON or JSON → YAML. |
| Encoding | Base64 Encoder / Decoder | UTF-8 Base64 and unpadded Base64URL, in both directions. |
| Encoding | URL Encoder / Decoder | Percent-encode components or full URIs. |
| Encoding | HTML Entity Converter | Escape and unescape HTML entities safely. |
| Encoding | Unicode Converter | Convert text to `\uXXXX` / `\u{…}` escapes and back. |
| Encoding | JWT Decoder | Inspect JWT header, payload and signature. **Decoding is not signature verification.** |
| Development | UUID Generator | Generate 1–100 cryptographically random UUID v4 values. |
| Development | Regex Tester | Test patterns with flags, matches, capture groups and indices in a time-limited Web Worker. |
| Development | SQL Formatter | Format SQL with dialect, keyword case and indentation options. |
| Development | JavaScript Formatter | Format JavaScript with Prettier, downloaded on demand. |
| Development | CSS Formatter | Beautify CSS with Prettier, downloaded on demand. |
| Time & Numbers | Timestamp Converter | Convert Unix seconds/milliseconds, dates and ISO strings with locale-aware output. |
| Time & Numbers | Unix Time | Live Unix clock with an optional custom date and copyable fields. |
| Time & Numbers | Number Base Converter | Convert arbitrarily large integers between bases 2 and 36. |
| Time & Numbers | Byte Converter | Convert decimal (KB, MB…) and binary (KiB, MiB…) byte units. |
| Time & Numbers | Cron Parser | Parse five-field cron expressions and preview the next five runs. |
| Network & API | HTTP Status Lookup | Search common HTTP status codes by number, name or description. |
| Network & API | API Tester | Send HTTP requests from your browser and inspect status, headers, timing and body. **Browser CORS rules still apply and cannot be bypassed.** |
| Network & API | HTTP Header Parser | Turn raw HTTP headers into a table or JSON, with line-numbered errors. |
| Network & API | DNS Lookup | Query A, AAAA, CNAME, MX, NS, TXT, SOA and CAA records via Cloudflare, Google or AliDNS DNS-over-HTTPS. **Queries are sent to the selected provider.** |
| Network & API | IP Calculator | Calculate IPv4 network, broadcast, mask, wildcard, host range and host counts from CIDR. |
| Images & Others | Image Compressor | Compress/resize JPEG, PNG and WebP images locally with a quality slider and download option. |
| Images & Others | Image to Base64 | Turn a JPEG, PNG, WebP, GIF or AVIF image into a Base64 data URL. |
| Images & Others | Hash Generator | Compute MD5, SHA-1, SHA-256, SHA-384 and SHA-512 digests locally. |
| Images & Others | Markdown Preview | Safely render GitHub-flavoured Markdown. Raw HTML and remote images are disabled. |
| Images & Others | Color Converter | Convert colors between HEX, RGB, HSL and HSV, with a native color picker. |

**Local-first count:** 28 of 30 tools never send input anywhere. API Tester and DNS Lookup make network requests at your explicit request and clearly state where the data goes.

## Tech stack

- **React 19.1** with TypeScript 5.9 (strict) and Vite 7
- **Tailwind CSS 3.4** with CSS custom properties for theming
- **shadcn/ui-style primitives** built in `src/components/ui` (Button, Card, Badge, Input, Textarea, Select, Label, Alert) using `class-variance-authority`, `clsx` and `tailwind-merge`
- **React Router 7** with registry-driven routes
- **Lucide React** icons
- **Monaco Editor 0.52** — lazy-loaded only for the JSON Formatter, with workers bundled locally (no CDN)
- **Prettier 3** standalone + parser plugins — dynamically imported for JS/CSS formatting
- **Tool libraries:** `yaml`, `he`, `sql-formatter`, `cron-parser`, `ipaddr.js`, `jsonc-parser`, `spark-md5`, `react-markdown`, `remark-gfm`
- **Testing:** Vitest 3 + Testing Library + jsdom, and Playwright 1.55 (Microsoft Edge locally, bundled Chromium in CI; desktop + Pixel 7 viewports)

All versions are pinned in `package.json`; the lockfile is committed. Decisions and trade-offs are recorded in [docs/DECISIONS.md](docs/DECISIONS.md).

## Getting started

### Requirements

- Node.js **22.13+** (Node 24 recommended; this is the minimum required by the pinned pnpm 11.8.0)
- pnpm **11.x** — this repository pins `pnpm@11.8.0` via `packageManager` and uses `allowBuilds` in `pnpm-workspace.yaml`
- **Microsoft Edge** (Chromium) for the default local end-to-end and screenshot runs. No browser is required just to run the app. If Edge is unavailable, install Playwright's Chromium and use `PW_CHANNEL=chromium` (see below).

### Install and run

```bash
pnpm install
pnpm dev
```

Open <http://127.0.0.1:5173/> in Microsoft Edge.

```bash
pnpm build      # type-check and build the production bundle to dist/
pnpm preview    # serve dist/ at http://127.0.0.1:4173/
pnpm typecheck  # tsc --noEmit
pnpm test       # Vitest unit + component tests
pnpm test:e2e   # Playwright E2E (Microsoft Edge locally by default)
```

### End-to-end tests

Local end-to-end runs launch the installed **Microsoft Edge** by default (Playwright channel `msedge`). No Playwright browser download is needed on a machine with Edge. GitHub Actions runners do not ship Edge, so CI explicitly uses Playwright's bundled Chromium instead.

```bash
pnpm build
pnpm test:e2e   # local: uses Microsoft Edge
```

Browser selection can be overridden with `PW_CHANNEL`:

| `PW_CHANNEL` | Browser |
| --- | --- |
| unset | Microsoft Edge locally; bundled Chromium in CI |
| `msedge` or `edge` | Installed Microsoft Edge |
| `chrome` | Installed Google Chrome |
| `chromium` | Playwright's bundled Chromium (run `pnpm exec playwright install chromium` once) |

```powershell
# Windows PowerShell examples
$env:PW_CHANNEL='chrome'; pnpm test:e2e
$env:PW_CHANNEL='chromium'; pnpm test:e2e
```

```bash
# macOS / Linux examples
PW_CHANNEL=chrome pnpm test:e2e
PW_CHANNEL=chromium pnpm test:e2e
```

The Playwright configuration starts `pnpm preview` automatically, so run `pnpm build` first (or let the test command reuse an existing server). It fails with a clear message if an unsupported `PW_CHANNEL` value is supplied. Tests cover the redesigned homepage (10 featured → 30 expanded, populated panels, footer), search, themes, language switching, favorites/history, Settings and About, mobile navigation, all 30 routes, and real tool interactions including Monaco, the regex Web Worker, Prettier, image processing, hashing, Markdown safety, mocked API/DNS responses, and XSS/injection checks.

### Current verification snapshot

Last verified on **2026-12-22** in this environment (Windows, Node 24.20.0, pnpm 11.8.0, Microsoft Edge 159.0.4402.72 via Playwright channel `msedge`):

| Check | Result |
| --- | --- |
| `pnpm typecheck` | Pass |
| `pnpm test` | **10 test files, 122 tests passed** |
| `pnpm build` | Pass |
| `pnpm test:e2e` | **31 passed, 2 conditionally skipped** (desktop/mobile-only checks) |
| Real-browser visual QA | Desktop dark/light, tablet (768/1024), mobile, search, Settings/About and tool pages captured with no browser errors or horizontal overflow |
| Live GitHub Pages | **Online** at [renrendebug.github.io/DevKit](https://renrendebug.github.io/DevKit/) — homepage (10 → 30 cards), Base64 deep link, Settings and in-app 404 verified in Edge; no page errors |

See [docs/TESTING.md](docs/TESTING.md) for the test matrix and reproduction commands. Skipped Playwright cases are intentional: the "all 30 routes" sweep runs in the desktop project, and the mobile drawer check runs in the mobile project.

A real-network smoke check was also performed from this environment and re-confirmed in Microsoft Edge: API Tester successfully called `https://api.github.com/zen` (HTTP 200), and DNS Lookup returned two A records for `example.com` through AliDNS. The Cloudflare and Google DoH endpoints were unreachable from this test network, which is why **AliDNS** is offered as a third provider. Automated tests use intercepted/mocked endpoints, so provider availability may vary in your network.

## Privacy and security

DevKit is built so that the default answer to "where does my data go?" is **nowhere**.

- **No backend, accounts, analytics or telemetry.** Preferences (theme, language, favorites, recents) live in `localStorage` on your device.
- **Local processing for content tools.** JSON, YAML, Base64, URL, HTML entities, Unicode, JWT, UUID, regex, SQL, JS, CSS, timestamps, numbers, bytes, cron, IP, hashing, colors, Markdown and image tools run in your browser.
- **Explicit network tools.**
  - **API Tester** sends requests from the browser directly to the target URL. CORS is a browser security boundary; DevKit cannot and does not bypass it. Failures include a CORS reminder.
  - **DNS Lookup** sends the domain and record type to the selected Cloudflare, Google or AliDNS DNS-over-HTTPS endpoint. Do not query sensitive internal names.
- **JWT Decoder performs no signature verification.** It only Base64URL-decodes and displays the segments. Always verify tokens on a trusted server.
- **No `eval`, no `new Function`, no `dangerouslySetInnerHTML`.** React escapes rendered values.
- **Markdown safety.** Raw HTML is never enabled (no `rehype-raw`), links open with `rel="noopener noreferrer nofollow"`, and remote images are replaced with an inline placeholder so rendering Markdown cannot silently contact third-party servers.
- **Input limits.** Text tools cap input at 200,000 characters (regex strings at 20,000, Markdown at 100,000, URLs at 8,000). Images are capped at 10 MB for compression and 5 MB for Base64 conversion, with an 8,000 px per-side guard. API responses are truncated at 2 MB. Regex evaluation runs in a Worker with a 1-second timeout.
- **No secrets shipped.** No API keys, tokens or credentials are required or embedded. Environment variables are documented in `.env.example`.

Please report vulnerabilities responsibly — see [SECURITY.md](SECURITY.md).

## Internationalization and accessibility

- English is the default; Simplified Chinese is available from the header toggle. The choice persists in `localStorage`.
- Tool metadata (name/description) and every UI string live in `src/i18n/locales/en.ts` and `zh-CN.ts`. The Chinese resource is type-checked against the English shape, and a unit test verifies key parity.
- Technical tokens (HTTP methods, hash algorithm names, unit symbols, format names) remain in their standard form.
- Semantic landmarks (`header`, `nav`, `main`, `footer`), a skip-to-content link, labelled form controls, visible focus rings, `aria-pressed` on favorites, dialog semantics with focus trapping in search, Escape-to-close, `prefers-reduced-motion` support and responsive layouts are included.

## Project structure

```text
DevKit/
├─ .github/
│  ├─ ISSUE_TEMPLATE/
│  └─ workflows/ci.yml
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ DECISIONS.md
│  ├─ TESTING.md
│  └─ screenshots/
├─ public/                 # favicon, robots.txt
├─ scripts/                # screenshot and test helper scripts
├─ src/
│  ├─ app/                 # App.tsx, providers, homepage, Settings, About, 404, tool route
│  ├─ components/
│  │  ├─ common/           # search, logo, theme/language toggles, tool card, hero illustration
│  │  ├─ editor/           # lazy Monaco wrapper
│  │  ├─ layout/           # header, sidebar, mobile drawer, footer, shell
│  │  ├─ tools/            # ToolShell, panels, copy/clear, transform layout
│  │  └─ ui/               # shadcn-style primitives
│  ├─ hooks/               # theme, i18n prefs, favorites/recents, copy, search dialog
│  ├─ i18n/
│  │  ├─ index.tsx
│  │  └─ locales/{en,zh-CN}.ts
│  ├─ lib/                 # cn, clipboard, search, storage, limits, errors, site URLs, relativeTime
│  ├─ styles/index.css
│  ├─ test/setup.ts
│  ├─ tools/
│  │  ├─ json/             # JsonFormatter, JsonValidator, JsonMinifier, JsonDiff, YamlConverter, jsonTools
│  │  ├─ encoding/         # Base64Tool, UrlEncoder, HtmlEntities, UnicodeConverter, JwtDecoder, encodingTools
│  │  ├─ developer/        # UuidGenerator, RegexTester + worker, SqlFormatter, JsFormatter, CssFormatter, helpers
│  │  ├─ time/             # TimestampConverter, UnixTime, NumberBaseConverter, ByteConverter, CronParser, timeTools
│  │  ├─ network/          # HttpStatusLookup, ApiTester, HttpHeaderParser, DnsLookup, IpCalculator, helpers
│  │  ├─ media/            # ImageCompressor, ImageToBase64, HashGenerator, MarkdownPreview, ColorConverter, helpers
│  │  ├─ accents.ts        # per-tool gradient tone mapping for cards and icons
│  │  ├─ categories.ts
│  │  ├─ registry.ts       # single source of truth for all 30 tools
│  │  └─ types.ts
│  └─ main.tsx
├─ tests/
│  ├─ app/                 # React Testing Library tests
│  ├─ e2e/                 # Playwright specs (app shell + tools)
│  └─ tools/               # pure logic tests per category
├─ CONTRIBUTING.md
├─ CODE_OF_CONDUCT.md
├─ SECURITY.md
├─ CHANGELOG.md
├─ LICENSE
├─ package.json
├─ pnpm-lock.yaml
├─ pnpm-workspace.yaml
├─ playwright.config.ts
├─ tailwind.config.ts
├─ vite.config.ts
└─ vitest.config.ts
```

## Architecture in brief

- **Tool registry:** `src/tools/registry.ts` defines every tool's `id`, canonical English name/description, category, path, keywords, icon, privacy mode, status and lazy component. The homepage, category pages, sidebar, global search and router all read from this one registry, so counts and links cannot drift.
- **Homepage layout:** the dashboard renders 10 featured tools first and expands to all 30 on View All / Explore All Tools. Below the cards, Recently Used, Favorites and Open Source panels reflect locally stored preferences; `src/tools/accents.ts` supplies the color tone for each tool's card and icon.
- **Preferences:** `src/hooks/useToolPreferences.tsx` stores favorites, recents and recent-used timestamps under `devkit-preferences`; older saved shapes are migrated. The Settings page lets users switch theme/language and clear favorites, history or all preferences.
- **Lazy loading:** each tool is imported with `React.lazy`; heavy dependencies (Monaco, Prettier, sql-formatter, Markdown renderer, etc.) stay in their own chunks.
- **Tool shell:** every tool route renders through `ToolRoute` → `ToolShell`, giving consistent breadcrumbs, title/description, privacy notice, lazy fallback, error boundary and recently-used tracking.
- **Pure logic first:** domain logic lives in category-level helper modules with no React dependency, and is tested directly with Vitest. UI components stay focused on interaction and presentation.
- **Typed errors:** pure helpers throw `ToolError` with an i18n key; the UI translates them. No user-facing error string is hardcoded in logic.
- **Localization:** a small typed i18n context (`useI18n`) avoids a runtime dependency; missing keys fall back to English, and key shape parity is enforced by TypeScript plus tests.

For a deeper walkthrough, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Deployment

The production build is a static site in `dist/`. The app uses `BrowserRouter`, so the host must serve `index.html` for client-side routes. The project is live at <https://renrendebug.github.io/DevKit/>.

- **GitHub Pages (live):** <https://renrendebug.github.io/DevKit/>. `.github/workflows/pages.yml` builds with the repository's Pages base path (`/DevKit/`), copies `index.html` to `404.html` so deep links resolve on this static host, and deploys on every push to `main`. Pages is configured to use **GitHub Actions** as its source. For a fork, enable Settings → Pages → Build and deployment → Source → GitHub Actions once before the workflow can deploy.
- **Vercel:** `vercel.json` is included. Import the repository, and Vercel will run `pnpm build` and publish `dist/`. A catch-all rewrite serves `index.html`, so direct visits to tool, category, Settings and About URLs work (and unknown URLs show the app's own 404 page).
- **Netlify:** `netlify.toml` is included with a `/* → /index.html` (200) redirect, Node 22 and pnpm build settings.
- **Other static hosts:** build with `pnpm build`, upload `dist/`, and add an SPA fallback from all unknown paths to `/index.html`.
- **Subpath hosting / GitHub Pages-style URLs:** set `VITE_BASE=/your-subpath/` at build time (the Pages workflow derives it automatically). The router basename follows Vite's base. For hosts without rewrite rules, also serve `index.html` as the 404 document for deep links.
- **No environment variables are required to build.** Optional variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_GITHUB_URL` | `https://github.com/RENRENDEBUG/DevKit` | Target of the header, homepage, sidebar and footer GitHub links. Override it if you publish a fork. |
| `VITE_BASE` | `/` | Public base path (reverse proxy subpath, GitHub Pages project sites). |

Copy `.env.example` to `.env.local` to override them locally. The default GitHub URL points to the project repository, [RENRENDEBUG/DevKit](https://github.com/RENRENDEBUG/DevKit).

## What is intentionally out of scope

- No backend proxy for API Tester or DNS Lookup. That would change the privacy model and CORS behaviour.
- No JWT signature verification in the browser. That requires key handling and trust decisions better made server-side.
- No arbitrary HTML rendering in Markdown Preview. Raw HTML and remote images stay disabled by default.
- No telemetry, user accounts, cloud sync or AI features.

## Roadmap ideas

- More tools and categories (Date duration, JSON Schema, .env parser, image format conversion, etc.)
- Import/export of preferences and favorites
- Optional PWA/offline shell for static assets
- Additional languages beyond English and Simplified Chinese
- A formal accessibility audit (axe/Lighthouse) in CI

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md), follow the [Code of Conduct](CODE_OF_CONDUCT.md), and run the full local checks before opening a pull request. Good first issues include adding a tool, improving copy, adding tests, and refining mobile/accessibility details.

## License

DevKit is released under the [MIT License](LICENSE).

## Acknowledgements

Built with React, Vite, TypeScript, Tailwind CSS, React Router, Lucide, Monaco Editor, Prettier, and the open-source libraries listed in `package.json`. UI primitives follow the shadcn/ui conventions and design vocabulary. Thanks to the maintainers of all these projects.
