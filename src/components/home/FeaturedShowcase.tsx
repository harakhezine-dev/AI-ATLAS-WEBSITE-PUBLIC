import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Scale } from 'lucide-react';
import type { AITool, Category } from '../../lib/types';
import { localizedPath, type Locale } from '../../i18n/config';
import { UI_STRINGS } from '../../i18n/ui';
import { MY_CATEGORIES, MY_TOOLS } from '../../i18n/content-my';

interface Props {
  tools: AITool[];
  categories: Category[];
  locale: Locale;
}

export default function FeaturedShowcase({ tools, categories, locale }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const t = UI_STRINGS[locale];
  const featured = tools.filter((item) => item.featured).slice(0, 6);
  const active = featured[activeIndex] ?? featured[0];

  const getCategoryName = (id: string) => {
    if (locale === 'my' && MY_CATEGORIES[id]) return MY_CATEGORIES[id].name;
    return categories.find((c) => c.id === id)?.name ?? id;
  };

  const getToolTagline = (tool: AITool) =>
    locale === 'my' && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].tagline : tool.tagline;

  const getToolSummary = (tool: AITool) =>
    locale === 'my' && MY_TOOLS[tool.slug] ? MY_TOOLS[tool.slug].summary : tool.summary;

  const step = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + featured.length) % featured.length);
  };

  if (!active) return null;

  return (
    <div className="space-y-6">
      {/* Spotlight Glass Card */}
      <div className="atlas-glass relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] p-6 sm:p-8 lg:p-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-3 py-1 font-semibold text-[var(--accent-primary)]">
                {getCategoryName(active.category)}
              </span>
              <span className="rounded-full bg-[var(--bg-elevated)] px-3 py-1 font-mono text-[var(--status-free)]">
                {t.directory.pricingLabels[active.pricingTier] ?? active.pricingTier}
              </span>
              <span className="font-mono text-[var(--text-secondary)]">
                0{activeIndex + 1} / 0{featured.length}
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-bold text-[var(--text-primary)] sm:text-4xl">
              {active.name}
            </h3>
            <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
              {t.directory.byDeveloper} {active.developer}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
              {getToolSummary(active)}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={localizedPath(`/tools/${active.slug}`, locale)}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-slate-950 hover:opacity-95 sm:text-sm"
              >
                {t.home.inspectTool} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`${localizedPath('/compare/', locale)}?tools=${active.slug},${active.slug === 'google-gemini' ? 'claude' : 'google-gemini'}`}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] sm:text-sm"
              >
                <Scale className="h-4 w-4" aria-hidden="true" />
                {t.home.compareTool}
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 lg:col-span-4 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="flex flex-wrap gap-1.5 lg:justify-end">
              {active.platforms.slice(0, 5).map((plat) => (
                <span
                  key={plat}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--text-secondary)]"
                >
                  {plat}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={t.home.prevSlide}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={t.home.nextSlide}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Selector Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((tool, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={tool.slug}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-pressed={isCurrent}
              className={`atlas-card flex flex-col justify-between rounded-2xl p-5 text-left ${
                isCurrent ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]/40' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-[var(--text-primary)]">{tool.name}</span>
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--status-free)]">
                    {t.directory.pricingLabels[tool.pricingTier] ?? tool.pricingTier}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {t.directory.byDeveloper} {tool.developer}
                </p>
                <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {getToolTagline(tool)}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
