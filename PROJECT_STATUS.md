# Project status

Updated 16 December 2026. Read [the M00 report](docs/milestones/M00.md) before resuming.

| Area | State |
| --- | --- |
| Current milestone | M00 — Platform Foundation |
| Development | Complete and locally verified. Stop here pending new instructions. |
| Completed | React shell, catalogue, all 16 planned entries, roadmap, About, reusable detail layout, themes, security headers, deployment configuration, CI and persistent documentation |
| Local verification | Clean installation, type checking, lint, 8 unit tests, production build, Wrangler dry run and 12 Chromium browser checks passed |
| Source | [MannyAU/digiblue-labs](https://github.com/MannyAU/digiblue-labs) on GitHub, using the main branch and a repository-local no-reply Git identity |
| Hosted verification | Check the [CI workflow](https://github.com/MannyAU/digiblue-labs/actions/workflows/ci.yml) for the result on each revision |
| Outstanding | Configure repository protections, add the verified source link to the platform, deploy, connect DNS and verify HTTPS |
| Known limitations | JavaScript required. Registry changes need a rebuild. Browser checks cover Chromium desktop and mobile emulation. Missing client routes can return HTTP 200. |
| Required user actions | None to view the local site. Follow the [deployment guide](docs/DEPLOYMENT.md) from section 3 when ready to deploy. Use Node 24 for development. |
| External services | None needed at runtime locally. GitHub for publication and CI, Cloudflare Workers Free and an active zone for custom-domain hosting |
| Deployment | The website runs locally. No tagged release, Worker upload or DNS change has been made. |
| Next milestone | M01 — Developer Toolkit, planned and awaiting instruction |
