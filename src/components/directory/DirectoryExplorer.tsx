import { useEffect, useMemo, useState } from 'react';
import { Scale, Search, SlidersHorizontal, X } from 'lucide-react';
import type { AITool, Category, PricingTier } from '../../lib/types';
import { localizedPath, type Locale } from '../../i18n/config';
import { UI_STRINGS } from '../../i18n/ui';
import { MY_CATEGORIES, MY_TOOLS } from '../../i18n/content-my';
import burmeseBenchmarks from '../../data/burmese-benchmarks.json';

interface Props {
  tools: AITool[];
  categories: Category[];
  locale?: Locale;
}

const PRICING_OPTIONS: Array<'All' | PricingTier> = ['All', 'Open Source', 'Open Weights', 'Source Available', 'Freemium', 'Paid', 'Free', 'Enterprise'];
const VERIFICATION_OPTIONS = ['All', 'Verified Official', 'Pending Verification'] as const;
type VerificationFilter = (typeof VERIFICATION_OPTIONS)[number];
type SortOrder = 'featured' | 'name-asc' | 'name-desc';

function norm(value: string): string {
  return value.normalize('NFC').toLowerCase();
}

export default function DirectoryExplorer({ tools, categories, locale = 'en' }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPricing, setSelectedPricing] = useState<'All' | PricingTier>('All');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedVerification, setSelectedVerification] = useState<VerificationFilter>('All');
  const [benchmarkOnly, setBenchmarkOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const benchmarkSlugs = useMemo(
    () => new Set(burmeseBenchmarks.paper.results.map((result) => result.toolSlug)),
    []
  );
  const platformOptions = useMemo(
    () => [...new Set(tools.flatMap((tool) => tool.platforms))].sort((a, b) => a.localeCompare(b)),
    [tools]
  );
  const t = UI_STRINGS[locale].directory;

  const updateUrlParams = (
    nextQ: string,
    nextCat: string,
    nextPricing: 'All' | PricingTier,
    nextPlatform: string,
    nextVerification: VerificationFilter,
    nextBenchmarkOnly: boolean,
    nextSortOrder: SortOrder,
    historyMode: 'push' | 'replace' = 'push'
  ) => {
    const params = new URLSearchParams(window.location.search);
    if (nextQ.trim()) params.set('q', nextQ.trim());
    else params.delete('q');

    if (nextCat !== 'all') params.set('category', nextCat);
    else params.delete('category');

    if (nextPricing !== 'All') params.set('pricing', nextPricing);
    else params.delete('pricing');

    if (nextPlatform !== 'All') params.set('platform', nextPlatform);
    else params.delete('platform');

    if (nextVerification !== 'All') params.set('verification', nextVerification);
    else params.delete('verification');

    if (nextBenchmarkOnly) params.set('burmeseResearch', '1');
    else params.delete('burmeseResearch');

    if (nextSortOrder !== 'featured') params.set('sort', nextSortOrder);
    else params.delete('sort');

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;

    if (nextUrl !== currentUrl) {
      if (historyMode === 'push') {
        window.history.pushState({ q: nextQ.trim(), category: nextCat, pricing: nextPricing, platform: nextPlatform, verification: nextVerification, burmeseResearch: nextBenchmarkOnly, sort: nextSortOrder }, '', nextUrl);
      } else {
        window.history.replaceState({ q: nextQ.trim(), category: nextCat, pricing: nextPricing, platform: nextPlatform, verification: nextVerification, burmeseResearch: nextBenchmarkOnly, sort: nextSortOrder }, '', nextUrl);
      }
      window.dispatchEvent(new Event('atlas:urlchange'));
    }
  };

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      const q = (params.get('q') ?? '').trim();
      const pricing = params.get('pricing') as PricingTier | null;
      const platform = params.get('platform');
      const verification = params.get('verification') as VerificationFilter | null;
      const sort = params.get('sort') as SortOrder | null;
      setSelectedCategory(cat && categories.some((c) => c.id === cat) ? cat : 'all');
      setSearch(q);
      setSelectedPricing(pricing && PRICING_OPTIONS.includes(pricing) ? pricing : 'All');
      setSelectedPlatform(platform && platformOptions.includes(platform) ? platform : 'All');
      setSelectedVerification(verification && VERIFICATION_OPTIONS.includes(verification) ? verification : 'All');
      setBenchmarkOnly(params.get('burmeseResearch') === '1');
      setSortOrder(sort && ['featured', 'name-asc', 'name-desc'].includes(sort) ? sort : 'featured');
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('pageshow', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('pageshow', syncFromUrl);
    };
  }, [categories, platformOptions]);

  const categoryNameMap = useMemo(
    () =>
      new Map(
        categories.map((c) => [
          c.id,
          locale === 'my' && MY_CATEGORIES[c.id] ? MY_CATEGORIES[c.id].name : c.name,
        ])
      ),
    [categories, locale]
  );

  const enCategoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = norm(search.trim());
    const result = tools.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedPricing !== 'All' && item.pricingTier !== selectedPricing) return false;
      if (selectedPlatform !== 'All' && !item.platforms.includes(selectedPlatform)) return false;
      if (selectedVerification !== 'All' && item.verificationStatus !== selectedVerification) return false;
      if (benchmarkOnly && !benchmarkSlugs.has(item.slug)) return false;
      if (!q) return true;
      const myCopy = MY_TOOLS[item.slug];
      const enCat = norm(enCategoryMap.get(item.category) ?? '');
      const myCat = norm(MY_CATEGORIES[item.category]?.name ?? '');
      const myPricing = norm(UI_STRINGS.my.directory.pricingLabels[item.pricingTier] ?? '');
      return (
        norm(item.name).includes(q) ||
        norm(item.developer).includes(q) ||
        norm(item.tagline).includes(q) ||
        norm(item.summary).includes(q) ||
        norm(item.pricingTier).includes(q) ||
        myPricing.includes(q) ||
        enCat.includes(q) ||
        myCat.includes(q) ||
        item.capabilities.some((c) => norm(c).includes(q)) ||
        item.useCases.some((u) => norm(u).includes(q)) ||
        (myCopy &&
          (norm(myCopy.tagline).includes(q) ||
            norm(myCopy.summary).includes(q) ||
            norm(myCopy.pricingSummary).includes(q) ||
            myCopy.capabilities.some((c) => norm(c).includes(q)) ||
            myCopy.useCases.some((u) => norm(u).includes(q))))
      );
    });
    return result.sort((a, b) => {
      if (sortOrder === 'name-asc') return a.name.localeCompare(b.name);
      if (sortOrder === 'name-desc') return b.name.localeCompare(a.name);
      return Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name);
    });
  }, [tools, search, selectedCategory, selectedPricing, selectedPlatform, selectedVerification, benchmarkOnly, benchmarkSlugs, sortOrder, enCategoryMap]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                const next = e.target.value;
                const mode = !search.trim() && next.trim() ? 'push' : 'replace';
                setSearch(next);
                updateUrlParams(next, selectedCategory, selectedPricing, selectedPlatform, selectedVerification, benchmarkOnly, sortOrder, mode);
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchAria}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] sm:text-sm"
            />
          </div>

          <div className="lg:col-span-4">
            <label htmlFor="category-select" className="sr-only">{t.categoryLabel}</label>
            <select
              id="category-select"
              value={selectedCategory}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedCategory(next);
                updateUrlParams(search, next, selectedPricing, selectedPlatform, selectedVerification, benchmarkOnly, sortOrder, 'push');
              }}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] sm:text-sm"
            >
              <option value="all">{t.allCategoriesPrefix} ({tools.length})</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {categoryNameMap.get(cat.id)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 lg:col-span-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
            <select
              aria-label={t.pricingAria}
              value={selectedPricing}
              onChange={(e) => {
                const next = e.target.value as 'All' | PricingTier;
                setSelectedPricing(next);
                updateUrlParams(search, selectedCategory, next, selectedPlatform, selectedVerification, benchmarkOnly, sortOrder, 'push');
              }}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-base text-[var(--text-primary)] sm:text-sm"
            >
              {PRICING_OPTIONS.map((tier) => (
                <option key={tier} value={tier}>
                  {t.pricingLabels[tier] ?? tier}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--text-secondary)]">{locale === 'my' ? 'ပလက်ဖောင်း' : 'Platform'}</span>
            <select
              value={selectedPlatform}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedPlatform(next);
                updateUrlParams(search, selectedCategory, selectedPricing, next, selectedVerification, benchmarkOnly, sortOrder, 'push');
              }}
              className="h-11 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] sm:text-sm"
            >
              <option value="All">{locale === 'my' ? 'ပလက်ဖောင်းအားလုံး' : 'All platforms'}</option>
              {platformOptions.map((platform) => <option key={platform} value={platform}>{platform}</option>)}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--text-secondary)]">{locale === 'my' ? 'စိစစ်မှုအခြေအနေ' : 'Verification status'}</span>
            <select
              value={selectedVerification}
              onChange={(e) => {
                const next = e.target.value as VerificationFilter;
                setSelectedVerification(next);
                updateUrlParams(search, selectedCategory, selectedPricing, selectedPlatform, next, benchmarkOnly, sortOrder, 'push');
              }}
              className="h-11 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] sm:text-sm"
            >
              <option value="All">{locale === 'my' ? 'အခြေအနေအားလုံး' : 'All statuses'}</option>
              <option value="Verified Official">{locale === 'my' ? 'တရားဝင်အတည်ပြုပြီး' : 'Verified official'}</option>
              <option value="Pending Verification">{locale === 'my' ? 'စိစစ်ရန်ကျန်' : 'Pending verification'}</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs text-[var(--text-secondary)]">{locale === 'my' ? 'စီစဉ်ပုံ' : 'Sort by'}</span>
            <select
              value={sortOrder}
              onChange={(e) => {
                const next = e.target.value as SortOrder;
                setSortOrder(next);
                updateUrlParams(search, selectedCategory, selectedPricing, selectedPlatform, selectedVerification, benchmarkOnly, next, 'push');
              }}
              className="h-11 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-base text-[var(--text-primary)] sm:text-sm"
            >
              <option value="featured">{locale === 'my' ? 'အကြံပြုအစဉ်' : 'Featured first'}</option>
              <option value="name-asc">{locale === 'my' ? 'အမည် (A–Z)' : 'Name (A–Z)'}</option>
              <option value="name-desc">{locale === 'my' ? 'အမည် (Z–A)' : 'Name (Z–A)'}</option>
            </select>
          </label>

          <label className="flex min-h-11 items-center gap-2 border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={benchmarkOnly}
              onChange={(e) => {
                const next = e.target.checked;
                setBenchmarkOnly(next);
                updateUrlParams(search, selectedCategory, selectedPricing, selectedPlatform, selectedVerification, next, sortOrder, 'push');
              }}
              className="h-4 w-4 accent-[var(--accent-primary)]"
            />
            <span>{locale === 'my' ? 'ထုတ်ပြန်ထားသော မြန်မာစာ research ရလဒ်ရှိ' : 'Has published Burmese research result'}</span>
          </label>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
          {locale === 'my'
            ? 'ဤ filter သည် ထုတ်ပြန်ထားသော research တွင် model-version ရလဒ်ချိတ်ဆက်ထားမှုကိုသာ ပြသည်။ Product တစ်ခုလုံး၏ မြန်မာဘာသာ support အာမခံချက် မဟုတ်ပါ။'
            : 'This filter indicates a linked model-version result in published research. It is not a certification of Burmese support across the full product.'}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]" role="status" aria-live="polite">
          <span>
            {locale === 'my' ? (
              <>
                {t.showingPrefix} {tools.length} {t.showingMiddle}{' '}
                <strong className="text-[var(--text-primary)]">{filtered.length}</strong> {t.showingSuffix}
              </>
            ) : (
              <>
                {t.showingPrefix} <strong className="text-[var(--text-primary)]">{filtered.length}</strong>{' '}
                {t.showingMiddle} {tools.length} {t.showingSuffix}
              </>
            )}
          </span>
          {(search || selectedCategory !== 'all' || selectedPricing !== 'All' || selectedPlatform !== 'All' || selectedVerification !== 'All' || benchmarkOnly || sortOrder !== 'featured') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setSelectedPricing('All');
                setSelectedPlatform('All');
                setSelectedVerification('All');
                setBenchmarkOnly(false);
                setSortOrder('featured');
                updateUrlParams('', 'all', 'All', 'All', 'All', false, 'featured', 'push');
              }}
              className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" /> {t.resetFilters}
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-base font-medium text-[var(--text-primary)]">{t.emptyTitle}</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.emptySubtitle}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => {
            const isSelected = compareSlugs.includes(tool.slug);
            const tagline =
              locale === 'my' && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].tagline : tool.tagline;
            return (
              <article key={tool.slug} data-testid="tool-card" className="atlas-card flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-medium text-[var(--accent-primary)]">
                        {categoryNameMap.get(tool.category)}
                      </span>
                      <h2 className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                        <a
                          href={localizedPath('/tools/' + tool.slug + '/', locale)}
                          className="hover:text-[var(--accent-primary)]"
                        >
                          {tool.name}
                        </a>
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {t.byDeveloper} {tool.developer}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]" role="group" aria-label={tool.verificationStatus}>
                        {tool.verificationStatus === 'Verified Official' ? (
                          <span className="atlas-status-verified">● {locale === 'my' ? 'အတည်ပြုပြီး' : 'Verified'}</span>
                        ) : (
                          <span className="atlas-status-pending">◷ {locale === 'my' ? 'စစ်ဆေးရန်ကျန်' : 'Pending verification'}</span>
                        )}
                        {tool.verificationStatus === 'Verified Official' && (
                          <time dateTime={tool.verifiedAt} className="text-[var(--text-secondary)]">{tool.verifiedAt}</time>
                        )}
                      </div>
                    </div>
                    <span className="ml-auto max-w-full min-w-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--status-free)] whitespace-normal break-words text-right">
                      {t.pricingLabels[tool.pricingTier] ?? tool.pricingTier}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {tagline}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {tool.platforms.slice(0, 4).map((p) => (
                      <span
                        key={p}
                        className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
                  <button
                    type="button"
                    onClick={() => toggleCompare(tool.slug)}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium ${
                      isSelected
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSelected ? t.selected : t.compare}
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={localizedPath('/tools/' + tool.slug + '/', locale)}
                      className="inline-flex min-h-11 items-center rounded-xl bg-[var(--bg-elevated)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                    >
                      {t.details}
                    </a>
                    
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {compareSlugs.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-[var(--accent-primary)] bg-[var(--bg-surface)] px-4 py-3 shadow-2xl">
          <div className="text-sm">
            <span className="font-semibold text-[var(--text-primary)]">
              {compareSlugs.length}/4 {t.compareBarSelected}
            </span>
            <span className="ml-2 hidden text-xs text-[var(--text-secondary)] sm:inline">
              {t.compareBarHint}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareSlugs([])}
              className="min-h-11 rounded-xl px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {t.clear}
            </button>
            <a
              href={`${localizedPath('/compare/', locale)}?tools=${compareSlugs.join(',')}`}
              className="inline-flex h-10 items-center rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-[var(--accent-contrast)]"
            >
              {t.compareNow}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
