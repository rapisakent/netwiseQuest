import { ArrowLeft, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiRequest, ApiError, setSessionToken } from '../api';
import type { UserProfile, UserProgress } from '../types';
import {
  clearCachedGoogleAccessToken,
  signInWithGooglePopup,
} from '../utils/firebaseAuth';
import { AuthCard } from './auth/AuthCard';
import { InputField } from './auth/InputField';
import { LoginForm } from './auth/LoginForm';
import { PasswordField } from './auth/PasswordField';
import { PrimaryButton } from './auth/PrimaryButton';
import {
  SignupForm,
  type PublicInstructorOption,
  type SignupSubmitPayload,
} from './auth/SignupForm';
import {
  AdminLoginCard,
  PendingApprovalScreen,
  RejectedScreen,
  VerifyEmailScreen,
} from './auth/StatusScreen';

interface AuthFlowProps {
  initialMode?: 'signup' | 'login';
  onAuthenticated: (user: UserProfile, progress: UserProgress) => void;
}

type AuthScreen =
  | 'login'
  | 'signup'
  | 'admin-login'
  | 'verify'
  | 'pending'
  | 'denied'
  | 'forgot'
  | 'reset';

interface RejectedPayload {
  email: string;
  password: string;
  reason: string;
  role: 'student' | 'instructor' | 'admin';
  cohort?: string;
  managedSections?: string[];
}

const isValidAnyEmail = (val: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(val.trim()) && val.trim().length <= 254;
const isStrongPassword = (val: string) =>
  val.length >= 8 && /[A-Za-z]/.test(val) && /\d/.test(val);

function playLoginDing() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(1046.5, now);
    gain1.gain.setValueAtTime(0.001, now);
    gain1.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.17);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1318.5, now + 0.09);
    gain2.gain.setValueAtTime(0.001, now + 0.09);
    gain2.gain.exponentialRampToValueAtTime(0.14, now + 0.11);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.09);
    osc2.stop(now + 0.36);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 500);
  } catch {
    // ignore Web Audio restrictions
  }
}

function resolveInitialScreen(initialMode: 'signup' | 'login'): AuthScreen {
  if (typeof window === 'undefined') return initialMode;
  const pathname = window.location.pathname.toLowerCase();
  if (pathname === '/admin-login') return 'admin-login';
  if (pathname === '/verify') return 'verify';
  if (pathname === '/pending') return 'pending';
  if (pathname === '/denied') return 'denied';
  return initialMode;
}

export function AuthFlow({ initialMode = 'login', onAuthenticated }: AuthFlowProps) {
  const [screen, setScreen] = useState<AuthScreen>(() => resolveInitialScreen(initialMode));
  const [hasAdmin, setHasAdmin] = useState(true);
  const [instructors, setInstructors] = useState<PublicInstructorOption[]>([]);

  const [loginError, setLoginError] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginShake, setLoginShake] = useState(false);

  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminShake, setAdminShake] = useState(false);

  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleAccessToken, setGoogleAccessToken] = useState('');
  const [googleLinkedEmail, setGoogleLinkedEmail] = useState('');

  const [verifyMode, setVerifyMode] = useState<'signup' | 'reset'>('signup');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyInfo, setVerifyInfo] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [resetTicket, setResetTicket] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const [pendingRole, setPendingRole] = useState<'student' | 'instructor'>('student');
  const [pendingEmail, setPendingEmail] = useState('');
  const [rejectedState, setRejectedState] = useState<RejectedPayload | null>(null);
  const [reapplyError, setReapplyError] = useState('');
  const [reapplyLoading, setReapplyLoading] = useState(false);

  const navigateScreen = useCallback((next: AuthScreen) => {
    setScreen(next);
    const pathMap: Record<AuthScreen, string> = {
      login: '/auth',
      signup: '/auth',
      'admin-login': '/admin-login',
      verify: '/verify',
      pending: '/pending',
      denied: '/denied',
      forgot: '/auth',
      reset: '/auth',
    };
    const targetPath = pathMap[next];
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setScreen(resolveInitialScreen(initialMode));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialMode]);

  useEffect(() => {
    apiRequest<{ hasAdmin: boolean }>('/api/auth/smtp-status')
      .then((res) => setHasAdmin(Boolean(res.hasAdmin)))
      .catch(() => {});

    apiRequest<{ instructors: PublicInstructorOption[] }>('/api/auth/instructors')
      .then((res) => setInstructors(res.instructors || []))
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    const resetTokenParam = params.get('resetToken');
    const emailParam = params.get('email');
    const verifyTokenParam = params.get('verifyToken');

    if (resetTokenParam && emailParam) {
      setResetTicket(resetTokenParam);
      setVerifyEmail(emailParam);
      setScreen('reset');
      window.history.replaceState({}, document.title, '/auth');
      return;
    }

    if (verifyTokenParam) {
      setVerifyLoading(true);
      apiRequest<{ verified: boolean; role?: 'student' | 'instructor'; email?: string }>(
        '/api/auth/verify-email',
        {
          method: 'POST',
          body: { verifyToken: verifyTokenParam, email: emailParam || '' },
        }
      )
        .then((res) => {
          setPendingRole(res.role === 'instructor' ? 'instructor' : 'student');
          setPendingEmail(res.email || emailParam || '');
          navigateScreen('pending');
        })
        .catch((err) => {
          setVerifyEmail(emailParam || '');
          setVerifyMode('signup');
          setVerifyError(err instanceof Error ? err.message : 'Verification link expired.');
          navigateScreen('verify');
        })
        .finally(() => {
          setVerifyLoading(false);
        });
    }
  }, [navigateScreen]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const triggerLoginShake = () => {
    setLoginShake(false);
    window.requestAnimationFrame(() => setLoginShake(true));
    window.setTimeout(() => setLoginShake(false), 450);
  };

  const triggerAdminShake = () => {
    setAdminShake(false);
    window.requestAnimationFrame(() => setAdminShake(true));
    window.setTimeout(() => setAdminShake(false), 450);
  };

  const handleLoginSubmit = async (
    email: string,
    password: string,
    rememberMe = true
  ) => {
    setLoginError('');
    setLoginNotice('');
    if (!email) {
      setLoginError('► EMAIL REQUIRED');
      triggerLoginShake();
      return;
    }
    if (!password) {
      setLoginError('► PASSWORD REQUIRED');
      triggerLoginShake();
      return;
    }

    setLoginLoading(true);
    try {
      const res = await apiRequest<{
        user: UserProfile;
        progress: UserProgress;
        sessionToken?: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      playLoginDing();
      if (res.sessionToken) setSessionToken(res.sessionToken, rememberMe);
      onAuthenticated(res.user, res.progress);
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null;
      const payload = apiErr?.payload || {};
      const statusStr = String(payload.accountStatus || '');

      if (statusStr === 'unverified') {
        setVerifyMode('signup');
        setVerifyEmail(String(payload.email || email).toLowerCase());
        setVerifyInfo('Enter your code or open the link in your inbox.');
        setVerifyError('');
        navigateScreen('verify');
        return;
      }
      if (statusStr === 'pending') {
        setPendingRole(payload.rejectedRole === 'instructor' ? 'instructor' : 'student');
        setPendingEmail(email.toLowerCase());
        navigateScreen('pending');
        return;
      }
      if (statusStr === 'rejected') {
        setRejectedState({
          email: email.toLowerCase(),
          password,
          reason: String(payload.rejectionReason || 'Access denied.'),
          role:
            payload.rejectedRole === 'instructor' || payload.rejectedRole === 'admin'
              ? payload.rejectedRole
              : 'student',
          cohort: typeof payload.cohort === 'string' ? payload.cohort : undefined,
          managedSections: Array.isArray(payload.managedSections)
            ? (payload.managedSections as string[])
            : undefined,
        });
        setReapplyError('');
        navigateScreen('denied');
        return;
      }

      setLoginError(
        apiErr?.status === 401
          ? 'Incorrect email or password.'
          : err instanceof Error
            ? err.message
            : 'Incorrect email or password.'
      );
      triggerLoginShake();
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignupSubmit = async (payload: SignupSubmitPayload) => {
    setSignupError('');
    if (!payload.firstName || !payload.lastName) {
      setSignupError('Enter your first and last name.');
      return;
    }
    if (!isValidAnyEmail(payload.email)) {
      setSignupError('Enter a valid email address.');
      return;
    }
    if (!googleAccessToken && !isStrongPassword(payload.password)) {
      setSignupError('Password needs 8+ characters with letters and numbers.');
      return;
    }
    if (payload.role === 'student') {
      if (!/^\d{4}-\d{4}$/.test(payload.studentId || '')) {
        setSignupError('Student ID must follow YYYY-NNNN.');
        return;
      }
    } else if (!payload.managedSections || payload.managedSections.length === 0) {
      setSignupError('Select at least one BSIT section.');
      return;
    }
    if (!payload.privacyConsent) {
      setSignupError('Accept the Terms of Use to continue.');
      return;
    }

    setSignupLoading(true);
    try {
      if (googleAccessToken) {
        const res = await apiRequest<{
          pendingConfirmation?: boolean;
          pendingRole?: 'student' | 'instructor';
          email?: string;
          user?: UserProfile;
          progress?: UserProgress;
          sessionToken?: string;
        }>('/api/auth/google', {
          method: 'POST',
          headers: { Authorization: `Bearer ${googleAccessToken}` },
          body: {
            mode: 'register',
            role: payload.role,
            studentId: payload.studentId,
            cohort: payload.cohort,
            instructorId: payload.instructorId,
            managedSections: payload.managedSections,
            privacyConsent: payload.privacyConsent,
          },
        });
        clearCachedGoogleAccessToken();
        setGoogleAccessToken('');
        setGoogleLinkedEmail('');

        if (res.user && res.progress && res.sessionToken) {
          playLoginDing();
          setSessionToken(res.sessionToken, true);
          onAuthenticated(res.user, res.progress);
          return;
        }
        setPendingRole(res.pendingRole === 'instructor' ? 'instructor' : payload.role);
        setPendingEmail(res.email || payload.email);
        navigateScreen('pending');
        return;
      }

      const res = await apiRequest<{
        verificationRequired: boolean;
        email: string;
        expiresInSec?: number;
        cooldownSec?: number;
      }>('/api/auth/register', {
        method: 'POST',
        body: payload,
      });

      setVerifyMode('signup');
      setVerifyEmail(res.email || payload.email);
      setVerifyInfo(`Verification link and 6-digit code sent to ${res.email || payload.email}.`);
      setVerifyError('');
      setCooldown(res.cooldownSec || 60);
      navigateScreen('verify');
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null;
      if (apiErr?.status === 409) {
        setSignupError(err instanceof Error ? err.message : 'Email already registered.');
      } else {
        setSignupError(err instanceof Error ? err.message : 'Could not create account.');
      }
    } finally {
      setSignupLoading(false);
    }
  };

  const handleGoogleSignUp = async (draft: Omit<SignupSubmitPayload, 'password'>) => {
    setSignupError('');
    setGoogleLoading(true);
    try {
      const googleRes = await signInWithGooglePopup();
      const canSubmitDirectly =
        draft.privacyConsent &&
        (draft.role === 'instructor'
          ? (draft.managedSections?.length || 0) > 0
          : /^\d{4}-\d{4}$/.test(draft.studentId || ''));

      const res = await apiRequest<{
        needsRegistration?: boolean;
        googleProfile?: { firstName: string; lastName: string; email: string };
        pendingConfirmation?: boolean;
        pendingRole?: 'student' | 'instructor';
        email?: string;
        user?: UserProfile;
        progress?: UserProgress;
        sessionToken?: string;
      }>('/api/auth/google', {
        method: 'POST',
        headers: { Authorization: `Bearer ${googleRes.accessToken}` },
        body: canSubmitDirectly
          ? {
              mode: 'register',
              role: draft.role,
              studentId: draft.studentId,
              cohort: draft.cohort,
              instructorId: draft.instructorId,
              managedSections: draft.managedSections,
              privacyConsent: draft.privacyConsent,
            }
          : { mode: 'check' },
      });

      if (res.user && res.progress) {
        clearCachedGoogleAccessToken();
        playLoginDing();
        if (res.sessionToken) setSessionToken(res.sessionToken, true);
        onAuthenticated(res.user, res.progress);
        return;
      }

      if (res.pendingConfirmation) {
        clearCachedGoogleAccessToken();
        setPendingRole(res.pendingRole === 'instructor' ? 'instructor' : draft.role);
        setPendingEmail(res.email || googleRes.email);
        navigateScreen('pending');
        return;
      }

      if (res.needsRegistration && res.googleProfile) {
        setGoogleAccessToken(googleRes.accessToken);
        setGoogleLinkedEmail(res.googleProfile.email);
        return {
          prefill: res.googleProfile,
          linkedGoogleToken: true,
        };
      }
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null;
      const payload = apiErr?.payload || {};
      const statusStr = String(payload.accountStatus || '');

      if (statusStr === 'pending') {
        setPendingRole(payload.rejectedRole === 'instructor' ? 'instructor' : 'student');
        setPendingEmail(String(payload.email || ''));
        navigateScreen('pending');
        return;
      }
      if (statusStr === 'rejected') {
        setRejectedState({
          email: '',
          password: '',
          reason: String(payload.rejectionReason || 'Access denied.'),
          role: payload.rejectedRole === 'instructor' ? 'instructor' : 'student',
        });
        navigateScreen('denied');
        return;
      }

      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        setSignupError('Google sign-in cancelled.');
      } else {
        setSignupError(msg);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleVerifyCode = async (code: string) => {
    setVerifyError('');
    if (verifyMode === 'reset') {
      if (!/^\d{6}$/.test(code)) {
        setVerifyError('Enter the 6-digit code.');
        return;
      }
      setVerifyLoading(true);
      try {
        const res = await apiRequest<{ verified: boolean; verificationTicket?: string }>(
          '/api/auth/verify-otp',
          {
            method: 'POST',
            body: { email: verifyEmail, code, purpose: 'reset' },
          }
        );
        if (!res.verificationTicket) {
          setVerifyError('Verification failed.');
          return;
        }
        setResetTicket(res.verificationTicket);
        setNewPassword('');
        setConfirmPassword('');
        setResetError('');
        navigateScreen('reset');
      } catch (err) {
        setVerifyError(err instanceof Error ? err.message : 'Incorrect code.');
      } finally {
        setVerifyLoading(false);
      }
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      setVerifyError('Enter the 6-digit code.');
      return;
    }
    setVerifyLoading(true);
    try {
      const res = await apiRequest<{
        verified: boolean;
        role?: 'student' | 'instructor';
        email?: string;
      }>('/api/auth/verify-email', {
        method: 'POST',
        body: { email: verifyEmail, code },
      });
      setPendingRole(res.role === 'instructor' ? 'instructor' : 'student');
      setPendingEmail(res.email || verifyEmail);
      navigateScreen('pending');
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || verifyLoading) return;
    setVerifyError('');
    setVerifyLoading(true);
    try {
      if (verifyMode === 'reset') {
        const res = await apiRequest<{ cooldownSec?: number }>('/api/auth/request-otp', {
          method: 'POST',
          body: { email: verifyEmail, purpose: 'reset' },
        });
        setCooldown(res.cooldownSec || 60);
        setVerifyInfo(`Fresh reset code sent to ${verifyEmail}.`);
      } else {
        const res = await apiRequest<{ cooldownSec?: number }>('/api/auth/resend-verification', {
          method: 'POST',
          body: { email: verifyEmail },
        });
        setCooldown(res.cooldownSec || 60);
        setVerifyInfo(`Fresh verification link and code sent to ${verifyEmail}.`);
      }
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : 'Unable to resend.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setForgotError('');
    const normalized = forgotEmail.trim().toLowerCase();
    if (!isValidAnyEmail(normalized)) {
      setForgotError('Enter a valid email address.');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await apiRequest<{ cooldownSec?: number }>('/api/auth/request-otp', {
        method: 'POST',
        body: { email: normalized, purpose: 'reset' },
      });
      setVerifyMode('reset');
      setVerifyEmail(normalized);
      setVerifyInfo(`Reset code and link sent to ${normalized}.`);
      setVerifyError('');
      setCooldown(res.cooldownSec || 60);
      navigateScreen('verify');
    } catch (err) {
      setForgotError(err instanceof Error ? err.message : 'Could not send reset code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResetError('');
    if (!isStrongPassword(newPassword)) {
      setResetError('Use 8+ characters with letters and numbers.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setResetError('Passwords do not match.');
      return;
    }
    setResetLoading(true);
    try {
      await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: { verificationTicket: resetTicket, newPassword },
      });
      setLoginNotice('Password updated. You can sign in now.');
      navigateScreen('login');
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleReapply = async () => {
    if (!rejectedState?.email || !rejectedState?.password) {
      navigateScreen('signup');
      return;
    }
    setReapplyError('');
    setReapplyLoading(true);
    try {
      await apiRequest('/api/auth/reapply', {
        method: 'POST',
        body: {
          email: rejectedState.email,
          password: rejectedState.password,
          cohort: rejectedState.cohort,
          managedSections: rejectedState.managedSections,
        },
      });
      setPendingRole(rejectedState.role === 'instructor' ? 'instructor' : 'student');
      setPendingEmail(rejectedState.email);
      setRejectedState(null);
      navigateScreen('pending');
    } catch (err) {
      setReapplyError(err instanceof Error ? err.message : 'Could not submit again.');
    } finally {
      setReapplyLoading(false);
    }
  };

  const handleAdminLogin = async (email: string, password: string) => {
    setAdminError('');
    if (!email || !password) {
      setAdminError('Enter your email and password.');
      triggerAdminShake();
      return;
    }
    setAdminLoading(true);
    try {
      const res = await apiRequest<{
        user: UserProfile;
        progress: UserProgress;
        sessionToken?: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (res.user.role !== 'admin') {
        setAdminError('Administrator access required.');
        triggerAdminShake();
        return;
      }
      playLoginDing();
      if (res.sessionToken) setSessionToken(res.sessionToken, true);
      onAuthenticated(res.user, res.progress);
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null;
      setAdminError(
        apiErr?.status === 401
          ? 'Incorrect email or password.'
          : err instanceof Error
            ? err.message
            : 'Incorrect email or password.'
      );
      triggerAdminShake();
    } finally {
      setAdminLoading(false);
    }
  };

  const handleBootstrapAdmin = async (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => {
    setAdminError('');
    if (!payload.firstName || !payload.lastName) {
      setAdminError('Enter first and last name.');
      return;
    }
    if (!isValidAnyEmail(payload.email)) {
      setAdminError('Enter a valid email.');
      return;
    }
    if (!isStrongPassword(payload.password)) {
      setAdminError('Use 8+ characters with letters and numbers.');
      return;
    }
    setAdminLoading(true);
    try {
      const res = await apiRequest<{
        user: UserProfile;
        progress: UserProgress;
        sessionToken?: string;
      }>('/api/auth/bootstrap-admin', {
        method: 'POST',
        body: payload,
      });
      playLoginDing();
      if (res.sessionToken) setSessionToken(res.sessionToken, true);
      onAuthenticated(res.user, res.progress);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Unable to create admin.');
    } finally {
      setAdminLoading(false);
    }
  };

  const sparkles = [
    { left: '8%', top: '76%', delay: '0s', variant: '' },
    { left: '18%', top: '62%', delay: '1.3s', variant: 'nw-arcade-sparkle--purple' },
    { left: '31%', top: '82%', delay: '2.7s', variant: 'nw-arcade-sparkle--pink' },
    { left: '66%', top: '78%', delay: '0.8s', variant: '' },
    { left: '80%', top: '68%', delay: '2.1s', variant: 'nw-arcade-sparkle--pink' },
    { left: '91%', top: '84%', delay: '3.6s', variant: 'nw-arcade-sparkle--purple' },
  ];

  return (
    <div className="nw-arcade-page">
      <div className="nw-arcade-backdrop" aria-hidden="true">
        <div className="nw-arcade-grid" />
        {sparkles.map((sp, idx) => (
          <span
            key={idx}
            className={`nw-arcade-sparkle ${sp.variant}`}
            style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
          />
        ))}
      </div>

      {screen === 'admin-login' ? (
        <div className="relative z-10 w-full flex justify-center">
          <AdminLoginCard
            hasAdmin={hasAdmin}
            loading={adminLoading}
            error={adminError}
            shake={adminShake}
            onLogin={handleAdminLogin}
            onBootstrap={handleBootstrapAdmin}
            onBackPlayerLogin={() => {
              setAdminError('');
              navigateScreen('login');
            }}
          />
        </div>
      ) : (
        <AuthCard
          sideBySideAlways={screen === 'login'}
          onAdminAccess={
            screen === 'login'
              ? () => {
                  setAdminError('');
                  navigateScreen('admin-login');
                }
              : undefined
          }
        >
          {screen === 'login' && (
            <LoginForm
              onSubmit={handleLoginSubmit}
              onGoSignup={() => {
                setLoginError('');
                setSignupError('');
                navigateScreen('signup');
              }}
              onForgotPassword={(prefill) => {
                setForgotEmail(prefill);
                setForgotError('');
                navigateScreen('forgot');
              }}
              error={loginError}
              notice={loginNotice}
              loading={loginLoading}
              shake={loginShake}
            />
          )}

          {screen === 'signup' && (
            <SignupForm
              instructors={instructors}
              onSubmit={handleSignupSubmit}
              onGoogleClick={handleGoogleSignUp}
              onGoLogin={() => {
                setSignupError('');
                setLoginError('');
                navigateScreen('login');
              }}
              error={signupError}
              loading={signupLoading}
              googleLoading={googleLoading}
              googleLinkedEmail={googleLinkedEmail}
              onClearGoogleLink={() => {
                clearCachedGoogleAccessToken();
                setGoogleAccessToken('');
                setGoogleLinkedEmail('');
              }}
            />
          )}

          {screen === 'verify' && (
            <VerifyEmailScreen
              email={verifyEmail}
              cooldown={cooldown}
              loading={verifyLoading}
              error={verifyError}
              info={verifyInfo}
              onVerifyCode={handleVerifyCode}
              onResend={handleResend}
              onBackLogin={() => navigateScreen('login')}
            />
          )}

          {screen === 'pending' && (
            <PendingApprovalScreen
              role={pendingRole}
              email={pendingEmail}
              onBackLogin={() => navigateScreen('login')}
            />
          )}

          {screen === 'denied' && (
            <RejectedScreen
              reason={rejectedState?.reason || ''}
              loading={reapplyLoading}
              error={reapplyError}
              onTryAgain={handleReapply}
              onBackLogin={() => navigateScreen('login')}
            />
          )}

          {screen === 'forgot' && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
                  Reset password
                </h1>
                <p className="text-sm text-[var(--muted)]">
                  Enter your email to receive a reset code.
                </p>
              </div>

              <form onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
                <InputField
                  id="forgot-email"
                  label="Email"
                  type="email"
                  placeholder="student@dorsu.edu.ph"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  error={forgotError}
                  required
                />
                <PrimaryButton type="submit" disabled={forgotLoading}>
                  {forgotLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send reset code</span>
                  )}
                </PrimaryButton>
              </form>

              <button
                type="button"
                onClick={() => navigateScreen('login')}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--link)] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Sign in</span>
              </button>
            </div>
          )}

          {screen === 'reset' && (
            <div className="space-y-6">
              <div className="space-y-1.5">
                <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
                  New password
                </h1>
                <p className="text-sm text-[var(--muted)]">
                  Choose a strong password for your account.
                </p>
              </div>

              <form onSubmit={handleResetSubmit} className="space-y-4" noValidate>
                <PasswordField
                  id="reset-new-pw"
                  label="New password"
                  placeholder="8+ characters with letters and numbers"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <PasswordField
                  id="reset-confirm-pw"
                  label="Confirm password"
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={resetError}
                  required
                />
                <PrimaryButton type="submit" disabled={resetLoading}>
                  {resetLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save password</span>
                  )}
                </PrimaryButton>
              </form>
            </div>
          )}
        </AuthCard>
      )}
    </div>
  );
}
