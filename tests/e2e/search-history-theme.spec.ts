import { test, expect } from '@playwright/test';

test.describe('Search, Directory Filters, History & Theme Regression', () => {
  test('Homepage search -> /tools/?q=ollama, Reset filters, pricing, category, Back/Forward/Reload', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('#hero-search').fill('ollama');
    await page.locator('#hero-search').press('Enter');

    await page.waitForURL(/\/tools\/?\?q=ollama/);
    const searchInput = page.getByLabel('Filter AI tools');
    await expect(searchInput).toHaveValue('ollama');
    await expect(page.getByText(/Showing 2 of 30 curated AI tools/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Meta Llama' })).toBeVisible();

    // Reset filters
    await page.getByRole('button', { name: /reset filters/i }).click();
    await expect(page).toHaveURL(/\/tools\/?$/);
    await expect(searchInput).toHaveValue('');
    await expect(page.getByText(/Showing 30 of 30 curated AI tools/i)).toBeVisible();

    // Pricing filter: Open Source
    const pricingSelect = page.getByLabel('Filter by pricing model');
    await pricingSelect.selectOption('Open Source');
    await expect(page.getByText(/Showing \d+ of 30 curated AI tools/i)).toBeVisible();
    const openSourceCount = await page.locator('article.atlas-card').count();
    // Only LangGraph, CrewAI, and Ollama are explicitly classified as Open Source.
    // Source Available (n8n) and Open Weights (Meta Llama) are intentionally separate categories.
    expect(openSourceCount).toBe(3);
    await expect(page.getByRole('heading', { name: 'LangGraph' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'CrewAI' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ollama' })).toBeVisible();

    // Direct category URL + Reload + Back/Forward
    await page.goto('/tools/?category=coding-development', { waitUntil: 'networkidle' });
    const categorySelect = page.locator('#category-select');
    await expect(categorySelect).toHaveValue('coding-development');
    const codingCount = await page.locator('article.atlas-card').count();
    expect(codingCount).toBe(2);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(categorySelect).toHaveValue('coding-development');

    await page.goto('/about/', { waitUntil: 'networkidle' });
    await page.goBack({ waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/category=coding-development/);
    await expect(categorySelect).toHaveValue('coding-development');

    await page.goForward({ waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/about\/?$/);
  });

  test('Dark/Light theme persistence across navigation, reload, Back and Forward', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const toggle = page.getByRole('button', { name: /switch to (light|dark) theme/i });

    // Switch Dark -> Light
    await toggle.click();
    await expect(page.locator('html')).toHaveClass(/light/);
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to dark theme');
    await expect(page.locator('.theme-icon-sun')).toBeHidden();
    await expect(page.locator('.theme-icon-moon')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('ai-atlas-theme'))).toBe('light');

    // Persist across navigation to /about/ and reload
    await page.goto('/about/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveClass(/light/);
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
    await expect(page.locator('.theme-icon-moon')).toBeVisible();
    await expect(page.locator('.theme-icon-sun')).toBeHidden();

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveClass(/light/);
    await expect(page.locator('.theme-icon-moon')).toBeVisible();
    await expect(page.locator('.theme-icon-sun')).toBeHidden();

    // Switch Light -> Dark on /about/
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).not.toHaveClass(/light/);
    expect(await page.evaluate(() => localStorage.getItem('ai-atlas-theme'))).toBe('dark');

    // Navigate to /tools/, then Back to /about/ and Back to /
    await page.goto('/tools/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).not.toHaveClass(/light/);

    await page.goBack({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).not.toHaveClass(/light/);
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

    await page.goForward({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).not.toHaveClass(/light/);
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  });
});
