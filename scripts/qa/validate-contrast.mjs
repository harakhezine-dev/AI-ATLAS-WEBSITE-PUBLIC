#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const css = fs.readFileSync(path.join(process.cwd(), 'src/styles/global.css'), 'utf8');

function readTokens(blockName, expression) {
  const match = css.match(expression);
  if (!match) throw new Error(`Missing theme token block: ${blockName}`);
  return Object.fromEntries(
    [...match[1].matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)]
      .map((item) => [item[1], item[2]])
  );
}

function linearChannel(value) {
  const channel = value / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) throw new Error(`Expected opaque 6-digit hex colour, got ${hex}`);
  const channels = [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
  const [r, g, b] = channels.map(linearChannel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

const themes = {
  dark: readTokens('dark', /:root\s*\{([\s\S]*?)\n\}/),
  light: readTokens('light', /html\.light\s*\{([\s\S]*?)\n\}/),
};
const checks = [
  ['text-primary', 'bg-canvas', 4.5],
  ['text-primary', 'bg-surface', 4.5],
  ['text-primary', 'bg-elevated', 4.5],
  ['text-secondary', 'bg-canvas', 4.5],
  ['text-secondary', 'bg-surface', 4.5],
  ['text-secondary', 'bg-elevated', 4.5],
  ['accent-primary', 'bg-canvas', 4.5],
  ['accent-primary', 'bg-surface', 4.5],
  ['accent-primary', 'bg-elevated', 4.5],
  ['accent-secondary', 'bg-canvas', 4.5],
  ['accent-secondary', 'bg-surface', 4.5],
  ['accent-secondary', 'bg-elevated', 4.5],
  ['accent-crimson', 'bg-canvas', 4.5],
  ['accent-crimson', 'bg-surface', 4.5],
  ['accent-crimson', 'bg-elevated', 4.5],
  ['accent-contrast', 'accent-primary', 4.5],
  ['status-free', 'bg-canvas', 4.5],
  ['status-free', 'bg-surface', 4.5],
  ['status-free', 'bg-elevated', 4.5],
  ['status-pending', 'bg-canvas', 4.5],
  ['status-pending', 'bg-surface', 4.5],
  ['status-pending', 'bg-elevated', 4.5],
  ['status-unverified', 'bg-canvas', 4.5],
  ['status-unverified', 'bg-surface', 4.5],
  ['status-unverified', 'bg-elevated', 4.5],
];


function compositeColor(background, foreground, alpha) {
  const backgroundChannels = [1, 3, 5].map((index) =>
    Number.parseInt(background.slice(index, index + 2), 16)
  );
  const foregroundChannels = [1, 3, 5].map((index) =>
    Number.parseInt(foreground.slice(index, index + 2), 16)
  );
  const channels = backgroundChannels.map((base, index) =>
    Math.round(base * (1 - alpha) + foregroundChannels[index] * alpha)
  );
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

const alphaChecks = [
  ['status-free', 'bg-surface', 0.1, 4.5],
  ['status-free', 'bg-elevated', 0.1, 4.5],
  ['status-pending', 'bg-surface', 0.1, 4.5],
  ['status-pending', 'bg-elevated', 0.1, 4.5],
];

const failures = [];
for (const [themeName, tokens] of Object.entries(themes)) {
  for (const [foregroundKey, backgroundKey, minimum] of checks) {
    const foreground = tokens[foregroundKey];
    const background = tokens[backgroundKey];
    if (!foreground || !background) {
      failures.push(`${themeName}: missing ${!foreground ? foregroundKey : backgroundKey}`);
      continue;
    }
    const actual = ratio(foreground, background);
    const status = actual >= minimum ? 'PASS' : 'FAIL';
    console.log(`${status}: ${themeName} ${foregroundKey} on ${backgroundKey} = ${actual.toFixed(2)}:1 (minimum ${minimum}:1)`);
    if (actual < minimum) failures.push(`${themeName}: ${foregroundKey} on ${backgroundKey} is ${actual.toFixed(2)}:1`);
  }

  for (const [foregroundKey, backgroundKey, alpha, minimum] of alphaChecks) {
    const foreground = tokens[foregroundKey];
    const baseBackground = tokens[backgroundKey];
    if (!foreground || !baseBackground) {
      failures.push(`${themeName}: missing ${!foreground ? foregroundKey : backgroundKey} for alpha-composite check`);
      continue;
    }
    const background = compositeColor(baseBackground, foreground, alpha);
    const actual = ratio(foreground, background);
    const status = actual >= minimum ? 'PASS' : 'FAIL';
    console.log(`${status}: ${themeName} ${foregroundKey} on ${backgroundKey} at ${Math.round(alpha * 100)}% tint = ${actual.toFixed(2)}:1 (minimum ${minimum}:1)`);
    if (actual < minimum) failures.push(`${themeName}: ${foregroundKey} on ${backgroundKey} at ${Math.round(alpha * 100)}% tint is ${actual.toFixed(2)}:1`);
  }
}

if (failures.length) {
  console.error('Contrast validation failed:', failures.join('; '));
  process.exit(1);
}
console.log(`PASS: ${checks.length * Object.keys(themes).length} theme token checks and ${alphaChecks.length * Object.keys(themes).length} alpha-composite checks`);
