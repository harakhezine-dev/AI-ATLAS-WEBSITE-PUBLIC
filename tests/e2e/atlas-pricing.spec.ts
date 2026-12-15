import { test, expect } from '@playwright/test';

test('Catalogue atlas keeps all tools in an accessible list and defers Three.js', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const atlas = page.getByTestId('catalogue-atlas');
  await atlas.scrollIntoViewIfNeeded();
  await expect(atlas).toBeVisible();
  await expect(atlas.locator('.atlas-atlas-cluster')).toHaveCount(15);
  await expect(atlas.locator('.atlas-atlas-cluster li a')).toHaveCount(30);

  const initialThreeRequests = await page.evaluate(() =>
    performance.getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((name) => /three/i.test(name))
  );
  expect(initialThreeRequests).toEqual([]);

  await atlas.getByRole('button', { name: 'Explore in 3D' }).click();
  await expect(atlas.getByRole('button', { name: 'Close 3D view' })).toHaveAttribute('aria-expanded', 'true');
});

test('Route C identifies its hosting floor and current API prices show verified evidence', async ({ page }) => {
  await page.goto('/pricing/', { waitUntil: 'networkidle' });
  await expect(page.getByText(/minimum hosting allowance of \$20\/month/i)).toBeVisible();
  const verifiedApiRow = page.locator('tr').filter({ hasText: 'gpt-6-luna' }).first();
  await expect(verifiedApiRow).toContainText('Verified against source:');
  await expect(verifiedApiRow).toContainText('2026-12-14');
  await expect(page.getByText('Current price requires manual verification')).toHaveCount(0);
});

test('Route B and Route C reproduce the published golden case', async ({ page }) => {
  await page.goto('/pricing/', { waitUntil: 'networkidle' });
  await expect(page.getByTestId('route-budget-cost')).toHaveText('$2.09');
  await expect(page.getByTestId('route-pro-cost')).toHaveText('$47.62');
});

test('Pricing registry shows the announced Gemini price transition', async ({ page }) => {
  await page.goto('/pricing/', { waitUntil: 'networkidle' });
  const geminiRow = page.locator('tr').filter({ hasText: 'gemini-3.8-flash' }).first();
  await expect(geminiRow).toContainText('$0.75');
  await expect(geminiRow).toContainText('$3.75');
  await expect(geminiRow).toContainText('2027-01-01');
  await expect(geminiRow).toContainText('$1.50');
  await expect(geminiRow).toContainText('$7.50');
});

test('Calculator discloses Gemini scheduled price changes when that SKU is selected', async ({ page }) => {
  await page.goto('/pricing/', { waitUntil: 'networkidle' });
  await page.locator('#calc-tier').selectOption('google-gemini-3-8-flash-api');
  await expect(page.getByTestId('calc-sku-meta')).toContainText('2027-01-01');
});

test('Directory research and verification facets persist in the URL', async ({ page }) => {
  await page.goto('/tools/', { waitUntil: 'networkidle' });
  const platform = page.getByLabel('Platform');
  await platform.selectOption({ index: 1 });
  await expect(page).toHaveURL(/platform=/);
  await platform.selectOption('All');

  await page.getByLabel('Verification status').selectOption('Verified Official');
  await expect(page).toHaveURL(/verification=Verified(\+|%20)Official/);
  await page.getByLabel('Verification status').selectOption('All');

  await page.getByLabel('Has published Burmese research result').check();
  await expect(page).toHaveURL(/burmeseResearch=1/);
  await expect(page.locator('[data-testid="tool-card"]')).toHaveCount(3);
});
test('Stack Builder shares its configuration and exports Markdown', async ({ page }) => {
  await page.goto('/stack-builder/', { waitUntil: 'networkidle' });
  await page.getByLabel('Your Role').selectOption('researcher');
  await page.getByLabel('Primary Workflow Goal').selectOption('research');
  await page.getByLabel('Target Platform').selectOption('desktop_local');
  await expect(page).toHaveURL(/persona=researcher/);
  await expect(page).toHaveURL(/goal=research/);
  await expect(page).toHaveURL(/platform=desktop_local/);

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByLabel('Your Role')).toHaveValue('researcher');
  await expect(page.getByLabel('Primary Workflow Goal')).toHaveValue('research');
  await expect(page.getByLabel('Target Platform')).toHaveValue('desktop_local');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export Markdown' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ai-atlas-stack-blueprint.md');
});
test('Reduced-motion preference keeps the catalogue on the static 2D view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  const atlas = page.getByTestId('catalogue-atlas');
  await atlas.scrollIntoViewIfNeeded();
  const control = atlas.getByRole('button', { name: '2D view active for reduced motion' });
  await expect(control).toBeDisabled();
  await expect(atlas.locator('.atlas-atlas-cluster li a')).toHaveCount(30);
});
