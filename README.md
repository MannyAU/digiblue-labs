# TheDigiBlue Labs

**Explore. Build. Understand.**

A technology portfolio built with React, TypeScript, Vite, Tailwind CSS and React Router. The catalogue has 16 planned applications. The [roadmap](ROADMAP.md) includes the foundation itself. See [project status](PROJECT_STATUS.md) for verified results and publishing status.

## Run locally

Use Node.js 24 LTS and npm from this directory. No environment file, cloud login, database or API key is needed. On Windows, use `npm.cmd` and `npx.cmd` if PowerShell blocks script shims.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Press `/` to search by name, technology, concept or milestone. Combine filters and bookmark the resulting URL. Theme preference uses browser storage when available. Use Ctrl+C to stop a foreground server.

## Verify changes

```sh
npm run lint
npm test
npm run build
npm run deploy:check
npx playwright install chromium --only-shell
npm run test:e2e
```

The build runs `npm run typecheck` first. Playwright starts a local Wrangler server for the built files on port 4173. Keep that port free. On Linux use `npx playwright install --with-deps chromium`. For manual production checks, run `npm run preview` after building. Only `npm run deploy` publishes.

## Project guide

- [Architecture](docs/ARCHITECTURE.md) and [design decisions](docs/DECISIONS.md)
- [Registry guide](docs/PROJECT_REGISTRY.md) and [contributing](CONTRIBUTING.md)
- [Publication and domain setup](docs/DEPLOYMENT.md) and [services](docs/SERVICES.md)
- [M00 report](docs/milestones/M00.md), [changelog](CHANGELOG.md) and [security](SECURITY.md)

Original code and illustrations use the [MIT licence](LICENSE). Inter and IBM Plex Mono use the SIL Open Font License 1.1. Their notices are in `public/`. Vite generates `dist/third-party-notices.txt` for bundled JavaScript dependencies, including Lucide icons. Third-party terms remain in force.
