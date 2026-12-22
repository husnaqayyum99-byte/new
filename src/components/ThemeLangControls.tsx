import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppLanguage } from '../types/legal.ts';

interface ThemeLangControlsProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  variant?: 'topbar-dark' | 'surface';
}

export function ThemeLangControls({
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  variant = 'surface',
}: ThemeLangControlsProps) {
  const { t } = useTranslation();
  const isTopDark = variant === 'topbar-dark';

  const langOptions: Array<{ id: AppLanguage; label: string; dir?: 'ltr' | 'rtl' }> = [
    { id: 'en', label: 'English', dir: 'ltr' },
    { id: 'ur', label: 'اردو', dir: 'rtl' },
    { id: 'roman', label: 'Roman Urdu', dir: 'ltr' },
  ];

  return (
    <div className="flex shrink-0 items-center gap-2.5">
      {/* Segmented Language Selector */}
      <div
        role="group"
        dir="ltr"
        aria-label={t('common.languageSelector')}
        className={`flex items-center overflow-hidden rounded-md border ${
          isTopDark
            ? 'border-[#335a47] bg-[#0b2419]/60'
            : 'border-[#d5cbb8] bg-[#fffdf8] dark:border-[#2a3f33] dark:bg-[#14211a]'
        }`}
      >
        {langOptions.map((opt) => {
          const active = language === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              dir={opt.dir}
              onClick={() => onChangeLanguage(opt.id)}
              aria-pressed={active}
              className={`whitespace-nowrap px-3 py-1 text-xs font-semibold transition-colors ${
                opt.id === 'ur' ? 'font-[var(--font-urdu)] text-[13px]' : ''
              } ${
                active
                  ? isTopDark
                    ? 'bg-[#c9a76a] text-[#14211a]'
                    : 'bg-[#184230] text-[#fffdf8] dark:bg-[#2b7a57] dark:text-[#fffdf8]'
                  : isTopDark
                    ? 'text-[#f3efe6]/90 hover:bg-white/10 hover:text-white'
                    : 'text-[#1a2620] hover:bg-[#f2ece0] dark:text-[#d8e1db] dark:hover:bg-[#1f3228]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Sun / Moon Pill Theme Toggle */}
      <div
        role="group"
        dir="ltr"
        aria-label={t('common.themeSwitcher')}
        className={`flex items-center rounded-full border p-0.5 ${
          isTopDark
            ? 'border-[#335a47] bg-[#0b2419]/70'
            : 'border-[#d5cbb8] bg-[#fffdf8] dark:border-[#2a3f33] dark:bg-[#14211a]'
        }`}
      >
        <button
          type="button"
          onClick={() => onToggleTheme('light')}
          aria-label={t('common.lightMode')}
          title={t('common.lightMode')}
          className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
            theme === 'light'
              ? isTopDark
                ? 'bg-[#c9a76a]/90 text-[#14211a]'
                : 'bg-[#184230] text-[#f3efe6]'
              : isTopDark
                ? 'text-[#cbd5cf] hover:text-white'
                : 'text-[#536158] hover:text-[#1a2620] dark:text-[#8ca094] dark:hover:text-white'
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onToggleTheme('dark')}
          aria-label={t('common.darkMode')}
          title={t('common.darkMode')}
          className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
            theme === 'dark'
              ? 'bg-[#2b7a57] text-[#fffdf8]'
              : isTopDark
                ? 'text-[#cbd5cf] hover:text-white'
                : 'text-[#536158] hover:text-[#1a2620]'
          }`}
        >
          <Moon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
