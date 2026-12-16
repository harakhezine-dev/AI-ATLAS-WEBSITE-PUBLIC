# Public Release Readiness

This checklist tracks release work for the public AI ATLAS repository. It is not a declaration that the site is production-ready.

## Confirmed on 2026-12-15

- [x] Public repository exists with `main` as the default branch.
- [x] Source snapshot was migrated from the selected private source commit.
- [x] Migrated source blob SHAs were compared with the source tree.
- [x] Public-specific README and CI workflow are present.
- [x] Targeted full-history credential-pattern scan reported no matches across the 44 PR branch commits and 4 visible main-ancestry commits as of revision `951230406e6c7ef85580df2b811041f15fb6c3d1`. This does not replace GitHub Secret Scanning alert review or confirmation of push protection.
- [x] Last fully validated revision `951230406e6c7ef85580df2b811041f15fb6c3d1` passed Public Repository CI run `49548235589`: npm audit reported 0 vulnerabilities; application/data checks, build, third-party notice validation, and static route validation all passed.
- [x] The CI workflow uses read-only `contents: read` permissions and checkout with persisted credentials disabled.
- [x] CodeQL run `49548235276` passed both JavaScript/TypeScript and GitHub Actions matrices on revision `951230406e6c7ef85580df2b811041f15fb6c3d1`. SARIF upload completed. A successful analysis run does not prove that there are zero security alerts; the security dashboard remains unverified.
- [x] Playwright run `49548235589` passed **80/80 tests** in `4.1m` on revision `951230406e6c7ef85580df2b811041f15fb6c3d1`; no test failures. HTML report artifact `playwright-report-49548235589` (artifact ID `16882904782`) uploaded successfully.
- [x] The 21 promoted catalogue records were reviewed individually against provider-owned official sources. Ten records were corrected or clarified; details and evidence are in [catalogue-source-audit-2026-12-15.md](./catalogue-source-audit-2026-12-15.md).
- [x] English/Myanmar paired pricing, license and product-identity fields were updated for the corrected catalogue entries. Automated bilingual checks are part of CI; native-speaker editorial proofreading remains separate.
- [x] Playwright includes axe-core WCAG 2.1 A/AA scans on English/Myanmar routes (including tool detail pages) in light and dark themes, plus a keyboard-only smoke test. All current automated accessibility-gated tests passed; the test blocks critical/serious violations. Manual screen-reader, focus-order, zoom/reflow and reduced-motion review remains required.

## Latest PR-head validation — 2026-12-16

**Validated source revision:** `14598b6de1568d2fc56da26f37b54e5c1225e6fb`

- Public Repository CI run [#49549511039](https://github.com/harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC/actions/runs/49549511039): **success**; Validate and build and Playwright browser regression jobs both completed successfully.
- Playwright: **80/80 passed** in 4.9 minutes. The HTML report artifact `playwright-report-49549511039` (artifact ID `16885680694`) was uploaded successfully.
- CodeQL run [#49549511027](https://github.com/harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC/actions/runs/49549511027): JavaScript/TypeScript and GitHub Actions analyses both **success**.
- Dependency audit: **0 vulnerabilities** at `--audit-level=high`.
- Catalogue evidence validator: **30/30 tool records** passed structural checks; all 30 Verified Official records have pricing/access tiers and claim-level HTTPS evidence.
- Myanmar localization validator: PASS for 15 categories, 30 tools, 30 verified-tool notes, 4 use cases, 3 learning tracks, 4 updates and 5 FAQs; no warnings or errors. This verifies structural Unicode/NFC checks, not idiomatic translation quality.
- Pricing-date regression: **31 tests passed**.
- Third-party notice validation: 8 notices copied into `dist/licenses/`; 24 font assets found; 0 common native binary files in static output.
- Static route validation: **83 routes** (41 English, 41 Myanmar and one locale-neutral `/licenses/` route); bilingual parity true.
- Production build and Astro checks passed. Non-blocking items remain: deprecated `document.execCommand()` use in Stack Builder and a Vite chunk above 500 kB. Record these for a separate optimization task; they did not fail CI.
- This section records the last fully validated application revision before this documentation-only status refresh. The refreshed PR head must pass its own CI and CodeQL checks before merge.
- PR remains Draft. No merge or production deployment was performed.

## Release gates still required

- [x] Latest completed Public Repository CI, Playwright and CodeQL runs before this settings-documentation correction all passed on `951230406e6c7ef85580df2b811041f15fb6c3d1`, including the third-party notice validation and locale-neutral /licenses/ route. Playwright passed 80/80 tests.
- [ ] Confirm pricing region/currency, user eligibility, taxes, account/checkout offers and commercial-use restrictions where region/account-specific; public-source pricing is not a guarantee of Myanmar checkout price.
- [ ] Review all public-facing English and Myanmar pages on desktop and mobile, including navigation, search, filters, comparison, Stack Builder, pricing, research, and learning pages.
- [ ] Complete manual accessibility review: screen-reader spot checks, focus order on all key flows, zoom/reflow, reduced-motion behavior, and review of moderate/minor axe notices. Automated axe/contrast tests do not replace this.
- [x] Inventory npm lockfile licenses (402 package entries; no missing license metadata), direct dependencies, public assets, Noto Sans Myanmar font, and Lucide icon notices. Findings are recorded in [third-party license audit](./third-party-license-audit-2026-12-15.md).
- [x] Publish Noto Sans Myanmar OFL 1.1 and Lucide ISC/Feather-derived MIT notices plus selected runtime dependency notices under public/licenses/. Build-time notice validation passed on the latest commit and confirmed the notice files are copied into dist without common native binary extensions.
- [ ] Complete legal/ownership review for AI ATLAS original code, catalogue text, design, contributions, trademarks, and exact shipped build artifacts. No root LICENSE is chosen.
- [ ] Decide the repository's source-code license. Until a license is selected and added, do not assume public visitors have permission to reuse the code.
- [ ] Confirm Cloudflare Pages project, public Git repository, production branch, build command, output directory (`dist`), Node.js version, environment variables, Preview deployments, production domain, and rollback procedure using [Cloudflare Pages setup](./cloudflare-pages-setup.md).
- [x] Add manual GitHub Actions workflow `Live Headers and SEO Verification` using pinned actions. The workflow restricts Preview URL inputs to HTTPS Cloudflare Pages `pages.dev` hosts and uses the existing strict audit script. CodeQL Actions analysis passed on the workflow YAML.
- [ ] After the workflow is available on the default branch and an actual Preview URL exists, run pre-release audit against that exact Preview URL and review the uploaded JSON report. After release approval/deployment, run post-deploy audit against Production.
- [ ] Verify GitHub Dependabot alerts/security updates, Secret Scanning alerts, push protection and private vulnerability reporting in repository Settings. GitHub documents that Secret Scanning automatically scans public repositories; the connected integration cannot verify user-facing alerts or push-protection state.
- [ ] Configure branch protection/rulesets for `main`: require pull requests and the four successful CI checks, block force pushes and branch deletion, and restrict bypasses. The rulesets API returned an empty list; `GET /branches/main` reports `protected: false`, `protection.enabled: false`, and required-status-check enforcement `off` with no contexts. The detailed classic-protection endpoint returns 403, but branch metadata confirms `main` is currently unprotected.
- [x] Targeted full-history credential-pattern scan covered all 44 PR branch commits and 4 visible main-ancestry commits (48 commits total) as of revision `951230406e6c7ef85580df2b811041f15fb6c3d1`. Every commit patch was reviewed. GitHub omitted patch text for three large files in the initial source snapshot, so their full contents were fetched and scanned at the introducing commit: `package-lock.json`, `src/data/tools.json`, and `src/i18n/content-my.ts` (416,706 characters). No common GitHub/AWS/Google/Stripe/Slack token, JWT-shaped value, private-key block, credential URL, or sensitive environment/key-store filename matched. This targeted pattern scan does not replace GitHub Secret Scanning alerts, push protection, or manual privacy review.
- [ ] Manually review any potentially sensitive business or personal information and verify GitHub Secret Scanning/Push Protection in repository Settings.
- [ ] Run a clean production deployment and smoke-test the deployed site before announcing release.

## Newly prepared compliance and deployment tooling

- Third-party license notices are published at /licenses/ and validated during CI. The notices cover selected website runtime assets only; the root AI ATLAS source license remains undecided.
- A manual workflow is present on the PR branch at `.github/workflows/headers-seo.yml` for strict Preview and post-deploy Production verification. It is not present on the default `main` branch; GitHub workflow dispatch cannot be used from the default branch until the workflow is available there. It requires the exact Preview URL as an input and must not be invoked with a stale or guessed URL.
- Setup instructions and limitations are documented in docs/cloudflare-pages-setup.md, docs/github-repository-settings.md, and docs/third-party-license-audit-2026-12-15.md.

## Manual GitHub settings

The connected GitHub integration returned an empty ruleset list and a 403 from the detailed classic branch-protection endpoint. More importantly, `GET /branches/main` reports `protected: false`, `protection.enabled: false`, and required-status-check enforcement `off` with no contexts. Therefore `main` is confirmed unprotected. Vulnerability-alert, Secret Scanning alert, code-scanning and Actions-permissions endpoints were not exposed by the integration. An administrator must create an active ruleset and verify the Security tab, push protection, Dependabot settings and private vulnerability reporting directly in **Settings → Rules → Rulesets** and **Settings → Code security and analysis**.

## License decision

No license file is included intentionally. Do not add MIT, Apache-2.0, GPL, or another license without an explicit decision by the repository owner and review of third-party assets and contributions.

## Release decision

Automated CI, Playwright and CodeQL passed on application revision `14598b6de1568d2fc56da26f37b54e5c1225e6fb`, as recorded above. This documentation-only status refresh must pass its own CI and CodeQL runs. Release remains on HOLD until `main` is protected by an active ruleset, GitHub security-alert/push-protection settings are verified, manual accessibility/content review and project ownership/license decisions are completed, Cloudflare Preview/Production configuration is confirmed, and live SEO/header smoke tests pass. A successful automated run does not clear these independent release gates.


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
