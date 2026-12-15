#!/usr/bin/env node
/**
 * AI ATLAS Pricing Intelligence & Staleness Validator
 * - Validates schema completeness (exact provider + SKU), official provider domain allowlist,
 *   strict UTC ISO calendar dates (rejecting impossible dates like 2026-02-31 and future dates),
 *   verification evidence for Verified Official records, calculator assumptions, and
 *   consumer-vs-API separation.
 * - Flags records older than MAX_STALE_DAYS (90 days).
 * - With `--strict-stale` (or `STRICT_STALE=1`), exits non-zero when any record is stale so
 *   PR CI and scheduled freshness workflows emit a visible, actionable review signal.
 * - This is a local schema & staleness validator — NOT a live price scraper.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_STALE_DAYS = 90;
const ALLOWED_CATEGORIES = new Set([
  'consumer_subscription',
  'api_usage',
  'local_open_source',
  'infrastructure',
]);
const ALLOWED_STATUS = new Set(['Verified Official', 'Manual Review Required']);

const ALLOWED_PROVIDER_DOMAINS = {
  Ollama: ['ollama.com', 'github.com'],
  OpenAI: ['openai.com'],
  Google: ['ai.google.dev'],
  Anthropic: ['anthropic.com', 'docs.anthropic.com', 'claude.com'],
  GitHub: ['github.com'],
  Cloudflare: ['developers.cloudflare.com', 'cloudflare.com'],
};

/**
 * Strictly parses an ISO date-only string (YYYY-MM-DD) using a UTC calendar round-trip.
 * Rejects impossible calendar dates (e.g., 2026-02-31, 2026-02-29, 2026-04-31, 2026-13-01).
 * Returns UTC epoch milliseconds on success, or null if invalid.
 */
export function parseStrictIsoDateUtc(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const utcMs = Date.UTC(year, month - 1, day);
  if (Number.isNaN(utcMs)) return null;

  const dt = new Date(utcMs);
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() + 1 !== month ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return utcMs;
}

function hostMatchesAllowlist(hostname, allowedHosts) {
  return allowedHosts.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
}

export function validatePricingCatalog(data, { strictStale = false, nowMs = Date.now() } = {}) {
  const errors = [];
  const warnings = [];
  const staleRecords = [];

  const catalogAuditMs = parseStrictIsoDateUtc(data.lastCatalogAudit);
  if (catalogAuditMs === null) {
    errors.push(`lastCatalogAudit must be a valid UTC calendar date (YYYY-MM-DD): ${data.lastCatalogAudit}`);
  } else if (catalogAuditMs > nowMs) {
    errors.push(`lastCatalogAudit cannot be in the future: ${data.lastCatalogAudit}`);
  }

  if (data.referenceCurrency !== 'USD') {
    errors.push(`referenceCurrency must be USD, got "${data.referenceCurrency}"`);
  }
  if (!Array.isArray(data.records) || data.records.length === 0) {
    errors.push('records array must be non-empty');
  }
  if (!data.updateArchitectureNote?.en || !data.updateArchitectureNote?.my) {
    errors.push('updateArchitectureNote must define both en and my strings');
  }

  const requiredAssumptions = [
    'promptCacheInputMultiplier',
    'agentInputTurnMultiplier',
    'agentOutputTurnMultiplier',
    'indicativeMediaUnitUsd',
    'indicativeSearchPer1kUsd',
    'proSeatMonthlyUsd',
    'proHostingFloorUsd',
  ];
  for (const key of requiredAssumptions) {
    if (typeof data.calculatorAssumptions?.[key] !== 'number' || Number.isNaN(data.calculatorAssumptions[key])) {
      errors.push(`calculatorAssumptions.${key} must be a valid number`);
    }
  }

  const seenIds = new Set();
  let verifiedCount = 0;
  let manualReviewCount = 0;

  for (const rec of data.records ?? []) {
    const label = rec.id || 'unknown';
    if (seenIds.has(label)) {
      errors.push(`Duplicate pricing record id: ${label}`);
    }
    seenIds.add(label);

    const requiredStrings = [
      'id',
      'provider',
      'sku',
      'product',
      'planName',
      'planNameMy',
      'currency',
      'billingPeriod',
      'pricingModel',
      'usageUnit',
      'includedQuota',
      'includedQuotaMy',
      'overagePricing',
      'freeTierLimits',
      'freeTierLimitsMy',
      'regionalAvailability',
      'officialPricingUrl',
      'lastVerifiedAt',
    ];

    for (const field of requiredStrings) {
      if (typeof rec[field] !== 'string' || rec[field].trim().length === 0) {
        errors.push(`[${label}] Missing or empty required string field: ${field}`);
      }
    }

    if (typeof rec.priceUsd !== 'number' || !Number.isFinite(rec.priceUsd) || rec.priceUsd < 0) {
      errors.push(`[${label}] priceUsd must be a finite non-negative number`);
    }

    if (rec.effectiveDate === null) {
      if (!rec.effectiveDateNote || typeof rec.effectiveDateNote.en !== 'string' || rec.effectiveDateNote.en.trim().length < 10 || typeof rec.effectiveDateNote.my !== 'string' || rec.effectiveDateNote.my.trim().length < 10) {
        errors.push(`[${label}] effectiveDate may be null only when bilingual effectiveDateNote explains that the provider did not publish a separate date`);
      }
    } else {
      const effectiveMs = parseStrictIsoDateUtc(rec.effectiveDate);
      if (effectiveMs === null) {
        errors.push(`[${label}] Invalid calendar effectiveDate (YYYY-MM-DD): ${rec.effectiveDate}`);
      } else if (effectiveMs > nowMs) {
        errors.push(`[${label}] effectiveDate cannot be in the future: ${rec.effectiveDate}`);
      }
    }

    if (!ALLOWED_CATEGORIES.has(rec.category)) {
      errors.push(`[${label}] Invalid category: ${rec.category}`);
    }

    if (!ALLOWED_STATUS.has(rec.verificationStatus)) {
      errors.push(`[${label}] Invalid verificationStatus: ${rec.verificationStatus}`);
    } else if (rec.verificationStatus === 'Verified Official') {
      verifiedCount += 1;
      if (typeof rec.verificationEvidence !== 'string' || rec.verificationEvidence.trim().length < 15) {
        errors.push(`[${label}] Verified Official record must include non-empty verificationEvidence`);
      }
    } else {
      manualReviewCount += 1;
    }

    if (rec.category === 'api_usage') {
      for (const field of ['apiInputPer1M', 'apiOutputPer1M']) {
        if (typeof rec[field] !== 'number' || !Number.isFinite(rec[field]) || rec[field] < 0) {
          errors.push(`[${label}] api_usage record must define finite non-negative ${field}`);
        }
      }
      for (const field of ['cachedInputPer1M', 'batchInputPer1M', 'batchOutputPer1M']) {
        if (rec[field] !== null && rec[field] !== undefined && (typeof rec[field] !== 'number' || !Number.isFinite(rec[field]) || rec[field] < 0)) {
          errors.push(`[${label}] ${field} must be null/omitted or a finite non-negative number`);
        }
      }
    }

    if (rec.scheduledPriceChange !== undefined) {
      const change = rec.scheduledPriceChange;
      if (!change || typeof change !== 'object' || Array.isArray(change)) {
        errors.push(`[${label}] scheduledPriceChange must be an object`);
      } else {
        const scheduledMs = parseStrictIsoDateUtc(change.effectiveDate);
        if (scheduledMs === null) {
          errors.push(`[${label}] Invalid scheduledPriceChange effectiveDate: ${change.effectiveDate}`);
        } else if (scheduledMs <= nowMs) {
          errors.push(`[${label}] scheduledPriceChange effectiveDate must be in the future: ${change.effectiveDate}`);
        }
        for (const field of ['apiInputPer1M', 'apiOutputPer1M']) {
          if (typeof change[field] !== 'number' || !Number.isFinite(change[field]) || change[field] < 0) {
            errors.push(`[${label}] scheduledPriceChange.${field} must be a finite non-negative number`);
          }
        }
        for (const field of ['cachedInputPer1M', 'batchInputPer1M', 'batchOutputPer1M']) {
          if (change[field] !== undefined && (typeof change[field] !== 'number' || !Number.isFinite(change[field]) || change[field] < 0)) {
            errors.push(`[${label}] scheduledPriceChange.${field} must be a finite non-negative number`);
          }
        }
        for (const field of ['noteEn', 'noteMy']) {
          if (typeof change[field] !== 'string' || change[field].trim().length < 10) {
            errors.push(`[${label}] scheduledPriceChange.${field} must explain the scheduled change`);
          }
        }
      }
    }

    if (typeof rec.officialPricingUrl === 'string') {
      try {
        const parsed = new URL(rec.officialPricingUrl);
        if (parsed.protocol !== 'https:') {
          errors.push(`[${label}] officialPricingUrl must use https://`);
        }
        const allowedDomains = ALLOWED_PROVIDER_DOMAINS[rec.provider];
        if (!allowedDomains) {
          errors.push(`[${label}] Unregistered provider domain allowlist for provider: ${rec.provider}`);
        } else if (!hostMatchesAllowlist(parsed.hostname, allowedDomains)) {
          errors.push(
            `[${label}] officialPricingUrl host "${parsed.hostname}" is not in allowed domains for ${rec.provider} (${allowedDomains.join(', ')})`
          );
        }
      } catch {
        errors.push(`[${label}] Invalid officialPricingUrl: ${rec.officialPricingUrl}`);
      }
    }

    // Strict UTC calendar validation for lastVerifiedAt + 90-day stale threshold
    const verifiedMs = parseStrictIsoDateUtc(rec.lastVerifiedAt);
    if (verifiedMs === null) {
      errors.push(`[${label}] Invalid calendar lastVerifiedAt (YYYY-MM-DD): ${rec.lastVerifiedAt}`);
    } else if (verifiedMs > nowMs) {
      errors.push(`[${label}] lastVerifiedAt cannot be in the future: ${rec.lastVerifiedAt}`);
    } else {
      const ageDays = Math.floor((nowMs - verifiedMs) / (1000 * 60 * 60 * 24));
      if (ageDays > MAX_STALE_DAYS) {
        const msg = `[${label}] Stale pricing record (${ageDays} days since ${rec.lastVerifiedAt}) — manual review required.`;
        warnings.push(msg);
        staleRecords.push({ id: label, provider: rec.provider, sku: rec.sku, lastVerifiedAt: rec.lastVerifiedAt, ageDays });
      }
    }
  }

  if (strictStale && staleRecords.length > 0) {
    errors.push(`Strict freshness gate failed: ${staleRecords.length} record(s) exceeded ${MAX_STALE_DAYS}-day review threshold.`);
  }

  return {
    status: errors.length === 0 ? 'PASS' : 'FAIL',
    strictStaleMode: strictStale,
    schemaVersion: data.schemaVersion,
    referenceCurrency: data.referenceCurrency,
    lastCatalogAudit: data.lastCatalogAudit,
    recordsChecked: (data.records ?? []).length,
    verifiedOfficialCount: verifiedCount,
    manualReviewRequiredCount: manualReviewCount,
    staleRecordsCount: staleRecords.length,
    staleRecords,
    categoriesCovered: [...new Set((data.records ?? []).map((r) => r.category))],
    warnings,
    errors,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const ROOT = process.cwd();
  const PRICING_PATH = path.join(ROOT, 'src/data/pricing.json');
  const args = process.argv.slice(2);
  const strictStale = args.includes('--strict-stale') || process.env.STRICT_STALE === '1';
  const outIdx = args.indexOf('--out');
  const outPath = outIdx >= 0 && args[outIdx + 1] ? path.resolve(ROOT, args[outIdx + 1]) : null;

  if (!fs.existsSync(PRICING_PATH)) {
    console.error('Missing src/data/pricing.json');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(PRICING_PATH, 'utf8'));
  const report = validatePricingCatalog(data, { strictStale });

  if (process.env.GITHUB_ACTIONS === 'true') {
    for (const warn of report.warnings) {
      console.log(`::warning::${warn}`);
    }
  }

  const jsonOut = JSON.stringify(report, null, 2);
  console.log(jsonOut);

  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, jsonOut + '\n', 'utf8');
  }

  if (report.errors.length > 0) {
    if (process.env.GITHUB_ACTIONS === 'true') {
      for (const err of report.errors) {
        console.log(`::error::${err}`);
      }
    }
    process.exit(1);
  }
}
