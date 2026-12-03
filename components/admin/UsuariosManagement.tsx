'use client';

import React, { useState, useEffect } from 'react';
import { Usuario, Empresa, UserRole, UserStatus, UserPermissions } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import {
  ADMIN_PERMISSIONS,
  DEFAULT_EMISSOR_PERMISSIONS,
  NO_PERMISSIONS,
  normalizarPermissoes,
} from '@/lib/permissions';
import {
 Users,
 Plus,
 Search,
 Edit2,
 KeyRound,
 Power,
 ShieldCheck,
 FileText,
 X,
 Check,
 AlertCircle,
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
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-2">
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
 <div className="p-6 md:p-8 space-y-6 max-w-6xl mx-auto">
 {/* Top Header */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 ">
 <div>
 <h1 className="text-xl font-bold tracking-tight text-slate-900 ">
 Cadastro de Usuários
 </h1>
 <p className="text-xs text-slate-500 mt-1">
 Gestão de acessos, perfis (Administrador / Emissor) e empresas vinculadas
 </p>
 </div>

 <button
 onClick={abrirNovo}
 className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-2xs transition-colors"
 >
 <Plus className="w-3.5 h-3.5" />
 <span>Novo Usuário</span>
 </button>
 </div>

 {/* Barra de Filtros */}
 <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3 transition-colors">
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
 <div className="sm:col-span-2">
 <label className="block text-[11px] font-semibold text-slate-600 mb-1">
 Buscar usuário
 </label>
 <div className="relative">
 <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 " />
 <input
 type="text"
 value={busca}
 onChange={(e) => setBusca(e.target.value)}
 placeholder="Nome, login ou e-mail..."
 className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-800 outline-none"
 />
 </div>
 </div>

 <div>
 <label className="block text-[11px] font-semibold text-slate-600 mb-1">
 Perfil de Acesso
 </label>
 <select
 value={filtroPerfil}
 onChange={(e) => setFiltroPerfil(e.target.value)}
 className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-slate-800 outline-none"
 >
 <option value="todos">Todos os perfis</option>
 <option value="admin">Administrador</option>
 <option value="emissor">Emissor</option>
 </select>
 </div>
 </div>

 <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
 <span>{usuariosFiltrados.length} usuário(s) encontrado(s)</span>
 {(busca || filtroPerfil !== 'todos') && (
 <button
 onClick={() => {
 setBusca('');
 setFiltroPerfil('todos');
 }}
 className="text-slate-700 hover:underline font-medium"
 >
 Limpar filtros
 </button>
 )}
 </div>
 </div>

 {/* Tabela de Usuários */}
 <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs transition-colors">
 <div className="overflow-x-auto">
 <table className="w-full text-left text-xs">
 <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
 <tr>
 <th className="px-4 py-3">Nome / Login</th>
 <th className="px-4 py-3">E-mail</th>
 <th className="px-4 py-3">Perfil</th>
 <th className="px-4 py-3">Empresa Principal</th>
 <th className="px-4 py-3">Permissões de Acesso</th>
 <th className="px-4 py-3 text-center">Status</th>
 <th className="px-4 py-3 text-center">Ações</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-100 ">
 {usuariosFiltrados.map((usr) => {
 const isAtivo = usr.status === 'ativo';
 const isAdmin = usr.perfil === 'admin';
 const permsUsr = normalizarPermissoes(usr.permissoes, usr.perfil);

 return (
 <tr
 key={usr.id}
 className={`hover:bg-slate-50 transition-colors ${
 !isAtivo ? 'opacity-60 bg-slate-50/50 ' : ''
 }`}
 >
 <td className="px-4 py-3">
 <div className="font-semibold text-slate-900 flex items-center gap-1.5">
 {isAdmin ? (
 <ShieldCheck className="w-3.5 h-3.5 text-blue-600 " />
 ) : (
 <FileText className="w-3.5 h-3.5 text-emerald-600 " />
 )}
 <span>{usr.nome}</span>
 </div>
 <div className="text-[11px] text-slate-500 font-mono">
 login: {usr.login}
 </div>
 </td>
 <td className="px-4 py-3 text-slate-600 ">{usr.email}</td>
 <td className="px-4 py-3">
 <span
 className={`text-[11px] font-semibold ${
 isAdmin ? 'text-blue-700 ' : 'text-slate-700 '
 }`}
 >
 {isAdmin ? 'Administrador' : 'Emissor'}
 </span>
 </td>
 <td className="px-4 py-3 text-slate-600 max-w-[180px] truncate">
 {getNomeEmpresa(usr.empresa_id)}
 </td>
 <td className="px-4 py-3">
 {isAdmin ? (
  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
   Acesso Total
  </span>
 ) : (
  <div className="flex flex-wrap gap-1 max-w-[230px]">
   {permsUsr.emitir_recibo_medico && (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
     Rec. Médico
    </span>
   )}
   {permsUsr.emitir_recibo_comum && (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
     Rec. Comum
    </span>
   )}
   {permsUsr.emitir_rdc && (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
     RDC
    </span>
   )}
   {permsUsr.acessar_cadastro_empresas && (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
     Empresas
    </span>
   )}
   {permsUsr.acessar_relatorio_financeiro_geral && (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
     Rel. Fin. Geral
    </span>
   )}
   {!permsUsr.emitir_recibo_medico &&
    !permsUsr.emitir_recibo_comum &&
    !permsUsr.emitir_rdc &&
    !permsUsr.acessar_cadastro_empresas &&
    !permsUsr.acessar_relatorio_financeiro_geral && (
     <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-50 text-red-600 border border-red-200">
      Sem permissões
     </span>
    )}
  </div>
 )}
 </td>
 <td className="px-4 py-3 text-center whitespace-nowrap">
 <span
 className={`text-[10px] font-medium px-2 py-0.5 rounded ${
 isAtivo
 ? 'bg-emerald-50 text-emerald-700 '
 : 'bg-slate-100 text-slate-500 '
 }`}
 >
 {isAtivo ? 'Ativo' : 'Inativo'}
 </span>
 </td>
 <td className="px-4 py-3 text-center whitespace-nowrap">
 <div className="flex items-center justify-center gap-1">
 <button
 onClick={() => abrirEdicao(usr)}
 className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
 title="Editar usuário"
 >
 <Edit2 className="w-3.5 h-3.5" />
 </button>
 <button
 onClick={() => abrirRedefinirSenha(usr)}
 className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
 title="Redefinir senha"
 >
 <KeyRound className="w-3.5 h-3.5" />
 </button>
 <button
 onClick={() => handleAlternarStatus(usr)}
 disabled={usr.id === currentUser.id}
 className={`p-1 rounded transition-colors ${
 usr.id === currentUser.id
 ? 'opacity-20 cursor-not-allowed'
 : isAtivo
 ? 'text-slate-400 hover:text-red-600 hover:bg-red-50 '
 : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 '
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
 </div>

 {/* Modal de Cadastro / Edição de Usuário */}
 {modalAberto && (
 <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
 <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-xl w-full my-6 max-h-[92vh] flex flex-col overflow-hidden transition-colors">
 <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
 <div className="flex items-center gap-2">
 <Users className="w-5 h-5 text-slate-700 " />
 <h2 className="text-sm font-bold text-slate-900 ">
 {usuarioEditando ? 'EDITAR USUÁRIO' : 'NOVO USUÁRIO'}
 </h2>
 </div>
 <button
 onClick={() => setModalAberto(false)}
 className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <form onSubmit={handleSalvar} className="p-6 space-y-4 overflow-y-auto flex-1">
 {erroForm && (
 <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs flex items-center gap-2">
 <AlertCircle className="w-4 h-4 shrink-0" />
 <span>{erroForm}</span>
 </div>
 )}

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Nome Completo *
 </label>
 <input
 type="text"
 required
 value={nome}
 onChange={(e) => setNome(e.target.value)}
 placeholder="Ex: João da Silva"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-800 outline-none"
 />
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Usuário / Login *
 </label>
 <input
 type="text"
 required
 value={login}
 onChange={(e) => setLogin(e.target.value)}
 placeholder="Ex: joao.silva"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-800 outline-none font-mono"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 E-mail *
 </label>
 <input
 type="email"
 required
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 placeholder="joao@empresa.com.br"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-800 outline-none"
 />
 </div>
 </div>

 {/* Senhas */}
 {!usuarioEditando && (
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Senha *
 </label>
 <input
 type="password"
 required
 value={senha}
 onChange={(e) => setSenha(e.target.value)}
 placeholder="••••••••"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-800 outline-none"
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Confirmar Senha *
 </label>
 <input
 type="password"
 required
 value={confirmarSenha}
 onChange={(e) => setConfirmarSenha(e.target.value)}
 placeholder="••••••••"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-800 outline-none"
 />
 </div>
 </div>
 )}

 {/* Perfil e Empresa Vinculada */}
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Perfil *
 </label>
 <select
 value={perfil}
 onChange={(e) => {
  const novoPerfil = e.target.value as UserRole;
  setPerfil(novoPerfil);
  if (novoPerfil === 'admin') {
   setPermissoes({ ...ADMIN_PERMISSIONS });
  }
 }}
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-slate-800 outline-none"
 >
 <option value="emissor">Emissor</option>
 <option value="admin">Administrador</option>
 </select>
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Empresa Vinculada
 </label>
 <select
 value={empresaId}
 onChange={(e) => setEmpresaId(e.target.value)}
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:border-slate-800 outline-none"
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
 <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
   <div>
    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
     <ShieldCheck className="w-4 h-4 text-blue-600" />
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
      className="text-[11px] font-semibold text-blue-700 hover:underline"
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
      className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-left transition-colors ${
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
        <span className="text-xs font-semibold text-slate-900 leading-tight">
         {item.titulo}
        </span>
        <span
         className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
          ativo ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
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
 <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-800 ">
 <input
 type="checkbox"
 checked={status === 'ativo'}
 onChange={(e) => setStatus(e.target.checked ? 'ativo' : 'inativo')}
 className="rounded border-slate-300 text-slate-900 focus:ring-slate-800"
 />
 <span>Usuário Ativo</span>
 </label>
 </div>

 {/* Botões */}
 <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 ">
 <button
 type="button"
 onClick={() => setModalAberto(false)}
 className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
 >
 Cancelar
 </button>
 <button
 type="submit"
 className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
 >
 <Check className="w-3.5 h-3.5" />
 <span>{usuarioEditando ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR'}</span>
 </button>
 </div>
 </form>
 </div>
 </div>
 )}

 {/* Modal Redefinir Senha */}
 {modalSenhaAberto && usuarioRedefinir && (
 <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
 <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-sm w-full p-6 transition-colors">
 <h3 className="text-sm font-bold text-slate-900 mb-1">
 Redefinir Senha
 </h3>
 <p className="text-xs text-slate-500 mb-4">
 Usuário: <b className="text-slate-800 ">{usuarioRedefinir.nome}</b> ({usuarioRedefinir.login})
 </p>

 {erroForm && (
 <div className="p-2.5 mb-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
 {erroForm}
 </div>
 )}

 <form onSubmit={handleSalvarRedefinirSenha} className="space-y-3">
 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Nova Senha
 </label>
 <input
 type="password"
 required
 value={novaSenha}
 onChange={(e) => setNovaSenha(e.target.value)}
 placeholder="••••••••"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-900 placeholder:text-slate-400 focus:border-slate-800 "
 />
 </div>

 <div>
 <label className="block text-xs font-semibold text-slate-700 mb-1">
 Confirmar Nova Senha
 </label>
 <input
 type="password"
 required
 value={confirmarNovaSenha}
 onChange={(e) => setConfirmarNovaSenha(e.target.value)}
 placeholder="••••••••"
 className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none text-slate-900 placeholder:text-slate-400 focus:border-slate-800 "
 />
 </div>

 <div className="flex justify-end gap-2 pt-3">
 <button
 type="button"
 onClick={() => setModalSenhaAberto(false)}
 className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 "
 >
 Cancelar
 </button>
 <button
 type="submit"
 className="px-3 py-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-sm transition-colors"
 >
 Salvar Nova Senha
 </button>
 </div>
 </form>
 </div>
 </div>
 )}
 </div>
 );
}
