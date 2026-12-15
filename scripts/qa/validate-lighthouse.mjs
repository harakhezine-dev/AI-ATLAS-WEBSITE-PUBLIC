#!/usr/bin/env node
import fs from 'node:fs';

const reports = process.argv.slice(2);
const expected = new Set([
  'home-en-mobile', 'home-en-desktop',
  'home-my-mobile', 'home-my-desktop',
  'directory-en-mobile', 'directory-en-desktop',
]);
if (reports.length !== expected.size) {
  console.error('Usage: node scripts/qa/validate-lighthouse.mjs <six Lighthouse JSON reports>');
  process.exit(2);
}

const thresholds = {
  mobile: { performance: 0.65, accessibility: 0.9, 'best-practices': 0.9 },
  desktop: { performance: 0.75, accessibility: 0.9, 'best-practices': 0.9 },
};
const failures = [];
const rows = [];

function score(report, category) {
  const value = report.categories?.[category]?.score;
  return typeof value === 'number' ? value : null;
}

const seen = new Set();
for (const file of reports) {
  const rawName = file.split(/[\\/]/).pop() ?? '';
  const basename = rawName.toLowerCase().endsWith('.json') ? rawName.slice(0, -5) : rawName;
  const match = basename.match(/^lighthouse-(home-en|home-my|directory-en)-(mobile|desktop)$/);
  if (!match) {
    failures.push(`Unexpected Lighthouse report filename: ${basename}`);
    continue;
  }
  const [, route, mode] = match;
  const key = `${route}-${mode}`;
  if (seen.has(key)) failures.push(`Duplicate Lighthouse report: ${key}`);
  seen.add(key);
  let report;
  try {
    report = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    failures.push(`${mode}: could not read Lighthouse JSON: ${error.message}`);
    continue;
  }

  const row = { route, mode, url: report.finalDisplayedUrl || report.finalUrl || report.requestedUrl };
  for (const [category, minimum] of Object.entries(thresholds[mode])) {
    const value = score(report, category);
    row[category] = value;
    if (value === null) {
      failures.push(`${mode}: Lighthouse category ${category} is missing`);
    } else if (value < minimum) {
      failures.push(`${mode}: ${category} score ${Math.round(value * 100)} is below required ${Math.round(minimum * 100)}`);
    }
  }

  const audits = report.audits || {};
  row.seo = score(report, 'seo');
  if (row.seo === null) failures.push(`${route}/${mode}: Lighthouse SEO category is missing`);
  const seoAuditRefs = report.categories?.seo?.auditRefs ?? [];
  row.seoFailures = seoAuditRefs
    .filter((auditRef) => auditRef.weight > 0 && audits[auditRef.id]?.score === 0)
    .map((auditRef) => ({
      id: auditRef.id,
      title: audits[auditRef.id]?.title ?? auditRef.id,
      description: audits[auditRef.id]?.description ?? '',
    }));
  row.lcpMs = audits['largest-contentful-paint']?.numericValue ?? null;
  row.cls = audits['cumulative-layout-shift']?.numericValue ?? null;
  row.tbtMs = audits['total-blocking-time']?.numericValue ?? null;
  row.fcpMs = audits['first-contentful-paint']?.numericValue ?? null;
  row.speedIndexMs = audits['speed-index']?.numericValue ?? null;
  rows.push(row);
}

for (const required of expected) if (!seen.has(required)) failures.push(`Missing Lighthouse report: ${required}`);

const percent = (value) => value === null || value === undefined ? 'N/A' : `${Math.round(value * 100)}`;
const ms = (value) => value === null || value === undefined ? 'N/A' : `${Math.round(value)} ms`;
const metric = (value) => value === null || value === undefined ? 'N/A' : value.toFixed(3);
const markdown = [
  '### Lighthouse 13.8.0 release baseline',
  '| Route | Mode | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |',
  '|---|---|---:|---:|---:|---:|---:|---:|---:|',
  ...rows.map((r) => `| ${r.route} | ${r.mode} | ${percent(r.performance)} | ${percent(r.accessibility)} | ${percent(r['best-practices'])} | ${percent(r.seo)} | ${ms(r.lcpMs)} | ${metric(r.cls)} | ${ms(r.tbtMs)} |`),
  '',
  'Release thresholds: mobile performance ≥65; desktop performance ≥75; accessibility and best practices ≥90 in both modes.',
  'SEO is diagnostic-only on Preview because Preview is intentionally protected by noindex. Release SEO acceptance is enforced separately by live checks for canonical URLs, robots, sitemap membership, hreflang, localized metadata and route responses.',
  'LCP, CLS and TBT are recorded for diagnostics. Lighthouse lab TBT is not a substitute for field INP/CrUX data.',
  '',
  ...rows.flatMap((row) => row.seoFailures?.length
    ? [`SEO diagnostics — ${row.route}/${row.mode}:`, ...row.seoFailures.map((audit) => `- ${audit.id}: ${audit.title}`)]
    : []),
  '',
  failures.length ? '**Result: FAIL**' : '**Result: PASS**',
  ...failures.map((failure) => `- ${failure}`),
].join('\n');

console.log(markdown);
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n\n`);
}
if (failures.length) process.exit(1);
