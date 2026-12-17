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

## M03 review

- Files, names, keys and differences stay out of URLs, application storage, telemetry and provider requests. Reset and route changes discard component state. Late file reads cannot restore cleared results. Users control downloaded files on their devices. Use fictional examples for demonstrations and automated tests.
- There is no backend endpoint, identity, shared data store, credential, service quota or change to CORS or CSP. File, row, column and field limits bound local work. Each view shows up to 20 changed records. No new packages or hosted resources were added.
- Parse strict UTF-8, reject null characters and ambiguous headers, row widths or keys. Use Maps for untrusted identifiers and render text through React. The app never evaluates a formula. Downloads quote all fields, double embedded quotes and prefix formula-like values (including certain whitespace and full-width forms) with an apostrophe. These precautions can alter values. Spreadsheet applications may reinterpret cells, especially on re-save. Import as text and review untrusted data. See [OWASP CSV injection guidance](https://owasp.org/www-community/attacks/CSV_Injection).

## M04 review

- The public API operates only on fictional samples. There are no privileged resources, accounts or durable writes. The browser keeps the collection in page memory. The Worker receives the current snapshot and request fields. Never enter secrets or personal data. The snapshot is Base64, readable and client-controlled. It has no identity, integrity or confidentiality guarantee.
- The Worker validates IDs, methods, page parameters, allowed fields, types, price bounds and sample shape. The limits are 12 products, 5,000 encoded header characters and 2,048 bytes of UTF-8 JSON per write. Count streamed bytes even when Content-Length is absent. Serve private, non-cacheable responses with nosniff and restrictive CSP. Render responses as escaped React text.
- No outbound requests or URL forwarding. The playground uses same-origin requests with credentials omitted, redirects blocked, one request at a time and an eight-second timeout. Foreign browser origins are rejected. No CORS permissions are granted. The static CSP and M02 exceptions are unchanged.
- The rate binding uses the Cloudflare connecting IP as a short-lived counter key. The handler does not log requests, bodies or addresses. Platform logs are subject to provider settings. See [service limits](docs/SERVICES.md#m04-worker-limits). Vite simulates a single shared minute counter for local development. Explicit resets and navigation clear the page state. Copies on the clipboard can persist.
