# TheDigiBlue Labs roadmap

Work on one milestone at a time. See [project status](PROJECT_STATUS.md) for progress. A roadmap entry alone does not authorise implementation or service activation.

## Repository plan

The platform and ten applications share `digiblue-labs`. M07, M08, M10, M11, M12 and M16 each have a dedicated repository planned, bringing the total to seven. Each milestone below names its implementation repository.

Create each independent repository when development on its milestone begins. Keep every project in the central Labs catalogue. See [repository assignments](AGENTS.md#repository-assignments) for the development workflow.

## M00 — Platform Foundation

**Main repository** — `digiblue-labs`

Live site verified on 16 December 2026. See the [foundation report](docs/milestones/M00.md).

Build the central TheDigiBlue Labs application.

Deliverables

- React, TypeScript and Vite application
- Shared layout and navigation
- Responsive design system
- Landing page
- Searchable project catalogue
- Category filtering
- Typed project registry
- About page
- Roadmap page
- Reusable project detail layout
- Cloudflare Workers deployment configuration
- GitHub Actions CI workflow
- Initial automated tests
- Persistent development documentation

Add planned catalogue entries for all future milestones, but do not implement their functionality.

The landing page should work even when no external services or database connections are configured.

## M01 — Developer Toolkit

**Main repository** — `digiblue-labs`

The [live toolkit](https://labs.thedigiblue.com/tools/json) was verified on 16 December 2026. See the [toolkit report](docs/milestones/M01.md) and [deployment status](PROJECT_STATUS.md).

Primary technology — TypeScript and client-side browser APIs.

Create a functional collection of developer utilities.

- JSON formatter and validator
- Base64 encoder and decoder
- UUID generator
- URL encoder and decoder
- Regular expression tester
- Unix timestamp converter

All operations should occur locally in the visitor's browser.

Demonstrate input validation, error handling and unit testing.

## M02 — Network Toolkit

**Main repository** — `digiblue-labs`

The [live Network Toolkit](https://labs.thedigiblue.com/network/subnet) was verified on 16 December 2026. See the [Network Toolkit report](docs/milestones/M02.md) and [deployment status](PROJECT_STATUS.md).

Primary technology — TypeScript, networking fundamentals and DNS.

Scope

- IPv4 subnet calculator
- CIDR calculator
- Network and broadcast address calculation
- Usable host range
- DNS lookup using a suitable DNS-over-HTTPS implementation
- IP information lookup

Document the relevant networking concepts.

Do not provide unrestricted network scanning, arbitrary server-side request forwarding or intrusive testing.

## M03 — CSV Comparison Tool

**Main repository** — `digiblue-labs`

The [live CSV tool](https://labs.thedigiblue.com/csv) was verified on 17 December 2026. See the [CSV Comparison Tool report](docs/milestones/M03.md) and [deployment status](PROJECT_STATUS.md).

Primary technology — TypeScript, file processing and structured data transformation.

Scope

- Upload two CSV files
- Select a unique identifier column
- Identify added rows
- Identify removed rows
- Identify modified values
- Display comparison results
- Export differences as CSV

Provide fictional sample datasets.

Process files locally in the browser wherever possible.

## M04 — REST API Playground

**Main repository** — `digiblue-labs`

Implemented on the M04 branch at `/playground`. See the [REST API Playground report](docs/milestones/M04.md), [OpenAPI document](public/openapi.json) and [deployment status](PROJECT_STATUS.md).

Primary technology — Cloudflare Workers, REST APIs and OpenAPI.

Implement a small fictional products API demonstrating the following.

- GET
- POST
- PUT or PATCH
- DELETE
- Input validation
- HTTP response codes
- Pagination
- Error handling
- OpenAPI documentation

Provide an interactive frontend for executing demonstration requests and viewing responses.

Prevent visitors from using the API as an arbitrary HTTP proxy.

Clearly identify any temporary or session-scoped demonstration data.

## M05 — Inventory Manager

**Main repository** — `digiblue-labs`

Primary technology — Cloudflare D1 and SQL.

Implement a basic fictional inventory management system.

- Create inventory items
- Edit inventory items
- Delete inventory items
- Search and filter
- Stock quantity
- Unit cost
- Inventory value calculation
- Basic transaction history

Include database migrations and seed data.

Use parameterised SQL queries and server-side validation.

Provide an isolated demonstration environment so public visitors cannot permanently interfere with other visitors' data.

## M06 — Object Storage Explorer

**Main repository** — `digiblue-labs`

Primary technology — Cloudflare R2.

Implement a simple file storage demonstration.

- Upload permitted sample file types
- List uploaded objects
- View file metadata
- Download files
- Delete files belonging to the visitor
- Display storage usage for the demonstration session

Apply strict file size and upload limits.

Do not expose R2 credentials or provide unrestricted public write access.

Use short-lived, isolated demonstration storage with automatic cleanup.

Do not activate billable storage features without approval.

## M07 — Supabase Task Manager

**Independent repository** — `digiblue-supabase-tasks`

Primary technology — Supabase, PostgreSQL and authentication.

Scope

- User registration
- Login and logout
- Create personal tasks
- Edit tasks
- Complete tasks
- Delete tasks
- Basic task filtering
- Guest demonstration mode where practical

Demonstrate PostgreSQL schemas, authentication, database migrations and row-level security.

Users must not be able to access other users' private tasks.

Do not rely solely on frontend permission checks.

Document the Supabase setup and provide SQL migration files.

## M08 — Firebase Real-Time Board

**Independent repository** — `digiblue-firebase-board`

Primary technology — Firebase and Firestore.

Implement a simple shared Kanban-style board.

Features

- Create cards
- Move cards between columns
- Edit card descriptions
- Display real-time updates across multiple browser sessions

Use authenticated or appropriately isolated demonstration sessions.

Implement restrictive Firebase security rules and usage controls.

Demonstrate real-time synchronisation and document how this differs from the Supabase implementation.

## M09 — Transactional Email Lab

**Main repository** — `digiblue-labs`

Primary technology — Resend and server-side API integration.

Scope

- Email template preview
- Welcome email demonstration
- Notification email demonstration
- Password recovery email template demonstration
- Verified self-addressed test delivery, if safely supported

Do not expose an unrestricted email sending endpoint.

Use recipient verification, rate limiting, bot protection and server-side validation where appropriate.

Keep preview functionality available without a Resend account.

Sending email must remain disabled until the service is properly configured.

## M10 — Knowledge Base

**Independent repository** — `digiblue-knowledge-base`

Primary technology — Next.js and Vercel.

Build a technical knowledge base with these features.

- Article listing
- Article detail pages
- Categories
- Search
- Markdown content
- Code syntax highlighting
- Appropriate metadata

Demonstrate server-side rendering and static generation where appropriate.

Deploy independently to Vercel if its current terms and plan are suitable for the portfolio.

The application must retain the TheDigiBlue Labs visual identity.

## M11 — Containerised Status Monitor

**Independent repository** — `digiblue-status-monitor`

Primary technology — Python, FastAPI, Docker and Docker Compose.

Scope

- Backend health endpoint
- Scheduled checks of predefined permitted service URLs
- HTTP response status
- Response time
- Availability history
- Simple status dashboard

Provide a Dockerfile and Docker Compose configuration.

Include a health check, persistent storage where appropriate and a non-root runtime user.

Do not expose arbitrary URL monitoring to public visitors.

The project must be independently runnable locally.

If suitable free public hosting is unavailable, provide a clearly labelled read-only demonstration and local deployment instructions rather than inventing a working deployment.

## M12 — Observability Dashboard

**Independent repository** — `digiblue-observability`

Primary technology — structured logging, application metrics and optional Sentry integration.

Demonstrate the following.

- Application health
- Request latency
- Error rates
- Structured logs
- Controlled demonstration errors
- Release version information

Use genuine measured data where available.

Any generated demonstration data must be explicitly labelled.

Do not expose confidential infrastructure information, sensitive logs or credentials.

## M13 — Algorithm Visualiser

**Main repository** — `digiblue-labs`

Primary technology — TypeScript, algorithms and data structures.

Implement interactive visualisations of the following.

- Bubble sort
- Insertion sort
- Merge sort
- Quick sort
- Breadth-first search
- Dijkstra's algorithm

Provide playback speed controls, reset functionality and brief complexity explanations.

Test the underlying algorithm implementations independently from their visualisations.

## M14 — Business Intelligence Dashboard

**Main repository** — `digiblue-labs`

Primary technology — SQL, data processing and charting.

Use fictional wholesale business data.

Scope

- Monthly sales
- Product category performance
- Revenue trends
- Gross margin analysis
- Customer segmentation
- Date filters
- CSV export

Provide reproducible sample data generation.

Do not use real commercial customer, supplier, product pricing or operational information.

## M15 — GitHub Portfolio Integration

**Main repository** — `digiblue-labs`

Primary technology — GitHub API and CI/CD.

Display genuine public repository metadata.

- Repository names
- Descriptions
- Latest releases
- Primary languages
- Last update
- Public issues where appropriate
- Available workflow status

Use caching and appropriate GitHub API rate-limit handling.

Do not expose private repository information.

Do not expose access tokens to the frontend.

## M16 — Offline Notes Application

**Independent repository** — `digiblue-offline-notes`

Primary technology — Progressive Web Apps, service workers and IndexedDB.

Scope

- Create notes
- Edit notes
- Delete notes
- Search notes
- Export notes
- Offline availability
- Installable PWA where supported

Demonstrate local persistence and offline-first application design.

Avoid introducing cloud synchronisation unless separately approved.
