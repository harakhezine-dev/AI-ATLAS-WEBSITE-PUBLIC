# Third-Party License Audit — 2026-12-15

**Scope:** npm lockfile inventory, direct dependency notices, static public assets, fonts, icons, and possible build-time native dependencies.  
**Repository:** harakhezine-dev/AI-ATLAS-WEBSITE-PUBLIC  
**Branch:** chore/public-release-readiness  
**Result:** Partial compliance preparation complete; root project license remains intentionally undecided.

## Package-lock inventory

The npm lockfile uses lockfileVersion 3 and lists 402 package entries under node_modules. All 402 package entries contain a license expression in lockfile metadata; none is missing a license field.

| License expression | Package entries |
|---|---:|
| MIT | 316 |
| Apache-2.0 | 21 |
| ISC | 15 |
| MPL-2.0 | 14 |
| LGPL-3.0-or-later | 10 |
| Apache-2.0 AND LGPL-3.0-or-later | 3 |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 |
| BSD-2-Clause | 9 |
| BSD-3-Clause | 4 |
| 0BSD | 2 |
| BlueOak-1.0.0 | 4 |
| CC0-1.0 | 2 |
| OFL-1.1 | 1 |
| **Total** | **402** |

This is a package-metadata inventory, not a complete legal opinion. License expressions declared in the lockfile should be checked against license files distributed with the exact installed package versions before redistributing package source or binaries.

## Direct dependencies

| Package | Resolved version | Lockfile license | Role |
|---|---:|---|---|
| @astrojs/react | 7.1.10 | MIT | Astro integration |
| @astrojs/sitemap | 3.7.8 | MIT | Sitemap generation |
| @fontsource/noto-sans-myanmar | 5.3.1 | OFL-1.1 | Font files bundled into static output |
| @tailwindcss/vite | 4.3.5 | MIT | Build integration |
| astro | 7.5.1 | MIT | Site framework |
| lenis | 1.3.30 | MIT | Smooth-scroll library |
| lucide-react | 0.477.0 | ISC | Icon library; upstream notice also identifies Feather-derived icons under MIT |
| react / react-dom | 19.3.1 | MIT | UI runtime |
| tailwindcss | 4.3.5 | MIT | CSS framework |
| three | 0.187.0 | MIT | 3D atlas runtime |
| @astrojs/check | 0.9.12 | MIT | Development validation |
| @axe-core/playwright | 4.14.1 | MPL-2.0 | Accessibility test tooling |
| @playwright/test | 1.66.0 | Apache-2.0 | Browser test tooling |
| @types/react / @types/react-dom / @types/three | locked | MIT | Development type declarations |
| typescript | 5.9.3 | Apache-2.0 | Development compiler |

## Licenses requiring special attention

1. **Noto Sans Myanmar — OFL-1.1.** The font is imported from Fontsource and bundled into the static website. The upstream copyright notice and full OFL 1.1 text are included in public/licenses/OFL-Noto-Sans-Myanmar-1.1.txt.
2. **Lucide React — ISC plus Feather-derived MIT notices.** The upstream license identifies the icon package under ISC and preserves MIT attribution for specified Feather-derived icons. The corresponding notices are included in public/licenses/ISC-Lucide.txt.
3. **Sharp/libvips optional platform packages — LGPL-3.0-or-later.** The lockfile contains ten optional @img/sharp-libvips platform entries and four Sharp platform entries with compound Apache/LGPL expressions. These are optional build/platform dependencies, not project-owned assets. The static site should not redistribute node_modules or native Sharp/libvips binaries. The build-output validator rejects common native binary extensions. Revisit this analysis if a future desktop/server distribution ships these packages.
4. **MPL-2.0 build/test dependencies.** axe-core/@axe-core Playwright are development/test dependencies; Lightning CSS is a build dependency. This audit does not identify their source code as intentionally copied into the static website output.

## Notices published with the website

The public/licenses/ directory contains notices and license texts for the runtime components and font/icon materials expected to be redistributed in the static website. CI validates that the notices are present in dist and that the static output does not include common native binary extensions.

## Root project license

No LICENSE file has been added. The owner must decide the AI ATLAS source-code license only after confirming ownership of original code, content, designs, third-party contributions, and catalogue materials. Public repository visibility alone does not grant copying, modification, or redistribution rights.

## Remaining legal review

- Confirm source contributions and content ownership.
- Confirm no third-party logo or trademark artwork is embedded outside text references.
- Re-audit exact production artifacts if new binary assets, model files, generated media, or platform runtimes are added.
- Have a qualified reviewer assess whether additional notices are needed for the exact distributed artifact.
