import { ReactNode } from 'react';
import clsx from 'clsx';

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  fullWidth?: boolean;
}

export const Button = ({ children, onClick, variant = 'primary', className, fullWidth = false }: ButtonProps) => {
  const variants = {
    primary: 'bg-[var(--accent-burgundy)] text-white',
    secondary: 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-soft)]',
    ghost: 'text-[var(--accent-rose)]',
  };
  return (
    <button
      onClick={onClick}
      className={clsx('px-5 py-3 text-sm font-medium rounded-[var(--radius-md)] transition-all duration-200 active:scale-[0.97]', variants[variant], fullWidth && 'w-full', className)}
    >
      {children}
    </button>
  );
};
