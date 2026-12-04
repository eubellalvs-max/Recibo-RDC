'use client';

import React from 'react';
import { Usuario, Documento } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { formatarMoeda, formatarDataBr } from '@/lib/masks';
import heroBannerImg from '@/src/assets/images/abeas_hero_banner_1796384257695.jpg';
import {
  podeAcessarCadastroEmpresas,
  podeAcessarRelatorioGeral,
  podeEmitirRdc,
  podeEmitirReciboComum,
  podeEmitirReciboMedico,
  podeEmitirTipoDocumento,
  usuarioPodeGerenciarEmpresa,
} from '@/lib/permissions';
import { MetricCard } from '@/components/ui/MetricCard';
import { FinancialDonutChart } from '@/components/ui/FinancialDonutChart';
import { RecentActivityCard } from '@/components/ui/RecentActivityCard';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  FileText,
  ArrowRight,
  Eye,
  Building2,
  HeartPulse,
  Edit3,
  FileSpreadsheet,
  FilePlus2,
  FileCheck2,
  BarChart3,
  Receipt,
  DollarSign,
} from 'lucide-react';

interface EmissorDashboardProps {
  currentUser: Usuario;
  onOpenNovoRecibo: () => void;
  onOpenNovoRdc: () => void;
  onOpenNovoReciboMedico?: () => void;
  onVisualizarDocumento: (doc: Documento) => void;
  onEditarDocumento?: (doc: Documento) => void;
  onVerTodosDocumentos: () => void;
  onIrParaEmpresas?: () => void;
  onIrParaRelatorioFinanceiro?: () => void;
  onIrParaRelatorioFinanceiroGeral?: () => void;
}

export function EmissorDashboard({
  currentUser,
  onOpenNovoRecibo,
  onOpenNovoRdc,
  onOpenNovoReciboMedico,
  onVisualizarDocumento,
  onEditarDocumento,
  onVerTodosDocumentos,
  onIrParaEmpresas,
  onIrParaRelatorioFinanceiro,
  onIrParaRelatorioFinanceiroGeral,
}: EmissorDashboardProps) {
  const podeMedico = podeEmitirReciboMedico(currentUser);
  const podeRecibo = podeEmitirReciboComum(currentUser);
  const podeRdc = podeEmitirRdc(currentUser);
  const podeRelGeral = podeAcessarRelatorioGeral(currentUser);
  const podeEmpresas = podeAcessarCadastroEmpresas(currentUser);
  const todosDocs = StorageService.getDocumentos();
  const empresas = StorageService.getEmpresas();
  const empresasVisiveisCount = empresas.filter((e) =>
    usuarioPodeGerenciarEmpresa(currentUser, e.id)
  ).length;

  // Filtrar documentos emitidos por este usuário (ou todos se for admin)
  const meusDocs = todosDocs.filter(
    (d) => currentUser.perfil === 'admin' || d.usuario_id === currentUser.id
  );

  const docsEmitidosMeus = meusDocs.filter((d) => d.status === 'emitido');
  const docsCanceladosMeus = meusDocs.filter((d) => d.status === 'cancelado').length;
  const totalValorMeusDocs = docsEmitidosMeus.reduce((acc, curr) => acc + curr.valor, 0);

  const recibosCount = docsEmitidosMeus.filter((d) => d.tipo === 'recibo').length;
  const recibosMedicosCount = docsEmitidosMeus.filter((d) => d.tipo === 'recibo_medico').length;
  const rdcCount = docsEmitidosMeus.filter((d) => d.tipo === 'rdc').length;

  const ultimosDocs = meusDocs.slice(0, 6);

  const getNomeEmpresa = (id: string) => {
    const emp = empresas.find((e) => e.id === id);
    return emp ? emp.nome_fantasia || emp.razao_social : 'Empresa';
  };

  const acaoPrimaria = podeRecibo
    ? onOpenNovoRecibo
    : podeRdc
    ? onOpenNovoRdc
    : podeMedico && onOpenNovoReciboMedico
    ? onOpenNovoReciboMedico
    : undefined;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      {/* Hero Banner Executivo ABEAS */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-200/70 bg-gradient-to-r from-[#eaf2fd] via-[#f1f6fe] to-[#dbe9fc] px-5 sm:px-8 py-5 sm:py-6 shadow-[0_2px_14px_-3px_rgba(8,39,96,0.06)]">
        <img
          src={heroBannerImg.src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none select-none hidden md:block absolute right-0 top-0 h-full w-[48%] object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-[52%] bg-gradient-to-r from-[#eaf2fd] via-[#eaf2fd]/75 to-transparent"
        />

        <div className="relative z-10 flex items-center gap-4 sm:gap-5 max-w-2xl">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/90 border border-blue-200/70 shadow-sm flex items-center justify-center shrink-0 text-[#1366e8]">
            <FilePlus2 className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-[#082760] leading-snug">
              Bem-vindo ao Sistema de Recibos &amp; RDC
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Gerencie suas emissões e acompanhe relatórios de forma rápida, segura e eficiente.
            </p>
          </div>
        </div>
      </section>

      {/* Ações Rápidas baseadas nas permissões do usuário */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {podeRecibo && (
          <button
            type="button"
            onClick={onOpenNovoRecibo}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-[#1b74f2] to-[#1158c7] hover:from-[#1665d8] hover:to-[#0d4bb0] text-white shadow-[0_6px_16px_-4px_rgba(19,102,232,0.4)] hover:-translate-y-0.5 transition-all"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <FilePlus2 className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">Novo Recibo</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 opacity-85 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}

        {podeRdc && (
          <button
            type="button"
            onClick={onOpenNovoRdc}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-gradient-to-r from-[#0ea59b] to-[#0b847c] hover:from-[#0c938a] hover:to-[#097069] text-white shadow-[0_6px_16px_-4px_rgba(12,138,130,0.35)] hover:-translate-y-0.5 transition-all"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">Novo RDC</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 opacity-85 group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}

        {podeMedico && onOpenNovoReciboMedico && (
          <button
            type="button"
            onClick={onOpenNovoReciboMedico}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#E8F5EE] hover:bg-[#DCF0E5] text-[#174C3A] border border-[#BDE5CE] hover:border-[#96D7B3] shadow-[0_2px_12px_-3px_rgba(22,134,93,0.12)] hover:-translate-y-0.5 transition-all dark:bg-[#133225] dark:hover:bg-[#183E2E] dark:text-[#D5F5E5] dark:border-[#255C45]"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#16865D]/12 text-[#16865D] dark:bg-[#16865D]/25 dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <HeartPulse className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">Recibo Médico</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#16865D] dark:text-[#5EEAD4] group-hover:translate-x-0.5 transition-all" />
          </button>
        )}

        {onIrParaRelatorioFinanceiro && (
          <button
            type="button"
            onClick={onIrParaRelatorioFinanceiro}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#EEF0FF] hover:bg-[#E2E6FF] text-[#303B78] border border-[#CFD5FA] hover:border-[#B5BFF6] shadow-[0_2px_12px_-3px_rgba(88,101,216,0.12)] hover:-translate-y-0.5 transition-all dark:bg-[#1D2244] dark:hover:bg-[#242A54] dark:text-[#E4E7FF] dark:border-[#3A437A]"
            title="Conferir Relatório Financeiro e Planilha Analítica das suas emissões"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#5865D8]/12 text-[#5865D8] dark:bg-[#5865D8]/25 dark:text-[#9FA8FF] flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">Relatórios</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#5865D8] dark:text-[#9FA8FF] group-hover:translate-x-0.5 transition-all" />
          </button>
        )}

        {podeRelGeral && onIrParaRelatorioFinanceiroGeral && (
          <button
            type="button"
            onClick={onIrParaRelatorioFinanceiroGeral}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-[#082760] border border-slate-200/80 hover:border-indigo-300 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 transition-all"
            title="Acessar Relatório Financeiro Geral Consolidado"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">Relatório Geral</span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
          </button>
        )}

        {podeEmpresas && onIrParaEmpresas && (
          <button
            type="button"
            onClick={onIrParaEmpresas}
            className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-[#082760] border border-slate-200/80 hover:border-amber-300 shadow-[0_2px_12px_-3px_rgba(15,23,42,0.05)] hover:-translate-y-0.5 transition-all"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </span>
              <span className="text-sm font-semibold truncate">
                Empresas ({empresasVisiveisCount})
              </span>
            </span>
            <ArrowRight className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
          </button>
        )}
      </div>

      {/* Linha de KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Recibos Emitidos"
          value={recibosCount}
          subtitle="Com numeração sequencial"
          icon={Receipt}
          accent="blue"
          onClick={onVerTodosDocumentos}
        />

        <MetricCard
          label="RDCs Emitidos"
          value={rdcCount}
          subtitle="Despesas corporativas"
          icon={FileCheck2}
          accent="teal"
          onClick={onVerTodosDocumentos}
        />

        <MetricCard
          label="Valor Total"
          value={formatarMoeda(totalValorMeusDocs)}
          subtitle={`${docsEmitidosMeus.length} documentos emitidos`}
          icon={DollarSign}
          accent="indigo"
          onClick={onIrParaRelatorioFinanceiro}
        />

        <MetricCard
          label="Recibos Médicos"
          value={recibosMedicosCount}
          subtitle={
            docsCanceladosMeus > 0
              ? `${docsCanceladosMeus} documento(s) cancelado(s)`
              : 'Serviços médicos ABEAS'
          }
          icon={HeartPulse}
          accent="amber"
          onClick={
            podeMedico && onOpenNovoReciboMedico
              ? onOpenNovoReciboMedico
              : onVerTodosDocumentos
          }
        />
      </div>

      {/* Gráfico Resumo Financeiro + Atividades Recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6">
          <FinancialDonutChart
            documentos={meusDocs}
            onSelectTipo={() => onVerTodosDocumentos()}
          />
        </div>

        <div className="lg:col-span-6">
          <RecentActivityCard
            documentos={meusDocs}
            onVerTodas={onVerTodosDocumentos}
            onVisualizarDocumento={onVisualizarDocumento}
            emptyAction={acaoPrimaria}
            emptyActionLabel="Iniciar nova emissão"
          />
        </div>
      </div>

      {/* Tabela Compacta dos Últimos Documentos Emitidos */}
      <SurfaceCard
        title="Minhas Últimas Emissões"
        subtitle="Histórico recente de documentos gerados com sua conta"
        icon={FileText}
        noPadding
        headerAction={
          <button
            type="button"
            onClick={onVerTodosDocumentos}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1366e8] hover:text-[#082760] transition-colors"
          >
            <span>Ver todos ({meusDocs.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        }
      >
        {ultimosDocs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Nenhum documento emitido até o momento. Utilize as ações rápidas acima para começar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
                <tr>
                  <th className="px-5 py-3">Nº</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Destinatário (Pagador)</th>
                  <th className="px-4 py-3">Emissor (Recebedor)</th>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                  <th className="px-5 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ultimosDocs.map((doc) => {
                  const isRecibo = doc.tipo === 'recibo';
                  const isReciboMedico = doc.tipo === 'recibo_medico';
                  const cancelado = doc.status === 'cancelado';
                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-slate-50/80 transition-colors ${cancelado ? 'opacity-65' : ''}`}
                    >
                      <td className="px-5 py-3.5 font-mono font-semibold text-[#082760] whitespace-nowrap">
                        {doc.numero}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            isReciboMedico
                              ? 'text-[#0c8a82] bg-teal-50'
                              : isRecibo
                              ? 'text-[#1366e8] bg-blue-50'
                              : 'text-amber-700 bg-amber-50'
                          }`}
                        >
                          {isReciboMedico ? 'Rec. Médico' : isRecibo ? 'Recibo' : 'RDC'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800 truncate max-w-[190px]">
                        {doc.tipo === 'recibo_medico' && doc.recibo_medico_detalhes?.pagador_nome
                          ? doc.recibo_medico_detalhes.pagador_nome
                          : getNomeEmpresa(doc.empresa_destinataria_id)}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-[190px]">
                        {doc.tipo === 'rdc' ? (
                          <div
                            className="font-medium text-slate-800 truncate"
                            title={`Solicitante: ${doc.rdc_detalhes?.nome_solicitante || doc.usuario_nome || 'Solicitante'}`}
                          >
                            {doc.rdc_detalhes?.nome_solicitante || doc.usuario_nome || 'Solicitante'}
                          </div>
                        ) : isReciboMedico ? (
                          <span className="truncate block">ABEAS - Assistência Social</span>
                        ) : (
                          <span className="truncate block">{getNomeEmpresa(doc.empresa_emissora_id)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap tabular-nums">
                        {formatarDataBr(doc.data_emissao)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#082760] tabular-nums whitespace-nowrap">
                        {formatarMoeda(doc.valor)}
                      </td>
                      <td className="px-5 py-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onVisualizarDocumento(doc)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                            <span>Visualizar</span>
                          </button>
                          {onEditarDocumento &&
                            doc.status !== 'cancelado' &&
                            podeEmitirTipoDocumento(currentUser, doc.tipo) && (
                              <button
                                type="button"
                                onClick={() => onEditarDocumento(doc)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-[#1366e8] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-lg transition-colors"
                                title="Editar documento (Manter mesmo número)"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Editar</span>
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
    </div>
  );
}
