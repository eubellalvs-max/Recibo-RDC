'use client';

import React, { useState, useEffect } from 'react';
import { Usuario, UserRole, UserStatus, UserPermissions } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import {
  ADMIN_PERMISSIONS,
  DEFAULT_EMISSOR_PERMISSIONS,
  NO_PERMISSIONS,
  normalizarPermissoes,
} from '@/lib/permissions';
import { PageHeader } from '@/components/ui/PageHeader';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  ModalShell,
  uiInputClass,
  uiSelectClass,
  uiLabelClass,
  uiBtnPrimary,
  uiBtnSecondary,
} from '@/components/ui/FormPrimitives';
import {
  Users,
  Plus,
  Search,
  Edit2,
  KeyRound,
  Power,
  ShieldCheck,
  FileText,
  Check,
  AlertCircle,
  Filter,
  RotateCcw,
} from 'lucide-react';

interface UsuariosManagementProps {
  currentUser: Usuario;
}

export function UsuariosManagement({ currentUser }: UsuariosManagementProps) {
  const [usuarios, setUsuarios] = useState<Usuario[]>(() => StorageService.getUsuarios());
  const empresas = StorageService.getEmpresas();

  const [busca, setBusca] = useState('');
  const [filtroPerfil, setFiltroPerfil] = useState<string>('todos');

  // Modal de Criação / Edição
  const [modalAberto, setModalAberto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);

  // Modal de Redefinir Senha
  const [modalSenhaAberto, setModalSenhaAberto] = useState(false);
  const [usuarioRedefinir, setUsuarioRedefinir] = useState<Usuario | null>(null);
  const [novaSenha, setNovaSenha] = useState('123');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('123');

  // Formulário de Usuário
  const [nome, setNome] = useState('');
  const [login, setLogin] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('123');
  const [confirmarSenha, setConfirmarSenha] = useState('123');
  const [perfil, setPerfil] = useState<UserRole>('emissor');
  const [empresaId, setEmpresaId] = useState('');
  const [status, setStatus] = useState<UserStatus>('ativo');
  const [permissoes, setPermissoes] = useState<UserPermissions>({ ...DEFAULT_EMISSOR_PERMISSIONS });
  const [erroForm, setErroForm] = useState<string | null>(null);

  useEffect(() => {
    const onSync = () => {
      if (!modalAberto && !modalSenhaAberto) {
        setUsuarios(StorageService.getUsuarios());
      }
    };
    window.addEventListener('storage_sync_updated', onSync);
    return () => {
      window.removeEventListener('storage_sync_updated', onSync);
    };
  }, [modalAberto, modalSenhaAberto]);

  const recarregarUsuarios = () => {
    setUsuarios(StorageService.getUsuarios());
  };

  const abrirNovo = () => {
    setUsuarioEditando(null);
    setNome('');
    setLogin('');
    setEmail('');
    setSenha('123');
    setConfirmarSenha('123');
    setPerfil('emissor');
    setEmpresaId(empresas[0]?.id || '');
    setStatus('ativo');
    setPermissoes({ ...DEFAULT_EMISSOR_PERMISSIONS });
    setErroForm(null);
    setModalAberto(true);
  };

  const abrirEdicao = (usr: Usuario) => {
    setUsuarioEditando(usr);
    setNome(usr.nome);
    setLogin(usr.login);
    setEmail(usr.email);
    setSenha(usr.senha);
    setConfirmarSenha(usr.senha);
    setPerfil(usr.perfil);
    setEmpresaId(usr.empresa_id || '');
    setStatus(usr.status);
    setPermissoes(normalizarPermissoes(usr.permissoes, usr.perfil));
    setErroForm(null);
    setModalAberto(true);
  };

  const handleTogglePermissao = (chave: keyof UserPermissions) => {
    if (perfil === 'admin') return;
    setPermissoes((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }));
  };

  const handleSalvar = (e: React.FormEvent) => {
    e.preventDefault();
    setErroForm(null);

    if (currentUser.perfil !== 'admin') {
      setErroForm('Apenas administradores podem cadastrar usuários ou alterar permissões.');
      return;
    }

    if (!nome.trim()) {
      setErroForm('O Nome é obrigatório.');
      return;
    }
    if (!login.trim()) {
      setErroForm('O Usuário/Login é obrigatório.');
      return;
    }

    const loginLimpo = login.trim().toLowerCase();
    const loginJaExiste = usuarios.some(
      (u) => u.login.toLowerCase() === loginLimpo && (!usuarioEditando || u.id !== usuarioEditando.id)
    );
    if (loginJaExiste) {
      setErroForm(`O login "${loginLimpo}" já está em uso por outro usuário.`);
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErroForm('Informe um e-mail válido.');
      return;
    }

    if (!usuarioEditando) {
      if (!senha.trim()) {
        setErroForm('A senha é obrigatória para novos usuários.');
        return;
      }
      if (senha !== confirmarSenha) {
        setErroForm('As senhas digitadas não coincidem.');
        return;
      }
    }

    const novoUsuario: Usuario = {
      id: usuarioEditando ? usuarioEditando.id : `usr-${Date.now()}`,
      nome: nome.trim(),
      login: loginLimpo,
      email: email.trim().toLowerCase(),
      senha: usuarioEditando ? usuarioEditando.senha : senha.trim(),
      perfil,
      empresa_id: empresaId || undefined,
      empresas_permitidas: usuarioEditando?.empresas_permitidas || (empresaId ? [empresaId] : []),
      permissoes: normalizarPermissoes(permissoes, perfil),
      status,
      created_at: usuarioEditando ? usuarioEditando.created_at : new Date().toISOString(),
    };

    try {
      StorageService.saveUsuario(novoUsuario);
      recarregarUsuarios();
      setModalAberto(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar o usuário no banco de dados.';
      setErroForm(msg);
    }
  };

  const abrirRedefinirSenha = (usr: Usuario) => {
    setUsuarioRedefinir(usr);
    setNovaSenha('123');
    setConfirmarNovaSenha('123');
    setErroForm(null);
    setModalSenhaAberto(true);
  };

  const handleSalvarRedefinirSenha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaSenha.trim()) {
      setErroForm('Informe a nova senha.');
      return;
    }
    if (novaSenha !== confirmarNovaSenha) {
      setErroForm('A confirmação de senha não confere.');
      return;
    }
    if (usuarioRedefinir) {
      StorageService.saveUsuario({
        ...usuarioRedefinir,
        senha: novaSenha.trim(),
      });
      recarregarUsuarios();
      setModalSenhaAberto(false);
    }
  };

  const handleAlternarStatus = (usr: Usuario) => {
    if (usr.id === currentUser.id) {
      return;
    }
    const novoStatus: UserStatus = usr.status === 'ativo' ? 'inativo' : 'ativo';
    StorageService.saveUsuario({ ...usr, status: novoStatus });
    recarregarUsuarios();
  };

  const usuariosFiltrados = usuarios.filter((usr) => {
    if (filtroPerfil !== 'todos' && usr.perfil !== filtroPerfil) {
      return false;
    }
    if (busca.trim()) {
      const q = busca.toLowerCase();
      const nomeMatch = usr.nome.toLowerCase().includes(q);
      const loginMatch = usr.login.toLowerCase().includes(q);
      const emailMatch = usr.email.toLowerCase().includes(q);
      return nomeMatch || loginMatch || emailMatch;
    }
    return true;
  });

  const getNomeEmpresa = (id?: string) => {
    if (!id) return 'Nenhuma empresa vinculada';
    const emp = empresas.find((e) => e.id === id);
    return emp ? emp.nome_fantasia || emp.razao_social : 'Empresa não encontrada';
  };

  if (currentUser.perfil !== 'admin') {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-center space-y-2 shadow-sm">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <h2 className="text-sm font-bold text-red-900">Acesso Restrito</h2>
          <p className="text-xs text-red-700">
            Apenas administradores podem gerenciar usuários e configurar permissões de acesso.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title="Cadastro de Usuários"
        subtitle="Gestão de acessos, perfis (Administrador / Emissor), empresas vinculadas e permissões individuais"
        icon={Users}
        iconTone="navy"
        actions={
          <button type="button" onClick={abrirNovo} className={uiBtnPrimary}>
            <Plus className="w-4 h-4" />
            <span>Novo Usuário</span>
          </button>
        }
      />

      {/* Barra de Filtros */}
      <SurfaceCard title="Filtros de Pesquisa" icon={Filter}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Buscar usuário
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Nome, login ou e-mail..."
                  className={`${uiInputClass} pl-9`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
                Perfil de Acesso
              </label>
              <select
                value={filtroPerfil}
                onChange={(e) => setFiltroPerfil(e.target.value)}
                className={uiSelectClass}
              >
                <option value="todos">Todos os perfis</option>
                <option value="admin">Administrador</option>
                <option value="emissor">Emissor</option>
              </select>
            </div>
          </div>

          <div className="text-xs text-slate-500 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span>
              <b className="text-[#082760] tabular-nums">{usuariosFiltrados.length}</b> usuário(s) encontrado(s)
            </span>
            {(busca || filtroPerfil !== 'todos') && (
              <button
                type="button"
                onClick={() => {
                  setBusca('');
                  setFiltroPerfil('todos');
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

      {/* Tabela de Usuários */}
      <SurfaceCard noPadding>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
              <tr>
                <th className="px-5 py-3.5">Nome / Login</th>
                <th className="px-4 py-3.5">E-mail</th>
                <th className="px-4 py-3.5">Perfil</th>
                <th className="px-4 py-3.5">Empresa Principal</th>
                <th className="px-4 py-3.5">Permissões de Acesso</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {usuariosFiltrados.map((usr) => {
                const isAtivo = usr.status === 'ativo';
                const isAdmin = usr.perfil === 'admin';
                const permsUsr = normalizarPermissoes(usr.permissoes, usr.perfil);

                return (
                  <tr
                    key={usr.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      !isAtivo ? 'opacity-60 bg-slate-50/40' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#082760] flex items-center gap-1.5">
                        {isAdmin ? (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#1366e8]" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-[#0c8a82]" />
                        )}
                        <span>{usr.nome}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        login: {usr.login}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{usr.email}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-[11px] font-semibold ${
                          isAdmin ? 'text-[#1366e8]' : 'text-slate-700'
                        }`}
                      >
                        {isAdmin ? 'Administrador' : 'Emissor'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 max-w-[180px] truncate">
                      {getNomeEmpresa(usr.empresa_id)}
                    </td>
                    <td className="px-4 py-3.5">
                      {isAdmin ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-50 text-[#1366e8]">
                          Acesso Total
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-1 max-w-[240px]">
                          {permsUsr.emitir_recibo_medico && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-teal-50 text-[#0c8a82]">
                              Rec. Médico
                            </span>
                          )}
                          {permsUsr.emitir_recibo_comum && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700">
                              Rec. Comum
                            </span>
                          )}
                          {permsUsr.emitir_rdc && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-blue-50 text-[#1366e8]">
                              RDC
                            </span>
                          )}
                          {permsUsr.acessar_cadastro_empresas && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-indigo-50 text-indigo-700">
                              Empresas
                            </span>
                          )}
                          {permsUsr.acessar_relatorio_financeiro_geral && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800">
                              Rel. Fin. Geral
                            </span>
                          )}
                          {!permsUsr.emitir_recibo_medico &&
                            !permsUsr.emitir_recibo_comum &&
                            !permsUsr.emitir_rdc &&
                            !permsUsr.acessar_cadastro_empresas &&
                            !permsUsr.acessar_relatorio_financeiro_geral && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-red-50 text-red-600">
                                Sem permissões
                              </span>
                            )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isAtivo
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isAtivo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => abrirEdicao(usr)}
                          className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Editar usuário"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => abrirRedefinirSenha(usr)}
                          className="p-1.5 text-slate-600 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Redefinir senha"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAlternarStatus(usr)}
                          disabled={usr.id === currentUser.id}
                          className={`p-1.5 rounded-lg transition-colors ${
                            usr.id === currentUser.id
                              ? 'opacity-20 cursor-not-allowed'
                              : isAtivo
                              ? 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={isAtivo ? 'Inativar usuário' : 'Ativar usuário'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      {/* Modal de Cadastro / Edição de Usuário */}
      {modalAberto && (
        <ModalShell
          title={usuarioEditando ? 'Editar Usuário' : 'Novo Usuário'}
          subtitle="Configure perfil, vínculo empresarial e permissões de acesso individuais"
          icon={
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1366e8] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          }
          onClose={() => setModalAberto(false)}
          maxWidthClass="max-w-xl"
        >
          <form onSubmit={handleSalvar} className="space-y-4">
            {erroForm && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erroForm}</span>
              </div>
            )}

            <div>
              <label className={uiLabelClass}>Nome Completo *</label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: João da Silva"
                className={uiInputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={uiLabelClass}>Usuário / Login *</label>
                <input
                  type="text"
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Ex: joao.silva"
                  className={`${uiInputClass} font-mono`}
                />
              </div>

              <div>
                <label className={uiLabelClass}>E-mail *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="joao@empresa.com.br"
                  className={uiInputClass}
                />
              </div>
            </div>

            {/* Senhas */}
            {!usuarioEditando && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={uiLabelClass}>Senha *</label>
                  <input
                    type="password"
                    required
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="••••••••"
                    className={uiInputClass}
                  />
                </div>

                <div>
                  <label className={uiLabelClass}>Confirmar Senha *</label>
                  <input
                    type="password"
                    required
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    placeholder="••••••••"
                    className={uiInputClass}
                  />
                </div>
              </div>
            )}

            {/* Perfil e Empresa Vinculada */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={uiLabelClass}>Perfil *</label>
                <select
                  value={perfil}
                  onChange={(e) => {
                    const novoPerfil = e.target.value as UserRole;
                    setPerfil(novoPerfil);
                    if (novoPerfil === 'admin') {
                      setPermissoes({ ...ADMIN_PERMISSIONS });
                    }
                  }}
                  className={uiSelectClass}
                >
                  <option value="emissor">Emissor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              <div>
                <label className={uiLabelClass}>Empresa Vinculada</label>
                <select
                  value={empresaId}
                  onChange={(e) => setEmpresaId(e.target.value)}
                  className={uiSelectClass}
                >
                  <option value="">Nenhuma / Todas</option>
                  {empresas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome_fantasia || e.razao_social}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Seção: Permissões de Acesso */}
            <div className="p-4 bg-slate-50/70 border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                <div>
                  <h3 className="text-xs font-bold text-[#082760] uppercase tracking-wide flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#1366e8]" />
                    <span>Permissões de Acesso</span>
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {perfil === 'admin'
                      ? 'Administradores possuem acesso integral a todas as funcionalidades automaticamente.'
                      : 'Habilite ou desabilite individualmente as funcionalidades disponíveis para este usuário.'}
                  </p>
                </div>
                {perfil !== 'admin' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPermissoes({ ...ADMIN_PERMISSIONS })}
                      className="text-[11px] font-semibold text-[#1366e8] hover:underline"
                    >
                      Marcar todas
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setPermissoes({ ...NO_PERMISSIONS })}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 hover:underline"
                    >
                      Desmarcar todas
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    key: 'emitir_recibo_medico' as keyof UserPermissions,
                    titulo: 'Emissão de Recibo Médico',
                    descricao: 'Permite emitir e gerenciar recibos médicos particulares.',
                  },
                  {
                    key: 'emitir_recibo_comum' as keyof UserPermissions,
                    titulo: 'Emissão de Recibo Comum',
                    descricao: 'Permite emitir recibos padrão com ou sem retenção de IRRF.',
                  },
                  {
                    key: 'emitir_rdc' as keyof UserPermissions,
                    titulo: 'Emissão de RDC',
                    descricao: 'Permite emitir prestação de contas e reembolso corporativo.',
                  },
                  {
                    key: 'acessar_relatorio_financeiro_geral' as keyof UserPermissions,
                    titulo: 'Acesso ao Relatório Financeiro Geral',
                    descricao: 'Libera acesso ao relatório consolidado geral do Administrador.',
                  },
                  {
                    key: 'acessar_cadastro_empresas' as keyof UserPermissions,
                    titulo: 'Acesso ao Cadastro de Empresas',
                    descricao: 'Permite acessar e gerenciar o cadastro de empresas autorizadas.',
                  },
                ].map((item) => {
                  const ativo = perfil === 'admin' ? true : permissoes[item.key];
                  return (
                    <label
                      key={item.key}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                        perfil === 'admin'
                          ? 'bg-blue-50/60 border-blue-200 cursor-not-allowed opacity-85'
                          : ativo
                          ? 'bg-white border-emerald-300 shadow-2xs cursor-pointer'
                          : 'bg-white/70 border-slate-200 hover:bg-white cursor-pointer'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={ativo}
                        disabled={perfil === 'admin'}
                        onChange={() => handleTogglePermissao(item.key)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-xs font-semibold text-[#082760] leading-tight">
                            {item.titulo}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                              ativo ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {ativo ? 'Ativo' : 'Bloqueado'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                          {item.descricao}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Status */}
            <div className="pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={status === 'ativo'}
                  onChange={(e) => setStatus(e.target.checked ? 'ativo' : 'inativo')}
                  className="rounded border-slate-300 text-[#1366e8] focus:ring-[#1366e8]"
                />
                <span>Usuário Ativo</span>
              </label>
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
                <span>{usuarioEditando ? 'Salvar Alterações' : 'Cadastrar Usuário'}</span>
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* Modal Redefinir Senha */}
      {modalSenhaAberto && usuarioRedefinir && (
        <ModalShell
          title="Redefinir Senha"
          subtitle={`Usuário: ${usuarioRedefinir.nome} (${usuarioRedefinir.login})`}
          icon={
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
          }
          onClose={() => setModalSenhaAberto(false)}
          maxWidthClass="max-w-sm"
        >
          {erroForm && (
            <div className="p-3 mb-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{erroForm}</span>
            </div>
          )}

          <form onSubmit={handleSalvarRedefinirSenha} className="space-y-4">
            <div>
              <label className={uiLabelClass}>Nova Senha</label>
              <input
                type="password"
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="••••••••"
                className={uiInputClass}
              />
            </div>

            <div>
              <label className={uiLabelClass}>Confirmar Nova Senha</label>
              <input
                type="password"
                required
                value={confirmarNovaSenha}
                onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                placeholder="••••••••"
                className={uiInputClass}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalSenhaAberto(false)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button type="submit" className={uiBtnPrimary}>
                Salvar Nova Senha
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}
