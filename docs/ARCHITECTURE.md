# Architecture

This document explains how DevKit is put together, why the main boundaries exist, and where to make changes.

## Goals

1. Ship 30 genuinely useful tools, each with a complete input → output workflow.
2. Keep user content on the device unless the user explicitly uses a network tool.
3. Keep the app fast by loading heavy dependencies only when a tool needs them.
4. Make adding a tool predictable and cheap, without centralising everything in one component.
5. Present a professional, consistent bilingual interface in dark and light themes.

## Runtime overview

```text
main.tsx
└─ BrowserRouter (basename follows VITE_BASE)
   └─ AppProviders
      ├─ I18nProvider            (devkit-language, html lang)
      ├─ ThemeProvider           (devkit-theme, html.dark)
      ├─ ToolPreferencesProvider (favorites, recent + timestamps in devkit-preferences)
      └─ SearchDialogProvider    (Ctrl/Cmd+K state)
         └─ App
            └─ Routes
               ├─ AppShell
               │  ├─ skip link
               │  ├─ Header        (logo, search, theme, language, GitHub, mobile menu)
               │  ├─ desktop Sidebar
               │  ├─ main → Outlet
               │  │   ├─ "/"                     HomePage (dashboard)
               │  │   ├─ "/category/:categoryId"  HomePage (category tool grid)
               │  │   ├─ "/tools/:toolId"         ToolRoute → ToolShell → lazy tool
               │  │   ├─ "/settings"              SettingsPage
               │  │   ├─ "/about"                 AboutPage
               │  │   └─ "*"                     NotFoundPage
               │  ├─ Footer
               │  ├─ MobileSidebar (dialog drawer)
               │  └─ SearchDialog  (portal, combobox/listbox-like results)
```

`main.tsx` wraps the app in `BrowserRouter` and the provider stack; `AppProviders` can be reused in tests inside a `MemoryRouter`.

## Routing

Routes are intentionally generic:

| Path | Component | Notes |
| --- | --- | --- |
| `/` | `HomePage` | illustrated hero, 10 featured tool cards (expandable to 30), Recently Used / Favorites / Open Source panels |
| `/category/:categoryId` | `HomePage` | reads the category from the registry and shows its 5 tools; unknown IDs render the 404 page |
| `/tools/:toolId` | `ToolRoute` | looks up the registry entry by ID |
| `/settings` | `SettingsPage` | theme and language controls, local favorites/history management, privacy link |
| `/about` | `AboutPage` | project mission, privacy summary, 30-tool/stack cards, external project links |
| `*` | `NotFoundPage` | friendly 404 with a link home |

### Homepage dashboard

The homepage is a dashboard rather than a flat list. `src/app/HomePage.tsx` defines a featured order for 10 tools, shows them in up to five columns at wide viewports, and reveals the remaining 20 through **View All** (or the hero's **Explore All Tools**, which also scrolls to the grid). Below the grid, three panels show **Recently Used** (with relative time from `src/lib/relativeTime.ts`), **Favorites**, and **Open Source**; each expands to show all entries when it has more than three. Panels have dedicated empty states.

`src/tools/accents.ts` maps each tool ID to a gradient tile tone (icon background and hover accents) shared by the homepage grid, search results, sidebar lists and tool headers. Category icons and gradient classes live in `src/tools/categories.ts`. `src/components/common/HeroIllustration.tsx` is an original decorative SVG of a laptop, code brackets and orbiting shapes; the page `<h1>` carries `aria-label="DevKit"` so the split “Dev/Kit” spans still expose the full accessible name.

On `/category/:categoryId` the same page renders a simpler category header and the five cards for that category. `/settings` and `/about` are implemented in `src/app/SettingsPage.tsx` and `src/app/AboutPage.tsx`.

`ToolRoute` keys `ToolShell` by tool ID so moving between two tools remounts the page, resets lazy state, and records the new tool as recently used. Individual tool URLs are stable (`/tools/json-formatter`), human-readable, and shareable.

`BrowserRouter` produces clean URLs. Static hosts therefore need an SPA fallback for `/tools/*` and `/category/*` (see `vercel.json`, `netlify.toml`). `VITE_BASE` becomes Vite's `base`, and the router's `basename` is derived from it for subpath deployments.

## Tool registry

`src/tools/registry.ts` is the single source of truth. Each entry is created through `defineTool` and has:

| Field | Purpose |
| --- | --- |
| `id` | stable kebab-case identifier; also the route slug and preference key |
| `name`, `description` | canonical English metadata kept in the registry (display text comes from i18n) |
| `category` | one of six category IDs |
| `path` | derived as `/tools/${id}` |
| `keywords` | English/Chinese search terms beyond the visible name/description |
| `component` | `React.lazy` import of the tool page |
| `icon` | Lucide component used in cards, search, sidebars and headers |
| `privacy` | `local`, `browser-network`, or `doh`; drives the page privacy notice |
| `status` | `stable` or `planned`; all 30 shipped tools are `stable` |

Derived helpers: `tools`, `toolMap`, `getToolById`, `getToolsByCategory`, `isKnownToolId`. Every consumer (homepage, category pages, sidebar, search dialog, router, preference validation, tests) uses these instead of a duplicate list.

`src/tools/categories.ts` holds the six category definitions (ID, route, icon, accent classes, i18n keys). Tailwind classes are written out literally for all categories so the content scanner keeps them.

### Adding a tool

1. Add pure logic and tests in `src/tools/<category>/` and `tests/tools/`.
2. Build a page component that composes `ToolPanel`/`TextTransformLayout` etc.
3. Add locale entries (`tools.<id>` metadata, `toolUi.<id>` UI copy; plus any `errors.*` keys).
4. Add a lazy `const X = lazy(() => import(...))` and a `defineTool` entry with `component`, `status: 'stable'`, icon, keywords and privacy mode.
5. Add the E2E flow and update documentation/test counts.

The `ComingSoon` component remains in `src/components/tools/` as a fallback for tools that are registered with `status: 'planned'` before implementation. No current tool uses it; all 30 are `stable`.

## Tool shell

Every tool page is rendered by `ToolShell` inside `ToolRoute`:

- breadcrumbs (Home → category → tool),
- tool icon tile, localized h1, category badge, status badge,
- localized description,
- local-privacy line for `local` tools or a warning Alert for network tools,
- `ToolErrorBoundary` around a `Suspense` boundary around the lazy tool component.

`ToolErrorBoundary` catches render and chunk-load errors and offers a reload action. `ToolSkeleton` is the Suspense fallback. `ToolShell` also calls `useDocumentMeta` and adds the tool to recents in an effect.

### Shared tool building blocks

| Component | Responsibility |
| --- | --- |
| `ToolPanel` | bounded card with optional header and actions |
| `TextTransformLayout` | standard input → error → output layout with clear, copy, empty state and error alert |
| `CopyButton` | Clipboard API + legacy fallback, accessible copied/failed states |
| `ClearButton` | consistent clear/reset action |
| `AsyncFormatTool` | explicit-action async formatting (JS/CSS), request-ID race guard, loading and stale-output handling |
| `TimestampFieldList` | copyable timestamp field rows shared by Timestamp Converter and Unix Time |
| `EmptyState` | icon + title + optional description/action |
| `Alert`, `Badge`, `Button`, `Card`, `Input`, `Textarea`, `Select`, `Label` | shadcn/ui-style primitives in `src/components/ui/` |

## State management

There is no global state library. Client state is deliberately small:

| Context | Persistence key | Notes |
| --- | --- | --- |
| `useTheme` | `devkit-theme` (`dark` / `light`) | default dark; updates `html.dark`, `color-scheme` and `theme-color` |
| `useI18n` | `devkit-language` (`en` / `zh-CN`) | updates `html.lang`; English fallback for missing keys |
| `useToolPreferences` | `devkit-preferences` (`{ favorites, recent, recentUsedAt }`) | validates IDs against the registry; recents capped at 8, deduped, newest first; timestamps drive relative-time labels; older saved shapes are migrated; exposes clear-favorites, clear-history and reset actions |
| `useSearchDialog` | none (state only) | global Ctrl/Cmd+K listener; toggles dialog |

`src/lib/storage.ts` wraps `localStorage` in `try/catch` so blocked storage does not crash the app. `index.html` has a tiny inline script that applies the saved theme before first paint to avoid a light flash, defaulting to dark.

Tool pages keep their own state. Limits and error handling are local. Async tools use request IDs/cancellation guards so stale completions do not overwrite newer state.

## Search

`src/lib/search.ts` is pure and React-free:

- `scoreTool(tool, query, localized)` normalizes the query, splits on whitespace and requires every term to match at least one field (name, localized name/description, canonical description, keywords, id, spaced id).
- Name matches score higher than keywords, which score higher than descriptions; exact names beat partial names. Ties keep registry order.
- Chinese search works through the localized name/description passed by the search dialog; keywords include common English and Chinese terms.
- `searchTools` returns all tools for an empty query.

`SearchDialog` is a portal dialog with:
- an input (`role="combobox"`, expanded, controls the results list, `aria-activedescendant`),
- results rendered as buttons with `role="option"`,
- arrow keys to move, Enter to open, Escape to close, Tab focus wrap,
- focus restored to the previously focused element on close,
- body scroll locking while open,
- mouse hover updating the active row.

## Internationalization

- Two resources: `src/i18n/locales/en.ts` (source of truth for the type shape) and `zh-CN.ts`.
- `Translations` widens English string literals to `string`; `zh-CN` is typed as `Translations`, so missing keys fail type-checking. `TranslationKey` is a union of dotted paths.
- `translate(language, key, params)` resolves dotted keys, falls back to English, interpolates `{{name}}` placeholders, and returns the key if no string exists.
- `I18nProvider` exposes `t`, `language`, `locale` and toggles. `html.lang` updates and the choice persists.
- All display metadata for tools comes from `tools.<id>.name` / `.description`; UI copy lives in `toolUi.<id>` and shared keys in `ui` / `errors` / `common` / `nav` / `home` / etc.
- A unit test recursively compares leaf keys between the two resources (`tests/tools/registry.test.ts`).
- Error handling: pure functions throw `ToolError(key, params)`. UI catches and calls `getErrorMessage(error, t)`. Logic modules depend on `i18n` only through type-only imports.

Limitations: no pluralization engine; counts use a single template. Technical tokens (methods, hash names, units, file formats) stay in standard form.

## Theming and UI system

- Tailwind 3 with CSS variables in `src/styles/index.css`, mapped through `tailwind.config.ts`. Both themes define the same tokens (`background`, `foreground`, `card`, `muted`, `border`, `input`, `ring`, `primary`, `accent`, `destructive`, `success`, `warning`).
- Dark mode is class-based (`darkMode: 'class'`) and applied to `<html>`.
- Design vocabulary: deep-navy dark surfaces with a subtle radial background glow, 1px borders, rounded cards (up to `rounded-2xl` on tool cards and dialogs), restrained blue shadows, and deliberate gradient accents: the hero panel (`.hero-panel` navy gradients, grid and glow), category/tool icon tiles and the logo mark. The hero illustration is an original inline SVG. Gradients are decorative and never carry meaning or text contrast on their own. Transitions are short color/opacity changes; `prefers-reduced-motion` reduces all animations.
- Typography uses the system sans stack and a monospace stack (ui-monospace/Consolas/Menlo). No remote fonts are requested.
- Colors are always taken from tokens or accessible Tailwind palette classes paired with `dark:` variants, so both themes remain legible.
- Markdown rendering styles live in `.markdown-body` under `@layer components` in the global stylesheet.

## Tool implementation map

| Category | Pure logic module | Tests | Notable dependencies |
| --- | --- | --- | --- |
| JSON & Data | `src/tools/json/jsonTools.ts` | `tests/tools/json.test.ts` | `jsonc-parser` (error locations), `yaml` |
| Encoding | `src/tools/encoding/encodingTools.ts` | `tests/tools/encoding.test.ts` | `he` |
| Development | `uuidTools.ts`, `regexTools.ts` + `regex.worker.ts`, `formatterTools.ts` | `tests/tools/developer.test.ts` | Web Crypto, `sql-formatter`, dynamic `prettier` |
| Time & Numbers | `timeTools.ts` | `tests/tools/time.test.ts` | `cron-parser` |
| Network & API | `networkTools.ts`, `httpStatusData.ts`, `apiTools.ts` | `tests/tools/network.test.ts` | `ipaddr.js`, native `fetch` / Streams |
| Images & Others | `imageTools.ts`, `hashTools.ts`, `colorTools.ts` | `tests/tools/media.test.ts` | Canvas, `spark-md5`, Web Crypto, `react-markdown`/`remark-gfm` |

All pure modules are framework-free. React components import them, map errors through ToolError, and render accessible UI. SEO metadata is updated per route with `useDocumentMeta`.

### JSON formatter and Monaco

`JsonFormatter` lazy-imports `src/components/editor/CodeEditor.tsx`. That module configures Monaco's environment and workers locally:

- `editor.worker` and `json.worker` are imported with Vite's `?worker` syntax — no CDN.
- `loader.config({ monaco })` points `@monaco-editor/react` at the bundled instance.
- A custom `devkit-dark` theme matches the app background and accent; light mode uses `vs`.
- `automaticLayout`, word wrap, hidden minimap, custom monospace font, accessible label and read-only option are set.
- Input is capped at 200,000 characters by slicing in `onChange`, because the editor is not a plain textarea.

Monaco is loaded only on this route. Its lazy chunk is large (~3.3 MB raw, ~851 KB gzip) and is the main reason it is isolated. A future optimization is importing only `editor.api` + JSON language features.

### Regex safety

`RegexTester` debounces input (180 ms), then posts `{ pattern, flags, input }` to `regex.worker.ts`. The Worker calls `findRegexMatches`, caps results at 1,000 (reporting truncation), handles zero-length matches, rejects patterns over 500 chars and inputs over 20,000 chars, and returns raw results or a serialized `ToolError`. The main thread starts a 1-second timer and terminates the Worker on timeout. Cleanup terminates Workers on dependency changes/unmount. This is the primary defence against catastrophic backtracking freezing the UI.

### Code formatters

- SQL uses `sql-formatter` synchronously in the reactive text transform. Supported languages: SQL, MySQL, PostgreSQL, SQLite, T-SQL; keyword case upper/lower/preserve; 2 spaces, 4 spaces or tabs.
- JavaScript and CSS use `AsyncFormatTool` and Prettier standalone. The `prettier/standalone` module and parser plugins (`babel` + `estree` for JS, `postcss` for CSS) are imported dynamically inside the format function. Nothing is downloaded until the user clicks Format. Input edits clear stale output; request IDs prevent stale async results after Clear or a newer run.
- Formatting errors are wrapped as `ToolError('errors.formatFailed', { message })` and displayed in a scrollable alert.

### Timestamp and Unix time

- `parseTimestampInput` supports auto-detection (absolute values below 1e11 treated as seconds, above as milliseconds), explicit seconds/milliseconds/date-string modes, and validates with `Date`.
- `getTimestampFields` returns Unix seconds (floor), milliseconds, ISO UTC, UTC string and locale-aware local time.
- Unix Time ticks once per second and reuses the same field list. A custom `datetime-local` value overrides live time; the live badge disappears and Clear restores it. `TimestampFieldList` provides per-field copy buttons.

### Network tools

- **HTTP Status Lookup** searches a local dataset of common codes. Reason phrases remain standard English; explanations exist in English and Chinese. It makes no network request.
- **HTTP Header Parser** parses CRLF/LF header blocks, optional request/status start lines, folded continuation lines and duplicate headers. Names are validated against RFC token characters; malformed lines throw `invalidHeaderLine` with a 1-based line number. Output is a table and a copyable JSON representation.
- **IPv4 Calculator** uses `ipaddr.js` for CIDR parsing, then computes network, broadcast, mask, wildcard, first/last host, total and usable counts. /31 (RFC 3021) reports 2 usable addresses; /32 reports 1. IPv6, missing prefixes and out-of-range prefixes are rejected.
- **DNS Lookup** queries DoH JSON endpoints: `cloudflare-dns.com/dns-query`, `dns.google/resolve` or `dns.alidns.com/resolve` (selected by the user). Queries are URL-encoded; results are capped at 100 answers; 12-second timeout in the UI; CORS/network errors are wrapped with the provider message. Providers may log queries — disclosed in the page privacy notice. AliDNS was added as a third option after real-network probing showed the Cloudflare and Google endpoints were unreachable from the build environment; AliDNS responded with the same JSON format and `Access-Control-Allow-Origin: *`.
- **API Tester** issues `fetch` directly from the browser with the chosen method, parsed headers and a body for POST/PUT/PATCH/DELETE. URL normalization adds `https://` if no scheme is present and accepts only HTTP(S); `javascript:`, `data:`, `file:` and similar schemes are rejected. GET/HEAD never send a body. Responses are streamed, capped at 2 MB with truncation flagged and the stream cancelled, decoded as UTF-8, and JSON bodies are pretty-printed. Status, status text, elapsed time, byte size, response headers and body are shown. A 30-second AbortController timeout and request IDs guard against stale updates. Error alerts repeat that CORS cannot be bypassed.
- No tool uses a DevKit proxy, so request behavior matches direct browser requests.

### Images, hashes, Markdown and colors

- **Image Compressor** validates MIME type and size, decodes with `createImageBitmap`, guards dimensions (8,000 px per side), draws to a canvas at up to the selected max width, fills white for JPEG backgrounds, and re-encodes via `canvas.toBlob`. PNG is lossless, so quality mostly affects JPEG/WebP while resizing can still help PNGs. Blob URLs are revoked when results change or the component unmounts. Copy uses a data URL generated via `FileReader`; download uses an object URL with a sanitized `-compressed.<ext>` name. Stale async results are ignored using a run ID.
- **Image to Base64** supports JPEG, PNG, WebP, GIF and AVIF up to 5 MB. SVG is intentionally excluded to avoid script-bearing XML in a data URL. FileReader results are guarded by a read ID and previews render only the generated data URL. GIF/AVIF are shown as images even though they are not compressor inputs.
- **Hash Generator** computes MD5 with `spark-md5` and SHA-1/256/384/512 with `crypto.subtle.digest` over UTF-8. The async effect is debounced 120 ms and uses a cancellation flag. The last selected algorithm cannot be unchecked. A missing Web Crypto API yields `errors.hashingUnavailable`.
- **Markdown Preview** uses `react-markdown` + `remark-gfm` with no `rehype-raw`. A custom `img` renderer replaces every image (remote, local or data) with an accessible placeholder; a custom `a` renderer adds `target="_blank"` and `rel="noopener noreferrer nofollow"`. Raw `<script>` stays inert (never becomes a DOM script). Input is capped at 100,000 characters. Copy copies the Markdown source.
- **Color Converter** parses `#rgb`, `#rrggbb`, `rgb(...)`, `hsl(...)`, `hsv(...)` / `hsb(...)` (comma or whitespace separated, channels as numbers or percentages where applicable) and outputs HEX, `rgb()`, `hsl()` and `hsv()`. Hue wraps; saturation/lightness/value are clamped or validated; alpha and CSS named colors are not supported and produce a clear error. The native color input provides a visual picker.

## Errors, limits and resilience

`ToolError` carries a translation key plus optional params. `getErrorMessage` falls back to `errors.unexpected` for unknown exceptions. Expected validation errors are thrown as ToolError; library parser errors are wrapped with the original message inside a localized prefix.

Limits (`src/lib/limits.ts`):

| Constant | Value | Where used |
| --- | --- | --- |
| `MAX_TEXT_LENGTH` | 200,000 | text transformation tools and inline editors (Markdown uses a 100,000 local cap) |
| `MAX_SMALL_TEXT_LENGTH` | 20,000 | regex test string |
| `MAX_URL_LENGTH` | 8,000 | API Tester URL |
| `MAX_IMAGE_BYTES` | 10 MB | image compressor input |
| `MAX_IMAGE_TO_BASE64_BYTES` | 5 MB | image-to-Base64 input |
| `MAX_IMAGE_DIMENSION` | 8,000 px / side | image compressor guard |
| `MAX_RESPONSE_BYTES` | 2 MB | API response streaming |
| `MAX_DNS_ANSWERS` | 100 | DNS response normalization |
| `MAX_REGEX_MATCHES` | 1,000 | regex worker |
| `MAX_CRON_RESULTS` | 5 | cron previews |
| `MIN_UUID_COUNT` / `MAX_UUID_COUNT` | 1 / 100 | UUID generator |

Additional local limits: regex pattern 500 chars; Markdown 100,000 chars; JWT input 50,000 chars; API headers 20,000 chars; URL 8,000 chars; IP CIDR 64 chars; error boundaries around lazy tool rendering; timers and object URLs cleaned up in effects.

## Testing architecture

- **Pure logic tests** (`tests/tools/*.test.ts`) cover parsers, formatters, convertors, validators, diffing, crypto helpers, IP math, image helper math and API/DNS response handling. Network helpers accept injectable fetch implementations so tests use mocked Responses; no live requests are needed.
- **App tests** (`tests/app/app.test.tsx`) render the real provider stack inside `MemoryRouter` and exercise homepage registry counts, category filtering, search (Ctrl+K, typing, Escape, empty state), theme and language persistence, favorites, recents, Clear, tool routes and 404.
- **E2E tests** (`tests/e2e/app.spec.ts`, `tests/e2e/tools.spec.ts`) run the production build via Playwright preview. A desktop project (Microsoft Edge locally via `PW_CHANNEL=msedge` default; bundled Chromium in CI via `PW_CHANNEL=chromium`) covers the app shell and all tool flows; a Pixel 7 project covers responsive shell checks in the same browser family. `tools.spec.ts` is ignored on mobile because its flows are viewport-independent and already covered on desktop. API/DNS E2E flows use Playwright route interception with CORS headers instead of real external calls. No real DNS/API provider access is required for CI.
- **Visual QA** uses `scripts/capture-screenshots.mjs` against the dev server with installed Microsoft Edge by default (`PW_CHANNEL=chrome|chromium` can override it); screenshots are checked into `docs/screenshots/` for documentation. Manual review checks dark/light contrast, spacing, mobile overflow and focus states.

## Performance notes

- Route-level code splitting through lazy tool imports; initial JS is around 361 kB raw (≈113 kB gzip) and initial CSS around 37 kB (≈8 kB gzip) in the verified build.
- Heavy chunks: Monaco editor (~3.3 MB raw), SQL formatter (~250 kB chunk), Markdown stack (~170 kB), Prettier plugins (babel ~322 kB, estree ~199 kB, postcss ~150 kB) are only fetched by the relevant route/action.
- Icons are imported individually from `lucide-react`, keeping unused icons out of the tool chunks; shared shell icons are in the main bundle.
- No external fonts, images, analytics or CDN scripts are loaded by the app.
- Search operates on 30 entries; no virtualization needed.
- Build emits a chunk-size warning because of Monaco. It is expected and intentionally isolated. Further Monaco trimming is an explicit follow-up, not a correctness issue.

## Deployment

`pnpm build` runs `tsc --noEmit` then produces `dist/`. Hosts must serve `index.html` for client-side routes:
- The public site is deployed to GitHub Pages at <https://renrendebug.github.io/DevKit/> by `.github/workflows/pages.yml`. `actions/configure-pages` supplies the repository base path (`/DevKit/`), the build receives it as `VITE_BASE`, `index.html` is copied to `404.html` for deep links, and the artifact is uploaded and deployed on every push to `main`. Pages uses GitHub Actions as its source.
- `vercel.json` rewrites all unknown paths to `index.html`, covering tools, categories, Settings, About and the in-app 404 page.
- `netlify.toml` redirects `/*` to `/index.html` with status 200 after static files are considered.
- For manual subpath deployments use `VITE_BASE`. The router basename follows it. Static hosts without rewrite support need a 404 fallback that returns `index.html`.

CI (`.github/workflows/ci.yml`) has two jobs, both pinned to `ubuntu-24.04` (D23):
1. typecheck → unit tests → build.
2. install Chromium, build, run Playwright with `PW_CHANNEL=chromium`; upload the report if it fails. Local developers get Microsoft Edge by default instead.

A separate GitHub Pages workflow (`.github/workflows/pages.yml`) builds with the derived subpath base and deploys the static artifact. It uses current Node-24 action majors and does not run Playwright.

## Future architecture improvements

- Trim Monaco imports to editor core + JSON language to reduce the lazy chunk.
- Add import/export for preferences/favorites.
- Optional PWA caching for shell assets and tool chunks.
- Formalize CSP deployment guidance per host.
- Additional languages and pluralization support would move i18n to a message-format layer.
