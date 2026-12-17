# Project status

Updated 16 December 2026. Read the [M02 report](docs/milestones/M02.md) before resuming.

| Area | State |
| --- | --- |
| Current milestone | M02 — Network Toolkit, [issue #4](https://github.com/MannyAU/digiblue-labs/issues/4) and [pull request #5](https://github.com/MannyAU/digiblue-labs/pull/5) |
| Development | Merged to main at [f0801c6](https://github.com/MannyAU/digiblue-labs/commit/f0801c6c5ad6bfa3c84d8d55a6816f4324edca09). Stop after M02. |
| Completed | M00 through M02 in production. M02 adds a subnet and CIDR calculator, DNS over HTTPS and IPv4 routing information. M03–M16 remain planned. |
| Local verification | Lint, type checking, 33/33 unit tests, build, Wrangler dry run and 36/36 browser checks passed. Zero audit vulnerabilities. Real provider smoke checks passed. |
| Source | [MannyAU/digiblue-labs](https://github.com/MannyAU/digiblue-labs) with a repository-local no-reply Git identity |
| Hosted verification | [Main CI](https://github.com/MannyAU/digiblue-labs/actions/runs/49811145623) and Workers Builds passed. Production passed 34/36 checks, including all 10 M02 checks. Both catalogue console checks flagged the existing Cloudflare Insights block. |
| Outstanding | Keep the existing Cloudflare Insights injection and CSP conflict separate. Repository protections and the Dependabot TypeScript peer conflict remain separate tasks. |
| Known limitations | Chromium desktop and mobile emulation. IPv4 subnet and IP tools. Six DNS record types. Public answers can vary and providers can throttle or block requests. |
| Required user actions | None to use M02. |
| External services | Existing GitHub and Cloudflare hosting. Explicit public queries go directly to Google Public DNS or RIPEstat. See [conditions](docs/SERVICES.md#m02-provider-limits). |
| Deployment | [Network Toolkit](https://labs.thedigiblue.com/network/subnet) verified on 16 December 2026. [Production evidence](docs/milestones/M02.md#deployment-and-next-steps). |
| Next milestone | M03 — CSV Comparison Tool, awaiting explicit instruction |
