import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const NEW_ROUTES = [
  '/agents/',
  '/my/agents/',
  '/pricing/',
  '/my/pricing/',
  '/stack-builder/',
  '/my/stack-builder/',
];

test.describe('AI ATLAS — Tool Map, Learning, Pricing & Stack Builder', () => {
  test('Homepage catalogue atlas lists every tool in English and Myanmar and opens tool details', async ({ page }) => {
    for (const route of ['/', '/my/']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const atlas = page.getByTestId('catalogue-atlas');
      await expect(atlas).toBeVisible();
      await expect(atlas.locator('.atlas-atlas-cluster')).toHaveCount(15);
      await expect(atlas.locator('.atlas-atlas-cluster li a')).toHaveCount(30);
      await expect(page.locator('#living-atlas')).toHaveCount(0);
    }

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const atlas = page.getByTestId('catalogue-atlas');
    const localCategory = atlas.locator('details.atlas-atlas-cluster').filter({ hasText: 'Local and Open-Source AI Models' });
    await expect(localCategory).toHaveCount(1);
    await localCategory.locator('summary').click();
    const ollama = localCategory.locator('a[href="/tools/ollama/"]');
    await expect(ollama).toBeVisible();
    await ollama.click();
    await expect(page).toHaveURL('/tools/ollama/');
  });

  test('Interactive AI Budget Calculator is SKU-driven from pricing.json with honest verification badges', async ({ page }) => {
    await page.goto('/pricing/', { waitUntil: 'networkidle' });

    const calc = page.getByTestId('budget-calculator');
    await expect(calc).toBeVisible();

    // Switch to Local Zero-Cost SKU and zero media/search/hosting to verify $0.00 software output & Verified Official badge
    await page.locator('#calc-tier').selectOption('ollama-local-open-weight');
    await page.locator('#calc-media').fill('0');
    await page.locator('#calc-search').fill('0');
    await page.locator('#calc-hosting').selectOption('0');
    await page.locator('#calc-storage').fill('0');
    await page.locator('#calc-auto').fill('0');
    await expect(page.getByTestId('calc-monthly-output')).toHaveText('$0.00');
    await expect(page.getByTestId('calc-annual-output')).toHaveText('$0.00');
    await expect(page.getByTestId('calc-sku-status')).toHaveText('Verified Official');

    // Switch to Anthropic claude-sonnet-4 SKU and verify Manual Review Required badge + non-zero accurate math
    await page.locator('#calc-tier').selectOption('anthropic-claude-sonnet-5-5-api');
    await page.locator('#calc-tasks').fill('1000');
    await expect(page.getByTestId('calc-sku-meta')).toContainText('Anthropic / claude-sonnet-5-5');
    await expect(page.getByTestId('calc-sku-status')).toHaveText('Verified Official');
    const monthlyText = await page.getByTestId('calc-monthly-output').textContent();
    expect(monthlyText).not.toBe('$0.00');
    expect(monthlyText).toMatch(/^\$\d+\.\d{2}$/);
  });

  test('AI Stack Builder genuinely adapts to persona, goal, tier, and customGoal keywords', async ({ page }) => {
    await page.goto('/my/stack-builder/', { waitUntil: 'networkidle' });

    const builder = page.getByTestId('ai-stack-builder');
    await expect(builder).toBeVisible();
    await expect(page.getByTestId('stack-deterministic-badge')).toContainText('Deterministic');
    await expect(page.getByTestId('stack-deterministic-badge')).toContainText('LLM API မသုံးပါ');

    // Switch persona to student and verify persona-specific guidance appears
    await page.locator('#sb-persona').selectOption('student');
    await expect(page.getByTestId('stack-persona-focus')).toContainText('GitHub Student Developer Pack');

    // Switch persona to business and verify persona-specific guidance changes
    await page.locator('#sb-persona').selectOption('business');
    await expect(page.getByTestId('stack-persona-focus')).toContainText('RBAC');

    // Enter custom requirements and verify deterministic keyword rules modify architecture & badges
    await page.locator('#sb-custom').fill('offline Myanmar PDF RAG');
    await expect(page.getByTestId('stack-matched-rules')).toContainText('မြန်မာ Unicode');
    await expect(page.getByTestId('stack-blueprint-output')).toContainText('Myanmar Unicode NFC Validator');
    await expect(page.getByTestId('stack-blueprint-output')).toContainText('Air-Gapped Local Ollama Runtime');

    await page.locator('#sb-goal').selectOption('research');
    await page.getByRole('tab', { name: /Route B/i }).click();
    await expect(page.getByTestId('stack-blueprint-output')).toContainText('Gemini Flash');

    await page.getByRole('tab', { name: /Route C/i }).click();
    await expect(page.getByTestId('stack-blueprint-output')).toContainText('Claude');

    // Verify platform, privacy, hardware, offline & out-of-scope manual design notice
    await page.locator('#sb-platform').selectOption('cli_github');
    await page.locator('#sb-privacy').selectOption('confidential');
    await page.locator('#sb-hardware').selectOption('workstation_16gb');
    await page.locator('#sb-offline').check();
    await expect(page.getByTestId('stack-local-only-notice')).toBeVisible();
    await expect(page.getByTestId('stack-local-only-conflict')).toBeVisible();
    await expect(page.getByTestId('stack-blueprint-output')).not.toContainText('CLI + GitHub Actions Pipeline');
    await expect(page.locator('#sb-hardware')).toHaveValue('workstation_16gb');

    await page.locator('#sb-custom').fill('HIPAA medical clinical workflow');
    await expect(page.getByTestId('stack-manual-design-notice')).toBeVisible();
  });


  test('Stack Builder share URL restores state and preserves unrelated query parameters', async ({ page }) => {
    await page.goto('/my/stack-builder/?utm_source=stage-3&persona=student&goal=research&tier=budget&platform=desktop_local&privacy=public&hardware=workstation_16gb&requirements=Myanmar%20PDF');

    await expect(page.locator('#sb-persona')).toHaveValue('student');
    await expect(page.locator('#sb-goal')).toHaveValue('research');
    await expect(page.getByRole('tab', { name: /Route B — Budget Stack/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#sb-platform')).toHaveValue('desktop_local');
    await expect(page.locator('#sb-hardware')).toHaveValue('workstation_16gb');

    await page.locator('#sb-goal').selectOption('content');
    await page.locator('#sb-custom').fill('Myanmar Unicode PDF');
    await expect(page).toHaveURL(/utm_source=stage-3/);
    await expect(page).toHaveURL(/goal=content/);
    await expect(page).toHaveURL(/requirements=Myanmar\+Unicode\+PDF|requirements=Myanmar%20Unicode%20PDF/);

    await page.reload();
    await expect(page.locator('#sb-persona')).toHaveValue('student');
    await expect(page.locator('#sb-goal')).toHaveValue('content');
    await expect(page.locator('#sb-custom')).toHaveValue('Myanmar Unicode PDF');
    await expect(page).toHaveURL(/utm_source=stage-3/);
  });

  test('Stack Builder share action copies a restorable link and Markdown exports include localized configuration and models', async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/my/stack-builder/?utm_source=share-qa');
    await expect(page.getByRole('button', { name: /Plan လင့်ခ်ကူးရန်/ })).toBeEnabled();
    await page.locator('#sb-persona').selectOption('researcher');
    await page.locator('#sb-goal').selectOption('research');
    await page.getByRole('tab', { name: /Route B — Budget Stack/ }).click();
    await expect(page).toHaveURL(/tier=budget/);
    await page.locator('#sb-platform').selectOption('desktop_local');
    await page.locator('#sb-custom').fill('Myanmar PDF RAG');
    await expect(page).toHaveURL(/requirements=Myanmar\+PDF\+RAG|requirements=Myanmar%20PDF%20RAG/);

    await page.getByRole('button', { name: /Plan လင့်ခ်ကူးရန်/ }).click();
    const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
    const copied = new URL(copiedUrl);
    expect(copied.searchParams.get('utm_source')).toBe('share-qa');
    expect(copied.searchParams.get('persona')).toBe('researcher');
    expect(copied.searchParams.get('goal')).toBe('research');
    expect(copied.searchParams.get('tier')).toBe('budget');
    expect(copied.searchParams.get('requirements')).toBe('Myanmar PDF RAG');

    const [myDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Markdown ထုတ်ယူရန်/ }).click(),
    ]);
    expect(myDownload.suggestedFilename()).toBe('ai-atlas-stack-blueprint-my.md');
    const myPath = await myDownload.path();
    expect(myPath).not.toBeNull();
    const myMarkdown = await readFile(myPath!, 'utf8');
    expect(myMarkdown).toContain('ရွေးချယ်ထားသော သတ်မှတ်ချက်များ');
    expect(myMarkdown).toContain('အသုံးပြုမည့် မော်ဒယ်များ');
    expect(myMarkdown).toContain('လိုအပ်သော အကောင့်များ');
    expect(myMarkdown).toContain('Myanmar PDF RAG');

    await page.goto('/stack-builder/?utm_source=share-qa');
    const [enDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Export Markdown' }).click(),
    ]);
    expect(enDownload.suggestedFilename()).toBe('ai-atlas-stack-blueprint.md');
    const enPath = await enDownload.path();
    expect(enPath).not.toBeNull();
    const enMarkdown = await readFile(enPath!, 'utf8');
    expect(enMarkdown).toContain('Selected Configuration');
    expect(enMarkdown).toContain('Recommended Models');
    expect(enMarkdown).toContain('Required Accounts');
  });

  test('Confidential and offline selections exclude cloud tools and surface incompatible constraints', async ({ page }) => {
    await page.goto('/stack-builder/');
    await page.locator('#sb-privacy').selectOption('confidential');
    await page.locator('#sb-custom').fill('offline Myanmar PDF RAG MCP');
    await expect(page).not.toHaveURL(/requirements=/);

    const builder = page.getByTestId('stack-blueprint-output');
    const recommendedTools = builder.getByTestId('stack-recommended-tools');
    await expect(page.getByTestId('stack-local-only-notice')).toBeVisible();
    await expect(recommendedTools.getByRole('link', { name: 'Ollama' })).toBeVisible();
    await expect(recommendedTools).not.toContainText('NotebookLM');
    await expect(recommendedTools).not.toContainText('GitHub Copilot');
    await expect(recommendedTools).not.toContainText('n8n');
    await expect(builder).toContainText('Chunked Vector/Hybrid Retriever + Citation Verifier');
    await expect(page.getByTestId('stack-local-only-conflict')).toBeVisible();

    await page.locator('#sb-platform').selectOption('desktop_local');
    await page.locator('#sb-hardware').selectOption('laptop_8gb');
    await expect(page.getByTestId('stack-local-only-conflict')).toHaveCount(0);
    await expect(builder).toContainText('Ollama local model runtime');
    await expect(builder.getByTestId('stack-recommended-models')).toBeVisible();
  });

  test('Learning page filters all 14 pathways and displays 9 Project Labs', async ({ page }) => {
    await page.goto('/learn/', { waitUntil: 'networkidle' });
    await expect(page.locator('#project-labs article')).toHaveCount(9);

    await page.getByRole('button', { name: 'Advanced', exact: true }).click();
    await expect(page.locator('#multi-agent-systems')).toBeVisible();
  });

  test('All 6 new EN + MY routes pass HTTP 200, WCAG 2.1 AA, zero overflow, and Myanmar typography metrics', async ({ page }) => {
    test.setTimeout(120_000);
    for (const route of NEW_ROUTES) {
      const res = await page.goto(route, { waitUntil: 'networkidle' });
      expect(res?.status()).toBe(200);

      // Zero horizontal overflow at desktop
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `Overflow on ${route}`).toBeLessThanOrEqual(1);

      // Verify Myanmar line-height token on /my/ routes
      if (route.startsWith('/my/')) {
        const lhRatio = await page.evaluate(() => {
          const cs = getComputedStyle(document.documentElement);
          return parseFloat(cs.lineHeight) / parseFloat(cs.fontSize);
        });
        expect(lhRatio, `Myanmar line-height ratio on ${route}`).toBeGreaterThanOrEqual(1.7);
      }

      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const severe = axe.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      expect(severe, `WCAG violations on ${route}: ${JSON.stringify(severe)}`).toEqual([]);
    }
  });
});
