import { useState, type FormEvent } from 'react';

interface LoginFormProps {
  onSubmit: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  onGoSignup: () => void;
  onForgotPassword: (prefillEmail: string) => void;
  error?: string;
  notice?: string;
  loading?: boolean;
  shake?: boolean;
}

export function LoginForm({
  onSubmit,
  onGoSignup,
  onForgotPassword,
  error,
  notice,
  loading = false,
  shake = false,
}: LoginFormProps) {
  const [email, setEmail] = useState('student@dorsu.edu.ph');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit(email.trim(), password, rememberMe);
  };

  const statusError = error
    ? error.startsWith('►')
      ? error
      : `► ${error.toUpperCase()}`
    : '';

  return (
    <div className={`space-y-[clamp(12px,2.2vw,20px)] ${shake ? 'animate-arcade-shake' : ''}`}>
      <div className="space-y-2">
        <h1 className="nw-arcade-heading uppercase">
          PLAYER
          <br />
          LOGIN
        </h1>
        <p
          className="font-medium text-[var(--arcade-muted)]"
          style={{ fontSize: 'clamp(12px, 1.8vw, 15.5px)' }}
        >
          New player?{' '}
          <button
            type="button"
            onClick={onGoSignup}
            className="font-semibold text-[var(--arcade-cyan)] hover:underline cursor-pointer"
          >
            Create an account
          </button>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-[clamp(10px,1.8vw,16px)]"
        noValidate
      >
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="nw-arcade-label">
            &#9654; EMAIL
          </label>
          <input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            placeholder="student@dorsu.edu.ph"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="nw-arcade-input"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="nw-arcade-label">
            &#9654; PASSWORD
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={Boolean(error)}
              className={`nw-arcade-input nw-arcade-input--password ${
                error ? 'nw-arcade-input--error' : ''
              }`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="nw-arcade-pixel absolute right-1 top-1/2 -translate-y-1/2 px-2 py-2 text-[var(--arcade-muted)] hover:text-[var(--arcade-cyan)] cursor-pointer transition-colors"
              style={{ fontSize: 'clamp(7px, 1.15vw, 9px)' }}
            >
              {showPassword ? 'HIDE' : 'SHOW'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            className="inline-flex items-center gap-2 text-[var(--arcade-text)] cursor-pointer select-none"
            style={{ fontSize: 'clamp(11px, 1.5vw, 13.5px)' }}
          >
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 accent-[var(--arcade-purple)] rounded-none border-2 border-[var(--arcade-border)] bg-[var(--arcade-field)] cursor-pointer"
            />
            <span className="font-medium">Keep me signed in</span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEmail('instructor@gmail.com');
                setPassword('instructor123');
              }}
              className="font-medium text-[var(--arcade-muted)] hover:text-[var(--arcade-cyan)] hover:underline cursor-pointer whitespace-nowrap py-1"
              style={{ fontSize: 'clamp(10.5px, 1.4vw, 12.5px)' }}
              title="Fill tester instructor credentials (instructor@gmail.com)"
            >
              Instructor test
            </button>
            <button
              type="button"
              onClick={() => onForgotPassword(email.trim())}
              className="font-semibold text-[var(--arcade-cyan)] hover:underline cursor-pointer whitespace-nowrap py-1"
              style={{ fontSize: 'clamp(11.5px, 1.65vw, 14px)' }}
            >
              Forgot password?
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="nw-arcade-start-btn"
        >
          <span className="nw-arcade-start-label">
            {loading ? 'LOADING...' : '▶ PRESS START'}
          </span>
        </button>

        <div
          role="status"
          aria-live="polite"
          className="min-h-[18px] pt-0.5"
        >
          {loading ? (
            <p
              className="nw-arcade-pixel text-[var(--arcade-cyan)]"
              style={{ fontSize: 'clamp(7px, 1.15vw, 9px)' }}
            >
              LOADING...
            </p>
          ) : statusError ? (
            <p
              role="alert"
              className="nw-arcade-pixel text-[var(--arcade-pink)] leading-relaxed"
              style={{ fontSize: 'clamp(6.8px, 1.15vw, 9px)' }}
            >
              {statusError}
            </p>
          ) : notice ? (
            <p
              className="nw-arcade-pixel text-[var(--arcade-cyan)] leading-relaxed"
              style={{ fontSize: 'clamp(6.8px, 1.15vw, 9px)' }}
            >
              &#9658; {notice.toUpperCase()}
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}
