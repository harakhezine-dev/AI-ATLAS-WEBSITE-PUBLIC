import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('dist');
const licenseDirectory = path.join(root, 'licenses');
const requiredNotices = [
  'THIRD-PARTY-NOTICES.md',
  'OFL-Noto-Sans-Myanmar-1.1.txt',
  'ISC-Lucide.txt',
  'MIT-Astro.txt',
  'MIT-React.txt',
  'MIT-Tailwind.txt',
  'MIT-Three.txt',
  'MIT-Lenis.txt',
];

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walk(full));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  try {
    await fs.access(root);
  } catch {
    throw new Error('dist/ does not exist. Run npm run build before validating notices.');
  }

  const missing = [];
  for (const filename of requiredNotices) {
    try {
      const stat = await fs.stat(path.join(licenseDirectory, filename));
      if (!stat.isFile() || stat.size === 0) missing.push(filename);
    } catch {
      missing.push(filename);
    }
  }
  if (missing.length) {
    throw new Error('Required third-party license notices are missing from dist/licenses/: ' + missing.join(', '));
  }

  const checks = [
    ['OFL-Noto-Sans-Myanmar-1.1.txt', 'SIL OPEN FONT LICENSE Version 1.1'],
    ['ISC-Lucide.txt', 'ISC License'],
    ['ISC-Lucide.txt', 'The MIT License (MIT) (for the icons listed above)'],
    ['MIT-Astro.txt', 'MIT License'],
    ['MIT-React.txt', 'Meta Platforms, Inc.'],
    ['MIT-Tailwind.txt', 'Tailwind Labs, Inc.'],
    ['MIT-Three.txt', 'three.js authors'],
    ['MIT-Lenis.txt', 'darkroom.engineering'],
  ];
  for (const pair of checks) {
    const filename = pair[0];
    const needle = pair[1];
    const content = await fs.readFile(path.join(licenseDirectory, filename), 'utf8');
    if (!content.includes(needle)) {
      throw new Error(filename + ' is missing expected notice text: ' + needle);
    }
  }

  const files = await walk(root);
  const fontAssets = files.filter((file) => /\.(?:woff2?|ttf|otf)$/i.test(file));
  const nativeBinaries = files.filter((file) => /\.(?:node|dll|dylib|so(?:\.\d+)*)$/i.test(file));
  if (fontAssets.length > 0 && missing.includes('OFL-Noto-Sans-Myanmar-1.1.txt')) {
    throw new Error('Font assets were emitted without an OFL notice.');
  }
  if (nativeBinaries.length > 0) {
    const names = nativeBinaries.map((file) => path.relative(root, file));
    throw new Error('Unexpected native binaries found in static output: ' + names.join(', '));
  }

  console.log('Third-party notice validation passed: ' + requiredNotices.length + ' notice files copied to dist/licenses/.');
  console.log('Font assets found: ' + fontAssets.length + '; native binary files found: ' + nativeBinaries.length + '.');
}

main().catch((error) => {
  console.error('Third-party notice validation failed: ' + error.message);
  process.exit(1);
});
