# Project registry

Edit [src/projects.ts](../src/projects.ts). `foundation` describes M00. `projects` holds the applications in milestone order. `roadmap` combines both lists. The UI uses these same objects throughout.

| Field | Meaning |
| --- | --- |
| id, slug | Unique stable key and lowercase URL segment for `/projects/:slug` |
| name, description | Public title and concise explanation of the techniques visitors can explore |
| category | One of the ten values in `categories` |
| technologies, learningObjectives | Stack labels and concrete concepts for search and detail pages |
| milestone | Integer formatted as M00, M01 and so on |
| status | Planned, In Development, Available, Maintenance or Archived |
| icon, accent | Lucide component and a theme-aware colour key |
| version | Optional genuine released version |
| applicationUrl, documentationUrl | Optional root-relative path or reviewed HTTPS address |
| repositoryUrl | Optional verified public GitHub HTTPS address |
| notes | How it works, architecture, decisions, limitations, installation and security |

## Updating a project

1. Keep the permanent ID and slug stable. Select the primary category and describe other disciplines in search text. Use a project summary that explains its technical concepts, then expand those in the learning objectives.
2. Set In Development only when work starts. For planned projects omit application links. For Available projects supply working notes and an application URL. Only Available entries can show launch actions. Maintenance and Archived retain readable context. Omit missing versions and links entirely.
3. Prefer a native route for small tools. For separate deployments verify the HTTPS destination, consistent identity and return navigation. Never link private repositories or handle redirects from visitor input.
4. Run the registry tests and browser checks. Update the expected counts or status assertions when milestones change. Test direct navigation, search, link visibility, keyboard focus and return navigation.
5. Update ROADMAP.md, PROJECT_STATUS.md, CHANGELOG.md and the milestone report. Rebuild and verify before publishing changes.
