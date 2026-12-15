import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 740 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

for (const vp of VIEWPORTS) {
  test(`Responsive layout & zero horizontal overflow at ${vp.width}px`, async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));

    await page.setViewportSize(vp);
    const response = await page.goto('/', { waitUntil: 'networkidle' });
    expect(response?.status(), `Homepage HTTP status at ${vp.width}px`).toBe(200);

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    if (overflow > 1) {
      const offenders = await page.evaluate(() => {
        const viewportWidth = document.documentElement.clientWidth;
        return [...document.querySelectorAll('body *')]
          .map((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            return {
              tag: element.tagName.toLowerCase(),
              id: (element as HTMLElement).id,
              className: typeof (element as HTMLElement).className === 'string' ? (element as HTMLElement).className.slice(0, 140) : '',
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
              overflowX: style.overflowX,
            };
          })
          .filter((item) => item.right > viewportWidth + 1 || item.left < -1)
          .sort((a, b) => b.right - a.right)
          .slice(0, 20);
      });
      console.error(`Horizontal overflow diagnostics at ${vp.width}px: ${JSON.stringify(offenders)}`);
    }
    expect(overflow, `Horizontal overflow at ${vp.width}px`).toBeLessThanOrEqual(1);

    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('#hero-search')).toBeVisible();
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();

    await page.screenshot({
      path: testInfo.outputPath(`home-${vp.width}px-dark.png`),
      fullPage: true,
    });

    // Verify Light theme readability as well at representative mobile/desktop widths
    if (vp.width === 390 || vp.width === 1280) {
      await page.getByRole('button', { name: /switch to light theme/i }).click();
      await expect(page.locator('html')).toHaveClass(/light/);
      await page.screenshot({
        path: testInfo.outputPath(`home-${vp.width}px-light.png`),
        fullPage: false,
      });
    }

    // Verify Directory & About at key mobile and desktop widths
    if (vp.width === 360 || vp.width === 768 || vp.width === 1280) {
      for (const route of ['/tools/', '/about/']) {
        const routeResponse = await page.goto(route, { waitUntil: 'networkidle' });
        expect(routeResponse?.status(), `${route} HTTP status at ${vp.width}px`).toBe(200);
        const routeOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(routeOverflow, `Overflow on ${route} at ${vp.width}px`).toBeLessThanOrEqual(1);
        await expect(page.locator('h1')).toBeVisible();
      }
    }

    expect(consoleErrors, `Console errors at ${vp.width}px`).toEqual([]);
  });
}
