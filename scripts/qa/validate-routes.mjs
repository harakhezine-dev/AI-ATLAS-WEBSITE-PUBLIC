#!/usr/bin/env node
/**
 * AI ATLAS Static Route Manifest & Bilingual Parity Validator
 * - Scans dist/ after `npm run build` and verifies exact 1-to-1 EN <-> MY parity.
 * - Excludes explicitly locale-neutral public notices from the bilingual route counts.
 * - Confirms 41 English + 41 Myanmar application routes plus locale-neutral utility routes.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const EXPECTED_EN_COUNT = 41;
const EXPECTED_MY_COUNT = 41;
const LOCALE_NEUTRAL_ROUTES = new Set(['/licenses/']);

if (!fs.existsSync(DIST_DIR)) {
  console.error('dist/ directory not found — run `npm run build` first.');
  process.exit(1);
}

function collectHtmlRoutes(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlRoutes(full, acc);
    } else if (entry.name === 'index.html') {
      const rel = path.relative(DIST_DIR, dir);
      const route = rel === '' ? '/' : `/${rel.replace(/\\/g, '/')}/`;
      acc.push(route);
    }
  }
  return acc.sort();
}

const allRoutes = collectHtmlRoutes(DIST_DIR);
const myRoutes = allRoutes.filter((r) => r === '/my/' || r.startsWith('/my/'));
const localeNeutralRoutes = allRoutes.filter((r) => LOCALE_NEUTRAL_ROUTES.has(r));
const enRoutes = allRoutes.filter((r) => !LOCALE_NEUTRAL_ROUTES.has(r) && r !== '/my/' && !r.startsWith('/my/'));

const errors = [];
const mySet = new Set(myRoutes);
const enSet = new Set(enRoutes);

for (const en of enRoutes) {
  const expectedMy = en === '/' ? '/my/' : `/my${en}`;
  if (!mySet.has(expectedMy)) {
    errors.push(`Missing Myanmar parity route for ${en} (expected ${expectedMy})`);
  }
}

for (const my of myRoutes) {
  const expectedEn = my === '/my/' ? '/' : my.replace(/^\/my/, '');
  if (!enSet.has(expectedEn)) {
    errors.push(`Orphan Myanmar route without English pair: ${my} (expected ${expectedEn})`);
  }
}

if (enRoutes.length !== EXPECTED_EN_COUNT) {
  errors.push(`Expected ${EXPECTED_EN_COUNT} English routes, found ${enRoutes.length}`);
}
if (myRoutes.length !== EXPECTED_MY_COUNT) {
  errors.push(`Expected ${EXPECTED_MY_COUNT} Myanmar routes, found ${myRoutes.length}`);
}

const report = {
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  totalStaticRoutes: allRoutes.length,
  englishRoutesCount: enRoutes.length,
  myanmarRoutesCount: myRoutes.length,
  localeNeutralRoutesCount: localeNeutralRoutes.length,
  localeNeutralRoutes,
  parityVerified: errors.length === 0,
  errors,
  englishRoutes: enRoutes,
  myanmarRoutes: myRoutes,
};

console.log(JSON.stringify(report, null, 2));
if (errors.length > 0) {
  process.exit(1);
}
