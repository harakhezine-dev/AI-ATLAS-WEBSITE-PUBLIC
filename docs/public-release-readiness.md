# Public Release Readiness

This checklist tracks release work for the public AI ATLAS repository. It is not a declaration that the site is production-ready.

## Confirmed on 2026-12-15

- [x] Public repository exists with `main` as the default branch.
- [x] Source snapshot was migrated from the selected private source commit.
- [x] Migrated source blob SHAs were compared with the source tree.
- [x] Public-specific README and CI workflow are present.
- [x] High-confidence credential-pattern scan of migrated text files reported no matches. This is not a full Git-history or secret-scanning audit.
- [x] npm audit reported zero vulnerabilities in the recorded CI run.
- [x] Pricing, catalogue evidence structure, Stack Builder, contrast, Myanmar localization, pricing-date checks, Astro check, production build, and static route validation passed in CI.
- [x] The CI workflow uses read-only `contents: read` permissions and checkout with persisted credentials disabled.

## Release gates still required

- [ ] Playwright browser regression job completes successfully; inspect the HTML report and every failed/retried test.
- [ ] Human review of all catalogue verification claims and their official source pages; schema validity alone is not proof that a claim is accurate or current.
- [ ] Reconcile the catalogue verification-status history and explain any discrepancy between earlier review notes and the current 30-record status distribution.
- [ ] Confirm pricing region, currency, plan eligibility, tax, usage limits, effective date, and commercial-use restrictions.
- [ ] Review all public-facing English and Myanmar pages on desktop and mobile, including navigation, search, filters, comparison, Stack Builder, pricing, research, and learning pages.
- [ ] Complete accessibility review with keyboard navigation and screen-reader spot checks; automated contrast/axe checks are not a complete accessibility audit.
- [ ] Review third-party asset, font, icon, library, and model/provider trademark usage.
- [ ] Decide the repository's source-code license. Until a license is selected and added, do not assume public visitors have permission to reuse the code.
- [ ] Confirm Cloudflare Pages project, build command, output directory (`dist`), environment variables, preview deployments, production domain, and rollback procedure.
- [ ] Confirm sitemap, robots directives, canonical URLs, metadata, social preview images, and production analytics/privacy disclosures.
- [ ] Enable and verify GitHub Dependabot alerts/security updates, secret scanning and push protection where available, and private vulnerability reporting.
- [ ] Configure branch protection/rulesets for `main`: require pull requests, require successful CI checks, block force pushes and branch deletion, and restrict bypasses.
- [ ] Review Git history and all files for secrets, private information, and accidental internal-only configuration.
- [ ] Run a clean production deployment and smoke-test the deployed site before announcing release.

## Manual GitHub settings

The connected GitHub integration could not read the branch-protection endpoint. An administrator must verify these settings directly in **Settings → Rules → Rulesets** (or Branches) and **Settings → Code security and analysis**. Do not treat an inaccessible API response as proof that protection or security features are enabled.

## License decision

No license file is included intentionally. Do not add MIT, Apache-2.0, GPL, or another license without an explicit decision by the repository owner and review of third-party assets and contributions.

## Release decision

Release is blocked until the Playwright and human evidence audits pass, the license and deployment decisions are resolved, and the required GitHub security settings are verified.
