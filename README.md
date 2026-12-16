# AI ATLAS

**Explore AI. Discover Possibilities. Transform the Way You Work.**

AI ATLAS is an independent, bilingual (English and Myanmar) platform for discovering AI tools, comparing capabilities, exploring practical workflows, and learning about AI.

## What is included

- AI tool discovery across curated categories, with verification status made visible.
- Search, filtering, and side-by-side comparison.
- A Stack Builder for exploring a practical AI toolset against user requirements.
- Learning tracks, practical use cases, and AI ecosystem resources.
- Myanmar-language AI research summaries with source context and limitations.
- Pricing and budget tools that distinguish verified information from estimates or records requiring manual review.
- Responsive layouts, light/dark themes, accessibility considerations, and reduced-motion support.

AI ATLAS is independent and is not affiliated with the AI providers listed. Provider features, availability, model names, plan limits, and prices can change. Always follow the linked official sources before making purchasing or operational decisions. Indicative calculations are not vendor quotations.

## Technology

- Astro (static-first site generation)
- TypeScript and React
- Tailwind CSS
- Three.js for the optional interactive atlas experience
- Node.js and npm for development and validation

## Requirements

- Node.js 22 LTS
- npm (included with Node.js)

## Run locally

```bash
npm ci
npm run dev
```

The development server prints its local URL in the terminal.

## Validation

Run the core checks:

```bash
npm ci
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
node scripts/qa/validate-third-party-notices.mjs
```

Browser tests use Playwright:

```bash
npx playwright install chromium
npm run test:e2e
```

## Project structure

- `src/components/` — page components and interactive UI.
- `src/data/` — catalogue, pricing, learning, research, and use-case data.
- `src/i18n/` — English/Myanmar localization.
- `src/pages/` — localized routes.
- `src/lib/` — shared types and calculation/state utilities.
- `scripts/qa/` — data, localization, route, accessibility, and build-output checks.
- `tests/` — unit and browser regression tests.

## Data quality and corrections

Tool verification status is part of the product: pending records must not be treated as verified recommendations. Pricing figures can depend on region, plan, currency, taxes, usage, and effective date. Please include an official provider source when reporting a factual correction.

## Security

Do not commit API keys, access tokens, private keys, passwords, personal data, or environment files. Report suspected vulnerabilities through GitHub's private vulnerability reporting feature when it is enabled for this repository, or contact the repository owner privately.

## Third-party notices

The generated static website publishes selected third-party font and icon notices at `/licenses/`. The source audit and dependency inventory are documented in `docs/third-party-license-audit-2026-12-15.md`. These notices cover third-party components only and do not license AI ATLAS source code.

## License

This repository currently has no project license file. Public visibility does not grant permission to copy, modify, distribute, or use the AI ATLAS source code. Please contact the repository owner to discuss licensing.
