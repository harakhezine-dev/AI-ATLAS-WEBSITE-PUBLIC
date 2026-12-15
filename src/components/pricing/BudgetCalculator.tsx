import { useMemo, useState } from 'react';
import pricingData from '../../data/pricing.json';
import type { Locale } from '../../i18n/config';
import { calculateRouteComparison, calculateSelectedWorkload } from '../../lib/pricing-calculator.js';

interface Props {
  locale: Locale;
}

type CurrencyKey = 'USD' | 'SGD' | 'EUR' | 'MMK';

interface ModelRecord {
  id: string;
  provider: string;
  sku: string;
  product: string;
  planName: string;
  planNameMy: string;
  category: string;
  apiInputPer1M: number;
  apiOutputPer1M: number;
  officialPricingUrl: string;
  effectiveDate: string | null;
  effectiveDateNote: { en: string; my: string };
  lastVerifiedAt: string;
  verificationStatus: string;
  scheduledPriceChange?: {
    effectiveDate: string;
    apiInputPer1M: number;
    apiOutputPer1M: number;
    noteEn: string;
    noteMy: string;
  };
}

const SELECTABLE_MODELS: ModelRecord[] = pricingData.records
  .filter((rec) => rec.category === 'local_open_source' || rec.category === 'api_usage')
  .map((rec) => ({
    id: rec.id,
    provider: rec.provider,
    sku: rec.sku,
    product: rec.product,
    planName: rec.planName,
    planNameMy: rec.planNameMy,
    category: rec.category,
    apiInputPer1M: rec.apiInputPer1M ?? 0,
    apiOutputPer1M: rec.apiOutputPer1M ?? 0,
    officialPricingUrl: rec.officialPricingUrl,
    effectiveDate: rec.effectiveDate,
    effectiveDateNote: rec.effectiveDateNote,
    lastVerifiedAt: rec.lastVerifiedAt,
    verificationStatus: rec.verificationStatus,
    scheduledPriceChange: rec.scheduledPriceChange,
  }));

const ASSUMPTIONS = pricingData.calculatorAssumptions;

function findRecordById(id: string): ModelRecord {
  return SELECTABLE_MODELS.find((r) => r.id === id) ?? SELECTABLE_MODELS[0];
}

export default function BudgetCalculator({ locale }: Props) {
  const isMy = locale === 'my';

  const [monthlyTasks, setMonthlyTasks] = useState(500);
  const [avgInputTokens, setAvgInputTokens] = useState(1500);
  const [avgOutputTokens, setAvgOutputTokens] = useState(600);
  const [selectedModelId, setSelectedModelId] = useState<string>('ollama-local-open-weight');
  const [agentRuns, setAgentRuns] = useState(100);
  const [mediaGens, setMediaGens] = useState(20);
  const [searchCalls, setSearchCalls] = useState(200);
  const [hostingMonthly, setHostingMonthly] = useState(0);
  const [storageMonthly, setStorageMonthly] = useState(0);
  const [automationMonthly, setAutomationMonthly] = useState(0);
  const [enableCaching, setEnableCaching] = useState(true);
  const [currency, setCurrency] = useState<CurrencyKey>('USD');

  const selectedModel = useMemo(() => findRecordById(selectedModelId), [selectedModelId]);
  const fxRate = pricingData.referenceFxRates.rates[currency] ?? 1;

  const fmt = (usd: number) => {
    const val = usd * fxRate;
    if (currency === 'MMK') {
      return `${Math.round(val).toLocaleString()} MMK`;
    }
    const sym = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : 'S$';
    return `${sym}${val.toFixed(2)}`;
  };

  const calc = useMemo(() => {
    const totalInputTokens =
      monthlyTasks * avgInputTokens + agentRuns * avgInputTokens * ASSUMPTIONS.agentInputTurnMultiplier;
    const totalOutputTokens =
      monthlyTasks * avgOutputTokens + agentRuns * avgOutputTokens * ASSUMPTIONS.agentOutputTurnMultiplier;
    const mediaCost = mediaGens * ASSUMPTIONS.indicativeMediaUnitUsd;
    const searchCost = (searchCalls / 1000) * ASSUMPTIONS.indicativeSearchPer1kUsd;

    const selectedCosts = calculateSelectedWorkload({
      totalInputTokens,
      totalOutputTokens,
      apiInputPer1M: selectedModel.apiInputPer1M,
      apiOutputPer1M: selectedModel.apiOutputPer1M,
      mediaCost,
      searchCost,
      hostingMonthly,
      storageMonthly,
      automationMonthly,
      enableCaching,
      promptCacheInputMultiplier: ASSUMPTIONS.promptCacheInputMultiplier,
    });

    // Fixed comparison routes use current verified API SKUs from pricing.json.
    const budgetSku = findRecordById('openai-gpt-6-luna-api');
    const proSku = findRecordById('anthropic-claude-sonnet-5-5-api');
    const routes = calculateRouteComparison({
      totalInputTokens,
      totalOutputTokens,
      mediaCost,
      searchCost,
      hostingMonthly,
      storageMonthly,
      automationMonthly,
      budgetSku,
      proSku,
      assumptions: ASSUMPTIONS,
    });

    return {
      totalInputTokens,
      totalOutputTokens,
      ...selectedCosts,
      mediaCost,
      searchCost,
      ...routes,
      budgetSkuLabel: budgetSku.sku,
      proSkuLabel: proSku.sku,
      budgetVerificationStatus: budgetSku.verificationStatus,
      proVerificationStatus: proSku.verificationStatus,
    };
  }, [
    monthlyTasks,
    avgInputTokens,
    avgOutputTokens,
    selectedModel,
    agentRuns,
    mediaGens,
    searchCalls,
    hostingMonthly,
    storageMonthly,
    automationMonthly,
    enableCaching,
  ]);

  const isVerifiedOfficial = selectedModel.verificationStatus === 'Verified Official';

  return (
    <div id="budget-calculator" className="atlas-panel p-5 sm:p-8" data-testid="budget-calculator">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            {isMy ? 'INTERACTIVE AI BUDGET CALCULATOR // SKU-DRIVEN' : 'INTERACTIVE AI BUDGET CALCULATOR // SKU-DRIVEN'}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
            {isMy ? 'လစဉ်နှင့် နှစ်စဉ် AI ကုန်ကျစရိတ် တွက်ချက်စက်' : 'Model Your Monthly & Annual AI Spend'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="calc-currency" className="font-mono text-xs text-[var(--text-secondary)]">
            {isMy ? 'ငွေကြေး:' : 'Currency:'}
          </label>
          <select
            id="calc-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as CurrencyKey)}
            className="min-h-10 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
          >
            <option value="USD">USD ($ — Reference)</option>
            <option value="SGD">SGD (S$ — Static Ref)</option>
            <option value="EUR">EUR (€ — Static Ref)</option>
            <option value="MMK">MMK (Static Ref)</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Inputs */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-tasks" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy ? 'လစဉ် Task အရေအတွက်' : 'Monthly Task Volume'}
              </label>
              <input
                id="calc-tasks"
                type="number"
                min={0}
                max={1000000}
                value={monthlyTasks}
                onChange={(e) => setMonthlyTasks(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="calc-agents" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy
                  ? `လစဉ် Agent Execution (${ASSUMPTIONS.agentInputTurnMultiplier}x input turns)`
                  : `Monthly Agent Executions (${ASSUMPTIONS.agentInputTurnMultiplier}x input / ${ASSUMPTIONS.agentOutputTurnMultiplier}x output)`}
              </label>
              <input
                id="calc-agents"
                type="number"
                min={0}
                max={500000}
                value={agentRuns}
                onChange={(e) => setAgentRuns(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="calc-in-tok" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy ? 'ပျမ်းမျှ Input Tokens / Task' : 'Avg Input Tokens / Task'}
              </label>
              <input
                id="calc-in-tok"
                type="number"
                min={0}
                max={200000}
                step={100}
                value={avgInputTokens}
                onChange={(e) => setAvgInputTokens(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="calc-out-tok" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy ? 'ပျမ်းမျှ Output Tokens / Task' : 'Avg Output Tokens / Task'}
              </label>
              <input
                id="calc-out-tok"
                type="number"
                min={0}
                max={50000}
                step={100}
                value={avgOutputTokens}
                onChange={(e) => setAvgOutputTokens(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="calc-tier" className="block text-xs font-medium text-[var(--text-secondary)]">
              {isMy ? 'တိကျသော Provider & Model SKU ရွေးချယ်ရန် (pricing.json မှ တိုက်ရိုက်)' : 'Exact Provider & Model SKU (Direct from pricing.json)'}
            </label>
            <select
              id="calc-tier"
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {SELECTABLE_MODELS.map((rec) => (
                <option key={rec.id} value={rec.id}>
                  {rec.provider} · {rec.sku} — ${rec.apiInputPer1M.toFixed(2)} in / ${rec.apiOutputPer1M.toFixed(2)} out per 1M ({rec.verificationStatus})
                </option>
              ))}
            </select>

            {/* Selected SKU Provenance Strip */}
            <div
              className="mt-2 flex flex-wrap items-center justify-between gap-2 border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-[11px]"
              data-testid="calc-sku-meta"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  {selectedModel.provider} / {selectedModel.sku}
                </span>
                <span
                  className={
                    isVerifiedOfficial
                      ? 'border border-[var(--status-free)]/50 bg-[var(--status-free)]/10 px-1.5 py-0.5 text-[var(--status-free)]'
                      : 'border border-amber-400/60 bg-amber-500/15 px-1.5 py-0.5 text-amber-300'
                  }
                  data-testid="calc-sku-status"
                >
                  {selectedModel.verificationStatus}
                </span>
                <span className="text-[var(--text-secondary)]">
                  {selectedModel.effectiveDate
                    ? (isMy ? 'စတင်သက်ရောက်သည့်ရက်:' : 'Effective:') + ' ' + selectedModel.effectiveDate
                    : (isMy ? selectedModel.effectiveDateNote.my : selectedModel.effectiveDateNote.en)} · {isVerifiedOfficial ? (isMy ? 'အတည်ပြုရက်:' : 'Verified:') + ' ' + selectedModel.lastVerifiedAt : (isMy ? 'ဈေးနှုန်း အတည်မပြုရသေး' : 'Price not yet verified')}
                </span>
              </div>
              {selectedModel.scheduledPriceChange && (
                <p className="mt-2 w-full border-l-2 border-[var(--status-pending)] px-2 py-1 text-[11px] leading-relaxed text-[var(--status-pending)]">
                  {isMy ? selectedModel.scheduledPriceChange.noteMy : selectedModel.scheduledPriceChange.noteEn}
                </p>
              )}
              <a
                href={selectedModel.officialPricingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-primary)] hover:underline"
              >
                {isMy ? 'တရားဝင်စာမျက်နှာ ↗' : 'Official Pricing ↗'}
              </a>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="calc-media" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy
                  ? `ပုံ/ဗီဒီယို ($${ASSUMPTIONS.indicativeMediaUnitUsd.toFixed(2)}/ခု ခန့်မှန်း)`
                  : `Image/Video Gens ($${ASSUMPTIONS.indicativeMediaUnitUsd.toFixed(2)} est.)`}
              </label>
              <input
                id="calc-media"
                type="number"
                min={0}
                value={mediaGens}
                onChange={(e) => setMediaGens(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="calc-search" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy
                  ? `Search API ($${ASSUMPTIONS.indicativeSearchPer1kUsd.toFixed(0)}/1k ခန့်မှန်း)`
                  : `Search API ($${ASSUMPTIONS.indicativeSearchPer1kUsd.toFixed(0)}/1k est.)`}
              </label>
              <input
                id="calc-search"
                type="number"
                min={0}
                value={searchCalls}
                onChange={(e) => setSearchCalls(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="calc-hosting" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy ? 'Hosting ($/လ)' : 'Hosting ($/mo)'}
              </label>
              <select
                id="calc-hosting"
                value={hostingMonthly}
                onChange={(e) => setHostingMonthly(Number(e.target.value))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
              >
                <option value={0}>$0 Cloudflare Pages Free</option>
                <option value={5}>$5 Workers Paid</option>
                <option value={20}>$20 Pro Cloud</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-storage" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy ? 'Storage / Vector DB ($/လ)' : 'Storage / Vector DB ($/mo)'}
              </label>
              <input
                id="calc-storage"
                type="number"
                min={0}
                value={storageMonthly}
                onChange={(e) => setStorageMonthly(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label htmlFor="calc-auto" className="block text-xs font-medium text-[var(--text-secondary)]">
                {isMy ? 'Automation Infra ($/လ)' : 'Automation Infra ($/mo)'}
              </label>
              <input
                id="calc-auto"
                type="number"
                min={0}
                value={automationMonthly}
                onChange={(e) => setAutomationMonthly(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1.5 min-h-10 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={enableCaching}
              onChange={(e) => setEnableCaching(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-primary)]"
            />
            <span>
              {isMy
                ? `Prompt Caching ဖွင့်ထားသည် (Input multiplier ${ASSUMPTIONS.promptCacheInputMultiplier}x — ခန့်မှန်းချက်)`
                : `Enable Prompt Caching (${Math.round((1 - ASSUMPTIONS.promptCacheInputMultiplier) * 100)}% assumed blended input savings)`}
            </span>
          </label>
        </div>

        {/* Live Output Panel */}
        <div className="flex flex-col justify-between border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-5 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              {isMy ? 'ခန့်မှန်းကုန်ကျစရိတ် ရလဒ်' : 'ESTIMATED WORKLOAD COST'}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-4 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{isMy ? 'လစဉ် ခန့်မှန်း' : 'Estimated Monthly'}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)]" data-testid="calc-monthly-output">
                  {fmt(calc.selectedMonthly)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--text-secondary)]">{isMy ? 'နှစ်စဉ် ခန့်မှန်း' : 'Estimated Annual'}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[var(--accent-primary)]" data-testid="calc-annual-output">
                  {fmt(calc.selectedAnnual)}
                </p>
              </div>
            </div>

            {/* Breakdown */}
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">{isMy ? 'စုစုပေါင်း Input Tokens' : 'Total Input Tokens'}</dt>
                <dd className="font-mono">{(calc.totalInputTokens / 1_000_000).toFixed(2)}M</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">{isMy ? 'စုစုပေါင်း Output Tokens' : 'Total Output Tokens'}</dt>
                <dd className="font-mono">{(calc.totalOutputTokens / 1_000_000).toFixed(2)}M</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">{isMy ? 'API Token ကုန်ကျစရိတ်' : 'Token API Cost'}</dt>
                <dd className="font-mono">{fmt(calc.tokenCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">{isMy ? 'ပုံ/ဗီဒီယို + Search API' : 'Media + Search API (Est.)'}</dt>
                <dd className="font-mono">{fmt(calc.mediaCost + calc.searchCost)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">{isMy ? 'Hosting / Storage / Automation' : 'Hosting / Storage / Infra'}</dt>
                <dd className="font-mono">{fmt(calc.infraCost)}</dd>
              </div>
            </dl>

            {/* 3-Route Comparison */}
            <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                {isMy ? 'လမ်းကြောင်း ၃ ခု နှိုင်းယှဉ်ချက် (လစဉ်)' : '3-Route Monthly Comparison'}
              </p>
              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex items-center justify-between border border-[var(--status-free)]/40 bg-[var(--status-free)]/10 px-3 py-2">
                  <span>{isMy ? 'Route A — $0 ဆော့ဖ်ဝဲ (Ollama)' : 'Route A — Zero Software (Ollama)'}</span>
                  <span className="font-mono font-bold text-[var(--status-free)]">{fmt(calc.routeZeroMonthly)}*</span>
                </div>
                <div className="flex items-center justify-between border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-3 py-2">
                  <span>Route B — OpenAI {calc.budgetSkuLabel}</span>
                  <span data-testid="route-budget-cost" className="font-mono font-bold text-[var(--accent-primary)]">{fmt(calc.routeBudgetMonthly)}</span>
                </div>
                <div className="flex items-center justify-between border border-[var(--border-subtle)] px-3 py-2">
                  <span>{'Route C — $' + ASSUMPTIONS.proSeatMonthlyUsd + ' Seat + Anthropic ' + calc.proSkuLabel + ' + $' + ASSUMPTIONS.proHostingFloorUsd + ' hosting floor'}</span>
                  <span data-testid="route-pro-cost" className="font-mono font-bold">{fmt(calc.routeProMonthly)}</span>
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                {isMy
                  ? 'Route C တွင် Seat ကုန်ကျစရိတ်အပြင် Hosting အတွက် အနည်းဆုံး ' + ASSUMPTIONS.proHostingFloorUsd + ' USD ပါဝင်သည်။ သင်ရွေးထားသော Hosting ပမာဏ ပိုများပါက ထိုပမာဏကို အသုံးပြုမည်။'
                  : 'Route C includes a minimum hosting allowance of $' + ASSUMPTIONS.proHostingFloorUsd + '/month in addition to the seat. When your selected hosting amount is higher, that higher amount is used.'}
              </p>
              {calc.budgetVerificationStatus !== 'Verified Official' || calc.proVerificationStatus !== 'Verified Official' ? (
                <p className="mt-2 border-l-2 border-[var(--status-pending)] px-3 py-2 text-[11px] leading-relaxed text-[var(--status-pending)]">
                  {isMy
                    ? 'Route B/C တွင် Manual Review Required အခြေအနေရှိသော API ဈေးနှုန်းမှတ်တမ်းများ ပါဝင်နိုင်သည်။ ဤရလဒ်သည် နောက်ဆုံးမှတ်တမ်းတင်ထားသော ဈေးနှုန်းအပေါ် အခြေခံသည့် ခန့်မှန်းချက်ဖြစ်ပြီး လက်ရှိ vendor quote အဖြစ် အတည်ပြုထားခြင်း မဟုတ်ပါ။'
                    : 'Route B/C can include API price records marked Manual Review Required. These are scenario estimates based on the last recorded prices, not confirmed current vendor quotes.'}
                </p>
              ) : null}
            </div>
          </div>
          <div className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-secondary)]">
            <p>{isMy ? ASSUMPTIONS.noteMy : ASSUMPTIONS.noteEn}</p>
            <p>* {isMy ? pricingData.fxDisclaimer.my : pricingData.fxDisclaimer.en}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
