import { ArrowLeft, Loader2, Mail, RefreshCw, ShieldAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { InputField } from './InputField';
import { PasswordField } from './PasswordField';
import { PrimaryButton } from './PrimaryButton';
import { NetWiseLogo } from '../NetWiseLogo';

interface VerifyScreenProps {
  email: string;
  cooldown: number;
  loading: boolean;
  error?: string;
  info?: string;
  onVerifyCode: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBackLogin: () => void;
}

export function VerifyEmailScreen({
  email,
  cooldown,
  loading,
  error,
  info,
  onVerifyCode,
  onResend,
  onBackLogin,
}: VerifyScreenProps) {
  const [code, setCode] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onVerifyCode(code.trim());
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--line)] bg-[var(--field)] text-[var(--link)]">
          <Mail className="h-5 w-5" />
        </div>
        <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
          Check your inbox
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {info || `Sent a verification link and code to ${email}.`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <InputField
          id="verify-code"
          label="6-digit code"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="000000"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          className="mono text-center text-lg tracking-[0.35em]"
          error={error}
          required
        />

        <PrimaryButton type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            <span>Verify email</span>
          )}
        </PrimaryButton>
      </form>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
        <button
          type="button"
          onClick={onResend}
          disabled={cooldown > 0 || loading}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--link)] hover:underline disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>{cooldown > 0 ? `Resend (${cooldown}s)` : 'Resend code'}</span>
        </button>

        <button
          type="button"
          onClick={onBackLogin}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
        >
          Back to Sign in
        </button>
      </div>
    </div>
  );
}

interface PendingScreenProps {
  role: 'student' | 'instructor';
  email: string;
  onBackLogin: () => void;
}

export function PendingApprovalScreen({
  role,
  email,
  onBackLogin,
}: PendingScreenProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
          Awaiting approval
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {role === 'instructor'
            ? 'An administrator will review and activate your instructor account.'
            : 'Your instructor will review and activate your student account.'}
        </p>
      </div>

      {email && (
        <div className="rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 py-3">
          <div className="text-xs text-[var(--muted)]">Account email</div>
          <div className="mono mt-0.5 text-sm text-[var(--text)] break-all">{email}</div>
        </div>
      )}

      <PrimaryButton type="button" variant="ghost" onClick={onBackLogin}>
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Sign in</span>
      </PrimaryButton>
    </div>
  );
}

interface RejectedScreenProps {
  reason: string;
  loading: boolean;
  error?: string;
  onTryAgain: () => Promise<void>;
  onBackLogin: () => void;
}

export function RejectedScreen({
  reason,
  loading,
  error,
  onTryAgain,
  onBackLogin,
}: RejectedScreenProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--danger)]/40 bg-[var(--field)] text-[var(--danger)]">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
          Access declined
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {reason || 'Your registration request was declined.'}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="space-y-3">
        <PrimaryButton type="button" onClick={onTryAgain} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>Submit again</span>
          )}
        </PrimaryButton>
        <PrimaryButton type="button" variant="ghost" onClick={onBackLogin}>
          Back to Sign in
        </PrimaryButton>
      </div>
    </div>
  );
}

interface AdminLoginCardProps {
  hasAdmin: boolean;
  loading: boolean;
  error?: string;
  shake?: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onBootstrap: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  onBackPlayerLogin: () => void;
}

export function AdminLoginCard({
  hasAdmin,
  loading,
  error,
  shake = false,
  onLogin,
  onBootstrap,
  onBackPlayerLogin,
}: AdminLoginCardProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (hasAdmin) {
      await onLogin(email.trim(), password);
    } else {
      await onBootstrap({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
    }
  };

  return (
    <div className={`w-full max-w-[440px] ${shake ? 'animate-arcade-shake' : ''}`}>
      <div className="rounded-[10px] border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-8 space-y-6 text-left">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--line)]">
          <NetWiseLogo width={140} />
          <span className="text-xs font-medium text-[var(--muted)]">Admin Portal</span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
            {hasAdmin ? 'Admin sign in' : 'Setup Admin'}
          </h1>
          <p className="text-sm text-[var(--muted)]">
            {hasAdmin
              ? 'Sign in to review instructor approvals and accounts.'
              : 'Create the initial administrator account.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {!hasAdmin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField
                id="admin-first"
                label="First name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <InputField
                id="admin-last"
                label="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          )}

          <InputField
            id="admin-email"
            label="Email"
            type="email"
            placeholder="admin@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <PasswordField
            id="admin-password"
            label="Password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
            required
          />

          <PrimaryButton type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>{hasAdmin ? 'Sign in' : 'Create Admin'}</span>
            )}
          </PrimaryButton>
        </form>

        <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackPlayerLogin}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--link)] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Student Login</span>
          </button>
          {hasAdmin && (
            <button
              type="button"
              onClick={() => {
                setEmail('admin@gmail.com');
                setPassword('admin123');
              }}
              className="text-xs font-medium text-[var(--muted)] hover:text-[var(--link)] hover:underline cursor-pointer py-1"
              title="Fill tester admin credentials (admin@gmail.com)"
            >
              Fill admin test
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
