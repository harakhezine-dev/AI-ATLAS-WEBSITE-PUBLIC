# Third-Party Notices

AI ATLAS is an independent project. This file records selected third-party components used by the generated website and links to their respective license texts. It is not a license for AI ATLAS source code.

## Runtime components in the static website

| Component | Locked version | License | Notice |
|---|---:|---|---|
| Astro and Astro integrations | 7.5.1 / 7.1.10 / 3.7.8 | MIT | [MIT-Astro.txt](./MIT-Astro.txt) |
| React / React DOM | 19.3.1 | MIT | [MIT-React.txt](./MIT-React.txt) |
| Tailwind CSS / Vite plugin | 4.3.5 | MIT | [MIT-Tailwind.txt](./MIT-Tailwind.txt) |
| Three.js | 0.187.0 | MIT | [MIT-Three.txt](./MIT-Three.txt) |
| Lenis | 1.3.30 | MIT | [MIT-Lenis.txt](./MIT-Lenis.txt) |
| Lucide React icons | 0.477.0 | ISC; some icons retain Feather-derived MIT notices | [ISC-Lucide.txt](./ISC-Lucide.txt) |
| Noto Sans Myanmar (Fontsource) | 5.3.1 | SIL Open Font License 1.1 | [OFL-Noto-Sans-Myanmar-1.1.txt](./OFL-Noto-Sans-Myanmar-1.1.txt) |

Noto Sans Myanmar is distributed as font files in the built site. Its copyright notice and OFL 1.1 terms are included here with the published assets. Lucide's ISC notice and its Feather-derived MIT notice are also retained.

## Build and test dependencies

The lockfile also includes build/test dependencies such as @axe-core/playwright (MPL-2.0), axe-core (MPL-2.0), Playwright (Apache-2.0), TypeScript (Apache-2.0), Lightning CSS (MPL-2.0), and optional Sharp/libvips platform packages (LGPL-3.0-or-later and compound license expressions). These are installed for build or test tasks; this notice page does not claim that all their source or native binaries are embedded in the deployed site.

## Important distinction

- The root repository has no project license. These notices grant no rights to copy or reuse AI ATLAS code, catalogue content, design, name, or original assets.
- Package-lock license fields are package-publisher metadata. A lockfile inventory is not a legal opinion and does not replace checking the license file bundled with the exact installed package version before redistributing that package.
- If Node modules, Sharp/libvips binaries, or other build dependencies are redistributed as part of a future desktop/server bundle, re-audit the exact shipped files and provide any required source, notices, or relinking/compliance materials for the applicable licenses.
- AI provider product names and trademarks remain the property of their respective owners. AI ATLAS is not affiliated with those providers.
