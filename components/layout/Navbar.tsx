'use client';

import React from 'react';
import { Usuario } from '@/lib/types';
import { LogOut, Calendar, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface NavbarProps {
  user: Usuario;
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenNovoRecibo: () => void;
  onOpenNovoRdc: () => void;
  onOpenNovoReciboMedico: () => void;
  onLogout: () => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onToggleMobileMenu?: () => void;
}

const TAB_TITLES: Record<string, string> = {
  dashboard: 'Painel Inicial',
  'recibos-medicos': 'Recibos Médicos',
  'relatorio-financeiro': 'Relatório Financeiro',
  'relatorio-financeiro-geral': 'Relatório Financeiro Geral',
  empresas: 'Empresas & Fornecedores',
  'empresas-consulta': 'Consulta de Empresas',
  'meus-documentos': 'Meus Documentos',
  documentos: 'Todos os Documentos',
  usuarios: 'Usuários & Permissões',
  emissores: 'Permissões de Emissores',
  configuracoes: 'Configurações do Sistema',
};

export function Navbar({
  user,
  currentTab,
  onLogout,
  sidebarCollapsed = false,
  onToggleSidebar,
  onToggleMobileMenu,
}: NavbarProps) {
  const isAdmin = user.perfil === 'admin';
  const primeiroNome = user.nome.split(' ')[0] || user.nome;
  const hojeBr = new Date().toLocaleDateString('pt-BR');
  const tituloContexto =
    currentTab === 'dashboard'
      ? `Olá, ${primeiroNome}!`
      : TAB_TITLES[currentTab] || `Olá, ${primeiroNome}!`;
  const subtituloContexto =
    currentTab === 'dashboard'
      ? 'Seja bem-vindo ao sistema de Recibos e RDC.'
      : `${isAdmin ? 'Painel Administrativo' : 'Área do Emissor'} · ${user.nome}`;

  return (
    <header className="header navigation sticky top-0 z-30 flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3.5 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 no-print">
      {/* Zona Esquerda: Controle da barra lateral + Saudação / Contexto */}
      <div className="flex items-center gap-3.5 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Abrir menu lateral"
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-[#082760] hover:bg-slate-100 transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
            title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
            className="hidden lg:inline-flex p-2 rounded-xl text-slate-500 hover:text-[#082760] hover:bg-slate-100 border border-slate-200/70 transition-colors shrink-0"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}

        <div className="min-w-0">
          <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#082760] truncate leading-tight">
            {tituloContexto}
          </div>
          <div className="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">
            {subtituloContexto}
          </div>
        </div>
      </div>

      {/* Zona Direita: Data + Perfil do Usuário + Sair */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5 text-[#1366e8]" />
          <span>Hoje: {hojeBr}</span>
        </div>

        <div className="hidden md:block h-5 w-px bg-slate-200" />

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#082760] text-white flex items-center justify-center font-bold text-xs shadow-2xs shrink-0">
            {user.nome.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block text-left leading-tight">
            <div className="text-xs font-bold text-[#082760] truncate max-w-[140px]">
              {primeiroNome}
            </div>
            <div className="text-[10px] font-medium text-slate-500">
              {isAdmin ? 'Administrador' : 'Emissor'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          title="Encerrar sessão"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  );
}
