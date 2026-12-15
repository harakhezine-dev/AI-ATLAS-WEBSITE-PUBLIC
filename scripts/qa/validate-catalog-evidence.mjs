#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const tools = JSON.parse(fs.readFileSync(path.join(root, 'src/data/tools.json'), 'utf8'));
const stackBuilder = fs.readFileSync(path.join(root, 'src/components/builder/StackBuilder.tsx'), 'utf8');
const failures = [];
const knownSlugs = new Set(tools.map((tool) => tool.slug));

function checkHttpsUrl(value, label) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') throw new Error('not HTTPS');
  } catch {
    failures.push(`${label}: expected a valid HTTPS URL, got ${String(value)}`);
  }
}

if (tools.length !== 30) failures.push(`Expected 30 catalogue tools, found ${tools.length}`);

for (const tool of tools) {
  if (tool.slug === 'n8n' && tool.pricingTier !== 'Source Available') {
    failures.push('n8n: Sustainable Use License must not be labelled Open Source');
  }
  if (tool.slug === 'meta-llama' && tool.pricingTier !== 'Open Weights') {
    failures.push('Meta Llama: version-specific Community License weights must not be labelled Open Source');
  }
  if (tool.slug === 'langgraph' && tool.pricingTier !== 'Open Source') {
    failures.push('LangGraph core package license classification changed unexpectedly');
  }
  if (tool.slug === 'crewai' && tool.pricingTier !== 'Open Source') {
    failures.push('CrewAI core package license classification changed unexpectedly');
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.slug)) {
    failures.push(`Invalid tool slug: ${tool.slug}`);
  }

  if (tool.verificationStatus === 'Verified Official') {
    const evidence = tool.verificationEvidence;
    if (!evidence?.productUrl || !evidence?.verifiedAt) {
      failures.push(`${tool.slug}: Verified Official requires productUrl and verifiedAt`);
      continue;
    }
    checkHttpsUrl(evidence.productUrl, `${tool.slug}.productUrl`);
    if (evidence.pricingUrl) checkHttpsUrl(evidence.pricingUrl, `${tool.slug}.pricingUrl`);
    if (!Array.isArray(evidence.claimSources) || evidence.claimSources.length < 2) {
      failures.push(`${tool.slug}: Verified Official requires claim-level sources`);
    } else {
      for (const [index, source] of evidence.claimSources.entries()) {
        if (typeof source.claim !== 'string' || source.claim.trim().length < 8 || typeof source.claimMy !== 'string' || source.claimMy.trim().length < 8) {
          failures.push(`${tool.slug}.claimSources[${index}]: missing English or Myanmar claim description`);
        }
        checkHttpsUrl(source.sourceUrl, `${tool.slug}.claimSources[${index}].sourceUrl`);
      }
    }
    if (!Array.isArray(tool.pricingOptions) || tool.pricingOptions.length === 0) {
      failures.push(`${tool.slug}: Verified Official requires structured pricing/access options`);
    } else {
      for (const [index, option] of tool.pricingOptions.entries()) {
        for (const field of ['plan', 'planMy', 'price', 'billing', 'billingMy']) {
          if (typeof option[field] !== 'string' || option[field].trim().length === 0) {
            failures.push(`${tool.slug}.pricingOptions[${index}].${field}: required`);
          }
        }
        if (option.note && (typeof option.noteMy !== 'string' || option.noteMy.trim().length === 0)) failures.push(`${tool.slug}.pricingOptions[${index}].noteMy: required when an English note is provided`);
        checkHttpsUrl(option.sourceUrl, `${tool.slug}.pricingOptions[${index}].sourceUrl`);
      }
    }
  } else if (tool.verificationStatus === 'Pending Verification') {
    if (tool.pricingOptions?.length || tool.verificationEvidence?.claimSources?.length) {
      failures.push(`${tool.slug}: pending records must not claim verified pricing/evidence tiers`);
    }
  } else {
    failures.push(`${tool.slug}: unknown verificationStatus ${tool.verificationStatus}`);
  }
}

const referencedSlugs = [...new Set([...stackBuilder.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]))];
for (const slug of referencedSlugs) {
  if (!knownSlugs.has(slug)) failures.push(`Stack Builder references missing catalogue tool: ${slug}`);
}

if (failures.length) {
  console.error('Catalogue evidence validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

const verified = tools.filter((tool) => tool.verificationStatus === 'Verified Official');
console.log(`PASS: ${tools.length} tool records; ${verified.length} Verified Official records have structured pricing/access tiers and claim-level HTTPS evidence; Stack Builder catalogue links are valid.`);
