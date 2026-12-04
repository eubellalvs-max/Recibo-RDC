'use client';

import React, { useState } from 'react';
import { Usuario } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import loginVisualImg from '@/src/assets/images/abeas_login_visual_1796384258956.jpg';
import {
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Building2,
  FileCheck2,
  Receipt,
  CheckCircle2,
  X,
} from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (user: Usuario) => void;
}

type TipoAcesso = 'admin' | 'emissor';

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [tipoAcesso, setTipoAcesso] = useState<TipoAcesso>('admin');
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modalEsqueci, setModalEsqueci] = useState(false);

  const handleMudarTipoAcesso = (tipo: TipoAcesso) => {
    setTipoAcesso(tipo);
    setErro(null);
    setLogin('');
    setSenha('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    const loginLimpo = login.trim().toLowerCase();
    if (!loginLimpo) {
      setErro('Informe seu usuário ou login de acesso.');
      return;
    }

    setCarregando(true);

    try {
      // Garantir dados sincronizados do servidor (permissões, status e cadastros atualizados entre navegadores)
      StorageService.init();
      await StorageService.syncWithServer();
      const usuarios = StorageService.getUsuarios();

      const usuarioEncontrado = usuarios.find(
        (u) => u.login.toLowerCase() === loginLimpo
      );

      if (!usuarioEncontrado) {
        setCarregando(false);
        setErro('Usuário não localizado no sistema. Verifique o login digitado.');
        return;
      }

      if (usuarioEncontrado.status !== 'ativo') {
        setCarregando(false);
        setErro('Este usuário encontra-se inativo. Contate o administrador do sistema.');
        return;
      }

      const senhaCorreta = usuarioEncontrado.senha === senha;

      if (!senhaCorreta) {
        setCarregando(false);
        setErro('Senha incorreta. Verifique a senha digitada ou contate o administrador.');
        return;
      }

      if (tipoAcesso === 'admin' && usuarioEncontrado.perfil !== 'admin') {
        setCarregando(false);
        setErro('O usuário informado não possui privilégios de Administrador.');
        return;
      }

      StorageService.setCurrentUser(usuarioEncontrado);
      setCarregando(false);
      onLoginSuccess(usuarioEncontrado);
    } catch {
      setCarregando(false);
      setErro('Não foi possível validar o acesso. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col lg:flex-row">
      {/* Painel Institucional Esquerdo */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[48%] relative overflow-hidden bg-[#082760] text-white flex-col justify-between p-10 xl:p-14">
        <img
          src={loginVisualImg.src}
          alt="Sede institucional corporativa ABEAS"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#051c48]/95 via-[#082760]/85 to-[#0d357e]/75" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-white rounded-xl px-3.5 py-2 shadow-sm">
            <img
              src="/abeas_logo_trimmed.png"
              alt="ABEAS"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain"
            />
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-sky-300">
              Portal Institucional ABEAS
            </p>
            <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-balance">
              Emissão e Controle Financeiro de Recibos &amp; RDC
            </h2>
            <p className="text-sm text-blue-100/85 leading-relaxed">
              Plataforma corporativa integrada para emissão padronizada de documentos fiscais, prestação de contas, controle de retenções e auditoria institucional.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-xs text-blue-100">
              <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-sky-300">
                <Receipt className="w-4 h-4" />
              </div>
              <span>Recibos Comuns e Médicos com extenso automático e retenção de IRRF</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-blue-100">
              <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-teal-300">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <span>Prestação de Contas (RDC) com numeração sequencial controlada</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-blue-100">
              <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>Perfis de acesso individuais e relatórios financeiros consolidados</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11px] text-blue-200/75 border-t border-white/15 pt-5">
          <span>© 2026 ABEAS — Sistema de Recibos &amp; RDC</span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3 h-3" />
            <span>Acesso seguro</span>
          </span>
        </div>
      </div>

      {/* Painel de Autenticação Direito */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-8 lg:p-12">
        <div className="w-full max-w-[440px]">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-7 sm:p-9 shadow-[0_12px_36px_-10px_rgba(8,39,96,0.12)]">
            {/* Cabeçalho do Formulário */}
            <div className="text-center mb-6">
              <div className="flex justify-center mb-4 lg:hidden">
                <img
                  src="/abeas_logo_trimmed.png"
                  alt="ABEAS"
                  referrerPolicy="no-referrer"
                  className="h-14 w-auto object-contain"
                />
              </div>
              <h1 className="text-xl font-extrabold text-[#082760] tracking-tight">
                Acesse sua conta
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Sistema Institucional de Emissão de Recibos &amp; RDC
              </p>
            </div>

            {/* Seletor de Perfil */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-5 border border-slate-200/70">
              <button
                type="button"
                onClick={() => handleMudarTipoAcesso('admin')}
                className={`py-2.5 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  tipoAcesso === 'admin'
                    ? 'bg-white text-[#082760] shadow-xs'
                    : 'text-slate-500 hover:text-[#082760]'
                }`}
              >
                <ShieldCheck
                  className={`w-4 h-4 ${
                    tipoAcesso === 'admin' ? 'text-[#1366e8]' : 'text-slate-400'
                  }`}
                />
                <span>Acesso Admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleMudarTipoAcesso('emissor')}
                className={`py-2.5 px-3 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  tipoAcesso === 'emissor'
                    ? 'bg-white text-[#082760] shadow-xs'
                    : 'text-slate-500 hover:text-[#082760]'
                }`}
              >
                <User
                  className={`w-4 h-4 ${
                    tipoAcesso === 'emissor' ? 'text-[#0c8a82]' : 'text-slate-400'
                  }`}
                />
                <span>Área do Emissor</span>
              </button>
            </div>

            {/* Contexto do Perfil Selecionado */}
            <div
              className={`mb-5 p-3.5 rounded-xl border text-xs flex items-start gap-2.5 transition-colors ${
                tipoAcesso === 'admin'
                  ? 'bg-blue-50/70 border-blue-200/80 text-[#082760]'
                  : 'bg-teal-50/70 border-teal-200/80 text-teal-950'
              }`}
            >
              {tipoAcesso === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-[#1366e8] shrink-0 mt-0.5" />
              ) : (
                <Building2 className="w-4 h-4 text-[#0c8a82] shrink-0 mt-0.5" />
              )}
              <div className="leading-relaxed">
                <div className="font-bold">
                  {tipoAcesso === 'admin'
                    ? 'Painel Geral do Administrador'
                    : 'Área Operacional do Emissor'}
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {tipoAcesso === 'admin'
                    ? 'Gestão de empresas, usuários, permissões, histórico e numeração.'
                    : 'Emissão rápida de Recibos, RDC corporativa e consulta.'}
                </p>
              </div>
            </div>

            {/* Mensagem de Erro */}
            {erro && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erro}</span>
              </div>
            )}

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Usuário / Login
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    placeholder="Digite seu usuário"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Senha de Acesso
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#1366e8] focus:ring-2 focus:ring-[#1366e8]/15 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={carregando}
                  className="w-full py-3 px-4 bg-gradient-to-r from-[#0d52c2] to-[#1366e8] hover:from-[#082760] hover:to-[#0d52c2] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-[0_8px_20px_-6px_rgba(19,102,232,0.5)] transition-all flex items-center justify-center gap-2"
                >
                  <span>{carregando ? 'Entrando no sistema...' : 'Acessar o Sistema'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setModalEsqueci(true)}
                  className="text-xs font-medium text-slate-500 hover:text-[#1366e8] transition-colors underline-offset-4 hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>
            </form>
          </div>

          <div className="text-center mt-5 text-[11px] text-slate-400 space-y-1 lg:hidden">
            <div>© 2026 ABEAS — Sistema de Recibos &amp; RDC</div>
          </div>
        </div>
      </div>

      {/* Modal Esqueci minha Senha */}
      {modalEsqueci && (
        <div className="fixed inset-0 bg-[#051c48]/55 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#082760]">Recuperação de Senha</h3>
              <button
                type="button"
                onClick={() => setModalEsqueci(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Para redefinir sua senha, solicite ao <b>Administrador</b> a atualização no menu &quot;Usuários&quot;.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setModalEsqueci(false)}
                className="px-4 py-2 bg-[#1366e8] hover:bg-[#0d52c2] text-white rounded-xl text-xs font-semibold transition-colors"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
