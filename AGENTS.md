# Development rules for TheDigiBlue Labs

Read PROJECT_STATUS.md, ROADMAP.md, the last milestone report and docs/DECISIONS.md before making changes. Check the working tree and preserve unrelated work. The user controls milestone scope.

## Work in sequence

- Implement only the milestone explicitly requested. Stop after its report. Never begin the next milestone or provision a future dependency, service or empty repository in advance.
- Deliver a small working example with an identifiable concept. Prefer simple real implementations, local browser processing and free infrastructure. Label any simulation, generated metrics or temporary data. Never invent versions, links, usage, history, deployment or test results.
- Verify official documentation and stable compatible versions before provider integrations. No paid activation without explicit approval. Document required registration, billing, credentials and manual setup. Continue local work when external configuration is missing.
- Keep the main app on React, TypeScript, Vite, Tailwind CSS, React Router and Workers static assets. Use native routes for small tools. Avoid default iframe integration.
- Maintain responsive, keyboard-accessible navigation, legible contrast, light and dark themes, restrained motion and clear loading, error and empty states. Test both desktop and mobile. Use Australian English.
- Update src/projects.ts for every project. Keep planned entries truthful, put completed projects in the catalogue and include meaningful engineering notes, installation, security considerations, limitations and real links as available.

## Repository assignments

Implement M00, M01, M02, M03, M04, M05, M06, M09, M13, M14 and M15 in `digiblue-labs`. Keep the central catalogue and roadmap there for all milestones.

Create each of the six independent repositories only when development on its milestone begins.

| Milestone | Project | Independent repository |
| --- | --- | --- |
| M07 | Supabase Task Manager | `digiblue-supabase-tasks` |
| M08 | Firebase Real-Time Board | `digiblue-firebase-board` |
| M10 | Knowledge Base | `digiblue-knowledge-base` |
| M11 | Containerised Status Monitor | `digiblue-status-monitor` |
| M12 | Observability Dashboard | `digiblue-observability` |
| M16 | Offline Notes Application | `digiblue-offline-notes` |

Maintain each independent project's README, tests, CI, issues, releases and deployment instructions in its own repository. Use the Labs branding and provide a return link to the platform. Add verified public source and application links to `src/projects.ts` in `digiblue-labs` as they become available.

Keep these assignments and [ROADMAP.md](ROADMAP.md#repository-plan) in sync if the plan changes.

## Data and operations

- Use original public demonstration code under MIT unless constrained. Keep third-party licence notices. Never reuse private commercial code or data. Business examples must be synthetic.
- Never commit personal details, tokens, credentials or secrets. Check staged files, history, dependencies and output before publishing. Keep credentials server-side. Never place secrets in Vite client variables. Follow SECURITY.md.
- Review authentication, authorisation, validation, output encoding, CORS, CSP, dependency risk, data isolation, cleanup, rate limits, provider quotas and cost per milestone. No arbitrary proxying, scanning, unbounded background work or unrestricted public infrastructure access.
- Use genuine GitHub issues, milestones, feature branches, descriptive commits, pull requests and CI when connected. Protect main where supported. Apply semantic versioning and tags to real releases only. No fabricated contributors, approvals or activity.

## Completion gate

Run the checks in README.md and any project-specific tests. Complete development only when scope works, type checking, linting, build and tests pass, error and empty states are exercised, security reviewed and deployment documented. Record actual failures and fixes. Separate local verification from live deployment.

Update the catalogue, README, ROADMAP, CHANGELOG, PROJECT_STATUS, AGENTS if rules changed, architecture, decisions, deployment, services and registry docs. Add docs/milestones/MNN.md with scope, concepts, repositories and files, results, security, deployment, user actions, limitations, estimated costs and recommended next milestone. Report blockers honestly and stop.
