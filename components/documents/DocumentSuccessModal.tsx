'use client';

import React from 'react';
import { Documento } from '@/lib/types';
import { CheckCircle2, Eye, Printer, FileDown, Plus, X } from 'lucide-react';
import { formatarMoeda } from '@/lib/masks';

interface DocumentSuccessModalProps {
 documento: Documento | null;
 isOpen: boolean;
 onClose: () => void;
 onVisualizar: (doc: Documento) => void;
 onImprimir: (doc: Documento) => void;
 onNovoRecibo: () => void;
 onNovoRdc: () => void;
 onNovoReciboMedico?: () => void;
 podeNovoRecibo?: boolean;
 podeNovoRdc?: boolean;
 podeNovoReciboMedico?: boolean;
}

export function DocumentSuccessModal({
 documento,
 isOpen,
 onClose,
 onVisualizar,
 onImprimir,
 onNovoRecibo,
 onNovoRdc,
 onNovoReciboMedico,
 podeNovoRecibo = true,
 podeNovoRdc = true,
 podeNovoReciboMedico = true,
}: DocumentSuccessModalProps) {
 if (!isOpen || !documento) return null;

 const isReciboMedico = documento.tipo === 'recibo_medico';
 const isRecibo = documento.tipo === 'recibo';
 const tituloTipo = isReciboMedico ? 'RECIBO MÉDICO' : isRecibo ? 'RECIBO' : 'RDC';
 const podeNovoDesteTipo = isReciboMedico
  ? podeNovoReciboMedico
  : isRecibo
  ? podeNovoRecibo
  : podeNovoRdc;

 return (
 <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
 <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl max-w-md w-full p-6 text-center animate-in fade-in zoom-in-95 duration-150 transition-colors">
 {/* Ícone de Sucesso */}
 <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
 <CheckCircle2 className="w-8 h-8" />
 </div>

 <h3 className="text-base font-bold text-slate-900 tracking-tight">
 {documento.updated_at ? `${tituloTipo} ATUALIZADO COM SUCESSO!` : `${tituloTipo} EMITIDO COM SUCESSO!`}
 </h3>

 <div className="my-3 inline-block px-4 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-sm font-bold text-slate-800 font-mono">
 Nº {documento.numero} {documento.updated_at ? '(Número Original Mantido)' : ''}
 </div>

 <div className="text-xs text-slate-500 mb-6">
 {documento.updated_at ? 'Valor corrigido:' : 'Valor emitido:'} <b className="text-slate-800 tabular-nums">{formatarMoeda(documento.valor)}</b>
 {documento.tipo === 'rdc' && documento.rdc_detalhes?.nome_solicitante && (
 <div className="text-[11px] text-slate-600 mt-1 font-medium">
 Emissor (Recebedor): <b className="text-slate-900">{documento.rdc_detalhes.nome_solicitante}</b>
 </div>
 )}
 {documento.retencao_impostos?.possui_retencao && (
 <div className="text-[11px] text-blue-800 mt-1 font-medium bg-blue-50 py-1 px-2 rounded border border-blue-200 text-left">
 <b>Demonstrativo de IRRF incluído:</b> Bruto {formatarMoeda(documento.retencao_impostos.valor_bruto)} · IRRF -{formatarMoeda(documento.retencao_impostos.valor_irrf)} · Líquido {formatarMoeda(documento.retencao_impostos.valor_liquido)}
 </div>
 )}
 {documento.updated_at && (
 <p className="text-[11px] text-emerald-700 mt-1 font-medium">
 Alterações salvas no banco de dados. Layout, sequência e histórico preservados.
 </p>
 )}
 </div>

 {/* Grade de Ações */}
 <div className="space-y-2.5">
 <button
 onClick={() => onVisualizar(documento)}
 className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
 >
 <Eye className="w-4 h-4" />
 <span>{documento.updated_at ? 'CONFERIR DOCUMENTO ATUALIZADO' : 'VISUALIZAR DOCUMENTO'}</span>
 </button>

 <div className={`grid gap-2 ${podeNovoDesteTipo ? 'grid-cols-2' : 'grid-cols-1'}`}>
 <button
 onClick={() => onImprimir(documento)}
 className="py-2 px-3 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
 >
 <Printer className="w-4 h-4 text-slate-500 " />
 <span>IMPRIMIR / PDF</span>
 </button>

 {podeNovoDesteTipo && (isReciboMedico ? (
 <button
 onClick={onNovoReciboMedico || onNovoRecibo}
 className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
 >
 <Plus className="w-4 h-4 text-emerald-600 " />
 <span>NOVO RECIBO</span>
 </button>
 ) : isRecibo ? (
 <button
 onClick={onNovoRecibo}
 className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
 >
 <Plus className="w-4 h-4 text-emerald-600 " />
 <span>NOVO RECIBO</span>
 </button>
 ) : (
 <button
 onClick={onNovoRdc}
 className="py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-semibold border border-blue-200 rounded-lg transition-colors flex items-center justify-center gap-1.5"
 >
 <Plus className="w-4 h-4 text-blue-600 " />
 <span>NOVO RDC</span>
 </button>
 ))}
 </div>

 <button
 onClick={onClose}
 className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 font-medium"
 >
 Fechar janela
 </button>
 </div>
 </div>
 </div>
 );
}
