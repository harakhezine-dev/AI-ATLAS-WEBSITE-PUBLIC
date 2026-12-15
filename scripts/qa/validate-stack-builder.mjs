#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const catalogue = JSON.parse(fs.readFileSync(path.join(root, 'src/data/tools.json'), 'utf8'));
const builder = fs.readFileSync(path.join(root, 'src/components/builder/StackBuilder.tsx'), 'utf8');
const stateHelper = fs.readFileSync(path.join(root, 'src/lib/stack-builder-state.js'), 'utf8');
const failures = [];

const knownSlugs = new Set(catalogue.map((tool) => tool.slug));
const referencedSlugs = [...new Set([...builder.matchAll(/slug:\s*'([^']+)'/g)].map((match) => match[1]))];

for (const slug of referencedSlugs) {
  if (!knownSlugs.has(slug)) failures.push(`Stack Builder references unknown tool slug: ${slug}`);
}

for (const required of ['parseStackBuilderState', 'serializeStackBuilderState', 'sanitizeStackBuilderRequirements', 'STACK_BUILDER_MAX_REQUIREMENTS_LENGTH']) {
  if (!stateHelper.includes(required)) failures.push(`Stack Builder state helper is missing ${required}`);
}

if (!builder.includes("const requiresLocalOnly = offlineOnly || privacy === 'confidential'")) {
  failures.push('Confidential selection must activate local-only recommendation safeguards');
}
if (!builder.includes("name: 'Ollama'")) failures.push('Local-only recommendation must include the Ollama runtime');
if (!builder.includes('stack-local-only-conflict')) failures.push('Local-only platform/hardware incompatibilities must be disclosed');
if (!builder.includes('stack-recommended-models')) failures.push('Recommended model list must be rendered explicitly');
if (!builder.includes('Do not enter passwords, personal identifiers or confidential content')) {
  failures.push('Share-URL requirements field must warn against secrets');
}

if (failures.length) {
  console.error('Stack Builder validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`PASS: ${referencedSlugs.length} unique Stack Builder tool slugs resolve to the ${catalogue.length}-tool catalogue; URL state, privacy and requirements guards are present.`);
