'use client';

import React from 'react';
import { DadosReciboMedico } from '@/lib/types';
import { ABEAS_FIXA } from '@/lib/storage';
import { formatarMoeda, formatarDataBr, dataPorExtenso } from '@/lib/masks';

export interface UnifiedReciboMedicoData {
  numero: string;
  valor: number;
  valor_extenso: string;
  data_emissao: string;
  usuario_nome?: string;
  detalhes: DadosReciboMedico;
}

interface UnifiedReciboMedicoPrintProps {
  dados: UnifiedReciboMedicoData;
}

export const UnifiedReciboMedicoPrint: React.FC<UnifiedReciboMedicoPrintProps> = ({
  dados,
}) => {
  const { numero, valor, valor_extenso, data_emissao, usuario_nome, detalhes: med } = dados;

  // Detecta se o serviço tem múltiplas linhas ou é longo
  const isServicoLongo = (med.servico_prestado || '').length > 120 || (med.servico_prestado || '').includes('\n');
  const isMultiPageMedico = (med.servico_prestado || '').length > 700;

  return (
    <div
      className={`receipt-sheet-medico print-sheet-medico receipt-sheet print-document print-sheet bg-white border-2 border-slate-900 shadow-sm max-w-2xl print:max-w-none ${
        isServicoLongo
          ? 'p-3.5 sm:p-5 print:p-[7mm]'
          : 'p-4 sm:p-6 print:p-[8mm]'
      } w-full text-slate-950 font-sans leading-relaxed text-xs mx-auto ${
        isMultiPageMedico ? 'print:block' : 'print:min-h-[274mm] print:flex print:flex-col'
      }`}
    >
      {/* Cabeçalho Oficial do Modelo com Logo ABEAS */}
      <div className={`med-header text-center border-b-2 border-slate-900 ${isServicoLongo ? 'pb-2 mb-2 print:pb-2.5 print:mb-2.5' : 'pb-2.5 mb-2.5 print:pb-3 print:mb-3'} avoid-page-break`}>
        <div className="flex justify-center mb-1">
          <img
            src="/abeas_logo.png"
            alt="ABEAS"
            className={`${isServicoLongo ? 'h-10 print:h-12' : 'h-11 print:h-14'} w-auto object-contain mx-auto`}
          />
        </div>
        <div className="med-subtitle text-[10.5px] sm:text-[11px] print:text-xs uppercase tracking-wider text-slate-800 font-bold mb-0.5">
          ABEAS - Associação Brasileira de Entidades de Assistência Social
        </div>
        <div className="med-cnpj text-[10px] sm:text-[10.5px] print:text-[11px] text-slate-950 font-mono font-bold mb-1">
          CNPJ: 04.547.278/0005-68.
        </div>
        <h1 className="med-title text-base sm:text-lg print:text-xl font-black uppercase text-black tracking-tight">
          RECIBO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS
        </h1>
      </div>

      {/* Linha com Número e Valor em Destaque */}
      <div
        className={`med-destaque flex flex-wrap items-center justify-between gap-2 px-3 ${
          isServicoLongo ? 'py-1.5 mb-2 print:px-4 print:py-2 print:mb-2.5' : 'py-2 mb-2.5 print:px-4 print:py-2.5 print:mb-3'
        } bg-slate-100 border-2 border-slate-900 rounded-lg avoid-page-break`}
      >
        <div>
          <span className="text-[10.5px] sm:text-[11px] print:text-xs font-black text-slate-950 uppercase tracking-wider">
            Recibo nº:{' '}
          </span>
          <span className="text-xs sm:text-sm print:text-base font-black font-mono text-black ml-1">
            {numero}
          </span>
        </div>
        <div className="text-right">
          <span className="text-[10.5px] sm:text-[11px] print:text-xs font-black text-slate-950 uppercase tracking-wider">
            Valor:{' '}
          </span>
          <span className="text-sm sm:text-base print:text-lg font-black text-black ml-1">
            {formatarMoeda(valor)}
          </span>
        </div>
      </div>

      <div
        className={`med-content ${
          isMultiPageMedico ? '' : 'print:flex-1 print:flex print:flex-col print:justify-between'
        } text-[11px] print:text-[12.5px] text-slate-950 leading-snug print:leading-relaxed`}
      >
        <div className={isServicoLongo ? 'space-y-2 print:space-y-2.5' : 'space-y-2.5 print:space-y-3.5'}>
          {/* Texto Fixo Declaratório da ABEAS */}
          <p className="leading-snug print:leading-relaxed text-justify font-medium text-black">
            {ABEAS_FIXA.texto_declaracao}
          </p>

          {/* Seção: DADOS DO PAGADOR */}
          <div className="med-card border border-slate-900 rounded-md overflow-hidden bg-white avoid-page-break">
            <div className="med-card-header bg-slate-100 px-2.5 py-1 print:px-3.5 print:py-1.5 border-b border-slate-900 text-[9.5px] sm:text-[10px] print:text-[11px] font-black text-black uppercase tracking-wider">
              DADOS DO PAGADOR
            </div>
            <div className="med-card-body p-2 print:p-3 space-y-1 print:space-y-1.5 text-[10.5px] sm:text-[11px] print:text-[12px] text-slate-950 bg-white">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5">
                <div>
                  <span className="font-bold text-black">Nome/Razão Social: </span>
                  <span className="font-semibold text-slate-950">{med.pagador_nome}</span>
                </div>
                <div>
                  <span className="font-bold text-black">CPF/CNPJ: </span>
                  <span className="font-mono font-bold text-slate-950">{med.pagador_documento}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 pt-1 border-t border-slate-200">
                <div>
                  <span className="font-bold text-black">Telefone: </span>
                  <span className="text-slate-950">{med.pagador_telefone || '---'}</span>
                </div>
                <div>
                  <span className="font-bold text-black">Endereço: </span>
                  <span className="text-slate-950">{med.pagador_endereco || '---'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Texto Intermediário com Valor e Extenso Automáticos */}
          <p className="leading-snug print:leading-relaxed text-justify text-black">
            A quantia supra de <b>{formatarMoeda(valor)}</b> (<i>{valor_extenso}</i>), referente à prestação de serviços médicos particulares realizados no(a) paciente abaixo qualificado(a):
          </p>

          {/* Seção: DADOS DO PACIENTE */}
          <div className="med-card border border-slate-900 rounded-md overflow-hidden bg-white avoid-page-break">
            <div className="med-card-header bg-slate-100 px-2.5 py-1 print:px-3.5 print:py-1.5 border-b border-slate-900 text-[9.5px] sm:text-[10px] print:text-[11px] font-black text-black uppercase tracking-wider">
              DADOS DO PACIENTE
            </div>
            <div className="med-card-body p-2 print:p-3 space-y-1 print:space-y-1.5 text-[10.5px] sm:text-[11px] print:text-[12px] text-slate-950 bg-white">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5">
                <div>
                  <span className="font-bold text-black">Nome do Paciente: </span>
                  <span className="font-semibold text-slate-950">{med.paciente_nome}</span>
                </div>
                <div>
                  <span className="font-bold text-black">CPF do Paciente: </span>
                  <span className="font-mono font-bold text-slate-950">{med.paciente_cpf}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 pt-1 border-t border-slate-200">
                <div>
                  <span className="font-bold text-black">Telefone: </span>
                  <span className="text-slate-950">{med.paciente_telefone || '---'}</span>
                </div>
                <div>
                  <span className="font-bold text-black">Endereço: </span>
                  <span className="text-slate-950">{med.paciente_endereco || '---'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Seção: DETALHES DO ATENDIMENTO */}
          <div className="med-card border border-slate-900 rounded-md overflow-hidden bg-white avoid-page-break">
            <div className="med-card-header bg-slate-100 px-2.5 py-1 print:px-3.5 print:py-1.5 border-b border-slate-900 text-[9.5px] sm:text-[10px] print:text-[11px] font-black text-black uppercase tracking-wider">
              DETALHES DO ATENDIMENTO:
            </div>
            <div className="med-card-body p-2 print:p-3 space-y-1 print:space-y-1.5 text-[10.5px] sm:text-[11px] print:text-[12px] text-slate-950 bg-white">
              <div>
                <span className="font-bold text-black">Serviço prestado: </span>
                <span className="font-semibold text-slate-950 whitespace-pre-line">{med.servico_prestado}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 pt-1 border-t border-slate-200">
                <div>
                  <span className="font-bold text-black">Médico(a) assistente: </span>
                  <span className="font-semibold text-slate-950">{med.medico_assistente}</span>
                </div>
                <div>
                  <span className="font-bold text-black">CRM: </span>
                  <span className="font-mono font-bold text-slate-950">{med.crm}</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 pt-1 border-t border-slate-200">
                <div>
                  <span className="font-bold text-black">Data do atendimento: </span>
                  <span className="font-semibold text-slate-950">{formatarDataBr(med.data_atendimento)}</span>
                </div>
                <div>
                  <span className="font-bold text-black">Forma de pagamento: </span>
                  <span className="font-semibold text-slate-950">{med.forma_pagamento}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Texto Final Fixo */}
          <p className="leading-snug print:leading-relaxed text-justify font-medium pt-0.5 text-black">
            {ABEAS_FIXA.texto_final}
          </p>
        </div>

        {/* Bloco Inferior: Local, Data e Assinatura Oficial Fixa da ABEAS */}
        <div className="print:mt-auto print:pt-5 avoid-page-break">
          <div className="pt-1 text-right text-[10.5px] sm:text-[11px] print:text-[12.5px] print:mb-5 text-black font-bold">
            {med.cidade || 'Itapuranga'} - {med.uf || 'GO'}, {dataPorExtenso(data_emissao)}.
          </div>

          <div className={`med-signature ${isServicoLongo ? 'pt-3 print:pt-3' : 'pt-4 print:pt-4'} text-center avoid-page-break`}>
            <div className="med-signature-line w-64 sm:w-80 mx-auto border-t-2 border-slate-900 mb-1" />
            <div className="font-black text-xs print:text-[13px] uppercase text-black">
              {ABEAS_FIXA.razao_social}
            </div>
            <div className="text-[10px] sm:text-[10.5px] print:text-[11.5px] text-slate-950 font-mono font-bold">
              CNPJ: {ABEAS_FIXA.cnpj}
            </div>
          </div>
        </div>
      </div>

      {/* Rodapé Interno */}
      <div className={`med-footer ${isServicoLongo ? 'mt-2.5 print:mt-3 pt-1.5' : 'mt-3 print:mt-4 pt-2'} border-t border-slate-900 flex items-center justify-between text-[9px] sm:text-[9.5px] print:text-[10px] text-slate-950 font-bold avoid-page-break`}>
        <div>Documento Oficial de Prestação de Serviços Médicos Particulares</div>
        <div>Emissor: {usuario_nome || 'Sistema'}</div>
      </div>
    </div>
  );
};
