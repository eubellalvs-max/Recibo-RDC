'use client';

import React, { useState } from 'react';
import { Usuario, Documento } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { formatarMoeda, formatarDataBr } from '@/lib/masks';
import { usePrint } from '@/lib/printContext';
import { podeEmitirReciboMedico } from '@/lib/permissions';
import { CancelarDocumentoModal } from './CancelarDocumentoModal';
import { PageHeader } from '@/components/ui/PageHeader';
import { MetricCard } from '@/components/ui/MetricCard';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  uiInputClass,
  uiSelectClass,
  uiBtnTeal,
  uiBtnSecondary,
} from '@/components/ui/FormPrimitives';
import {
  HeartPulse,
  Plus,
  Search,
  Eye,
  Printer,
  XCircle,
  RotateCcw,
  Edit3,
  FileSpreadsheet,
  DollarSign,
  Hash,
  Filter,
} from 'lucide-react';

interface RecibosMedicosViewProps {
  currentUser: Usuario;
  onVisualizar: (doc: Documento) => void;
  onEditar?: (doc: Documento) => void;
  onNovoReciboMedico: (initialData?: Record<string, unknown>) => void;
  onIrParaRelatorioFinanceiro?: () => void;
}

export function RecibosMedicosView({
  currentUser,
  onVisualizar,
  onEditar,
  onNovoReciboMedico,
  onIrParaRelatorioFinanceiro,
}: RecibosMedicosViewProps) {
  const temPermissaoMedico = podeEmitirReciboMedico(currentUser);
  const [documentos, setDocumentos] = useState<Documento[]>(() =>
    StorageService.getDocumentos().filter((d) => d.tipo === 'recibo_medico')
  );
  const { imprimirDocumento } = usePrint();

  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState<'todos' | 'emitido' | 'cancelado'>('todos');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [docParaCancelar, setDocParaCancelar] = useState<Documento | null>(null);

  const recarregar = () => {
    setDocumentos(
      StorageService.getDocumentos().filter((d) => d.tipo === 'recibo_medico')
    );
  };

  const handleAbrirCancelar = (doc: Documento) => {
    setDocParaCancelar(doc);
  };

  const handleConfirmarCancelamento = (id: string, motivo: string) => {
    StorageService.cancelarDocumento(id, currentUser, motivo);
    recarregar();
  };

  const handleReemitir = (doc: Documento) => {
    if (!doc.recibo_medico_detalhes) return;
    onNovoReciboMedico({
      ...doc.recibo_medico_detalhes,
      valor: 0,
    });
  };

  const handleImprimir = (doc: Documento) => {
    imprimirDocumento(doc, '1');
  };

  // Filtragem
  const docsFiltrados = documentos.filter((doc) => {
    const med = doc.recibo_medico_detalhes;

    if (filtroStatus !== 'todos' && doc.status !== filtroStatus) {
      return false;
    }

    if (dataInicio && doc.data_emissao < dataInicio) {
      return false;
    }
    if (dataFim && doc.data_emissao > dataFim) {
      return false;
    }

    if (busca.trim()) {
      const q = busca.toLowerCase();
      const numMatch = doc.numero.toLowerCase().includes(q);
      const pagadorMatch = med?.pagador_nome.toLowerCase().includes(q);
      const pacienteMatch = med?.paciente_nome.toLowerCase().includes(q);
      const servicoMatch = med?.servico_prestado.toLowerCase().includes(q);
      const medicoMatch = med?.medico_assistente.toLowerCase().includes(q);
      const docPagadorMatch = med?.pagador_documento.includes(q);
      const docPacienteMatch = med?.paciente_cpf.includes(q);

      return (
        numMatch ||
        pagadorMatch ||
        pacienteMatch ||
        servicoMatch ||
        medicoMatch ||
        docPagadorMatch ||
        docPacienteMatch
      );
    }

    return true;
  });

  const totalEmitidos = documentos.filter((d) => d.status === 'emitido').length;
  const valorTotal = documentos
    .filter((d) => d.status === 'emitido')
    .reduce((acc, d) => acc + d.valor, 0);

  if (!temPermissaoMedico) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center space-y-2 shadow-sm">
          <HeartPulse className="w-8 h-8 text-red-600 mx-auto" />
          <h2 className="text-sm font-bold text-red-900">Acesso Bloqueado</h2>
          <p className="text-xs text-red-700">
            Você não possui permissão para acessar a emissão de Recibos Médicos.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title="Recibos Médicos Emitidos"
        subtitle="Gestão de recibos de prestação de serviços médicos particulares da ABEAS"
        icon={HeartPulse}
        iconTone="teal"
        actions={
          <>
            {onIrParaRelatorioFinanceiro && (
              <button
                type="button"
                onClick={onIrParaRelatorioFinanceiro}
                className={uiBtnSecondary}
                title="Acessar Relatório Financeiro e Planilha Analítica de Recibos Médicos"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#0c8a82]" />
                <span>Relatório Financeiro</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNovoReciboMedico()}
              className={uiBtnTeal}
            >
              <Plus className="w-4 h-4" />
              <span>Emitir Recibo Médico</span>
            </button>
          </>
        }
      />

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Recibos Médicos Válidos"
          value={totalEmitidos}
          subtitle="Registros emitidos ativos"
          icon={HeartPulse}
          accent="teal"
        />

        <MetricCard
          label="Faturamento Total Médico"
          value={formatarMoeda(valorTotal)}
          subtitle="Soma dos atendimentos realizados"
          icon={DollarSign}
          accent="emerald"
        />

        <MetricCard
          label="Próximo Sequencial"
          value={StorageService.getProximoNumeroReciboMedico()}
          subtitle="Controle automático ABEAS"
          icon={Hash}
          accent="blue"
        />
      </div>

      {/* Filtros de Busca */}
      <SurfaceCard title="Filtros de Pesquisa" icon={Filter}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Buscar por Pagador, Paciente ou Nº Recibo
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Nome, CPF, serviço ou número..."
                  className={`${uiInputClass} pl-9`}
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Status do Recibo
              </label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value as 'todos' | 'emitido' | 'cancelado')}
                className={uiSelectClass}
              >
                <option value="todos">Todos os status</option>
                <option value="emitido">Emitidos (Válidos)</option>
                <option value="cancelado">Cancelados</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Data Início
              </label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className={uiInputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Data Fim
              </label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className={uiInputClass}
              />
            </div>
          </div>

          <div className="text-xs text-slate-500 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>
              <b className="text-[#082760] tabular-nums">{docsFiltrados.length}</b> recibo(s) encontrado(s)
            </span>
            {(busca || filtroStatus !== 'todos' || dataInicio || dataFim) && (
              <button
                type="button"
                onClick={() => {
                  setBusca('');
                  setFiltroStatus('todos');
                  setDataInicio('');
                  setDataFim('');
                }}
                className="inline-flex items-center gap-1 text-[#1366e8] hover:text-[#082760] font-semibold"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpar filtros</span>
              </button>
            )}
          </div>
        </div>
      </SurfaceCard>

      {/* Tabela de Recibos Médicos */}
      <SurfaceCard noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
              <tr>
                <th className="px-5 py-3.5">Nº Recibo</th>
                <th className="px-4 py-3.5">Data</th>
                <th className="px-4 py-3.5">Pagador</th>
                <th className="px-4 py-3.5">Paciente</th>
                <th className="px-4 py-3.5 text-right">Valor</th>
                <th className="px-4 py-3.5">Forma de Pagamento</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center w-40">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {docsFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    Nenhum recibo médico encontrado para os critérios selecionados.
                  </td>
                </tr>
              ) : (
                docsFiltrados.map((doc) => {
                  const med = doc.recibo_medico_detalhes;
                  const isCancelado = doc.status === 'cancelado';

                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCancelado ? 'opacity-60 bg-slate-50/40' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-[#082760]">
                          {doc.numero}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[180px]">
                          {med?.servico_prestado}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 tabular-nums">
                        {formatarDataBr(doc.data_emissao)}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">
                          {med?.pagador_nome || '---'}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {med?.pagador_documento}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">
                          {med?.paciente_nome || '---'}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          CPF: {med?.paciente_cpf}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right font-bold text-[#082760] tabular-nums whitespace-nowrap">
                        {formatarMoeda(doc.valor)}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                          {med?.forma_pagamento || 'Pix'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            !isCancelado
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700 line-through'
                          }`}
                        >
                          {doc.status.toUpperCase()}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onVisualizar(doc)}
                            className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                            title="Visualizar Recibo"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleImprimir(doc)}
                            className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                            title="Imprimir / Baixar PDF"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>

                          {!isCancelado && onEditar && (
                            <button
                              type="button"
                              onClick={() => onEditar(doc)}
                              className="p-1.5 text-[#1366e8] hover:text-[#082760] hover:bg-blue-50 rounded-lg transition-colors"
                              title="Editar Recibo (Manter nº original)"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleReemitir(doc)}
                            className="p-1.5 text-[#0c8a82] hover:text-teal-900 hover:bg-teal-50 rounded-lg transition-colors"
                            title="Reemitir (Novo com mesmos dados)"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          {!isCancelado && (
                            <button
                              type="button"
                              onClick={() => handleAbrirCancelar(doc)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Cancelar Recibo"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      {/* Modal de Cancelamento com Justificativa */}
      <CancelarDocumentoModal
        isOpen={!!docParaCancelar}
        documento={docParaCancelar}
        onClose={() => setDocParaCancelar(null)}
        onConfirm={handleConfirmarCancelamento}
      />
    </div>
  );
}
