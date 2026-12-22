import type { User } from 'firebase/auth';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, X } from 'lucide-react';
import type { AppLanguage } from '../types/legal.ts';
import { BrandLogo } from './BrandLogo.tsx';
import { ThemeLangControls } from './ThemeLangControls.tsx';

export type PageRoute =
  | 'home'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'verify-email'
  | 'public-analysis'
  | 'dashboard'
  | 'chat'
  | 'documents'
  | 'voice'
  | 'settings';

interface HeaderProps {
  currentRoute: PageRoute;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  user: User | null;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  showUtilityBar?: boolean;
}

export function Header({
  currentRoute,
  language,
  onChangeLanguage,
  theme,
  onToggleTheme,
  user,
  onNavigate,
  showUtilityBar = false,
}: HeaderProps) {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (route: PageRoute, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-30 w-full">
      {/* Top Utility Bar (shown on Homepage matching screenshot) */}
      {showUtilityBar && (
        <div className="bg-[#0e2e20] text-[#f3efe6] dark:bg-[#08100c]">
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 py-2 sm:px-8">
            <p className="text-xs font-medium tracking-wide text-[#f3efe6]/90">
              {t('header.utilityText')}
            </p>
            <ThemeLangControls
              language={language}
              onChangeLanguage={onChangeLanguage}
              theme={theme}
              onToggleTheme={onToggleTheme}
              variant="topbar-dark"
            />
          </div>
        </div>
      )}

      {/* Main Public Navbar */}
      <div className="border-b border-[#e3dac8] bg-[#fffdf8] dark:border-[#1e2f26] dark:bg-[#0e1a14]">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
          {/* Left: Emblem + Wordmark + Subtitle */}
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="flex shrink-0 items-center gap-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#184230]"
          >
            <BrandLogo className="h-10 w-10 border border-[#e3dac8] dark:border-[#2a3f33]" />
            <div className="flex flex-col leading-tight">
              <span className="whitespace-nowrap text-[17px] font-bold tracking-tight text-[#1a2620] dark:text-[#f3efe6]">
                {t('brand')}
              </span>
              <span className="whitespace-nowrap text-[11px] font-medium text-[#536158] dark:text-[#9eb0a5]">
                {t('header.subtitle')}
              </span>
            </div>
          </button>

          {/* Right: Desktop Nav Links + Controls + Start Now Button */}
          <nav className="hidden items-center gap-6 md:flex">
            {!showUtilityBar && (
              <ThemeLangControls
                language={language}
                onChangeLanguage={onChangeLanguage}
                theme={theme}
                onToggleTheme={onToggleTheme}
                variant="surface"
              />
            )}

            <button
              type="button"
              onClick={() => handleLink('home', 'how-it-works')}
              className="whitespace-nowrap text-sm font-semibold text-[#1a2620] transition-colors hover:text-[#184230] dark:text-[#e6ece8] dark:hover:text-[#c9a76a]"
            >
              {t('header.howItWorks')}
            </button>
            <button
              type="button"
              onClick={() => handleLink('home', 'about-apna-wakeel')}
              className="whitespace-nowrap text-sm font-semibold text-[#1a2620] transition-colors hover:text-[#184230] dark:text-[#e6ece8] dark:hover:text-[#c9a76a]"
            >
              {t('header.about')}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => handleLink('dashboard')}
                className="whitespace-nowrap text-sm font-semibold text-[#1a2620] transition-colors hover:text-[#184230] dark:text-[#e6ece8] dark:hover:text-[#c9a76a]"
              >
                {t('header.dashboard')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleLink('login')}
                className={`whitespace-nowrap text-sm font-semibold transition-colors hover:text-[#184230] dark:hover:text-[#c9a76a] ${
                  currentRoute === 'login'
                    ? 'text-[#184230] underline underline-offset-4 dark:text-[#c9a76a]'
                    : 'text-[#1a2620] dark:text-[#e6ece8]'
                }`}
              >
                {t('header.logIn')}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleLink(user ? 'chat' : 'public-analysis')}
              className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-md bg-[#184230] px-5 text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#133627] dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
            >
              {t('header.startNow')}
            </button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={t('common.toggleMenu')}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#e3dac8] text-[#1a2620] md:hidden dark:border-[#24362c] dark:text-[#f3efe6]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#e3dac8] bg-[#fffdf8] px-5 py-4 md:hidden dark:border-[#1e2f26] dark:bg-[#0e1a14]">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleLink('home', 'how-it-works')}
                className="py-1.5 text-start text-sm font-semibold text-[#1a2620] dark:text-[#e6ece8]"
              >
                {t('header.howItWorks')}
              </button>
              <button
                type="button"
                onClick={() => handleLink('home', 'about-apna-wakeel')}
                className="py-1.5 text-start text-sm font-semibold text-[#1a2620] dark:text-[#e6ece8]"
              >
                {t('header.about')}
              </button>
              <button
                type="button"
                onClick={() => handleLink(user ? 'dashboard' : 'login')}
                className="py-1.5 text-start text-sm font-semibold text-[#1a2620] dark:text-[#e6ece8]"
              >
                {user ? t('header.dashboard') : t('header.logIn')}
              </button>
              <button
                type="button"
                onClick={() => handleLink(user ? 'chat' : 'public-analysis')}
                className="mt-1 inline-flex h-10 items-center justify-center rounded-md bg-[#184230] px-5 text-sm font-semibold text-[#fffdf8] dark:bg-[#2b7a57]"
              >
                {t('header.startNow')}
              </button>
              {!showUtilityBar && (
                <div className="pt-2">
                  <ThemeLangControls
                    language={language}
                    onChangeLanguage={onChangeLanguage}
                    theme={theme}
                    onToggleTheme={onToggleTheme}
                    variant="surface"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
