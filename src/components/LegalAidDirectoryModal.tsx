import { MapPin, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LegalAidContact } from '../types/legal.ts';

interface LegalAidDirectoryModalProps {
  contacts: LegalAidContact[];
  onClose: () => void;
}

export function LegalAidDirectoryModal({ contacts, onClose }: LegalAidDirectoryModalProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<'All' | 'Emergency' | 'KP & Chitral' | 'National'>('All');

  const visible = contacts.filter((c) => (filter === 'All' ? true : c.category === filter));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="directory-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1611]/70 p-4 backdrop-blur-[2px]"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col rounded-xl border border-[#e3dac8] bg-[#fffdf8] shadow-2xl dark:border-[#24362c] dark:bg-[#14211a]">
        <div className="flex items-start justify-between gap-4 border-b border-[#e3dac8] p-6 dark:border-[#24362c]">
          <div>
            <h2
              id="directory-title"
              className="text-lg font-bold text-[#1a2620] dark:text-[#f3efe6]"
            >
              {t('directory.title')}
            </h2>
            <p className="mt-1 text-xs text-[#536158] dark:text-[#9eb0a5]">
              {t('directory.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('directory.close')}
            className="rounded-md p-1.5 text-[#536158] hover:bg-[#f2ece0] hover:text-[#1a2620] dark:text-[#9eb0a5] dark:hover:bg-[#1f3127] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#e3dac8] px-6 py-3 dark:border-[#24362c]">
          <div className="inline-flex flex-wrap gap-1 rounded-md bg-[#f2ece0] p-1 dark:bg-[#0c1611]">
            {(['All', 'Emergency', 'KP & Chitral', 'National'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === tab
                    ? 'bg-[#184230] text-white dark:bg-[#2b7a57]'
                    : 'text-[#536158] hover:text-[#1a2620] dark:text-[#9eb0a5] dark:hover:text-white'
                }`}
              >
                {t(`directory.filters.${tab}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {visible.map((aid) => {
            const isDialable = /^[0-9+\-\s]+$/.test(aid.phone);
            return (
              <div
                key={aid.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-[#e3dac8] bg-[#faf6ee]/50 p-4 sm:flex-row sm:items-center dark:border-[#24362c] dark:bg-[#0c1611]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#536158] dark:text-[#9eb0a5]">
                    <span className="font-bold text-[#b79662] dark:text-[#c9a76a]">
                      {t(`directory.filters.${aid.category}`, aid.category)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{aid.coverage}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
                    {aid.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#536158] dark:text-[#d8e1db]">
                    {aid.services}
                  </p>
                  {aid.address && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#536158] dark:text-[#9eb0a5]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span>{aid.address}</span>
                    </p>
                  )}
                </div>

                {isDialable ? (
                  <a
                    href={`tel:${aid.phone.replace(/\s+/g, '')}`}
                    className="font-tabular inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#184230] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#133627] dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{aid.phone}</span>
                  </a>
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-[#5c2f1e] dark:text-[#c9a76a]">
                    {aid.phone}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end border-t border-[#e3dac8] px-6 py-3 dark:border-[#24362c]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#184230] px-4 py-2 text-xs font-semibold text-white hover:bg-[#133627] dark:bg-[#2b7a57]"
          >
            {t('directory.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
