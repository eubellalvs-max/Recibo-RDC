'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Usuario, Documento } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { formatarMoeda, formatarDataBr } from '@/lib/masks';
import {
  calcularResumoFinanceiro,
  mapearDocumentosParaItensAnaliticos,
  exportarRelatorioExcel,
} from '@/lib/financeiro';
import { usePrint } from '@/lib/printContext';
import { podeAcessarRelatorioGeral } from '@/lib/permissions';
import { UnifiedRelatorioFinanceiroPrint } from './UnifiedRelatorioFinanceiroPrint';
import { UnifiedPrintToolbar } from '../documents/unified/UnifiedPrintToolbar';
import { PageHeader } from '@/components/ui/PageHeader';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  uiInputClass,
  uiSelectClass,
  uiBtnPrimary,
  uiBtnSecondary,
} from '@/components/ui/FormPrimitives';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Filter,
  Search,
  RotateCcw,
  Eye,
  DollarSign,
  CreditCard,
  Banknote,
  Smartphone,
  Wallet,
  Receipt,
  AlertTriangle,
  ArrowUpDown,
  FileText,
  Columns2,
} from 'lucide-react';

interface RelatorioFinanceiroViewProps {
  currentUser: Usuario;
  modo?: 'emissor' | 'geral';
  onVisualizarDocumento?: (doc: Documento) => void;
  onNovoReciboMedico?: () => void;
}

export function RelatorioFinanceiroView({
  currentUser,
  modo,
  onVisualizarDocumento,
}: RelatorioFinanceiroViewProps) {
  const isAdmin = currentUser.perfil === 'admin';
  const podeGeral = podeAcessarRelatorioGeral(currentUser);
  const isVisaoGeral = modo ? modo === 'geral' : isAdmin;
  const acessoNegadoGeral = isVisaoGeral && !podeGeral;
  const { setActivePrintItem, imprimirItem } = usePrint();

  // Dados do storage
  const [documentos, setDocumentos] = useState<Documento[]>(() =>
    StorageService.getDocumentos().filter((d) => d.tipo === 'recibo_medico')
  );
  const empresas = useMemo(() => StorageService.getEmpresas(), []);
  const usuarios = useMemo(() => StorageService.getUsuarios(), []);

  // Map de nomes de empresas
  const empresaMap = useMemo(() => {
    const map: Record<string, string> = {};
    empresas.forEach((e) => {
      map[e.id] = e.nome_fantasia || e.razao_social;
    });
    return map;
  }, [empresas]);

  // Lista de emissores cadastrados
  const emissoresList = useMemo(() => {
    return usuarios.filter((u) => u.perfil === 'emissor' || u.perfil === 'admin');
  }, [usuarios]);

  // Estados de Filtros
  const [dataInicio, setDataInicio] = useState<string>(() => {
    const d = new Date();
    const ano = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    return `${ano}-${mes}-01`;
  });
  const [dataFim, setDataFim] = useState<string>(() => {
    return new Date().toISOString().slice(0, 10);
  });
  const [formaPagamentoFiltro, setFormaPagamentoFiltro] = useState<string>('TODAS');
  const [busca, setBusca] = useState<string>('');
  const [emissorFiltro, setEmissorFiltro] = useState<string>(isVisaoGeral ? 'TODOS' : currentUser.id);
  const [empresaFiltro, setEmpresaFiltro] = useState<string>('TODAS');
  const [incluirCancelados, setIncluirCancelados] = useState<boolean>(false);
  const [orientacao, setOrientacao] = useState<'retrato' | 'paisagem'>('retrato');
  const [modalPreviaAberto, setModalPreviaAberto] = useState(false);

  const recarregar = () => {
    setDocumentos(StorageService.getDocumentos().filter((d) => d.tipo === 'recibo_medico'));
  };

  useEffect(() => {
    const handleSync = () => recarregar();
    window.addEventListener('storage_sync_updated', handleSync);
    return () => window.removeEventListener('storage_sync_updated', handleSync);
  }, []);

  const aplicarAtalhoData = (tipo: 'hoje' | 'ontem' | '7dias' | 'mes' | 'todos') => {
    const hoje = new Date();
    const hojeStr = hoje.toISOString().slice(0, 10);

    if (tipo === 'hoje') {
      setDataInicio(hojeStr);
      setDataFim(hojeStr);
    } else if (tipo === 'ontem') {
      const ontem = new Date();
      ontem.setDate(ontem.getDate() - 1);
      const ontemStr = ontem.toISOString().slice(0, 10);
      setDataInicio(ontemStr);
      setDataFim(ontemStr);
    } else if (tipo === '7dias') {
      const d7 = new Date();
      d7.setDate(d7.getDate() - 7);
      setDataInicio(d7.toISOString().slice(0, 10));
      setDataFim(hojeStr);
    } else if (tipo === 'mes') {
      const ano = hoje.getFullYear();
      const mes = String(hoje.getMonth() + 1).padStart(2, '0');
      setDataInicio(`${ano}-${mes}-01`);
      setDataFim(hojeStr);
    } else if (tipo === 'todos') {
      setDataInicio('');
      setDataFim('');
    }
  };

  const limparFiltros = () => {
    aplicarAtalhoData('mes');
    setFormaPagamentoFiltro('TODAS');
    setBusca('');
    setEmissorFiltro(isVisaoGeral ? 'TODOS' : currentUser.id);
    setEmpresaFiltro('TODAS');
    setIncluirCancelados(false);
  };

  const todosItensAnaliticos = useMemo(() => {
    return mapearDocumentosParaItensAnaliticos(documentos, empresaMap);
  }, [documentos, empresaMap]);

  const itensFiltrados = useMemo(() => {
    return todosItensAnaliticos.filter((item) => {
      if (!isVisaoGeral && item.emissorId !== currentUser.id) {
        return false;
      }

      if (isVisaoGeral && emissorFiltro !== 'TODOS' && item.emissorId !== emissorFiltro) {
        return false;
      }

      if (empresaFiltro !== 'TODOS' && item.empresaEmissoraId !== empresaFiltro) {
        return false;
      }

      if (!incluirCancelados && item.status === 'cancelado') {
        return false;
      }

      if (dataInicio && item.dataEmissao < dataInicio) {
        return false;
      }
      if (dataFim && item.dataEmissao > dataFim) {
        return false;
      }

      if (formaPagamentoFiltro !== 'TODAS') {
        const possuiModalidade = item.modalidades.some(
          (m) => m.categoria === formaPagamentoFiltro
        );
        if (!possuiModalidade) {
          return false;
        }
      }

      if (busca.trim()) {
        const q = busca.toLowerCase();
        const numMatch = item.numero.toLowerCase().includes(q);
        const pacienteMatch = item.pacienteNome.toLowerCase().includes(q);
        const pacienteCpfMatch = item.pacienteCpf.toLowerCase().includes(q);
        const pagadorMatch = item.pagadorNome.toLowerCase().includes(q);
        const pagadorDocMatch = item.pagadorDocumento.toLowerCase().includes(q);
        const servicoMatch = item.servicoPrestado.toLowerCase().includes(q);
        const emissorMatch = item.emissorNome.toLowerCase().includes(q);

        if (
          !numMatch &&
          !pacienteMatch &&
          !pacienteCpfMatch &&
          !pagadorMatch &&
          !pagadorDocMatch &&
          !servicoMatch &&
          !emissorMatch
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    todosItensAnaliticos,
    isVisaoGeral,
    currentUser.id,
    emissorFiltro,
    empresaFiltro,
    incluirCancelados,
    dataInicio,
    dataFim,
    formaPagamentoFiltro,
    busca,
  ]);

  const resumo = useMemo(() => {
    return calcularResumoFinanceiro(itensFiltrados);
  }, [itensFiltrados]);

  const periodoFormatado = useMemo(() => {
    if (dataInicio && dataFim) {
      if (dataInicio === dataFim) {
        return formatarDataBr(dataInicio);
      }
      return `${formatarDataBr(dataInicio)} até ${formatarDataBr(dataFim)}`;
    }
    if (dataInicio) {
      return `A partir de ${formatarDataBr(dataInicio)}`;
    }
    if (dataFim) {
      return `Até ${formatarDataBr(dataFim)}`;
    }
    return 'Geral (Todos os Períodos)';
  }, [dataInicio, dataFim]);

  const nomeEmpresaRelatorio = useMemo(() => {
    if (empresaFiltro !== 'TODOS' && empresaMap[empresaFiltro]) {
      return empresaMap[empresaFiltro];
    }
    return 'ABEAS - Associação Brasileira de Entidades de Assistência Social';
  }, [empresaFiltro, empresaMap]);

  const dataHoraGeracaoFormatada = useMemo(() => {
    const agora = new Date();
    return `${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
  }, []);

  const handleExportarExcel = () => {
    exportarRelatorioExcel({
      empresaNome: nomeEmpresaRelatorio,
      periodoFormatado,
      dataGeracaoFormatada: dataHoraGeracaoFormatada,
      resumo,
      itens: itensFiltrados,
    });
  };

  const dadosRelatorio = useMemo(
    () => ({
      empresaNome: nomeEmpresaRelatorio,
      periodoFormatado,
      dataGeracaoFormatada: dataHoraGeracaoFormatada,
      usuarioGeradorNome: currentUser.nome,
      resumo,
      itens: itensFiltrados,
      orientacao,
    }),
    [nomeEmpresaRelatorio, periodoFormatado, dataHoraGeracaoFormatada, currentUser.nome, resumo, itensFiltrados, orientacao]
  );

  useEffect(() => {
    if (!modalPreviaAberto) return;
    setActivePrintItem({
      tipo: 'relatorio_financeiro',
      numero: 'REL-MED-FIN',
      dadosRelatorioFinanceiro: dadosRelatorio,
    });
  }, [modalPreviaAberto, dadosRelatorio, setActivePrintItem]);

  const handleImprimirRelatorio = async () => {
    await imprimirItem(
      {
        tipo: 'relatorio_financeiro',
        numero: 'REL-MED-FIN',
        dadosRelatorioFinanceiro: dadosRelatorio,
      },
      'Relatorio_Financeiro_Medico'
    );
  };

  const handleAbrirDocumento = (docId: string) => {
    if (!onVisualizarDocumento) return;
    const doc = documentos.find((d) => d.id === docId);
    if (doc) {
      onVisualizarDocumento(doc);
    }
  };

  if (acessoNegadoGeral) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center space-y-2 shadow-sm">
          <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
          <h2 className="text-sm font-bold text-red-900">Acesso Bloqueado</h2>
          <p className="text-xs text-red-700">
            Você não possui permissão para acessar o Relatório Financeiro Geral. Solicite liberação ao Administrador.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title={isVisaoGeral ? 'Relatório Financeiro Geral · Recibos Médicos' : 'Relatório Financeiro · Recibos Médicos'}
        subtitle={`${
          isAdmin ? 'Visão Consolidada Admin' : isVisaoGeral ? 'Relatório Financeiro Geral' : 'Área do Emissor'
        } · Conferência diária, prestação de contas e conciliação por forma de pagamento`}
        icon={FileSpreadsheet}
        iconTone="teal"
        actions={
          <>
            {/* Seletor de Orientação para Impressão */}
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setOrientacao('retrato')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold transition-all ${
                  orientacao === 'retrato'
                    ? 'bg-white text-[#082760] shadow-2xs'
                    : 'text-slate-600 hover:text-[#082760]'
                }`}
                title="Configurar impressão em formato A4 Retrato (Vertical)"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Retrato</span>
              </button>
              <button
                type="button"
                onClick={() => setOrientacao('paisagem')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-semibold transition-all ${
                  orientacao === 'paisagem'
                    ? 'bg-white text-[#082760] shadow-2xs'
                    : 'text-slate-600 hover:text-[#082760]'
                }`}
                title="Configurar impressão em formato A4 Paisagem (Horizontal)"
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Paisagem</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setModalPreviaAberto(true)}
              className={uiBtnSecondary}
              title="Conferir a prévia exata do relatório antes de imprimir"
            >
              <Eye className="w-4 h-4 text-[#1366e8]" />
              <span>Pré-visualizar</span>
            </button>

            <button
              type="button"
              onClick={handleExportarExcel}
              className={uiBtnSecondary}
              title="Exportar planilha analítica e resumo para arquivo Excel (.xlsx)"
            >
              <Download className="w-4 h-4 text-[#0c8a82]" />
              <span>Exportar Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={handleImprimirRelatorio}
              className={uiBtnPrimary}
              title="Imprimir relatório oficial timbrado ou Salvar em PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>
          </>
        }
      />

      {/* 2. ÁREA DE FILTROS E CONSULTAS */}
      <SurfaceCard
        title="Filtros e Parâmetros de Consulta"
        icon={Filter}
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-1 hidden sm:inline">Atalhos:</span>
            <button
              type="button"
              onClick={() => aplicarAtalhoData('hoje')}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium transition-colors"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => aplicarAtalhoData('ontem')}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium transition-colors"
            >
              Ontem
            </button>
            <button
              type="button"
              onClick={() => aplicarAtalhoData('7dias')}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium transition-colors"
            >
              7 dias
            </button>
            <button
              type="button"
              onClick={() => aplicarAtalhoData('mes')}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-[#1366e8] font-semibold transition-colors"
            >
              Mês Atual
            </button>
            <button
              type="button"
              onClick={() => aplicarAtalhoData('todos')}
              className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium transition-colors"
            >
              Todos
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Data Inicial
              </label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className={uiInputClass}
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Data Final
              </label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className={uiInputClass}
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Forma de Pagamento
              </label>
              <select
                value={formaPagamentoFiltro}
                onChange={(e) => setFormaPagamentoFiltro(e.target.value)}
                className={uiSelectClass}
              >
                <option value="TODAS">Todas as formas de pagamento</option>
                <option value="PIX">PIX</option>
                <option value="DINHEIRO">Dinheiro</option>
                <option value="CARTAO_CREDITO">Cartão de Crédito</option>
                <option value="CARTAO_DEBITO">Cartão de Débito</option>
                <option value="OUTRAS">Outras formas / Transferência</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Emissor Responsável
              </label>
              {isVisaoGeral ? (
                <select
                  value={emissorFiltro}
                  onChange={(e) => setEmissorFiltro(e.target.value)}
                  className={uiSelectClass}
                >
                  <option value="TODOS">Todos os emissores da empresa</option>
                  {emissoresList.map((em) => (
                    <option key={em.id} value={em.id}>
                      {em.nome} ({em.perfil})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-xl text-slate-700 font-medium truncate">
                  {currentUser.nome} (Você)
                </div>
              )}
            </div>

            {isVisaoGeral ? (
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  Empresa / Filial
                </label>
                <select
                  value={empresaFiltro}
                  onChange={(e) => setEmpresaFiltro(e.target.value)}
                  className={uiSelectClass}
                >
                  <option value="TODAS">Todas as empresas</option>
                  {empresas.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.nome_fantasia || emp.razao_social}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                  Status
                </label>
                <label className="flex items-center gap-2 mt-2 text-xs text-slate-700 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={incluirCancelados}
                    onChange={(e) => setIncluirCancelados(e.target.checked)}
                    className="rounded border-slate-300 text-[#0c8a82] focus:ring-[#0c8a82]"
                  />
                  <span>Exibir cancelados</span>
                </label>
              </div>
            )}
          </div>

          {/* Linha Inferior de Busca Textual */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
            <div className="sm:col-span-8 lg:col-span-9">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Filtrar por Paciente, Pagador, CPF/CNPJ, Serviço Prestado ou Nº do Recibo..."
                  className={`${uiInputClass} pl-9`}
                />
              </div>
            </div>

            <div className="sm:col-span-4 lg:col-span-3 flex items-center justify-between sm:justify-end gap-3">
              {isVisaoGeral && (
                <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={incluirCancelados}
                    onChange={(e) => setIncluirCancelados(e.target.checked)}
                    className="rounded border-slate-300 text-[#0c8a82] focus:ring-[#0c8a82]"
                  />
                  <span>Ver cancelados</span>
                </label>
              )}

              <button
                type="button"
                onClick={limparFiltros}
                className="inline-flex items-center gap-1 text-xs text-[#1366e8] hover:text-[#082760] font-semibold"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpar filtros</span>
              </button>
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* 3. RESUMO FINANCEIRO */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#082760] uppercase tracking-wider flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#0c8a82]" />
            <span>1. Resumo Financeiro da Movimentação ({periodoFormatado})</span>
          </div>
          {resumo.quantidadeCancelados > 0 && (
            <div className="text-[11px] font-semibold text-rose-700 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>
                {resumo.quantidadeCancelados} recibo(s) cancelado(s) desconsiderado(s) dos valores
              </span>
            </div>
          )}
        </div>

        {/* Grid de Cards de Pagamento */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {[
            {
              label: 'PIX',
              valor: resumo.totalPix,
              icon: Smartphone,
              badge: 'bg-teal-50 text-[#0c8a82]',
              iconColor: 'text-[#0c8a82]',
            },
            {
              label: 'Dinheiro',
              valor: resumo.totalDinheiro,
              icon: Banknote,
              badge: 'bg-emerald-50 text-emerald-700',
              iconColor: 'text-emerald-600',
            },
            {
              label: 'Cartão de Crédito',
              valor: resumo.totalCartaoCredito,
              icon: CreditCard,
              badge: 'bg-blue-50 text-[#1366e8]',
              iconColor: 'text-[#1366e8]',
            },
            {
              label: 'Cartão de Débito',
              valor: resumo.totalCartaoDebito,
              icon: CreditCard,
              badge: 'bg-indigo-50 text-indigo-700',
              iconColor: 'text-indigo-600',
            },
            {
              label: 'Outras Formas',
              valor: resumo.totalOutras,
              icon: Wallet,
              badge: 'bg-amber-50 text-amber-700',
              iconColor: 'text-amber-600',
            },
          ].map((card) => {
            const CardIcon = card.icon;
            const pct =
              resumo.valorTotalGeral > 0
                ? `${((card.valor / resumo.valorTotalGeral) * 100).toFixed(1)}% do total`
                : '0% do total';
            return (
              <div
                key={card.label}
                className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)]"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${card.badge}`}>
                    {card.label}
                  </span>
                  <CardIcon className={`w-4 h-4 ${card.iconColor}`} />
                </div>
                <div className="text-xl font-bold text-[#082760] tabular-nums">
                  {formatarMoeda(card.valor)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 tabular-nums">{pct}</div>
              </div>
            );
          })}
        </div>

        {/* Card Destaque: Total Geral & Indicadores Operacionais */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-[#082760] to-[#05183e] text-white rounded-2xl p-5 shadow-md flex flex-col justify-between">
            <div className="text-[11px] font-semibold text-blue-100 uppercase tracking-wider flex items-center justify-between">
              <span>Total Geral da Movimentação</span>
              <DollarSign className="w-4 h-4 text-teal-300" />
            </div>
            <div className="text-2xl lg:text-3xl font-extrabold text-white mt-2 tabular-nums">
              {formatarMoeda(resumo.valorTotalGeral)}
            </div>
            <div className="text-[11px] text-blue-200/80 mt-1">
              Soma total de todos os recibos válidos do período
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Quantidade de Recibos</span>
              <Receipt className="w-4 h-4 text-[#0c8a82]" />
            </div>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#082760] mt-2 tabular-nums">
              {resumo.quantidadeEmitidos}{' '}
              <span className="text-xs font-medium text-slate-500">recibos válidos</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {resumo.quantidadeCancelados > 0
                ? `+ ${resumo.quantidadeCancelados} cancelados (sem valor financeiro)`
                : 'Nenhum cancelamento no período'}
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
              <span>Valor Médio por Recibo</span>
              <ArrowUpDown className="w-4 h-4 text-[#1366e8]" />
            </div>
            <div className="text-2xl lg:text-3xl font-extrabold text-[#1366e8] mt-2 tabular-nums">
              {formatarMoeda(resumo.valorMedioPorRecibo)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Ticket médio por atendimento realizado
            </div>
          </div>
        </div>
      </div>

      {/* 4. RELATÓRIO ANALÍTICO – FORMATO DE PLANILHA */}
      <SurfaceCard
        title="2. Relatório Analítico de Recibos Médicos (Planilha Detalhada)"
        icon={FileSpreadsheet}
        noPadding
        headerAction={
          <span className="text-xs text-slate-500">
            Exibindo <b className="text-[#082760] tabular-nums">{itensFiltrados.length}</b> recibo(s)
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-28">1. Nº Recibo</th>
                <th className="px-4 py-3.5">2. Paciente / Pagador</th>
                <th className="px-4 py-3.5">3. Forma de Pagamento</th>
                <th className="px-4 py-3.5 w-28">4. Data Emissão</th>
                <th className="px-4 py-3.5 text-right w-32">5. Valor (R$)</th>
                <th className="px-4 py-3.5">6. Emissor Responsável</th>
                <th className="px-4 py-3.5 text-center w-20">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {itensFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    Nenhum recibo médico encontrado para os critérios e filtros selecionados.
                  </td>
                </tr>
              ) : (
                itensFiltrados.map((item) => {
                  const isCancelado = item.status === 'cancelado';
                  return (
                    <tr
                      key={item.documentoId}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isCancelado ? 'bg-red-50/30 opacity-60' : ''
                      }`}
                    >
                      <td className="px-4 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleAbrirDocumento(item.documentoId)}
                          className="font-mono font-bold text-[#082760] hover:text-[#1366e8] hover:underline"
                          title="Clique para visualizar o recibo"
                        >
                          {item.numero}
                        </button>
                        {isCancelado && (
                          <span className="block text-[9px] text-red-600 font-bold uppercase">
                            [Cancelado]
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#082760]">
                          {item.pacienteNome}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          CPF: {item.pacienteCpf || 'Não informado'}
                        </div>
                        {item.pagadorNome && item.pagadorNome !== item.pacienteNome && (
                          <div className="text-[10px] text-slate-600 mt-0.5">
                            <span className="font-medium">Pagador:</span> {item.pagadorNome}{' '}
                            <span className="font-mono">({item.pagadorDocumento})</span>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {item.modalidades && item.modalidades.length > 1 ? (
                          <div className="space-y-1">
                            {item.modalidades.map((m, idx) => (
                              <div
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-800 mr-1.5 mb-1"
                              >
                                <span className="font-bold">{m.nomeExibicao}:</span>
                                <span className="tabular-nums font-semibold text-[#0c8a82]">
                                  {formatarMoeda(m.valor)}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-800">
                            {item.formaPagamentoOriginal || 'Pix'}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-slate-700 font-medium tabular-nums">
                        {formatarDataBr(item.dataEmissao)}
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span
                          className={`font-bold tabular-nums text-sm ${
                            isCancelado
                              ? 'text-red-500 line-through'
                              : 'text-[#082760]'
                          }`}
                        >
                          {formatarMoeda(item.valorTotal)}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800 truncate max-w-[160px]">
                          {item.emissorNome}
                        </div>
                        {isVisaoGeral && item.empresaNome && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[160px]">
                            {item.empresaNome}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleAbrirDocumento(item.documentoId)}
                          className="p-1.5 text-slate-500 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Visualizar Recibo"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* Rodapé da Tabela: Linha de SOMA TOTAL */}
            <tfoot className="bg-[#082760] text-white font-bold text-xs border-t-2 border-[#05183e]">
              <tr>
                <td colSpan={4} className="px-4 py-3.5 text-right uppercase tracking-wider">
                  Soma Total das Movimentações Listadas:
                </td>
                <td className="px-4 py-3.5 text-right text-teal-300 font-extrabold text-sm tabular-nums whitespace-nowrap">
                  {formatarMoeda(resumo.valorTotalGeral)}
                </td>
                <td colSpan={2} className="px-4 py-3.5 text-[11px] text-blue-200 font-normal">
                  {resumo.quantidadeEmitidos} recibos válidos somados
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </SurfaceCard>

      {/* Modal de Pré-Visualização Fiel do Relatório */}
      {modalPreviaAberto && (
        <div className="fixed inset-0 z-50 bg-[#051c48]/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print-modal-overlay">
          <div
            className={`bg-white border border-slate-200 rounded-2xl shadow-2xl ${
              orientacao === 'paisagem' ? 'max-w-6xl' : 'max-w-4xl'
            } w-full my-4 flex flex-col max-h-[94vh] overflow-hidden print-modal-content`}
          >
            <div className="no-print">
              <UnifiedPrintToolbar
                titulo="PRÉ-VISUALIZAÇÃO • RELATÓRIO FINANCEIRO"
                subtitulo={`${nomeEmpresaRelatorio} • Período: ${periodoFormatado} • Modo: ${
                  orientacao === 'paisagem' ? 'Paisagem (Horizontal)' : 'Retrato (Vertical)'
                }`}
                isPreVisualizacao={false}
                onFechar={() => setModalPreviaAberto(false)}
                documentoNumero="REL-MED-FIN"
                tipoDocumento="relatorio_financeiro"
              />
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#082760]">Formato da Folha A4:</span>
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setOrientacao('retrato')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      orientacao === 'retrato'
                        ? 'bg-[#082760] text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Retrato (Vertical)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientacao('paisagem')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      orientacao === 'paisagem'
                        ? 'bg-[#082760] text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>Paisagem (Horizontal)</span>
                  </button>
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-100 flex justify-center">
              <div className="bg-white shadow border border-slate-300 p-4 w-full flex justify-center">
                <UnifiedRelatorioFinanceiroPrint dados={dadosRelatorio} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
