import { test, expect } from '@playwright/test';

async function measureSessionWindowCLS(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    (window as any).__clsEntries = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as any[]) {
        if (!entry.hadRecentInput) {
          (window as any).__clsEntries.push({
            value: entry.value,
            startTime: entry.startTime,
            sources: (entry.sources || []).map((s: any) => {
              const node = s.node as HTMLElement | null;
              if (!node) return 'unknown';
              const id = node.id ? `#${node.id}` : '';
              const classes = typeof node.className === 'string' && node.className.trim()
                ? `.${node.className.trim().split(/\s+/).join('.')}`
                : '';
              return `${node.tagName.toLowerCase()}${id}${classes}`;
            }),
          });
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(500);

  return page.evaluate(() => {
    const entries: Array<{ value: number; startTime: number; sources: string[] }> =
      (window as any).__clsEntries || [];
    // W3C CLS session window calculation (max 1s gap, max 5s total window)
    let maxSessionValue = 0;
    let sessionValue = 0;
    let firstTs = 0;
    let prevTs = 0;
    for (const e of entries) {
      if (sessionValue > 0 && e.startTime - prevTs < 1000 && e.startTime - firstTs < 5000) {
        sessionValue += e.value;
      } else {
        sessionValue = e.value;
        firstTs = e.startTime;
      }
      prevTs = e.startTime;
      if (sessionValue > maxSessionValue) maxSessionValue = sessionValue;
    }
    return { cls: Number(maxSessionValue.toFixed(4)), entries };
  });
}

test('3x Cold-Load Mobile CLS (390x844) and Desktop CLS (1280x800) below 0.10', async ({ browser }) => {
  const mobileRuns: number[] = [];

  for (let i = 1; i <= 3; i++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const result = await measureSessionWindowCLS(page);
    mobileRuns.push(result.cls);
    console.log(`Mobile CLS Run ${i}: ${result.cls} (entries: ${JSON.stringify(result.entries)})`);
    expect(result.cls, `Mobile CLS Run ${i}`).toBeLessThan(0.1);
    await context.close();
  }

  const sorted = [...mobileRuns].sort((a, b) => a - b);
  const median = sorted[1];
  console.log(`Mobile CLS Median: ${median} (runs: ${mobileRuns.join(', ')})`);
  expect(median).toBeLessThan(0.1);

  const desktopCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const desktopPage = await desktopCtx.newPage();
  const desktopResult = await measureSessionWindowCLS(desktopPage);
  console.log(`Desktop CLS: ${desktopResult.cls}`);
  expect(desktopResult.cls).toBeLessThan(0.1);
  await desktopCtx.close();
});
