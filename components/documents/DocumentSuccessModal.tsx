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
 <div className="no-print fixed inset-0 z-50 bg-[#051c48]/55 backdrop-blur-xs flex items-center justify-center p-4">
 <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xl max-w-md w-full p-6 text-center transition-colors">
 {/* Ícone de Sucesso */}
 <div className="w-14 h-14 bg-[#0c8a82]/10 text-[#0c8a82] border border-[#0c8a82]/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
 <CheckCircle2 className="w-7 h-7" />
 </div>

 <h3 className="text-base font-bold text-[#082760] tracking-tight">
 {documento.updated_at ? `${tituloTipo} ATUALIZADO COM SUCESSO!` : `${tituloTipo} EMITIDO COM SUCESSO!`}
 </h3>

 <div className="my-3 inline-block px-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-[#082760] font-mono tabular-nums">
 Nº {documento.numero} {documento.updated_at ? '(Número Original Mantido)' : ''}
 </div>

 <div className="text-xs text-slate-500 mb-6">
 {documento.updated_at ? 'Valor corrigido:' : 'Valor emitido:'} <b className="text-[#082760] tabular-nums">{formatarMoeda(documento.valor)}</b>
 {documento.tipo === 'rdc' && documento.rdc_detalhes?.nome_solicitante && (
 <div className="text-[11px] text-slate-600 mt-1 font-medium">
 Emissor (Recebedor): <b className="text-[#082760]">{documento.rdc_detalhes.nome_solicitante}</b>
 </div>
 )}
 {documento.retencao_impostos?.possui_retencao && (
 <div className="text-[11px] text-[#082760] mt-2 font-medium bg-[#1366e8]/5 py-1.5 px-3 rounded-xl border border-[#1366e8]/20 text-left tabular-nums">
 <b>Demonstrativo de IRRF incluído:</b> Bruto {formatarMoeda(documento.retencao_impostos.valor_bruto)} · IRRF -{formatarMoeda(documento.retencao_impostos.valor_irrf)} · Líquido {formatarMoeda(documento.retencao_impostos.valor_liquido)}
 </div>
 )}
 {documento.updated_at && (
 <p className="text-[11px] text-[#0c8a82] mt-1.5 font-medium">
 Alterações salvas no banco de dados. Layout, sequência e histórico preservados.
 </p>
 )}
 </div>

 {/* Grade de Ações */}
 <div className="space-y-2.5">
 <button
 onClick={() => onVisualizar(documento)}
 className="w-full py-2.5 px-4 bg-[#082760] hover:bg-[#0d357e] text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
 >
 <Eye className="w-4 h-4" />
 <span>{documento.updated_at ? 'CONFERIR DOCUMENTO ATUALIZADO' : 'VISUALIZAR DOCUMENTO'}</span>
 </button>

 <div className={`grid gap-2 ${podeNovoDesteTipo ? 'grid-cols-2' : 'grid-cols-1'}`}>
 <button
 onClick={() => onImprimir(documento)}
 className="py-2.5 px-3 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 hover:border-slate-300 rounded-xl transition-all flex items-center justify-center gap-1.5"
 >
 <Printer className="w-4 h-4 text-[#082760]" />
 <span>IMPRIMIR / PDF</span>
 </button>

 {podeNovoDesteTipo && (isReciboMedico ? (
 <button
 onClick={onNovoReciboMedico || onNovoRecibo}
 className="py-2.5 px-3 bg-[#0c8a82]/10 hover:bg-[#0c8a82]/15 text-[#0c8a82] text-xs font-semibold border border-[#0c8a82]/25 rounded-xl transition-all flex items-center justify-center gap-1.5"
 >
 <Plus className="w-4 h-4 text-[#0c8a82]" />
 <span>NOVO RECIBO</span>
 </button>
 ) : isRecibo ? (
 <button
 onClick={onNovoRecibo}
 className="py-2.5 px-3 bg-[#0c8a82]/10 hover:bg-[#0c8a82]/15 text-[#0c8a82] text-xs font-semibold border border-[#0c8a82]/25 rounded-xl transition-all flex items-center justify-center gap-1.5"
 >
 <Plus className="w-4 h-4 text-[#0c8a82]" />
 <span>NOVO RECIBO</span>
 </button>
 ) : (
 <button
 onClick={onNovoRdc}
 className="py-2.5 px-3 bg-[#1366e8]/10 hover:bg-[#1366e8]/15 text-[#1366e8] text-xs font-semibold border border-[#1366e8]/25 rounded-xl transition-all flex items-center justify-center gap-1.5"
 >
 <Plus className="w-4 h-4 text-[#1366e8]" />
 <span>NOVO RDC</span>
 </button>
 ))}
 </div>

 <button
 onClick={onClose}
 className="w-full py-2 text-xs text-slate-500 hover:text-[#082760] font-medium transition-colors"
 >
 Fechar janela
 </button>
 </div>
 </div>
 </div>
 );
}
