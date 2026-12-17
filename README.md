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

See the [M01 report](docs/milestones/M01.md) for limits and verification.

## M02 · Network Toolkit

| Route | How to use it |
| --- | --- |
| `/network/subnet` | Paste `192.168.1.42/26` or supply a dotted mask like `255.255.255.192`. Move the slider with the arrow keys. The diagram shows each of the four octets and the table updates immediately. |
| `/network/dns` | Enter `example.com`, choose A, AAAA, CNAME, MX, NS or TXT and select **Look up** to query Google Public DNS over HTTPS. |
| `/network/ip` | Try `192.0.2.1` for local classification or `1.1.1.1` to ask RIPEstat for an announced prefix and network identifiers. |

Subnet maths stays in your browser. External lookups share the submitted query and your IP address with the named provider. Only enter public examples. See the [M02 report](docs/milestones/M02.md) for networking concepts, the [service inventory](docs/SERVICES.md) for provider terms and the [roadmap](ROADMAP.md) for the remaining 12 applications.

## M03 · CSV Comparison Tool

Open `/csv` and select **Try sample data**. The fictional [original](src/csv/samples/original.csv) and [updated](src/csv/samples/updated.csv) stock lists match on SKU. Expect one addition, one removal, two modified rows and two unchanged rows. Download the examples from the tool to try the file pickers yourself.

1. Choose or drop one original CSV and one updated CSV. Both need the same header names in any order.
2. Pick a column with unique, non-blank values in both files. Select **Compare files**. Values are compared as exact text, so `001` and `1` are distinct identifiers.
3. Filter the changed rows by type. **Export all changes** downloads `differences.csv` with one row per affected identifier and paired before and after values for every other column, across all filters and pages.

Use comma-separated UTF-8 files with 2–50 columns, up to 10,000 data rows and 2 MiB each. Processing stays in your browser. The export prefixes possible spreadsheet formulas with an apostrophe. Import columns as text and keep downloaded files private. See the [M03 report](docs/milestones/M03.md) for limits and verification.

## M04 · REST API Playground

Open `/playground` and choose **Send request** to list fictional products. The response panel shows the actual status, round-trip time and JSON. Choose **Create product**, send the example, then switch to **Get product** to read the assigned ID. Try **Edit product** with a negative price to see a validation error. **Delete product** returns HTTP 204 on success.

| Method | Endpoint | What it does |
| --- | --- | --- |
| GET | `/api/products?page=1&limit=3` | Read a page and its totals |
| GET | `/api/products/1` | Read one product |
| POST | `/api/products` | Send JSON containing name, priceCents and inStock |
| PATCH | `/api/products/1` | Send one or more fields to change |
| DELETE | `/api/products/1` | Remove the record from your temporary sample |

The interface keeps changes in memory until reset, reload or navigation away. Only use fictional values. The Worker receives the request and the current sample. API clients can pass the latest `X-Demo-State` response header back on subsequent calls. Omit the header to start fresh. Read [OpenAPI JSON](public/openapi.json) or the [M04 report](docs/milestones/M04.md) for details.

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

Vite runs the same API handler with a development-only request counter. Use Wrangler preview to test the Worker and its rate limit binding. The build runs `npm run typecheck` first. Playwright starts a local Wrangler server for the built files on port 4173. Keep that port free. On Linux use `npx playwright install --with-deps chromium`. For manual production checks, run `npm run preview` after building. The owner has connected Git to the site. Check the production branch settings before merging or deploying manually.

## Project guide

- [Architecture](docs/ARCHITECTURE.md) and [design decisions](docs/DECISIONS.md)
- [Registry guide](docs/PROJECT_REGISTRY.md) and [contributing](CONTRIBUTING.md)
- [Publication and domain setup](docs/DEPLOYMENT.md) and [services](docs/SERVICES.md)
- [M00 report](docs/milestones/M00.md), [changelog](CHANGELOG.md) and [security](SECURITY.md)

Original code and illustrations use the [MIT licence](LICENSE). Inter and IBM Plex Mono use the SIL Open Font License 1.1. Their notices are in `public/`. Vite generates `dist/third-party-notices.txt` for bundled JavaScript dependencies, including Lucide icons. Third-party terms remain in force.
