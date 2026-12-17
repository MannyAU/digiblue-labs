# Project status

Updated 17 December 2026. Read the [M03 report](docs/milestones/M03.md) before resuming.

| Area | State |
| --- | --- |
| Current milestone | M03 — CSV Comparison Tool, [issue #6](https://github.com/MannyAU/digiblue-labs/issues/6) |
| Development | Implemented in `digiblue-labs` on `feature/m03-csv-comparison`. Stop after M03. |
| Completed | M00 through M02 verified in production. M03 adds local file comparison, fictional examples, filters and downloadable differences. M04–M16 remain planned. |
| Local verification | Lint, type checking, 43/43 unit tests, Vite build, Wrangler dry run and 46/46 browser checks passed. Zero audit vulnerabilities. A separate 20,000-row difference export was verified. |
| Source | [MannyAU/digiblue-labs](https://github.com/MannyAU/digiblue-labs) with a repository-local no-reply Git identity |
| Hosted verification | Check GitHub CI and Workers Builds on the M03 pull request linked from issue #6. Production verification pending merge. |
| Outstanding | Keep the existing Cloudflare Insights injection and CSP conflict separate. Repository protections and the Dependabot TypeScript peer conflict remain separate tasks. |
| Known limitations | Chromium desktop and mobile emulation. UTF-8 CSVs with matching headers and one exact-text key. See [file limits](docs/milestones/M03.md#security-and-limits). |
| Required user actions | Review and merge the M03 pull request when ready. Verify the [connected production build](docs/DEPLOYMENT.md#1-verify-the-release-candidate). No new service setup. |
| External services | Existing GitHub and Cloudflare hosting. M03 uses no external APIs. |
| Deployment | [M02](https://labs.thedigiblue.com/network/subnet) verified on 16 December 2026. [Production evidence](docs/milestones/M02.md#deployment-and-next-steps). |
| Next milestone | M04 — REST API Playground, awaiting explicit instruction |
