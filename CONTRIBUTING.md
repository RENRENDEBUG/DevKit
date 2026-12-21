# Contributing to DevKit

Thanks for taking the time to improve DevKit. Contributions of every size are welcome: bug reports, documentation fixes, translations, tests, accessibility improvements, and new tools.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md). By submitting a contribution you agree that it is licensed under the project's [MIT License](LICENSE).

## Before you start

- Search existing issues and pull requests to avoid duplicate work.
- For a substantial new feature or a new tool, open an issue first describing the use case and the privacy model. Tools that require a backend, upload user content, or use `eval`/arbitrary HTML will not be accepted.
- Keep changes focused. One pull request should solve one problem.

## Development setup

Requirements: Node.js **22.13+** (Node 24 recommended; pnpm 11.8.0 requires it) and pnpm **11.x** (the repository pins `pnpm@11.8.0` and uses `allowBuilds` in `pnpm-workspace.yaml`).

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm test
pnpm build
```

End-to-end tests use Playwright. Local runs default to the installed **Microsoft Edge**; CI and machines without Edge use Playwright's bundled Chromium:

```bash
pnpm build
pnpm test:e2e   # Microsoft Edge locally
```

Override the browser with `PW_CHANNEL=msedge | chrome | chromium`. For example, to use bundled Chromium:

```bash
pnpm exec playwright install chromium   # once
PW_CHANNEL=chromium pnpm test:e2e
```

PowerShell: `$env:PW_CHANNEL='chromium'; pnpm test:e2e` (or set `PW_CHANNEL` to `chrome` or `msedge`).

The Playwright config starts `pnpm preview` automatically and uses port 4173. The development server runs at <http://127.0.0.1:5173/>.

## Project conventions

### Architecture

- All tools are registered in [`src/tools/registry.ts`](src/tools/registry.ts). Homepage, categories, sidebar, search and routes all read from this registry — do not duplicate tool lists elsewhere.
- Each tool is lazy-loaded and has its own page component. Do not add a large switch or a single mega-component for multiple tools.
- Put pure, testable logic in category-level helper modules (`jsonTools.ts`, `encodingTools.ts`, …), separate from React components.
- Reuse `ToolShell`, `ToolPanel`, `TextTransformLayout`, `CopyButton`, `ClearButton`, `Alert`, `EmptyState` and the UI primitives for a consistent experience.
- Heavy dependencies must stay lazy (for example Monaco, Prettier parser plugins, the Markdown renderer). Never import them from the app shell.

### Internationalization

- Add every user-facing string to both [`src/i18n/locales/en.ts`](src/i18n/locales/en.ts) and [`src/i18n/locales/zh-CN.ts`](src/i18n/locales/zh-CN.ts). The Chinese file is type-checked against the English shape, and a test checks key parity.
- Components must call `t('...')` rather than embedding English text. Technical tokens such as HTTP methods, hash names, unit symbols and format names may be displayed directly.
- Pure logic should throw `ToolError('errors.someKey', params)` and never contain user-facing English sentences. Add the key to both locale files and `tests/tools/...`.
- Code samples, format examples and URL placeholders are data, not UI copy; prefer keeping them language-neutral.

### Privacy and security rules

These are hard requirements:

1. Process data locally whenever technically possible. Do not add a backend or proxy for convenience.
2. Never upload user input by default. If a tool makes a network request at the user's request, state what is sent, to whom, and why in the UI.
3. Never send passwords, tokens, keys or private content to a third party on the user's behalf without an explicit action.
4. JWT Decoder must keep its "decoding is not signature verification" warning.
5. API Tester must keep its CORS warning and must never claim to bypass CORS.
6. DNS Lookup must keep its "queries are sent to the selected provider" warning.
7. Do not use `eval`, `new Function`, `dangerouslySetInnerHTML`, `innerHTML` for untrusted content, or raw HTML in Markdown.
8. Keep reasonable input limits (`src/lib/limits.ts`), avoid catastrophic regex work on the main thread, and bound expensive operations.
9. Images, files and large text must be validated before processing.
10. Do not commit secrets, tokens, `.env` files or private keys.

Please read [SECURITY.md](SECURITY.md) for the full security model.

### Code style

- TypeScript strict mode; avoid `any` and unsafe casts. Prefer explicit types at module boundaries.
- Use the `@/` path alias for imports from `src`.
- Follow the existing formatting: single quotes, semicolons, 2-space indentation, trailing commas in multiline structures.
- Components use named exports; lazy tool components are mapped in the registry.
- Keep functions small and pure where possible. Comments should explain *why*, not restate *what*.
- Do not add analytics, tracking pixels, remote fonts or CDN-hosted scripts.
- Avoid decorative gradients and excessive animation; use the existing color tokens (`bg-background`, `text-foreground`, `border-border`, `bg-card`, `text-muted-foreground`, `bg-primary`, etc.) so both themes work.

## Adding a tool

1. Pick an id (kebab-case, URL-safe) and a category.
2. Add pure logic in `src/tools/<category>/...` and tests in `tests/tools/`.
3. Build the page component under `src/tools/<category>/`. Include:
   - title/description through `ToolShell` (automatic from the registry),
   - input area, output area,
   - copy action (`CopyButton`), clear action (`ClearButton`),
   - a specific error message (localized) and an empty state,
   - input limits and privacy-safe behaviour.
4. Add localized metadata under `toolUi`/`tools` and all UI strings under `toolUi` in both locale files.
5. Register the tool in `src/tools/registry.ts` with a `React.lazy` import, icon, keywords, privacy mode and `status: 'stable'`.
6. Add unit tests for the logic and a Playwright flow in `tests/e2e/tools.spec.ts` (or a new spec) that enters real input and checks real output and an error case.
7. Update README (English + Chinese tool lists) and `docs/TESTING.md` if you add a new category or change test counts.
8. Run the full check suite.

## Pull request checklist

- [ ] `pnpm typecheck` passes.
- [ ] `pnpm test` passes.
- [ ] `pnpm build` passes.
- [ ] `pnpm test:e2e` passes (or failures are explained and unrelated).
- [ ] New/changed UI text exists in both English and Simplified Chinese resources.
- [ ] Every new tool has an input area, output area, copy button, clear button, error state and empty state.
- [ ] No secrets, credentials or personal data are included.
- [ ] Privacy/security rules above are respected; network tools disclose what is sent.
- [ ] Screenshots are updated if the layout changes visibly.
- [ ] Docs/CHANGELOG are updated for user-visible changes.

## Commit messages

We follow Conventional Commits in spirit:

```text
feat(json): add JSON minifier
fix(regex): terminate worker on timeout
docs: add deployment guide for Vercel
test(tools): cover JWT invalid segment errors
chore(deps): pin a compatible dependency version
```

Small, focused commits are preferred. Squash merges are welcome.

## Reporting bugs and requesting features

Use the issue templates under `.github/ISSUE_TEMPLATE/`. For a bug, include the tool, browser and OS versions, the smallest input that reproduces the problem, and what you expected to happen. **Never paste real tokens, passwords, private keys or confidential data into an issue.** Replace them with synthetic examples.

## Questions

Open a discussion or issue on the repository. For security reports, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

Thanks again for helping make DevKit better.
