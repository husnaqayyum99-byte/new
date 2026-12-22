import { motion } from 'framer-motion';
import {
  Baby,
  Car,
  IdCard,
  Landmark,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Scale,
  Send,
  Shield,
  ShieldAlert,
  Siren,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppLanguage, LegalDomainId } from '../types/legal.ts';

interface IntakeHubProps {
  language: AppLanguage;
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
}

const DOMAIN_CARDS: Array<{
  id: LegalDomainId;
  icon: typeof IdCard;
}> = [
  { id: 'identity_docs', icon: IdCard },
  { id: 'family_marriage', icon: Users },
  { id: 'child_protection', icon: Baby },
  { id: 'harassment_protection', icon: ShieldAlert },
  { id: 'fraud_cybercrime', icon: Shield },
  { id: 'land_property', icon: Landmark },
  { id: 'inheritance_succession', icon: Scale },
  { id: 'accidents_traffic', icon: Car },
  { id: 'police_fir', icon: Siren },
];

const PROVINCE_DISTRICTS: Record<string, string[]> = {
  'Khyber Pakhtunkhwa': [
    'Chitral (Lower & Upper)',
    'Peshawar',
    'Swat',
    'Mardan',
    'Abbottabad',
    'Dera Ismail Khan',
    'Kohat',
    'Dir (Lower & Upper)',
    'Mansehra',
  ],
  'Islamabad Capital Territory': ['Islamabad'],
  Punjab: ['Lahore', 'Rawalpindi', 'Faisalabad', 'Multan'],
  Sindh: ['Karachi', 'Hyderabad', 'Sukkur'],
  Balochistan: ['Quetta', 'Gwadar'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu'],
  'Azad Jammu & Kashmir': ['Muzaffarabad', 'Mirpur'],
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function IntakeHub({
  language,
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
}: IntakeHubProps) {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceNotice(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice(t('intake.voiceUnsupported'));
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = language === 'ur' ? 'ur-PK' : 'en-PK';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      if (transcript.trim()) {
        onChangeQuery(queryText ? `${queryText.trim()} ${transcript.trim()}` : transcript.trim());
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const samples = t('samples', { returnObjects: true }) as Array<{
    domain: LegalDomainId;
    label: string;
    text: string;
  }>;

  const districtOptions = PROVINCE_DISTRICTS[province] ?? ['Chitral (Lower & Upper)'];

  return (
    <div id="intake-hub" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Civic Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-8 max-w-3xl"
      >
        <p className="mb-2 text-xs font-medium tracking-wide text-amber-700">
          Khyber Pakhtunkhwa &amp; Pakistan · Official Code Navigation
        </p>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {t('tagline')}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">{t('heroSubtitle')}</p>
      </motion.div>

      {/* Main Legal Problem Intake Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7"
      >
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 md:flex-row md:items-end">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{t('intake.heading')}</h2>
          </div>

          {/* Province & District Context */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="province-select" className="text-xs font-medium text-slate-500">
                {t('intake.provinceLabel')}
              </label>
              <select
                id="province-select"
                value={province}
                onChange={(e) => {
                  const nextProv = e.target.value;
                  onChangeProvince(nextProv);
                  const nextDistricts = PROVINCE_DISTRICTS[nextProv];
                  if (nextDistricts && nextDistricts.length > 0) {
                    onChangeDistrict(nextDistricts[0]);
                  }
                }}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-slate-900 focus:outline-none"
              >
                {Object.keys(PROVINCE_DISTRICTS).map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="district-select" className="text-xs font-medium text-slate-500">
                {t('intake.districtLabel')}
              </label>
              <div className="relative flex items-center">
                <MapPin className="pointer-events-none absolute start-2.5 h-3.5 w-3.5 text-amber-600" />
                <select
                  id="district-select"
                  value={district}
                  onChange={(e) => onChangeDistrict(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 pe-3 ps-8 text-xs font-medium text-slate-800 focus:border-slate-900 focus:outline-none"
                >
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Prompt Textarea + Voice Input */}
        <div className="relative">
          <textarea
            value={queryText}
            onChange={(e) => onChangeQuery(e.target.value)}
            rows={4}
            placeholder={t('intake.placeholder')}
            aria-label={t('intake.heading')}
            className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border px-4 text-xs font-semibold transition-colors ${
                  isListening
                    ? 'border-amber-600 bg-amber-50 text-amber-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-4 w-4 text-amber-600" />
                    <span>{t('intake.voiceStop')}</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-slate-600" />
                    <span>{t('intake.voiceStart')}</span>
                  </>
                )}
              </button>
              {voiceNotice && <span className="text-xs text-amber-700">{voiceNotice}</span>}
            </div>

            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting || queryText.trim().length < 4}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                  <span>{t('intake.analyzing')}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 text-amber-400" />
                  <span>{t('intake.submitBtn')}</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Sample Prompts */}
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="mb-2.5 text-xs font-medium text-slate-500">{t('intake.samplesLabel')}</p>
          <div className="flex flex-wrap gap-2">
            {samples.map((sample) => (
              <button
                key={sample.domain}
                type="button"
                onClick={() => {
                  onSelectDomain(sample.domain);
                  onChangeQuery(sample.text);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* 9 Domain Quick-Select Chips */}
        <div id="domain-categories" className="mt-7 border-t border-slate-100 pt-6">
          <p className="mb-3 text-xs font-semibold text-slate-700">{t('intake.categoryHeading')}</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAIN_CARDS.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = selectedDomain === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectDomain(isSelected ? undefined : item.id)}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-start transition-colors ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'text-amber-400' : 'text-slate-500'
                      }`}
                    />
                    <span className="text-sm font-medium">{t(`domains.${item.id}`)}</span>
                  </div>
                  <span
                    className={`font-tabular text-xs font-semibold ${
                      isSelected ? 'text-amber-400' : 'text-slate-400'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Strict Legal Information Guardrail Notice */}
        <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
          {t('intake.infoNotice')}
        </p>
      </motion.section>
    </div>
  );
}
