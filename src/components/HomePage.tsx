import {
  ArrowRight,
  Building2,
  Camera,
  CheckSquare,
  FileText,
  GitFork,
  MessageSquare,
  Phone,
  Scale,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from './BrandLogo.tsx';
import type { PageRoute } from './Header.tsx';

interface HomePageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onOpenLegalAid: () => void;
  isAuthenticated: boolean;
}

export function HomePage({ onNavigate, onOpenLegalAid, isAuthenticated }: HomePageProps) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ur';

  const whatYouGetItems = [
    { icon: Scale, key: 'legalArea', label: t('home.items.legalArea') },
    { icon: Building2, key: 'whoToContact', label: t('home.items.whoToContact') },
    { icon: GitFork, key: 'procedure', label: t('home.items.procedure') },
    { icon: FileText, key: 'documents', label: t('home.items.documents') },
    { icon: Camera, key: 'evidence', label: t('home.items.evidence') },
    { icon: CheckSquare, key: 'actionPlan', label: t('home.items.actionPlan') },
  ];

  const howItWorksSteps = [
    {
      num: '01',
      title: t('home.steps.s1Title'),
      desc: t('home.steps.s1Desc'),
    },
    {
      num: '02',
      title: t('home.steps.s2Title'),
      desc: t('home.steps.s2Desc'),
    },
    {
      num: '03',
      title: t('home.steps.s3Title'),
      desc: t('home.steps.s3Desc'),
    },
  ];

  return (
    <div className="bg-[#faf6ee] text-[#1a2620] dark:bg-[#0c1611] dark:text-[#f3efe6]">
      {/* Hero Banner matching reference screenshot 1 */}
      <section className="relative overflow-hidden bg-[#0c2118]">
        {/* Background Court / Gavel Image blended on the opposite side of headline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <img
            src="/assets/hero-court-gavel.png"
            alt=""
            className={`h-full w-full object-cover md:w-[68%] lg:w-[62%] ${
              isRtl ? 'object-left md:mr-auto -scale-x-100' : 'object-right md:ml-auto'
            }`}
          />
          {/* Deep forest green gradient scrim matching screenshot (mirrored in RTL) */}
          <div
            className="absolute inset-0"
            style={{
              background: isRtl
                ? 'linear-gradient(270deg, rgba(12,33,24,0.98) 0%, rgba(12,33,24,0.94) 34%, rgba(12,33,24,0.68) 56%, rgba(12,33,24,0.18) 82%, rgba(12,33,24,0.22) 100%)'
                : 'linear-gradient(90deg, rgba(12,33,24,0.98) 0%, rgba(12,33,24,0.94) 34%, rgba(12,33,24,0.68) 56%, rgba(12,33,24,0.18) 82%, rgba(12,33,24,0.22) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,33,24,0.3) 0%, rgba(12,33,24,0) 40%, rgba(12,33,24,0.55) 100%)',
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative mx-auto max-w-[1320px] px-5 pb-28 pt-16 sm:px-8 sm:pt-24 lg:pb-32 lg:pt-28">
          <div className="max-w-xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#c9a76a]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c9a76a]">
                {t('home.eyebrow')}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              {t('home.titleLine1')}
              <br />
              {t('home.titleLine2')}
            </h1>

            <p className="mt-5 max-w-[460px] text-base leading-relaxed text-[#e6ece8]/90 sm:text-[17px]">
              {t('home.subtitle')}
            </p>

            {/* 3 Hero CTAs matching screenshot */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(isAuthenticated ? 'chat' : 'public-analysis')}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#c9a76a] px-6 text-sm font-bold text-[#14211a] transition-colors hover:bg-[#d6b67c]"
              >
                <span>{t('home.startNow')}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('home', 'how-it-works')}
                className="inline-flex h-11 items-center rounded-md border border-white/45 bg-[#0c2118]/45 px-5 text-sm font-semibold text-white backdrop-blur-[2px] transition-colors hover:bg-white/15"
              >
                {t('home.howItWorks')}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('public-analysis')}
                className="inline-flex h-11 items-center gap-2 rounded-md border border-white/45 bg-[#0c2118]/45 px-5 text-sm font-semibold text-white backdrop-blur-[2px] transition-colors hover:bg-white/15"
              >
                <MessageSquare className="h-4 w-4" />
                <span>{t('home.exploreGuidance')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping "WHAT YOU GET" Card matching reference screenshot 1 */}
      <div className="relative z-10 mx-auto -mt-14 max-w-[1320px] px-5 sm:px-8">
        <div className="max-w-[1040px] rounded-xl border border-[#e6decb] bg-[#fffdf8] px-6 py-6 shadow-[0_12px_32px_-12px_rgba(15,38,27,0.16)] sm:px-8 dark:border-[#24362c] dark:bg-[#14211a]">
          <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#536158] dark:text-[#9eb0a5]">
            {t('home.whatYouGet')}
          </p>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {whatYouGetItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.key} className="flex flex-col items-start gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#e4dbc9] bg-[#f4efe3] text-[#184230] dark:border-[#2a3f33] dark:bg-[#1c2e24] dark:text-[#c9a76a]">
                    <Icon className="h-4 w-4" strokeWidth={1.9} />
                  </div>
                  <span className="text-[13px] font-bold leading-snug text-[#1a2620] dark:text-[#f3efe6]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#b79662] dark:bg-[#c9a76a]" aria-hidden="true" />
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#b79662] dark:text-[#c9a76a]">
                {t('home.howItWorksEyebrow')}
              </span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-[#1a2620] dark:text-[#f3efe6]">
              {t('home.howItWorksHeading')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenLegalAid}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border border-[#e3dac8] bg-[#fffdf8] px-4 text-xs font-bold text-[#184230] transition-colors hover:bg-[#f2ece0] dark:border-[#24362c] dark:bg-[#14211a] dark:text-[#c9a76a] dark:hover:bg-[#1c2e24]"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>{t('home.directoryBtn')}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {howItWorksSteps.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-7 dark:border-[#24362c] dark:bg-[#14211a]"
            >
              <span className="font-mono-tabular text-xs font-bold text-[#b79662] dark:text-[#c9a76a]">
                {step.num}
              </span>
              <h3 className="mt-3 text-lg font-bold text-[#1a2620] dark:text-[#f3efe6]">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#536158] dark:text-[#9eb0a5]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* About Apna Wakeel Section matching reference screenshot 5 */}
      <section
        id="about-apna-wakeel"
        className="border-t border-[#e3dac8] bg-[#f4efe3]/55 dark:border-[#1c2d23] dark:bg-[#0c1611]"
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-3xl font-bold tracking-tight text-[#1a2620] sm:text-4xl dark:text-[#f3efe6]">
              {t('home.aboutHeading')}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#33423a] dark:text-[#dde5e0]">
              {t('home.aboutP1')}
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#33423a] dark:text-[#dde5e0]">
              {t('home.aboutP2')}
            </p>
          </div>

          <div className="flex justify-center lg:col-span-5">
            <div className="rounded-full p-2">
              <BrandLogo className="h-56 w-56 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.28)] sm:h-64 sm:w-64" />
            </div>
          </div>
        </div>
      </section>

      {/* Brass-bordered Footer matching reference screenshot 5 */}
      <footer className="border-t-2 border-[#b79662] bg-[#fffdf8] dark:border-[#c9a76a] dark:bg-[#0c1611]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-5 py-7 sm:px-8">
          <div className="flex items-center gap-3.5">
            <BrandLogo className="h-11 w-11 border border-[#e3dac8] dark:border-[#24362c]" />
            <p className="text-sm text-[#33423a] dark:text-[#e6ece8]">
              <strong className="font-bold text-[#1a2620] dark:text-white">{t('brand')}</strong>{' '}
              {t('home.footerText')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#536158] dark:text-[#9eb0a5]">
            <button
              type="button"
              onClick={onOpenLegalAid}
              className="hover:text-[#184230] dark:hover:text-[#c9a76a]"
            >
              {t('home.footerLegalAid')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('public-analysis')}
              className="hover:text-[#184230] dark:hover:text-[#c9a76a]"
            >
              {t('home.footerPublicAnalysis')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
