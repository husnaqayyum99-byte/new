import { AlertTriangle, Info, Loader2, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ClarificationQuestion, LegalAidContact, SafetySignalLevel } from '../types/legal.ts';
import { isDialablePhone, toTelHref } from '../utils/evidenceDisplay.ts';

interface ClarificationModalProps {
  questions: ClarificationQuestion[];
  isSubmitting: boolean;
  urgency?: 'Routine' | 'Priority' | 'Urgent';
  urgentContacts?: LegalAidContact[];
  safetyLevel?: SafetySignalLevel;
  safetyGuidance?: string[];
  onSubmitAnswers: (answers: Record<string, string>) => void;
  onSkip: () => void;
  onClose: () => void;
}

export function ClarificationModal({
  questions,
  isSubmitting,
  urgency,
  urgentContacts,
  safetyLevel,
  safetyGuidance,
  onSubmitAnswers,
  onSkip,
  onClose,
}: ClarificationModalProps) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const setAnswer = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const showUrgentBanner = Array.isArray(urgentContacts) && urgentContacts.length > 0;
  const showElevatedThreatNotice = !showUrgentBanner && safetyLevel === 'elevated_threat';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="clarification-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c1611]/70 p-4 backdrop-blur-[2px]"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-6 shadow-2xl dark:border-[#24362c] dark:bg-[#14211a]">
        <div className="flex items-start justify-between gap-4 border-b border-[#e3dac8] pb-4 dark:border-[#24362c]">
          <div>
            <h2
              id="clarification-title"
              className="text-lg font-bold text-[#1a2620] dark:text-[#f3efe6]"
            >
              {t('clarification.title')}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#536158] dark:text-[#9eb0a5]">
              {t('clarification.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="rounded-md p-1.5 text-[#536158] hover:bg-[#f2ece0] hover:text-[#1a2620] dark:text-[#9eb0a5] dark:hover:bg-[#1f3127] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showUrgentBanner && (
          <div
            role="alert"
            data-testid="clarification-urgent-helplines"
            className="mt-4 rounded-lg border border-[#b79662] border-s-4 border-s-[#8f3b26] bg-[#f8efe2] p-4 dark:border-[#c9a76a]/60 dark:border-s-[#e3a37b] dark:bg-[#231b15]"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8f3b26] dark:text-[#e3a37b]" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#5c2f1e] dark:text-[#f3d4b8]">
                  {t('evidence.urgentBannerTitle')}
                  {urgency === 'Urgent' ? ` · ${urgency}` : ''}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#5c2f1e]/90 dark:text-[#e2cbb6]">
                  {t('evidence.urgentBannerSubtitle')}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {urgentContacts.map((contact) => {
                const dialable = isDialablePhone(contact.phone);
                return (
                  <div
                    key={contact.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#e3d2b8] bg-[#fffdf8] px-3 py-2 dark:border-[#3c3422] dark:bg-[#14211a]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#1a2620] dark:text-[#f3efe6]">
                        {contact.name}
                      </p>
                      <p className="text-[11px] text-[#536158] dark:text-[#9eb0a5]">
                        {contact.coverage}
                      </p>
                    </div>
                    {dialable ? (
                      <a
                        href={toTelHref(contact.phone)}
                        className="font-tabular inline-flex shrink-0 items-center gap-1 rounded-md bg-[#184230] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#133627] dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
                      >
                        <Phone className="h-3 w-3" />
                        <span>{contact.phone}</span>
                      </a>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#5c2f1e] dark:text-[#c9a76a]">
                        {contact.phone}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showElevatedThreatNotice && (
          <div
            role="note"
            data-testid="clarification-elevated-threat-notice"
            className="mt-4 rounded-lg border border-[#c7d6dc] border-s-4 border-s-[#2d4f5c] bg-[#f4f8f9] p-4 dark:border-[#2a4550] dark:border-s-[#8cc3d4] dark:bg-[#111e22]"
          >
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2d4f5c] dark:text-[#8cc3d4]" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#1a2620] dark:text-[#f3efe6]">
                  {t('evidence.elevatedThreatTitle')}
                </p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#435b64] dark:text-[#a8c5cf]">
                  {t('evidence.elevatedThreatSubtitle')}
                </p>
                {Array.isArray(safetyGuidance) && safetyGuidance.length > 0 && (
                  <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[#3e5259] dark:text-[#cddde3]">
                    {safetyGuidance.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 space-y-6">
          {questions.map((q, idx) => (
            <div key={q.id} className="space-y-2.5">
              <p className="text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
                <span className="font-tabular me-2 text-[#b79662] dark:text-[#c9a76a]">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                {q.question}
              </p>

              <div className="flex flex-wrap gap-2">
                {q.options.map((opt) => {
                  const active = answers[q.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswer(q.id, opt)}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#184230] bg-[#184230] text-white dark:border-[#2b7a57] dark:bg-[#2b7a57]'
                          : 'border-[#d6ccb7] bg-[#faf6ee] text-[#1a2620] hover:bg-[#efe7d7] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#e6ece8] dark:hover:bg-[#1f3228]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={answers[q.id] ?? ''}
                onChange={(e) => setAnswer(q.id, e.target.value)}
                placeholder={t('clarification.otherPlaceholder')}
                className="w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] px-3 py-2 text-xs text-[#1a2620] placeholder:text-[#78867d] focus:border-[#184230] focus:outline-none dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6] dark:focus:border-[#c9a76a]"
              />
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#e3dac8] pt-4 dark:border-[#24362c]">
          <button
            type="button"
            onClick={onSkip}
            disabled={isSubmitting}
            className="rounded-md px-3 py-2 text-xs font-semibold text-[#536158] hover:bg-[#f2ece0] hover:text-[#1a2620] disabled:opacity-50 dark:text-[#9eb0a5] dark:hover:bg-[#1f3127] dark:hover:text-white"
          >
            {t('clarification.skipBtn')}
          </button>

          <button
            type="button"
            onClick={() => onSubmitAnswers(answers)}
            disabled={isSubmitting}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#184230] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#133627] disabled:opacity-50 dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#c9a76a]" />
                <span>{t('intake.analyzing')}</span>
              </>
            ) : (
              <span>{t('clarification.continueBtn')}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
