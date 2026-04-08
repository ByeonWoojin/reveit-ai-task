import type { ReactNode } from 'react';
import clsx from 'clsx';

interface FormCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function FormCard({ title, description, children, className }: FormCardProps) {
  return (
    <section
      className={clsx(
        'rounded-3xl border border-slate-100 bg-white px-5 py-5 shadow-soft sm:px-6 sm:py-6',
        className
      )}
    >
      <header className="mb-3.5">
        <h2 className="text-sm font-semibold text-slate-900 sm:text-base">{title}</h2>
        {description && <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-[13px]">{description}</p>}
      </header>
      <div>{children}</div>
    </section>
  );
}
