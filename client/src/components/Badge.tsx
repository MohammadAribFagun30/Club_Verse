import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface BadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<BadgeProps> = ({ status }) => {
  const { t } = useLanguage();
  const s = status.toUpperCase();
  
  // Status colors (low saturation) per specification: 4px radius, 12px text
  let colorClass = 'text-[var(--muted)] bg-[var(--surface-alt)] border-[var(--border)]';

  if (s === 'APPROVED' || s === 'CONFIRMED') {
    colorClass = 'text-[#15803D] bg-[#F0FDF4] dark:text-[#7CC09E] dark:bg-[#1C2E25] border-transparent';
  } else if (s === 'PENDING') {
    colorClass = 'text-[#B45309] bg-[#FFFBEB] dark:text-[#D9AE5B] dark:bg-[#33291A] border-transparent';
  } else if (s === 'REJECTED' || s === 'CANCELLED') {
    colorClass = 'text-[#B91C1C] bg-[#FEF2F2] dark:text-[#E08A7C] dark:bg-[#371E1A] border-transparent';
  } else if (s === 'COMPLETED' || s === 'ATTENDED') {
    colorClass = 'text-[#1D4ED8] bg-[#EFF6FF] dark:text-[#86A9D1] dark:bg-[#1A2433] border-transparent';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[12px] font-medium rounded-[4px] border ${colorClass} tracking-wide`}>
      {t(s, status)}
    </span>
  );
};

export const TypeBadge: React.FC<{ type?: string | null }> = ({ type }) => {
  const { t } = useLanguage();
  if (!type) return null;
  const upper = type.toUpperCase();
  
  // Subtle low-saturation border and surface for type badges
  let colorClass = 'text-[var(--text)] bg-[var(--surface-alt)] border-[var(--border)]';
  if (upper === 'WORKSHOP') {
    colorClass = 'text-[#1D4ED8] bg-[#EFF6FF] dark:text-[#86A9D1] dark:bg-[#1A2433] border-transparent';
  } else if (upper === 'SEMINAR') {
    colorClass = 'text-[#15803D] bg-[#F0FDF4] dark:text-[#7CC09E] dark:bg-[#1C2E25] border-transparent';
  } else if (upper === 'HACKATHON' || upper === 'COMPETITION') {
    colorClass = 'text-[#B45309] bg-[#FFFBEB] dark:text-[#D9AE5B] dark:bg-[#33291A] border-transparent';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[11px] font-mono uppercase tracking-wider rounded-[4px] border ${colorClass}`}>
      {t(upper, type)}
    </span>
  );
};
