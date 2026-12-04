'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Usuario, Documento, DadosReciboMedico } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import {
  podeAcessarCadastroEmpresas,
  podeAcessarRelatorioGeral,
  podeAcessarTab,
  podeEmitirRdc,
  podeEmitirReciboComum,
  podeEmitirReciboMedico,
  podeEmitirTipoDocumento,
} from '@/lib/permissions';
import { ShieldAlert, X, Lock } from 'lucide-react';
import { LoginView } from '@/components/auth/LoginView';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { EmpresasManagement } from '@/components/admin/EmpresasManagement';
import { UsuariosManagement } from '@/components/admin/UsuariosManagement';
import { EmissoresPermissoes } from '@/components/admin/EmissoresPermissoes';
import { ConfiguracoesView } from '@/components/admin/ConfiguracoesView';
import { EmissorDashboard } from '@/components/emissor/EmissorDashboard';
import { MeusDocumentosView } from '@/components/documents/MeusDocumentosView';
import { RecibosMedicosView } from '@/components/documents/RecibosMedicosView';
import { RelatorioFinanceiroView } from '@/components/financeiro/RelatorioFinanceiroView';
import { NovoReciboModal } from '@/components/documents/NovoReciboModal';
import { NovoRdcModal } from '@/components/documents/NovoRdcModal';
import { NovoReciboMedicoModal } from '@/components/documents/NovoReciboMedicoModal';
import { DocumentSuccessModal } from '@/components/documents/DocumentSuccessModal';
import { DocumentViewerModal } from '@/components/documents/DocumentViewerModal';
import { PrintProvider, buildPrintItemFromDocumento, dispararImpressaoUniversal } from '@/lib/printContext';
import { PrintLayoutArea } from '@/components/documents/unified/PrintLayoutArea';

type ReciboMedicoInitData = Partial<DadosReciboMedico> & { valor?: number };

export default function Home() {
  const [currentUser, setCurrentUser] = useState<Usuario | null>(() => {
    if (typeof window === 'undefined') return null;
    StorageService.init();
    return StorageService.getCurrentUser();
  });
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [, setSyncTick] = useState(0);
  const [avisoAcessoNegado, setAvisoAcessoNegado] = useState<string | null>(null);

  // Modais de Criação e Edição
  const [modalReciboAberto, setModalReciboAberto] = useState(false);
  const [modalRdcAberto, setModalRdcAberto] = useState(false);
  const [modalReciboMedicoAberto, setModalReciboMedicoAberto] = useState(false);
  const [reciboMedicoInitialData, setReciboMedicoInitialData] = useState<ReciboMedicoInitData | undefined>(undefined);
  const [documentoEmEdicao, setDocumentoEmEdicao] = useState<Documento | null>(null);

  // Modais de Visualização e Sucesso
  const [docSucesso, setDocSucesso] = useState<Documento | null>(null);
  const [docVisualizando, setDocVisualizando] = useState<Documento | null>(null);

  const atualizarUrlTab = useCallback((tab: string) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('acao');
    if (tab === 'dashboard') {
      url.searchParams.delete('tab');
    } else {
      url.searchParams.set('tab', tab);
    }
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, []);

  const sincronizarComUrl = useCallback(
    (user: Usuario | null) => {
      if (typeof window === 'undefined' || !user) return;
      const url = new URL(window.location.href);
      const tabParam = url.searchParams.get('tab');
      const acaoParam = url.searchParams.get('acao');
      let urlAlterada = false;

      if (tabParam) {
        if (podeAcessarTab(user, tabParam)) {
          setCurrentTab(tabParam);
        } else {
          setCurrentTab('dashboard');
          setAvisoAcessoNegado('Acesso negado: você não possui permissão para acessar a área ou relatório solicitado.');
          url.searchParams.delete('tab');
          urlAlterada = true;
        }
      }

      if (acaoParam) {
        if (acaoParam === 'novo-recibo') {
          if (podeEmitirReciboComum(user)) {
            setDocumentoEmEdicao(null);
            setModalReciboAberto(true);
          } else {
            setAvisoAcessoNegado('Acesso negado: seu usuário não possui permissão para emitir Recibo Comum.');
          }
        } else if (acaoParam === 'novo-rdc') {
          if (podeEmitirRdc(user)) {
            setDocumentoEmEdicao(null);
            setModalRdcAberto(true);
          } else {
            setAvisoAcessoNegado('Acesso negado: seu usuário não possui permissão para emitir RDC.');
          }
        } else if (acaoParam === 'novo-recibo-medico') {
          if (podeEmitirReciboMedico(user)) {
            setDocumentoEmEdicao(null);
            setModalReciboMedicoAberto(true);
          } else {
            setAvisoAcessoNegado('Acesso negado: seu usuário não possui permissão para emitir Recibo Médico.');
          }
        }
        url.searchParams.delete('acao');
        urlAlterada = true;
      }

      if (urlAlterada) {
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
      }
    },
    []
  );

  useEffect(() => {
    StorageService.init();

    const onSync = () => {
      setSyncTick((t) => t + 1);
      const sess = StorageService.getCurrentUser();
      if (!sess) return;
      const atualizado = StorageService.getUsuarioById(sess.id);
      if (!atualizado || atualizado.status !== 'ativo') {
        StorageService.setCurrentUser(null);
        setCurrentUser(null);
        setCurrentTab('dashboard');
        setModalReciboAberto(false);
        setModalRdcAberto(false);
        setModalReciboMedicoAberto(false);
        return;
      }
      StorageService.setCurrentUser(atualizado);
      setCurrentUser(atualizado);
      setCurrentTab((prevTab) => {
        if (!podeAcessarTab(atualizado, prevTab)) {
          setAvisoAcessoNegado('Suas permissões de acesso foram atualizadas pelo administrador.');
          atualizarUrlTab('dashboard');
          return 'dashboard';
        }
        return prevTab;
      });
    };

    window.addEventListener('storage_sync_updated', onSync);
    return () => {
      window.removeEventListener('storage_sync_updated', onSync);
    };
  }, [atualizarUrlTab]);

  useEffect(() => {
    if (!currentUser) return;
    const timer = setTimeout(() => {
      sincronizarComUrl(currentUser);
    }, 0);
    const onPopState = () => {
      sincronizarComUrl(currentUser);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('popstate', onPopState);
    };
  }, [currentUser, sincronizarComUrl]);

  const isMounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const handleLoginSuccess = (user: Usuario) => {
    setAvisoAcessoNegado(null);
    setCurrentUser(user);
    setCurrentTab('dashboard');
    setTimeout(() => {
      sincronizarComUrl(user);
    }, 0);
  };

  const handleLogout = () => {
    StorageService.setCurrentUser(null);
    setCurrentUser(null);
    setCurrentTab('dashboard');
    setAvisoAcessoNegado(null);
    setModalReciboAberto(false);
    setModalRdcAberto(false);
    setModalReciboMedicoAberto(false);
    atualizarUrlTab('dashboard');
  };

  const handleAbrirNovoRecibo = () => {
    if (!podeEmitirReciboComum(currentUser)) {
      setAvisoAcessoNegado('Acesso negado: você não possui permissão para emitir Recibo Comum.');
      return;
    }
    setAvisoAcessoNegado(null);
    setDocumentoEmEdicao(null);
    setModalReciboAberto(true);
  };

  const handleAbrirNovoRdc = () => {
    if (!podeEmitirRdc(currentUser)) {
      setAvisoAcessoNegado('Acesso negado: você não possui permissão para emitir RDC.');
      return;
    }
    setAvisoAcessoNegado(null);
    setDocumentoEmEdicao(null);
    setModalRdcAberto(true);
  };

  const handleAbrirNovoReciboMedico = (initialData?: ReciboMedicoInitData) => {
    if (!podeEmitirReciboMedico(currentUser)) {
      setAvisoAcessoNegado('Acesso negado: você não possui permissão para emitir Recibo Médico.');
      return;
    }
    setAvisoAcessoNegado(null);
    setDocumentoEmEdicao(null);
    setReciboMedicoInitialData(initialData);
    setModalReciboMedicoAberto(true);
  };

  const handleEditarDocumento = (doc: Documento) => {
    if (!podeEmitirTipoDocumento(currentUser, doc.tipo)) {
      setAvisoAcessoNegado('Acesso negado: você não possui permissão para editar este tipo de documento.');
      return;
    }
    setAvisoAcessoNegado(null);
    setDocVisualizando(null);
    setDocSucesso(null);
    setDocumentoEmEdicao(doc);

    if (doc.tipo === 'recibo') {
      setModalReciboAberto(true);
    } else if (doc.tipo === 'recibo_medico') {
      setModalReciboMedicoAberto(true);
    } else if (doc.tipo === 'rdc') {
      setModalRdcAberto(true);
    }
  };

  const handleEmissaoSucesso = (doc: Documento) => {
    setModalReciboAberto(false);
    setModalRdcAberto(false);
    setModalReciboMedicoAberto(false);
    setDocumentoEmEdicao(null);
    setDocSucesso(doc);
  };

  const handleImprimirDocumento = (doc: Documento) => {
    setDocVisualizando(doc);
    const item = buildPrintItemFromDocumento(doc, '1');
    dispararImpressaoUniversal(item);
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-xs text-slate-500 font-medium">Carregando sistema...</div>
      </div>
    );
  }

  // Se não estiver autenticado, exibe a tela de login
  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  const isAdmin = currentUser.perfil === 'admin';
  const podeMedico = podeEmitirReciboMedico(currentUser);
  const podeRecibo = podeEmitirReciboComum(currentUser);
  const podeRdc = podeEmitirRdc(currentUser);
  const podeRelGeral = podeAcessarRelatorioGeral(currentUser);
  const podeEmpresas = podeAcessarCadastroEmpresas(currentUser);

  const handleSelectTab = (tab: string) => {
    if (!podeAcessarTab(currentUser, tab)) {
      setAvisoAcessoNegado('Acesso negado: você não possui permissão para acessar esta funcionalidade.');
      setCurrentTab('dashboard');
      atualizarUrlTab('dashboard');
      return;
    }
    setAvisoAcessoNegado(null);
    setCurrentTab(tab);
    atualizarUrlTab(tab);
  };

  return (
    <PrintProvider>
      <div id="system-app-root" className="min-h-screen bg-[#f4f7fb] flex font-sans text-slate-900">
        {/* Barra Lateral Integral com identidade institucional ABEAS */}
        <Sidebar
          user={currentUser}
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          onOpenNovoRecibo={handleAbrirNovoRecibo}
          onOpenNovoRdc={handleAbrirNovoRdc}
          onOpenNovoReciboMedico={handleAbrirNovoReciboMedico}
          collapsed={sidebarCollapsed}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Coluna Direita: Cabeçalho + Conteúdo Principal + Rodapé */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen no-print">
          <Navbar
            user={currentUser}
            currentTab={currentTab}
            onSelectTab={handleSelectTab}
            onOpenNovoRecibo={handleAbrirNovoRecibo}
            onOpenNovoRdc={handleAbrirNovoRdc}
            onOpenNovoReciboMedico={handleAbrirNovoReciboMedico}
            onLogout={handleLogout}
            sidebarCollapsed={sidebarCollapsed}
            onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
            onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
          />

          {/* Área de Conteúdo Principal */}
          <main className="dashboard flex-1 overflow-y-auto bg-[#f4f7fb] no-print">
            {avisoAcessoNegado && (
              <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                    <span className="font-semibold">{avisoAcessoNegado}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAvisoAcessoNegado(null)}
                    className="p-1 text-red-500 hover:text-red-800 rounded-lg transition-colors"
                    aria-label="Fechar aviso"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Roteamento de Abas */}
            {currentTab === 'dashboard' && (
              isAdmin ? (
                <AdminDashboard
                  onSelectTab={handleSelectTab}
                  onOpenNovoRecibo={handleAbrirNovoRecibo}
                  onOpenNovoRdc={handleAbrirNovoRdc}
                  onOpenNovoReciboMedico={handleAbrirNovoReciboMedico}
                  onVisualizarDocumento={(doc) => setDocVisualizando(doc)}
                  onEditarDocumento={handleEditarDocumento}
                />
              ) : (
                <EmissorDashboard
                  currentUser={currentUser}
                  onOpenNovoRecibo={handleAbrirNovoRecibo}
                  onOpenNovoRdc={handleAbrirNovoRdc}
                  onOpenNovoReciboMedico={handleAbrirNovoReciboMedico}
                  onVisualizarDocumento={(doc) => setDocVisualizando(doc)}
                  onEditarDocumento={handleEditarDocumento}
                  onVerTodosDocumentos={() => handleSelectTab('meus-documentos')}
                  onIrParaEmpresas={podeEmpresas ? () => handleSelectTab('empresas') : undefined}
                  onIrParaRelatorioFinanceiro={() => handleSelectTab('relatorio-financeiro')}
                  onIrParaRelatorioFinanceiroGeral={
                    podeRelGeral ? () => handleSelectTab('relatorio-financeiro-geral') : undefined
                  }
                />
              )
            )}

            {currentTab === 'recibos-medicos' && podeMedico && (
              <RecibosMedicosView
                currentUser={currentUser}
                onVisualizar={(doc) => setDocVisualizando(doc)}
                onEditar={handleEditarDocumento}
                onNovoReciboMedico={handleAbrirNovoReciboMedico}
                onIrParaRelatorioFinanceiro={() => handleSelectTab('relatorio-financeiro')}
              />
            )}

            {currentTab === 'relatorio-financeiro' && (
              <RelatorioFinanceiroView
                key="relatorio-emissor"
                currentUser={currentUser}
                modo={isAdmin ? 'geral' : 'emissor'}
                onVisualizarDocumento={(doc) => setDocVisualizando(doc)}
                onNovoReciboMedico={podeMedico ? handleAbrirNovoReciboMedico : undefined}
              />
            )}

            {currentTab === 'relatorio-financeiro-geral' && podeRelGeral && (
              <RelatorioFinanceiroView
                key="relatorio-geral"
                currentUser={currentUser}
                modo="geral"
                onVisualizarDocumento={(doc) => setDocVisualizando(doc)}
                onNovoReciboMedico={podeMedico ? handleAbrirNovoReciboMedico : undefined}
              />
            )}

            {currentTab === 'empresas' && podeEmpresas && (
              <EmpresasManagement currentUser={currentUser} />
            )}

            {currentTab === 'empresas-consulta' && podeEmpresas && (
              <EmpresasManagement currentUser={currentUser} />
            )}

            {currentTab === 'usuarios' && isAdmin && (
              <UsuariosManagement currentUser={currentUser} />
            )}

            {currentTab === 'emissores' && isAdmin && (
              <EmissoresPermissoes />
            )}

            {(currentTab === 'documentos' || currentTab === 'meus-documentos') && (
              <MeusDocumentosView
                currentUser={currentUser}
                onVisualizarDocumento={(doc) => setDocVisualizando(doc)}
                onEditarDocumento={handleEditarDocumento}
                onNovoRecibo={handleAbrirNovoRecibo}
                onNovoRdc={handleAbrirNovoRdc}
                onNovoReciboMedico={handleAbrirNovoReciboMedico}
              />
            )}

            {currentTab === 'configuracoes' && isAdmin && (
              <ConfiguracoesView />
            )}
          </main>

          {/* Rodapé institucional limpo */}
          <footer className="no-print px-4 sm:px-6 lg:px-8 py-3.5 bg-white border-t border-slate-200/80 text-[11px] text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 ABEAS – Sistema de Recibos &amp; RDC. Todos os direitos reservados.</span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <Lock className="w-3 h-3 text-[#082760]" />
              <span>Acesso seguro</span>
            </span>
          </footer>
        </div>

        {/* Modal: Novo Recibo ou Edição */}
        {modalReciboAberto && podeRecibo && (
          <NovoReciboModal
            isOpen={modalReciboAberto}
            onClose={() => {
              setModalReciboAberto(false);
              setDocumentoEmEdicao(null);
            }}
            currentUser={currentUser}
            onSuccess={handleEmissaoSucesso}
            documentoEmEdicao={documentoEmEdicao}
          />
        )}

        {/* Modal: Novo RDC ou Edição */}
        {modalRdcAberto && podeRdc && (
          <NovoRdcModal
            isOpen={modalRdcAberto}
            onClose={() => {
              setModalRdcAberto(false);
              setDocumentoEmEdicao(null);
            }}
            currentUser={currentUser}
            onSuccess={handleEmissaoSucesso}
            documentoEmEdicao={documentoEmEdicao}
          />
        )}

        {/* Modal: Novo Recibo de Prestação de Serviços Médicos ou Edição */}
        {modalReciboMedicoAberto && podeMedico && (
          <NovoReciboMedicoModal
            isOpen={modalReciboMedicoAberto}
            onClose={() => {
              setModalReciboMedicoAberto(false);
              setReciboMedicoInitialData(undefined);
              setDocumentoEmEdicao(null);
            }}
            currentUser={currentUser}
            onSuccess={handleEmissaoSucesso}
            initialData={reciboMedicoInitialData}
            documentoEmEdicao={documentoEmEdicao}
          />
        )}

        {/* Modal: Confirmação de Sucesso Pós-Emissão ou Edição */}
        <DocumentSuccessModal
          isOpen={!!docSucesso}
          documento={docSucesso}
          onClose={() => setDocSucesso(null)}
          onVisualizar={(doc) => {
            setDocSucesso(null);
            setDocVisualizando(doc);
          }}
          onImprimir={(doc) => {
            setDocSucesso(null);
            handleImprimirDocumento(doc);
          }}
          onNovoRecibo={() => {
            setDocSucesso(null);
            handleAbrirNovoRecibo();
          }}
          onNovoRdc={() => {
            setDocSucesso(null);
            handleAbrirNovoRdc();
          }}
          onNovoReciboMedico={() => {
            setDocSucesso(null);
            handleAbrirNovoReciboMedico();
          }}
          podeNovoRecibo={podeRecibo}
          podeNovoRdc={podeRdc}
          podeNovoReciboMedico={podeMedico}
        />

        {/* Modal: Visualizador e Impressor de Documento com Ação de Edição */}
        <DocumentViewerModal
          isOpen={!!docVisualizando}
          documento={docVisualizando}
          onClose={() => setDocVisualizando(null)}
          onEditar={
            docVisualizando && podeEmitirTipoDocumento(currentUser, docVisualizando.tipo)
              ? handleEditarDocumento
              : undefined
          }
        />
      </div>

      {/* ÁREA ESPECÍFICA DE IMPRESSÃO (PRINT LAYOUT INDEPENDENTE) */}
      <PrintLayoutArea />
    </PrintProvider>
  );
}
