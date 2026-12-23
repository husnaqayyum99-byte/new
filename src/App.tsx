import { onAuthStateChanged, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AuthPages } from './components/AuthPages.tsx';
import { ClarificationModal } from './components/ClarificationModal.tsx';
import { Header, type PageRoute } from './components/Header.tsx';
import { HomePage } from './components/HomePage.tsx';
import { LegalAidDirectoryModal } from './components/LegalAidDirectoryModal.tsx';
import { PublicAnalysisPage } from './components/PublicAnalysisPage.tsx';
import { RoadmapDashboard } from './components/RoadmapDashboard.tsx';
import { WorkspaceLayout, type WorkspaceSection } from './components/WorkspaceLayout.tsx';
import {
  ChatComposerView,
  DashboardView,
  DocumentsView,
  SettingsView,
  VoiceView,
} from './components/WorkspacePages.tsx';
import { useTranslation } from 'react-i18next';
import { applyLanguageDirection, getInitialLanguage } from './i18n/config.ts';
import {
  auth,
  authFetch,
  createEmailAccount,
  getOptionalIdToken,
  logOut,
  reloadCurrentUser,
  requestPasswordReset,
  resendVerificationEmail,
  signInWithEmail,
  signInWithGoogle,
} from './lib/firebase.ts';
import type {
  AppLanguage,
  ClarificationQA,
  ClarificationQuestion,
  LegalAidContact,
  LegalDomainId,
  NavigateResponse,
  RoadmapPayload,
  SafetySignalLevel,
  SavedRoadmapRecord,
} from './types/legal.ts';
import { buildClarificationSavePayload } from './utils/evidenceDisplay.ts';

const WORKSPACE_ROUTES: WorkspaceSection[] = [
  'dashboard',
  'chat',
  'documents',
  'voice',
  'settings',
];

function isWorkspaceRoute(route: PageRoute): route is WorkspaceSection {
  return WORKSPACE_ROUTES.includes(route as WorkspaceSection);
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('aw-theme') === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });
  const { t } = useTranslation();
  const [language, setLanguage] = useState<AppLanguage>(() => getInitialLanguage());
  const [route, setRoute] = useState<PageRoute>('home');

  const [user, setUser] = useState<User | null>(null);
  const [verificationUser, setVerificationUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Legal inquiry state (shared across Public Analysis, Chat, Voice)
  const [queryText, setQueryText] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<LegalDomainId | undefined>(undefined);
  const [province, setProvince] = useState('Khyber Pakhtunkhwa');
  const [district, setDistrict] = useState('Chitral (Lower & Upper)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);

  // Clarification modal & preserved Q&A context
  const [clarificationQuestions, setClarificationQuestions] = useState<
    ClarificationQuestion[] | null
  >(null);
  const [clarificationUrgency, setClarificationUrgency] = useState<
    'Routine' | 'Priority' | 'Urgent' | undefined
  >(undefined);
  const [clarificationUrgentContacts, setClarificationUrgentContacts] = useState<
    LegalAidContact[] | undefined
  >(undefined);
  const [clarificationSafetyLevel, setClarificationSafetyLevel] = useState<
    SafetySignalLevel | undefined
  >(undefined);
  const [clarificationSafetyGuidance, setClarificationSafetyGuidance] = useState<
    string[] | undefined
  >(undefined);
  const [savedClarifications, setSavedClarifications] = useState<
    Record<string, string> | undefined
  >(undefined);
  const [savedClarificationQA, setSavedClarificationQA] = useState<
    ClarificationQA[] | undefined
  >(undefined);

  // Active Roadmap state
  const [activeRoadmap, setActiveRoadmap] = useState<RoadmapPayload | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<number | null>(null);
  const [checkedDocuments, setCheckedDocuments] = useState<string[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSavingRoadmap, setIsSavingRoadmap] = useState(false);

  // Saved Roadmaps / Conversations from PostgreSQL
  const [savedRoadmaps, setSavedRoadmaps] = useState<SavedRoadmapRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Directory Modal
  const [showDirectory, setShowDirectory] = useState(false);
  const [directoryContacts, setDirectoryContacts] = useState<LegalAidContact[]>([]);

  // Apply light/dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('aw-theme', theme);
  }, [theme]);

  // Apply saved language direction and script on mount
  useEffect(() => {
    applyLanguageDirection(language);
  }, [language]);

  const handleLanguageChange = (lang: AppLanguage) => {
    setLanguage(lang);
    applyLanguageDirection(lang);
  };

  const fetchSavedRoadmaps = useCallback(async () => {
    if (!auth.currentUser) {
      setSavedRoadmaps([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const res = await authFetch('/api/roadmaps');
      if (!res.ok) throw new Error('Failed to load saved roadmaps');
      const data = (await res.json()) as { roadmaps: SavedRoadmapRecord[] };
      setSavedRoadmaps(data.roadmaps ?? []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setAuthLoading(false);
      if (nextUser && !nextUser.emailVerified) {
        setUser(null);
        setVerificationUser(nextUser);
        setSavedRoadmaps([]);
        setRoute('verify-email');
        return;
      }

      setVerificationUser(null);
      setUser(nextUser);
      if (nextUser) {
        setRoute((current) => (current === 'verify-email' ? 'dashboard' : current));
      }
      if (nextUser) {
        try {
          await authFetch('/api/auth/sync', { method: 'POST' });
          await fetchSavedRoadmaps();
        } catch (err) {
          console.error('User sync error:', err);
        }
      } else {
        setSavedRoadmaps([]);
        setRoute((current) => (current === 'verify-email' ? 'login' : current));
      }
    });
    return () => unsubscribe();
  }, [fetchSavedRoadmaps]);

  useEffect(() => {
    fetch('/api/directory')
      .then((r) => r.json())
      .then((data: { legalAid?: LegalAidContact[] }) => {
        if (Array.isArray(data.legalAid)) {
          setDirectoryContacts(data.legalAid);
        }
      })
      .catch(() => {
        // Directory loads lazily when opened
      });
  }, []);

  const handleNavigate = (nextRoute: PageRoute, sectionId?: string) => {
    if (isWorkspaceRoute(nextRoute) && !user && !authLoading) {
      setRoute(verificationUser ? 'verify-email' : 'login');
      return;
    }
    setRoute(nextRoute);
    if (nextRoute === 'home' && sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSignIn = async () => {
    const { user: signedInUser } = await signInWithGoogle();
    if (signedInUser.emailVerified) {
      setRoute('dashboard');
    } else {
      setVerificationUser(signedInUser);
      setRoute('verify-email');
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    const signedInUser = await signInWithEmail(email, password);
    if (signedInUser.emailVerified) {
      setRoute('dashboard');
    } else {
      setVerificationUser(signedInUser);
      setRoute('verify-email');
    }
  };

  const handleEmailSignUp = async (email: string, password: string) => {
    const newUser = await createEmailAccount(email, password);
    setVerificationUser(newUser);
    setRoute('verify-email');
  };

  const handleRefreshVerification = async () => {
    const refreshedUser = await reloadCurrentUser();
    if (!refreshedUser.emailVerified) return false;

    await authFetch('/api/auth/sync', { method: 'POST' });
    await fetchSavedRoadmaps();
    setVerificationUser(null);
    setUser(refreshedUser);
    setRoute('dashboard');
    return true;
  };

  const clearClarificationModal = () => {
    setClarificationQuestions(null);
    setClarificationUrgency(undefined);
    setClarificationUrgentContacts(undefined);
    setClarificationSafetyLevel(undefined);
    setClarificationSafetyGuidance(undefined);
  };

  const clearClarificationContext = () => {
    clearClarificationModal();
    setSavedClarifications(undefined);
    setSavedClarificationQA(undefined);
  };

  const handleSignOut = async () => {
    await logOut();
    setVerificationUser(null);
    setUser(null);
    setActiveSavedId(null);
    setActiveRoadmap(null);
    clearClarificationContext();
    setRoute('home');
  };

  const runNavigationRequest = async (opts: {
    clarifications?: Record<string, string>;
    clarificationQA?: ClarificationQA[];
    skipClarifications?: boolean;
    targetView?: 'public-analysis' | 'chat';
  }) => {
    setIsSubmitting(true);
    setIntakeError(null);
    const activeClarifications = opts.skipClarifications ? undefined : opts.clarifications;
    const activeClarificationQA = opts.skipClarifications ? undefined : opts.clarificationQA;

    if (opts.skipClarifications) {
      setSavedClarifications(undefined);
      setSavedClarificationQA(undefined);
    } else if (activeClarifications || activeClarificationQA) {
      setSavedClarifications(activeClarifications);
      setSavedClarificationQA(activeClarificationQA);
    } else {
      // Fresh initial inquiry: clear stale Q&A from any prior inquiry before calling the backend.
      setSavedClarifications(undefined);
      setSavedClarificationQA(undefined);
    }

    try {
      const token = await getOptionalIdToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/navigate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          queryText,
          selectedDomain,
          language,
          province,
          district,
          clarifications: activeClarifications,
          clarificationQA: activeClarificationQA,
          skipClarifications: opts.skipClarifications ?? false,
        }),
      });

      const data = (await res.json()) as NavigateResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate legal roadmap.');
      }

      if (data.status === 'clarification_needed' && data.clarifications) {
        setClarificationQuestions(data.clarifications);
        setClarificationUrgency(data.urgency);
        setClarificationUrgentContacts(data.urgentContacts);
        setClarificationSafetyLevel(data.safetyLevel);
        setClarificationSafetyGuidance(data.safetyGuidance);
        return;
      }

      if (data.status === 'roadmap_ready' && data.roadmap) {
        clearClarificationModal();
        if (data.roadmap.clarificationContext?.length) {
          setSavedClarificationQA(data.roadmap.clarificationContext);
        }
        setActiveRoadmap(data.roadmap);
        setActiveSavedId(data.savedRoadmapId ?? null);
        setCheckedDocuments([]);
        setCompletedSteps([]);
        if (opts.targetView) {
          setRoute(opts.targetView);
        } else if (user) {
          setRoute('chat');
        } else {
          setRoute('public-analysis');
        }
        if (data.savedRoadmapId) {
          fetchSavedRoadmaps();
        }
      }
    } catch (err) {
      setIntakeError(err instanceof Error ? err.message : 'Unexpected error occurred.');
      clearClarificationModal();
    } finally {
      setIsSubmitting(false);
    }
  };

  const persistProgress = async (
    roadmapId: number,
    nextDocs: string[],
    nextSteps: number[],
  ) => {
    if (!auth.currentUser) return;
    try {
      await authFetch(`/api/roadmaps/${roadmapId}/progress`, {
        method: 'PATCH',
        body: JSON.stringify({
          checkedDocuments: nextDocs,
          completedSteps: nextSteps,
        }),
      });
      setSavedRoadmaps((prev) =>
        prev.map((item) =>
          item.id === roadmapId
            ? { ...item, checkedDocuments: nextDocs, completedSteps: nextSteps }
            : item,
        ),
      );
    } catch (err) {
      console.error('Failed to sync progress:', err);
    }
  };

  const handleToggleDocument = (docId: string) => {
    const nextDocs = checkedDocuments.includes(docId)
      ? checkedDocuments.filter((id) => id !== docId)
      : [...checkedDocuments, docId];
    setCheckedDocuments(nextDocs);
    if (activeSavedId) persistProgress(activeSavedId, nextDocs, completedSteps);
  };

  const handleToggleStep = (stepNumber: number) => {
    const nextSteps = completedSteps.includes(stepNumber)
      ? completedSteps.filter((n) => n !== stepNumber)
      : [...completedSteps, stepNumber];
    setCompletedSteps(nextSteps);
    if (activeSavedId) persistProgress(activeSavedId, checkedDocuments, nextSteps);
  };

  const handleToggleDocInList = (roadmapId: number, docId: string) => {
    const target = savedRoadmaps.find((r) => r.id === roadmapId);
    if (!target) return;
    const current = target.checkedDocuments ?? [];
    const nextDocs = current.includes(docId)
      ? current.filter((d) => d !== docId)
      : [...current, docId];
    setSavedRoadmaps((prev) =>
      prev.map((r) => (r.id === roadmapId ? { ...r, checkedDocuments: nextDocs } : r)),
    );
    if (activeSavedId === roadmapId) setCheckedDocuments(nextDocs);
    persistProgress(roadmapId, nextDocs, target.completedSteps ?? []);
  };

  const handleSaveCurrentRoadmap = async () => {
    if (!activeRoadmap) return;
    if (!user) {
      setRoute('login');
      return;
    }

    setIsSavingRoadmap(true);
    try {
      const res = await authFetch('/api/roadmaps', {
        method: 'POST',
        body: JSON.stringify({
          queryText: queryText || activeRoadmap.summaryTitle,
          language,
          province: activeRoadmap.jurisdiction,
          district: activeRoadmap.district,
          clarifications: savedClarifications,
          clarificationQA: savedClarificationQA ?? activeRoadmap.clarificationContext,
          roadmap: activeRoadmap,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { roadmap: SavedRoadmapRecord };
        setActiveSavedId(data.roadmap.id);
        await fetchSavedRoadmaps();
      }
    } catch (err) {
      console.error('Save roadmap failed:', err);
    } finally {
      setIsSavingRoadmap(false);
    }
  };

  const handleOpenSavedRoadmap = (record: SavedRoadmapRecord) => {
    clearClarificationModal();
    setSavedClarifications(record.clarifications ?? undefined);
    setSavedClarificationQA(record.roadmapJson.clarificationContext ?? undefined);
    setActiveRoadmap(record.roadmapJson);
    setActiveSavedId(record.id);
    setCheckedDocuments(record.checkedDocuments ?? []);
    setCompletedSteps(record.completedSteps ?? []);
    setRoute('chat');
  };

  const handleDeleteSavedRoadmap = async (id: number) => {
    try {
      const res = await authFetch(`/api/roadmaps/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setSavedRoadmaps((prev) => prev.filter((r) => r.id !== id));
        if (activeSavedId === id) {
          setActiveSavedId(null);
          setActiveRoadmap(null);
          clearClarificationContext();
        }
      }
    } catch (err) {
      console.error('Delete roadmap failed:', err);
    }
  };

  const handleNewChat = () => {
    setActiveRoadmap(null);
    setActiveSavedId(null);
    setQueryText('');
    setIntakeError(null);
    clearClarificationContext();
    setRoute(user ? 'chat' : 'public-analysis');
  };

  // Authenticated Sidebar Workspace Routes (Dashboard, Chat, Documents, Voice, Settings)
  if (user && isWorkspaceRoute(route)) {
    const headerTitleMap: Record<WorkspaceSection, string> = {
      dashboard: t('workspace.header.dashboard'),
      chat: activeRoadmap ? activeRoadmap.summaryTitle : t('workspace.header.newChat'),
      documents: t('workspace.header.documents'),
      voice: t('workspace.header.voice'),
      settings: t('workspace.header.settings'),
    };

    return (
      <>
        <WorkspaceLayout
          section={route}
          headerTitle={headerTitleMap[route]}
          user={user}
          conversations={savedRoadmaps}
          activeConversationId={activeSavedId}
          onSelectConversation={handleOpenSavedRoadmap}
          onNewChat={handleNewChat}
          onSelectSection={(sec) => {
            if (sec === 'chat' && !activeRoadmap) setIntakeError(null);
            setRoute(sec);
          }}
          onLogOut={handleSignOut}
          onGoHome={() => setRoute('home')}
          language={language}
          onChangeLanguage={handleLanguageChange}
          theme={theme}
          onToggleTheme={setTheme}
        >
          {route === 'dashboard' && (
            <DashboardView
              user={user}
              conversations={savedRoadmaps}
              loading={historyLoading}
              onStartConversation={handleNewChat}
              onOpenConversation={handleOpenSavedRoadmap}
              onDeleteConversation={handleDeleteSavedRoadmap}
            />
          )}

          {route === 'chat' &&
            (activeRoadmap ? (
              <RoadmapDashboard
                roadmap={activeRoadmap}
                language={language}
                checkedDocuments={checkedDocuments}
                completedSteps={completedSteps}
                onToggleDocument={handleToggleDocument}
                onToggleStep={handleToggleStep}
                onBackToIntake={handleNewChat}
                isSaved={activeSavedId !== null}
                isSaving={isSavingRoadmap}
                onSaveRoadmap={handleSaveCurrentRoadmap}
              />
            ) : (
              <ChatComposerView
                queryText={queryText}
                onChangeQuery={setQueryText}
                selectedDomain={selectedDomain}
                onSelectDomain={setSelectedDomain}
                province={province}
                onChangeProvince={setProvince}
                district={district}
                onChangeDistrict={setDistrict}
                language={language}
                isSubmitting={isSubmitting}
                errorMsg={intakeError}
                onSubmit={() => runNavigationRequest({ targetView: 'chat' })}
                onOpenVoice={() => setRoute('voice')}
              />
            ))}

          {route === 'documents' && (
            <DocumentsView
              conversations={savedRoadmaps}
              language={language}
              onToggleDoc={handleToggleDocInList}
              onOpenRoadmap={handleOpenSavedRoadmap}
              onStartNew={handleNewChat}
            />
          )}

          {route === 'voice' && (
            <VoiceView
              language={language}
              transcript={queryText}
              onChangeTranscript={setQueryText}
              isSubmitting={isSubmitting}
              errorMsg={intakeError}
              onSubmitTranscript={() => runNavigationRequest({ targetView: 'chat' })}
            />
          )}

          {route === 'settings' && (
            <SettingsView
              user={user}
              theme={theme}
              onToggleTheme={setTheme}
              language={language}
              onChangeLanguage={handleLanguageChange}
              province={province}
              onChangeProvince={setProvince}
              district={district}
              onChangeDistrict={setDistrict}
            />
          )}
        </WorkspaceLayout>

        {clarificationQuestions && (
          <ClarificationModal
            questions={clarificationQuestions}
            isSubmitting={isSubmitting}
            urgency={clarificationUrgency}
            urgentContacts={clarificationUrgentContacts}
            safetyLevel={clarificationSafetyLevel}
            safetyGuidance={clarificationSafetyGuidance}
            onSubmitAnswers={(answers) => {
              const payload = buildClarificationSavePayload(clarificationQuestions, answers);
              runNavigationRequest({ ...payload, targetView: 'chat' });
            }}
            onSkip={() => runNavigationRequest({ skipClarifications: true, targetView: 'chat' })}
            onClose={clearClarificationModal}
          />
        )}

        {showDirectory && (
          <LegalAidDirectoryModal
            contacts={
              directoryContacts.length > 0
                ? directoryContacts
                : activeRoadmap?.legalAidContacts ?? []
            }
            onClose={() => setShowDirectory(false)}
          />
        )}
      </>
    );
  }

  // Public Pages (Homepage, Login, Forgot Password, Reset Password, Public Analysis)
  return (
    <div className="flex min-h-screen flex-col bg-[#faf6ee] text-[#1a2620] dark:bg-[#0c1611] dark:text-[#f3efe6]">
      <Header
        currentRoute={route}
        language={language}
        onChangeLanguage={handleLanguageChange}
        theme={theme}
        onToggleTheme={setTheme}
        user={user}
        onNavigate={handleNavigate}
        showUtilityBar={route === 'home'}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenLegalAid={() => setShowDirectory(true)}
            isAuthenticated={Boolean(user)}
          />
        )}

        {(route === 'login' ||
          route === 'signup' ||
          route === 'forgot-password' ||
          route === 'verify-email') && (
          <AuthPages
            mode={route}
            onGoogleSignIn={handleSignIn}
            onEmailSignIn={handleEmailSignIn}
            onEmailSignUp={handleEmailSignUp}
            onPasswordReset={requestPasswordReset}
            onResendVerification={() => resendVerificationEmail(verificationUser)}
            onRefreshVerification={handleRefreshVerification}
            onSignOut={handleSignOut}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'public-analysis' &&
          (activeRoadmap ? (
            <RoadmapDashboard
              roadmap={activeRoadmap}
              language={language}
              checkedDocuments={checkedDocuments}
              completedSteps={completedSteps}
              onToggleDocument={handleToggleDocument}
              onToggleStep={handleToggleStep}
              onBackToIntake={() => {
                setActiveRoadmap(null);
                setActiveSavedId(null);
                clearClarificationContext();
              }}
              isSaved={activeSavedId !== null}
              isSaving={isSavingRoadmap}
              onSaveRoadmap={handleSaveCurrentRoadmap}
            />
          ) : (
            <PublicAnalysisPage
              queryText={queryText}
              onChangeQuery={setQueryText}
              selectedDomain={selectedDomain}
              onSelectDomain={setSelectedDomain}
              province={province}
              onChangeProvince={setProvince}
              district={district}
              onChangeDistrict={setDistrict}
              isSubmitting={isSubmitting}
              errorMsg={intakeError}
              onSubmit={() => runNavigationRequest({ targetView: 'public-analysis' })}
              onBackHome={() => handleNavigate('home')}
            />
          ))}
      </main>

      {clarificationQuestions && (
        <ClarificationModal
          questions={clarificationQuestions}
          isSubmitting={isSubmitting}
          urgency={clarificationUrgency}
          urgentContacts={clarificationUrgentContacts}
          safetyLevel={clarificationSafetyLevel}
          safetyGuidance={clarificationSafetyGuidance}
          onSubmitAnswers={(answers) => {
            const payload = buildClarificationSavePayload(clarificationQuestions, answers);
            runNavigationRequest({
              ...payload,
              targetView: user ? 'chat' : 'public-analysis',
            });
          }}
          onSkip={() =>
            runNavigationRequest({
              skipClarifications: true,
              targetView: user ? 'chat' : 'public-analysis',
            })
          }
          onClose={clearClarificationModal}
        />
      )}

      {showDirectory && (
        <LegalAidDirectoryModal
          contacts={
            directoryContacts.length > 0
              ? directoryContacts
              : activeRoadmap?.legalAidContacts ?? []
          }
          onClose={() => setShowDirectory(false)}
        />
      )}
    </div>
  );
}
