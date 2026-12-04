'use client';

import React, { useState, useEffect } from 'react';
import { Usuario, Documento, DadosReciboMedico } from '@/lib/types';
import { StorageService, ABEAS_FIXA } from '@/lib/storage';
import { valorPorExtenso, dataPorExtenso } from '@/lib/extenso';
import {
 formatarMoeda,
 dataHojeIso,
 mascaraCpf,
 mascaraCnpj,
 mascaraTelefone,
 validarCpf,
 validarCpfOuCnpj,
} from '@/lib/masks';
import {
 X,
 Check,
 AlertCircle,
 Eye,
 HeartPulse,
 User,
 Copy,
 Calendar,
 CreditCard,
 Building,
 Printer,
 Sparkles,
 RotateCcw,
 Plus,
 ShieldAlert,
} from 'lucide-react';
import { podeEmitirReciboMedico } from '@/lib/permissions';
import { usePrint } from '@/lib/printContext';
import { UnifiedPrintToolbar } from './unified/UnifiedPrintToolbar';
import { UnifiedReciboMedicoPrint } from './unified/UnifiedReciboMedicoPrint';

interface NovoReciboMedicoModalProps {
 isOpen: boolean;
 onClose: () => void;
 currentUser: Usuario;
 onSuccess: (doc: Documento) => void;
 initialData?: Partial<DadosReciboMedico> & { valor?: number };
 documentoEmEdicao?: Documento | null;
}

export function NovoReciboMedicoModal({
 isOpen,
 onClose,
 currentUser,
 onSuccess,
 initialData,
 documentoEmEdicao,
}: NovoReciboMedicoModalProps) {
 const isEdicao = !!documentoEmEdicao;
 const med = documentoEmEdicao?.recibo_medico_detalhes;

 // Dados do Recibo
 const [numeroReciboAuto] = useState(() => {
 if (documentoEmEdicao?.numero) return documentoEmEdicao.numero;
 return StorageService.getProximoNumeroReciboMedico();
 });
 const [valorStr, setValorStr] = useState(() => {
 if (documentoEmEdicao?.valor !== undefined) {
 return documentoEmEdicao.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
 }
 if (initialData?.valor !== undefined) {
 return initialData.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
 }
 return '0,00';
 });
 const [dataEmissao, setDataEmissao] = useState(() => documentoEmEdicao?.data_emissao || dataHojeIso());
 const [cidade, setCidade] = useState(() => med?.cidade || initialData?.cidade || 'Itapuranga');
 const [uf, setUf] = useState(() => med?.uf || initialData?.uf || 'GO');

 // Dados do Pagador
 const [pagadorNome, setPagadorNome] = useState(() => med?.pagador_nome || initialData?.pagador_nome || '');
 const [pagadorDocumento, setPagadorDocumento] = useState(() => med?.pagador_documento || initialData?.pagador_documento || '');
 const [pagadorTelefone, setPagadorTelefone] = useState(() => med?.pagador_telefone || initialData?.pagador_telefone || '');
 const [pagadorEndereco, setPagadorEndereco] = useState(() => med?.pagador_endereco || initialData?.pagador_endereco || '');

 // Dados do Paciente
 const [pacienteNome, setPacienteNome] = useState(() => med?.paciente_nome || initialData?.paciente_nome || '');
 const [pacienteCpf, setPacienteCpf] = useState(() => med?.paciente_cpf || initialData?.paciente_cpf || '');
 const [pacienteTelefone, setPacienteTelefone] = useState(() => med?.paciente_telefone || initialData?.paciente_telefone || '');
 const [pacienteEndereco, setPacienteEndereco] = useState(() => med?.paciente_endereco || initialData?.paciente_endereco || '');

 // Detalhes do Atendimento
 const [servicoPrestado, setServicoPrestado] = useState(
 () => med?.servico_prestado || initialData?.servico_prestado || 'Consultas médicas'
 );
 const [medicoAssistente, setMedicoAssistente] = useState(
 () => med?.medico_assistente || initialData?.medico_assistente || ''
 );
 const [crm, setCrm] = useState(() => med?.crm || initialData?.crm || '');
 const [dataAtendimento, setDataAtendimento] = useState(
 () => med?.data_atendimento || initialData?.data_atendimento || dataHojeIso()
 );
 const [formaPagamento, setFormaPagamento] = useState(
 () => med?.forma_pagamento || initialData?.forma_pagamento || 'Pix'
 );

 // Estado da interface
 const [modoPreVisualizar, setModoPreVisualizar] = useState(false);
 const [erro, setErro] = useState<string | null>(null);
 const [isSubmitting, setIsSubmitting] = useState(false);

 // Cálculo do valor numérico
 const valorNumerico = (() => {
 const clean = valorStr.replace(/[^\d.,]/g, '').trim();
 if (!clean) return 0;
 if (clean.includes(',')) {
 return parseFloat(clean.replace(/\./g, '').replace(',', '.')) || 0;
 }
 return parseFloat(clean) || 0;
 })();
 const valorExtenso = valorNumerico > 0 ? valorPorExtenso(valorNumerico) : '';

 const resetForm = () => {
 setValorStr('0,00');
 setPagadorNome('');
 setPagadorDocumento('');
 setPagadorTelefone('');
 setPagadorEndereco('');
 setPacienteNome('');
 setPacienteCpf('');
 setPacienteTelefone('');
 setPacienteEndereco('');
 setServicoPrestado('Consultas médicas');
 setMedicoAssistente('');
 setCrm('');
 setDataAtendimento(dataHojeIso());
 setFormaPagamento('Pix');
 setErro(null);
 setIsSubmitting(false);
 setModoPreVisualizar(false);
 };


 // Copiar dados do Pagador para o Paciente
 const handleCopiarPagadorParaPaciente = () => {
 setPacienteNome(pagadorNome);
 setPacienteCpf(pagadorDocumento);
 setPacienteTelefone(pagadorTelefone);
 setPacienteEndereco(pagadorEndereco);
 };

 // Formatação do CPF/CNPJ do pagador
 const handlePagadorDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const raw = e.target.value.replace(/\D/g, '');
 if (raw.length <= 11) {
 setPagadorDocumento(mascaraCpf(raw));
 } else {
 setPagadorDocumento(mascaraCnpj(raw));
 }
 };

 const handlePacienteCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const raw = e.target.value.replace(/\D/g, '');
 setPacienteCpf(mascaraCpf(raw));
 };

 const handleValidar = (): boolean => {
 if (valorNumerico <= 0) {
 setErro('Informe um valor válido maior que zero.');
 return false;
 }
 if (!pagadorNome.trim()) {
 setErro('Informe o Nome/Razão Social do Pagador.');
 return false;
 }
 if (!pagadorDocumento.trim()) {
 setErro('Informe o CPF/CNPJ do Pagador.');
 return false;
 }
 if (!validarCpfOuCnpj(pagadorDocumento)) {
 setErro('O CPF/CNPJ do Pagador informado é inválido. Verifique os dígitos digitados.');
 return false;
 }
 if (!pacienteNome.trim()) {
 setErro('Informe o Nome do Paciente.');
 return false;
 }
 if (!pacienteCpf.trim()) {
 setErro('Informe o CPF do Paciente.');
 return false;
 }
 if (!validarCpf(pacienteCpf)) {
 setErro('O CPF do Paciente informado é inválido. Verifique os dígitos digitados.');
 return false;
 }
 if (!servicoPrestado.trim()) {
 setErro('Informe o Serviço Prestado.');
 return false;
 }
 if (!medicoAssistente.trim()) {
 setErro('Informe o(a) Médico(a) Assistente.');
 return false;
 }
 if (!crm.trim()) {
 setErro('Informe o CRM do médico.');
 return false;
 }
 if (!dataAtendimento) {
 setErro('Informe a Data do Atendimento.');
 return false;
 }
 return true;
 };

 const handleEmitir = () => {
 if (isSubmitting) return;
 if (!podeEmitirReciboMedico(currentUser)) {
   setErro('Você não possui permissão para emitir ou editar Recibo Médico.');
   return;
 }
 setErro(null);
 if (!handleValidar()) return;

 setIsSubmitting(true);
 try {
 const detalhes: DadosReciboMedico = {
 pagador_nome: pagadorNome.trim(),
 pagador_documento: pagadorDocumento.trim(),
 pagador_telefone: pagadorTelefone.trim() || undefined,
 pagador_endereco: pagadorEndereco.trim() || undefined,
 paciente_nome: pacienteNome.trim(),
 paciente_cpf: pacienteCpf.trim(),
 paciente_telefone: pacienteTelefone.trim() || undefined,
 paciente_endereco: pacienteEndereco.trim() || undefined,
 servico_prestado: servicoPrestado.trim(),
 medico_assistente: medicoAssistente.trim(),
 crm: crm.trim(),
 data_atendimento: dataAtendimento,
 forma_pagamento: formaPagamento.trim(),
 cidade: cidade.trim() || 'Itapuranga',
 uf: uf.trim().toUpperCase() || 'GO',
 };

 const corpoReferente = `A quantia supra de ${formatarMoeda(valorNumerico)} (${valorExtenso}), referente à prestação de serviços médicos particulares realizados no(a) paciente abaixo qualificado(a):`;

 if (isEdicao && documentoEmEdicao) {
 const alteracoes: string[] = [];
 const medAntigo = documentoEmEdicao.recibo_medico_detalhes;
 if (documentoEmEdicao.valor !== valorNumerico) alteracoes.push(`Valor alterado para ${formatarMoeda(valorNumerico)}`);
 if (medAntigo?.pagador_nome !== detalhes.pagador_nome) alteracoes.push('Pagador alterado');
 if (medAntigo?.paciente_nome !== detalhes.paciente_nome) alteracoes.push('Paciente alterado');
 if (medAntigo?.servico_prestado !== detalhes.servico_prestado) alteracoes.push('Serviço prestado alterado');
 if (medAntigo?.medico_assistente !== detalhes.medico_assistente) alteracoes.push('Médico assistente alterado');
 if (medAntigo?.crm !== detalhes.crm) alteracoes.push('CRM alterado');
 if (medAntigo?.data_atendimento !== detalhes.data_atendimento) alteracoes.push('Data de atendimento alterada');
 if (medAntigo?.forma_pagamento !== detalhes.forma_pagamento) alteracoes.push('Forma de pagamento alterada');
 if (documentoEmEdicao.data_emissao !== dataEmissao) alteracoes.push('Data de emissão alterada');

 const detalhesLog = alteracoes.length > 0
 ? `Campos corrigidos: ${alteracoes.join('; ')}`
 : 'Dados do recibo médico conferidos e salvos mantendo o número original.';

 const docAtualizado: Documento = {
 ...documentoEmEdicao,
 valor: valorNumerico,
 valor_extenso: valorExtenso || valorPorExtenso(valorNumerico),
 referente: corpoReferente,
 data_emissao: dataEmissao,
 cidade_emissao: `${detalhes.cidade} - ${detalhes.uf}`,
 observacoes: `Atendimento: ${detalhes.servico_prestado} | Médico(a): ${detalhes.medico_assistente} (${detalhes.crm}) | Pagamento: ${detalhes.forma_pagamento}`,
 recibo_medico_detalhes: detalhes,
 };

 const docSalvo = StorageService.updateDocumento(docAtualizado, currentUser, detalhesLog);
 onSuccess(docSalvo);
 } else {
 const novoDoc = StorageService.emitirDocumento({
 tipo: 'recibo_medico',
 empresa_emissora_id: 'emp-abeas-medico',
 empresa_destinataria_id: 'emp-abeas-medico',
 valor: valorNumerico,
 referente: corpoReferente,
 data_emissao: dataEmissao,
 cidade_emissao: `${detalhes.cidade} - ${detalhes.uf}`,
 observacoes: `Atendimento: ${detalhes.servico_prestado} | Médico(a): ${detalhes.medico_assistente} (${detalhes.crm}) | Pagamento: ${detalhes.forma_pagamento}`,
 usuario: currentUser,
 recibo_medico_detalhes: detalhes,
 });

 onSuccess(novoDoc);
 }
 resetForm();
 } catch {
 setErro('Ocorreu um erro ao processar o Recibo Médico. Tente novamente.');
 setIsSubmitting(false);
 }
 };

 const CATEGORIAS_SERVICOS_MEDICOS = [
 {
 categoria: 'EXAMES',
 corBadge: 'bg-blue-100 text-blue-900 border-blue-200',
 corBtnAtivo: 'bg-blue-600 text-white border-blue-700 shadow-2xs font-semibold',
 corBtnInativo: 'bg-white text-slate-700 border-slate-300 hover:bg-blue-50 hover:text-blue-900 hover:border-blue-300',
 itens: [
 'Exames laboratoriais',
 'Exames de raio-X',
 'Exames de tomografia',
 'Exames de ultrassonografia',
 'Eletrocardiograma (ECG)',
 'MAPA',
 'Holter',
 ],
 },
 {
 categoria: 'ATENDIMENTO',
 corBadge: 'bg-emerald-100 text-emerald-900 border-emerald-200',
 corBtnAtivo: 'bg-emerald-600 text-white border-emerald-700 shadow-2xs font-semibold',
 corBtnInativo: 'bg-white text-slate-700 border-slate-300 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-300',
 itens: [
 'Consultas médicas',
 'Procedimentos médicos',
 'Internações hospitalares',
 'Cirurgias',
 'Administração de medicamentos',
 ],
 },
 {
 categoria: 'OUTRAS COBRANÇAS',
 corBadge: 'bg-purple-100 text-purple-900 border-purple-200',
 corBtnAtivo: 'bg-purple-600 text-white border-purple-700 shadow-2xs font-semibold',
 corBtnInativo: 'bg-white text-slate-700 border-slate-300 hover:bg-purple-50 hover:text-purple-900 hover:border-purple-300',
 itens: [
 'Mensalidade de associado',
 'Caução para internação',
 'Aluguel de salas',
 ],
 },
 ];

 const isServicoSelecionado = (sugestao: string): boolean => {
 if (!servicoPrestado) return false;
 const partes = servicoPrestado.split(/[,;\n]+/).map((p) => p.trim().toLowerCase());
 return partes.includes(sugestao.toLowerCase());
 };

 const handleToggleServico = (sugestao: string) => {
 const atual = servicoPrestado.trim();
 if (!atual) {
 setServicoPrestado(sugestao);
 return;
 }
 const partes = atual.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean);
 const index = partes.findIndex((p) => p.toLowerCase() === sugestao.toLowerCase());
 if (index >= 0) {
 partes.splice(index, 1);
 setServicoPrestado(partes.join(', '));
 } else {
 setServicoPrestado(`${atual}, ${sugestao}`);
 }
 };

 const handleRemoverItemServico = (itemRemover: string) => {
 const partes = servicoPrestado.split(/[,;\n]+/).map((p) => p.trim()).filter(Boolean);
 const filtrados = partes.filter((p) => p.toLowerCase() !== itemRemover.toLowerCase());
 setServicoPrestado(filtrados.join(', '));
 };

 const formasPagamentoSugeridas = ['Pix', 'Dinheiro', 'Cartão de Débito', 'Cartão de Crédito', 'Transferência'];

 const { setActivePrintItem } = usePrint();

 useEffect(() => {
 if (!isOpen || !modoPreVisualizar) {
 setActivePrintItem(null);
 return;
 }

 setActivePrintItem({
 tipo: 'recibo_medico',
 numero: numeroReciboAuto,
 dadosReciboMedico: {
 numero: numeroReciboAuto,
 valor: valorNumerico,
 valor_extenso: valorExtenso,
 data_emissao: dataEmissao,
 usuario_nome: currentUser.nome,
 detalhes: {
 pagador_nome: pagadorNome.trim(),
 pagador_documento: pagadorDocumento.trim(),
 pagador_telefone: pagadorTelefone.trim() || undefined,
 pagador_endereco: pagadorEndereco.trim() || undefined,
 paciente_nome: pacienteNome.trim(),
 paciente_cpf: pacienteCpf.trim(),
 paciente_telefone: pacienteTelefone.trim() || undefined,
 paciente_endereco: pacienteEndereco.trim() || undefined,
 servico_prestado: servicoPrestado.trim(),
 medico_assistente: medicoAssistente.trim(),
 crm: crm.trim(),
 data_atendimento: dataAtendimento,
 forma_pagamento: formaPagamento.trim(),
 cidade: cidade.trim() || 'Itapuranga',
 uf: uf.trim().toUpperCase() || 'GO',
 },
 },
 });
 }, [
 isOpen,
 modoPreVisualizar,
 numeroReciboAuto,
 valorNumerico,
 valorExtenso,
 dataEmissao,
 currentUser.nome,
 pagadorNome,
 pagadorDocumento,
 pagadorTelefone,
 pagadorEndereco,
 pacienteNome,
 pacienteCpf,
 pacienteTelefone,
 pacienteEndereco,
 servicoPrestado,
 medicoAssistente,
 crm,
 dataAtendimento,
 formaPagamento,
 cidade,
 uf,
 setActivePrintItem,
 ]);

 if (!isOpen) return null;

 if (!podeEmitirReciboMedico(currentUser)) {
   return (
     <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
       <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-md w-full p-6 text-center space-y-4">
         <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
           <ShieldAlert className="w-6 h-6" />
         </div>
         <div>
           <h3 className="text-sm font-bold text-slate-900">Acesso não autorizado</h3>
           <p className="text-xs text-slate-600 mt-1">
             Seu usuário não possui permissão para emitir ou editar Recibos Médicos. Solicite liberação ao Administrador.
           </p>
         </div>
         <button
           type="button"
           onClick={onClose}
           className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
         >
           Fechar
         </button>
       </div>
     </div>
   );
 }

 return (
 <div className={`fixed inset-0 z-50 bg-[#051c48]/55 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto ${
 modoPreVisualizar ? 'print-modal-overlay' : 'no-print'
 }`}>
 <div className="bg-white border border-slate-200/90 rounded-2xl shadow-2xl max-w-4xl w-full my-4 flex flex-col max-h-[94vh] transition-colors print-modal-content">
 {/* Top Header / Toolbar de Pré-Visualização */}
 {modoPreVisualizar ? (
 <UnifiedPrintToolbar
 titulo={isEdicao ? 'PRÉ-VISUALIZAÇÃO - RECIBO MÉDICO EM EDIÇÃO' : 'PRÉ-VISUALIZAÇÃO - RECIBO MÉDICO'}
 subtitulo={`Nº ${numeroReciboAuto} • Modelo Oficial Institucional ABEAS`}
 isPreVisualizacao={true}
 onVoltarEdicao={() => setModoPreVisualizar(false)}
 onConfirmarEmissao={handleEmitir}
 textoConfirmar={isEdicao ? 'Salvar alterações' : 'Confirmar e Emitir'}
 onFechar={onClose}
 isSubmitting={isSubmitting}
 documentoNumero={numeroReciboAuto}
 tipoDocumento="Recibo_Medico"
 />
 ) : (
 <div className="no-print flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/85 rounded-t-2xl shrink-0">
 <div className="flex items-center gap-3">
 <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
 isEdicao ? 'bg-[#1366e8]/10 text-[#1366e8] border-[#1366e8]/20' : 'bg-[#0c8a82]/10 text-[#0c8a82] border-[#0c8a82]/20'
 }`}>
 <HeartPulse className="w-4.5 h-4.5" />
 </div>
 <div>
 <h2 className="text-sm font-bold text-[#082760] tracking-tight">
 {isEdicao && documentoEmEdicao ? `EDITAR RECIBO MÉDICO Nº ${documentoEmEdicao.numero}` : 'EMISSÃO DE RECIBO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS'}
 </h2>
 <p className="text-[11px] text-slate-500 mt-0.5">
 {isEdicao ? 'Correção de dados do documento com manutenção estrita do número original' : 'Modelo Oficial Institucional da ABEAS • Numeração e Extenso Automáticos'}
 </p>
 </div>
 </div>

 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={() => setModoPreVisualizar(true)}
 className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl border bg-white text-[#082760] border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-2xs"
 >
 <Eye className="w-3.5 h-3.5 text-[#1366e8]" />
 <span>PRÉ-VISUALIZAR RECIBO</span>
 </button>

 <button
 onClick={onClose}
 aria-label="Fechar janela"
 className="p-1.5 text-slate-400 hover:text-[#082760] hover:bg-slate-200/70 rounded-xl transition-colors"
 >
 <X className="w-5 h-5" />
 </button>
 </div>
 </div>
 )}

 {isEdicao && documentoEmEdicao && !modoPreVisualizar && (
 <div className="mx-6 mt-4 p-3.5 bg-[#1366e8]/5 border border-[#1366e8]/20 rounded-xl text-[#082760] text-xs flex items-start gap-2.5">
 <AlertCircle className="w-4 h-4 text-[#1366e8] shrink-0 mt-0.5" />
 <div>
 <div className="font-bold">MODO DE EDIÇÃO ATIVO • RECIBO MÉDICO Nº {documentoEmEdicao.numero}</div>
 <div className="text-[11px] text-[#082760]/80 mt-0.5">
 Você pode corrigir quaisquer informações do paciente, atendimento ou valores. O número original <b>{documentoEmEdicao.numero}</b> será mantido inalterado e não avançará a numeração sequencial.
 </div>
 </div>
 </div>
 )}

 {/* Mensagem de Erro */}
 {erro && (
 <div className="mx-6 mt-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2 font-medium">
 <AlertCircle className="w-4 h-4 shrink-0" />
 <span>{erro}</span>
 </div>
 )}

 {/* Conteúdo Principal */}
 <div className="flex-1 overflow-y-auto p-6 space-y-6">
 {modoPreVisualizar ? (
 /* ============================================================== */
 /* MODO DE PRÉ-VISUALIZAÇÃO FIEL AO DOCUMENTO IMPRESSO/PDF */
 /* ============================================================== */
 <div className="print-document bg-slate-100/90 p-4 sm:p-6 rounded-xl flex justify-center print:bg-transparent print:p-0 print:m-0 print:block print:overflow-visible">
 <UnifiedReciboMedicoPrint
 dados={{
 numero: numeroReciboAuto,
 valor: valorNumerico,
 valor_extenso: valorExtenso,
 data_emissao: dataEmissao,
 usuario_nome: currentUser.nome,
 detalhes: {
 pagador_nome: pagadorNome,
 pagador_documento: pagadorDocumento,
 pagador_telefone: pagadorTelefone,
 pagador_endereco: pagadorEndereco,
 paciente_nome: pacienteNome,
 paciente_cpf: pacienteCpf,
 paciente_telefone: pacienteTelefone,
 paciente_endereco: pacienteEndereco,
 servico_prestado: servicoPrestado,
 medico_assistente: medicoAssistente,
 crm: crm,
 data_atendimento: dataAtendimento,
 forma_pagamento: formaPagamento,
 cidade: cidade,
 uf: uf,
 },
 }}
 />
 </div>
 ) : (
 /* ============================================================== */
 /* FORMULÁRIO DE PREENCHIMENTO RÁPIDO & ERGONÔMICO */
 /* ============================================================== */
 <div className="space-y-5">
 {/* 1. DADOS FIXOS DA ABEAS */}
 <div className="bg-[#0c8a82]/5 border border-[#0c8a82]/20 rounded-2xl p-4">
 <div className="flex items-center gap-2 mb-2">
 <Building className="w-4 h-4 text-[#0c8a82]" />
 <span className="text-xs font-bold text-[#082760] uppercase tracking-wide">
 1. Dados Institucionais Fixos da ABEAS (Automáticos)
 </span>
 </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#082760]">
 <div>
 <span className="font-semibold">Entidade: </span>
 <span>{ABEAS_FIXA.razao_social}</span>
 </div>
 <div>
 <span className="font-semibold">CNPJ Fixo: </span>
 <span className="font-mono font-bold tabular-nums">{ABEAS_FIXA.cnpj}</span>
 </div>
 </div>
 <div className="text-[11px] text-slate-600 italic mt-2 pt-2 border-t border-[#0c8a82]/15">
 &quot;{ABEAS_FIXA.texto_declaracao}&quot;
 </div>
 </div>

 {/* 2. DADOS DO RECIBO */}
 <div className="border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4 bg-white shadow-2xs">
 <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
 <div className="text-xs font-bold text-[#082760] uppercase tracking-wider flex items-center gap-2">
 <Sparkles className="w-4 h-4 text-[#1366e8]" />
 <span>2. Dados do Recibo</span>
 </div>
 <div className="text-[11px] text-slate-500 font-medium">
 Sequência automática e cálculo por extenso
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
 {/* Número Automático */}
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Recibo nº: (Automático)
 </label>
 <div className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#082760] tabular-nums">
 {numeroReciboAuto || 'Gerando...'}
 </div>
 <span className="text-[10px] text-slate-500 mt-1 block">
 Gravado sequencialmente no sistema
 </span>
 </div>

 {/* Valor Manual */}
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Valor (R$) *
 </label>
 <div className="relative">
 <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-xs font-bold text-[#082760]">
 R$
 </span>
 <input
 type="text"
 required
 value={valorStr}
 onChange={(e) => setValorStr(e.target.value)}
 onFocus={(e) => {
 if (e.target.value === '0,00' || e.target.value === '0' || e.target.value === '0.00') {
 e.target.select();
 }
 }}
 placeholder="0,00"
 className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl font-bold text-[#082760] tabular-nums focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>
 </div>

 {/* Data de Emissão */}
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Data de Emissão (Automática)
 </label>
 <input
 type="date"
 value={dataEmissao}
 onChange={(e) => setDataEmissao(e.target.value)}
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>
 </div>

 {/* Exibição em tempo real do Extenso */}
 <div className="p-3 bg-[#1366e8]/5 border border-[#1366e8]/20 rounded-xl text-xs flex items-start gap-2">
 <span className="font-bold text-[#082760] shrink-0">Valor por extenso:</span>
 <span className="text-[#082760] font-semibold italic">
 {valorExtenso || <span className="text-slate-400 font-normal not-italic text-[11px]">(informe o valor acima para gerar o extenso)</span>}
 </span>
 </div>

 {/* Localidade padrão */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Cidade
 </label>
 <input
 type="text"
 value={cidade}
 onChange={(e) => setCidade(e.target.value)}
 placeholder="Itapuranga"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Estado (UF)
 </label>
 <input
 type="text"
 maxLength={2}
 value={uf}
 onChange={(e) => setUf(e.target.value.toUpperCase())}
 placeholder="GO"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-bold focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none uppercase font-mono transition-all"
 />
 </div>
 </div>
 </div>

 {/* 3. DADOS DO PAGADOR */}
 <div className="border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4 bg-white shadow-2xs">
 <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
 <div className="text-xs font-bold text-[#082760] uppercase tracking-wider flex items-center gap-2">
 <User className="w-4 h-4 text-[#0c8a82]" />
 <span>3. Dados do Pagador</span>
 </div>
 <span className="text-[11px] text-slate-500 font-medium">Pessoa física ou jurídica pagadora</span>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Nome / Razão Social *
 </label>
 <input
 type="text"
 required
 value={pagadorNome}
 onChange={(e) => setPagadorNome(e.target.value)}
 placeholder="Ex: Mariana de Souza Silva"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 CPF / CNPJ *
 </label>
 <input
 type="text"
 required
 value={pagadorDocumento}
 onChange={handlePagadorDocChange}
 placeholder="000.000.000-00 ou 00.000.000/0000-00"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-bold focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none font-mono tabular-nums transition-all"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Telefone
 </label>
 <input
 type="text"
 value={pagadorTelefone}
 onChange={(e) => setPagadorTelefone(mascaraTelefone(e.target.value))}
 placeholder="(62) 99999-0000"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none font-mono tabular-nums transition-all"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Endereço
 </label>
 <input
 type="text"
 value={pagadorEndereco}
 onChange={(e) => setPagadorEndereco(e.target.value)}
 placeholder="Ex: Av. Bernardo Sayão, 450 - Centro"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>
 </div>
 </div>

 {/* 4. DADOS DO PACIENTE */}
 <div className="border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4 bg-white shadow-2xs">
 <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
 <div className="text-xs font-bold text-[#082760] uppercase tracking-wider flex items-center gap-2">
 <User className="w-4 h-4 text-[#1366e8]" />
 <span>4. Dados do Paciente</span>
 </div>

 <button
 type="button"
 onClick={handleCopiarPagadorParaPaciente}
 className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-[#1366e8] bg-[#1366e8]/10 hover:bg-[#1366e8]/15 border border-[#1366e8]/20 rounded-xl transition-all"
 title="Preencher com os mesmos dados do Pagador"
 >
 <Copy className="w-3 h-3" />
 <span>Copiar dados do Pagador</span>
 </button>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Nome do Paciente *
 </label>
 <input
 type="text"
 required
 value={pacienteNome}
 onChange={(e) => setPacienteNome(e.target.value)}
 placeholder="Ex: Mariana de Souza Silva"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 CPF do Paciente *
 </label>
 <input
 type="text"
 required
 value={pacienteCpf}
 onChange={handlePacienteCpfChange}
 placeholder="000.000.000-00"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-bold focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none font-mono tabular-nums transition-all"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Telefone do Paciente
 </label>
 <input
 type="text"
 value={pacienteTelefone}
 onChange={(e) => setPacienteTelefone(mascaraTelefone(e.target.value))}
 placeholder="(62) 99999-0000"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none font-mono tabular-nums transition-all"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Endereço do Paciente
 </label>
 <input
 type="text"
 value={pacienteEndereco}
 onChange={(e) => setPacienteEndereco(e.target.value)}
 placeholder="Ex: Av. Bernardo Sayão, 450 - Centro"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>
 </div>
 </div>

 {/* 5. DETALHES DO ATENDIMENTO */}
 <div className="border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4 bg-white shadow-2xs">
 <div className="pb-2.5 border-b border-slate-100 text-xs font-bold text-[#082760] uppercase tracking-wider flex items-center gap-2">
 <CreditCard className="w-4 h-4 text-[#0c8a82]" />
 <span>5. Detalhes do Atendimento</span>
 </div>

 <div>
 <div className="flex items-center justify-between mb-1.5">
 <div>
 <label className="block text-xs font-semibold text-slate-700">
 Serviços prestados *
 </label>
 <span className="text-[11px] text-slate-500">
 Digite livremente ou use as sugestões categorizadas abaixo (seleção múltipla)
 </span>
 </div>
 {servicoPrestado.trim() && (
 <button
 type="button"
 onClick={() => setServicoPrestado('')}
 className="text-[11px] text-red-600 hover:underline font-semibold"
 >
 Limpar campo
 </button>
 )}
 </div>

 <textarea
 rows={2}
 required
 value={servicoPrestado}
 onChange={(e) => setServicoPrestado(e.target.value)}
 placeholder="Ex: Consultas médicas, Exames laboratoriais"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none resize-y transition-all"
 />

 {/* Tags dos itens atualmente preenchidos com botão de remoção */}
 {servicoPrestado.trim() && (
 <div className="flex flex-wrap items-center gap-1.5 mt-2">
 <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Itens inclusos:</span>
 {servicoPrestado
 .split(/[,;\n]+/)
 .map((s) => s.trim())
 .filter(Boolean)
 .map((item, idx) => (
 <span
 key={`${item}-${idx}`}
 className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-medium bg-[#0c8a82]/10 text-[#0c8a82] border border-[#0c8a82]/20"
 >
 <span>{item}</span>
 <button
 type="button"
 onClick={() => handleRemoverItemServico(item)}
 title={`Remover ${item}`}
 className="hover:bg-[#0c8a82]/20 rounded p-0.5 text-[#0c8a82]"
 >
 <X className="w-3 h-3" />
 </button>
 </span>
 ))}
 </div>
 )}

 {/* Sugestões rápidas organizadas por categoria */}
 <div className="mt-3 p-3.5 bg-slate-50/80 border border-slate-200 rounded-xl space-y-3">
 <div className="flex items-center justify-between text-xs font-bold text-[#082760] pb-1.5 border-b border-slate-200/70">
 <span>Sugestões rápidas de serviços</span>
 <span className="text-[10px] text-slate-500 font-normal">Clique para adicionar / alternar</span>
 </div>

 {CATEGORIAS_SERVICOS_MEDICOS.map((cat) => (
 <div key={cat.categoria} className="space-y-1.5">
 <div className="flex items-center gap-1.5">
 <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border tracking-wider uppercase ${cat.corBadge}`}>
 {cat.categoria}
 </span>
 </div>
 <div className="flex flex-wrap gap-1.5">
 {cat.itens.map((item) => {
 const ativo = isServicoSelecionado(item);
 return (
 <button
 key={item}
 type="button"
 onClick={() => handleToggleServico(item)}
 className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-xl border transition-all ${
 ativo ? cat.corBtnAtivo : cat.corBtnInativo
 }`}
 title={ativo ? `Remover ${item}` : `Adicionar ${item}`}
 >
 {ativo ? (
 <Check className="w-3 h-3 text-white" />
 ) : (
 <Plus className="w-3 h-3 text-slate-400" />
 )}
 <span>{item}</span>
 </button>
 );
 })}
 </div>
 </div>
 ))}
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Médico(a) assistente *
 </label>
 <input
 type="text"
 required
 value={medicoAssistente}
 onChange={(e) => setMedicoAssistente(e.target.value)}
 placeholder="Ex: Dr(a). Nome do Médico"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 CRM *
 </label>
 <input
 type="text"
 required
 value={crm}
 onChange={(e) => setCrm(e.target.value)}
 placeholder="Ex: 00000/GO"
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-bold focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none font-mono transition-all"
 />
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Data do atendimento *
 </label>
 <input
 type="date"
 required
 value={dataAtendimento}
 onChange={(e) => setDataAtendimento(e.target.value)}
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1.5">
 Forma de pagamento *
 </label>
 <input
 type="text"
 required
 value={formaPagamento}
 onChange={(e) => setFormaPagamento(e.target.value)}
 placeholder="Ex: Pix, Dinheiro, Cartão..."
 className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-medium focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
 />
 <div className="flex flex-wrap gap-1.5 mt-2">
 {formasPagamentoSugeridas.map((fp) => (
 <button
 key={fp}
 type="button"
 onClick={() => setFormaPagamento(fp)}
 className={`text-[11px] px-2.5 py-0.5 rounded-lg border transition-colors ${
 formaPagamento === fp
 ? 'bg-[#0c8a82] text-white border-[#0c8a82] font-semibold'
 : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 font-medium'
 }`}
 >
 {fp}
 </button>
 ))}
 </div>
 </div>
 </div>
 </div>
 </div>
 )}
 </div>

 {/* Barra de Ações Inferior */}
 <div className="no-print flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/85 rounded-b-2xl shrink-0">
 <div className="flex items-center gap-2">
 <button
 type="button"
 onClick={onClose}
 className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors"
 >
 Cancelar
 </button>
 <button
 type="button"
 onClick={resetForm}
 className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-[#082760] bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors flex items-center gap-1.5"
 >
 <RotateCcw className="w-3.5 h-3.5" />
 <span>Limpar</span>
 </button>
 </div>

 <div className="flex items-center gap-2.5">
 <button
 type="button"
 onClick={() => setModoPreVisualizar(!modoPreVisualizar)}
 className="px-4 py-2 text-xs font-semibold text-[#082760] bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl transition-all flex items-center gap-1.5 shadow-2xs"
 >
 <Eye className="w-3.5 h-3.5 text-[#1366e8]" />
 <span>{modoPreVisualizar ? 'Editar Dados' : 'PRÉ-VISUALIZAR RECIBO'}</span>
 </button>

 <button
 type="button"
 disabled={isSubmitting}
 onClick={handleEmitir}
 className="px-5 py-2 text-xs font-semibold text-white bg-[#082760] hover:bg-[#0d357e] disabled:opacity-50 rounded-xl shadow-xs transition-all flex items-center gap-2"
 >
 <Check className="w-4 h-4 text-[#0c8a82]" />
 <span>{isSubmitting ? (isEdicao ? 'SALVANDO...' : 'EMITINDO...') : (isEdicao ? 'SALVAR ALTERAÇÕES' : 'EMITIR RECIBO')}</span>
 </button>
 </div>
 </div>
 </div>
 </div>
 );
}
