import { ArrowLeft, CheckCircle2, Eye, EyeOff, Info, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from './BrandLogo.tsx';
import type { PageRoute } from './Header.tsx';

interface AuthPageProps {
  mode: 'login' | 'signup' | 'forgot-password' | 'verify-email';
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onResendVerification: () => Promise<void>;
  onRefreshVerification: () => Promise<boolean>;
  onSignOut: () => Promise<void>;
  onNavigate: (route: PageRoute) => void;
}

export function AuthPages({
  mode,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  onResendVerification,
  onRefreshVerification,
  onSignOut,
  onNavigate,
}: AuthPageProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formNoticeKey, setFormNoticeKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleGoogle = async () => {
    setFormNoticeKey(null);
    setBusy(true);
    try {
      await onGoogleSignIn();
    } catch {
      setFormNoticeKey('auth.notices.googleFailed');
    } finally {
      setBusy(false);
    }
  };

  const handleEmailFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'verify-email') return;
    setFormNoticeKey(null);

    if (!email.trim()) {
      setFormNoticeKey('auth.notices.emailRequired');
      return;
    }
    if ((mode === 'login' || mode === 'signup') && !password) {
      setFormNoticeKey('auth.notices.passwordRequired');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setFormNoticeKey('auth.notices.passwordShort');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setFormNoticeKey('auth.notices.passwordMismatch');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        await onEmailSignIn(email.trim(), password);
      } else if (mode === 'signup') {
        await onEmailSignUp(email.trim(), password);
      } else {
        await onPasswordReset(email.trim());
        setFormNoticeKey('auth.notices.resetEmailSent');
      }
    } catch (error: unknown) {
      const errorCode =
        error && typeof error === 'object' && 'code' in error ? error.code : null;
      if (mode === 'forgot-password' && errorCode === 'auth/user-not-found') {
        setFormNoticeKey('auth.notices.resetEmailSent');
      } else {
        setFormNoticeKey(
          mode === 'login'
            ? 'auth.notices.loginFailed'
            : mode === 'signup'
              ? 'auth.notices.signupFailed'
              : 'auth.notices.resetEmailFailed',
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setFormNoticeKey(null);
    setBusy(true);
    try {
      await onResendVerification();
      setFormNoticeKey('auth.notices.verificationSent');
    } catch {
      setFormNoticeKey('auth.notices.verificationFailed');
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    setFormNoticeKey(null);
    setBusy(true);
    try {
      const verified = await onRefreshVerification();
      if (!verified) setFormNoticeKey('auth.notices.emailNotVerified');
    } catch {
      setFormNoticeKey('auth.notices.verificationCheckFailed');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setFormNoticeKey(null);
    setBusy(true);
    try {
      await onSignOut();
    } catch {
      setFormNoticeKey('auth.notices.signOutFailed');
    } finally {
      setBusy(false);
    }
  };

  const notice = formNoticeKey ? (
    <div className="flex items-start gap-2.5 rounded-lg border border-[#dfd5c1] border-s-[3px] border-s-[#b79662] bg-[#faf6ee] p-3 text-xs leading-relaxed text-[#33423a] dark:border-[#24362c] dark:border-s-[#c9a76a] dark:bg-[#0c1611] dark:text-[#dce5df]">
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b79662] dark:text-[#c9a76a]" />
      <span>{t(formNoticeKey)}</span>
    </div>
  ) : null;

  return (
    <div className="flex min-h-[calc(100vh-70px)] items-center justify-center bg-[#faf6ee] px-5 py-12 dark:bg-[#0c1611]">
      <div className="w-full max-w-md rounded-xl border border-[#e3dac8] bg-[#fffdf8] p-7 shadow-[0_14px_34px_-16px_rgba(15,38,27,0.18)] sm:p-8 dark:border-[#24362c] dark:bg-[#14211a]">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo className="h-16 w-16 border border-[#e3dac8] dark:border-[#2a3f33]" />
          <div className="mt-4 flex items-center gap-2.5">
            <span className="h-[1.5px] w-5 bg-[#b79662] dark:bg-[#c9a76a]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b79662] dark:text-[#c9a76a]">
              {t('auth.eyebrow')}
            </span>
            <span className="h-[1.5px] w-5 bg-[#b79662] dark:bg-[#c9a76a]" />
          </div>

          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-[#1a2620] dark:text-[#f3efe6]">
            {mode === 'login' && t('auth.welcomeBack')}
            {mode === 'signup' && t('auth.createTitle')}
            {mode === 'forgot-password' && t('auth.forgotTitle')}
            {mode === 'verify-email' && t('auth.verifyTitle')}
          </h1>

          <p className="mt-1.5 text-sm text-[#536158] dark:text-[#9eb0a5]">
            {mode === 'login' && t('auth.loginSubtitle')}
            {mode === 'signup' && t('auth.createSubtitle')}
            {mode === 'forgot-password' && t('auth.forgotSubtitle')}
            {mode === 'verify-email' && t('auth.verifySubtitle')}
          </p>
        </div>

        {(mode === 'login' || mode === 'signup') && (
          <>
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-md bg-[#184230] px-4 text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#133627] disabled:opacity-60 dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#c9a76a]" />
              <span>{busy ? t('auth.signingIn') : t('auth.continueGoogle')}</span>
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-[#6e7d74] dark:text-[#86998d]">
              <span className="h-px flex-1 bg-[#e3dac8] dark:bg-[#24362c]" />
              <span>{t('auth.or')}</span>
              <span className="h-px flex-1 bg-[#e3dac8] dark:bg-[#24362c]" />
            </div>
          </>
        )}

        {mode === 'verify-email' ? (
          <div className="space-y-4">
            {notice}
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={busy}
              className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#f4efe3] text-sm font-semibold text-[#1a2620] transition-colors hover:bg-[#e8e0cf] disabled:opacity-60 dark:border-[#2e4337] dark:bg-[#1f3228] dark:text-[#f3efe6] dark:hover:bg-[#274033]"
            >
              {t('auth.resendVerificationBtn')}
            </button>
            <button
              type="button"
              onClick={handleRefreshVerification}
              disabled={busy}
              className="h-10 w-full rounded-md bg-[#184230] text-sm font-semibold text-[#fffdf8] transition-colors hover:bg-[#133627] disabled:opacity-60 dark:bg-[#2b7a57] dark:hover:bg-[#328c64]"
            >
              {t('auth.refreshVerificationBtn')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailFormSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold text-[#1a2620] dark:text-[#e6ece8]"
              >
                {t('auth.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-[#6e7d74] dark:text-[#86998d]" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={busy}
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPlaceholder')}
                  className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] pe-3 ps-9 text-sm text-[#1a2620] placeholder:text-[#78867d] focus:border-[#184230] focus:outline-none disabled:opacity-60 dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6] dark:focus:border-[#c9a76a]"
                />
              </div>
            </div>

            {(mode === 'login' || mode === 'signup') && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-semibold text-[#1a2620] dark:text-[#e6ece8]"
                  >
                    {t('auth.passwordLabel')}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormNoticeKey(null);
                        onNavigate('forgot-password');
                      }}
                      className="text-xs font-semibold text-[#184230] hover:underline dark:text-[#c9a76a]"
                    >
                      {t('auth.forgotLink')}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-[#6e7d74] dark:text-[#86998d]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                    disabled={busy}
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] pe-10 ps-9 text-sm text-[#1a2620] placeholder:text-[#78867d] focus:border-[#184230] focus:outline-none disabled:opacity-60 dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6] dark:focus:border-[#c9a76a]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={t('auth.togglePassword')}
                    className="absolute end-2.5 top-2.5 rounded p-0.5 text-[#6e7d74] hover:text-[#1a2620] dark:text-[#86998d] dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="mb-1.5 block text-xs font-semibold text-[#1a2620] dark:text-[#e6ece8]"
                >
                  {t('auth.confirmPasswordLabel')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-[#6e7d74] dark:text-[#86998d]" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    disabled={busy}
                    dir="ltr"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#faf6ee] pe-10 ps-9 text-sm text-[#1a2620] placeholder:text-[#78867d] focus:border-[#184230] focus:outline-none disabled:opacity-60 dark:border-[#2e4337] dark:bg-[#0c1611] dark:text-[#f3efe6] dark:focus:border-[#c9a76a]"
                  />
                </div>
              </div>
            )}

            {notice}

            <button
              type="submit"
              disabled={busy}
              className="h-10 w-full rounded-md border border-[#d6ccb7] bg-[#f4efe3] text-sm font-semibold text-[#1a2620] transition-colors hover:bg-[#e8e0cf] disabled:opacity-60 dark:border-[#2e4337] dark:bg-[#1f3228] dark:text-[#f3efe6] dark:hover:bg-[#274033]"
            >
              {mode === 'login' && (busy ? t('auth.signingIn') : t('auth.loginEmailBtn'))}
              {mode === 'signup' && (busy ? t('auth.signingIn') : t('auth.createAccountBtn'))}
              {mode === 'forgot-password' && (busy ? t('auth.signingIn') : t('auth.sendResetBtn'))}
            </button>
          </form>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#e3dac8] pt-4 text-xs dark:border-[#24362c]">
          {mode === 'login' ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('public-analysis')}
                className="font-semibold text-[#184230] hover:underline dark:text-[#c9a76a]"
              >
                {t('auth.exploreWithoutAccount')}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className="font-semibold text-[#184230] hover:underline dark:text-[#c9a76a]"
              >
                {t('auth.createAccountLink')}
              </button>
            </>
          ) : mode === 'verify-email' ? (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="text-[#536158] hover:text-[#1a2620] dark:text-[#9eb0a5] dark:hover:text-white"
            >
              {t('auth.signOut')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setFormNoticeKey(null);
                onNavigate('login');
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#184230] hover:underline dark:text-[#c9a76a]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{t('auth.backToLogin')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
