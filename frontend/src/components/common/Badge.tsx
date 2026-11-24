import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'brand' | 'outline';
  size?: 'sm' | 'md';
}

const variants = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-rose-50 text-rose-700',
  brand: 'bg-indigo-50 text-indigo-700',
  outline: 'bg-transparent text-slate-700 border border-slate-300',
};

export default function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1 font-medium rounded-full px-2.5 py-0.5 ${size === 'sm' ? 'text-xs' : 'text-sm'} ${variants[variant]}`}>
      {children}
    </span>
  );
}
