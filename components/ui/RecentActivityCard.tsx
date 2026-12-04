'use client';

import React, { useMemo } from 'react';
import { Documento } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { formatarDataBr, formatarMoeda } from '@/lib/masks';
import { Clock, ArrowRight, Eye, FileText, HeartPulse, Receipt } from 'lucide-react';

interface RecentActivityCardProps {
  documentos: Documento[];
  onVerTodas: () => void;
  onVisualizarDocumento: (doc: Documento) => void;
  emptyAction?: () => void;
  emptyActionLabel?: string;
}

export function RecentActivityCard({
  documentos,
  onVerTodas,
  onVisualizarDocumento,
  emptyAction,
  emptyActionLabel = 'Nova emissão',
}: RecentActivityCardProps) {
  const recentes = documentos.slice(0, 5);

  const empresasMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const emp of StorageService.getEmpresas()) {
      map.set(emp.id, emp.nome_fantasia || emp.razao_social);
    }
    return map;
  }, []);

  const getTipoMeta = (tipo: Documento['tipo']) => {
    if (tipo === 'recibo_medico') {
      return {
        label: 'Recibo Médico',
        Icon: HeartPulse,
        iconStyle: 'bg-teal-50 text-[#0c8a82]',
      };
    }
    if (tipo === 'rdc') {
      return {
        label: 'RDC',
        Icon: FileText,
        iconStyle: 'bg-slate-100 text-[#082760]',
      };
    }
    return {
      label: 'Recibo Comum',
      Icon: Receipt,
      iconStyle: 'bg-blue-50 text-[#1366e8]',
    };
  };

  const getResumoDocumento = (doc: Documento) => {
    if (doc.tipo === 'recibo_medico' && doc.recibo_medico_detalhes?.pagador_nome) {
      return doc.recibo_medico_detalhes.pagador_nome;
    }
    if (doc.tipo === 'rdc') {
      const solicitante = doc.rdc_detalhes?.nome_solicitante || doc.usuario_nome;
      if (solicitante) return `${solicitante} · ${doc.referente}`;
    }
    const destinatario = empresasMap.get(doc.empresa_destinataria_id);
    return destinatario || doc.referente || 'Documento emitido';
  };

  return (
    <section className="h-full bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] flex flex-col overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#082760] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#082760] tracking-tight truncate">
              Atividades Recentes
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Últimas movimentações registradas
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onVerTodas}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1366e8] hover:text-[#082760] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Ver todas</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 divide-y divide-slate-100">
        {recentes.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-slate-500">
              Nenhuma atividade registrada até o momento.
            </p>
            {emptyAction && (
              <button
                type="button"
                onClick={emptyAction}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1366e8] hover:bg-[#0d52c2] text-white text-xs font-semibold transition-colors"
              >
                <span>{emptyActionLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          recentes.map((doc) => {
            const meta = getTipoMeta(doc.tipo);
            const Icon = meta.Icon;
            const cancelado = doc.status === 'cancelado';

            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onVisualizarDocumento(doc)}
                className="w-full px-5 py-3.5 text-left hover:bg-slate-50/85 transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.iconStyle}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#082760] truncate">
                      <span className="font-mono tabular-nums">#{doc.numero}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="truncate">{meta.label}</span>
                      {cancelado && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="text-red-600 font-semibold">Cancelado</span>
                        </>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {getResumoDocumento(doc)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div
                      className={`text-xs font-bold tabular-nums ${
                        cancelado ? 'text-slate-400 line-through' : 'text-[#082760]'
                      }`}
                    >
                      {formatarMoeda(doc.valor)}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                      {formatarDataBr(doc.data_emissao)}
                    </div>
                  </div>
                  <Eye className="w-4 h-4 text-slate-300 group-hover:text-[#1366e8] transition-colors" />
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
