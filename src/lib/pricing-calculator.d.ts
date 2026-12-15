export interface PricingFormulaModel {
  apiInputPer1M: number;
  apiOutputPer1M: number;
}

export interface PricingFormulaAssumptions {
  promptCacheInputMultiplier: number;
  proSeatMonthlyUsd: number;
  proHostingFloorUsd: number;
}

export interface SelectedWorkloadInput {
  totalInputTokens: number;
  totalOutputTokens: number;
  apiInputPer1M: number;
  apiOutputPer1M: number;
  mediaCost: number;
  searchCost: number;
  hostingMonthly: number;
  storageMonthly: number;
  automationMonthly: number;
  enableCaching: boolean;
  promptCacheInputMultiplier: number;
}

export interface RouteComparisonInput {
  totalInputTokens: number;
  totalOutputTokens: number;
  mediaCost: number;
  searchCost: number;
  hostingMonthly: number;
  storageMonthly: number;
  automationMonthly: number;
  budgetSku: PricingFormulaModel;
  proSku: PricingFormulaModel;
  assumptions: PricingFormulaAssumptions;
}

export function calculateSelectedWorkload(input: SelectedWorkloadInput): {
  tokenCost: number;
  infraCost: number;
  selectedMonthly: number;
  selectedAnnual: number;
};

export function calculateRouteComparison(input: RouteComparisonInput): {
  routeZeroMonthly: number;
  routeBudgetMonthly: number;
  routeProMonthly: number;
};
