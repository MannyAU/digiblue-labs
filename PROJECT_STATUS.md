# Project status

Updated 16 December 2026. Read the [M02 report](docs/milestones/M02.md) before resuming.

| Area | State |
| --- | --- |
| Current milestone | M02 — Network Toolkit, [issue #4](https://github.com/MannyAU/digiblue-labs/issues/4) and [pull request #5](https://github.com/MannyAU/digiblue-labs/pull/5) |
| Development | Implemented in `digiblue-labs` on `feature/m02-network-toolkit`. Stop after M02. |
| Completed | M00 platform and M01 Developer Toolkit in production. M02 adds a subnet and CIDR calculator, DNS over HTTPS and IPv4 routing information. M03–M16 remain planned. |
| Local verification | Lint, type checking, 33/33 unit tests, build, Wrangler dry run and 36/36 browser checks passed. Zero audit vulnerabilities. Real provider smoke checks passed. |
| Source | [MannyAU/digiblue-labs](https://github.com/MannyAU/digiblue-labs) with a repository-local no-reply Git identity |
| Hosted verification | Check the latest GitHub CI and Workers preview results on [#5](https://github.com/MannyAU/digiblue-labs/pull/5) before merging. |
| Outstanding | Keep the existing Cloudflare Insights injection and CSP conflict separate. Repository protections and the Dependabot TypeScript peer conflict remain separate tasks. |
| Known limitations | Chromium desktop and mobile emulation. IPv4 subnet and IP tools. Six DNS record types. Public answers can vary and providers can throttle or block requests. |
| Required user actions | Review and merge #5 when ready. Follow the [production checks](docs/DEPLOYMENT.md#1-verify-the-release-candidate) after the connected build. No additional service setup. |
| External services | Existing GitHub and Cloudflare hosting. Explicit public queries go directly to Google Public DNS or RIPEstat. See [conditions](docs/SERVICES.md#m02-provider-limits). |
| Deployment | [M01](https://labs.thedigiblue.com/tools/json) verified over HTTPS at [1e76c4c](https://github.com/MannyAU/digiblue-labs/commit/1e76c4ce8a182aa47efb569934810db6b55940fd). [Production evidence](docs/milestones/M01.md#deployment-and-next-steps). M02 production verification pending. |
| Next milestone | M03 — CSV Comparison Tool, awaiting explicit instruction |
