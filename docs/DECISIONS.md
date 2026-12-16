# Architecture decisions

All entries below were accepted for M00 on 16 December 2026.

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
