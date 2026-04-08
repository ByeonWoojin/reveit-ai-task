import type { InputHTMLAttributes } from 'react';
import clsx from 'clsx';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
}

export function TextInput({ label, helperText, className, ...props }: TextInputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="text-xs font-medium text-slate-700">{label}</label>}
      <input
        className={clsx(
          'w-full rounded-2xl border border-[rgba(15,23,42,0.08)] bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-200 ease-out placeholder:text-slate-400 focus:border-[#BDE0FE]',
          className
        )}
        {...props}
      />
      {helperText && <p className="text-[11px] text-slate-400">{helperText}</p>}
    </div>
  );
}
