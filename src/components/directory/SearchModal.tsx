import { useEffect, useMemo, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import type { AITool, Category } from '../../lib/types';
import { localizedPath, type Locale } from '../../i18n/config';
import { UI_STRINGS } from '../../i18n/ui';
import { MY_CATEGORIES, MY_TOOLS } from '../../i18n/content-my';

interface Props {
  tools: AITool[];
  categories: Category[];
  locale?: Locale;
}

function norm(value: string): string {
  return value.normalize('NFC').toLowerCase();
}

export default function SearchModal({ tools, categories, locale = 'en' }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [shortcutHint, setShortcutHint] = useState('Ctrl K');
  const t = UI_STRINGS[locale].searchModal;
  const pricingLabels = UI_STRINGS[locale].directory.pricingLabels;

  useEffect(() => {
    const userAgentNavigator = navigator as Navigator & { userAgentData?: { platform?: string } };
    const platform = userAgentNavigator.userAgentData?.platform ?? navigator.userAgent;
    setShortcutHint(/Mac|iPhone|iPad|iPod/i.test(platform) ? '⌘ K' : 'Ctrl K');
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categoryMap = useMemo(
    () =>
      new Map(
        categories.map((c) => [
          c.id,
          locale === 'my' && MY_CATEGORIES[c.id] ? MY_CATEGORIES[c.id].shortName : c.shortName,
        ])
      ),
    [categories, locale]
  );

  const enCategoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const results = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return tools.filter((item) => item.featured).slice(0, 6);
    return tools
      .filter((item) => {
        const enCat = norm(enCategoryMap.get(item.category) ?? '');
        const myCat = norm(MY_CATEGORIES[item.category]?.name ?? '');
        const myPricing = norm(UI_STRINGS.my.directory.pricingLabels[item.pricingTier] ?? '');
        const myCopy = MY_TOOLS[item.slug];
        return (
          norm(item.name).includes(q) ||
          norm(item.developer).includes(q) ||
          norm(item.tagline).includes(q) ||
          norm(item.pricingTier).includes(q) ||
          myPricing.includes(q) ||
          enCat.includes(q) ||
          myCat.includes(q) ||
          item.capabilities.some((c) => norm(c).includes(q)) ||
          (myCopy &&
            (norm(myCopy.tagline).includes(q) ||
              norm(myCopy.summary).includes(q) ||
              myCopy.capabilities.some((c) => norm(c).includes(q))))
        );
      })
      .slice(0, 8);
  }, [query, tools, enCategoryMap]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 sm:h-11 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 sm:px-3 text-sm text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">{t.triggerText}</span>
        <kbd aria-hidden="true" className="hidden rounded border border-[var(--border-subtle)] px-1.5 py-0.5 text-[11px] md:inline">
          {shortcutHint}
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.dialogAria}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.placeholder}
                className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.closeAria}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                {query.trim() ? `${t.matchesPrefix} (${results.length})` : t.featuredHeading}
              </p>
              {results.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-[var(--text-secondary)]">
                  {t.emptyMessage}
                </p>
              ) : (
                <ul className="space-y-1">
                  {results.map((tool) => (
                    <li key={tool.slug}>
                      <a
                        href={localizedPath(`/tools/${tool.slug}`, locale)}
                        className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-[var(--bg-elevated)]"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[var(--text-primary)]">{tool.name}</span>
                            <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--accent-primary)]">
                              {categoryMap.get(tool.category)}
                            </span>
                            <span className="text-xs text-[var(--status-free)]">
                              {pricingLabels[tool.pricingTier] ?? tool.pricingTier}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                            {locale === 'my' && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].tagline : tool.tagline}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
