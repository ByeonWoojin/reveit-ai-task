import type { ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div className={clsx('rounded-3xl border border-slate-100 bg-white shadow-soft', className)}>
      {children}
    </div>
  );
}

