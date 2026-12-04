'use client';

import React, { useState, useEffect } from 'react';
import { Empresa, TipoEmpresa, StatusEmpresa, Usuario, TipoPessoa } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { podeAcessarCadastroEmpresas, usuarioPodeGerenciarEmpresa } from '@/lib/permissions';
import { mascaraCnpj, mascaraCpf, mascaraCep, mascaraTelefone, validarCnpj, validarCpf } from '@/lib/masks';
import { PageHeader } from '@/components/ui/PageHeader';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  ModalShell,
  uiInputClass,
  uiSelectClass,
  uiLabelClass,
  uiBtnPrimary,
  uiBtnSecondary,
  uiBtnDanger,
} from '@/components/ui/FormPrimitives';
import {
  Building2,
  User,
  Plus,
  Search,
  Edit2,
  Power,
  Trash2,
  X,
  Check,
  AlertCircle,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
  ShieldAlert,
  Filter,
  RotateCcw,
} from 'lucide-react';

interface EmpresasManagementProps {
  currentUser: Usuario;
  readOnly?: boolean;
}

export function EmpresasManagement({ currentUser, readOnly = false }: EmpresasManagementProps) {
  const podeAcessar = podeAcessarCadastroEmpresas(currentUser);
  const [empresas, setEmpresas] = useState<Empresa[]>(() => StorageService.getEmpresas());
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<string>('todos');
  const [filtroTipoPessoa, setFiltroTipoPessoa] = useState<string>('todos');
  const [filtroStatus, setFiltroStatus] = useState<string>('todos');

  // Modal de Criação / Edição
  const [modalAberto, setModalAberto] = useState(false);
  const [empresaEditando, setEmpresaEditando] = useState<Empresa | null>(null);

  // Modal de Exclusão de Empresa
  const [modalExcluirAberto, setModalExcluirAberto] = useState(false);
  const [empresaParaExcluir, setEmpresaParaExcluir] = useState<Empresa | null>(null);
  const [vinculosExclusao, setVinculosExclusao] = useState<{
    podeExcluirFisicamente: boolean;
    totalDocumentos: number;
    totalUsuarios: number;
    detalhes: string[];
  } | null>(null);

  // Feedback de Operação (Sucesso / Info / Erro)
  const [feedback, setFeedback] = useState<{
    tipo: 'sucesso' | 'info' | 'erro';
    mensagem: string;
  } | null>(null);

  useEffect(() => {
    const onSync = () => {
      if (!modalAberto && !modalExcluirAberto) {
        setEmpresas(StorageService.getEmpresas());
      }
    };
    window.addEventListener('storage_sync_updated', onSync);
    return () => {
      window.removeEventListener('storage_sync_updated', onSync);
    };
  }, [modalAberto, modalExcluirAberto]);

  // Campos do formulário
  const [tipoPessoa, setTipoPessoa] = useState<TipoPessoa>('PJ');
  const [razaoSocial, setRazaoSocial] = useState('');
  const [nomeFantasia, setNomeFantasia] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [rg, setRg] = useState('');
  const [inscricaoEstadual, setInscricaoEstadual] = useState('');
  const [inscricaoMunicipal, setInscricaoMunicipal] = useState('');
  const [endereco, setEndereco] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('DF');
  const [cep, setCep] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [tipo, setTipo] = useState<TipoEmpresa>('ambas');
  const [status, setStatus] = useState<StatusEmpresa>('ativa');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [erroForm, setErroForm] = useState<string | null>(null);

  const recarregarEmpresas = () => {
    setEmpresas(StorageService.getEmpresas());
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErroForm('A imagem da logo deve ter no máximo 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setLogoUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const abrirNovo = () => {
    if (!podeAcessar || readOnly) return;
    setEmpresaEditando(null);
    setTipoPessoa('PJ');
    setRazaoSocial('');
    setNomeFantasia('');
    setCnpj('');
    setRg('');
    setInscricaoEstadual('');
    setInscricaoMunicipal('');
    setEndereco('');
    setNumero('');
    setComplemento('');
    setBairro('');
    setCidade('Brasília');
    setUf('DF');
    setCep('');
    setEmail('');
    setTelefone('');
    setTipo('ambas');
    setStatus('ativa');
    setLogoUrl('');
    setErroForm(null);
    setModalAberto(true);
  };

  const abrirEdicao = (emp: Empresa) => {
    if (!podeAcessar || readOnly || !usuarioPodeGerenciarEmpresa(currentUser, emp.id)) return;
    setEmpresaEditando(emp);
    const isPf = emp.tipo_pessoa === 'PF' || emp.cnpj.replace(/\D/g, '').length === 11;
    setTipoPessoa(isPf ? 'PF' : 'PJ');
    setRazaoSocial(emp.razao_social);
    setNomeFantasia(emp.nome_fantasia || '');
    setCnpj(isPf ? mascaraCpf(emp.cnpj) : mascaraCnpj(emp.cnpj));
    setRg(emp.rg || '');
    setInscricaoEstadual(emp.inscricao_estadual || '');
    setInscricaoMunicipal(emp.inscricao_municipal || '');
    setEndereco(emp.endereco);
    setNumero(emp.numero);
    setComplemento(emp.complemento || '');
    setBairro(emp.bairro);
    setCidade(emp.cidade);
    setUf(emp.uf);
    setCep(emp.cep);
    setEmail(emp.email || '');
    setTelefone(emp.telefone || '');
    setTipo(emp.tipo);
    setStatus(emp.status);
    setLogoUrl(emp.logo_url || '');
    setErroForm(null);
    setModalAberto(true);
  };

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    setErroForm(null);

    if (!podeAcessar || readOnly) {
      setErroForm('Você não possui permissão para acessar ou alterar o Cadastro de Empresas.');
      return;
    }

    if (empresaEditando && !usuarioPodeGerenciarEmpresa(currentUser, empresaEditando.id)) {
      setErroForm('Você não possui permissão para alterar esta empresa.');
      return;
    }

    const docLimpo = cnpj.replace(/\D/g, '');

    if (tipoPessoa === 'PF') {
      if (!razaoSocial.trim()) {
        setErroForm('O Nome Completo da pessoa física é obrigatório.');
        return;
      }
      if (!validarCpf(docLimpo)) {
        setErroForm('Informe um CPF válido com 11 dígitos e dígitos verificadores corretos.');
        return;
      }
      const docJaExiste = empresas.some(
        (emp) => emp.cnpj.replace(/\D/g, '') === docLimpo && (!empresaEditando || emp.id !== empresaEditando.id)
      );
      if (docJaExiste) {
        setErroForm('O CPF informado já está cadastrado para outro registro.');
        return;
      }
    } else {
      if (!razaoSocial.trim()) {
        setErroForm('A Razão Social da empresa é obrigatória.');
        return;
      }
      if (!validarCnpj(docLimpo)) {
        setErroForm('Informe um CNPJ válido com 14 dígitos e dígitos verificadores corretos.');
        return;
      }
      const docJaExiste = empresas.some(
        (emp) => emp.cnpj.replace(/\D/g, '') === docLimpo && (!empresaEditando || emp.id !== empresaEditando.id)
      );
      if (docJaExiste) {
        setErroForm('O CNPJ informado já está cadastrado para outra empresa.');
        return;
      }
    }

    if (!endereco.trim() || !numero.trim() || !cidade.trim() || !uf.trim()) {
      setErroForm('Informe os dados de endereço obrigatórios (Endereço, Número, Cidade e UF).');
      return;
    }

    const novaEmpresa: Empresa = {
      id: empresaEditando ? empresaEditando.id : `emp-${Date.now()}`,
      tipo_pessoa: tipoPessoa,
      razao_social: razaoSocial.trim(),
      nome_fantasia: nomeFantasia.trim() || razaoSocial.trim(),
      cnpj: tipoPessoa === 'PF' ? mascaraCpf(cnpj) : mascaraCnpj(cnpj),
      cpf: tipoPessoa === 'PF' ? mascaraCpf(cnpj) : undefined,
      rg: tipoPessoa === 'PF' ? rg.trim() || undefined : undefined,
      inscricao_estadual: inscricaoEstadual.trim() || undefined,
      inscricao_municipal: inscricaoMunicipal.trim() || undefined,
      endereco: endereco.trim(),
      numero: numero.trim(),
      complemento: complemento.trim() || undefined,
      bairro: bairro.trim() || 'Centro',
      cidade: cidade.trim(),
      uf: uf.trim().toUpperCase(),
      cep: mascaraCep(cep) || '70000-000',
      email: email.trim() || undefined,
      telefone: mascaraTelefone(telefone) || undefined,
      tipo,
      status,
      logo_url: logoUrl.trim() || undefined,
      proximo_recibo_num:
        empresaEditando?.proximo_recibo_num ||
        (empresaEditando ? StorageService.getProximoNumeroReciboFornecedor(empresaEditando.id) : 1),
      created_at: empresaEditando ? empresaEditando.created_at : new Date().toISOString(),
    };

    try {
      StorageService.saveEmpresa(novaEmpresa);
      recarregarEmpresas();
      setModalAberto(false);
      setFeedback({
        tipo: 'sucesso',
        mensagem: `${tipoPessoa === 'PF' ? 'Pessoa Física' : 'Empresa'} "${novaEmpresa.razao_social}" salva com sucesso!`,
      });
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar a empresa no banco de dados.';
      setErroForm(msg);
    }
  };

  const handleAlternarStatus = (emp: Empresa) => {
    if (!podeAcessar || readOnly || !usuarioPodeGerenciarEmpresa(currentUser, emp.id)) return;
    const novoStatus: StatusEmpresa = emp.status === 'ativa' ? 'inativa' : 'ativa';
    StorageService.saveEmpresa({ ...emp, status: novoStatus });
    recarregarEmpresas();
    setFeedback({
      tipo: 'info',
      mensagem: `Empresa "${emp.razao_social}" alterada para status ${novoStatus.toUpperCase()}.`,
    });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Exclusão de Empresa com verificação de vínculos
  const handleSolicitarExclusao = (emp: Empresa) => {
    if (!podeAcessar || readOnly || !usuarioPodeGerenciarEmpresa(currentUser, emp.id)) return;
    const vinculos = StorageService.verificarVinculosEmpresa(emp.id);
    setVinculosExclusao(vinculos);
    setEmpresaParaExcluir(emp);
    setModalExcluirAberto(true);
  };

  const handleConfirmarExclusao = () => {
    if (!empresaParaExcluir) return;
    if (!podeAcessar || readOnly || !usuarioPodeGerenciarEmpresa(currentUser, empresaParaExcluir.id)) {
      setModalExcluirAberto(false);
      setEmpresaParaExcluir(null);
      return;
    }
    const res = StorageService.excluirEmpresa(empresaParaExcluir.id);
    recarregarEmpresas();
    setModalExcluirAberto(false);
    setEmpresaParaExcluir(null);
    setFeedback({
      tipo: res.tipo === 'fisica' ? 'sucesso' : 'info',
      mensagem: res.mensagem,
    });
    setTimeout(() => setFeedback(null), 7000);
  };

  // Filtragem (respeitando separação por empresa e critérios de busca)
  const empresasFiltradas = empresas.filter((emp) => {
    if (!usuarioPodeGerenciarEmpresa(currentUser, emp.id)) return false;
    const isPf = emp.tipo_pessoa === 'PF' || emp.cnpj.replace(/\D/g, '').length === 11;
    if (filtroTipoPessoa === 'PJ' && isPf) return false;
    if (filtroTipoPessoa === 'PF' && !isPf) return false;
    if (filtroTipo !== 'todos' && emp.tipo !== filtroTipo && emp.tipo !== 'ambas') {
      return false;
    }
    if (filtroStatus !== 'todos' && emp.status !== filtroStatus) {
      return false;
    }
    if (busca.trim()) {
      const q = busca.toLowerCase();
      const razao = emp.razao_social.toLowerCase().includes(q);
      const fantasia = emp.nome_fantasia?.toLowerCase().includes(q) || false;
      const cnpjMatch = emp.cnpj.includes(q);
      const cpfMatch = emp.cpf ? emp.cpf.includes(q) : false;
      const cidadeMatch = emp.cidade.toLowerCase().includes(q);
      return razao || fantasia || cnpjMatch || cpfMatch || cidadeMatch;
    }
    return true;
  });

  if (!podeAcessar) {
    return (
      <div className="p-6 md:p-8 max-w-4xl mx-auto">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-2 shadow-sm">
          <ShieldAlert className="w-8 h-8 text-red-500 mx-auto" />
          <h2 className="text-base font-bold text-[#082760]">Acesso não autorizado</h2>
          <p className="text-xs text-slate-500">
            Seu usuário não possui permissão para acessar o Cadastro de Empresas. Solicite liberação ao administrador.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title={readOnly ? 'Consulta de Empresas e Pessoas Físicas' : 'Cadastro de Empresas e Pessoas Físicas'}
        subtitle={
          readOnly
            ? 'Consulte as pessoas jurídicas (CNPJ) e pessoas físicas (CPF) autorizadas para emissão e cobrança'
            : 'Gerencie as entidades emissoras e destinatárias (PJ com CNPJ ou PF com CPF) disponíveis no sistema'
        }
        icon={Building2}
        iconTone="navy"
        actions={
          !readOnly && (
            <button type="button" onClick={abrirNovo} className={uiBtnPrimary}>
              <Plus className="w-4 h-4" />
              <span>Cadastrar Empresa / PF</span>
            </button>
          )
        }
      />

      {/* Banner de Feedback */}
      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs flex items-center justify-between gap-2.5 shadow-2xs ${
            feedback.tipo === 'sucesso'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.tipo === 'info'
              ? 'bg-blue-50 border-blue-200 text-blue-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.tipo === 'sucesso' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : feedback.tipo === 'info' ? (
              <AlertCircle className="w-4 h-4 text-[#1366e8] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="font-semibold">{feedback.mensagem}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors"
            aria-label="Fechar aviso"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Barra de Filtros */}
      <SurfaceCard title="Filtros de Pesquisa" icon={Filter}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Buscar registro
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Razão social, nome, CNPJ, CPF ou cidade..."
                  className={`${uiInputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Tipo de Pessoa
              </label>
              <select
                value={filtroTipoPessoa}
                onChange={(e) => setFiltroTipoPessoa(e.target.value)}
                className={uiSelectClass}
              >
                <option value="todos">Todos (PJ e PF)</option>
                <option value="PJ">Pessoa Jurídica (CNPJ)</option>
                <option value="PF">Pessoa Física (CPF)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Classificação
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
                className={uiSelectClass}
              >
                <option value="todos">Todas as funções</option>
                <option value="emissora">Emissora (Quem recebe)</option>
                <option value="destinataria">Destinatária (Quem paga)</option>
                <option value="ambas">Ambas as funções</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Status
              </label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
                className={uiSelectClass}
              >
                <option value="todos">Todos os status</option>
                <option value="ativa">Somente Ativas</option>
                <option value="inativa">Somente Inativas</option>
              </select>
            </div>
          </div>

          <div className="text-xs text-slate-500 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>
              <b className="text-[#082760] tabular-nums">{empresasFiltradas.length}</b> registro(s) encontrado(s)
            </span>
            {(busca || filtroTipo !== 'todos' || filtroTipoPessoa !== 'todos' || filtroStatus !== 'todos') && (
              <button
                type="button"
                onClick={() => {
                  setBusca('');
                  setFiltroTipo('todos');
                  setFiltroTipoPessoa('todos');
                  setFiltroStatus('todos');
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

      {/* Tabela de Empresas */}
      <SurfaceCard noPadding>
        {empresasFiltradas.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">
              Nenhum registro encontrado com os critérios pesquisados.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Razão Social / Nome Completo</th>
                  <th className="px-4 py-3.5">Documento (CNPJ / CPF)</th>
                  <th className="px-4 py-3.5">Cidade / UF</th>
                  <th className="px-4 py-3.5">Tipo</th>
                  <th className="px-4 py-3.5 text-center">Status</th>
                  {!readOnly && <th className="px-5 py-3.5 text-center">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {empresasFiltradas.map((emp) => {
                  const isAtiva = emp.status === 'ativa';
                  const isPf = emp.tipo_pessoa === 'PF' || emp.cnpj.replace(/\D/g, '').length === 11;

                  return (
                    <tr
                      key={emp.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        !isAtiva ? 'opacity-60 bg-slate-50/40' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5 max-w-[300px]">
                        <div className="flex items-center gap-3">
                          {emp.logo_url ? (
                            <img
                              src={emp.logo_url}
                              alt={emp.nome_fantasia || emp.razao_social}
                              className="w-9 h-9 rounded-lg border border-slate-200 object-contain bg-white shrink-0 p-0.5"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-500 shrink-0">
                              {isPf ? (
                                <User className="w-4 h-4 text-indigo-600" />
                              ) : (
                                <Building2 className="w-4 h-4 text-[#1366e8]" />
                              )}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                  isPf
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : 'bg-blue-50 text-[#1366e8]'
                                }`}
                              >
                                {isPf ? 'PF' : 'PJ'}
                              </span>
                              <span className="font-semibold text-[#082760] truncate">
                                {emp.razao_social}
                              </span>
                            </div>
                            {emp.nome_fantasia && emp.nome_fantasia !== emp.razao_social && (
                              <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                {isPf ? 'Apelido/Nome Social: ' : 'Fantasia: '}
                                {emp.nome_fantasia}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-800 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {isPf ? mascaraCpf(emp.cnpj) : mascaraCnpj(emp.cnpj)}
                          </span>
                          {isPf && emp.rg && (
                            <span className="text-[10px] text-slate-400 font-sans">
                              RG: {emp.rg}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                        {emp.cidade}/{emp.uf}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="text-slate-700 font-medium">
                          {emp.tipo === 'ambas'
                            ? 'Emissora / Destinatária'
                            : emp.tipo === 'emissora'
                            ? 'Emissora'
                            : 'Destinatária'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <span
                          className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isAtiva
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {isAtiva ? 'Ativa' : 'Inativa'}
                        </span>
                      </td>
                      {!readOnly && (
                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => abrirEdicao(emp)}
                              className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar empresa"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAlternarStatus(emp)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                isAtiva
                                  ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                                  : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={isAtiva ? 'Inativar empresa' : 'Ativar empresa'}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSolicitarExclusao(emp)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Excluir empresa"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>

      {/* Modal de Confirmação de Exclusão de Empresa */}
      {modalExcluirAberto && empresaParaExcluir && vinculosExclusao && (
        <ModalShell
          title="Confirmar Exclusão de Empresa"
          subtitle="Verificação de vínculos contábeis e histórico de documentos"
          icon={
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          }
          onClose={() => setModalExcluirAberto(false)}
          maxWidthClass="max-w-lg"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalExcluirAberto(false)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button type="button" onClick={handleConfirmarExclusao} className={uiBtnDanger}>
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {vinculosExclusao.podeExcluirFisicamente
                    ? 'Confirmar Exclusão Definitiva'
                    : 'Inativar e Ocultar do Sistema'}
                </span>
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-[#082760]">
                {empresaParaExcluir.razao_social}
              </div>
              {empresaParaExcluir.nome_fantasia && (
                <div className="text-slate-600">
                  Fantasia: {empresaParaExcluir.nome_fantasia}
                </div>
              )}
              <div className="text-slate-500 font-mono">
                CNPJ: {empresaParaExcluir.cnpj}
              </div>
            </div>

            {vinculosExclusao.podeExcluirFisicamente ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Nenhum documento ou histórico contábil vinculado</span>
                </div>
                <p className="text-[11px] text-emerald-700/90">
                  Esta empresa não possui nenhum recibo ou RDC emitido no sistema. Ela será excluída fisicamente de forma definitiva.
                </p>
              </div>
            ) : (
              <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-2">
                <div className="font-bold flex items-center gap-1.5 text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Vínculo com Documentos e Histórico Fiscal Detectado</span>
                </div>
                <div className="text-[11px] text-amber-800 leading-relaxed">
                  Esta empresa possui <b>{vinculosExclusao.totalDocumentos} documento(s) fiscal(is)</b> emitido(s). Para preservar a validade jurídica, contábil e a integridade de auditoria dos recibos históricos, <b>a exclusão será realizada de forma lógica</b> (inativação definitiva). Ela deixará de aparecer em novas seleções de emissão, mas todo o histórico existente continuará 100% preservado.
                </div>
                {vinculosExclusao.detalhes.length > 0 && (
                  <ul className="list-disc list-inside text-[11px] text-amber-700 space-y-0.5">
                    {vinculosExclusao.detalhes.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <p className="text-xs text-slate-600">
              Tem certeza de que deseja prosseguir com a exclusão da empresa?
            </p>
          </div>
        </ModalShell>
      )}

      {/* Modal de Cadastro / Edição de Empresa */}
      {modalAberto && (
        <ModalShell
          title={
            empresaEditando
              ? tipoPessoa === 'PF'
                ? 'Editar Pessoa Física'
                : 'Editar Empresa'
              : 'Cadastro de Empresa / Pessoa Física'
          }
          subtitle="Preencha os dados cadastrais, endereço e logotipo da entidade"
          icon={
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1366e8] flex items-center justify-center">
              {tipoPessoa === 'PF' ? (
                <User className="w-5 h-5" />
              ) : (
                <Building2 className="w-5 h-5" />
              )}
            </div>
          }
          onClose={() => setModalAberto(false)}
          maxWidthClass="max-w-2xl"
        >
          <form onSubmit={handleSalvar} className="space-y-4">
            {erroForm && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erroForm}</span>
              </div>
            )}

            {/* Seletor Tipo de Pessoa: PJ ou PF */}
            <div className="p-1 bg-slate-100 rounded-xl flex items-center gap-1.5 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setTipoPessoa('PJ');
                  if (cnpj) setCnpj(mascaraCnpj(cnpj));
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  tipoPessoa === 'PJ'
                    ? 'bg-white text-[#1366e8] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Pessoa Jurídica (CNPJ)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTipoPessoa('PF');
                  if (cnpj) setCnpj(mascaraCpf(cnpj));
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  tipoPessoa === 'PF'
                    ? 'bg-white text-indigo-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Pessoa Física (CPF)</span>
              </button>
            </div>

            {/* Nome Principal e Nome Secundário */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={uiLabelClass}>
                  {tipoPessoa === 'PF' ? 'Nome Completo do Titular *' : 'Razão Social *'}
                </label>
                <input
                  type="text"
                  required
                  value={razaoSocial}
                  onChange={(e) => setRazaoSocial(e.target.value)}
                  placeholder={
                    tipoPessoa === 'PF'
                      ? 'Ex: João Carlos da Silva'
                      : 'Ex: Exemplo Serviços Empresariais Ltda'
                  }
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>
                  {tipoPessoa === 'PF' ? 'Apelido / Nome Usual (Opcional)' : 'Nome Fantasia'}
                </label>
                <input
                  type="text"
                  value={nomeFantasia}
                  onChange={(e) => setNomeFantasia(e.target.value)}
                  placeholder={
                    tipoPessoa === 'PF'
                      ? 'Ex: Dr. João Silva ou Consultor João'
                      : 'Ex: Exemplo Serviços'
                  }
                  className={uiInputClass}
                />
              </div>
            </div>

            {/* Documento (CNPJ/CPF), Inscrições/RG */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={uiLabelClass}>
                  {tipoPessoa === 'PF' ? 'CPF *' : 'CNPJ *'}
                </label>
                <input
                  type="text"
                  required
                  value={cnpj}
                  onChange={(e) =>
                    setCnpj(
                      tipoPessoa === 'PF'
                        ? mascaraCpf(e.target.value)
                        : mascaraCnpj(e.target.value)
                    )
                  }
                  placeholder={tipoPessoa === 'PF' ? '000.000.000-00' : '00.000.000/0000-00'}
                  className={`${uiInputClass} font-mono`}
                />
              </div>

              <div>
                <label className={uiLabelClass}>
                  {tipoPessoa === 'PF' ? 'RG (Opcional)' : 'Inscrição Estadual'}
                </label>
                <input
                  type="text"
                  value={tipoPessoa === 'PF' ? rg : inscricaoEstadual}
                  onChange={(e) =>
                    tipoPessoa === 'PF'
                      ? setRg(e.target.value)
                      : setInscricaoEstadual(e.target.value)
                  }
                  placeholder={
                    tipoPessoa === 'PF'
                      ? 'Ex: SSP/DF 1.234.567'
                      : 'Ex: ISENTO ou 112.334...'
                  }
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>
                  {tipoPessoa === 'PF' ? 'Registro / PIS (Opcional)' : 'Inscrição Municipal'}
                </label>
                <input
                  type="text"
                  value={inscricaoMunicipal}
                  onChange={(e) => setInscricaoMunicipal(e.target.value)}
                  placeholder={
                    tipoPessoa === 'PF'
                      ? 'Ex: CRM, CRC, PIS...'
                      : 'Ex: 123.456-7'
                  }
                  className={uiInputClass}
                />
              </div>
            </div>

            {/* Endereço, Número, Complemento */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className={uiLabelClass}>Endereço *</label>
                <input
                  type="text"
                  required
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Ex: SBS Quadra 02 Lote 15"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Número *</label>
                <input
                  type="text"
                  required
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="Ex: S/N ou 402"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Complemento</label>
                <input
                  type="text"
                  value={complemento}
                  onChange={(e) => setComplemento(e.target.value)}
                  placeholder="Ex: Sala 601 Bloco A"
                  className={uiInputClass}
                />
              </div>
            </div>

            {/* Bairro, Cidade, UF, CEP */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className={uiLabelClass}>Bairro *</label>
                <input
                  type="text"
                  required
                  value={bairro}
                  onChange={(e) => setBairro(e.target.value)}
                  placeholder="Ex: Asa Sul"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Cidade *</label>
                <input
                  type="text"
                  required
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  placeholder="Ex: Brasília"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>UF *</label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={uf}
                  onChange={(e) => setUf(e.target.value.toUpperCase())}
                  placeholder="DF"
                  className={`${uiInputClass} uppercase font-mono`}
                />
              </div>

              <div>
                <label className={uiLabelClass}>CEP *</label>
                <input
                  type="text"
                  required
                  value={cep}
                  onChange={(e) => setCep(mascaraCep(e.target.value))}
                  placeholder="70070-120"
                  className={`${uiInputClass} font-mono`}
                />
              </div>
            </div>

            {/* Email e Telefone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={uiLabelClass}>E-mail Corporativo</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="financeiro@empresa.com.br"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Telefone de Contato</label>
                <input
                  type="text"
                  value={telefone}
                  onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
                  placeholder="(61) 3321-0000"
                  className={`${uiInputClass} font-mono`}
                />
              </div>
            </div>

            {/* Logotipo da Empresa */}
            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-semibold text-[#082760]">
                    Logotipo da Empresa (Opcional)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Exibido no cabeçalho dos recibos emitidos por esta empresa.
                  </p>
                </div>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl('')}
                    className="text-xs text-red-600 hover:underline font-medium"
                  >
                    Remover Logo
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="flex-1 w-full">
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-[#1366e8] rounded-xl p-4 cursor-pointer bg-white transition-colors">
                    <Upload className="w-5 h-5 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-slate-700">
                      Clique para selecionar arquivo de imagem
                    </span>
                    <span className="text-[10px] text-slate-400 mt-0.5">
                      PNG, JPG ou SVG até 2MB
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="w-28 h-20 rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2 shrink-0">
                  {logoUrl ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img
                        src={logoUrl}
                        alt="Prévia do logotipo"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="text-center text-slate-400">
                      <ImageIcon className="w-6 h-6 mx-auto mb-1 stroke-1" />
                      <span className="text-[10px]">Sem logo</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tipo de Empresa e Status */}
            <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={uiLabelClass}>Tipo de Empresa *</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoEmpresa)}
                  className={uiSelectClass}
                >
                  <option value="ambas">Ambas (Emissora e Destinatária)</option>
                  <option value="emissora">Emissora (Apenas quem recebe)</option>
                  <option value="destinataria">Destinatária (Apenas quem paga)</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Define em quais campos de documento a empresa poderá ser selecionada.
                </p>
              </div>

              <div>
                <label className={uiLabelClass}>Status da Empresa</label>
                <div className="flex items-center gap-3 pt-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={status === 'ativa'}
                      onChange={(e) => setStatus(e.target.checked ? 'ativa' : 'inativa')}
                      className="rounded border-slate-300 text-[#1366e8] focus:ring-[#1366e8]"
                    />
                    <span>Empresa Ativa</span>
                  </label>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Empresas inativas não aparecem para novas emissões.
                </p>
              </div>
            </div>

            {/* Botões */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button type="submit" className={uiBtnPrimary}>
                <Check className="w-3.5 h-3.5" />
                <span>Salvar Empresa</span>
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
