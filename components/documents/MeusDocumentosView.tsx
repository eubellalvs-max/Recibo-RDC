'use client';

import React, { useState, useEffect } from 'react';
import { Usuario, Documento } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { formatarMoeda, formatarDataBr } from '@/lib/masks';
import { Search, Eye, Printer, XCircle, Filter, Edit3, FolderOpen, Plus, RotateCcw } from 'lucide-react';
import { CancelarDocumentoModal } from './CancelarDocumentoModal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  uiInputClass,
  uiSelectClass,
  uiBtnPrimary,
  uiBtnTeal,
  uiBtnSecondary,
} from '@/components/ui/FormPrimitives';
import {
  podeEmitirRdc,
  podeEmitirReciboComum,
  podeEmitirReciboMedico,
  podeEmitirTipoDocumento,
} from '@/lib/permissions';

interface MeusDocumentosViewProps {
  currentUser: Usuario;
  onVisualizarDocumento: (doc: Documento) => void;
  onEditarDocumento?: (doc: Documento) => void;
  onNovoRecibo: () => void;
  onNovoRdc: () => void;
  onNovoReciboMedico?: () => void;
}

export function MeusDocumentosView({
  currentUser,
  onVisualizarDocumento,
  onEditarDocumento,
  onNovoRecibo,
  onNovoRdc,
  onNovoReciboMedico,
}: MeusDocumentosViewProps) {
  const podeMedico = podeEmitirReciboMedico(currentUser);
  const podeRecibo = podeEmitirReciboComum(currentUser);
  const podeRdc = podeEmitirRdc(currentUser);
  const [busca, setBusca] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'recibo' | 'rdc' | 'recibo_medico'>('todos');
  const [statusFiltro, setStatusFiltro] = useState<'todos' | 'emitido' | 'cancelado'>('todos');
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [documentos, setDocumentos] = useState<Documento[]>(() =>
    StorageService.getDocumentos()
  );
  const [docParaCancelar, setDocParaCancelar] = useState<Documento | null>(null);

  // Atualiza a lista quando houver sincronização de background com o servidor ou retorno à janela
  useEffect(() => {
    const atualizar = () => {
      setDocumentos(StorageService.getDocumentos());
    };
    window.addEventListener('storage_sync_updated', atualizar);
    window.addEventListener('storage', atualizar);
    window.addEventListener('focus', atualizar);
    return () => {
      window.removeEventListener('storage_sync_updated', atualizar);
      window.removeEventListener('storage', atualizar);
      window.removeEventListener('focus', atualizar);
    };
  }, []);

  const empresas = StorageService.getEmpresas();

  // Filtragem dos documentos
  const docsFiltrados = documentos.filter((doc) => {
    // Se for emissor comum, só vê os seus próprios (se for admin, vê todos)
    if (currentUser.perfil !== 'admin' && doc.usuario_id !== currentUser.id) {
      return false;
    }

    // Status
    if (statusFiltro !== 'todos' && doc.status !== statusFiltro) {
      return false;
    }

    // Tipo
    if (tipoFiltro !== 'todos' && doc.tipo !== tipoFiltro) {
      return false;
    }

    // Período
    if (dataInicio && doc.data_emissao < dataInicio) {
      return false;
    }
    if (dataFim && doc.data_emissao > dataFim) {
      return false;
    }

    // Texto de busca
    if (busca.trim()) {
      const q = busca.toLowerCase();
      const numMatch = doc.numero.toLowerCase().includes(q);
      const refMatch = doc.referente.toLowerCase().includes(q);
      const compMatch = doc.competencia?.toLowerCase().includes(q) || false;

      const empEmissora = empresas.find((e) => e.id === doc.empresa_emissora_id);
      const empDestinataria = empresas.find((e) => e.id === doc.empresa_destinataria_id);

      const emissoraMatch =
        empEmissora?.razao_social.toLowerCase().includes(q) ||
        empEmissora?.nome_fantasia.toLowerCase().includes(q) ||
        empEmissora?.cnpj.includes(q) ||
        false;

      const destinatariaMatch =
        empDestinataria?.razao_social.toLowerCase().includes(q) ||
        empDestinataria?.nome_fantasia.toLowerCase().includes(q) ||
        empDestinataria?.cnpj.includes(q) ||
        false;

      const solicitanteMatch =
        doc.tipo === 'rdc' && doc.rdc_detalhes?.nome_solicitante
          ? doc.rdc_detalhes.nome_solicitante.toLowerCase().includes(q) ||
            (doc.rdc_detalhes.cpf_solicitante && doc.rdc_detalhes.cpf_solicitante.includes(q)) ||
            (doc.rdc_detalhes.numero_pedido && doc.rdc_detalhes.numero_pedido.toLowerCase().includes(q)) ||
            false
          : false;

      return numMatch || refMatch || compMatch || emissoraMatch || destinatariaMatch || solicitanteMatch;
    }

    return true;
  });

  const getNomeEmpresa = (id: string) => {
    const emp = empresas.find((e) => e.id === id);
    return emp ? emp.nome_fantasia || emp.razao_social : 'Não identificada';
  };

  const handleAbrirCancelamento = (doc: Documento) => {
    setDocParaCancelar(doc);
  };

  const handleConfirmarCancelamento = (id: string, motivo: string) => {
    StorageService.cancelarDocumento(id, currentUser, motivo);
    setDocumentos(StorageService.getDocumentos());
  };

  const totalValor = docsFiltrados
    .filter((d) => d.status === 'emitido')
    .reduce((acc, curr) => acc + curr.valor, 0);

  const temFiltroAtivo = Boolean(
    busca || tipoFiltro !== 'todos' || statusFiltro !== 'todos' || dataInicio || dataFim
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title={currentUser.perfil === 'admin' ? 'Todos os Documentos' : 'Meus Documentos'}
        subtitle="Consulta, visualização, edição e emissão de segundas vias de Recibos e RDC"
        icon={FolderOpen}
        iconTone="navy"
        actions={
          <>
            {podeMedico && onNovoReciboMedico && (
              <button type="button" onClick={onNovoReciboMedico} className={uiBtnTeal}>
                <Plus className="w-3.5 h-3.5" />
                <span>Recibo Médico</span>
              </button>
            )}
            {podeRecibo && (
              <button type="button" onClick={onNovoRecibo} className={uiBtnPrimary}>
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Recibo</span>
              </button>
            )}
            {podeRdc && (
              <button type="button" onClick={onNovoRdc} className={uiBtnSecondary}>
                <Plus className="w-3.5 h-3.5 text-[#0c8a82]" />
                <span>Novo RDC</span>
              </button>
            )}
          </>
        }
      />

      {/* Painel de Filtros e Busca */}
      <SurfaceCard title="Filtros de Pesquisa" icon={Filter}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Busca por texto */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Pesquisar
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Nº documento, razão social, CNPJ ou referente..."
                  className={`${uiInputClass} pl-9`}
                />
              </div>
            </div>

            {/* Filtro por Tipo */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Tipo de Documento
              </label>
              <select
                value={tipoFiltro}
                onChange={(e) => setTipoFiltro(e.target.value as 'todos' | 'recibo' | 'rdc' | 'recibo_medico')}
                className={uiSelectClass}
              >
                <option value="todos">Todos os tipos</option>
                <option value="recibo">Somente Recibos</option>
                <option value="recibo_medico">Recibos Médicos</option>
                <option value="rdc">Somente RDC</option>
              </select>
            </div>

            {/* Filtro por Status */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Status do Documento
              </label>
              <select
                value={statusFiltro}
                onChange={(e) => setStatusFiltro(e.target.value as 'todos' | 'emitido' | 'cancelado')}
                className={uiSelectClass}
              >
                <option value="todos">Todos os status</option>
                <option value="emitido">Somente Ativos (Emitidos)</option>
                <option value="cancelado">Somente Cancelados</option>
              </select>
            </div>

            {/* Período */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Período de Emissão
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  title="Data inicial"
                  className={`${uiInputClass} px-2`}
                />
                <span className="text-[11px] text-slate-400">até</span>
                <input
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  title="Data final"
                  className={`${uiInputClass} px-2`}
                />
              </div>
            </div>
          </div>

          {/* Resumo do filtro */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                Exibindo <b className="text-[#082760] tabular-nums">{docsFiltrados.length}</b> documento(s) ·{' '}
                <b className="text-emerald-700 tabular-nums">
                  {docsFiltrados.filter((d) => d.status === 'emitido').length}
                </b>{' '}
                ativos ·{' '}
                <b className="text-red-700 tabular-nums">
                  {docsFiltrados.filter((d) => d.status === 'cancelado').length}
                </b>{' '}
                cancelados
              </span>
              {temFiltroAtivo && (
                <button
                  type="button"
                  onClick={() => {
                    setBusca('');
                    setTipoFiltro('todos');
                    setStatusFiltro('todos');
                    setDataInicio('');
                    setDataFim('');
                  }}
                  className="inline-flex items-center gap-1 text-[#1366e8] hover:text-[#082760] font-semibold ml-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Limpar filtros</span>
                </button>
              )}
            </div>

            <div>
              Volume total ativo filtrado:{' '}
              <b className="text-[#082760] tabular-nums font-bold">{formatarMoeda(totalValor)}</b>
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Tabela de Documentos */}
      <SurfaceCard noPadding>
        {docsFiltrados.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FolderOpen className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">
              Nenhum documento encontrado com os critérios selecionados.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Nº Documento</th>
                  <th className="px-4 py-3.5">Tipo</th>
                  <th className="px-4 py-3.5">Destinatário (Pagador)</th>
                  <th className="px-4 py-3.5">Emissor (Recebedor)</th>
                  <th className="px-4 py-3.5">Data</th>
                  <th className="px-4 py-3.5 text-right">Valor</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {docsFiltrados.map((doc) => {
                  const isRecibo = doc.tipo === 'recibo';
                  const isCancelado = doc.status === 'cancelado';

                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCancelado ? 'opacity-65 bg-slate-50/40' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-[#082760] whitespace-nowrap">
                        {doc.numero}
                        {doc.competencia && (
                          <div className="text-[10px] text-slate-500 font-sans font-medium mt-0.5">
                            Comp: {doc.competencia}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            doc.tipo === 'recibo_medico'
                              ? 'text-[#0c8a82] bg-teal-50'
                              : isRecibo
                              ? 'text-[#1366e8] bg-blue-50'
                              : 'text-amber-700 bg-amber-50'
                          }`}
                        >
                          {doc.tipo === 'recibo_medico'
                            ? 'Rec. Médico'
                            : isRecibo
                            ? 'Recibo'
                            : 'RDC'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800 max-w-[200px] truncate">
                        {doc.recibo_medico_detalhes?.pagador_nome ||
                          getNomeEmpresa(doc.empresa_destinataria_id)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-medium max-w-[200px]">
                        {doc.tipo === 'rdc' ? (
                          <div
                            className="font-semibold text-slate-800 truncate"
                            title={`Solicitante: ${doc.rdc_detalhes?.nome_solicitante || doc.usuario_nome || 'Solicitante'}`}
                          >
                            {doc.rdc_detalhes?.nome_solicitante || doc.usuario_nome || 'Solicitante'}
                          </div>
                        ) : doc.recibo_medico_detalhes ? (
                          <span className="truncate block">ABEAS - Assistência Social</span>
                        ) : (
                          <span className="truncate block">{getNomeEmpresa(doc.empresa_emissora_id)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 font-medium whitespace-nowrap tabular-nums">
                        {formatarDataBr(doc.data_emissao)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="font-bold text-[#082760] tabular-nums">
                          {formatarMoeda(doc.valor)}
                        </div>
                        {doc.retencao_impostos?.possui_retencao && (
                          <div
                            className="text-[10px] text-[#1366e8] font-semibold tabular-nums"
                            title={`Valor Bruto: ${formatarMoeda(doc.retencao_impostos.valor_bruto)} | IRRF: ${formatarMoeda(doc.retencao_impostos.valor_irrf)}`}
                          >
                            Líq (IRRF: {formatarMoeda(doc.retencao_impostos.valor_irrf)})
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isCancelado
                              ? 'bg-red-50 text-red-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {isCancelado ? 'Cancelado' : 'Emitido'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => onVisualizarDocumento(doc)}
                            className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                            title="Visualizar documento"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onVisualizarDocumento(doc)}
                            className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                            title="Imprimir / PDF"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          {!isCancelado &&
                            onEditarDocumento &&
                            podeEmitirTipoDocumento(currentUser, doc.tipo) && (
                              <button
                                type="button"
                                onClick={() => onEditarDocumento(doc)}
                                className="p-1.5 text-[#1366e8] hover:text-[#082760] hover:bg-blue-50 rounded-lg transition-colors"
                                title="Editar documento (Manter mesmo número)"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            )}
                          {currentUser.perfil === 'admin' && !isCancelado && (
                            <button
                              type="button"
                              onClick={() => handleAbrirCancelamento(doc)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Cancelar documento"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>

      {/* Modal de Confirmação e Justificativa de Cancelamento */}
      <CancelarDocumentoModal
        isOpen={!!docParaCancelar}
        documento={docParaCancelar}
        onClose={() => setDocParaCancelar(null)}
        onConfirm={handleConfirmarCancelamento}
      />
    </div>
  );
}
