# Public Release Readiness

This checklist tracks release work for the public AI ATLAS repository. It is not a declaration that the site is production-ready.

## Confirmed on 2026-12-15

- [x] Public repository exists with `main` as the default branch.
- [x] Source snapshot was migrated from the selected private source commit.
- [x] Migrated source blob SHAs were compared with the source tree.
- [x] Public-specific README and CI workflow are present.
- [x] High-confidence credential-pattern scan of migrated text files reported no matches. This is not a full Git-history or secret-scanning audit.
- [x] The previous fully tested app/data commit `79443778fef4b3edf200cdf0faf93de725d97d14` passed npm audit with 0 vulnerabilities and all application/data checks. Its CI/Playwright/CodeQL evidence is recorded below; the later legal-notice, footer and workflow changes require a fresh final-head run.
- [x] The CI workflow uses read-only `contents: read` permissions and checkout with persisted credentials disabled.
- [x] CodeQL run `49482137750` passed both JavaScript/TypeScript and GitHub Actions matrices on the previous fully tested app/data commit. SARIF upload completed. A successful analysis run does not prove that there are zero security alerts; the security dashboard remains unverified.
- [x] Playwright run `49482137703` passed **80/80 tests** in `4.2m` on the previous fully tested app/data commit; no test failures. HTML report artifact `playwright-report-49482137703` (artifact ID `16851148837`) uploaded successfully.
- [x] The 21 promoted catalogue records were reviewed individually against provider-owned official sources. Ten records were corrected or clarified; details and evidence are in [catalogue-source-audit-2026-12-15.md](./catalogue-source-audit-2026-12-15.md).
- [x] English/Myanmar paired pricing, license and product-identity fields were updated for the corrected catalogue entries. Automated bilingual checks are part of CI; native-speaker editorial proofreading remains separate.
- [x] Playwright includes axe-core WCAG 2.1 A/AA scans on English/Myanmar routes (including tool detail pages) in light and dark themes, plus a keyboard-only smoke test. All current automated accessibility-gated tests passed; the test blocks critical/serious violations. Manual screen-reader, focus-order, zoom/reflow and reduced-motion review remains required.

## Release gates still required

- [ ] Fresh Public Repository CI, Playwright and CodeQL runs all pass on the latest commit after the third-party notices, footer and live-audit workflow changes. The previous 80/80 Playwright result predates these latest additions.
- [ ] Confirm pricing region/currency, user eligibility, taxes, account/checkout offers and commercial-use restrictions where region/account-specific; public-source pricing is not a guarantee of Myanmar checkout price.
- [ ] Review all public-facing English and Myanmar pages on desktop and mobile, including navigation, search, filters, comparison, Stack Builder, pricing, research, and learning pages.
- [ ] Complete manual accessibility review: screen-reader spot checks, focus order on all key flows, zoom/reflow, reduced-motion behavior, and review of moderate/minor axe notices. Automated axe/contrast tests do not replace this.
- [x] Inventory npm lockfile licenses (402 package entries; no missing license metadata), direct dependencies, public assets, Noto Sans Myanmar font, and Lucide icon notices. Findings are recorded in [third-party license audit](./third-party-license-audit-2026-12-15.md).
- [x] Publish Noto Sans Myanmar OFL 1.1 and Lucide ISC/Feather-derived MIT notices plus selected runtime dependency notices under public/licenses/. A build-time validator checks that notices are copied into dist and rejects common native binary extensions; latest CI must prove the validator passes.
- [ ] Complete legal/ownership review for AI ATLAS original code, catalogue text, design, contributions, trademarks, and exact shipped build artifacts. No root LICENSE is chosen.
- [ ] Decide the repository's source-code license. Until a license is selected and added, do not assume public visitors have permission to reuse the code.
- [ ] Confirm Cloudflare Pages project, public Git repository, production branch, build command, output directory (`dist`), Node.js version, environment variables, Preview deployments, production domain, and rollback procedure using [Cloudflare Pages setup](./cloudflare-pages-setup.md).
- [x] Add manual GitHub Actions workflow `Live Headers and SEO Verification` using pinned actions. The workflow restricts Preview URL inputs to HTTPS Cloudflare Pages `pages.dev` hosts and uses the existing strict audit script.
- [ ] After the workflow is available on the default branch and an actual Preview URL exists, run pre-release audit against that exact Preview URL and review the uploaded JSON report. After release approval/deployment, run post-deploy audit against Production.
- [ ] Verify GitHub Dependabot alerts/security updates, Secret Scanning alerts, push protection and private vulnerability reporting in repository Settings. GitHub documents that Secret Scanning automatically scans public repositories; the connected integration cannot verify user-facing alerts or push-protection state.
- [ ] Configure branch protection/rulesets for `main`: require pull requests, require successful CI checks, block force pushes and branch deletion, and restrict bypasses. Rulesets API returned no visible rulesets; branch protection API returned 403, so protection is NOT verified.
- [x] Scan all 4 visible default-branch commits and all 16 commits in Draft PR #1 for high-confidence credential patterns and sensitive file paths. No matches were found for common GitHub/AWS/Google/Stripe/Slack tokens, JWTs, private-key blocks, credential URLs, `.env`, `.pem`, `.key`, `.p12`, `.pfx` or keystore paths. This targeted scan is not a substitute for GitHub Secret Scanning or a full manual privacy review.
- [ ] Manually review any potentially sensitive business or personal information and verify GitHub Secret Scanning/Push Protection in repository Settings.
- [ ] Run a clean production deployment and smoke-test the deployed site before announcing release.

## Newly prepared compliance and deployment tooling

- Third-party license notices are published at /licenses/ and validated during CI. The notices cover selected website runtime assets only; the root AI ATLAS source license remains undecided.
- A manual workflow is available at .github/workflows/headers-seo.yml for strict Preview and post-deploy Production verification. It requires the exact Preview URL as an input and must not be invoked with a stale or guessed URL.
- Setup instructions and limitations are documented in docs/cloudflare-pages-setup.md, docs/github-repository-settings.md, and docs/third-party-license-audit-2026-12-15.md.

## Manual GitHub settings

The connected GitHub integration returned an empty visible ruleset list and a 403 for the branch-protection endpoint. Vulnerability-alert, secret-scanning, code-scanning and Actions-permissions endpoints were not exposed by the integration. GitHub's documentation states that secret scanning automatically scans public repositories; nevertheless an administrator must verify the Security tab, push protection, Dependabot settings, private vulnerability reporting and branch rules directly in **Settings → Rules → Rulesets** (or Branches) and **Settings → Code security and analysis**. Do not treat missing API access as proof that every user-facing alert/protection feature is enabled.

## License decision

No license file is included intentionally. Do not add MIT, Apache-2.0, GPL, or another license without an explicit decision by the repository owner and review of third-party assets and contributions.

## Release decision

Automated CI, Playwright and CodeQL passed on the previously validated application/data commit, but the new legal notice assets, footer link, third-party notice validator, and manual live-audit workflow have not yet been validated on the current PR head. Release remains blocked until the latest-head CI passes, manual accessibility/content review is completed, project ownership/license decisions are resolved, GitHub security/rules are verified, and Cloudflare Preview/Production configuration plus live SEO/header smoke tests are completed.


## Historical catalogue status discrepancy

A comparison of the source PR base and head identified a material mismatch. The record below is retained for provenance; the record-by-record resolution is documented in the linked completed source audit.

- PR #5 base commit: `be11c38ff0d7f594dfaac36f507df2b18292adbc` — 9 `Verified Official`, 21 `Pending Verification`.
- PR #5 head commit: `4425bf8df1ed26df965bf7443a7834a1251f6c42` — 30 `Verified Official`, 0 pending.
- The PR description explicitly says the existing 9/21 status distribution was preserved, but the actual PR #5 head `src/data/tools.json` promotes all 21 pending records.
- Each promoted record gained structured pricing options and a verification evidence object dated 2026-12-14. At that historical PR #5 head, the catalogue contained 82 claim-source entries across 30 tools. This confirmed that source metadata existed, but did not prove every claim was independently checked against the cited source.

The 21 promoted records are listed in the completed [source audit report](./catalogue-source-audit-2026-12-15.md). The original discrepancy is retained below as a provenance record, not as an outstanding audit task.

The 21 promoted records were:

| Slug | New pricing options | Claim sources |
|---|---:|---:|
| chatgpt | 4 | 4 |
| github-copilot | 4 | 3 |
| midjourney | 4 | 2 |
| ideogram | 4 | 2 |
| runway | 4 | 3 |
| elevenlabs | 5 | 2 |
| suno | 4 | 2 |
| grammarly | 3 | 2 |
| notebooklm | 3 | 3 |
| n8n | 4 | 3 |
| notion-ai | 4 | 2 |
| hubspot-breeze | 4 | 3 |
| julius-ai | 5 | 2 |
| google-colab-ai | 4 | 2 |
| duolingo-max | 3 | 3 |
| canva-magic-studio | 4 | 3 |
| recraft | 3 | 2 |
| langgraph | 2 | 3 |
| crewai | 2 | 3 |
| meta-llama | 2 | 3 |
| hugging-face | 4 | 3 |

**Resolution completed on 2026-12-15:** the 21 promoted records were individually reviewed against official provider-owned product, pricing, documentation and license sources. Findings and exact sources are recorded in [catalogue-source-audit-2026-12-15.md](./catalogue-source-audit-2026-12-15.md). Ten records required factual, pricing, product-name or licensing clarifications; their English and Myanmar fields were updated. After these corrections, all 21 remain `Verified Official`. This status is evidence-based for the claims documented, not a guarantee of region-specific checkout prices, taxes, eligibility or future provider changes. The latest CI must validate the resulting data before merge.
