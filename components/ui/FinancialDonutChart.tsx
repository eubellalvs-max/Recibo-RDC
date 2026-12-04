'use client';

import React, { useMemo, useState } from 'react';
import { Documento } from '@/lib/types';
import { formatarMoeda } from '@/lib/masks';
import { PieChart } from 'lucide-react';

interface FinancialDonutChartProps {
  documentos: Documento[];
  onSelectTipo?: (tipo: Documento['tipo']) => void;
}

interface SliceItem {
  tipo: Documento['tipo'];
  label: string;
  color: string;
  count: number;
  total: number;
  percent: number;
}

export function FinancialDonutChart({
  documentos,
  onSelectTipo,
}: FinancialDonutChartProps) {
  const [hoveredTipo, setHoveredTipo] = useState<Documento['tipo'] | null>(null);

  const { slices, totalValor, totalDocs } = useMemo(() => {
    const validos = documentos.filter((d) => d.status === 'emitido');
    const defs: Array<{ tipo: Documento['tipo']; label: string; color: string }> = [
      { tipo: 'recibo', label: 'Recibos Comuns', color: '#1366e8' },
      { tipo: 'recibo_medico', label: 'Recibos Médicos', color: '#0c8a82' },
      { tipo: 'rdc', label: 'RDCs (Despesas)', color: '#082760' },
    ];

    const sumAll = validos.reduce((acc, d) => acc + (Number(d.valor) || 0), 0);
    const items: SliceItem[] = defs.map((def) => {
      const filtrados = validos.filter((d) => d.tipo === def.tipo);
      const total = filtrados.reduce((acc, d) => acc + (Number(d.valor) || 0), 0);
      const percent = sumAll > 0 ? (total / sumAll) * 100 : 0;
      return {
        tipo: def.tipo,
        label: def.label,
        color: def.color,
        count: filtrados.length,
        total,
        percent,
      };
    });

    return { slices: items, totalValor: sumAll, totalDocs: validos.length };
  }, [documentos]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    return slices.reduce<Array<SliceItem & { dashLength: number; offset: number }>>(
      (acc, slice) => {
        const dashLength = totalValor > 0 ? (slice.percent / 100) * circumference : 0;
        const prevTotal = acc.reduce((sum, item) => sum + item.dashLength, 0);
        acc.push({ ...slice, dashLength, offset: -prevTotal });
        return acc;
      },
      []
    );
  }, [slices, totalValor, circumference]);

  const activeSlice = hoveredTipo
    ? slices.find((s) => s.tipo === hoveredTipo) || null
    : null;

  return (
    <section className="h-full bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] flex flex-col overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1366e8] flex items-center justify-center shrink-0">
            <PieChart className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#082760] tracking-tight truncate">
              Resumo Financeiro por Documento
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Distribuição dos valores válidos emitidos
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-slate-500 tabular-nums whitespace-nowrap">
          {totalDocs} válidos
        </span>
      </div>

      <div className="flex-1 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
        {/* Gráfico Donut SVG */}
        <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
          <svg
            viewBox="0 0 150 150"
            className="w-full h-full -rotate-90"
            role="img"
            aria-label="Distribuição financeira por tipo de documento"
          >
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="#eef2f7"
              strokeWidth="18"
            />
            {totalValor > 0 &&
              segments.map((seg) =>
                seg.dashLength > 0 ? (
                  <circle
                    key={seg.tipo}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={hoveredTipo === seg.tipo ? 21 : 18}
                    strokeDasharray={`${seg.dashLength} ${circumference}`}
                    strokeDashoffset={seg.offset}
                    strokeLinecap="butt"
                    className="transition-all duration-150 cursor-pointer"
                    onMouseEnter={() => setHoveredTipo(seg.tipo)}
                    onMouseLeave={() => setHoveredTipo(null)}
                    onClick={() => onSelectTipo?.(seg.tipo)}
                  />
                ) : null
              )}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
            <span className="text-[11px] font-medium text-slate-500 truncate max-w-full">
              {activeSlice ? activeSlice.label : 'Total Emitido'}
            </span>
            <span className="text-sm sm:text-base font-bold text-[#082760] tabular-nums mt-0.5">
              {formatarMoeda(activeSlice ? activeSlice.total : totalValor)}
            </span>
            {activeSlice && (
              <span className="text-[11px] font-semibold text-[#1366e8] tabular-nums mt-0.5">
                {activeSlice.percent.toFixed(1)}%
              </span>
            )}
          </div>
        </div>

        {/* Legenda Estruturada */}
        <div className="w-full flex-1 space-y-2.5">
          {slices.map((item) => (
            <button
              key={item.tipo}
              type="button"
              onClick={() => onSelectTipo?.(item.tipo)}
              onMouseEnter={() => setHoveredTipo(item.tipo)}
              onMouseLeave={() => setHoveredTipo(null)}
              className="w-full text-left p-3 rounded-xl border border-slate-200/75 hover:border-blue-300 hover:bg-slate-50/80 transition-all flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold text-[#082760] truncate">
                    {item.label}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                  <span>{item.count} doc(s)</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.percent.toFixed(1)}%</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs sm:text-sm font-bold text-[#082760] tabular-nums">
                  {formatarMoeda(item.total)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
