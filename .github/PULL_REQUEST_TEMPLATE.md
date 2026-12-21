## Summary

<!-- What does this pull request change and why? Link the related issue if one exists. -->

## Type of change

- [ ] Bug fix
- [ ] New tool or feature
- [ ] UI / accessibility / performance improvement
- [ ] Documentation / CI / tooling
- [ ] Refactor without behavior change

## How was this tested?

<!-- Commands you ran and any manual checks. Include tool names for UI changes. -->

- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm build`
- [ ] `pnpm test:e2e`

## Checklist

- [ ] The change is focused and follows the existing architecture and design tokens.
- [ ] All new user-facing text is added to both `src/i18n/locales/en.ts` and `zh-CN.ts`.
- [ ] New tools have an independent page, input/output areas, copy and clear actions, error handling and an empty state.
- [ ] Pure logic is covered by unit tests; user flows have end-to-end coverage where practical.
- [ ] No secrets, real tokens, private keys or personal data are included.
- [ ] Network behavior (if any) is disclosed in the UI and never claims to bypass CORS or verify JWT signatures.
- [ ] README, docs or CHANGELOG were updated for user-visible changes.
