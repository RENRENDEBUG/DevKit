# Security Policy

## Reporting a vulnerability

Please do **not** open a public issue for security vulnerabilities. Instead, report it privately through the repository's **Security → Report a vulnerability** (GitHub Security Advisories) form. If that is unavailable, contact the maintainers through their GitHub profile and request a private channel.

Include:

- a description of the issue and its potential impact,
- the affected tool(s) and route(s),
- reproduction steps or a minimal proof of concept,
- browser, OS and, if relevant, content sent to a network endpoint,
- any suggested mitigation.

Do not include real secrets, tokens, passwords, private keys or third-party personal data. Use synthetic examples.

We aim to acknowledge reports on a best-effort basis, assess them, and coordinate a fix and disclosure with the reporter. This is a volunteer open-source project; there is no bug bounty program.

## Supported versions

| Version | Supported |
| --- | --- |
| 0.1.x (current) | Yes |
| Older | No |

## Security model

DevKit is a static, client-side application. There is no DevKit server, database, account system, analytics or telemetry. That removes many server-side risks, but client-side code still matters.

### Design guarantees

- **Local processing by default.** JSON, YAML, encoding, JWT inspection, UUID, regex, SQL, code formatting, timestamps, number bases, bytes, cron, IPv4, hashing, colors, Markdown and image processing run in the browser.
- **Explicit network tools.** Only API Tester and DNS Lookup initiate network requests, and only after an explicit user action:
  - API Tester sends the configured request from the browser to the URL the user enters, subject to browser CORS rules. DevKit never proxies or bypasses CORS.
  - DNS Lookup sends the domain name and record type to the selected DNS-over-HTTPS endpoint: Cloudflare (`cloudflare-dns.com`), Google (`dns.google`) or AliDNS (`dns.alidns.com`).
- **JWT is not verified.** JWT Decoder only Base64URL-decodes and displays the header and payload. It does not check signatures, issuers, keys or trust. Claims must be verified server-side.
- **No code execution from user input.** The codebase does not use `eval`, `new Function`, `document.write`, or `dangerouslySetInnerHTML`. User content is rendered through React text nodes or `<pre>` blocks.
- **Markdown hardening.** Raw HTML is disabled (no `rehype-raw`); links contain `target="_blank"` with `rel="noopener noreferrer nofollow"`; images are not fetched or rendered, including remote images, and are replaced with an inline placeholder. This prevents silent image tracking and removes remote resource loading from Markdown.
- **Input limits.** Shared limits live in `src/lib/limits.ts` and keep processing responsive and memory-bounded (text, files, images, responses, regex matches). Regex evaluation runs in a dedicated Web Worker and is terminated after 1 second. Image files are validated by type and size before processing; JPEG re-encoding paints a white background for transparent source images.
- **Local persistence only.** Theme, language, favorites and recents are stored in `localStorage`. No preferences leave the browser.
- **Dependency controls.** Versions are pinned, a lockfile is committed, and pnpm 11's `allowBuilds` allow-list permits only `esbuild` to run install scripts. Monaco and its workers are bundled locally; no editor or formatter code is fetched from a CDN at runtime.

### Known limitations and non-goals

- **API Tester is not a security boundary.** It can send requests from the user's browser to any HTTP(S) URL. CORS is enforced by the browser; servers that allow cross-origin requests may receive whatever the user sends. Users should not send secrets to servers they do not trust.
- **DNS queries are public to the provider.** Query names and record types are visible to the chosen DoH provider and may be logged by it. Do not query sensitive internal hostnames.
- **No server-side validation or sandboxing exists.** The application cannot protect users from malicious content they voluntarily paste into text tools, beyond safe rendering.
- **Remote links open external sites.** GitHub and user-created Markdown links leave DevKit; their content and privacy practices are outside our control.
- **Client-side format libraries may have their own parsing quirks.** Malformed input is handled with validation and limits, but this is not a substitute for a server-side parser where trust decisions are involved.
- **Browser extension and compromised-device threats are out of scope.**
- **Supply chain.** We pin and lock dependencies, but no software supply chain can be guaranteed completely; review before deploying in high-assurance environments.

### Hardening recommendations for deployers

- Serve the site over HTTPS (required for Clipboard API and sensible Web Crypto behaviour).
- Add a Content Security Policy appropriate for your host. The app needs scripts, styles and workers from its own origin and connections to `cloudflare-dns.com` / `dns.google` / `dns.alidns.com` for DNS Lookup. API Tester needs broad `connect-src` if you want arbitrary targets; restrict it if you can.
- Keep dependencies up to date and review lockfile changes.
- Set `VITE_GITHUB_URL` to your repository and do not publish misleading links.

## Scope for reports

In scope: XSS or HTML injection in rendered tool output, unintended data transmission, bypass of the documented privacy boundaries, denial of service from unbounded processing that circumvents documented limits, dependency misuse, and logic bugs with security impact (for example, claiming JWT verification or CORS bypass).

Out of scope: issues that require a compromised browser/device/extension, secrets intentionally pasted into API Tester and sent to a user-chosen server, third-party provider outages or logging, and missing hardening headers that are deployment-specific.
