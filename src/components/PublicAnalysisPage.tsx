import { Info, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LegalDomainId } from '../types/legal.ts';

interface PublicAnalysisPageProps {
  queryText: string;
  onChangeQuery: (val: string) => void;
  selectedDomain: LegalDomainId | undefined;
  onSelectDomain: (domain: LegalDomainId | undefined) => void;
  province: string;
  onChangeProvince: (val: string) => void;
  district: string;
  onChangeDistrict: (val: string) => void;
  isSubmitting: boolean;
  errorMsg: string | null;
  onSubmit: () => void;
  onBackHome: () => void;
}

const DOMAINS: LegalDomainId[] = [
  'identity_docs',
  'family_marriage',
  'child_protection',
  'harassment_protection',
  'fraud_cybercrime',
  'land_property',
  'inheritance_succession',
  'accidents_traffic',
  'police_fir',
];

const PROVINCES = [
  { value: 'Khyber Pakhtunkhwa', key: 'kp' },
  { value: 'Islamabad Capital Territory', key: 'ict' },
  { value: 'Punjab', key: 'punjab' },
  { value: 'Sindh', key: 'sindh' },
  { value: 'Balochistan', key: 'balochistan' },
  { value: 'Gilgit-Baltistan', key: 'gb' },
  { value: 'Azad Jammu & Kashmir', key: 'ajk' },
] as const;

export function PublicAnalysisPage({
  queryText,
  onChangeQuery,
  selectedDomain,
  onSelectDomain,
  province,
  onChangeProvince,
  district,
  onChangeDistrict,
  isSubmitting,
  errorMsg,
  onSubmit,
  onBackHome,
}: PublicAnalysisPageProps) {
  const { t } = useTranslation();
  const [showOptions, setShowOptions] = useState(false);

  return (
    <div className="min-h-[calc(100vh-70px)] bg-[#faf6ee] px-5 py-12 text-[#1a2620] sm:px-8 lg:py-16 dark:bg-[#0c1611] dark:text-[#f3efe6]">
      <div className="mx-auto max-w-4xl">
        {/* Eyebrow + Headline matching reference screenshot 2 */}
        <div className="mb-4 flex items-center gap-3">
          <span className="h-[2px] w-7 bg-[#b79662] dark:bg-[#c9a76a]" aria-hidden="true" />
          <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#b79662] dark:text-[#c9a76a]">
            {t('publicAnalysis.eyebrow')}
          </span>
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-[#1a2620] sm:text-5xl dark:text-[#f3efe6]">
          {t('publicAnalysis.title')}
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#536158] dark:text-[#9eb0a5]">
          {t('publicAnalysis.subtitle')}
        </p>

        {/* Gold-bordered Notice Callout Box matching reference screenshot 2 */}
        <div className="mt-8 flex items-start gap-3.5 rounded-lg border border-[#dfd5c1] border-s-[3px] border-s-[#b79662] bg-[#fffdf8] px-5 py-4 text-sm text-[#1a2620] dark:border-[#24362c] dark:border-s-[#c9a76a] dark:bg-[#14211a] dark:text-[#e6ece8]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#536158] dark:text-[#c9a76a]" />
          <p className="leading-relaxed">
            {t('publicAnalysis.privacyNotice')}
          </p>
        </div>

        {/* Main Analysis Form Card */}
        <div className="mt-6 rounded-xl border border-[#dfd5c1] bg-[#fffdf8] p-6 sm:p-7 dark:border-[#24362c] dark:bg-[#14211a]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="public-legal-problem"
              className="text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]"
            >
              {t('publicAnalysis.fieldLabel')}
            </label>
            <button
              type="button"
              onClick={() => setShowOptions((v) => !v)}
              className="text-xs font-semibold text-[#184230] hover:underline dark:text-[#c9a76a]"
            >
              {showOptions ? t('publicAnalysis.hideOptions') : t('publicAnalysis.showOptions')}
            </button>
          </div>

          <textarea
            id="public-legal-problem"
            rows={5}
            maxLength={8000}
            value={queryText}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder={t('publicAnalysis.placeholder')}
            className="w-full resize-y rounded-lg border border-[#d6ccb7] bg-[#faf6ee] px-4 py-3.5 text-sm leading-relaxed text-[#1a2620] placeholder:text-[#6e7d74] focus:border-[#184230] focus:outline-none dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6] dark:placeholder:text-[#86998d] dark:focus:border-[#c9a76a]"
          />

          <div className="mt-2 flex items-center justify-between text-xs text-[#536158] dark:text-[#9eb0a5]">
            <span>{t('publicAnalysis.charHint')}</span>
            <span className="font-mono-tabular" dir="ltr">
              {queryText.length}/8000
            </span>
          </div>

          {showOptions && (
            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#e3dac8] pt-4 sm:grid-cols-3 dark:border-[#24362c]">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
                  {t('common.province')}
                </label>
                <select
                  value={province}
                  onChange={(e) => onChangeProvince(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] px-2.5 text-xs text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
                >
                  {PROVINCES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {t(`common.provinces.${p.key}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
                  {t('common.district')}
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => onChangeDistrict(e.target.value)}
                  placeholder={t('common.districtPlaceholder')}
                  className="h-9 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] px-2.5 text-xs text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
                  {t('common.categoryOptional')}
                </label>
                <select
                  value={selectedDomain ?? ''}
                  onChange={(e) =>
                    onSelectDomain(e.target.value ? (e.target.value as LegalDomainId) : undefined)
                  }
                  className="h-9 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] px-2.5 text-xs text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
                >
                  <option value="">{t('common.autoDetect')}</option>
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {t(`domains.${d}`)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
            >
              {errorMsg}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting || queryText.trim().length < 4}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#184230] px-6 text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#133627] disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[#243d32] dark:text-[#dce5df] dark:hover:bg-[#2b7a57] dark:hover:text-white"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin text-[#c9a76a]" />}
              <span>{isSubmitting ? t('common.analyzing') : t('publicAnalysis.submitBtn')}</span>
            </button>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-11 items-center rounded-md bg-[#e7e0d2] px-6 text-sm font-semibold text-[#1a2620] transition-colors hover:bg-[#dad1bf] dark:bg-[#5e6360] dark:text-white dark:hover:bg-[#6d736f]"
            >
              {t('publicAnalysis.backHome')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
