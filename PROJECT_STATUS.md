# Project status

Updated 16 December 2026. Read [the M01 report](docs/milestones/M01.md) before resuming.

| Area | State |
| --- | --- |
| Current milestone | M01 — Developer Toolkit, [issue #2](https://github.com/MannyAU/digiblue-labs/issues/2) and [pull request #3](https://github.com/MannyAU/digiblue-labs/pull/3) |
| Development | Implemented and locally verified on `feature/m01-developer-toolkit`. Stop after M01. |
| Completed | M00 foundation, six developer utilities, catalogue and detail links, automated tests and documentation. M02–M16 remain planned. |
| Local verification | Type checking, lint, 23 unit tests, production build, Wrangler dry run and 26 Chromium browser checks passed |
| Source | [MannyAU/digiblue-labs](https://github.com/MannyAU/digiblue-labs) on GitHub, using the main branch and a repository-local no-reply Git identity |
| Hosted verification | Check the [CI workflow](https://github.com/MannyAU/digiblue-labs/actions/workflows/ci.yml) for the result on each revision |
| Outstanding | Review and merge M01, confirm the hosting build and smoke-test tool routes. Repository protections remain a separate task. |
| Known limitations | JavaScript required. Tool inputs clear on navigation. Tests use Chromium desktop and mobile emulation. M00 Cloudflare Insights script blocked by CSP. An npm Dependabot update reported a TypeScript peer conflict. |
| Required user actions | No new accounts or credentials. Review the change and confirm the connected production branch before release. See [deployment](docs/DEPLOYMENT.md). |
| External services | GitHub and existing Cloudflare hosting. No backend or new hosted service for M01. |
| Deployment | [M00](https://labs.thedigiblue.com/) verified over HTTPS on 16 December 2026. JS and CSS matched a local build of `2e71464`. [Evidence](docs/milestones/M00.md). No M01 production verification yet. |
| Next milestone | M02 — Network Toolkit, awaiting explicit instruction |
