#!/usr/bin/env node
/**
 * Focused regression tests for strict ISO calendar date validation in validate-pricing.mjs.
 * Runs in CI to guarantee impossible dates (e.g., 2026-02-31), invalid months/days,
 * leap years, future dates, and 90-day staleness checks behave accurately.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseStrictIsoDateUtc, validatePricingCatalog } from './validate-pricing.mjs';

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (err) {
    throw new Error(`[FAIL] ${name}: ${err instanceof Error ? err.message : String(err)}`);
  }
}

// 1. Valid calendar dates
check('accepts valid standard date 2026-12-13', () => {
  assert.equal(parseStrictIsoDateUtc('2026-12-13'), Date.UTC(2026, 11, 13));
});
check('accepts valid boundary date 2025-01-01', () => {
  assert.equal(parseStrictIsoDateUtc('2025-01-01'), Date.UTC(2025, 0, 1));
});
check('accepts valid non-leap Feb 28 (2026-02-28)', () => {
  assert.equal(parseStrictIsoDateUtc('2026-02-28'), Date.UTC(2026, 1, 28));
});

// 2. Leap-year handling
check('accepts leap day 2024-02-29', () => {
  assert.equal(parseStrictIsoDateUtc('2024-02-29'), Date.UTC(2024, 1, 29));
});
check('accepts leap day 2028-02-29', () => {
  assert.equal(parseStrictIsoDateUtc('2028-02-29'), Date.UTC(2028, 1, 29));
});
check('accepts 400-year leap day 2000-02-29', () => {
  assert.equal(parseStrictIsoDateUtc('2000-02-29'), Date.UTC(2000, 1, 29));
});
check('rejects non-leap year 2026-02-29', () => {
  assert.equal(parseStrictIsoDateUtc('2026-02-29'), null);
});
check('rejects century non-leap year 1900-02-29', () => {
  assert.equal(parseStrictIsoDateUtc('1900-02-29'), null);
});

// 3. Impossible calendar dates & invalid month/day values
for (const bad of [
  '2026-02-31',
  '2026-02-30',
  '2026-04-31',
  '2026-06-31',
  '2026-09-31',
  '2026-11-31',
  '2026-13-01',
  '2026-00-10',
  '2026-01-00',
  '2026-01-32',
  '2026-2-5',
  '2026-12-13T00:00:00Z',
  '',
  'not-a-date',
]) {
  check(`rejects invalid ISO date "${bad}"`, () => {
    assert.equal(parseStrictIsoDateUtc(bad), null);
  });
}

// 4. End-to-end catalog validation checks (effectiveDate, lastVerifiedAt, future, stale)
const baseCatalog = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'src/data/pricing.json'), 'utf8')
);
const fixedNow = Date.UTC(2026, 11, 14);

check('rejects impossible effectiveDate 2026-02-31 in catalog', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].effectiveDate = '2026-02-31';
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: fixedNow });
  assert.equal(res.status, 'FAIL');
  assert.ok(res.errors.some((e) => e.includes('Invalid calendar effectiveDate')));
});

check('accepts a provider-unstated effective date only with bilingual explanation', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].effectiveDate = null;
  clone.records[0].effectiveDateNote = {
    en: 'The provider does not publish a separate effective date; checked 2026-12-14.',
    my: 'Provider က စတင်သက်ရောက်သည့်ရက်ကို မဖော်ပြထားပါ။ 2026-12-14 တွင် စစ်ဆေးခဲ့သည်။',
  };
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: fixedNow });
  assert.equal(res.status, 'PASS', JSON.stringify(res.errors));
});

check('rejects a null effective date without both English and Myanmar explanation', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].effectiveDate = null;
  clone.records[0].effectiveDateNote = { en: 'Not published by provider.' };
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: fixedNow });
  assert.equal(res.status, 'FAIL');
  assert.ok(res.errors.some((e) => e.includes('bilingual effectiveDateNote')));
});

check('rejects impossible lastVerifiedAt 2026-04-31 in catalog', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].lastVerifiedAt = '2026-04-31';
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: fixedNow });
  assert.equal(res.status, 'FAIL');
  assert.ok(res.errors.some((e) => e.includes('Invalid calendar lastVerifiedAt')));
});

check('accepts today for effectiveDate and lastVerifiedAt', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].effectiveDate = '2026-12-14';
  clone.records[0].lastVerifiedAt = '2026-12-14';
  const now = Date.UTC(2026, 11, 14, 12);
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: now });
  assert.equal(res.errors.some((e) => e.includes('cannot be in the future')), false);
});

check('rejects tomorrow effectiveDate even when less than 24 hours ahead', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].effectiveDate = '2026-12-15';
  const now = Date.UTC(2026, 11, 14, 12);
  assert.ok(Date.UTC(2026, 11, 15) - now < 24 * 60 * 60 * 1000);
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: now });
  assert.equal(res.status, 'FAIL');
  assert.ok(res.errors.some((e) => e.includes('effectiveDate cannot be in the future')));
});

check('rejects tomorrow lastVerifiedAt even when less than 24 hours ahead', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].lastVerifiedAt = '2026-12-15';
  const now = Date.UTC(2026, 11, 14, 12);
  assert.ok(Date.UTC(2026, 11, 15) - now < 24 * 60 * 60 * 1000);
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: now });
  assert.equal(res.status, 'FAIL');
  assert.ok(res.errors.some((e) => e.includes('lastVerifiedAt cannot be in the future')));
});

check('rejects future lastVerifiedAt 2027-01-15 in catalog', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].lastVerifiedAt = '2027-01-15';
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: fixedNow });
  assert.equal(res.status, 'FAIL');
  assert.ok(res.errors.some((e) => e.includes('cannot be in the future')));
});

check('fails --strict-stale when record exceeds 90-day threshold', () => {
  const clone = structuredClone(baseCatalog);
  clone.records[0].lastVerifiedAt = '2026-08-01'; // > 90 days before 2026-12-13
  const res = validatePricingCatalog(clone, { strictStale: true, nowMs: fixedNow });
  assert.equal(res.status, 'FAIL');
  assert.equal(res.staleRecordsCount, 1);
  assert.ok(res.errors.some((e) => e.includes('Strict freshness gate failed')));
});

console.log(JSON.stringify({ status: 'PASS', suite: 'test-validate-pricing-dates', testsPassed: passed }, null, 2));
