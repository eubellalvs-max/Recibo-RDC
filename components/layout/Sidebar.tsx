'use client';

import React, { useState } from 'react';
import { Usuario } from '@/lib/types';
import {
  podeAcessarCadastroEmpresas,
  podeAcessarRelatorioGeral,
  podeEmitirRdc,
  podeEmitirReciboComum,
  podeEmitirReciboMedico,
} from '@/lib/permissions';
import {
  Home,
  Building2,
  Users,
  Shield,
  FileText,
  Settings,
  PlusCircle,
  FolderOpen,
  HeartPulse,
  FileSpreadsheet,
  ChevronRight,
  ChevronDown,
  Handshake,
  X,
} from 'lucide-react';

interface SidebarProps {
  user: Usuario;
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenNovoRecibo: () => void;
  onOpenNovoRdc: () => void;
  onOpenNovoReciboMedico: () => void;
  collapsed?: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({
  user,
  currentTab,
  onSelectTab,
  onOpenNovoRecibo,
  onOpenNovoRdc,
  onOpenNovoReciboMedico,
  collapsed = false,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const isAdmin = user.perfil === 'admin';
  const podeMedico = podeEmitirReciboMedico(user);
  const podeRecibo = podeEmitirReciboComum(user);
  const podeRdc = podeEmitirRdc(user);
  const podeRelGeral = podeAcessarRelatorioGeral(user);
  const podeEmpresas = podeAcessarCadastroEmpresas(user);

  const [grupoEmissaoAberto, setGrupoEmissaoAberto] = useState(true);

  const handleNav = (tab: string) => {
    onSelectTab(tab);
    onCloseMobile?.();
  };

  const handleAction = (fn: () => void) => {
    fn();
    onCloseMobile?.();
  };

  const navBtnClass = (active: boolean) =>
    `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150 whitespace-nowrap ${
      active
        ? 'bg-gradient-to-r from-[#1366e8] to-[#1e78ff] text-white font-semibold shadow-[0_6px_18px_-4px_rgba(19,102,232,0.55)]'
        : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
    }`;

  const sidebarContent = (
    <div className="relative flex flex-col h-full w-full bg-gradient-to-b from-[#082760] via-[#072152] to-[#05183e] text-white overflow-hidden select-none">
      {/* Ondas sutis no rodapé da barra lateral */}
      <svg
        aria-hidden="true"
        viewBox="0 0 280 140"
        className="pointer-events-none absolute bottom-0 left-0 w-full h-36 opacity-35"
        preserveAspectRatio="none"
      >
        <path
          d="M0 90 C65 55 120 115 190 78 C230 58 258 42 280 50 L280 140 L0 140 Z"
          fill="#1366e8"
        />
        <path
          d="M0 112 C80 86 155 130 220 98 C248 84 265 76 280 82 L280 140 L0 140 Z"
          fill="#0c46a8"
        />
      </svg>

      {/* Brand institucional ABEAS */}
      <div className="relative z-10 px-5 pt-5 pb-4 border-b border-white/10 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className={`flex flex-col items-start text-left group ${
            collapsed ? 'items-center w-full' : ''
          }`}
        >
          <div className="bg-white rounded-xl px-3 py-2 shadow-sm flex items-center justify-center">
            <img
              src="/abeas_logo_trimmed.png"
              alt="ABEAS"
              referrerPolicy="no-referrer"
              className={collapsed ? 'h-6 w-auto object-contain' : 'h-8 w-auto object-contain'}
            />
          </div>
          {!collapsed && (
            <span className="mt-2.5 text-[10px] font-bold tracking-[0.14em] text-blue-200/90 uppercase whitespace-nowrap">
              SISTEMA DE RECIBOS &amp; RDC
            </span>
          )}
        </button>

        {mobileOpen && onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu"
            className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navegação Principal */}
      <div className="relative z-10 flex-1 px-3.5 py-4 space-y-5 overflow-y-auto">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={navBtnClass(currentTab === 'dashboard')}
            title="Início"
          >
            <Home className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">Início</span>}
          </button>

          {/* Grupo Emissões Rápidas */}
          {(podeRecibo || podeMedico || podeRdc) && !collapsed && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setGrupoEmissaoAberto((v) => !v)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-[12px] font-semibold text-blue-200/80 hover:text-white hover:bg-white/5 transition-colors"
              >
                <span>Emissão de Documentos</span>
                {grupoEmissaoAberto ? (
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 opacity-70" />
                )}
              </button>

              {grupoEmissaoAberto && (
                <div className="mt-1 space-y-1 pl-1">
                  {podeRecibo && (
                    <button
                      type="button"
                      onClick={() => handleAction(onOpenNovoRecibo)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-blue-100/90 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <PlusCircle className="w-4 h-4 text-sky-300 shrink-0" />
                        <span className="truncate">Emitir Recibo Comum</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                    </button>
                  )}

                  {podeMedico && (
                    <button
                      type="button"
                      onClick={() => handleAction(onOpenNovoReciboMedico)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-blue-100/90 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <HeartPulse className="w-4 h-4 text-teal-300 shrink-0" />
                        <span className="truncate">Emitir Recibo Médico</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                    </button>
                  )}

                  {podeRdc && (
                    <button
                      type="button"
                      onClick={() => handleAction(onOpenNovoRdc)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-blue-100/90 hover:bg-white/10 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                        <span className="truncate">Emitir RDC</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Atalhos compactos quando recolhido */}
          {collapsed && (podeRecibo || podeMedico || podeRdc) && (
            <div className="space-y-1 pt-1">
              {podeRecibo && (
                <button
                  type="button"
                  onClick={() => handleAction(onOpenNovoRecibo)}
                  className={navBtnClass(false)}
                  title="Emitir Recibo Comum"
                >
                  <PlusCircle className="w-4 h-4 text-sky-300 shrink-0" />
                </button>
              )}
              {podeMedico && (
                <button
                  type="button"
                  onClick={() => handleAction(onOpenNovoReciboMedico)}
                  className={navBtnClass(false)}
                  title="Emitir Recibo Médico"
                >
                  <HeartPulse className="w-4 h-4 text-teal-300 shrink-0" />
                </button>
              )}
              {podeRdc && (
                <button
                  type="button"
                  onClick={() => handleAction(onOpenNovoRdc)}
                  className={navBtnClass(false)}
                  title="Emitir RDC"
                >
                  <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Módulos de Gestão & Consulta */}
        <div className="pt-2 border-t border-white/10 space-y-1">
          {!collapsed && (
            <div className="px-3.5 pb-1 text-[10px] font-bold tracking-[0.12em] text-blue-200/60 uppercase">
              Consultas &amp; Relatórios
            </div>
          )}

          {podeMedico && (
            <button
              type="button"
              onClick={() => handleNav('recibos-medicos')}
              className={navBtnClass(currentTab === 'recibos-medicos')}
              title="Recibos Médicos"
            >
              <HeartPulse className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Recibos Médicos</span>}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('relatorio-financeiro')}
            className={navBtnClass(currentTab === 'relatorio-financeiro')}
            title="Relatório Financeiro"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">Relatório Financeiro</span>}
          </button>

          {!isAdmin && podeRelGeral && (
            <button
              type="button"
              onClick={() => handleNav('relatorio-financeiro-geral')}
              className={navBtnClass(currentTab === 'relatorio-financeiro-geral')}
              title="Relatório Financeiro Geral"
            >
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Relatório Geral</span>}
            </button>
          )}

          {!isAdmin && (
            <>
              {podeEmpresas && (
                <button
                  type="button"
                  onClick={() => handleNav('empresas')}
                  className={navBtnClass(currentTab === 'empresas')}
                  title="Cadastrar Empresas"
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">Empresas</span>}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleNav('meus-documentos')}
                className={navBtnClass(currentTab === 'meus-documentos')}
                title="Meus Documentos"
              >
                <FolderOpen className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">Meus Documentos</span>}
              </button>
            </>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('documentos')}
              className={navBtnClass(currentTab === 'documentos')}
              title="Todos os Documentos"
            >
              <FolderOpen className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Todos os Documentos</span>}
            </button>
          )}
        </div>

        {/* Administração */}
        {isAdmin && (
          <div className="pt-2 border-t border-white/10 space-y-1">
            {!collapsed && (
              <div className="px-3.5 pb-1 text-[10px] font-bold tracking-[0.12em] text-blue-200/60 uppercase">
                Administração
              </div>
            )}

            <button
              type="button"
              onClick={() => handleNav('empresas')}
              className={navBtnClass(currentTab === 'empresas')}
              title="Empresas"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Empresas</span>}
            </button>

            <button
              type="button"
              onClick={() => handleNav('usuarios')}
              className={navBtnClass(currentTab === 'usuarios')}
              title="Usuários"
            >
              <Users className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Usuários</span>}
            </button>

            <button
              type="button"
              onClick={() => handleNav('emissores')}
              className={navBtnClass(currentTab === 'emissores')}
              title="Permissões de Emissores"
            >
              <Shield className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Permissões de Emissores</span>}
            </button>

            <button
              type="button"
              onClick={() => handleNav('configuracoes')}
              className={navBtnClass(currentTab === 'configuracoes')}
              title="Configurações do Sistema"
            >
              <Settings className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">Configurações</span>}
            </button>
          </div>
        )}
      </div>

      {/* Rodapé Institucional */}
      {!collapsed && (
        <div className="relative z-10 px-5 py-5 border-t border-white/10 text-center space-y-2">
          <div className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center mx-auto text-blue-200">
            <Handshake className="w-4 h-4" />
          </div>
          <p className="text-[11px] text-blue-100/80 leading-snug">
            Tecnologia a serviço da sua instituição.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`sidebar navigation hidden lg:flex shrink-0 no-print transition-all duration-200 min-h-screen sticky top-0 h-screen ${
          collapsed ? 'w-[84px]' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#051c48]/60 backdrop-blur-xs"
          />
          <aside className="sidebar navigation relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
