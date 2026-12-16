# Service inventory

M01 inventory as of 16 December 2026. Activation means connected to this project. M01 uses browser APIs and adds no service or paid resources. Future rows describe planning constraints only. Recheck official limits, terms and pricing when the relevant milestone starts.

| Provider or tool | Purpose | Configuration and cost considerations | Project state |
| --- | --- | --- | --- |
| npm registry and Playwright CDN | Local installation and testing | Internet for public packages and Chromium download. No deployed dependency or paid plan | Used locally |
| GitHub | Public source, issues, milestones, releases and pull requests | Account, CLI authentication, public-safe author identity and repository permissions | [Public repository](https://github.com/MannyAU/digiblue-labs) connected |
| GitHub Actions and Dependabot | Verification and dependency updates | Use standard Linux runners for the public repository. Private use has separate allowances | M00 CI passed. The [npm update run](https://github.com/MannyAU/digiblue-labs/actions/runs/49713337560) reported a TypeScript peer dependency conflict |
| Cloudflare hosting | Serve Vite output | Workers static assets configured in Git. Confirm account settings before manual deployment | Site served through Cloudflare. Owner reported Git connection. Production trigger and plan unverified |
| Cloudflare DNS and TLS | Serve labs.thedigiblue.com | Existing domain renewal costs are separate | Public HTTPS verified for M00 |
| Cloudflare Insights | Optional browser analytics | Review analytics settings separately before changing the same-origin policy | Injected script was blocked by CSP on the M00 site |
| DNS over HTTPS and IP information, M02 | Restricted lookups | Select providers, verify permitted usage, rate limits and privacy | Inactive |
| Cloudflare D1, M05 | SQL inventory | Binding, migrations, isolation and read/write limits. Check free allowance | Inactive |
| Cloudflare R2, M06 | Temporary objects | Explicit cost review before activation, quotas, expiry and isolated access | Inactive |
| Supabase, M07 | Auth and PostgreSQL | Project, migrations and RLS. Recheck free quotas and inactivity policy | Inactive |
| Firebase, M08 | Live board | Auth, Firestore rules and read/write limits within a suitable free plan | Inactive |
| Resend and optional Cloudflare Turnstile, M09 | Controlled email testing and bot protection | Server-side keys, verified recipients and sender, abuse controls, free quotas. Preview must work without delivery | Inactive |
| Vercel, M10 | Independent knowledge base | Check portfolio eligibility and free usage before deployment | Inactive |
| Container host, M11 | Status monitor | Local by default. Bound scheduling and verify hosting costs before public operation | Unselected |
| Sentry or alternative, M12 | Optional telemetry | Scrubbing, consent, retention, sampling and quota review | Unselected |
| GitHub API, M15 | Public metadata | Cache and rate-limit requests. Keep any token server-side | Inactive |

M03, M13, M14 and M16 have no new hosted provider selected. No future credentials or registrations are required for M01.

**Estimated incremental cost** is USD 0/month for the static foundation using an existing domain and free services under the stated conditions. Excludes registration, renewal, paid plans, optional enhancements and any future services. See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
