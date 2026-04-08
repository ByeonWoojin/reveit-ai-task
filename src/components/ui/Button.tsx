import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const baseStyles =
  'inline-flex items-center justify-center rounded-full border font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-45';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'border-slate-900 bg-slate-900 text-white shadow-sm hover:-translate-y-[1px] hover:bg-slate-800 hover:shadow-md',
  secondary:
    'border-sky-300 bg-sky-100 text-slate-900 shadow-sm hover:-translate-y-[1px] hover:border-sky-300 hover:bg-sky-100 hover:shadow-md',
  ghost:
    'border-[rgba(15,23,42,0.08)] bg-white text-slate-600 hover:scale-[1.02] hover:border-[#BDE0FE] hover:bg-[#F0F9FF] hover:text-slate-700'
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base'
};

export function Button({ children, variant = 'primary', size = 'md', fullWidth, className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(baseStyles, variantStyles[variant], sizeStyles[size], fullWidth && 'w-full', className)}
      {...props}
    >
      {children}
    </button>
  );
}
