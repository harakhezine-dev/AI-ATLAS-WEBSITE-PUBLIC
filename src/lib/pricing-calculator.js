export function calculateSelectedWorkload({
  totalInputTokens,
  totalOutputTokens,
  apiInputPer1M,
  apiOutputPer1M,
  mediaCost,
  searchCost,
  hostingMonthly,
  storageMonthly,
  automationMonthly,
  enableCaching,
  promptCacheInputMultiplier,
}) {
  const cacheFactor = enableCaching ? promptCacheInputMultiplier : 1;
  const tokenCost =
    (totalInputTokens / 1_000_000) * apiInputPer1M * cacheFactor +
    (totalOutputTokens / 1_000_000) * apiOutputPer1M;
  const infraCost = hostingMonthly + storageMonthly + automationMonthly;
  const selectedMonthly = tokenCost + mediaCost + searchCost + infraCost;

  return {
    tokenCost,
    infraCost,
    selectedMonthly,
    selectedAnnual: selectedMonthly * 12,
  };
}

export function calculateRouteComparison({
  totalInputTokens,
  totalOutputTokens,
  mediaCost,
  searchCost,
  hostingMonthly,
  storageMonthly,
  automationMonthly,
  budgetSku,
  proSku,
  assumptions,
}) {
  const cachedInputMultiplier = assumptions.promptCacheInputMultiplier;
  const routeZeroMonthly = 0;
  const routeBudgetMonthly =
    (totalInputTokens / 1_000_000) * budgetSku.apiInputPer1M * cachedInputMultiplier +
    (totalOutputTokens / 1_000_000) * budgetSku.apiOutputPer1M +
    mediaCost +
    searchCost +
    hostingMonthly;
  const routeProMonthly =
    assumptions.proSeatMonthlyUsd +
    (totalInputTokens / 1_000_000) * proSku.apiInputPer1M * cachedInputMultiplier +
    (totalOutputTokens / 1_000_000) * proSku.apiOutputPer1M +
    mediaCost +
    searchCost +
    Math.max(hostingMonthly, assumptions.proHostingFloorUsd) +
    storageMonthly +
    automationMonthly;

  return { routeZeroMonthly, routeBudgetMonthly, routeProMonthly };
}
