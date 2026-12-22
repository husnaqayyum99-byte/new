import type { User } from 'firebase/auth';
import {
  Check,
  Download,
  FileText,
  Loader2,
  Mic,
  MicOff,
  Moon,
  Plus,
  Send,
  Sun,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  AppLanguage,
  LegalDomainId,
  SavedRoadmapRecord,
} from '../types/legal.ts';
import { exportRoadmapPdf } from '../utils/pdfExport.ts';
import { BrandLogo } from './BrandLogo.tsx';

const PROVINCES = [
  { value: 'Khyber Pakhtunkhwa', key: 'kp' },
  { value: 'Islamabad Capital Territory', key: 'ict' },
  { value: 'Punjab', key: 'punjab' },
  { value: 'Sindh', key: 'sindh' },
  { value: 'Balochistan', key: 'balochistan' },
  { value: 'Gilgit-Baltistan', key: 'gb' },
  { value: 'Azad Jammu & Kashmir', key: 'ajk' },
] as const;

/* 1. DASHBOARD VIEW — exact match to reference screenshot 4 */
interface DashboardViewProps {
  user: User;
  conversations: SavedRoadmapRecord[];
  loading: boolean;
  onStartConversation: () => void;
  onOpenConversation: (record: SavedRoadmapRecord) => void;
  onDeleteConversation: (id: number) => void;
}

export function DashboardView({
  user,
  conversations,
  loading,
  onStartConversation,
  onOpenConversation,
  onDeleteConversation,
}: DashboardViewProps) {
  const { t } = useTranslation();
  const displayName = user.displayName || user.email?.split('@')[0] || t('workspace.dashboard.guestName');

  return (
    <div className="mx-auto max-w-4xl px-6 py-12 sm:px-12 lg:py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b79662] dark:text-[#c9a76a]">
        {t('brand')}
      </p>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1a2620] sm:text-4xl dark:text-[#f3efe6]">
        {t('workspace.dashboard.welcome', { name: displayName })}
      </h2>
      <p className="mt-2.5 text-sm text-[#536158] dark:text-[#9eb0a5]">
        {t('workspace.dashboard.subtitle')}
      </p>

      <button
        type="button"
        onClick={onStartConversation}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-[#184230] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#133627] dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
      >
        <Plus className="h-4 w-4" />
        <span>{t('workspace.dashboard.startBtn')}</span>
      </button>

      <hr className="my-10 border-[#e3dac8] dark:border-[#1e2f26]" />

      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b79662] dark:text-[#c9a76a]">
        {t('brand')}
      </p>
      <h3 className="mt-1.5 text-xl font-bold text-[#1a2620] dark:text-[#f3efe6]">
        {t('workspace.dashboard.recentHeading')}
      </h3>

      {loading ? (
        <div className="mt-5 space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-lg border border-[#e3dac8] bg-[#fffdf8] dark:border-[#24362c] dark:bg-[#14211a]"
            />
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <p className="mt-4 text-sm text-[#536158] dark:text-[#9eb0a5]">
          {t('workspace.dashboard.emptyText')}
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {conversations.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#e3dac8] bg-[#fffdf8] px-5 py-4 transition-colors hover:border-[#b79662] dark:border-[#24362c] dark:bg-[#14211a] dark:hover:border-[#c9a76a]/60"
            >
              <button
                type="button"
                onClick={() => onOpenConversation(item)}
                className="min-w-0 flex-1 text-start"
              >
                <p className="truncate text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-[#536158] dark:text-[#9eb0a5]">
                  {item.district} · {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </button>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenConversation(item)}
                  className="h-8 rounded-md bg-[#184230] px-3 text-xs font-semibold text-white hover:bg-[#133627] dark:bg-[#2b7a57]"
                >
                  {t('workspace.dashboard.openBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteConversation(item.id)}
                  aria-label={t('workspace.dashboard.deleteAria')}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e3dac8] text-[#536158] hover:border-red-300 hover:text-red-700 dark:border-[#24362c] dark:text-[#9eb0a5]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 2. CHAT EMPTY STATE & COMPOSER — exact match to reference screenshot 3 */
interface ChatComposerViewProps {
  queryText: string;
  onChangeQuery: (val: string) => void;
  selectedDomain: LegalDomainId | undefined;
  onSelectDomain: (d: LegalDomainId | undefined) => void;
  province: string;
  onChangeProvince: (val: string) => void;
  district: string;
  onChangeDistrict: (val: string) => void;
  language: AppLanguage;
  isSubmitting: boolean;
  errorMsg: string | null;
  onSubmit: () => void;
  onOpenVoice: () => void;
}

const DOMAIN_IDS: LegalDomainId[] = [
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

export function ChatComposerView({
  queryText,
  onChangeQuery,
  selectedDomain,
  onSelectDomain,
  province,
  onChangeProvince,
  district,
  onChangeDistrict,
  language,
  isSubmitting,
  errorMsg,
  onSubmit,
  onOpenVoice,
}: ChatComposerViewProps) {
  const { t } = useTranslation();
  const [showPicker, setShowPicker] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) return;
    const instance = new Rec();
    instance.lang = language === 'ur' ? 'ur-PK' : 'en-PK';
    instance.onresult = (e) => {
      const txt = e.results?.[0]?.[0]?.transcript ?? '';
      if (txt) onChangeQuery(queryText ? `${queryText} ${txt}` : txt);
    };
    instance.onend = () => setListening(false);
    instance.onerror = () => setListening(false);
    recRef.current = instance;
    setListening(true);
    instance.start();
  };

  useEffect(() => {
    return () => recRef.current?.stop();
  }, []);

  return (
    <div className="flex h-full min-h-[calc(100vh-68px)] flex-col justify-between px-5 pb-6 pt-10 sm:px-10">
      {/* Center Empty State matching screenshot 3 */}
      <div className="mx-auto flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#e3dac8] bg-[#fffdf8] p-2 shadow-xs dark:border-[#24362c] dark:bg-[#14211a]">
          <BrandLogo className="h-full w-full" />
        </div>

        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#b79662] dark:text-[#c9a76a]">
          {t('workspace.chat.eyebrow')}
        </p>

        <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#1a2620] sm:text-3xl dark:text-[#f3efe6]">
          {t('workspace.chat.heading')}
        </h2>

        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#536158] dark:text-[#9eb0a5]">
          {t('workspace.chat.subtitle')}
        </p>
      </div>

      {/* Bottom Composer Dock matching screenshot 3 */}
      <div className="mx-auto mt-8 w-full max-w-3xl">
        {errorMsg && (
          <div
            role="alert"
            className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            {errorMsg}
          </div>
        )}

        {showPicker && (
          <div className="mb-3 grid grid-cols-1 gap-3 rounded-lg border border-[#e3dac8] bg-[#fffdf8] p-4 sm:grid-cols-3 dark:border-[#24362c] dark:bg-[#14211a]">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#536158] dark:text-[#9eb0a5]">
                {t('common.province')}
              </label>
              <select
                value={province}
                onChange={(e) => onChangeProvince(e.target.value)}
                className="h-8 w-full rounded border border-[#d6ccb7] bg-[#faf6ee] px-2 text-xs text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
              >
                {PROVINCES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {t(`common.provinces.${p.key}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#536158] dark:text-[#9eb0a5]">
                {t('common.district')}
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => onChangeDistrict(e.target.value)}
                placeholder={t('common.districtPlaceholder')}
                className="h-8 w-full rounded border border-[#d6ccb7] bg-[#faf6ee] px-2 text-xs text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[#536158] dark:text-[#9eb0a5]">
                {t('common.legalArea')}
              </label>
              <select
                value={selectedDomain ?? ''}
                onChange={(e) =>
                  onSelectDomain(e.target.value ? (e.target.value as LegalDomainId) : undefined)
                }
                className="h-8 w-full rounded border border-[#d6ccb7] bg-[#faf6ee] px-2 text-xs text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
              >
                <option value="">{t('common.autoDetect')}</option>
                {DOMAIN_IDS.map((d) => (
                  <option key={d} value={d}>
                    {t(`domains.${d}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="flex items-end gap-2 rounded-xl border border-[#dfd5c1] bg-[#fffdf8] p-2.5 shadow-xs dark:border-[#24362c] dark:bg-[#14211a]">
          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            aria-label={t('workspace.chat.toggleOptionsAria')}
            title={t('workspace.chat.categoryLocationTitle')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#1a2620] transition-colors hover:bg-[#f2ece0] dark:text-[#e6ece8] dark:hover:bg-[#1f3127]"
          >
            <Plus className="h-4 w-4" />
          </button>

          <textarea
            rows={1}
            value={queryText}
            onChange={(e) => onChangeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (queryText.trim().length >= 4 && !isSubmitting) onSubmit();
              }
            }}
            placeholder={t('workspace.chat.placeholder')}
            className="max-h-36 min-h-[40px] flex-1 resize-y bg-transparent px-1 py-2 text-sm text-[#1a2620] placeholder:text-[#6e7d74] focus:outline-none dark:text-[#f3efe6] dark:placeholder:text-[#86998d]"
          />

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? t('workspace.chat.voiceStopAria') : t('workspace.chat.voiceStartAria')}
              title={listening ? t('workspace.chat.voiceStop') : t('workspace.chat.voiceStart')}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                listening
                  ? 'border-[#b79662] bg-[#f5ecd9] text-[#5c2f1e]'
                  : 'border-[#e3dac8] bg-[#f5efe2] text-[#1a2620] hover:bg-[#ebe3d2] dark:border-[#2a3f33] dark:bg-[#1d2e25] dark:text-[#e6ece8]'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenVoice}
              className="hidden h-10 items-center rounded-lg border border-[#e3dac8] bg-[#f5efe2] px-3.5 text-xs font-semibold text-[#1a2620] transition-colors hover:bg-[#ebe3d2] sm:inline-flex dark:border-[#2a3f33] dark:bg-[#1d2e25] dark:text-[#e6ece8] dark:hover:bg-[#274033]"
            >
              {t('workspace.chat.voiceChat')}
            </button>

            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting || queryText.trim().length < 4}
              aria-label={t('workspace.chat.sendAria')}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e3dac8] bg-[#f5efe2] text-[#184230] transition-colors hover:bg-[#184230] hover:text-white disabled:opacity-45 dark:border-[#2a3f33] dark:bg-[#2b7a57] dark:text-white dark:hover:bg-[#328c64]"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4 rtl:-scale-x-100" />
              )}
            </button>
          </div>
        </div>

        <p className="mt-2.5 text-center text-[11px] text-[#536158] dark:text-[#8fa397]">
          {t('workspace.chat.safetyNote')}
        </p>
      </div>
    </div>
  );
}

/* 3. DOCUMENTS VIEW */
interface DocumentsViewProps {
  conversations: SavedRoadmapRecord[];
  language: AppLanguage;
  onToggleDoc: (roadmapId: number, docId: string) => void;
  onOpenRoadmap: (record: SavedRoadmapRecord) => void;
  onStartNew: () => void;
}

export function DocumentsView({
  conversations,
  language,
  onToggleDoc,
  onOpenRoadmap,
  onStartNew,
}: DocumentsViewProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b79662] dark:text-[#c9a76a]">
        {t('brand')}
      </p>
      <h2 className="mt-1.5 text-2xl font-extrabold text-[#1a2620] sm:text-3xl dark:text-[#f3efe6]">
        {t('workspace.documents.title')}
      </h2>
      <p className="mt-2 text-sm text-[#536158] dark:text-[#9eb0a5]">
        {t('workspace.documents.subtitle')}
      </p>

      {conversations.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-10 text-center dark:border-[#24362c] dark:bg-[#14211a]">
          <FileText className="mx-auto h-8 w-8 text-[#b79662] dark:text-[#c9a76a]" />
          <p className="mt-3 text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
            {t('workspace.documents.emptyTitle')}
          </p>
          <p className="mt-1 text-xs text-[#536158] dark:text-[#9eb0a5]">
            {t('workspace.documents.emptyBody')}
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-5 h-9 rounded-md bg-[#184230] px-4 text-xs font-semibold text-white dark:bg-[#2b7a57]"
          >
            {t('workspace.documents.startBtn')}
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {conversations.map((rec) => {
            const docs = rec.roadmapJson.documents ?? [];
            const checked = rec.checkedDocuments ?? [];
            return (
              <section
                key={rec.id}
                className="rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-6 dark:border-[#24362c] dark:bg-[#14211a]"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e3dac8] pb-3.5 dark:border-[#24362c]">
                  <div>
                    <h3 className="text-base font-bold text-[#1a2620] dark:text-[#f3efe6]">
                      {rec.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#536158] dark:text-[#9eb0a5]">
                      {rec.district} · <span className="font-tabular">{checked.length}/{docs.length}</span>{' '}
                      {t('workspace.documents.readySuffix')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenRoadmap(rec)}
                      className="h-8 rounded-md border border-[#d6ccb7] px-3 text-xs font-semibold text-[#1a2620] hover:bg-[#f2ece0] dark:border-[#2e4337] dark:text-[#f3efe6] dark:hover:bg-[#1f3228]"
                    >
                      {t('workspace.documents.openRoadmap')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        exportRoadmapPdf(
                          rec.roadmapJson,
                          language,
                          rec.checkedDocuments ?? [],
                          rec.completedSteps ?? [],
                        )
                      }
                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#184230] px-3 text-xs font-semibold text-white dark:bg-[#2b7a57]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t('workspace.documents.pdfBtn')}</span>
                    </button>
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {docs.map((doc) => {
                    const isChecked = checked.includes(doc.id);
                    return (
                      <li key={doc.id}>
                        <button
                          type="button"
                          onClick={() => onToggleDoc(rec.id, doc.id)}
                          className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-start transition-colors ${
                            isChecked
                              ? 'border-[#184230]/40 bg-[#184230]/5 dark:border-[#2b7a57]/50 dark:bg-[#2b7a57]/10'
                              : 'border-[#e3dac8] hover:bg-[#faf6ee] dark:border-[#24362c] dark:hover:bg-[#0c1611]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              isChecked
                                ? 'border-[#184230] bg-[#184230] text-white dark:border-[#2b7a57] dark:bg-[#2b7a57]'
                                : 'border-[#b7a98d] dark:border-[#496152]'
                            }`}
                          >
                            {isChecked && <Check className="h-3 w-3" />}
                          </span>
                          <div>
                            <p
                              className={`text-xs font-semibold ${
                                isChecked
                                  ? 'text-[#536158] line-through dark:text-[#86998d]'
                                  : 'text-[#1a2620] dark:text-[#f3efe6]'
                              }`}
                            >
                              {doc.name}
                            </p>
                            <p className="mt-0.5 text-xs text-[#536158] dark:text-[#9eb0a5]">
                              {doc.details}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* 4. VOICE VIEW */
interface VoiceViewProps {
  language: AppLanguage;
  transcript: string;
  onChangeTranscript: (val: string) => void;
  isSubmitting: boolean;
  errorMsg?: string | null;
  onSubmitTranscript: () => void;
}

export function VoiceView({
  language,
  transcript,
  onChangeTranscript,
  isSubmitting,
  errorMsg,
  onSubmitTranscript,
}: VoiceViewProps) {
  const { t } = useTranslation();
  const [listening, setListening] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const recRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => recRef.current?.stop();
  }, []);

  const toggleListening = () => {
    setUnsupported(false);
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        onresult: (e: {
          resultIndex: number;
          results: ArrayLike<{ 0: { transcript: string } }>;
        }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        continuous: boolean;
        onresult: (e: {
          resultIndex: number;
          results: ArrayLike<{ 0: { transcript: string } }>;
        }) => void;
        onend: () => void;
        onerror: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const Rec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Rec) {
      setUnsupported(true);
      return;
    }

    const instance = new Rec();
    instance.lang = language === 'ur' ? 'ur-PK' : 'en-PK';
    instance.continuous = true;
    instance.onresult = (e) => {
      let chunk = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        chunk += e.results[i][0].transcript;
      }
      if (chunk.trim()) {
        onChangeTranscript(transcript ? `${transcript.trim()} ${chunk.trim()}` : chunk.trim());
      }
    };
    instance.onend = () => setListening(false);
    instance.onerror = () => setListening(false);
    recRef.current = instance;
    setListening(true);
    instance.start();
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-6 py-14 text-center sm:px-10">
      <BrandLogo className="h-20 w-20 border border-[#e3dac8] shadow-sm dark:border-[#24362c]" />
      <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#b79662] dark:text-[#c9a76a]">
        {t('workspace.voice.eyebrow')}
      </p>
      <h2 className="mt-2 text-2xl font-extrabold text-[#1a2620] sm:text-3xl dark:text-[#f3efe6]">
        {t('workspace.voice.title')}
      </h2>
      <p className="mt-2 max-w-md text-sm text-[#536158] dark:text-[#9eb0a5]">
        {t('workspace.voice.subtitle')}
      </p>

      <button
        type="button"
        onClick={toggleListening}
        aria-label={listening ? t('workspace.voice.stopAria') : t('workspace.voice.startAria')}
        className={`mt-8 flex h-24 w-24 items-center justify-center rounded-full border-4 transition-transform active:scale-95 ${
          listening
            ? 'border-[#c9a76a] bg-[#5c2f1e] text-white'
            : 'border-[#b79662]/50 bg-[#184230] text-[#fffdf8] hover:bg-[#133627] dark:bg-[#2b7a57]'
        }`}
      >
        {listening ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
      </button>

      <p className="mt-3 text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
        {listening ? t('workspace.voice.listening') : t('workspace.voice.tapToStart')}
      </p>

      {unsupported && (
        <p className="mt-3 text-xs font-medium text-[#5c2f1e] dark:text-[#c9a76a]">
          {t('workspace.voice.unsupported')}
        </p>
      )}

      <div className="mt-7 w-full rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-5 text-start dark:border-[#24362c] dark:bg-[#14211a]">
        <label className="mb-2 block text-xs font-bold text-[#1a2620] dark:text-[#f3efe6]">
          {t('workspace.voice.transcriptLabel')}
        </label>
        <textarea
          rows={4}
          value={transcript}
          onChange={(e) => onChangeTranscript(e.target.value)}
          placeholder={t('workspace.voice.transcriptPlaceholder')}
          className="w-full resize-y rounded-lg border border-[#d6ccb7] bg-[#faf6ee] p-3 text-sm text-[#1a2620] focus:border-[#184230] focus:outline-none dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6] dark:focus:border-[#c9a76a]"
        />
        {errorMsg && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            {errorMsg}
          </div>
        )}
        <button
          type="button"
          onClick={onSubmitTranscript}
          disabled={isSubmitting || transcript.trim().length < 4}
          className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#184230] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#133627] disabled:opacity-50 dark:bg-[#2b7a57]"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin text-[#c9a76a]" />}
          <span>{isSubmitting ? t('common.analyzing') : t('workspace.voice.submitBtn')}</span>
        </button>
      </div>
    </div>
  );
}

/* 5. SETTINGS VIEW */
interface SettingsViewProps {
  user: User;
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  province: string;
  onChangeProvince: (val: string) => void;
  district: string;
  onChangeDistrict: (val: string) => void;
}

export function SettingsView({
  user,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  province,
  onChangeProvince,
  district,
  onChangeDistrict,
}: SettingsViewProps) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-10">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#b79662] dark:text-[#c9a76a]">
        {t('brand')}
      </p>
      <h2 className="mt-1.5 text-2xl font-extrabold text-[#1a2620] sm:text-3xl dark:text-[#f3efe6]">
        {t('workspace.settings.title')}
      </h2>
      <p className="mt-2 text-sm text-[#536158] dark:text-[#9eb0a5]">
        {t('workspace.settings.subtitle')}
      </p>

      <div className="mt-8 space-y-6">
        {/* Theme */}
        <section className="rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-6 dark:border-[#24362c] dark:bg-[#14211a]">
          <h3 className="text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
            {t('workspace.settings.appearance')}
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onToggleTheme('light')}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-start transition-colors ${
                theme === 'light'
                  ? 'border-[#184230] bg-[#f4efe3] text-[#1a2620]'
                  : 'border-[#e3dac8] text-[#536158] dark:border-[#24362c] dark:text-[#9eb0a5]'
              }`}
            >
              <Sun className="h-4 w-4 text-[#b79662]" />
              <div>
                <p className="text-xs font-bold">{t('workspace.settings.lightTitle')}</p>
                <p className="text-[11px] opacity-80">{t('workspace.settings.lightDesc')}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onToggleTheme('dark')}
              className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-start transition-colors ${
                theme === 'dark'
                  ? 'border-[#c9a76a] bg-[#1d2e25] text-white'
                  : 'border-[#e3dac8] text-[#536158] dark:border-[#24362c] dark:text-[#9eb0a5]'
              }`}
            >
              <Moon className="h-4 w-4 text-[#c9a76a]" />
              <div>
                <p className="text-xs font-bold">{t('workspace.settings.darkTitle')}</p>
                <p className="text-[11px] opacity-80">{t('workspace.settings.darkDesc')}</p>
              </div>
            </button>
          </div>
        </section>

        {/* Language */}
        <section className="rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-6 dark:border-[#24362c] dark:bg-[#14211a]">
          <h3 className="text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
            {t('workspace.settings.languageTitle')}
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                { id: 'en', label: t('workspace.settings.langEn'), dir: 'ltr' },
                { id: 'ur', label: t('workspace.settings.langUr'), dir: 'rtl' },
                { id: 'roman', label: t('workspace.settings.langRoman'), dir: 'ltr' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                dir={opt.dir}
                onClick={() => onChangeLanguage(opt.id)}
                className={`h-9 rounded-md border px-4 text-xs font-semibold transition-colors ${
                  language === opt.id
                    ? 'border-[#184230] bg-[#184230] text-white dark:border-[#2b7a57] dark:bg-[#2b7a57]'
                    : 'border-[#d6ccb7] text-[#1a2620] hover:bg-[#f2ece0] dark:border-[#2e4337] dark:text-[#e6ece8] dark:hover:bg-[#1f3228]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Default Jurisdiction */}
        <section className="rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-6 dark:border-[#24362c] dark:bg-[#14211a]">
          <h3 className="text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
            {t('workspace.settings.jurisdictionTitle')}
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
                {t('workspace.settings.provinceLabel')}
              </label>
              <select
                value={province}
                onChange={(e) => onChangeProvince(e.target.value)}
                className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] px-3 text-sm text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
              >
                {PROVINCES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {t(`common.provinces.${p.key}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
                {t('workspace.settings.districtLabel')}
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => onChangeDistrict(e.target.value)}
                className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] px-3 text-sm text-[#1a2620] dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6]"
              />
            </div>
          </div>
        </section>

        {/* Account Info */}
        <section className="rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-6 dark:border-[#24362c] dark:bg-[#14211a]">
          <h3 className="text-sm font-bold text-[#1a2620] dark:text-[#f3efe6]">
            {t('workspace.settings.accountTitle')}
          </h3>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between gap-4 border-b border-[#e3dac8] pb-2 dark:border-[#24362c]">
              <dt className="text-[#536158] dark:text-[#9eb0a5]">{t('workspace.settings.nameLabel')}</dt>
              <dd className="font-semibold text-[#1a2620] dark:text-[#f3efe6]">
                {user.displayName || '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-4 pt-1">
              <dt className="text-[#536158] dark:text-[#9eb0a5]">{t('workspace.settings.emailLabel')}</dt>
              <dd className="font-semibold text-[#1a2620] dark:text-[#f3efe6]" dir="ltr">
                {user.email}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
