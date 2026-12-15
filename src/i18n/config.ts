export type Locale = 'en' | 'my';

export const DEFAULT_LOCALE: Locale = 'en';
export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'my'] as const;

export const LOCALE_META: Record<
  Locale,
  { htmlLang: string; hreflang: string; nativeLabel: string; shortLabel: string }
> = {
  en: {
    htmlLang: 'en',
    hreflang: 'en',
    nativeLabel: 'English',
    shortLabel: 'EN',
  },
  my: {
    htmlLang: 'my-MM',
    hreflang: 'my-MM',
    nativeLabel: 'မြန်မာ',
    shortLabel: 'မြန်မာ',
  },
};

export function stripLocalePrefix(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (clean === '/my' || clean === '/my/') return '/';
  if (clean.startsWith('/my/')) return clean.slice(3);
  return clean;
}

export function localizedPath(path: string, locale: Locale): string {
  const normalized = stripLocalePrefix(path);
  if (locale === 'en') return normalized;
  return normalized === '/' ? '/my/' : `/my${normalized}`;
}

export function getLocaleFromPathname(pathname: string): Locale {
  return pathname === '/my' || pathname.startsWith('/my/') ? 'my' : 'en';
}
