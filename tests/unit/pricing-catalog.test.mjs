import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validatePricingCatalog } from '../../scripts/qa/validate-pricing.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/pricing.json'), 'utf8'));
const NOW = Date.parse('2026-12-14T12:00:00.000Z');

test('current pricing registry passes strict freshness and scheduled-price validation', () => {
  const report = validatePricingCatalog(source, { strictStale: true, nowMs: NOW });
  assert.equal(report.status, 'PASS', JSON.stringify(report.errors, null, 2));
  assert.equal(report.recordsChecked, 8);
});

test('Gemini scheduled rate change is recorded after the current price date', () => {
  const record = source.records.find((item) => item.id === 'google-gemini-3-8-flash-api');
  assert.ok(record);
  assert.equal(record.scheduledPriceChange.effectiveDate, '2027-01-01');
  assert.equal(record.scheduledPriceChange.apiInputPer1M, 1.5);
  assert.equal(record.scheduledPriceChange.apiOutputPer1M, 7.5);
});

test('pricing validator rejects a scheduled price change in the past', () => {
  const mutated = structuredClone(source);
  const record = mutated.records.find((item) => item.scheduledPriceChange);
  record.scheduledPriceChange.effectiveDate = '2026-12-13';
  const report = validatePricingCatalog(mutated, { nowMs: NOW });
  assert.equal(report.status, 'FAIL');
  assert.ok(report.errors.some((message) => message.includes('scheduledPriceChange effectiveDate must be in the future')));
});

test('pricing validator rejects negative scheduled rates', () => {
  const mutated = structuredClone(source);
  const record = mutated.records.find((item) => item.scheduledPriceChange);
  record.scheduledPriceChange.apiInputPer1M = -1;
  const report = validatePricingCatalog(mutated, { nowMs: NOW });
  assert.equal(report.status, 'FAIL');
  assert.ok(report.errors.some((message) => message.includes('scheduledPriceChange.apiInputPer1M')));
});

test('records without a provider-published effective date explain that absence in both locales', () => {
  for (const record of source.records) {
    assert.equal(record.effectiveDate, null, `${record.id} should not invent an effective date`);
    assert.ok(record.effectiveDateNote?.en?.length >= 10, `${record.id} English effective-date note missing`);
    assert.ok(record.effectiveDateNote?.my?.length >= 10, `${record.id} Myanmar effective-date note missing`);
  }
});

test('scheduled Gemini rates include validated cached and Batch prices', () => {
  const record = source.records.find((item) => item.id === 'google-gemini-3-8-flash-api');
  assert.equal(record.scheduledPriceChange.cachedInputPer1M, 0.15);
  assert.equal(record.scheduledPriceChange.batchInputPer1M, 0.75);
  assert.equal(record.scheduledPriceChange.batchOutputPer1M, 3.75);
  const mutated = structuredClone(source);
  mutated.records.find((item) => item.scheduledPriceChange).scheduledPriceChange.batchInputPer1M = -1;
  const report = validatePricingCatalog(mutated, { strictStale: true, nowMs: NOW });
  assert.equal(report.status, 'FAIL');
  assert.ok(report.errors.some((message) => message.includes('scheduledPriceChange.batchInputPer1M')));
});

test('API price modifiers reject non-finite or negative values', () => {
  const mutated = structuredClone(source);
  mutated.records.find((item) => item.id === 'openai-gpt-6-luna-api').cachedInputPer1M = Number.NaN;
  const report = validatePricingCatalog(mutated, { strictStale: true, nowMs: NOW });
  assert.equal(report.status, 'FAIL');
  assert.ok(report.errors.some((message) => message.includes('cachedInputPer1M must be null/omitted or a finite non-negative number')));
});
