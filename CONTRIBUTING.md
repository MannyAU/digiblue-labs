# Contributing

Read [the development rules](AGENTS.md) and [project status](PROJECT_STATUS.md). Discuss changes in an issue under the active milestone once the GitHub repository is available. Keep changes small and scoped.

1. Start a feature branch from an up-to-date main. Use a public-safe Git author identity.
2. Update the registry, tests, changelog and affected docs together. Avoid dependencies for trivial tasks.
3. Run all [verification commands](README.md#verify-changes). Check dark and light modes, narrow screens, keyboard use and failure paths.
4. Review `git diff --cached` for confidential data. Commit a descriptive summary, push the branch and open a pull request referencing the issue and actual checks. Wait for CI.
5. For approved releases, move Unreleased entries into a dated semantic version, tag the verified commit and publish matching release notes. Use the version in project metadata only after release.

Contributions must be original or suitably licensed. Report security concerns privately as described in [SECURITY.md](SECURITY.md).
