import type { ReactNode } from 'react';
import clsx from 'clsx';

interface TagProps {
  children: ReactNode;
  active?: boolean;
}

export function Tag({ children, active }: TagProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium',
        active
          ? 'border-primary bg-primary/15 text-slate-900'
          : 'border-slate-200 bg-white text-slate-600'
      )}
    >
      {children}
    </span>
  );
}

