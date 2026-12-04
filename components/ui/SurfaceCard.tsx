'use client';

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SurfaceCardProps {
  title?: string;
  subtitle?: string;
  icon?: LucideIcon;
  noPadding?: boolean;
  headerAction?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function SurfaceCard({
  title,
  subtitle,
  icon: Icon,
  noPadding = false,
  headerAction,
  className = '',
  children,
}: SurfaceCardProps) {
  const hasHeader = Boolean(title || subtitle || Icon || headerAction);

  return (
    <section
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] overflow-hidden ${className}`}
    >
      {hasHeader && (
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-slate-100/90 text-[#082760] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <h2 className="text-sm sm:text-base font-bold text-[#082760] tracking-tight leading-snug truncate">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {headerAction && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {headerAction}
            </div>
          )}
        </div>
      )}

      <div className={noPadding ? '' : 'p-5 sm:p-6'}>{children}</div>
    </section>
  );
}
