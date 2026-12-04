'use client';

import React from 'react';
import { LucideIcon, ArrowUpRight } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: 'blue' | 'teal' | 'indigo' | 'amber' | 'emerald';
  onClick?: () => void;
}

const ACCENT_MAP: Record<
  NonNullable<MetricCardProps['accent']>,
  { iconBg: string; iconText: string; hoverBorder: string }
> = {
  blue: {
    iconBg: 'bg-blue-50',
    iconText: 'text-[#1366e8]',
    hoverBorder: 'hover:border-blue-300',
  },
  teal: {
    iconBg: 'bg-teal-50',
    iconText: 'text-[#0c8a82]',
    hoverBorder: 'hover:border-teal-300',
  },
  indigo: {
    iconBg: 'bg-indigo-50',
    iconText: 'text-[#082760]',
    hoverBorder: 'hover:border-indigo-300',
  },
  amber: {
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-600',
    hoverBorder: 'hover:border-amber-300',
  },
  emerald: {
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    hoverBorder: 'hover:border-emerald-300',
  },
};

export function MetricCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  onClick,
}: MetricCardProps) {
  const styles = ACCENT_MAP[accent];
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`group w-full text-left bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] transition-all duration-150 ${
        onClick
          ? `cursor-pointer ${styles.hoverBorder} hover:shadow-[0_8px_22px_-6px_rgba(8,39,96,0.12)] hover:-translate-y-0.5`
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500 truncate">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#082760] tabular-nums truncate">
            {value}
          </p>
        </div>

        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${styles.iconBg} ${styles.iconText}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {subtitle && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate">{subtitle}</span>
          {onClick && (
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1366e8] transition-colors shrink-0" />
          )}
        </div>
      )}
    </Tag>
  );
}
