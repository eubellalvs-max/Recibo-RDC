'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const uiInputClass =
  'w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1366e8]/25 focus:border-[#1366e8] transition-all';

export const uiSelectClass =
  'w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1366e8]/25 focus:border-[#1366e8] transition-all';

export const uiLabelClass =
  'block text-xs font-semibold text-slate-700 mb-1.5';

export const uiBtnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#1366e8] to-[#0d52c2] hover:from-[#0f58cc] hover:to-[#0a43a1] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-[0_4px_12px_-2px_rgba(19,102,232,0.35)] transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

export const uiBtnNavy =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#082760] hover:bg-[#0d357e] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

export const uiBtnTeal =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#0ea59b] to-[#0b847c] hover:from-[#0c938a] hover:to-[#097069] text-white text-xs sm:text-sm font-semibold rounded-xl shadow-[0_4px_12px_-2px_rgba(12,138,130,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

export const uiBtnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 hover:border-slate-300 text-xs sm:text-sm font-semibold rounded-xl shadow-2xs transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

export const uiBtnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function ModalShell({
  title,
  subtitle,
  icon,
  onClose,
  maxWidthClass = 'max-w-2xl',
  children,
  footer,
}: ModalShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#051c48]/55 backdrop-blur-xs"
    >
      <div
        className={`relative w-full ${maxWidthClass} max-h-[92vh] flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200/80 bg-gradient-to-r from-slate-50/90 to-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#082760] tracking-tight leading-snug truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
          {children}
        </div>

        {footer && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 bg-slate-50/70 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
