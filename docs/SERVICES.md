# Service inventory

M04 inventory as of 17 December 2026. Activation means connected to this project. M04 adds Worker execution and a rate limit binding on the existing Cloudflare service. The two M02 providers remain limited to their own lookup forms. No account or billing setup was needed. Future rows describe planning constraints only. Recheck official limits, terms and pricing when the relevant milestone starts.

| Provider or tool | Purpose | Configuration and cost considerations | Project state |
| --- | --- | --- | --- |
| npm registry and Playwright CDN | Local installation and testing | Internet for public packages and Chromium download. No deployed dependency or paid plan | Used locally |
| GitHub | Public source, issues, milestones, releases and pull requests | Account, CLI authentication, public-safe author identity and repository permissions | [Public repository](https://github.com/MannyAU/digiblue-labs) connected |
| GitHub Actions and Dependabot | Verification and dependency updates | Use standard Linux runners for the public repository. Private use has separate allowances | M00 CI passed. The [npm update run](https://github.com/MannyAU/digiblue-labs/actions/runs/49713337560) reported a TypeScript peer dependency conflict |
| Cloudflare hosting | Serve Vite output | Workers static assets configured in Git. Branch builds use Wrangler previews. Confirm account settings before manual deployment | Workers Builds connected to GitHub. Plan unverified |
| Cloudflare DNS and TLS | Serve labs.thedigiblue.com | Existing domain renewal costs are separate | Public HTTPS verified through M03 |
| Cloudflare Insights | Optional browser analytics | Review analytics settings separately before changing the same-origin policy | Injected script was blocked by CSP on M00 through M02 |
| [Google Public DNS](https://developers.google.com/speed/public-dns/docs/doh/json), M02 | DNS over HTTPS | One domain and record type, subject to resolver limits. No key | Browser lookup tested |
| [RIPEstat Prefix Overview](https://stat.ripe.net/docs/data-api/api-endpoints/prefix-overview.html), M02 | Routing details for one public IPv4 address | No key for low-volume non-commercial use. See conditions below | Browser lookup tested |
| Cloudflare Workers and rate limits, M04 | Products API on the existing site | `PRODUCTS_LIMIT` declared in Wrangler with distinct production and preview namespaces | Configured for M04, no new account or paid activation |
| Cloudflare D1, M05 | SQL inventory | Binding, migrations, isolation and read/write limits. Check free allowance | Inactive |
| Cloudflare R2, M06 | Temporary objects | Explicit cost review before activation, quotas, expiry and isolated access | Inactive |
| Supabase, M07 | Auth and PostgreSQL | Project, migrations and RLS. Recheck free quotas and inactivity policy | Inactive |
| Firebase, M08 | Live board | Auth, Firestore rules and read/write limits within a suitable free plan | Inactive |
| Resend and optional Cloudflare Turnstile, M09 | Controlled email testing and bot protection | Server-side keys, verified recipients and sender, abuse controls, free quotas. Preview must work without delivery | Inactive |
| Vercel, M10 | Independent knowledge base | Check portfolio eligibility and free usage before deployment | Inactive |
| Container host, M11 | Status monitor | Local by default. Bound scheduling and verify hosting costs before public operation | Unselected |
| Sentry or alternative, M12 | Optional telemetry | Scrubbing, consent, retention, sampling and quota review | Unselected |
| GitHub API, M15 | Public metadata | Cache and rate-limit requests. Keep any token server-side | Inactive |

M03 uses the browser File API and local Blob downloads. Its two fictional CSVs ship with the app. There is no upload endpoint, database, third-party parser, additional registration or paid activation. M13, M14 and M16 have no new hosted provider selected.

## M04 Worker limits

On [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/), the account allowance is 100,000 dynamic requests per day with 10 ms of CPU time per invocation. Static asset requests served directly are free. The actual account plan and other usage are unverified. The incremental estimate is USD 0/month within existing free allowances. Monitor Worker usage before increasing traffic.

[Rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) uses 90 requests per minute per connecting address per Cloudflare location. This is approximate. People behind a shared connection can share a limit. Rate limiting cannot guarantee a daily spending cap. The project uses distinct numeric namespaces for preview and production to keep counters separate. No new keys, database, dashboard provisioning or paid upgrade is required for the configured binding.

## M02 provider limits

Only submit public data. The selected provider receives the query and the visitor’s IP. The browser sends `edns_client_subnet=0.0.0.0/0` to Google to avoid sending a visitor subnet onwards. See [Google’s DoH interface and errors](https://developers.google.com/speed/public-dns/docs/doh) and [privacy information](https://developers.google.com/speed/public-dns/privacy). Resolver throttling and network policy may limit responses.

The [RIPEstat API rules](https://stat.ripe.net/docs/data-api/ripestat-data-api) specify eight concurrent requests per IP. If regularly exceeding 1,000 daily requests is anticipated, contact RIPE NCC via the registration instructions there with an application identifier and contact address. The [service terms](https://www.ripe.net/about-us/legal/ripestat-service-terms-and-conditions/) govern use. This educational tool displays a direct user query. Do not collect or redistribute RIPEstat datasets. Obtain written permission before commercial use. Review the notification and attribution requirements before research use.


**Estimated incremental cost** is USD 0/month for the site, low-volume Worker execution and occasional educational lookups using an existing domain and free services under the stated conditions. Excludes registration, renewal, paid plans, optional enhancements and any future services. See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
