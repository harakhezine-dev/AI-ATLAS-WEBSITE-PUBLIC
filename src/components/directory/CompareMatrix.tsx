import { useEffect, useMemo, useState } from 'react';
import { Copy, Download, ExternalLink, Plus, X } from 'lucide-react';
import type { AITool, Category } from '../../lib/types';
import { localizedPath, type Locale } from '../../i18n/config';
import { UI_STRINGS } from '../../i18n/ui';
import { MY_CATEGORIES, MY_TOOLS } from '../../i18n/content-my';
import burmeseBenchmarks from '../../data/burmese-benchmarks.json';

interface Props {
  tools: AITool[];
  categories: Category[];
  locale?: Locale;
}
interface CompareRow {
  key: string;
  label: string;
  values: string[];
}

const DEFAULT_SLUGS = ['google-gemini', 'chatgpt', 'claude'];

function csvCell(value: string): string {
  return '"' + value.replace(/"/g, '""') + '"';
}

export default function CompareMatrix({ tools, categories, locale = 'en' }: Props) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(DEFAULT_SLUGS);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [actionStatus, setActionStatus] = useState('');
  const t = UI_STRINGS[locale].compare;
  const pricingLabels = UI_STRINGS[locale].directory.pricingLabels;
  const isMy = locale === 'my';

  const syncUrlTools = (slugs: string[], historyMode: 'push' | 'replace' = 'push') => {
    const params = new URLSearchParams(window.location.search);
    params.set('tools', slugs.join(','));
    const nextUrl = window.location.pathname + '?' + params.toString();
    const currentUrl = window.location.pathname + window.location.search;
    if (nextUrl !== currentUrl) {
      if (historyMode === 'push') {
        window.history.pushState({ tools: slugs }, '', nextUrl);
      } else {
        window.history.replaceState({ tools: slugs }, '', nextUrl);
      }
      window.dispatchEvent(new Event('atlas:urlchange'));
    }
  };

  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('tools');
      if (raw) {
        const valid = raw.split(',').map((slug) => slug.trim())
          .filter((slug) => tools.some((item) => item.slug === slug)).slice(0, 4);
        if (valid.length >= 2) {
          setSelectedSlugs(valid);
          return;
        }
      }
      setSelectedSlugs(DEFAULT_SLUGS);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('pageshow', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('pageshow', syncFromUrl);
    };
  }, [tools]);

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [
      category.id,
      isMy && MY_CATEGORIES[category.id] ? MY_CATEGORIES[category.id].shortName : category.shortName,
    ])),
    [categories, isMy]
  );

  const selectedTools = useMemo(
    () => selectedSlugs.map((slug) => tools.find((item) => item.slug === slug)).filter(Boolean) as AITool[],
    [selectedSlugs, tools]
  );

  const availableToAdd = useMemo(
    () => tools.filter((item) => !selectedSlugs.includes(item.slug)),
    [tools, selectedSlugs]
  );

  const benchmarkMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const result of burmeseBenchmarks.paper.results) {
      if (!result.toolSlug) continue;
      const current = map.get(result.toolSlug) ?? [];
      current.push(result.model + ': ' + result.score.toFixed(2));
      map.set(result.toolSlug, current);
    }
    return map;
  }, []);

  const pricingLabel = (tier: string) => pricingLabels[tier] ?? tier;
  const pricingSummary = (tool: AITool) =>
    isMy && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].pricingSummary : tool.pricingSummary;
  const strengths = (tool: AITool) =>
    isMy && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].strengths : tool.strengths;
  const limitations = (tool: AITool) =>
    isMy && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].limitations : tool.limitations;

  const rows = useMemo<CompareRow[]>(() => [
    {
      key: 'category',
      label: t.category,
      values: selectedTools.map((tool) => categoryMap.get(tool.category) ?? tool.category),
    },
    {
      key: 'pricing',
      label: t.pricingTier,
      values: selectedTools.map((tool) => pricingLabel(tool.pricingTier) + ' — ' + pricingSummary(tool)),
    },
    {
      key: 'platforms',
      label: t.platforms,
      values: selectedTools.map((tool) => tool.platforms.join(', ')),
    },
    {
      key: 'api',
      label: isMy ? 'API စာရင်းဝင်မှု' : 'API platform listed',
      values: selectedTools.map((tool) => tool.platforms.includes('API')
        ? (isMy ? 'စာရင်းဝင်ထားသည်' : 'Listed')
        : (isMy ? 'စာရင်းမဝင်ထားပါ' : 'Not listed')),
    },
    {
      key: 'verification',
      label: isMy ? 'အတည်ပြုမှုအခြေအနေ' : 'Verification status',
      values: selectedTools.map((tool) => tool.verificationStatus === 'Verified Official'
        ? (isMy ? 'အတည်ပြုပြီး' : 'Verified Official') + ' · ' + tool.verifiedAt
        : (isMy ? 'စိစစ်ရန်ကျန်ရှိ' : 'Pending Verification')),
    },
    {
      key: 'burmese-research',
      label: isMy ? 'ထုတ်ပြန်ထားသော မြန်မာစာ research ရလဒ်' : 'Published Burmese research result',
      values: selectedTools.map((tool) => benchmarkMap.get(tool.slug)?.join('; ')
        ?? (isMy ? 'ချိတ်ဆက်ထားသော ရလဒ်မရှိသေးပါ' : 'No linked result in this dataset')),
    },
    {
      key: 'strengths',
      label: t.keyStrengths,
      values: selectedTools.map((tool) => strengths(tool).join('; ')),
    },
    {
      key: 'limitations',
      label: t.limitations,
      values: selectedTools.map((tool) => limitations(tool).join('; ')),
    },
  ], [selectedTools, categoryMap, t, isMy, benchmarkMap]);

  const visibleRows = useMemo(
    () => differencesOnly ? rows.filter((row) => new Set(row.values).size > 1) : rows,
    [rows, differencesOnly]
  );

  const addTool = (slug: string) => {
    if (!slug || selectedSlugs.length >= 4 || selectedSlugs.includes(slug)) return;
    const next = [...selectedSlugs, slug];
    setSelectedSlugs(next);
    syncUrlTools(next, 'push');
  };

  const removeTool = (slug: string) => {
    if (selectedSlugs.length <= 2) return;
    const next = selectedSlugs.filter((item) => item !== slug);
    setSelectedSlugs(next);
    syncUrlTools(next, 'push');
  };

  const copyComparisonLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setActionStatus(isMy ? 'နှိုင်းယှဉ်လင့်ခ်ကို ကူးယူပြီးပါပြီ' : 'Comparison link copied');
    } catch {
      setActionStatus(isMy ? 'ကူးယူ၍မရပါ။ Browser address bar မှ လင့်ခ်ကို ကူးယူပါ။' : 'Clipboard unavailable. Copy the address-bar URL instead.');
    }
  };

  const exportCsv = () => {
    const header = [isMy ? 'အချက်အလက်' : 'Attribute', ...selectedTools.map((tool) => tool.name)];
    const data = visibleRows.map((row) => [row.label, ...row.values]);
    const csv = [header, ...data].map((line) => line.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'ai-atlas-comparison.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setActionStatus(isMy ? 'CSV ဖိုင် ထုတ်ယူပြီးပါပြီ' : 'CSV export started');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {selectedTools.map((tool) => (
            <span key={tool.slug} className="inline-flex min-h-10 items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)]">
              {tool.name}
              {selectedTools.length > 2 && (
                <button type="button" onClick={() => removeTool(tool.slug)}
                  aria-label={t.removePrefix + ' ' + tool.name}
                  className="flex h-7 w-7 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-primary)]">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </span>
          ))}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {selectedTools.length < 4 && (
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
              <Plus className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <select aria-label={t.addToolAria} defaultValue=""
                onChange={(event) => { addTool(event.target.value); event.target.value = ''; }}
                className="h-11 min-w-0 flex-1 border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] sm:w-auto">
                <option value="" disabled>{t.addToolPlaceholder}</option>
                {availableToAdd.map((item) => (
                  <option key={item.slug} value={item.slug}>{item.name} ({pricingLabel(item.pricingTier)})</option>
                ))}
              </select>
            </div>
          )}
          <button type="button" onClick={() => void copyComparisonLink()} className="inline-flex min-h-11 items-center gap-2 border border-[var(--border-subtle)] px-3 text-xs text-[var(--text-primary)] hover:border-[var(--accent-primary)]">
            <Copy className="h-3.5 w-3.5" aria-hidden="true" /> {isMy ? 'လင့်ခ်ကူးရန်' : 'Copy link'}
          </button>
          <button type="button" onClick={exportCsv} className="inline-flex min-h-11 items-center gap-2 border border-[var(--border-subtle)] px-3 text-xs text-[var(--text-primary)] hover:border-[var(--accent-primary)]">
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> CSV
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex min-h-11 items-center gap-2 text-sm text-[var(--text-primary)]">
          <input type="checkbox" checked={differencesOnly}
            onChange={(event) => setDifferencesOnly(event.target.checked)}
            className="h-4 w-4 accent-[var(--accent-primary)]" />
          {isMy ? 'ကွာခြားချက်များကိုသာ ပြရန်' : 'Show differences only'}
        </label>
        <p className="text-xs text-[var(--text-secondary)]">
          {isMy
            ? 'မြန်မာစာ result သည် ထုတ်ပြန်ထားသော model-version research ဖြစ်ပြီး app support rating မဟုတ်ပါ။'
            : 'Burmese results refer to published model-version research, not a product support rating.'}
        </p>
      </div>

      <p role="status" aria-live="polite" className="min-h-5 text-xs text-[var(--text-secondary)]">{actionStatus}</p>

      {visibleRows.length === 0 ? (
        <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
          {isMy ? 'ရွေးထားသော ကိရိယာများတွင် ကွာခြားချက် မတွေ့ရပါ။' : 'No differences were found in the displayed attributes.'}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:block">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                  <th className="sticky left-0 w-44 bg-[var(--bg-elevated)] p-4 text-xs font-semibold text-[var(--text-secondary)]">{t.attribute}</th>
                  {selectedTools.map((tool) => (
                    <th key={tool.slug} className="p-4">
                      <a href={localizedPath('/tools/' + tool.slug + '/', locale)} className="text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]">{tool.name}</a>
                      <div className="text-xs font-normal text-[var(--text-secondary)]">{tool.developer}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {visibleRows.map((row) => (
                  <tr key={row.key}>
                    <th scope="row" className="sticky left-0 bg-[var(--bg-surface)] p-4 text-xs font-semibold text-[var(--text-secondary)]">{row.label}</th>
                    {row.values.map((value, index) => (
                      <td key={selectedTools[index]?.slug ?? index} className="whitespace-pre-wrap p-4 text-xs leading-relaxed text-[var(--text-primary)]">{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 md:hidden">
            {selectedTools.map((tool, index) => (
              <article key={tool.slug} className="border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <a href={localizedPath('/tools/' + tool.slug + '/', locale)} className="font-semibold text-[var(--text-primary)]">{tool.name}</a>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">{tool.developer}</p>
                    </div>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">0{index + 1}</span>
                  </div>
                </header>
                <dl className="divide-y divide-[var(--border-subtle)]">
                  {visibleRows.map((row) => (
                    <div key={row.key} className="grid grid-cols-1 gap-1 px-4 py-3">
                      <dt className="text-xs font-semibold text-[var(--text-secondary)]">{row.label}</dt>
                      <dd className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--text-primary)]">{row.values[index]}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-3 border-t border-[var(--border-subtle)] pt-4">
        {selectedTools.map((tool) => (
          <a key={tool.slug} href={tool.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-xs text-[var(--accent-primary)] hover:underline">
            {isMy ? tool.name + ' တရားဝင်ဝဘ်ဆိုက်' : tool.name + ' official site'}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}
