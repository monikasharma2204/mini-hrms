import { useId } from 'react';

const inputClass = (error) =>
  `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm transition placeholder:text-slate-400 focus:outline-none focus:ring-4 disabled:bg-slate-100 ${
    error ? 'border-red-400 focus:ring-red-100' : 'border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-100'
  }`;

function Field({ label, error, hint, required, children, id }) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label} {required && <span className="text-red-500" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, error, hint, required, className = '', ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} id={id}>
      <input id={id} required={required} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={`${inputClass(error)} ${className}`} {...props} />
    </Field>
  );
}

export function Select({ label, error, hint, required, options, placeholder, className = '', ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} id={id}>
      <select id={id} required={required} aria-invalid={!!error} className={`${inputClass(error)} ${className}`} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => {
          const { value, label: text } = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function Textarea({ label, error, hint, required, className = '', ...props }) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} required={required} id={id}>
      <textarea id={id} required={required} aria-invalid={!!error} className={`${inputClass(error)} min-h-24 ${className}`} {...props} />
    </Field>
  );
}
