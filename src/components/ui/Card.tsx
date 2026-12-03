import { ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'default' | 'elevated';
}

export const Card = ({ children, className, onClick, variant = 'default' }: CardProps) => {
  const variants = {
    default: 'border-[var(--border-subtle)]',
    elevated: 'border-[var(--border-subtle)] shadow-[var(--shadow-card)]',
  };
  return (
    <div
      onClick={onClick}
      className={clsx('rounded-[var(--radius-lg)] bg-[var(--bg-card)] border transition-all duration-300', variants[variant], className)}
    >
      {children}
    </div>
  );
};
