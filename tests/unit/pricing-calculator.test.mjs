import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRouteComparison, calculateSelectedWorkload } from '../../src/lib/pricing-calculator.js';

const closeTo = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);

const assumptions = {
  promptCacheInputMultiplier: 0.6,
  proSeatMonthlyUsd: 20,
  proHostingFloorUsd: 20,
};
const defaults = {
  totalInputTokens: 1_350_000,
  totalOutputTokens: 420_000,
  mediaCost: 0.8,
  searchCost: 1,
  hostingMonthly: 0,
  storageMonthly: 0,
  automationMonthly: 0,
};

test('selected model estimate applies the explicit blended cache assumption', () => {
  const result = calculateSelectedWorkload({
    ...defaults,
    apiInputPer1M: 0.1,
    apiOutputPer1M: 0.5,
    enableCaching: true,
    promptCacheInputMultiplier: assumptions.promptCacheInputMultiplier,
  });
  closeTo(result.tokenCost, 0.291);
  assert.equal(result.infraCost, 0);
  closeTo(result.selectedMonthly, 2.091);
  closeTo(result.selectedAnnual, 25.092);
});

test('disabling caching removes the blended input-token saving', () => {
  const cached = calculateSelectedWorkload({
    ...defaults, apiInputPer1M: 0.1, apiOutputPer1M: 0.5,
    enableCaching: true, promptCacheInputMultiplier: 0.6,
  });
  const uncached = calculateSelectedWorkload({
    ...defaults, apiInputPer1M: 0.1, apiOutputPer1M: 0.5,
    enableCaching: false, promptCacheInputMultiplier: 0.6,
  });
  closeTo(uncached.tokenCost - cached.tokenCost, 0.054);
});

test('Route A, B and C use the verified catalogue SKUs and explicit hosting floor', () => {
  const result = calculateRouteComparison({
    ...defaults,
    budgetSku: { apiInputPer1M: 0.1, apiOutputPer1M: 0.5 },
    proSku: { apiInputPer1M: 2, apiOutputPer1M: 10 },
    assumptions,
  });
  assert.equal(result.routeZeroMonthly, 0);
  closeTo(result.routeBudgetMonthly, 2.091);
  closeTo(result.routeProMonthly, 47.62);
});

test('Route C uses a user-selected hosting amount when it exceeds the minimum floor', () => {
  const result = calculateRouteComparison({
    ...defaults,
    hostingMonthly: 45,
    budgetSku: { apiInputPer1M: 0.1, apiOutputPer1M: 0.5 },
    proSku: { apiInputPer1M: 2, apiOutputPer1M: 10 },
    assumptions,
  });
  closeTo(result.routeBudgetMonthly, 47.091);
  closeTo(result.routeProMonthly, 72.62);
});
