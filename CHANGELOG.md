# Changelog

## Unreleased

### M04 — REST API Playground · 17 December 2026

- Added a Cloudflare Worker with paginated product reads, creation, partial updates, deletion, JSON errors, input limits and rate limiting.
- Added an interactive request and response view, temporary per-page data, a reset action, OpenAPI 3.1.1 documentation and desktop and mobile tests.
- Kept normal page navigation on the static app. The preceding handover records M03 production checks.

### M03 — CSV Comparison Tool · 17 December 2026

- Added local CSV comparison by unique identifier, including changed-field detail, filters, pagination and paired before and after CSV exports.
- Added fictional stationery data, input validation, spreadsheet formula precautions and tests for privacy, responsive layouts and real downloads.
- Updated catalogue links and documentation. Recorded M02 production verification separately.
- Verified all ten CSV browser checks against the production deployment of pull request #7.

### M02 — Network Toolkit · 16 December 2026

- Added a local IPv4 calculator with mask conversion, a 32-bit diagram, usable ranges and explicit /31 and /32 handling.
- Added single DNS-over-HTTPS and IP routing lookups with provider disclosure, local special-use classification and cancellation on edits.
- Shared navigation and copy controls between toolkits. Updated the catalogue, documentation, browser checks and unit tests.
- Allowed connections to two specific provider paths in the static CSP. Existing script restrictions remain in place.
- Verified M02 in production after merging pull request #5. All 10 Network Toolkit checks and both real provider lookups passed.

### M01 — Developer Toolkit · 16 December 2026

- Added six browser tools with native routes, input validation, examples and copy controls. Published the source link in the registry for M00 and M01.
- Preserved JSON number spelling, added UTF-8 encoding and UTC time conversion, and isolated regex execution in a time-limited Web Worker.
- Added unit and browser tests for conversion correctness, errors, input privacy, worker recovery and narrow screens.
- Recorded M00 live verification and the owner’s Git connection.
- Verified all six M01 tools on the public site after merging pull request #3. The existing Cloudflare Insights console warning persists.

### M00 — Platform Foundation · 16 December 2026

- Added the responsive portfolio shell, local artwork and fonts, light and dark themes, keyboard navigation and recovery pages.
- Added a typed registry, 16 planned applications, shareable search and filters, grid and list views, roadmap, About and project details.
- Configured Workers static assets, SPA navigation, security headers, Vitest, Playwright, read-only GitHub Actions verification and weekly Dependabot checks.
- Documented development rules, roadmap, architecture, service requirements, security, publication and domain setup.
- Fixed rapid search input loss found in browser testing and verified a clean production build using Wrangler directly.

Verified the deployed M00 site on 16 December 2026. No version has been tagged.
