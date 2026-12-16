# TheDigiBlue Labs

**Explore. Build. Understand.**

A technology portfolio built with React, TypeScript, Vite, Tailwind CSS and React Router. Visit [TheDigiBlue Labs](https://labs.thedigiblue.com/) or check [project status](PROJECT_STATUS.md) for the difference between the current branch and the verified deployment.

## M01 · Developer Toolkit

Open the Developer Toolkit from the catalogue or visit `/tools/json` on the running app. Each tool runs in your browser. Copy any result you need before switching tools. The app discards the current inputs on navigation.

| Route | How to use it |
| --- | --- |
| `/tools/json` | Paste JSON and select Format JSON or Minify. Both actions validate syntax. Select two or four spaces for indentation. |
| `/tools/base64` | Encode UTF-8 text, then switch to decode to reverse it. Standard Base64 only. |
| `/tools/uuid` | Choose a quantity between 1 and 100 to generate random version 4 identifiers. |
| `/tools/url` | Encode or decode one URL component. A literal plus sign stays a plus sign when decoding. |
| `/tools/regex` | Enter a JavaScript pattern without slashes, set flags and test against sample text. Match offsets start at zero. |
| `/tools/timestamp` | Enter a whole Unix value in seconds or milliseconds, use the current time, or convert a UTC date back to Unix time. |

See the [toolkit report](docs/milestones/M01.md) for limits and verification, and the [roadmap](ROADMAP.md) for the remaining 15 applications.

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

The build runs `npm run typecheck` first. Playwright starts a local Wrangler server for the built files on port 4173. Keep that port free. On Linux use `npx playwright install --with-deps chromium`. For manual production checks, run `npm run preview` after building. The owner has connected Git to the site. Check the production branch settings before merging or deploying manually.

## Project guide

- [Architecture](docs/ARCHITECTURE.md) and [design decisions](docs/DECISIONS.md)
- [Registry guide](docs/PROJECT_REGISTRY.md) and [contributing](CONTRIBUTING.md)
- [Publication and domain setup](docs/DEPLOYMENT.md) and [services](docs/SERVICES.md)
- [M00 report](docs/milestones/M00.md), [changelog](CHANGELOG.md) and [security](SECURITY.md)

Original code and illustrations use the [MIT licence](LICENSE). Inter and IBM Plex Mono use the SIL Open Font License 1.1. Their notices are in `public/`. Vite generates `dist/third-party-notices.txt` for bundled JavaScript dependencies, including Lucide icons. Third-party terms remain in force.
