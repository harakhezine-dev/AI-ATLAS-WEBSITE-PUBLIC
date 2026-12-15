import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CANONICAL_HOST = 'https://ai-atlas-website.pages.dev';
const toolsData = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'src/data/tools.json'), 'utf8')
) as Array<{
  slug: string;
  name: string;
  pricingTier: string;
  verificationStatus?: string;
  pricingOptions?: Array<{ plan: string; planMy: string; price: string; billing: string; billingMy: string; note?: string; noteMy?: string }>;
  verificationEvidence?: { claimSources?: Array<{ claim: string; claimMy: string; sourceUrl: string }> };
}>;

const MAIN_ROUTES = ['/', '/tools/', '/agents/', '/pricing/', '/stack-builder/', '/compare/', '/use-cases/', '/learn/', '/updates/', '/about/', '/myanmar-ai-quality/'];
const ALL_EN_ROUTES = [...MAIN_ROUTES, ...toolsData.map((t) => `/tools/${t.slug}/`)];
const ALL_MY_ROUTES = [
  ...MAIN_ROUTES.map((r) => (r === '/' ? '/my/' : `/my${r}`)),
  ...toolsData.map((t) => `/my/tools/${t.slug}/`),
];
const REQUIRED_WIDTHS = [320, 360, 390, 412, 768, 1024, 1280, 1440];
const RESPONSIVE_ROUTES = [
  '/',
  '/tools/',
  '/compare/',
  '/tools/google-gemini/',
  '/my/',
  '/my/tools/',
  '/my/compare/',
  '/my/tools/google-gemini/',
];

function toEnCanonical(myRoute: string): string {
  const stripped = myRoute.replace(/^\/my/, '') || '/';
  return `${CANONICAL_HOST}${stripped}`;
}

test.describe('English–Myanmar Bilingual Internationalization & Redesign QA (82 Routes)', () => {
  test('All 41 Myanmar routes return HTTP 200 with exact lang=my-MM, canonical, reciprocal hreflang, localized metadata, and zero critical/serious axe-core violations', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const moderateOrMinor: Array<{ route: string; id: string; impact: string | null | undefined }> = [];

    for (const route of ALL_MY_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `HTTP status on ${route}`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');

      const expectedCanonical = `${CANONICAL_HOST}${route}`;
      const expectedEnAlt = toEnCanonical(route);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      const hreflangEn = await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href');
      const hreflangMy = await page.locator('link[rel="alternate"][hreflang="my-MM"]').getAttribute('href');
      const hreflangDefault = await page
        .locator('link[rel="alternate"][hreflang="x-default"]')
        .getAttribute('href');

      expect(canonical, `canonical on ${route}`).toBe(expectedCanonical);
      expect(hreflangEn, `hreflang=en on ${route}`).toBe(expectedEnAlt);
      expect(hreflangMy, `hreflang=my-MM on ${route}`).toBe(expectedCanonical);
      expect(hreflangDefault, `hreflang=x-default on ${route}`).toBe(expectedEnAlt);

      const title = await page.title();
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(title.trim().length, `title on ${route}`).toBeGreaterThan(3);
      expect(description?.trim().length ?? 0, `description on ${route}`).toBeGreaterThan(10);
      expect(/[\u1000-\u109F]/.test(title), `Myanmar script in title on ${route}: ${title}`).toBe(true);
      expect(
        /[\u1000-\u109F]/.test(description || ''),
        `Myanmar script in description on ${route}`
      ).toBe(true);

      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('h1').first()).toBeVisible();

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      for (const v of results.violations.filter((x) => x.impact !== 'critical' && x.impact !== 'serious')) {
        moderateOrMinor.push({ route, id: v.id, impact: v.impact });
      }
      expect(blocking, `a11y violations on ${route}`).toEqual([]);
    }

    if (moderateOrMinor.length > 0) {
      console.log('Recorded non-blocking Myanmar moderate/minor a11y notices:', JSON.stringify(moderateOrMinor));
    }
  });

  test('All 41 English routes preserve exact canonical URLs, lang=en, reciprocal hreflang, and zero critical/serious axe-core violations', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const moderateOrMinor: Array<{ route: string; id: string; impact: string | null | undefined }> = [];

    for (const route of ALL_EN_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `HTTP status on ${route}`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');

      const expectedCanonical = `${CANONICAL_HOST}${route}`;
      const expectedMyAlt =
        route === '/' ? `${CANONICAL_HOST}/my/` : `${CANONICAL_HOST}/my${route}`;

      expect(await page.locator('link[rel="canonical"]').getAttribute('href')).toBe(expectedCanonical);
      expect(await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href')).toBe(
        expectedCanonical
      );
      expect(await page.locator('link[rel="alternate"][hreflang="my-MM"]').getAttribute('href')).toBe(
        expectedMyAlt
      );

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      for (const v of results.violations.filter((x) => x.impact !== 'critical' && x.impact !== 'serious')) {
        moderateOrMinor.push({ route, id: v.id, impact: v.impact });
      }
      expect(blocking, `a11y violations on ${route}`).toEqual([]);
    }

    if (moderateOrMinor.length > 0) {
      console.log('Recorded non-blocking English moderate/minor a11y notices:', JSON.stringify(moderateOrMinor));
    }
  });

  test('Language switcher preserves equivalent route and query parameters (?q=ollama, ?category=local-open-source, ?tools=google-gemini,claude)', async ({
    page,
  }) => {
    // 1. ?q=ollama
    await page.goto('/tools/?q=ollama', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();
    await page.getByRole('link', { name: /switch language to myanmar/i }).click();
    await page.waitForURL(/\/my\/tools\/?\?q=ollama/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();
    await page.getByRole('link', { name: /အင်္ဂလိပ်ဘာသာသို့ ပြောင်းရန်/i }).click();
    await page.waitForURL(/\/tools\/?\?q=ollama/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // 2. ?category=local-open-source
    await page.goto('/tools/?category=local-open-source', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: /switch language to myanmar/i }).click();
    await page.waitForURL(/\/my\/tools\/?\?category=local-open-source/);
    await expect(page.locator('#category-select')).toHaveValue('local-open-source');
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();

    // 3. ?tools=google-gemini,claude
    await page.goto('/compare/?tools=google-gemini,claude', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: /switch language to myanmar/i }).click();
    await page.waitForURL(/\/my\/compare\/?\?tools=google-gemini(?:%2C|,)claude/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'my-MM');
    await expect(page.getByRole('link', { name: 'Google Gemini' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Claude' }).first()).toBeVisible();
  });

  test('Directory browser history (Back/Forward) restores search, category, pricing filters, and preserves unrelated URL parameters', async ({
    page,
  }) => {
    await page.goto('/tools/?utm_source=qa', { waitUntil: 'networkidle' });

    // Select category -> pushes history entry
    await page.locator('#category-select').selectOption('local-open-source');
    await expect(page).toHaveURL(/utm_source=qa/);
    await expect(page).toHaveURL(/category=local-open-source/);
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();

    // Select pricing -> pushes history entry
    await page.getByLabel(/filter by pricing/i).selectOption('Open Source');
    await expect(page).toHaveURL(/utm_source=qa/);
    await expect(page).toHaveURL(/pricing=Open\+Source|pricing=Open%20Source/);

    // Enter search -> pushes entry on initial search transition
    const searchInput = page.locator('input[type="search"]').first();
    await searchInput.fill('ollama');
    await expect(page).toHaveURL(/q=ollama/);
    await expect(page).toHaveURL(/utm_source=qa/);

    // Browser Back restores pricing+category without search query
    await page.goBack();
    await expect(page).not.toHaveURL(/q=ollama/);
    await expect(page).toHaveURL(/category=local-open-source/);
    await expect(page).toHaveURL(/utm_source=qa/);

    // Browser Back restores category-only state
    await page.goBack();
    await expect(page).not.toHaveURL(/pricing=/);
    await expect(page.locator('#category-select')).toHaveValue('local-open-source');
    await expect(page).toHaveURL(/utm_source=qa/);

    // Browser Back restores initial unfiltered state while preserving utm_source=qa
    await page.goBack();
    await expect(page.locator('#category-select')).toHaveValue('all');
    await expect(page).toHaveURL(/utm_source=qa/);

    // Browser Forward restores category filter
    await page.goForward();
    await expect(page.locator('#category-select')).toHaveValue('local-open-source');
    await expect(page).toHaveURL(/utm_source=qa/);
  });

  test('CompareMatrix browser history (Back/Forward) restores tool selection URL state and preserves unrelated URL parameters', async ({
    page,
  }) => {
    await page.goto('/compare/?utm_source=qa', { waitUntil: 'networkidle' });

    // Add a 4th tool -> pushes history entry
    const addSelect = page.getByLabel(/add a tool to compare/i);
    await addSelect.selectOption('ollama');
    await expect(page).toHaveURL(/utm_source=qa/);
    await expect(page).toHaveURL(/tools=google-gemini(?:%2C|,)chatgpt(?:%2C|,)claude(?:%2C|,)ollama/);
    await expect(page.getByRole('link', { name: 'Ollama' }).first()).toBeVisible();

    // Remove a tool -> pushes history entry
    await page.getByRole('button', { name: /remove chatgpt/i }).click();
    await expect(page).toHaveURL(/utm_source=qa/);
    await expect(page).toHaveURL(/tools=google-gemini(?:%2C|,)claude(?:%2C|,)ollama/);

    // Browser Back restores 4-tool state
    await page.goBack();
    await expect(page).toHaveURL(/tools=google-gemini(?:%2C|,)chatgpt(?:%2C|,)claude(?:%2C|,)ollama/);
    await expect(page).toHaveURL(/utm_source=qa/);
    await expect(page.getByRole('link', { name: 'ChatGPT' }).first()).toBeVisible();

    // Browser Back restores initial default 3-tool state without tools param
    await page.goBack();
    await expect(page).not.toHaveURL(/tools=/);
    await expect(page).toHaveURL(/utm_source=qa/);
    await expect(page.getByRole('link', { name: 'Ollama' })).toHaveCount(0);

    // Browser Forward restores 4-tool state again
    await page.goForward();
    await expect(page).toHaveURL(/tools=google-gemini(?:%2C|,)chatgpt(?:%2C|,)claude(?:%2C|,)ollama/);
    await expect(page.getByRole('link', { name: 'Ollama' }).first()).toBeVisible();
  });

  test('Keyboard navigation (skip link, Cmd/Ctrl+K SearchModal, Escape close) and mobile navigation work in English and Myanmar', async ({
    page,
  }) => {
    // Keyboard navigation on desktop
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/my/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeFocused();

    // Open SearchModal via keyboard shortcut and close with Escape
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await page.keyboard.type('Ollama');
    await expect(dialog.getByRole('link', { name: /Ollama/ }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // Mobile navigation test on 390px viewport in EN and MY
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [startRoute, targetHref] of [
      ['/', '/tools/'],
      ['/my/', '/my/tools/'],
    ]) {
      await page.goto(startRoute, { waitUntil: 'networkidle' });
      const mobileMenu = page.locator('header details').last();
      await expect(mobileMenu).toBeVisible();
      await mobileMenu.locator('summary').click();
      const mobileNav = mobileMenu.locator('nav');
      await expect(mobileNav).toBeVisible();
      const targetLink = mobileNav.locator(`a[href="${targetHref}"]`);
      await expect(targetLink).toBeVisible();
      await targetLink.click();
      await page.waitForURL(new RegExp(targetHref.replace(/\//g, '\\/')));
    }
  });

  test('Myanmar tool detail and compare pages render localized Myanmar content and pricing badges', async ({
    page,
  }) => {
    await page.goto('/my/tools/google-gemini/', { waitUntil: 'networkidle' });
    const bodyText = await page.locator('main').innerText();
    expect(bodyText).toContain('Freemium (အခမဲ့ + အခပေး)');
    expect(bodyText).toContain('အဓိကလုပ်ဆောင်နိုင်စွမ်းများ');
    expect(bodyText).toContain('1M-token အထိ context အသုံးပြုနိုင်ခြင်း');
    await expect(page.locator('[data-testid="pricing-tier-option"]')).toHaveCount(5);
    await expect(page.locator('[data-testid="pricing-source-link"]')).toHaveCount(5);
    await expect(page.locator('[data-testid="claim-source-link"]')).toHaveCount(3);
    await expect(page.locator('[data-testid="related-tool-compare"]').first()).toBeVisible();

    await page.goto('/my/myanmar-ai-quality/', { waitUntil: 'domcontentloaded' });
    const qualityText = await page.locator('main').innerText();
    expect(qualityText).toContain('BURMESE-SAN');
    expect(qualityText).toContain('Claude Opus 4.1');
    expect(qualityText).toContain('AI ATLAS ကိုယ်တိုင်');
    
    await page.goto('/my/compare/?tools=google-gemini,ollama', { waitUntil: 'networkidle' });
    const compareText = await page.locator('main').innerText();
    expect(compareText).toContain('Freemium (အခမဲ့ + အခပေး)');
    expect(compareText).toContain('Open Source (အခမဲ့ကုဒ်ဖွင့်)');
    expect(compareText).toContain('MIT လိုင်စင်ရ Open-Source');
  });


  test('Verified Official detail pages render structured pricing tiers and claim sources in both languages', async ({ page }) => {
    const verified = toolsData.filter((tool) => tool.verificationStatus === 'Verified Official');
    expect(verified, 'every current catalogue record must have verified pricing and claim evidence').toHaveLength(toolsData.length);

    for (const tool of verified) {
      const pricingOptions = tool.pricingOptions ?? [];
      const claimSources = tool.verificationEvidence?.claimSources ?? [];
      expect(pricingOptions.length, `${tool.slug} structured pricing options`).toBeGreaterThan(0);
      expect(claimSources.length, `${tool.slug} claim-level sources`).toBeGreaterThan(0);

      for (const [locale, route, nameField, claimField] of [
        ['en', `/tools/${tool.slug}/`, 'plan', 'claim'],
        ['my', `/my/tools/${tool.slug}/`, 'planMy', 'claimMy'],
      ] as const) {
        const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
        expect(response?.status(), `HTTP status for ${route}`).toBe(200);
        const cards = await page.locator('[data-testid="pricing-tier-option"]').allInnerTexts();
        const sourceTexts = await page.locator('[data-testid="claim-source-link"]').locator('..').allInnerTexts().catch(() => []);
        expect(cards, `${tool.slug} pricing cards in ${locale}`).toHaveLength(pricingOptions.length);
        for (const option of pricingOptions) {
          const expected = option[nameField];
          expect(cards.some((card) => card.includes(expected)), `${tool.slug} missing localized plan ${expected}`).toBe(true);
        }
        expect(await page.locator('[data-testid="claim-source-link"]').count(), `${tool.slug} claim source links in ${locale}`).toBe(claimSources.length);
        const claimTexts = await page.locator('[data-testid="claim-source-link"]').evaluateAll((anchors) => anchors.map((a) => a.parentElement?.innerText ?? ''));
        for (const source of claimSources) {
          expect(claimTexts.some((claimText) => claimText.includes(source[claimField])), `${tool.slug} missing localized claim ${source[claimField]}`).toBe(true);
        }
      }
    }
  });

  test('Dark/Light theme persistence and reload work in Myanmar locale', async ({ page }) => {
    await page.goto('/my/tools/', { waitUntil: 'networkidle' });

    await page.getByLabel('ဈေးနှုန်းပုံစံဖြင့် စစ်ထုတ်ရန်').selectOption('Open Source');
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();

    const initialLight = await page.evaluate(() => document.documentElement.classList.contains('light'));
    await page.locator('button[aria-label*="မြင်ကွင်း"]').first().click();
    const toggledLight = await page.evaluate(() => document.documentElement.classList.contains('light'));
    expect(toggledLight).toBe(!initialLight);
    await page.reload({ waitUntil: 'networkidle' });
    const afterReloadLight = await page.evaluate(() => document.documentElement.classList.contains('light'));
    expect(afterReloadLight).toBe(toggledLight);
  });

  test('Zero horizontal overflow across all 8 required widths on homepage, directory, compare, and tool detail pages (EN & MY)', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    for (const route of RESPONSIVE_ROUTES) {
      for (const width of REQUIRED_WIDTHS) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.locator('main').waitFor({ state: 'visible' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        if (overflow > 1) {
          const offenders = await page.evaluate(() => {
            const viewportWidth = document.documentElement.clientWidth;
            return [...document.querySelectorAll('body *')]
              .map((element) => {
                const rect = element.getBoundingClientRect();
                return {
                  tag: element.tagName.toLowerCase(),
                  id: (element as HTMLElement).id,
                  className: typeof (element as HTMLElement).className === 'string' ? (element as HTMLElement).className.slice(0, 140) : '',
                  left: Math.round(rect.left),
                  right: Math.round(rect.right),
                  width: Math.round(rect.width),
                };
              })
              .filter((item) => item.right > viewportWidth + 1 || item.left < -1)
              .sort((a, b) => b.right - a.right)
              .slice(0, 20);
          });
          console.error(`Bilingual overflow diagnostics on ${route} at ${width}px: ${JSON.stringify(offenders)}`);
        }
        expect(overflow, `Horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  });
});
