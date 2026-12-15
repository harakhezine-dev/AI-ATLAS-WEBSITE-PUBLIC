import fs from 'node:fs';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const toolsData = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'src/data/tools.json'), 'utf8')
) as Array<{ slug: string }>;

const CORE_ROUTE_PAIRS = [
  ['/', '/my/'],
  ['/tools/', '/my/tools/'],
  ['/compare/', '/my/compare/'],
  ['/pricing/', '/my/pricing/'],
  ['/stack-builder/', '/my/stack-builder/'],
  ['/agents/', '/my/agents/'],
  ['/use-cases/', '/my/use-cases/'],
  ['/learn/', '/my/learn/'],
  ['/updates/', '/my/updates/'],
  ['/about/', '/my/about/'],
  ['/myanmar-ai-quality/', '/my/myanmar-ai-quality/'],
] as const;

// Run axe on every statically generated EN/MY route pair, including all 30
// tool detail pages, in both themes. Ollama is included through toolsData.
const TOOL_ROUTE_PAIRS = toolsData.map(
  (tool) => [`/tools/${tool.slug}/`, `/my/tools/${tool.slug}/`] as const
);
const ROUTE_PAIRS = [...CORE_ROUTE_PAIRS, ...TOOL_ROUTE_PAIRS];

async function expectNoBlockingAxeViolations(page: Page, route: string, theme: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  const advisory = results.violations.filter(
    (v) => v.impact === 'moderate' || v.impact === 'minor'
  );
  if (advisory.length > 0) {
    console.log(`Advisory a11y findings on ${route} (${theme}):`, advisory.map((v) => `${v.id} (${v.impact})`));
  }
  expect(
    blocking,
    `Critical/serious axe-core violations on ${route} (${theme}): ${JSON.stringify(blocking, null, 2)}`
  ).toEqual([]);
}

for (const [enRoute, myRoute] of ROUTE_PAIRS) {
  test(`axe-core WCAG 2.1 AA on EN/MY routes in dark and light themes: ${enRoute}`, async ({ page }) => {
    test.setTimeout(300_000);
    // Audit stable rendered colors; WCAG checks must not sample an in-flight theme transition.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const route of [enRoute, myRoute]) {
      const response = await page.goto(route, { waitUntil: 'networkidle' });
      expect(response?.status(), `HTTP status for ${route}`).toBe(200);

      // Normalize to dark theme even when localStorage restored a prior light-theme state.
      const switchToDark = page.getByRole('button', {
        name: /Switch to dark theme|အမှောင်မြင်ကွင်း/,
      });
      if (await switchToDark.count()) await switchToDark.click();
      await expect(page.locator('html')).not.toHaveClass(/light/);
      await expectNoBlockingAxeViolations(page, route, 'dark');

      const switchToLight = page.getByRole('button', {
        name: /Switch to light theme|အလင်းမြင်ကွင်း/,
      });
      await switchToLight.click();
      await expect(page.locator('html')).toHaveClass(/light/);
      await expectNoBlockingAxeViolations(page, route, 'light');
    }
  });
}

test('Keyboard-only walkthrough: Skip link, header nav, search, theme toggle, hero search', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/', { waitUntil: 'networkidle' });

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: /skip to main content/i });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  // Tab through header controls to reach #hero-search
  let reachedHeroSearch = false;
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    const id = await page.evaluate(() => document.activeElement?.id || '');
    if (id === 'hero-search') {
      reachedHeroSearch = true;
      break;
    }
  }
  expect(reachedHeroSearch, 'Hero search should be reachable via Tab').toBe(true);
});
