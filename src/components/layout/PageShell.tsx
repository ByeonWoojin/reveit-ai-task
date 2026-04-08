import type { ReactNode } from 'react';

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 px-6 py-12 lg:py-16">
      {children}
    </div>
  );
}
