import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

interface Props {
  switchToLightLabel?: string;
  switchToDarkLabel?: string;
}

export default function ThemeToggle({
  switchToLightLabel = 'Switch to light theme',
  switchToDarkLabel = 'Switch to dark theme',
}: Props) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const syncTheme = () => {
      let isLight = document.documentElement.classList.contains('light');
      try {
        const stored = localStorage.getItem('ai-atlas-theme');
        if (stored === 'light' || stored === 'dark') {
          isLight = stored === 'light';
          document.documentElement.classList.toggle('light', isLight);
        }
      } catch {
        // Ignore storage restrictions
      }
      setTheme(isLight ? 'light' : 'dark');
    };

    syncTheme();
    window.addEventListener('pageshow', syncTheme);
    window.addEventListener('storage', syncTheme);
    return () => {
      window.removeEventListener('pageshow', syncTheme);
      window.removeEventListener('storage', syncTheme);
    };
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('light', next === 'light');
    try {
      localStorage.setItem('ai-atlas-theme', next);
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? switchToLightLabel : switchToDarkLabel}
      className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
    >
      <Sun className="theme-icon-sun h-5 w-5" aria-hidden="true" />
      <Moon className="theme-icon-moon h-5 w-5" aria-hidden="true" />
    </button>
  );
}
