# Architecture

TheDigiBlue Labs is a static single-page application. Vite compiles React and TypeScript and processes Tailwind CSS. The production output in `dist/` includes the HTML shell, hashed JS and CSS, local fonts, licence notices, original SVGs and a Workers header file.

```text
Visitor → Workers static assets → index.html → React Router
                                               ├─ /                   catalogue
                                               ├─ /roadmap            M00–M16
                                               ├─ /about              platform context
                                               ├─ /projects/:slug     project overview
                                               ├─ /tools/:tool        developer utilities
                                               ├─ /network/:tool      network utilities
                                               ├─ /csv                CSV comparison
                                               └─ *                   recovery page
```

A direct browser navigation to a client route uses [Workers SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/). React renders missing pages and unknown projects. Navigation can therefore return HTTP 200 even when the UI displays a missing page. Test rendered content as well as transport status.

[The registry](PROJECT_REGISTRY.md) is compiled with the application. The catalogue derives its results from query parameters `q`, `category`, `status` and `view`. Words are matched case-insensitively across descriptive fields. Filters use AND. URL replacement keeps search edits out of the back stack. The detail link carries filter context for the return trip. The browser stores the theme locally with a dark default if storage is unavailable.

`src/main.tsx` contains routing, the shared shell, detail template, roadmap, About and error recovery. `src/Catalogue.tsx` renders filters, cards and shared project metadata. `src/style.css` contains theme variables, component styles and responsive rules. An initial status message covers startup. Rendering errors, missing routes and empty searches have separate recovery actions.

## M01 · Developer Toolkit

`src/toolkit/Toolkit.tsx` renders a tool selected by its route. Only the tool name appears in the URL. A keyed panel drops component state when the tool changes. Text is displayed through escaped React children. Copy actions write only on request.

`conversions.ts` handles JSON validation and whitespace, URL components, UTF-8 Base64, random identifiers and date conversions. `match.ts` defines the matcher. Vite bundles `regex.worker.ts` as a separate same-origin file. Each test runs in a fresh browser worker. A one-second timer, edits and navigation terminate it. No user data goes to a Cloudflare Worker.

GitHub Actions builds and checks static files with Wrangler and Playwright. The owner connected Git to the site separately. There is no Labs server script, hosted API, secret binding, database or runtime dependency on GitHub. See [decisions](DECISIONS.md), [deployment](DEPLOYMENT.md) and [security](../SECURITY.md).

## M02 · Network Toolkit

`src/toolkit/ToolkitLayout.tsx` shares the project header, route navigation, keyed workbench and copy controls between M01 and M02. `src/network/NetworkToolkit.tsx` owns the subnet and lookup forms. It renders results from `ipv4.ts` immediately. The input never becomes a catalogue query or a route parameter.

Only submitting a lookup calls `lookups.ts`. The DNS form validates a name and record type. The IP form checks a local range table before considering a request. For public queries the browser fetches JSON directly from the appropriate [provider](SERVICES.md). A new edit or route change aborts the current operation and discards late replies. The calculator, catalogue and M01 work independently of either provider.

## M03 · CSV Comparison Tool

`src/csv/CsvComparison.tsx` reads one browser File per input. Each picker has its own revision counter so a late read cannot overwrite newer input after replacement or reset. Vite bundles the fictional CSVs as strings. Both example and user files pass through the same parser and comparison functions in `src/csv/csv.ts`.

The parser tracks whether a field is quoted, closed or unquoted. Two Maps index rows by the selected key, with values aligned to the original column order. A comparison visits the original records first and appends newly added identifiers in updated file order. Each changed row retains both available versions. The interface shows 20 rows at a time. The exporter uses the entire set of changes. A temporary Blob URL supplies the download and is revoked afterwards. No file service, server code or persistence is involved.
