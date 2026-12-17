# Publish TheDigiBlue Labs

The local application build needs no cloud credentials. The [GitHub repository](https://github.com/MannyAU/digiblue-labs) already exists. Skip the one-time creation commands in section 2 for this checkout. Use Node.js 24, npm, Git and the GitHub CLI in the repository root. Use `npm.cmd` or `npx.cmd` on Windows if necessary.

## 1. Verify the release candidate

**Current hosting** — The owner connected Git to [labs.thedigiblue.com](https://labs.thedigiblue.com/). M03 was verified over HTTPS on 17 December 2026. The GitHub CI workflow only tests code. Cloudflare Workers Builds handles deployment separately. Check both pull request results before merging. Avoid duplicate manual uploads or reassigning the existing domain. Sections 2–4 retain the original setup and manual fallback.

Cloudflare built the M01 branch with `npm run build` and ran `npx wrangler preview`. Keep the `previews` block in `wrangler.jsonc`, including the separate M04 preview rate limit. [Cloudflare preview configuration](https://developers.cloudflare.com/workers/previews/configuration/) requires this block even when the preview uses only top-level assets. A production dry run alone cannot verify the preview command. Revisit isolated bindings before introducing hosted data in future milestones.

For M01, review the pull request and its CI, then check the host’s build for the approved commit after merge. Smoke-test the catalogue launch and direct refresh of each [tool route](../README.md#m01--developer-toolkit). Check invalid JSON, Unicode round-trips, UUID count, regex results and the Unix epoch. Confirm the regex worker asset loads from the same origin. Record the exact revision and actual results in the milestone report and PROJECT_STATUS.md.

For M02, keep the existing Git deployment and `public/_headers`. M02 itself needs no bindings or secrets. On the Workers preview and again after merging, refresh `/network/subnet`, `/network/dns` and `/network/ip`. Verify that `192.168.1.42/26` gives network `192.168.1.0` and broadcast `192.168.1.63`. Confirm that typing and looking up `192.0.2.1` produce no provider request. Submit `example.com` (A) and `1.1.1.1` separately, checking for records and a routing prefix. Answers can change. Verify CSP and CORS in the browser. Automated browser tests intercept both providers with synthetic data.

For M03, use the existing Workers static build. No environment variables, bindings, header or billing changes are needed. On the preview and again after merging, launch the tool from the catalogue and refresh `/csv`. Choose **Try sample data**, confirm four changed records and two unchanged, filter to Modified and export. The download should contain a header and all four affected rows. Reset, select both fictional files and compare by SKU. Confirm that changing files clears results and that no CSV content leaves the browser. Record main CI, Workers Builds and live browser results separately.

For M04, deploy the application and Worker together using the repository root and existing Wrangler configuration. The Worker entry point is `src/api/worker.ts`. The `PRODUCTS_LIMIT` rate limit binding uses a separate namespace in previews. No credentials, databases or new paid plans are needed. Confirm the rate limit binding appears in the dry run. A static-only upload will leave the API unavailable.

On the preview and again after merging, refresh `/playground` and `/api/products/1`. Expect the interface and JSON respectively. Check `/openapi.json`. Submit the example POST, then GET, PATCH and DELETE the returned ID. Expect 201, 200, 200 and 204. Confirm a missing ID returns 404 and a negative price returns 422. Open another tab to confirm isolation. Verify that the catalogue, developer tools, network tools and CSV app still work. For rollback, restore the matching Worker and assets together.

Run [the local checks](../README.md#verify-changes) after `npm ci`. Review `npm audit`, `git status --short --ignored` and the complete `dist/` tree. The output should contain the public SPA, header configuration, OpenAPI JSON, SVGs, fonts, notices and hashed assets only. Verify no environment data, tokens, private code, personal details, local paths or unintended files will be published. A dry run does not publish anything.

## 2. Publish the repository when ready

1. Sign in with `gh auth login --web`, selecting GitHub.com and HTTPS. Confirm the intended owner using `gh auth status`. Check that this owner has no existing `digiblue-labs` repository and `git remote -v` has no existing origin. If either exists, inspect it first and avoid overwriting it.
2. On GitHub, open Settings → Emails and enable email privacy. Copy your GitHub-provided no-reply address. Replace both placeholders below with the public alias you want credited and that address. Settings are scoped to this checkout.
3. Stage and inspect the intended files. The first commit records actual M00 work. If commits already exist, review `git log --all --stat` and the author metadata first. Never publish sensitive history.

```sh
git config --local user.name "PUBLIC_ALIAS"
git config --local user.email "GITHUB_NOREPLY_ADDRESS"
git add .gitattributes .gitignore .nvmrc .github src public e2e docs *.md LICENSE package.json package-lock.json index.html tsconfig.json *.config.ts eslint.config.js wrangler.jsonc
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "Build M00 portfolio foundation, project catalogue and verification workflow"
git log -1 --format=fuller
```

4. Once the review is clean and public release is intended, run the following. The command creates a **public** repository for the authenticated user, adds origin and pushes the current main branch. For an organisation use the approved owner prefix before the repository name.

```sh
gh repo create digiblue-labs --public --source=. --remote=origin --push
git push --set-upstream origin main
gh repo view --web
```

5. Check Actions → CI → verify on main. Confirm branch and PR checks run before relying on them. Review Settings → Rules → Rulesets and create an active branch ruleset for the default branch. Require a pull request and the successful `verify` check after it first runs. Block forced pushes and deletion. Avoid mandatory independent approvals on a one-person project unless another reviewer exists. Enable private vulnerability reporting and review Dependabot under repository security settings.
6. Add the verified public repository URL to `foundation.repositoryUrl` in a branch and pull request. Use actual issues and milestones for new work. Tag only approved semantic releases.

Official references include [GitHub authentication](https://cli.github.com/manual/gh_auth_login), [repository creation](https://cli.github.com/manual/gh_repo_create), [branch rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository) and [Dependabot](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference).

## 3. Deploy the static application to Workers

1. Use a Cloudflare account on Workers Free with access to the intended zone. Confirm that `digiblue-labs` is unused or already belongs to this project in that account. If a Workers subdomain is requested, reserve an available free workers.dev subdomain in Workers & Pages. Decline paid upgrades.
2. Authenticate locally with Wrangler OAuth and check the selected account. If prompted to choose an account, choose the one holding the zone. Never put credentials in the repository or paste login output into public issues.

```sh
npx wrangler login
npx wrangler whoami
npm run build
npm run deploy:check
```

3. Verify `wrangler.jsonc` points at `./dist` and includes `single-page-application`. Run `npm run deploy` to rebuild and upload to Workers. The rate limit binding is declared in Git. No additional server is needed. Record the actual deployment identifier and open the actual URL printed by Wrangler if available. Test navigation and refresh a project page.
4. CI intentionally has no deploy job or Cloudflare secrets. Use the manual fallback only when the connected hosting workflow is not deploying the approved revision.

See [Wrangler login](https://developers.cloudflare.com/workers/wrangler/commands/general/), [Workers static assets](https://developers.cloudflare.com/workers/static-assets/get-started/) and [SPA routing](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/).

## 4. Connect labs.thedigiblue.com

1. Confirm `thedigiblue.com` is an active zone under the same Cloudflare account. If it is hosted elsewhere, plan a separate DNS migration first. Inventory web, email, verification and DNSSEC settings and follow [Cloudflare zone setup](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/). Changing nameservers affects the entire domain. Do not disturb existing services.
2. Inspect the `labs` hostname for existing DNS records and Worker routes. A conflicting CNAME prevents assignment. Resolve conflicts with the owner first.
3. In Cloudflare, open **Workers & Pages → digiblue-labs → Settings → Domains & Routes → Add → Custom Domain**. Enter `labs.thedigiblue.com` without a scheme or path and choose **Add Custom Domain**. Cloudflare creates the DNS record and issues the certificate. Leave unrelated records alone. Domain assignment stays in the dashboard.
4. Wait for activation and a valid certificate. In a fresh browser visit `https://labs.thedigiblue.com/`, `/roadmap`, `/about` and `/projects/developer-toolkit`. Refresh each directly, search and reset the catalogue, switch themes and verify the missing-page state. Check that JS, CSS and fonts load and the document includes the expected CSP, nosniff and referrer policy. A status code alone cannot verify an SPA.
5. Record the date, deployed revision, URL and evidence in PROJECT_STATUS.md and the report only after the checks pass. For a regression, redeploy the previous verified revision from a clean checkout using its lockfile and repeat smoke tests. On a first launch with no previous release, remove an unintended public mapping in Domains & Routes and review workers.dev access separately.

See [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) and [static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/).
