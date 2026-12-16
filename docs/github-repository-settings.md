# GitHub Repository Security and Branch Rules Checklist

**Repository:** harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC  
**Review date:** 2026-12-15

## Confirmed repository facts

- Repository visibility: Public.
- Default branch: main.
- Repository API metadata reports no root license file.
- A GET to the repository rulesets collection returned an empty visible ruleset list.
- `GET /branches/main` reports `protected: false`, `protection.enabled: false`, and required-status-check enforcement `off` with an empty context list. This confirms that classic branch protection is not active on `main`.
- The repository rulesets collection returns an empty list, so no visible repository ruleset is active.
- The detailed classic branch-protection endpoint returns 403 (Resource not accessible by integration); this prevents inspection of detailed settings but does not override the unprotected status reported by branch metadata.
- The repository uses a pinned CodeQL advanced-setup workflow for JavaScript/TypeScript and GitHub Actions. Both analysis matrices have passed and SARIF upload completed on the reviewed PR head.
- .github/dependabot.yml is present for weekly npm and GitHub Actions version updates. This does not by itself prove Dependabot alerts or security-update pull requests are enabled in repository settings.
- GitHub documents that secret scanning runs automatically on public repositories. User-facing secret scanning alerts and push protection should still be checked in Settings; push protection is available for free public repositories.
- GitHub documents that CodeQL advanced setup and branch protection/rulesets are available for public repositories.

## Configure a ruleset for main

Open Settings > Rules > Rulesets > New branch ruleset.

Suggested configuration:

- Name: protect-main.
- Enforcement status: Active.
- Target branch: main.
- Require a pull request before merging.
- Require these status checks:
  - Validate and build
  - Playwright browser regression tests
  - Analyze actions
  - Analyze javascript-typescript
- Block force pushes.
- Restrict deletions.
- Consider enabling "Do not allow bypassing the above settings" so repository administrators are also subject to the rules.
- Do not require signed commits until the owner has configured and tested verified commit signing.
- For a solo-maintained project, do not require an approving review unless a second qualified reviewer is available.

Before saving, compare the exact required status-check names against the Checks list on a successful recent pull request. Avoid requiring a status name that GitHub does not publish for the selected workflow.

## Enable security features

Open Settings > Advanced Security / Code security and analysis.

1. Dependency graph — enable.
2. Dependabot alerts — enable.
3. Dependabot security updates — enable.
4. Dependabot version updates — confirm the schedule in .github/dependabot.yml is creating PRs.
5. Secret scanning — public repositories are automatically scanned according to GitHub's documentation; inspect the Security tab and enable user-facing alerts if the UI offers that option.
6. Push protection — enable for the public repository.
7. Code scanning — keep the existing CodeQL advanced-setup workflow. Do not enable a second, competing default-setup workflow unless it is intentionally replacing the existing workflow.
8. Private vulnerability reporting — enable under the repository Security settings if available.

## Validation after settings changes

- Confirm main shows the active ruleset.
- Confirm direct pushes and force pushes to main are blocked.
- Confirm a pull request cannot merge until all four required checks pass.
- Confirm the Security tab displays Dependabot and CodeQL results.
- Confirm push protection in a disposable test repository, not by introducing a test secret into this repository.
- Confirm private vulnerability reporting is available without publishing a test report.

## Current release blocker

These settings cannot be written from the connected GitHub actions available in this session. The current API read confirms that `main` is unprotected (`protected: false`, `protection.enabled: false`, no required status checks) and the rulesets list is empty. An administrator must create and verify an active ruleset in GitHub UI before merge. Sensitive security-alert endpoints are not readable through this connection, so an administrator must also verify Dependabot alerts, Secret Scanning alerts, push protection and private vulnerability reporting. Do not infer that these settings are enabled from workflow files.
