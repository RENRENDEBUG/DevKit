# Architecture and delivery decisions

This is a lightweight decision log. Each entry records context, the decision, and consequences so future contributors understand why things are the way they are.

## D1 — Create the project in a `DevKit/` subdirectory

**Context:** the working directory already contained unrelated user files and directories (`.idea`, `_competition_work`, diagnostics scripts, etc.) and was not a Git repository.

**Decision:** create a new self-contained `DevKit/` project folder inside the working directory. Do not modify, move or delete anything outside it. Initialize Git inside `DevKit/` only.

**Consequences:** user files remain untouched. All project paths, docs and commands are relative to `DevKit/`.

## D2 — Pin known-compatible versions instead of "latest"

**Context:** the registry's latest versions at build time were newer majors (Vite 8, TypeScript 7, Tailwind 4, React 19.3, Vitest 5), while the requirement asked for stable, compatible dependencies and not blind upgrades.

**Decision:** pin a stable, compatible set and commit the lockfile:

- React / React DOM 19.1.1
- Vite 7.1.7, `@vitejs/plugin-react` 5.0.4
- TypeScript 5.9.2
- Tailwind CSS 3.4.17 + PostCSS 8.5.6 + Autoprefixer 10.4.21
- React Router DOM 7.9.1
- Lucide React 0.544.0
- Vitest 3.2.4, jsdom 26.1.0, Testing Library 16.3.0
- Playwright 1.55.1
- Monaco Editor 0.52.2 + `@monaco-editor/react` 4.7.0
- Prettier 3.6.2, `sql-formatter` 15.6.9, `yaml` 2.8.1, `he` 2.0.0, `cron-parser` 4.9.0, `ipaddr.js` 2.2.0, `jsonc-parser` 3.3.1, `spark-md5` 3.0.2, `react-markdown` 10.1.0, `remark-gfm` 4.0.1
- pnpm 11.8.0 (the version available in the environment)

**Consequences:** repeatable installs; no latest-major churn. `cron-parser` 4.9.0 is deprecated upstream (v5 is current); it was kept because its API is stable and tested here. Migrating to v5 would be a separate change. TypeScript 5.9 was chosen over TS 7 for ecosystem stability.

## D3 — pnpm 11 build-script approval lives in `pnpm-workspace.yaml`

**Context:** the first install failed with `ERR_PNPM_IGNORED_BUILDS` for esbuild. pnpm 11 no longer reads the `pnpm` field in `package.json` and wrote a placeholder `allowBuilds` entry.

**Decision:** set `allowBuilds: { esbuild: true }` in `pnpm-workspace.yaml`, remove the old `pnpm` field from `package.json`, and require pnpm ≥ 11 in docs/engines. Only esbuild is allowed to run install scripts.

**Consequences:** installs succeed and the Vite build works; build-script execution remains allow-listed rather than broadly enabled. Because pnpm 11.8.0 declares `node >=22.13`, the project engines, CONTRIBUTING and README require Node.js 22.13+ (Node 24 recommended). CI and Netlify use Node 22 (latest 22.x); the local verification used Node 24.20.0.

## D4 — Custom typed i18n layer instead of a dependency

**Context:** the product needs English + Simplified Chinese for all UI text, typed keys, runtime interpolation and language persistence.

**Decision:** implement a small `I18nProvider` and `t()` in `src/i18n/index.tsx`. English is the type source; Chinese is typed against the same shape; keys are dotted paths. Locale resources are plain objects. Placeholder interpolation uses `{{name}}`.

**Consequences:** zero runtime i18n dependency, compile-time missing-key detection, easy testing. No plural rules or ICU date formatting are provided; counts use single templates. Technical tokens stay untranslated by design. If many languages or complex plurals are added later, replacing this with a message-format library is straightforward because all access goes through `t`.

## D5 — shadcn/ui conventions without the generator

**Context:** the brief lists shadcn/ui "as needed". The design needs consistent buttons, cards, inputs and alerts with theme tokens.

**Decision:** hand-write accessible primitives in `src/components/ui/` using the same patterns (cva variants, `cn` helper with `tailwind-merge`, CSS variable tokens, Radix-free static markup for simple controls). No CLI-generated code is vendored.

**Consequences:** full control and fewer dependencies; dialogs/sidebar/search are custom and tested. If richer primitives (popover, tooltip, command menu) are needed later, Radix/shadcn components can be added independently.

## D6 — Registry-driven tool architecture with lazy components

**Context:** 30 tools need consistent navigation, search, routing, favorites and recent tracking without duplicated lists.

**Decision:** one `ToolDefinition` registry in `src/tools/registry.ts`, with lazy imports. A single dynamic route `/tools/:toolId` resolves entries. Every tool page uses `ToolRoute` → `ToolShell`.

**Consequences:** adding a tool is a small, documented change; counts cannot drift; search and UI stay consistent. Any personalisation is keyed by tool id. The dynamic route keeps routing code tiny and 404s cleanly for unknown ids. All current tools are `stable`; the `planned`/`ComingSoon` path remains as an internal scaffold.

## D7 — Pure logic modules and typed `ToolError`

**Context:** most tools are transformations or parsers that need thorough tests without a DOM.

**Decision:** isolate pure logic per category (`jsonTools.ts`, `encodingTools.ts`, `formatterTools.ts`, `timeTools.ts`, `networkTools.ts`, `apiTools.ts`, `imageTools.ts`, `hashTools.ts`, `colorTools.ts`), and throw `ToolError(translationKey, params)` for expected validation failures. UI translates through `getErrorMessage`.

**Consequences:** fast unit tests, no hardcoded English in logic, consistent error wording. Library errors are wrapped with localized prefixes while retaining the technical message as detail.

## D8 — Use `jsonc-parser` for JSON error locations

**Context:** V8's `JSON.parse` messages do not always contain a position (for example `Unexpected token '}', ... is not valid JSON`), which made accurate line/column reporting impossible via regex on messages. The requirement asks for precise locations.

**Decision:** keep `JSON.parse` as the fast validating path; on failure, run `jsonc-parser` with strict options (`disallowComments`, no trailing commas, non-empty) to obtain a byte offset, then compute 1-based line/column. `jsonc-parser` is bundled (small) and used only for error reporting.

**Consequences:** reliable line/column numbers for JSON Validator and more useful formatter errors. The dependency is explicit and tested.

## D9 — Regex testing in a Web Worker with a timeout

**Context:** user-supplied regexes can catastrophically backtrack and freeze a browser tab. Regular expressions cannot be interrupted on the main thread.

**Decision:** run regex execution in `regex.worker.ts` via Vite's worker support. The UI debounces 180 ms, starts a 1-second timeout, terminates the Worker on timeout, and caps results at 1,000. Input limits: pattern ≤ 500 chars, test string ≤ 20,000 chars. The pure `findRegexMatches` remains synchronously unit-testable.

**Consequences:** the UI stays responsive on pathological regexes; result production is asynchronous. Cleanup prevents leaked workers. Vite bundles the worker locally.

## D10 — Prettier loaded dynamically on explicit Format

**Context:** Prettier's standalone build and parser plugins are large. Loading them with the JS/CSS pages or the initial bundle would hurt performance.

**Decision:** `formatJavaScript`/`formatCss` dynamically import `prettier/standalone` and the needed parser plugins. The shared `AsyncFormatTool` requires an explicit Format click, clears stale output when input changes, shows a loading state, and guards async completions with a request ID. sql-formatter stays synchronous/reactive because it is much smaller and needed immediately.

**Consequences:** initial JS and unrelated tool chunks stay small; first format click has a small delay. Errors are wrapped as localized format failures.

## D11 — Bundle Monaco locally and use it only for JSON Formatter

**Context:** Monaco is the requested editor for code pages. Loading it from a CDN would introduce a third-party request and offline failure; putting it in the main bundle would hurt every page.

**Decision:** lazy-load `CodeEditor.tsx` only on `/tools/json-formatter`. Import `monaco-editor` and workers through Vite locally, configure the loader with the bundled instance, and define a dark theme. Input is capped at 200k chars; output uses a copyable preformatted panel. Other code tools use textareas, which is adequate and lighter.

**Consequences:** main bundle remains ~113 kB gzip; Monaco's lazy chunk is ~3.3 MB raw (~851 KB gzip) and loads only once. Build emits a size warning for this chunk. Trimming Monaco to `editor.api` + JSON language is a possible future optimization (not done now to avoid risking editor functionality close to release).

## D12 — Client-side image processing with limits and lifecycle care

**Context:** image compression and Base64 conversion can consume large amounts of memory; SVG data URLs can carry script-bearing markup.

**Decision:** use `createImageBitmap` + `<canvas>.toBlob`. Limit compressor inputs to JPEG/PNG/WebP, 10 MB, and 8,000 px per side; validators reject unsupported types. Use a white canvas background for JPEG output. Use object URLs only for previews/downloads and revoke them on change/unmount. Base64 conversion accepts raster types (JPEG/PNG/WebP/GIF/AVIF) up to 5 MB and excludes SVG. Output MIME, file names and quality are explicit; PNG quality limitations are documented rather than hidden.

**Consequences:** no image data leaves the device. In browser tests a 1×1 PNG is compressed to JPEG through the real Canvas path. Additional formats can be added by extending the allow-lists with appropriate safety review.

## D13 — Safe Markdown rendering

**Context:** Markdown preview is a classic XSS and privacy trap: raw HTML can execute, remote images can beacon, links can tabnabbing.

**Decision:** use `react-markdown` + `remark-gfm` without `rehype-raw`. Provide a custom `img` renderer that renders only an accessible placeholder, including for remote images, and a custom link renderer with `target="_blank"` and `rel="noopener noreferrer nofollow"`. Cap input at 100k chars. Do not use `dangerouslySetInnerHTML`. Copy action copies the Markdown source rather than generating unsanitised HTML.

**Consequences:** some Markdown features (embedded HTML, images) do not render by design. E2E tests assert `<script>` and `<img>` never appear and no global side effect from injected script markup occurs.

## D14 — Network tools are direct and explicit; no proxy

**Context:** API testing and DNS lookup inherently need the network, but a proxy would undermine the privacy model and CORS semantics.

**Decision:** API Tester uses browser `fetch` directly. DNS Lookup calls Cloudflare, Google or AliDNS DoH JSON endpoints directly, according to the user's selection. Both tools show explicit warning copy in the page shell (from `tool.privacy`), and repeat important caveats alongside errors. No DevKit server/proxy exists. URL schemes are restricted to http/https; API bodies are omitted for GET/HEAD; responses are streamed with a 2 MB limit; DNS answers are capped at 100. Requests have AbortController timeouts (30 s API, 12 s DNS) and request IDs so stale responses cannot overwrite newer state.

**Consequences:** CORS applies and some targets cannot be tested from a browser; that limitation is disclosed rather than circumvented. DNS providers see queries. Automated tests use mocked fetch/routes with CORS headers so CI is deterministic; live provider connectivity depends on the user's network. The DoH provider choices are fixed to Cloudflare, Google and AliDNS to keep the disclosure simple and auditable. AliDNS was added after live probing from the build environment showed Cloudflare and Google were unreachable while AliDNS responded with the same JSON schema and permissive CORS headers; this keeps the tool usable on networks where the first two providers are blocked.

## D15 — JWT decoding is inspection only

**Context:** JWT claims look authoritative and users often mistake Base64 decoding for verification.

**Decision:** do not verify signatures or trust any claim. Show a persistent warning Alert, label the signature as unverified, and include expiry timing hints only as informational. Provide copyable header/payload JSON.

**Consequences:** lower risk of users treating unverified claims as trusted. Verification remains a server-side responsibility; this is documented in README, SECURITY and in the tool itself.

## D16 — BrowserRouter with platform rewrites and configurable base

**Decision:** use `BrowserRouter` for clean shareable URLs. Provide `vercel.json` and `netlify.toml` with SPA fallbacks and support `VITE_BASE` for subpath hosting (router basename derived from the Vite base). Document host requirements for other platforms. `vercel.json` rewrites only `/tools/:slug` and `/category/:category`, avoiding interference with static assets.

**Consequences:** GitHub Pages and plain static servers need an extra 404/index fallback; this is documented. Hash URLs were rejected for aesthetics and SEO.

## D17 — Playwright across desktop and a Pixel 7 project

**Decision:** use installed Microsoft Edge for local runs by default (`channel: 'msedge'` when `PW_CHANNEL` is unset outside CI); CI explicitly sets `PW_CHANNEL=chromium` and uses Playwright's bundled Chromium. `PW_CHANNEL` accepts `msedge`/`edge`, `chrome`, or `chromium`/`bundled`/`playwright`; unsupported values fail fast. The desktop project is named `desktop` and selects the `Desktop Edge` Playwright device when Edge is the chosen channel, otherwise `Desktop Chrome`. App shell tests run in both desktop and mobile projects. Tool interaction tests run only in the desktop project (`testIgnore` for tools.spec.ts in mobile) because the app shell's responsive behaviour is already covered there and the flows are viewport-independent. Tool E2E covers all 30 functions through category-level flows. API and DNS E2E flows intercept requests with `page.route` and return CORS-enabled fake responses, so no external service is required.

**Consequences:** 31 tests pass and 2 are conditionally skipped (all-routes sweep in mobile, mobile drawer in desktop). Local contributors need Microsoft Edge, or must install Playwright Chromium and set `PW_CHANNEL=chromium`. CI stays deterministic and offline-friendly. Live DNS/API provider integration is not part of automated CI; the request/response paths are exercised by unit tests with injected fetch and by browser tests with intercepted endpoints. A manual real-network check on 2026-12-22 succeeded for API Tester → GitHub API (HTTP 200) and DNS Lookup → AliDNS (two A answers); Cloudflare and Google DoH endpoints were unreachable from that network, which led to adding AliDNS as a third provider. Real-provider connectivity remains environment-dependent.

## D18 — Styling and theming choices

**Decision:** Tailwind 3 with CSS-variable semantic tokens; dark default applied pre-paint by an inline script in `index.html`; light theme toggled with `html.dark`. No gradient-heavy decoration, no remote fonts, no icon fonts, limited fade/slide animations and a global reduced-motion fallback. Category accent classes are static Tailwind literals.

**Consequences:** polished dual-theme UI without runtime CSS-in-JS; no flash of wrong theme; no font network requests. Adding new colors requires updating both `:root` and `.dark` token sets. Tailwind 3 was kept for predictable compatibility with the selected stack.

## D19 — Test and quality documentation as deliverables

**Decision:** commit screenshots and docs (`ARCHITECTURE.md`, `DECISIONS.md`, `TESTING.md`), record the exact last verification environment and counts, include CI, issue templates, PR template and deployment configs. The README is written in English with a companion Simplified Chinese README.

**Consequences:** a contributor can understand and run the project without the original chat context. Docs need updates when test counts or features change; the test snapshot explicitly lists its environment (Windows, Node 24.20.0, pnpm 11.8.0, Microsoft Edge 159.0.4402.72, 2026-12-22).

## D20 — Known trade-offs left open

- Monaco is bundled in full; trimming is a known optimization.
- `cron-parser` 4.9.0 is deprecated upstream.
- DNS/API live calls are only manually verifiable in environments with network access.
- No PWA/offline shell, import/export, additional languages, or formal axe/Lighthouse CI yet.
- ~~GitHub link uses a placeholder default URL until the repository is published.~~ Resolved: the default now points to `https://github.com/RENRENDEBUG/DevKit` (still overridable through `VITE_GITHUB_URL`).

## D21 — Local verification browser switched to Microsoft Edge

**Context:** the user reported that Chrome was not working well on their machine and asked to use Microsoft Edge. Edge 159.0.4402.72 is installed, uses the Chromium engine and is supported by Playwright via the `msedge` channel.

**Decision:** make Microsoft Edge the default browser for local Playwright end-to-end runs, the screenshot capture script and local visual QA. Keep CI on Playwright's bundled Chromium (`PW_CHANNEL=chromium` in the workflow) because GitHub-hosted runners do not ship Edge. Support explicit overrides for Edge, Chrome and bundled Chromium and fail clearly on unknown values. Rename the desktop Playwright project from `chromium` to `desktop`, and use the `Desktop Edge` device profile when Edge is selected. Update README, Chinese README, CONTRIBUTING, TESTING, ARCHITECTURE, issue templates, CI comments and screenshots accordingly.

**Consequences:** local runs no longer depend on Chrome. Edge is now required for zero-setup local E2E/screenshot runs; without it, contributors install Playwright Chromium and set `PW_CHANNEL=chromium`. The app itself remains browser-agnostic and unchanged. CI results stay deterministic. Screenshots in `docs/screenshots/` were regenerated with Edge.

## D22 — Frontend redesigned as a navy dashboard

**Context:** the user supplied a reference screenshot of a dark-navy developer toolbox dashboard and asked to restyle DevKit to match it, while keeping all existing tools, bilingual support, search, favorites, privacy behaviour and tests working.

**Decision:** rebuild the presentation layer around a deep-navy dark theme with blue accents (matching light theme), a lightning-bolt logo, a 72px sticky header, a fixed 236px desktop sidebar, an illustrated hero, a five-column grid of rounded, color-coded tool cards, and Recently Used / Favorites / Open Source panels above a compact footer. The layout was tuned to fit the full 1536×1024 fold (hero, two card rows, three panels, footer). The hero illustration and logo are original inline SVG/React components, not copied assets.

The redesign also adds: relative "used" timestamps (`recentUsedAt` in `devkit-preferences`, with migration of older saved data), dedicated `/settings` and `/about` routes, clear-favorites / clear-history / reset-all preference actions, and a per-tool gradient tone map (`src/tools/accents.ts`). The homepage shows 10 featured tools by default and expands to all 30 via View All / Explore All Tools; category pages continue to show their 5 tools. Existing test IDs and core interactions were preserved, and new unit/E2E tests cover the expansion, panels, Settings and About.

This decision deliberately supersedes the "no decorative gradients" part of D18: gradients are now used for the hero background, logo and tool/category icon tiles, but remain decorative and are never the sole carrier of meaning or text contrast.

**Consequences:** visual QA must consider both themes and tablet/mobile breakpoints; screenshots were regenerated with Edge. The implementation is an original interpretation of the reference, not a pixel-identical copy: real tool names/descriptions can truncate in cards, and existing features such as Settings/About and preference controls remain. The test snapshot is now 122 unit tests across 10 files and 31 passing E2E tests (2 skipped). The dark navy theme is the default; the light theme is kept in sync through the same CSS tokens.

## D23 — CI runner pinned to Ubuntu 24.04 for Playwright 1.55.1

**Context:** after the repository was published, the first GitHub Actions run for `main` (commit `4b34c70`) passed the typecheck/unit/build job but failed the Playwright E2E job. The job annotation pointed to the **Install Chromium** step (`playwright install --with-deps chromium`) exiting with code 1. `ubuntu-latest` now resolves to Ubuntu 26.04. Playwright 1.55.1 only marks Ubuntu 20.04, 22.04 and 24.04 as officially supported; on 26.04 its host-platform detection returns an unsupported platform, so installing system browser dependencies fails before tests start. Local Edge/Chromium runs are unaffected.

**Decision:** pin both GitHub Actions jobs to `ubuntu-24.04` while keeping Playwright pinned at 1.55.1. Document the reason in the workflow comments, TESTING and this decision. Upgrade Playwright in a separate dependency change, then reconsider `ubuntu-latest`.

**Consequences:** CI browser jobs can install Chromium and run the existing E2E suite again. Ubuntu 24.04 must remain available on GitHub-hosted runners; once Playwright is upgraded, check 26.04 support and remove the pin. The Node 20 deprecation warnings on actions/checkout@v4, setup-node@v4, upload-artifact@v4 and pnpm/action-setup@v4 are separate non-failing warnings; Dependabot has opened upgrade PRs for them.

## D24 — GitHub Pages as the public hosting target

**Context:** the user wanted DevKit to become a directly openable public webpage without renting a server and asked the agent to perform the deployment. The project is a purely static Vite SPA; Vercel/Netlify were discussed but would require a separate account login, while GitHub Pages uses the existing GitHub repository and credentials.

**Decision:** deploy to GitHub Pages via `.github/workflows/pages.yml` on every push to `main`. Enable the repository's Pages site with `build_type: workflow`. `actions/configure-pages@v6` supplies the base path (`/DevKit/`); the build exports it as `VITE_BASE` so Vite assets and the `BrowserRouter` basename resolve under the project subpath. `dist/index.html` is copied to `dist/404.html` so direct deep links work on the static host, then `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5` publish the artifact to the `github-pages` environment. The workflow uses current Node-24 action majors (checkout v7, setup-node v7, pnpm/action-setup v6, configure/upload/deploy-pages v6/v5/v5) and the existing pnpm/Node versions. Vercel and Netlify configs are retained for users who prefer them.

**Consequences:** the site is publicly available at <https://renrendebug.github.io/DevKit/> with no server, database, Vercel account or extra cost. All URLs include the `/DevKit/` prefix and the router basename follows the build base; a custom domain is optional and would need its own DNS setup. Forks must enable Settings → Pages → Build and deployment → Source → GitHub Actions once; the repository's Pages source is already configured. Deep links rely on the generated `404.html`; links to unknown routes render DevKit's own 404 inside the shell. The Pages site was enabled with the repository owner's cached GitHub credential without printing or persisting the token.
