import { useMemo, useState } from 'react';
import learningData from '../../data/learningPlatform.json';
import { localizedPath, type Locale } from '../../i18n/config';
import { tools as catalogueTools } from '../../lib/catalog';

interface Props {
  locale: Locale;
}

type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

const LEVEL_ORDER: Record<string, number> = {
  Beginner: 0,
  Intermediate: 1,
  Advanced: 2,
};

const TOOL_SLUG_ALIASES: Record<string, string> = {
  gemini: 'google-gemini',
  huggingface: 'hugging-face',
};

export default function LearningExplorer({ locale }: Props) {
  const isMy = locale === 'my';
  const [level, setLevel] = useState<LevelFilter>('All');

  const orderedPaths = useMemo(
    () => [...learningData.paths].sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]),
    []
  );
  const filteredPaths =
    level === 'All'
      ? orderedPaths
      : orderedPaths.filter((p) => p.level === level);

  return (
    <div className="space-y-14">
      {/* 14 Structured AI Learning Paths */}
      <div>
        <nav aria-label={isMy ? 'သင်ခန်းစာလမ်းညွှန်' : 'Learning page navigation'} className="mb-5 flex flex-wrap gap-2 text-sm">
          <a href="#ai-fundamentals" className="min-h-11 border border-[var(--border-subtle)] px-3 py-2 text-[var(--accent-primary)] hover:border-[var(--accent-primary)]">
            {isMy ? 'အစမှ စတင်ရန်' : 'Start here'}
          </a>
          <a href="#project-labs" className="min-h-11 border border-[var(--border-subtle)] px-3 py-2 text-[var(--text-secondary)] hover:border-[var(--accent-primary)]">
            {isMy ? 'လက်တွေ့ Project များ' : 'Project labs'}
          </a>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-primary)]">
              {isMy ? 'AI လေ့လာရေးလမ်းကြောင်း' : 'AI learning paths'}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {isMy ? 'အဆင့်အလိုက် AI သင်ကြားရေးလမ်းကြောင်း ၁၄ ခု' : '14 Practical AI Learning Pathways'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={isMy ? 'အဆင့်ရွေးချယ်ရန်' : 'Filter by difficulty level'}>
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as LevelFilter[]).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                aria-pressed={level === lv}
                className={`min-h-9 border px-3 py-1.5 font-mono text-xs transition-colors ${
                  level === lv
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-elevated)] font-bold text-[var(--text-primary)] underline decoration-[var(--accent-primary)] underline-offset-4'
                    : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {filteredPaths.map((path, idx) => (
            <article key={path.id} id={path.id} className="atlas-panel scroll-mt-24 flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-[var(--accent-primary)]">
                    {String(idx + 1).padStart(2, '0')} · {path.level}
                  </span>
                  <span className="text-[var(--text-secondary)]">{path.duration}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[var(--text-primary)]">
                  {isMy ? path.titleMy : path.title}
                </h3>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  <strong>{isMy ? 'ကြိုတင်လိုအပ်ချက်:' : 'Prerequisites:'}</strong>{' '}
                  {isMy ? path.prerequisitesMy : path.prerequisites}
                </p>

                <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-[var(--text-primary)]">
                  {(isMy ? path.lessonsMy : path.lessons).map((lesson) => (
                    <li key={lesson}>{lesson}</li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)] space-y-1.5">
                  <p>
                    <strong className="text-[var(--text-primary)]">{isMy ? 'လက်တွေ့လေ့ကျင့်ခန်း:' : 'Exercise:'}</strong>{' '}
                    {isMy ? path.exerciseMy : path.exercise}
                  </p>
                  <p>
                    <strong className="text-[var(--text-primary)]">{isMy ? 'ပရောဂျက်:' : 'Project:'}</strong>{' '}
                    {isMy ? path.capstoneProjectMy : path.capstoneProject}
                  </p>
                  <p>
                    <strong className="text-[var(--status-free)]">{isMy ? 'ခန့်မှန်းကုန်ကျစရိတ်:' : 'Est. Cost:'}</strong>{' '}
                    {isMy ? path.estimatedCostMy : path.estimatedCost} ·{' '}
                    <span>{isMy ? path.freeAlternativesMy : path.freeAlternatives}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-3 text-xs">
                <div className="flex flex-wrap gap-3">
                  {path.officialDocs.map((doc) => (
                    <a
                      key={doc.url}
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-8 text-[var(--accent-primary)] hover:underline"
                    >
                      {doc.label} ↗
                    </a>
                  ))}
                </div>
                <div>
                  <p className="mb-1.5 font-semibold text-[var(--text-secondary)]">
                    {isMy ? 'သက်ဆိုင်ရာ ကိရိယာများ' : 'Related directory tools'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {path.recommendedTools.map((slug) => {
                      const catalogueSlug = TOOL_SLUG_ALIASES[slug] ?? slug;
                      const tool = catalogueTools.find((item) => item.slug === catalogueSlug);
                      return tool ? (
                        <a
                          key={slug}
                          href={localizedPath('/tools/' + tool.slug + '/', locale)}
                          className="min-h-9 border border-[var(--border-subtle)] px-2.5 py-1.5 text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                        >
                          {tool.name}
                        </a>
                      ) : (
                        <span key={slug} className="min-h-9 border border-dashed border-[var(--border-subtle)] px-2.5 py-1.5 text-[var(--text-secondary)]">
                          {slug}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* 9 Practical Project Laboratory Guides */}
      <div id="project-labs">
        <div className="border-b border-[var(--border-subtle)] pb-5">
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-secondary)]">
            {isMy ? 'လက်တွေ့ Project လမ်းညွှန်များ' : 'Practical project guides'}
          </p>
          <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {isMy ? 'လက်တွေ့တည်ဆောက်ရေး Project Laboratory (၉ ခု)' : 'Practical Implementation Laboratory'}
          </h2>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {learningData.labs.map((lab) => (
            <article key={lab.id} className="atlas-panel flex flex-col justify-between p-5">
              <div>
                <span className="font-mono text-[11px] text-[var(--accent-secondary)]">{lab.difficulty}</span>
                <h3 className="mt-1.5 text-base font-bold text-[var(--text-primary)]">
                  {isMy ? lab.titleMy : lab.title}
                </h3>
                <p className="mt-2 border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-[11px] text-[var(--accent-primary)]">
                  {lab.architecture}
                </p>
                <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                  <strong>{isMy ? 'လိုအပ်ချက်:' : 'Requirements:'}</strong>{' '}
                  {isMy ? lab.requirementsMy : lab.requirements}
                </p>
                <ol className="mt-3 list-decimal space-y-1 pl-4 text-xs text-[var(--text-primary)]">
                  {(isMy ? lab.stepsMy : lab.steps).map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <pre tabIndex={0} className="mt-3 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-[11px] text-[var(--text-primary)]">
                  <code>{lab.codeSnippet}</code>
                </pre>
              </div>

              <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-[11px]">
                <p className="text-[var(--accent-crimson)]">
                  <strong>{isMy ? 'လုံခြုံရေး:' : 'Security:'}</strong> {isMy ? lab.securityMy : lab.security}
                </p>
                <p className="font-mono text-[var(--status-free)]">
                  $0: {lab.costs.zero} | Budget: {lab.costs.budget} | Pro: {lab.costs.pro}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
