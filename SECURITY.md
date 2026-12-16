# Security

## Reporting

Use the repository’s Security tab and **Report a vulnerability** once private reporting has been enabled on GitHub. Until then, contact the maintainer through an existing private channel. Keep sensitive details out of public issues. Include a minimal reproduction, affected revision and impact without real user data.

## M00 review

- Static files only. No API, account, upload, server-side input handling, persistent business data, cross-origin API access or background task. There are no protected resources requiring authentication or application rate limiting.
- React escapes text. Filters use known options and literal substring matching. URL query strings may enter browser history and server logs. Never put secrets there. Project links come from reviewed source. Never pass untrusted HTML or external redirect values to the renderer.
- The browser stores the chosen theme only. Dependencies, icons, fonts and artwork are local at runtime. Workers applies `public/_headers` to static responses. The policy limits resources to the same origin, permits data images, blocks framing and object embedding, disables forms and restricts device permissions. Reassess before adding integrations.
- Keep deployment credentials out of source, client variables, test traces and logs. Do not commit environment files or Wrangler state. CI has read-only repository contents access and no deployment step. Review dependency updates, audit the lockfile, and inspect published files and Git history.
- If a credential leaks, revoke or rotate it immediately, assess usage and follow the provider’s incident process. Deleting the latest copy alone leaves Git history exposed.

Revisit authorisation, validation, output encoding, quotas, isolation, retention, CORS and CSP when any application begins accepting visitor data.

## M01 review

Toolkit inputs are kept in component memory. No input goes to a service, query parameter, browser storage or analytics event. The app does not request clipboard read access. Copy writes to the system clipboard on request, which can retain data after the page closes. Use synthetic examples. Base64 and URL encoding are reversible.

React renders results as text. JSON parsing never evaluates code. Regex runs in a same-origin browser worker with input, output and time limits. UUIDs use Web Crypto. The existing static CSP remains in force. No new dependency, cross-origin access, server endpoint, identity or hosted data store was introduced.

## M02 review

- Subnet inputs and special-use IPv4 checks stay in browser memory. The app does not save lookup history. Clipboard copies can outlive the session. Use public samples only. Internal names under public suffixes cannot always be recognised locally.
- No Labs server, authentication, authorisation layer, credentials, shared dataset or new dependency. Only a submitted public lookup goes to the named [provider](docs/SERVICES.md), who sees the source IP and question and can retain logs. No batch, automatic retry, scanner, arbitrary URL, proxy or client IP detection.
- Parse decimal IPv4, consecutive masks, ASCII DNS names and an allowlist of six record types. Encode values as query parameters on fixed HTTPS paths. Omit credentials and referrer, disallow redirects and request no browser cache. CSP `connect-src` includes self and only those two external paths across the SPA. Provider CORS controls access. External script restrictions remain unchanged.
- Abort after eight seconds, on edits and on navigation. Disable duplicate submission during a lookup. Report HTTP 429 and provider failures. Multiple tabs may share a provider quota. Client checks cannot enforce a provider-wide limit. Validate returned fields and render them as escaped text. Keep automated replies synthetic and test the live services separately.
