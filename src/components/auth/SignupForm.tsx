import { Check, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { InputField } from './InputField';
import { PasswordField } from './PasswordField';
import { PrimaryButton } from './PrimaryButton';
import { RoleSelect, type SelectableRole } from './RoleSelect';

export interface PublicInstructorOption {
  id: string;
  fullName: string;
  managedSections: string[];
  approvalStatus?: 'approved' | 'pending';
}

export interface SignupSubmitPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: SelectableRole;
  studentId?: string;
  cohort?: string;
  instructorId?: string;
  managedSections?: string[];
  privacyConsent: boolean;
}

interface SignupFormProps {
  instructors: PublicInstructorOption[];
  onSubmit: (payload: SignupSubmitPayload) => Promise<void>;
  onGoogleClick: (draft: Omit<SignupSubmitPayload, 'password'>) => Promise<{
    prefill?: { firstName: string; lastName: string; email: string };
    linkedGoogleToken?: boolean;
  } | void>;
  onGoLogin: () => void;
  error?: string;
  loading?: boolean;
  googleLoading?: boolean;
  googleLinkedEmail?: string;
  onClearGoogleLink?: () => void;
}

const BSIT_YEARS = ['1', '2', '3', '4'] as const;
const BSIT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export function SignupForm({
  instructors,
  onSubmit,
  onGoogleClick,
  onGoLogin,
  error,
  loading = false,
  googleLoading = false,
  googleLinkedEmail = '',
  onClearGoogleLink,
}: SignupFormProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<SelectableRole>('student');
  const [studentId, setStudentId] = useState('');
  const [selectedYear, setSelectedYear] = useState('3');
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [selectedInstructorId, setSelectedInstructorId] = useState('');
  const [managedSections, setManagedSections] = useState<string[]>(['BSIT-3A']);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const cohort = `BSIT-${selectedYear}${selectedLetter}`;

  const activeSectionInstructors = useMemo(
    () =>
      instructors.filter(
        (inst) =>
          (inst.approvalStatus || 'approved') === 'approved' &&
          inst.managedSections.map((s) => s.toUpperCase()).includes(cohort)
      ),
    [instructors, cohort]
  );

  useEffect(() => {
    if (activeSectionInstructors.length === 0) {
      setSelectedInstructorId('');
    } else if (!activeSectionInstructors.some((i) => i.id === selectedInstructorId)) {
      setSelectedInstructorId(activeSectionInstructors[0].id);
    }
  }, [activeSectionInstructors, selectedInstructorId]);

  const toggleManagedSection = (sec: string) => {
    setManagedSections((prev) =>
      prev.includes(sec) ? prev.filter((item) => item !== sec) : [...prev, sec].sort()
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: (googleLinkedEmail || email).trim().toLowerCase(),
      password,
      role,
      studentId: role === 'student' ? studentId.trim().toUpperCase() : undefined,
      cohort: role === 'student' ? cohort : undefined,
      instructorId:
        role === 'student' && selectedInstructorId ? selectedInstructorId : undefined,
      managedSections: role === 'instructor' ? managedSections : undefined,
      privacyConsent: termsAccepted,
    });
  };

  const handleGoogleButton = async () => {
    const res = await onGoogleClick({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      role,
      studentId: role === 'student' ? studentId.trim().toUpperCase() : undefined,
      cohort: role === 'student' ? cohort : undefined,
      instructorId:
        role === 'student' && selectedInstructorId ? selectedInstructorId : undefined,
      managedSections: role === 'instructor' ? managedSections : undefined,
      privacyConsent: termsAccepted,
    });
    if (res?.prefill) {
      setFirstName(res.prefill.firstName);
      setLastName(res.prefill.lastName);
      setEmail(res.prefill.email);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <h1 className="text-[20px] sm:text-[22px] leading-snug text-[var(--text)]">
          Create account
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Already registered?{' '}
          <button
            type="button"
            onClick={onGoLogin}
            className="font-medium text-[var(--link)] hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {googleLinkedEmail && (
          <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 py-2 text-xs text-[var(--link)]">
            <span className="truncate">Google verified ({googleLinkedEmail}). Finish below.</span>
            {onClearGoogleLink && (
              <button
                type="button"
                onClick={onClearGoogleLink}
                className="font-medium text-[var(--text)] hover:underline cursor-pointer shrink-0"
              >
                Clear
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputField
            id="signup-first-name"
            label="First name"
            type="text"
            placeholder="Juan"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <InputField
            id="signup-last-name"
            label="Last name"
            type="text"
            placeholder="Dela Cruz"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <InputField
          id="signup-email"
          label="Email"
          type="email"
          placeholder="student@dorsu.edu.ph"
          value={googleLinkedEmail || email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={Boolean(googleLinkedEmail)}
          required
        />

        {!googleLinkedEmail && (
          <PasswordField
            id="signup-password"
            label="Password"
            placeholder="8+ characters with letters and numbers"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        )}

        <RoleSelect value={role} onChange={setRole} />

        {role === 'student' ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-year"
                  className="block text-sm font-medium text-[var(--muted)]"
                >
                  Year
                </label>
                <select
                  id="signup-year"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="h-[48px] desk:h-[44px] w-full rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-base text-[var(--text)] focus:border-[var(--link)] focus:outline-none"
                >
                  {BSIT_YEARS.map((y) => (
                    <option key={y} value={y}>
                      BSIT {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-section"
                  className="block text-sm font-medium text-[var(--muted)]"
                >
                  Section
                </label>
                <select
                  id="signup-section"
                  value={selectedLetter}
                  onChange={(e) => setSelectedLetter(e.target.value)}
                  className="h-[48px] desk:h-[44px] w-full rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-base text-[var(--text)] focus:border-[var(--link)] focus:outline-none"
                >
                  {BSIT_LETTERS.map((l) => (
                    <option key={l} value={l}>
                      Section {l}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <InputField
                  id="signup-student-id"
                  label="Student ID"
                  type="text"
                  placeholder="2024-0585"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="mono"
                  required
                />
              </div>
            </div>

            {activeSectionInstructors.length > 0 && (
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-instructor"
                  className="block text-sm font-medium text-[var(--muted)]"
                >
                  Instructor ({cohort})
                </label>
                <select
                  id="signup-instructor"
                  value={selectedInstructorId}
                  onChange={(e) => setSelectedInstructorId(e.target.value)}
                  className="h-[48px] desk:h-[44px] w-full rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-3 text-base text-[var(--text)] focus:border-[var(--link)] focus:outline-none"
                >
                  {activeSectionInstructors.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.fullName}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[var(--muted)]">
                Managed Sections
              </span>
              <span className="mono text-xs text-[var(--muted)]">
                {managedSections.length} selected
              </span>
            </div>
            <div className="max-h-[124px] overflow-y-auto rounded-[8px] border border-[var(--line)] bg-[var(--field)] p-2 space-y-1.5">
              {BSIT_YEARS.map((yr) => (
                <div key={yr} className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                  {BSIT_LETTERS.map((ltr) => {
                    const code = `BSIT-${yr}${ltr}`;
                    const active = managedSections.includes(code);
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => toggleManagedSection(code)}
                        className={`mono h-[32px] rounded-[6px] text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--panel)] border border-[var(--line)] text-[var(--muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {yr}
                        {ltr}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        <label className="flex min-h-[44px] items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
              termsAccepted
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-[var(--field)]'
            }`}
          >
            {termsAccepted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </span>
          <span className="text-sm text-[var(--muted)]">I agree to the Terms of Use</span>
        </label>

        {error && (
          <p role="alert" className="text-xs font-medium text-[var(--danger)]">
            {error}
          </p>
        )}

        <PrimaryButton type="submit" disabled={loading || googleLoading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating account...</span>
            </>
          ) : googleLinkedEmail ? (
            <span>Complete Google Sign-up</span>
          ) : (
            <span>Create account</span>
          )}
        </PrimaryButton>
      </form>

      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--line)]" />
          <span className="text-xs text-[var(--muted)] whitespace-nowrap">
            Or continue with
          </span>
          <div className="h-px flex-1 bg-[var(--line)]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleButton}
          disabled={loading || googleLoading}
          className="h-[48px] desk:h-[44px] w-full rounded-[8px] border border-[var(--line)] bg-[var(--field)] px-4 text-sm font-medium text-[var(--text)] hover:border-[var(--link)] transition-colors disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
            />
            <path
              fill="#34A853"
              d="M3.3 7.5l3.2 2.3C7.4 7.8 9.5 6.3 12 6.3c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 8.2 2.2 4.9 4.4 3.3 7.5z"
            />
            <path
              fill="#FBBC05"
              d="M12 21.8c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.6 3.3 4.9 5.5 8.8 5.5z"
            />
            <path
              fill="#4285F4"
              d="M21.4 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.1 2.4-2.1 3.1l3 2.5c1.8-1.6 3.1-4.1 3.1-7.9z"
            />
          </svg>
          <span>{googleLoading ? 'Connecting...' : 'Google'}</span>
        </button>
      </div>
    </div>
  );
}
