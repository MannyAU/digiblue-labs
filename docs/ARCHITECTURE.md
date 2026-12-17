# Architecture

TheDigiBlue Labs serves a static single-page application alongside a products API on Cloudflare Workers. Vite compiles React and TypeScript and processes Tailwind CSS. The production output in `dist/` includes the HTML shell, hashed JS and CSS, local fonts, licence notices, original SVGs and a Workers header file.

```text
Visitor → /api and /api/* → Worker → JSON or HTTP 204
        → Workers static assets → index.html → React Router
                                               ├─ /                   catalogue
                                               ├─ /roadmap            M00–M16
                                               ├─ /about              platform context
                                               ├─ /projects/:slug     project overview
                                               ├─ /tools/:tool        developer utilities
                                               ├─ /network/:tool      network utilities
                                               ├─ /csv                CSV comparison
                                               ├─ /playground         REST API Playground
                                               └─ *                   recovery page
```

A direct browser navigation to a client route uses [Workers SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/). React renders missing pages and unknown projects. Navigation can therefore return HTTP 200 even when the UI displays a missing page. Test rendered content as well as transport status.

[The registry](PROJECT_REGISTRY.md) is compiled with the application. The catalogue derives its results from query parameters `q`, `category`, `status` and `view`. Words are matched case-insensitively across descriptive fields. Filters use AND. URL replacement keeps search edits out of the back stack. The detail link carries filter context for the return trip. The browser stores the theme locally with a dark default if storage is unavailable.

`src/main.tsx` contains routing, the shared shell, detail template, roadmap, About and error recovery. `src/Catalogue.tsx` renders filters, cards and shared project metadata. `src/style.css` contains theme variables, component styles and responsive rules. An initial status message covers startup. Rendering errors, missing routes and empty searches have separate recovery actions.

## M01 · Developer Toolkit

`src/toolkit/Toolkit.tsx` renders a tool selected by its route. Only the tool name appears in the URL. A keyed panel drops component state when the tool changes. Text is displayed through escaped React children. Copy actions write only on request.

`conversions.ts` handles JSON validation and whitespace, URL components, UTF-8 Base64, random identifiers and date conversions. `match.ts` defines the matcher. Vite bundles `regex.worker.ts` as a separate same-origin file. Each test runs in a fresh browser worker. A one-second timer, edits and navigation terminate it. No user data goes to a Cloudflare Worker.

GitHub Actions checks static files and the Worker with Wrangler and Playwright. The owner connected Git to the site separately. The API has no database, secret binding or runtime dependency on GitHub. See [decisions](DECISIONS.md), [deployment](DEPLOYMENT.md) and [security](../SECURITY.md).

## M02 · Network Toolkit

`src/toolkit/ToolkitLayout.tsx` shares the project header, route navigation, keyed workbench and copy controls between M01 and M02. `src/network/NetworkToolkit.tsx` owns the subnet and lookup forms. It renders results from `ipv4.ts` immediately. The input never becomes a catalogue query or a route parameter.

Only submitting a lookup calls `lookups.ts`. The DNS form validates a name and record type. The IP form checks a local range table before considering a request. For public queries the browser fetches JSON directly from the appropriate [provider](SERVICES.md). A new edit or route change aborts the current operation and discards late replies. The calculator, catalogue and M01 work independently of either provider.

## M03 · CSV Comparison Tool

`src/csv/CsvComparison.tsx` reads one browser File per input. Each picker has its own revision counter so a late read cannot overwrite newer input after replacement or reset. Vite bundles the fictional CSVs as strings. Both example and user files pass through the same parser and comparison functions in `src/csv/csv.ts`.

The parser tracks whether a field is quoted, closed or unquoted. Two Maps index rows by the selected key, with values aligned to the original column order. A comparison visits the original records first and appends newly added identifiers in updated file order. Each changed row retains both available versions. The interface shows 20 rows at a time. The exporter uses the entire set of changes. A temporary Blob URL supplies the download and is revoked afterwards. No file service, server code or persistence is involved.

## M04 · REST API Playground

`wrangler.jsonc` routes `/api` and `/api/*` to `src/api/worker.ts` before static asset handling. A direct visit to an API path receives an API response even with a browser navigation header. Other page routes retain SPA navigation. The Worker never performs an outgoing fetch. `public/openapi.json` ships as a static asset.

`src/api/Playground.tsx` constructs one of five requests. A successful write returns a bounded copy of the fictional collection as Base64 UTF-8 JSON in `X-Demo-State`. The page keeps it in React state and attaches it to the next request. The Worker validates it afresh and operates on a request-local copy. A request without that header starts from six products. Each tab can change its own copy. No shared mutable product array, cookie, database or cleanup job is required.

Vite development uses a local middleware adapter for the same fetch handler. Wrangler and the connected Cloudflare build bundle the Worker separately from the browser assets. The rate limit is the only Worker binding.
