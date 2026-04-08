import clsx from 'clsx';
import type { InputHTMLAttributes } from 'react';

interface CandidateInputProps extends InputHTMLAttributes<HTMLInputElement> {
  index: number;
  error?: string;
  onRemove?: () => void;
  removable?: boolean;
}

export function CandidateInput({ index, error, onRemove, removable, className, ...props }: CandidateInputProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-1">
        <input
          className={clsx(
            'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/40',
            error ? 'border-rose-200 bg-rose-50 focus:border-rose-300 focus:ring-rose-200' : null,
            className
          )}
          {...props}
        />
        {error ? <p className="mt-1 px-1 text-xs text-rose-600">{error}</p> : null}
      </div>
      {removable && onRemove && (
        <button
          type="button"
          aria-label={`${index + 1}번째 후보 삭제`}
          onClick={onRemove}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-600"
        >
          ×
        </button>
      )}
    </div>
  );
}
