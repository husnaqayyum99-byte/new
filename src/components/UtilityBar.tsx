import { Phone, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppLanguage } from '../types/legal.ts';

interface UtilityBarProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onOpenLegalAid: () => void;
  onSelectSavedMobile: () => void;
}

export function UtilityBar({
  language,
  onChangeLanguage,
  onOpenLegalAid,
  onSelectSavedMobile,
}: UtilityBarProps) {
  const { t } = useTranslation();

  return (
    <div className="border-b border-slate-200 bg-slate-900 text-slate-100">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        {/* Emergency Helpline Quick Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">{t('utility.emergencyLabel')}</span>
          </span>

          <div className="font-tabular flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-200">
            <a href="tel:15" className="inline-flex items-center gap-1 hover:text-white">
              <Phone className="h-3 w-3 text-emerald-400" />
              <span className="whitespace-nowrap">{t('utility.police')}</span>
            </a>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <a href="tel:1799" className="inline-flex items-center gap-1 hover:text-white">
              <span className="whitespace-nowrap">{t('utility.cyber')}</span>
            </a>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <a href="tel:1121" className="inline-flex items-center gap-1 hover:text-white">
              <span className="whitespace-nowrap">{t('utility.child')}</span>
            </a>
            <span aria-hidden="true" className="hidden text-slate-600 sm:inline">
              ·
            </span>
            <a href="tel:1099" className="hidden items-center gap-1 hover:text-white sm:inline-flex">
              <span className="whitespace-nowrap">{t('utility.rights')}</span>
            </a>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenLegalAid}
              className="whitespace-nowrap font-medium text-amber-400 underline-offset-2 hover:underline"
            >
              {t('utility.viewDirectory')}
            </button>
          </div>
        </div>

        {/* Workspace Controls: Mobile Saved shortcut + Segmented Language Switcher */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSelectSavedMobile}
            className="whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
          >
            {t('nav.saved')}
          </button>

          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center gap-0.5 rounded-lg bg-slate-800 p-0.5"
          >
            {(
              [
                { id: 'en', label: 'English' },
                { id: 'ur', label: 'اردو' },
                { id: 'roman', label: 'Roman Urdu' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeLanguage(opt.id)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  language === opt.id
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
