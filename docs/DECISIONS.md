# Architecture decisions

Decisions 001–005 record M00. Decisions 006–008 record the deployment follow-up and M01 on 16 December 2026. Decisions 009–010 cover M02 and 011–012 cover M03. Decisions 013–015 cover M04.

## 001 · Keep the shell static

The catalogue is small, public and maintained in Git. Vite, React Router and Workers static assets support direct links without a separate server. Changes require a build. Reassess server requirements when a milestone genuinely needs an API.

## 002 · Use Wrangler directly for static assets

The installed Cloudflare Vite plugin 2.0.3 rejected Wrangler configuration without a separate Cloudflare configuration file. M00 has no runtime code to integrate. Vite builds the client and Wrangler reads a single `wrangler.jsonc` for preview, dry run and deployment. No plugin or additional Cloudflare CLI is needed. The custom domain is configured separately in the dashboard to keep the first deployment independent of DNS.

## 003 · Separate the platform from its applications

The roadmap contains 17 entries. M00 is the running shell, accessible from About, the footer and the roadmap. The catalogue starts with M01 and contains 16 applications. Planned pages describe scope and omit unavailable actions. The Supabase project uses Security as its primary category because of its row-level access controls.

## 004 · Keep state local and linkable

No external data source or state library is required. React Router handles bookmarkable search and view settings. Its transitions are disabled because a controlled input needs immediate URL updates. Browser tests reproduced lost keystrokes before this change. The theme defaults to dark and can be switched without storage permission. Fonts and artwork are served locally.

## 005 · Toolchain and release safety

Node 24 is the tested runtime. TypeScript 6.0 is the latest compatible stable line within the installed typescript-eslint peer range. The lockfile makes CI reproducible. GitHub Actions checks changes with read-only permissions. Deployments require a separate manual decision. No version or repository link is advertised before a real release or publication.

## 006 · Separate CI from hosting

The owner connected Git to the public site after M00. Treat merges as potentially live changes. The GitHub verification workflow has no deploy step. Verify production content independently and check the host’s branch settings before a manual upload.

## 007 · Browser-local toolkit

Use native routes and browser APIs in the main repository. Only the tool selection survives navigation. No extra library, account, storage or server is needed. Validate JSON with the engine and reformat its original tokens so numeric strings, large integers and repeated keys keep their spelling and order. Use UTC for date input to avoid local daylight-saving ambiguity.

## 008 · Bound regular expression work

JavaScript regular expressions can monopolise a thread. Run each test in a dedicated Web Worker, cap input and result counts and terminate after one second. The budget includes startup. Slow devices may time out on valid patterns. Keep the existing same-origin CSP.

## 009 · Use one model for IPv4, CIDR and netmasks

JavaScript numbers represent every IPv4 integer exactly. Use powers of two and integer division to avoid signed bitwise conversions. A dotted mask is valid if the size of its host space is a power of two. Use a single model for the slider, binary address and results. Show point-to-point /31 and single-address /32 semantics explicitly.

## 010 · Keep lookups explicit and direct

Visitors can submit a single public name to Google Public DNS or one public IPv4 address to RIPEstat. Both provide JSON over HTTPS with browser CORS support. Use the [documented endpoints](SERVICES.md) and restrict CSP connections to their paths and the current origin. This exposes the visitor’s IP and question to the selected provider. The app explains this before submission. Avoid a forwarding service, credentials, scheduled checks and shared result caches. Report public routing data as observed, without inferring location.

## 011 · Match text by a declared key

Infer neither types nor row identity. Preserve zeros, punctuation, case and whitespace in data. Ignore blank lines and trim header names. Reordered columns are aligned by name. Different schemas and duplicate or missing keys could make a comparison misleading, so require the visitor to resolve them first. Use browser memory with explicit input limits and a bounded result page.

## 012 · Export one record per affected identifier

The UI focuses on edited fields. For the CSV, retain original and updated values for every non-key column so related fields remain together. Include every affected row even when filtering. Quote every cell and prefix possible formulas with an apostrophe. This changes some exported strings, including negative numbers. Keep original files for exact source values. See [security](../SECURITY.md#m03-review).

## 013 · Add the Worker only where needed

Use [Worker-first routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) for API paths. Keep the static shell, original browser routes and Vite output directory. Use the existing Wrangler toolchain for deployment. The installed Vite plugin candidate expected a separate Cloudflare config file, so development uses a small Vite adapter with the same TypeScript handler. No new project dependency remains.

## 014 · Give each page a temporary collection

The API accepts a bounded client snapshot so modifications are visible to subsequent requests from that page, even when different Worker instances handle them. The snapshot carries no authority. Any client can construct or replay its own fictional data. Reject invalid snapshots, never trust them for identity and never write them to shared storage. Cap products at 12 and encode prices as integer cents.

## 015 · Use a fixed request builder

Separate collection and item operations, build paths from validated numeric IDs, and keep the JSON editor limited to write requests. Expose errors and measured response times. A partial update uses PATCH. The delete operation returns 204 with no body. Document the interface in [OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html) and exercise it on the actual local Worker.
