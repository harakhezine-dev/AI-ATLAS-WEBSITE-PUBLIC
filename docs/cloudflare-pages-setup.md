# Cloudflare Pages Configuration and Live Verification

**Target repository:** harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC  
**Target production branch:** main  
**Expected production hostname:** https://ai-atlas-website.pages.dev  
**Review date:** 2026-12-15

## What is known from the source

- Astro is configured with the canonical site origin https://ai-atlas-website.pages.dev.
- The project uses static output, and CI successfully runs npm run build.
- Astro's build output directory is dist.
- public/_headers defines CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy.
- public/robots.txt advertises the canonical sitemap.
- The repository includes scripts/qa/verify-headers-seo.mjs, which performs live HTTP checks against a Preview and/or Production URL.
- No Cloudflare credentials or Pages account connector are available in this work session. The actual account project, repository link, environment variables, deployment list, and production branch cannot be read or changed here.

## Cloudflare Dashboard steps

1. Open Cloudflare Dashboard and choose Workers & Pages.
2. Find the existing AI ATLAS Pages project. Before changing it, inspect Settings > Build > Manage under Git Repository. Confirm whether it is still connected to the private source repository. Do not disconnect or repoint a working production project until its current deployment and rollback target are recorded.
3. If the current project is connected to the old private source repository, decide whether to migrate that same project to the public repository or create a separate Pages project for the public release. Creating a new project may change its pages.dev hostname; do not assume the old hostname transfers.
4. Connect the GitHub repository harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC.
5. Set Production branch to main.
6. Enable Preview deployments for custom branches. Use chore/public-release-readiness as the initial Preview branch. Preview must not replace the production deployment.
7. Set the root directory to /.
8. Set Build command to npm run build.
9. Set Build output directory to dist.
10. Use Build system V3, which provides Node.js 22 by default, or explicitly pin Node.js 22 with NODE_VERSION under Settings > Variables and Secrets. Do not rely on an older build image's default Node version.
11. No project-specific secret is documented as required by the current static build. Do not add API keys or private credentials without a source-code requirement.
12. Save settings and allow Cloudflare to build a Preview deployment for the current PR branch. Record the actual Preview URL and commit SHA shown in deployment details.

## Live Preview verification

After the Preview deployment is successful:

1. Open GitHub Actions and run the workflow named Live Headers and SEO Verification.
2. Select pre-release mode and paste the exact HTTPS Preview URL into the preview_url input. Do not use a stale Preview URL or a URL copied from a different commit.
3. The workflow runs scripts/qa/verify-headers-seo.mjs in pre-release mode. It performs strict Preview checks and read-only Production baseline checks, then uploads a JSON report.
4. Review every FAIL in the report. Confirm Preview noindex, CSP directives, script/style hashes, one-year HSTS, security headers, robots.txt, sitemap child files, canonical URLs, and required routes.
5. Fix root causes and rerun CI, Playwright, CodeQL, and the live Preview audit after any code/config changes.

## Production deployment and post-deploy verification

Only after release approval, required GitHub settings, manual accessibility/legal review, and final CI are satisfied:

1. Merge the reviewed PR to main.
2. Confirm Cloudflare's Production deployment is built from the expected main commit.
3. Run Live Headers and SEO Verification again with mode post-deploy. The script performs strict Production checks and writes an auditable report.
4. Verify the public hostname, all required routes, canonical URLs, hreflang, sitemap, robots, CSP, HSTS, and security headers.
5. Smoke-test desktop and mobile navigation, search, filters, language switching, pricing, Stack Builder, theme persistence, and important tool detail pages.

## Rollback

Cloudflare Pages can roll Production back to a previous successful Production deployment from Workers & Pages > the Pages project > Deployments > the deployment's menu > Rollback to this deployment. Preview deployments are not valid rollback targets. Record the last-known-good Production deployment before the first public release.

## Release gate

The current environment cannot confirm that Cloudflare has connected the public repository, created a Preview deployment, or deployed the current PR commit. Direct site, robots, and sitemap URLs were inaccessible from this execution environment, and DNS resolution was unavailable in the container. This does not prove that the live site is down; it means live HTTP tests must run from GitHub Actions or an authorized Cloudflare environment once the exact Preview URL exists.
