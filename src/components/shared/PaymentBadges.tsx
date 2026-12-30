import React from 'react';
import { CreditCard, Banknote } from 'lucide-react';
import type { PaymentMethod } from '../../types/jeemko';

export const PaymentBadge: React.FC<{ method: PaymentMethod; size?: 'sm' | 'md' }> = ({
  method,
  size = 'md',
}) => {
  const box = size === 'sm' ? 'w-7 h-7 rounded-md' : 'w-10 h-10 rounded-lg';

  if (method === 'wave') {
    return (
      <span
        className={`${box} inline-flex items-center justify-center bg-[#1DC3FF] text-white shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={size === 'sm' ? 'w-4 h-4' : 'w-6 h-6'} fill="none">
          <path
            d="M12 4.5C9.2 4.5 7.5 6.8 7.5 9.8V14.2C7.5 16.5 5.8 18 5 18.8H19C18.2 18 16.5 16.5 16.5 14.2V9.8C16.5 6.8 14.8 4.5 12 4.5Z"
            fill="#0D1520"
          />
          <ellipse cx="12" cy="13.2" rx="3.1" ry="4.1" fill="#FFFFFF" />
          <circle cx="10.7" cy="8.8" r="0.9" fill="#FFFFFF" />
          <circle cx="13.3" cy="8.8" r="0.9" fill="#FFFFFF" />
          <path d="M11 10.3L12 11.4L13 10.3H11Z" fill="#F6C343" />
        </svg>
      </span>
    );
  }

  if (method === 'orange_money') {
    return (
      <span
        className={`${box} inline-flex items-center justify-center bg-[#FF6600] text-white shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={size === 'sm' ? 'w-4 h-4' : 'w-6 h-6'} fill="none">
          <path
            d="M6 12H16.5M16.5 12L12.5 8M16.5 12L12.5 16"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    );
  }

  if (method === 'cash') {
    return (
      <span
        className={`${box} inline-flex items-center justify-center bg-emerald-600 text-white shrink-0`}
        aria-hidden="true"
      >
        <Banknote className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </span>
    );
  }

  return (
    <span
      className={`${box} inline-flex items-center justify-center bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0`}
      aria-hidden="true"
    >
      <CreditCard className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
    </span>
  );
};
