# Architecture

TheDigiBlue Labs is a static single-page application. Vite compiles React and TypeScript and processes Tailwind CSS. The production output in `dist/` includes the HTML shell, hashed JS and CSS, local fonts, licence notices, original SVGs and a Workers header file.

```text
Visitor → Workers static assets → index.html → React Router
                                               ├─ /                   catalogue
                                               ├─ /roadmap            M00–M16
                                               ├─ /about              platform context
                                               ├─ /projects/:slug     project overview
                                               └─ *                   recovery page
```

A direct browser navigation to a client route uses [Workers SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/). React renders missing pages and unknown projects. Navigation can therefore return HTTP 200 even when the UI displays a missing page. Test rendered content as well as transport status.

[The registry](PROJECT_REGISTRY.md) is compiled with the application. The catalogue derives its results from query parameters `q`, `category`, `status` and `view`. Words are matched case-insensitively across descriptive fields. Filters use AND. URL replacement keeps search edits out of the back stack. The detail link carries filter context for the return trip. The browser stores the theme locally with a dark default if storage is unavailable.

`src/main.tsx` contains routing, the shared shell, detail template, roadmap, About and error recovery. `src/Catalogue.tsx` renders filters, cards and shared project metadata. `src/style.css` contains theme variables, component styles and responsive rules. An initial status message covers startup. Rendering errors, missing routes and empty searches have separate recovery actions.

CI builds and checks the static release locally with Wrangler and Playwright. Publishing is manual. There is no Worker script, API, secret binding, database or runtime dependency on a GitHub service. See [decisions](DECISIONS.md), [deployment](DEPLOYMENT.md) and [security](../SECURITY.md).
