import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AmountDisplay({ amount, hidden, className = '', size = 'lg', showSign = false, prefix = 'R$' }) {
  const formatted = Math.abs(amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = showSign && amount !== 0 ? (amount > 0 ? '+' : '-') : '';

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  if (hidden) {
    return <span className={`${sizeClasses[size]} font-bold ${className}`}>••••••</span>;
  }

  return (
    <span className={`${sizeClasses[size]} font-bold tabular-nums ${className}`}>
      {sign}{prefix} {formatted}
    </span>
  );
}