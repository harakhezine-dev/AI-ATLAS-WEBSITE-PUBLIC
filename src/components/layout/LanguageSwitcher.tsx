import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { localizedPath, type Locale } from '../../i18n/config';

interface Props {
  locale: Locale;
  currentPath: string;
  ariaLabel: string;
  switchToEnLabel: string;
  switchToMyLabel: string;
}

export default function LanguageSwitcher({
  locale,
  currentPath,
  ariaLabel,
  switchToEnLabel,
  switchToMyLabel,
}: Props) {
  const [search, setSearch] = useState('');

  useEffect(() => {
    const syncSearch = () => setSearch(window.location.search || '');
    syncSearch();
    window.addEventListener('popstate', syncSearch);
    window.addEventListener('pageshow', syncSearch);
    window.addEventListener('atlas:urlchange', syncSearch);
    return () => {
      window.removeEventListener('popstate', syncSearch);
      window.removeEventListener('pageshow', syncSearch);
      window.removeEventListener('atlas:urlchange', syncSearch);
    };
  }, []);

  const enHref = `${localizedPath(currentPath, 'en')}${search}`;
  const myHref = `${localizedPath(currentPath, 'my')}${search}`;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex h-10 sm:h-11 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs font-semibold"
    >
      <Globe className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-[var(--text-secondary)] sm:inline" aria-hidden="true" />
      <a
        href={enHref}
        hrefLang="en"
        aria-current={locale === 'en' ? 'page' : undefined}
        className={`inline-flex h-8 items-center rounded-md px-1.5 sm:px-2.5 transition-colors ${
          locale === 'en'
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-bold underline decoration-[var(--accent-primary)] underline-offset-4'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        EN<span className="sr-only"> — {switchToEnLabel}</span>
      </a>
      <a
        href={myHref}
        hrefLang="my-MM"
        lang="my-MM"
        aria-current={locale === 'my' ? 'page' : undefined}
        className={`inline-flex h-9 items-center rounded-lg px-2.5 transition-colors ${
          locale === 'my'
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-bold underline decoration-[var(--accent-primary)] underline-offset-4'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        မြန်မာ<span className="sr-only"> — {switchToMyLabel}</span>
      </a>
    </div>
  );
}
