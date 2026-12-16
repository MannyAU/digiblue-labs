# Project status

Updated 16 December 2026. Read [the M01 report](docs/milestones/M01.md) before resuming.

| Area | State |
| --- | --- |
| Current milestone | M01 — Developer Toolkit, [issue #2](https://github.com/MannyAU/digiblue-labs/issues/2) and [pull request #3](https://github.com/MannyAU/digiblue-labs/pull/3) |
| Development | Merged to main at [1e76c4c](https://github.com/MannyAU/digiblue-labs/commit/1e76c4ce8a182aa47efb569934810db6b55940fd). All six tools verified in production. Stop after M01. |
| Completed | M00 foundation, six developer utilities, catalogue and detail links, automated tests and documentation. M02–M16 remain planned. |
| Local verification | Type checking, lint, 23 unit tests, production build, Wrangler dry run and 26 Chromium browser checks passed |
| Source | [MannyAU/digiblue-labs](https://github.com/MannyAU/digiblue-labs) on GitHub, using the main branch and a repository-local no-reply Git identity |
| Hosted verification | [Main CI](https://github.com/MannyAU/digiblue-labs/actions/runs/49717936104) and Workers Builds passed. The live suite passed 24/26 checks, including 14/14 toolkit checks. |
| Outstanding | Resolve the Cloudflare Insights injection and CSP conflict separately. Repository protections remain a separate task. |
| Known limitations | JavaScript required. Tool inputs clear on navigation. Tests use Chromium desktop and mobile emulation. An npm Dependabot update reported a TypeScript peer conflict. |
| Required user actions | None to use M01. Keep the restrictive CSP pending a decision about analytics. |
| External services | GitHub and existing Cloudflare hosting. No backend or new hosted service for M01. |
| Deployment | [M01](https://labs.thedigiblue.com/tools/json) verified over HTTPS on 16 December 2026. [Production evidence](docs/milestones/M01.md#deployment-and-next-steps). |
| Next milestone | M02 — Network Toolkit, awaiting explicit instruction |
