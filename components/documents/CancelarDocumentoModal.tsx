'use client';

import React, { useState } from 'react';
import { Documento } from '@/lib/types';
import { formatarMoeda } from '@/lib/masks';
import { AlertTriangle, X, Check, XCircle } from 'lucide-react';

interface CancelarDocumentoModalProps {
 isOpen: boolean;
 documento: Documento | null;
 onClose: () => void;
 onConfirm: (id: string, motivo: string) => void;
}

export function CancelarDocumentoModal({
 isOpen,
 documento,
 onClose,
 onConfirm,
}: CancelarDocumentoModalProps) {
 const [motivo, setMotivo] = useState('');
 const [erro, setErro] = useState<string | null>(null);
 const [submitting, setSubmitting] = useState(false);

 if (!isOpen || !documento) return null;

 const tipoLabel =
 documento.tipo === 'recibo_medico'
 ? 'Recibo Médico'
 : documento.tipo === 'recibo'
 ? 'Recibo'
 : 'RDC';

 const handleConfirmar = (e: React.FormEvent) => {
 e.preventDefault();
 const motivoLimpo = motivo.trim();
 if (!motivoLimpo || motivoLimpo.length < 5) {
 setErro('Informe uma justificativa válida com no mínimo 5 caracteres.');
 return;
 }

 setSubmitting(true);
 try {
 onConfirm(documento.id, motivoLimpo);
 setMotivo('');
 setErro(null);
 onClose();
 } finally {
 setSubmitting(false);
 }
 };

 return (
 <div className="no-print fixed inset-0 z-50 bg-[#051c48]/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
 <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 transition-colors">
 {/* Cabeçalho */}
 <div className="flex items-start justify-between">
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 border border-red-200/80 flex items-center justify-center shrink-0">
 <AlertTriangle className="w-5 h-5" />
 </div>
 <div>
 <h3 className="text-sm font-bold text-[#082760]">
 Cancelar {tipoLabel}
 </h3>
 <p className="text-xs text-slate-500 font-mono tabular-nums">
 Nº {documento.numero}
 </p>
 </div>
 </div>
 <button
 type="button"
 onClick={onClose}
 aria-label="Fechar janela"
 className="text-slate-400 hover:text-[#082760] hover:bg-slate-100 p-1.5 rounded-xl transition-colors"
 >
 <X className="w-4 h-4" />
 </button>
 </div>

 {/* Resumo do Documento */}
 <div className="p-3.5 bg-slate-50/80 border border-slate-200 rounded-xl text-xs space-y-1.5 text-slate-700">
 <div className="flex justify-between">
 <span className="text-slate-500">Valor do Documento:</span>
 <span className="font-bold text-[#082760] tabular-nums">{formatarMoeda(documento.valor)}</span>
 </div>
 <div className="flex justify-between">
 <span className="text-slate-500">Emissor (Recebedor):</span>
 <span className="font-medium text-slate-900 truncate max-w-[200px]">
 {documento.tipo === 'rdc' ? (documento.rdc_detalhes?.nome_solicitante || documento.usuario_nome || 'Solicitante') : (documento.usuario_nome || 'Emissor')}
 </span>
 </div>
 <div className="flex justify-between">
 <span className="text-slate-500">Destinatário (Pagador):</span>
 <span className="font-medium text-slate-900 truncate max-w-[200px]">
 {documento.recibo_medico_detalhes?.pagador_nome || 'Empresa Destinatária'}
 </span>
 </div>
 {documento.retencao_impostos?.possui_retencao && (
 <div className="flex justify-between text-[#1366e8] pt-1.5 border-t border-slate-200">
 <span>Retenção IRRF:</span>
 <span className="font-semibold tabular-nums">Bruto {formatarMoeda(documento.retencao_impostos.valor_bruto)} | IRRF -{formatarMoeda(documento.retencao_impostos.valor_irrf)}</span>
 </div>
 )}
 </div>

 {/* Formulário de Motivo */}
 <form onSubmit={handleConfirmar} className="space-y-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Motivo do Cancelamento *
 </label>
 <textarea
 rows={3}
 required
 value={motivo}
 onChange={(e) => setMotivo(e.target.value)}
 placeholder="Descreva o motivo do cancelamento para fins de auditoria e conformidade fiscal..."
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/15 outline-none transition-all"
 />
 <p className="text-[10px] text-slate-500 mt-1">
 O cancelamento fica registrado no histórico e não poderá ser desfeito.
 </p>
 </div>

 {erro && (
 <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-medium">
 {erro}
 </div>
 )}

 <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
 <button
 type="button"
 onClick={onClose}
 className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors"
 >
 Voltar
 </button>
 <button
 type="submit"
 disabled={submitting}
 className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs transition-colors"
 >
 <XCircle className="w-3.5 h-3.5" />
 <span>{submitting ? 'Cancelando...' : 'Confirmar Cancelamento'}</span>
 </button>
 </div>
 </form>
 </div>
 </div>
 );
}
