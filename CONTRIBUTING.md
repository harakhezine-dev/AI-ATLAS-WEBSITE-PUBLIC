# Contributing to AI ATLAS

Thank you for helping improve AI ATLAS. The project is an independent bilingual (English and Myanmar) AI discovery and learning website.

## Before opening a change

- Search existing issues and pull requests to avoid duplicate work.
- Keep changes focused and explain the user-visible impact.
- Do not include secrets, personal data, private provider material, or generated build output.
- Do not assume that public repository visibility grants permission to reuse the source code. This repository currently has no license; ask the maintainer before redistributing or incorporating project code elsewhere.

## Local setup

Requirements: Node.js 22 LTS and npm.

```bash
npm ci
npm run dev
```

## Required validation

Run the relevant checks before submitting:

```bash
npm audit --audit-level=high
npm run test:pricing-formulas
npm run test:pricing-catalog
npm run test:catalog-evidence
npm run test:stack-builder
npm run test:contrast
node scripts/qa/validate-i18n.mjs
node scripts/qa/test-validate-pricing-dates.mjs
npm run check
npm run build
node scripts/qa/validate-routes.mjs
npx playwright install chromium
npm run test:e2e
```

Include the commands run and their results in your pull request. If a check cannot be run, state why; do not report it as passing.

## Catalogue and pricing changes

- Use official provider documentation or pricing pages as primary evidence.
- Record the exact claim, source URL, review date, and applicable region/currency where relevant.
- Keep English and Myanmar claim descriptions aligned.
- Distinguish official verification from pending research. Never mark a record verified solely because a URL exists or a pricing value looks plausible.
- Do not present static FX references as live exchange rates.
- Preserve product, usage, licensing, and commercial-use limitations.

## Bilingual content

- Update English and Myanmar content together.
- Use NFC-normalized Myanmar Unicode.
- Preserve technical product names and URLs accurately.
- Run the Myanmar localization validator and review rendered text at mobile and desktop sizes.

## Pull request expectations

- Explain the problem and solution.
- Link related issue(s).
- Include screenshots for visual changes at relevant viewport sizes.
- Describe accessibility, privacy, and security implications.
- List test commands and actual results.
- Call out any known limitation or follow-up work.

The maintainer may request revisions or decline changes that lack evidence, introduce unsupported claims, or cannot be validated.
