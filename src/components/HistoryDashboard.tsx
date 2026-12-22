import type { User } from 'firebase/auth';
import { Download, FileText, FolderOpen, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppLanguage, LegalDomainId, SavedRoadmapRecord } from '../types/legal.ts';
import { exportRoadmapPdf } from '../utils/pdfExport.ts';

interface HistoryDashboardProps {
  user: User | null;
  roadmaps: SavedRoadmapRecord[];
  loading: boolean;
  errorMsg: string | null;
  language: AppLanguage;
  onSignIn: () => void;
  onOpenRoadmap: (record: SavedRoadmapRecord) => void;
  onDeleteRoadmap: (id: number) => void;
  onStartNew: () => void;
}

export function HistoryDashboard({
  user,
  roadmaps,
  loading,
  errorMsg,
  language,
  onSignIn,
  onOpenRoadmap,
  onDeleteRoadmap,
  onStartNew,
}: HistoryDashboardProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState<'all' | LegalDomainId>('all');

  const filtered = useMemo(() => {
    return roadmaps.filter((r) => {
      if (domainFilter !== 'all' && r.domain !== domainFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.queryText.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q)
      );
    });
  }, [roadmaps, search, domainFilter]);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FileText className="mx-auto h-8 w-8 text-amber-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">{t('history.signInPromptTitle')}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {t('history.signInPromptBody')}
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {t('auth.signIn')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('history.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('history.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={onStartNew}
          className="h-9 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
        >
          {t('roadmap.backBtn')}
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved queries or district..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pe-3 ps-9 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
          />
        </div>

        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value as 'all' | LegalDomainId)}
          aria-label="Filter by legal category"
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
        >
          <option value="all">All Legal Categories</option>
          {(
            [
              'identity_docs',
              'family_marriage',
              'child_protection',
              'harassment_protection',
              'fraud_cybercrime',
              'land_property',
              'inheritance_succession',
              'accidents_traffic',
              'police_fir',
            ] as LegalDomainId[]
          ).map((d) => (
            <option key={d} value={d}>
              {t(`domains.${d}`)}
            </option>
          ))}
        </select>
      </div>

      {errorMsg && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <FolderOpen className="mx-auto h-8 w-8 text-slate-400" />
          <h2 className="mt-3 text-base font-semibold text-slate-900">{t('history.emptyTitle')}</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">{t('history.emptyBody')}</p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            {t('roadmap.backBtn')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const totalSteps = item.roadmapJson.steps.length;
            const totalDocs = item.roadmapJson.documents.length;
            const doneSteps = item.completedSteps?.length ?? 0;
            const checkedDocs = item.checkedDocuments?.length ?? 0;

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-amber-700">
                      {t(`domains.${item.domain}`)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.district}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-tabular">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h2 className="mt-1 truncate text-base font-bold text-slate-900">{item.title}</h2>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-600">{item.queryText}</p>

                  <div className="font-tabular mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>
                      {doneSteps}/{totalSteps} {t('history.stepsDone')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {checkedDocs}/{totalDocs} {t('history.docsChecked')}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRoadmap(item)}
                    className="inline-flex h-9 items-center rounded-lg bg-slate-900 px-3.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {t('history.openBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      exportRoadmapPdf(
                        item.roadmapJson,
                        language,
                        item.checkedDocuments ?? [],
                        item.completedSteps ?? [],
                      )
                    }
                    title={t('roadmap.downloadPdf')}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRoadmap(item.id)}
                    aria-label={t('history.deleteBtn')}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
