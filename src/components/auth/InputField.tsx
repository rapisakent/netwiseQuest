import type { InputHTMLAttributes } from 'react';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

export function InputField({
  id,
  label,
  error,
  className = '',
  ...rest
}: InputFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[var(--muted)]"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        className={`h-[48px] desk:h-[44px] w-full rounded-[8px] border bg-[var(--field)] px-3.5 text-base text-[var(--text)] placeholder:text-[var(--muted)]/70 transition-colors focus:outline-none ${
          error
            ? 'border-[var(--danger)] focus:border-[var(--danger)]'
            : 'border-[var(--line)] focus:border-[var(--link)]'
        } ${className}`}
        {...rest}
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
