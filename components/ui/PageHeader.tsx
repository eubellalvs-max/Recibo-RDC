'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconTone?: 'navy' | 'teal' | 'blue' | 'amber';
  actions?: React.ReactNode;
}

const TONE_MAP: Record<NonNullable<PageHeaderProps['iconTone']>, string> = {
  navy: 'bg-[#082760] text-white shadow-[0_4px_12px_-2px_rgba(8,39,96,0.3)]',
  teal: 'bg-[#0c8a82] text-white shadow-[0_4px_12px_-2px_rgba(12,138,130,0.3)]',
  blue: 'bg-[#1366e8] text-white shadow-[0_4px_12px_-2px_rgba(19,102,232,0.3)]',
  amber: 'bg-amber-600 text-white shadow-[0_4px_12px_-2px_rgba(217,119,6,0.3)]',
};

export function PageHeader({
  title,
  subtitle,
  icon: Icon,
  iconTone = 'navy',
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        {Icon && (
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${TONE_MAP[iconTone]}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#082760] leading-tight text-balance">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
