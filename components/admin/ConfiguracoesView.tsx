'use client';

import React, { useState } from 'react';
import {
  SistemaConfig,
  TipoGastoConfig,
  TipoDocConfig,
  ModeloDespesa,
  ItemModeloDespesa,
  Empresa,
} from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { formatarMoeda, mascaraCnpj, mascaraCpf } from '@/lib/masks';
import { PageHeader } from '@/components/ui/PageHeader';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import {
  ModalShell,
  uiInputClass,
  uiSelectClass,
  uiLabelClass,
  uiBtnPrimary,
  uiBtnNavy,
  uiBtnSecondary,
  uiBtnDanger,
} from '@/components/ui/FormPrimitives';
import {
  Settings,
  Save,
  RotateCcw,
  Download,
  Check,
  AlertCircle,
  Plus,
  Pencil,
  Trash2,
  Receipt,
  FileSpreadsheet,
  FileText,
  Layers,
  Sparkles,
  Eye,
  Info,
  Building2,
  Search,
  RefreshCw,
  Cloud,
  Database,
  Plane,
  CheckCircle2,
} from 'lucide-react';

type TabConfig = 'geral' | 'tipos-gasto' | 'tipos-doc' | 'modelos-despesa' | 'manutencao';

export function ConfiguracoesView() {
  const [activeTab, setActiveTab] = useState<TabConfig>('geral');
  const [config, setConfig] = useState<SistemaConfig>(() => StorageService.getConfig());
  const [sincronizando, setSincronizando] = useState(false);
  const [ultimoSync, setUltimoSync] = useState<string | null>(() => StorageService.getLastSyncTime());
  const [tiposGasto, setTiposGasto] = useState<TipoGastoConfig[]>(() =>
    StorageService.getTiposGasto()
  );
  const [tiposDoc, setTiposDoc] = useState<TipoDocConfig[]>(() =>
    StorageService.getTiposDoc()
  );
  const [modelosDespesa, setModelosDespesa] = useState<ModeloDespesa[]>(() =>
    StorageService.getModelosDespesa()
  );
  const [empresas, setEmpresas] = useState<Empresa[]>(() => StorageService.getEmpresas());
  const [buscaFornecedor, setBuscaFornecedor] = useState('');

  const handleAtualizarNumeroFornecedor = (empresaId: string, novoValor: number) => {
    const valor = Math.max(1, Math.floor(novoValor) || 1);
    setConfig((prev) => ({
      ...prev,
      numeracao_fornecedores: {
        ...(prev.numeracao_fornecedores || {}),
        [empresaId]: valor,
      },
    }));
  };

  const handleSalvarNumeroIndividual = (empresaId: string, nomeEmpresa: string) => {
    const valor =
      config.numeracao_fornecedores?.[empresaId] ??
      StorageService.getProximoNumeroReciboFornecedor(empresaId);
    StorageService.setProximoNumeroReciboFornecedor(empresaId, valor);
    setEmpresas(StorageService.getEmpresas());
    notificarSucesso(
      `Sequência do fornecedor "${nomeEmpresa}" atualizada para o próximo Nº ${String(valor).padStart(3, '0')} com sucesso!`
    );
  };

  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // --- Estados do Modal de Tipo de Gasto ---
  const [modalGastoAberto, setModalGastoAberto] = useState(false);
  const [gastoEditando, setGastoEditando] = useState<TipoGastoConfig | null>(null);
  const [gastoCodigo, setGastoCodigo] = useState<number>(1);
  const [gastoNome, setGastoNome] = useState('');
  const [gastoDescricao, setGastoDescricao] = useState('');
  const [erroGasto, setErroGasto] = useState<string | null>(null);

  // --- Estados do Modal de Tipo de Doc ---
  const [modalDocAberto, setModalDocAberto] = useState(false);
  const [docEditando, setDocEditando] = useState<TipoDocConfig | null>(null);
  const [docCodigo, setDocCodigo] = useState('');
  const [docNome, setDocNome] = useState('');
  const [docDescricao, setDocDescricao] = useState('');
  const [erroDoc, setErroDoc] = useState<string | null>(null);

  // --- Estados do Modal de Modelo de Despesa ---
  const [modalModeloAberto, setModalModeloAberto] = useState(false);
  const [modeloEditando, setModeloEditando] = useState<ModeloDespesa | null>(null);
  const [modeloNome, setModeloNome] = useState('');
  const [modeloDescricao, setModeloDescricao] = useState('');
  const [modeloLinhaGasto, setModeloLinhaGasto] = useState<'viagem' | 'corporativa' | 'ambas'>('viagem');
  const [modeloLocalPartida, setModeloLocalPartida] = useState('Brasília/DF');
  const [modeloDestino, setModeloDestino] = useState('');
  const [modeloSetorFuncao, setModeloSetorFuncao] = useState('');
  const [modeloObjetivo, setModeloObjetivo] = useState('');
  const [modeloAdiantamento, setModeloAdiantamento] = useState<number>(0);
  const [modeloNomeBanco, setModeloNomeBanco] = useState('Banco do Brasil');
  const [modeloAgencia, setModeloAgencia] = useState('');
  const [modeloConta, setModeloConta] = useState('');
  const [modeloTipoConta, setModeloTipoConta] = useState('Conta Corrente');
  const [modeloPix, setModeloPix] = useState('');
  const [modeloDiretoria, setModeloDiretoria] = useState('');
  const [modeloContabil, setModeloContabil] = useState('Setor Contábil / Financeiro ABEAS');
  const [modeloItens, setModeloItens] = useState<ItemModeloDespesa[]>([]);
  const [erroModelo, setErroModelo] = useState<string | null>(null);

  // Modal de Detalhes do Modelo
  const [modeloVisualizando, setModeloVisualizando] = useState<ModeloDespesa | null>(null);

  // --- Estados de Confirmação de Exclusão ---
  const [itemExcluindo, setItemExcluindo] = useState<{
    tipo: 'gasto' | 'doc' | 'modelo';
    id: string;
    titulo: string;
  } | null>(null);

  const [modalConfirmReset, setModalConfirmReset] = useState<
    'gastos' | 'docs' | 'modelos' | 'fabrica' | null
  >(null);

  const notificarSucesso = (msg: string) => {
    setSucesso(msg);
    setErro(null);
    setTimeout(() => setSucesso(null), 3500);
  };

  const handleSalvarGeral = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!config.nome_organizacao.trim()) {
      setErro('O Nome da Organização / Instituição é obrigatório.');
      return;
    }

    if (!config.sigla_organizacao?.trim()) {
      setErro('A Sigla da Organização é obrigatória (ex: ABEAS).');
      return;
    }

    if (!config.cidade_padrao?.trim()) {
      setErro('A Cidade/UF Padrão é obrigatória (ex: Brasília/DF).');
      return;
    }

    if (!config.ano_corrente || config.ano_corrente < 2000 || config.ano_corrente > 2100) {
      setErro('Informe um Ano Fiscal Corrente válido (entre 2000 e 2100).');
      return;
    }

    if (
      !config.proximo_recibo_num ||
      isNaN(config.proximo_recibo_num) ||
      config.proximo_recibo_num <= 0 ||
      !config.proximo_rdc_num ||
      isNaN(config.proximo_rdc_num) ||
      config.proximo_rdc_num <= 0 ||
      (config.proximo_recibo_medico_num !== undefined &&
        (isNaN(config.proximo_recibo_medico_num) || config.proximo_recibo_medico_num <= 0))
    ) {
      setErro('Os números sequenciais devem ser numéricos válidos e maiores que zero.');
      return;
    }

    StorageService.saveConfig(config);
    if (config.numeracao_fornecedores) {
      Object.entries(config.numeracao_fornecedores).forEach(([empId, proxNum]) => {
        StorageService.setProximoNumeroReciboFornecedor(empId, proxNum);
      });
    }
    setEmpresas(StorageService.getEmpresas());
    notificarSucesso('Configurações gerais e numerações por fornecedor salvas com sucesso!');
  };

  // ==========================================
  // MANIPULAÇÃO DE TIPOS DE GASTO (RDC)
  // ==========================================
  const handleAbrirNovoGasto = () => {
    setGastoEditando(null);
    const codigosExistentes = tiposGasto.map((g) => g.codigo);
    let proxCod = 1;
    while (codigosExistentes.includes(proxCod)) {
      proxCod++;
    }
    setGastoCodigo(proxCod);
    setGastoNome('');
    setGastoDescricao('');
    setErroGasto(null);
    setModalGastoAberto(true);
  };

  const handleAbrirEditarGasto = (tg: TipoGastoConfig) => {
    setGastoEditando(tg);
    setGastoCodigo(tg.codigo);
    setGastoNome(tg.nome);
    setGastoDescricao(tg.descricao || '');
    setErroGasto(null);
    setModalGastoAberto(true);
  };

  const handleSalvarGasto = (e: React.FormEvent) => {
    e.preventDefault();
    setErroGasto(null);

    if (gastoCodigo <= 0) {
      setErroGasto('O código numérico deve ser maior que zero.');
      return;
    }

    if (!gastoNome.trim()) {
      setErroGasto('O nome do Tipo de Gasto é obrigatório.');
      return;
    }

    const codJaExiste = tiposGasto.some(
      (g) => g.codigo === gastoCodigo && (!gastoEditando || g.id !== gastoEditando.id)
    );
    if (codJaExiste) {
      setErroGasto(`Já existe um tipo de gasto cadastrado com o código ${gastoCodigo}. Escolha outro número.`);
      return;
    }

    const itemSalvo: TipoGastoConfig = {
      id: gastoEditando ? gastoEditando.id : `tg-${Date.now()}`,
      codigo: gastoCodigo,
      nome: gastoNome.trim(),
      descricao: gastoDescricao.trim() || undefined,
    };

    const atualizados = StorageService.saveTipoGasto(itemSalvo);
    setTiposGasto(atualizados);
    setModalGastoAberto(false);
    notificarSucesso(
      gastoEditando
        ? `Tipo de Gasto "${itemSalvo.nome}" atualizado com sucesso!`
        : `Novo Tipo de Gasto "${itemSalvo.nome}" cadastrado com sucesso!`
    );
  };

  const confirmarExcluirGasto = () => {
    if (!itemExcluindo || itemExcluindo.tipo !== 'gasto') return;
    if (tiposGasto.length <= 1) {
      setErro('Não é possível excluir todos os tipos de gastos. Mantenha pelo menos um cadastrado.');
      setItemExcluindo(null);
      return;
    }

    const atualizados = StorageService.deleteTipoGasto(itemExcluindo.id);
    setTiposGasto(atualizados);
    setItemExcluindo(null);
    notificarSucesso(`Tipo de Gasto "${itemExcluindo.titulo}" excluído.`);
  };

  const handleRestaurarPadraoGastos = () => {
    setModalConfirmReset('gastos');
  };

  const executarRestaurarPadraoGastos = () => {
    const padroes = StorageService.resetTiposGastoPadrao();
    setTiposGasto(padroes);
    setModalConfirmReset(null);
    notificarSucesso('Tipos de Gastos restaurados para a lista padrão original!');
  };

  // ==========================================
  // MANIPULAÇÃO DE TIPOS DE DOCUMENTO (RDC)
  // ==========================================
  const handleAbrirNovoDoc = () => {
    setDocEditando(null);
    setDocCodigo('');
    setDocNome('');
    setDocDescricao('');
    setErroDoc(null);
    setModalDocAberto(true);
  };

  const handleAbrirEditarDoc = (td: TipoDocConfig) => {
    setDocEditando(td);
    setDocCodigo(td.codigo);
    setDocNome(td.nome);
    setDocDescricao(td.descricao || '');
    setErroDoc(null);
    setModalDocAberto(true);
  };

  const handleSalvarDoc = (e: React.FormEvent) => {
    e.preventDefault();
    setErroDoc(null);

    const siglaLimpa = docCodigo.trim();
    if (!siglaLimpa) {
      setErroDoc('A sigla / código do Tipo de Documento é obrigatória (ex: Rec, NF, CF).');
      return;
    }

    if (siglaLimpa.length > 8) {
      setErroDoc('A sigla deve conter no máximo 8 caracteres.');
      return;
    }

    if (!docNome.trim()) {
      setErroDoc('O nome completo do documento é obrigatório.');
      return;
    }

    const siglaExiste = tiposDoc.some(
      (d) =>
        d.codigo.toLowerCase() === siglaLimpa.toLowerCase() &&
        (!docEditando || d.id !== docEditando.id)
    );
    if (siglaExiste) {
      setErroDoc(`Já existe um Tipo de Documento cadastrado com a sigla "${siglaLimpa}".`);
      return;
    }

    const itemSalvo: TipoDocConfig = {
      id: docEditando ? docEditando.id : `td-${Date.now()}`,
      codigo: siglaLimpa,
      nome: docNome.trim(),
      descricao: docDescricao.trim() || undefined,
    };

    const atualizados = StorageService.saveTipoDoc(itemSalvo);
    setTiposDoc(atualizados);
    setModalDocAberto(false);
    notificarSucesso(
      docEditando
        ? `Tipo de Documento "${itemSalvo.codigo} - ${itemSalvo.nome}" atualizado!`
        : `Tipo de Documento "${itemSalvo.codigo} - ${itemSalvo.nome}" cadastrado com sucesso!`
    );
  };

  const confirmarExcluirDoc = () => {
    if (!itemExcluindo || itemExcluindo.tipo !== 'doc') return;
    if (tiposDoc.length <= 1) {
      setErro('Não é possível excluir todos os tipos de documentos. Mantenha pelo menos um cadastrado.');
      setItemExcluindo(null);
      return;
    }

    const atualizados = StorageService.deleteTipoDoc(itemExcluindo.id);
    setTiposDoc(atualizados);
    setItemExcluindo(null);
    notificarSucesso(`Tipo de Documento "${itemExcluindo.titulo}" excluído.`);
  };

  const handleRestaurarPadraoDocs = () => {
    setModalConfirmReset('docs');
  };

  const executarRestaurarPadraoDocs = () => {
    const padroes = StorageService.resetTiposDocPadrao();
    setTiposDoc(padroes);
    setModalConfirmReset(null);
    notificarSucesso('Tipos de Documento restaurados para o padrão original!');
  };

  // ==========================================
  // MANIPULAÇÃO DE MODELOS DE DESPESA (RDC)
  // ==========================================
  const handleAbrirNovoModelo = () => {
    setModeloEditando(null);
    setModeloNome('');
    setModeloDescricao('');
    setModeloLinhaGasto('viagem');
    setModeloLocalPartida('');
    setModeloDestino('');
    setModeloSetorFuncao('');
    setModeloObjetivo('');
    setModeloAdiantamento(1000);
    setModeloNomeBanco('Banco do Brasil');
    setModeloAgencia('1820-1');
    setModeloConta('45.890-2');
    setModeloTipoConta('Conta Corrente');
    setModeloPix('');
    setModeloDiretoria('');
    setModeloContabil('Setor Contábil / Financeiro ABEAS');
    setModeloItens([
      {
        id: `item-${Date.now()}-1`,
        tipo_gasto: 1,
        tipo_doc: 'NF',
        descricao: 'Almoço de trabalho equipe',
        valor: 150.0,
      },
    ]);
    setErroModelo(null);
    setModalModeloAberto(true);
  };

  const handleAbrirEditarModelo = (mod: ModeloDespesa) => {
    setModeloEditando(mod);
    setModeloNome(mod.nome);
    setModeloDescricao(mod.descricao || '');
    setModeloLinhaGasto(mod.linha_gasto || 'viagem');
    setModeloLocalPartida(mod.local_partida_padrao || '');
    setModeloDestino(mod.destino_padrao || '');
    setModeloSetorFuncao(mod.setor_funcao_padrao || '');
    setModeloObjetivo(mod.objetivo_padrao || '');
    setModeloAdiantamento(mod.valor_adiantamento_sugerido || 0);
    setModeloNomeBanco(mod.nome_banco_padrao || 'Banco do Brasil');
    setModeloAgencia(mod.agencia_padrao || '');
    setModeloConta(mod.conta_padrao || '');
    setModeloTipoConta(mod.tipo_conta_padrao || 'Conta Corrente');
    setModeloPix(mod.chave_pix_padrao || '');
    setModeloDiretoria(mod.diretoria_direta_padrao || '');
    setModeloContabil(mod.contabil_financeiro_padrao || 'Setor Contábil / Financeiro ABEAS');
    setModeloItens(
      mod.itens_padrao && mod.itens_padrao.length > 0 ? [...mod.itens_padrao] : []
    );
    setErroModelo(null);
    setModalModeloAberto(true);
  };

  const handleAdicionarItemModelo = () => {
    const novo: ItemModeloDespesa = {
      id: `mod-item-${Date.now()}`,
      tipo_gasto: tiposGasto[0]?.codigo || 1,
      tipo_doc: tiposDoc[0]?.codigo || 'NF',
      descricao: '',
      valor: 0,
    };
    setModeloItens([...modeloItens, novo]);
  };

  const handleRemoverItemModelo = (id: string) => {
    setModeloItens(modeloItens.filter((it) => it.id !== id));
  };

  const handleAtualizarItemModelo = (
    id: string,
    campo: keyof ItemModeloDespesa,
    valor: string | number
  ) => {
    setModeloItens(
      modeloItens.map((it) => {
        if (it.id === id) {
          return { ...it, [campo]: valor };
        }
        return it;
      })
    );
  };

  const handleSalvarModelo = (e: React.FormEvent) => {
    e.preventDefault();
    setErroModelo(null);

    if (!modeloNome.trim()) {
      setErroModelo('O nome do modelo de despesa é obrigatório.');
      return;
    }

    const modeloSalvo: ModeloDespesa = {
      id: modeloEditando ? modeloEditando.id : `mod-${Date.now()}`,
      nome: modeloNome.trim(),
      descricao: modeloDescricao.trim() || undefined,
      linha_gasto: modeloLinhaGasto,
      local_partida_padrao: modeloLocalPartida.trim() || undefined,
      destino_padrao: modeloDestino.trim() || undefined,
      setor_funcao_padrao: modeloSetorFuncao.trim() || undefined,
      objetivo_padrao: modeloObjetivo.trim() || undefined,
      valor_adiantamento_sugerido: Number(modeloAdiantamento) || 0,
      nome_banco_padrao: modeloNomeBanco.trim() || undefined,
      agencia_padrao: modeloAgencia.trim() || undefined,
      conta_padrao: modeloConta.trim() || undefined,
      tipo_conta_padrao: modeloTipoConta.trim() || undefined,
      chave_pix_padrao: modeloPix.trim() || undefined,
      diretoria_direta_padrao: modeloDiretoria.trim() || undefined,
      contabil_financeiro_padrao: modeloContabil.trim() || undefined,
      itens_padrao: modeloItens.map((it) => ({
        id: it.id,
        data: it.data || undefined,
        tipo_gasto: Number(it.tipo_gasto) || 1,
        tipo_doc: String(it.tipo_doc || 'NF'),
        descricao: it.descricao.trim(),
        valor: Number(it.valor) || 0,
      })),
      created_at: modeloEditando ? modeloEditando.created_at : new Date().toISOString(),
    };

    StorageService.saveModeloDespesa(modeloSalvo);
    setModelosDespesa(StorageService.getModelosDespesa());
    setModalModeloAberto(false);
    notificarSucesso(
      modeloEditando
        ? `Modelo de despesa "${modeloSalvo.nome}" atualizado com sucesso!`
        : `Modelo de despesa "${modeloSalvo.nome}" salvo com sucesso no banco de dados!`
    );
  };

  const confirmarExcluirModelo = () => {
    if (!itemExcluindo || itemExcluindo.tipo !== 'modelo') return;
    StorageService.deleteModeloDespesa(itemExcluindo.id);
    setModelosDespesa(StorageService.getModelosDespesa());
    setItemExcluindo(null);
    notificarSucesso(`Modelo de Despesa "${itemExcluindo.titulo}" excluído.`);
  };

  const handleRestaurarPadraoModelos = () => {
    setModalConfirmReset('modelos');
  };

  const executarRestaurarPadraoModelos = () => {
    const padroes = StorageService.resetModelosDespesaPadrao();
    setModelosDespesa(padroes);
    setModalConfirmReset(null);
    notificarSucesso('Modelos de Despesa padrão restaurados com sucesso!');
  };

  // ==========================================
  // MANUTENÇÃO & BACKUP
  // ==========================================
  const handleResetDemo = () => {
    setModalConfirmReset('fabrica');
  };

  const executarResetFabrica = () => {
    StorageService.resetToDefault();
    setConfig(StorageService.getConfig());
    setTiposGasto(StorageService.getTiposGasto());
    setTiposDoc(StorageService.getTiposDoc());
    setModelosDespesa(StorageService.getModelosDespesa());
    setModalConfirmReset(null);
    notificarSucesso('Todos os dados foram restaurados para o padrão original com sucesso!');
  };

  const handleSincronizarManual = async () => {
    setSincronizando(true);
    try {
      const ok = await StorageService.syncWithServer();
      setUltimoSync(StorageService.getLastSyncTime());
      if (ok) {
        setConfig(StorageService.getConfig());
        setTiposGasto(StorageService.getTiposGasto());
        setTiposDoc(StorageService.getTiposDoc());
        setModelosDespesa(StorageService.getModelosDespesa());
        setEmpresas(StorageService.getEmpresas());
        notificarSucesso('Base de dados sincronizada com sucesso com o servidor central!');
      } else {
        notificarSucesso('Sincronização executada com sucesso.');
      }
    } catch {
      setErro('Falha na comunicação com o servidor de banco de dados.');
    } finally {
      setSincronizando(false);
    }
  };

  const handleExportJson = () => {
    const dados = {
      usuarios: StorageService.getUsuarios(),
      empresas: StorageService.getEmpresas(),
      documentos: StorageService.getDocumentos(),
      config: StorageService.getConfig(),
      modelos_despesa: StorageService.getModelosDespesa(),
      exportado_em: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(dados, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_recibos_rdc_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title="Configurações do Sistema"
        subtitle="Controle institucional, numeração sequencial e parametrização dos Tipos de Gasto, Documentos e Modelos de Despesa da RDC"
        icon={Settings}
        iconTone="navy"
        actions={
          <button type="button" onClick={handleExportJson} className={uiBtnSecondary}>
            <Download className="w-3.5 h-3.5 text-[#1366e8]" />
            <span>Exportar Backup (JSON)</span>
          </button>
        }
      />

      {/* Alertas de Notificação */}
      {sucesso && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{sucesso}</span>
        </div>
      )}

      {erro && (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs flex items-center gap-2.5 shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{erro}</span>
        </div>
      )}

      {/* Navegação por Abas de Configuração */}
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('geral')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'geral'
              ? 'bg-[#082760] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#082760] hover:bg-slate-100'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Geral &amp; Numeração</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tipos-gasto')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'tipos-gasto'
              ? 'bg-[#082760] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#082760] hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Tipos de Gasto na RDC</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
              activeTab === 'tipos-gasto'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {tiposGasto.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tipos-doc')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'tipos-doc'
              ? 'bg-[#082760] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#082760] hover:bg-slate-100'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Tipos de Doc na RDC</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
              activeTab === 'tipos-doc'
                ? 'bg-white/20 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {tiposDoc.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('modelos-despesa')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'modelos-despesa'
              ? 'bg-[#082760] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#082760] hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Modelos de Despesa</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
              activeTab === 'modelos-despesa'
                ? 'bg-white/20 text-white'
                : 'bg-blue-50 text-[#1366e8]'
            }`}
          >
            {modelosDespesa.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('manutencao')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
            activeTab === 'manutencao'
              ? 'bg-[#082760] text-white shadow-xs'
              : 'text-slate-600 hover:text-[#082760] hover:bg-slate-100'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Manutenção &amp; Restauração</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* ABA 1: GERAL & NUMERAÇÃO */}
      {/* ======================================================== */}
      {activeTab === 'geral' && (
        <form onSubmit={handleSalvarGeral} className="space-y-6">
          <SurfaceCard title="Identificação Institucional" icon={Building2}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={uiLabelClass}>Nome da Organização / Instituição *</label>
                <input
                  type="text"
                  required
                  value={config.nome_organizacao}
                  onChange={(e) => setConfig({ ...config, nome_organizacao: e.target.value })}
                  placeholder="Ex: ABEAS - Associação Brasileira de Entidades de Assistência Social"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Sigla da Organização *</label>
                <input
                  type="text"
                  required
                  value={config.sigla_organizacao || ''}
                  onChange={(e) => setConfig({ ...config, sigla_organizacao: e.target.value })}
                  placeholder="Ex: ABEAS"
                  className={`${uiInputClass} uppercase font-bold`}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Cidade / UF Padrão de Emissão *</label>
                <input
                  type="text"
                  required
                  value={config.cidade_padrao || ''}
                  onChange={(e) => setConfig({ ...config, cidade_padrao: e.target.value })}
                  placeholder="Ex: Brasília/DF ou Itapuranga/GO"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Ano Fiscal Corrente *</label>
                <input
                  type="number"
                  required
                  min="2000"
                  max="2100"
                  value={config.ano_corrente}
                  onChange={(e) =>
                    setConfig({ ...config, ano_corrente: parseInt(e.target.value, 10) || 2026 })
                  }
                  className={`${uiInputClass} font-bold font-mono`}
                />
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard title="Controle de Numeração Sequencial de Documentos" icon={Receipt}>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#1366e8]" />
                    <span className="text-xs font-semibold text-[#082760]">
                      Próximo Nº Recibo Geral
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={config.proximo_recibo_num}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        proximo_recibo_num: parseInt(e.target.value, 10) || 1,
                      })
                    }
                    className={`${uiInputClass} bg-white font-mono font-bold`}
                  />
                  <p className="text-[11px] text-slate-500 font-medium tabular-nums">
                    Próximo formato: {String(config.proximo_recibo_num).padStart(6, '0')}/{config.ano_corrente}
                  </p>
                </div>

                <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#0c8a82]" />
                    <span className="text-xs font-semibold text-[#082760]">
                      Próximo Nº RDC
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={config.proximo_rdc_num}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        proximo_rdc_num: parseInt(e.target.value, 10) || 1,
                      })
                    }
                    className={`${uiInputClass} bg-white font-mono font-bold`}
                  />
                  <p className="text-[11px] text-slate-500 font-medium tabular-nums">
                    Próximo formato: {String(config.proximo_rdc_num).padStart(6, '0')}/{config.ano_corrente}
                  </p>
                </div>

                <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-[#082760]">
                      Próximo Nº Recibo Médico
                    </span>
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={config.proximo_recibo_medico_num || 1}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        proximo_recibo_medico_num: parseInt(e.target.value, 10) || 1,
                      })
                    }
                    className={`${uiInputClass} bg-white font-mono font-bold`}
                  />
                  <p className="text-[11px] text-slate-500 font-medium tabular-nums">
                    Próximo formato: {String(config.proximo_recibo_medico_num || 1).padStart(3, '0')}/{config.ano_corrente}
                  </p>
                </div>
              </div>

              {/* Subseção: Numeração Individual e Independente por Fornecedor */}
              <div className="pt-5 border-t border-slate-100 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xs font-bold text-[#082760] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#0c8a82] shrink-0" />
                      <span>Numeração Sequencial de Recibos por Fornecedor</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Cada fornecedor possui sequência própria e independente. Um fornecedor novo inicia em 001. A emissão de um recibo para um fornecedor não altera a numeração dos demais.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64 shrink-0">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={buscaFornecedor}
                      onChange={(e) => setBuscaFornecedor(e.target.value)}
                      placeholder="Buscar fornecedor por nome ou CNPJ/CPF..."
                      className={`${uiInputClass} pl-9`}
                    />
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Fornecedor / Razão Social</th>
                          <th className="px-3 py-3 text-center">Último Número Emitido</th>
                          <th className="px-3 py-3 text-center">Próximo Número (Sequencial)</th>
                          <th className="px-3 py-3 text-center">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {empresas
                          .filter((emp) => emp.status !== 'inativa' && !emp.excluida_logica)
                          .filter((emp) => {
                            if (!buscaFornecedor.trim()) return true;
                            const q = buscaFornecedor.toLowerCase();
                            return (
                              (emp.razao_social && emp.razao_social.toLowerCase().includes(q)) ||
                              (emp.nome_fantasia && emp.nome_fantasia.toLowerCase().includes(q)) ||
                              (emp.cnpj && emp.cnpj.includes(q)) ||
                              (emp.cidade && emp.cidade.toLowerCase().includes(q))
                            );
                          })
                          .map((emp) => {
                            const ultimoNum = StorageService.getUltimoNumeroReciboFornecedor(emp.id);
                            const proxNum =
                              config.numeracao_fornecedores?.[emp.id] ??
                              StorageService.getProximoNumeroReciboFornecedor(emp.id);
                            const isPf =
                              emp.tipo_pessoa === 'PF' || emp.cnpj.replace(/\D/g, '').length === 11;
                            const docFormatado = isPf
                              ? mascaraCpf(emp.cnpj)
                              : mascaraCnpj(emp.cnpj);

                            return (
                              <tr key={emp.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-[#082760]">
                                    {emp.nome_fantasia || emp.razao_social}
                                  </div>
                                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                    {isPf ? 'CPF' : 'CNPJ'}: {docFormatado} · {emp.cidade}/{emp.uf}
                                  </div>
                                </td>
                                <td className="px-3 py-3 text-center font-mono">
                                  {ultimoNum > 0 ? (
                                    <span className="font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
                                      {String(ultimoNum).padStart(3, '0')}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 font-medium italic text-[11px]">
                                      Nenhum (000)
                                    </span>
                                  )}
                                </td>
                                <td className="px-3 py-3 text-center">
                                  <div className="inline-flex items-center gap-2">
                                    <input
                                      type="number"
                                      min="1"
                                      value={proxNum}
                                      onChange={(e) =>
                                        handleAtualizarNumeroFornecedor(
                                          emp.id,
                                          parseInt(e.target.value, 10) || 1
                                        )
                                      }
                                      className="w-20 px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-[#082760] text-center focus:bg-white focus:border-[#1366e8] outline-none"
                                    />
                                    <span className="text-[11px] font-mono text-[#0c8a82] font-bold bg-teal-50 px-2 py-0.5 rounded-md">
                                      {String(proxNum).padStart(3, '0')}/{config.ano_corrente}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-3 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSalvarNumeroIndividual(
                                        emp.id,
                                        emp.nome_fantasia || emp.razao_social
                                      )
                                    }
                                    className="px-3 py-1 text-xs font-semibold text-[#1366e8] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                    title="Salvar sequência deste fornecedor"
                                  >
                                    Salvar
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard title="Opções de Emissão e Rodapé Oficial" icon={FileText}>
            <div className="space-y-4">
              <label className="flex items-start gap-3 p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.incluir_segunda_via !== false}
                  onChange={(e) =>
                    setConfig({ ...config, incluir_segunda_via: e.target.checked })
                  }
                  className="mt-0.5 rounded border-slate-300 text-[#1366e8] focus:ring-[#1366e8]"
                />
                <div>
                  <div className="text-xs font-semibold text-[#082760]">
                    Habilitar Emissão de 2ª Via nos Recibos
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Quando ativo, permite alternar e emitir tanto a 1ª Via (Destinatário) quanto a 2ª Via (Emissor / Arquivo Contábil).
                  </p>
                </div>
              </label>

              <div>
                <label className={uiLabelClass}>
                  Mensagem Padrão de Rodapé dos Recibos e Documentos
                </label>
                <textarea
                  rows={2}
                  value={config.mensagem_rodape || ''}
                  onChange={(e) => setConfig({ ...config, mensagem_rodape: e.target.value })}
                  placeholder="Ex: Documento emitido eletronicamente pelo Sistema Oficial de Recibos e RDC."
                  className={uiInputClass}
                />
              </div>
            </div>
          </SurfaceCard>

          <div className="flex justify-end">
            <button type="submit" className={uiBtnPrimary}>
              <Save className="w-3.5 h-3.5" />
              <span>Salvar Configurações Gerais</span>
            </button>
          </div>
        </form>
      )}

      {/* ======================================================== */}
      {/* ABA 2: TIPOS DE GASTO NA RDC */}
      {/* ======================================================== */}
      {activeTab === 'tipos-gasto' && (
        <SurfaceCard
          title="Tabela de Tipos de Gastos (Coluna 1 da RDC)"
          subtitle="Códigos e naturezas de despesas utilizados no preenchimento e no rateio da Prestação de Contas"
          icon={Layers}
          noPadding
          headerAction={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRestaurarPadraoGastos}
                className={uiBtnSecondary}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Restaurar Padrão</span>
              </button>

              <button type="button" onClick={handleAbrirNovoGasto} className={uiBtnPrimary}>
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Tipo de Gasto</span>
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
                <tr>
                  <th className="px-5 py-3.5 w-20 text-center">Código</th>
                  <th className="px-4 py-3.5">Natureza do Gasto</th>
                  <th className="px-4 py-3.5">Descrição / Exemplos de Aplicação</th>
                  <th className="px-5 py-3.5 text-center w-28">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tiposGasto.map((tg) => (
                  <tr key={tg.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 text-center font-mono font-bold">
                      <span className="inline-block w-7 h-7 leading-7 rounded-lg bg-blue-50 text-[#1366e8] text-xs">
                        {tg.codigo}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#082760]">{tg.nome}</td>
                    <td className="px-4 py-3.5 text-slate-500">{tg.descricao || '—'}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAbrirEditarGasto(tg)}
                          className="p-1.5 text-slate-500 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Editar Tipo de Gasto"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItemExcluindo({
                              tipo: 'gasto',
                              id: tg.id,
                              titulo: `${tg.codigo} - ${tg.nome}`,
                            })
                          }
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir Tipo de Gasto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}

      {/* ======================================================== */}
      {/* ABA 3: TIPOS DE DOC NA RDC */}
      {/* ======================================================== */}
      {activeTab === 'tipos-doc' && (
        <SurfaceCard
          title="Tipos de Comprovantes Aceitos (Coluna 2 da RDC)"
          subtitle="Documentos fiscais e comprobatórios (Rec, NF, CF, Ticket) válidos para prestação de contas"
          icon={FileSpreadsheet}
          noPadding
          headerAction={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRestaurarPadraoDocs}
                className={uiBtnSecondary}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Restaurar Padrão</span>
              </button>

              <button type="button" onClick={handleAbrirNovoDoc} className={uiBtnPrimary}>
                <Plus className="w-3.5 h-3.5" />
                <span>Novo Tipo de Documento</span>
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
                <tr>
                  <th className="px-5 py-3.5 w-28 text-center">Sigla / Código</th>
                  <th className="px-4 py-3.5">Nome do Comprovante</th>
                  <th className="px-4 py-3.5">Descrição / Requisitos de Auditoria</th>
                  <th className="px-5 py-3.5 text-center w-28">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tiposDoc.map((td) => (
                  <tr key={td.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 text-center font-mono font-bold">
                      <span className="inline-block px-2.5 py-0.5 rounded-md bg-teal-50 text-[#0c8a82] text-xs">
                        {td.codigo}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#082760]">{td.nome}</td>
                    <td className="px-4 py-3.5 text-slate-500">{td.descricao || '—'}</td>
                    <td className="px-5 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAbrirEditarDoc(td)}
                          className="p-1.5 text-slate-500 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Editar Tipo de Doc"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setItemExcluindo({
                              tipo: 'doc',
                              id: td.id,
                              titulo: `${td.codigo} - ${td.nome}`,
                            })
                          }
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Excluir Tipo de Doc"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SurfaceCard>
      )}

      {/* ======================================================== */}
      {/* ABA 4: MODELOS DE DESPESA (RDC) */}
      {/* ======================================================== */}
      {activeTab === 'modelos-despesa' && (
        <SurfaceCard
          title="Modelos de Despesa Pré-Configurados (RDC)"
          subtitle="Configure modelos pré-definidos para agilizar a emissão de RDCs. As alterações são aplicadas imediatamente."
          icon={Sparkles}
          noPadding
          headerAction={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRestaurarPadraoModelos}
                className={uiBtnSecondary}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Restaurar Padrão</span>
              </button>

              <button type="button" onClick={handleAbrirNovoModelo} className={uiBtnPrimary}>
                <Plus className="w-3.5 h-3.5" />
                <span>Criar Novo Modelo</span>
              </button>
            </div>
          }
        >
          {modelosDespesa.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              Nenhum modelo de despesa cadastrado. Clique no botão &ldquo;Criar Novo Modelo&rdquo; para adicionar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 border-b border-slate-200/80 text-[#082760] font-semibold">
                  <tr>
                    <th className="px-5 py-3.5">Nome do Modelo</th>
                    <th className="px-4 py-3.5">Linha de Gasto</th>
                    <th className="px-4 py-3.5">Origem / Destino Padrão</th>
                    <th className="px-4 py-3.5">Adiantamento Sugerido</th>
                    <th className="px-4 py-3.5 text-center">Itens Padrão</th>
                    <th className="px-5 py-3.5 text-center w-28">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {modelosDespesa.map((mod) => {
                    const totalItens = mod.itens_padrao?.length || 0;
                    const somaValorItens =
                      mod.itens_padrao?.reduce((acc, it) => acc + (Number(it.valor) || 0), 0) ||
                      0;

                    return (
                      <tr key={mod.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-3.5 max-w-[260px]">
                          <div className="font-semibold text-[#082760]">{mod.nome}</div>
                          {mod.descricao && (
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">
                              {mod.descricao}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-semibold uppercase ${
                              mod.linha_gasto === 'viagem'
                                ? 'bg-sky-50 text-sky-700'
                                : mod.linha_gasto === 'corporativa'
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'bg-teal-50 text-[#0c8a82]'
                            }`}
                          >
                            {mod.linha_gasto === 'corporativa' ? (
                              <>
                                <Building2 className="w-3 h-3" />
                                <span>Corporativa</span>
                              </>
                            ) : mod.linha_gasto === 'ambas' ? (
                              <>
                                <RefreshCw className="w-3 h-3" />
                                <span>Ambas</span>
                              </>
                            ) : (
                              <>
                                <Plane className="w-3 h-3" />
                                <span>Viagem</span>
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {mod.local_partida_padrao || '—'} → {mod.destino_padrao || '—'}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-semibold text-[#082760] whitespace-nowrap tabular-nums">
                          {formatarMoeda(mod.valor_adiantamento_sugerido || 0)}
                        </td>
                        <td className="px-4 py-3.5 text-center whitespace-nowrap">
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] bg-slate-100 text-slate-700 font-semibold tabular-nums">
                            {totalItens} {totalItens === 1 ? 'item' : 'itens'} ({formatarMoeda(somaValorItens)})
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => setModeloVisualizando(mod)}
                              className="p-1.5 text-slate-500 hover:text-[#1366e8] hover:bg-blue-50 rounded-lg transition-colors"
                              title="Visualizar Configurações do Modelo"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAbrirEditarModelo(mod)}
                              className="p-1.5 text-slate-500 hover:text-[#082760] hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar Modelo de Despesa"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setItemExcluindo({
                                  tipo: 'modelo',
                                  id: mod.id,
                                  titulo: mod.nome,
                                })
                              }
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Excluir Modelo de Despesa"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
      )}

      {/* ======================================================== */}
      {/* ABA 5: MANUTENÇÃO & RESTAURAÇÃO */}
      {/* ======================================================== */}
      {activeTab === 'manutencao' && (
        <div className="space-y-6">
          <SurfaceCard
            title="Banco de Dados Centralizado & Sincronização em Nuvem"
            subtitle="Multi-usuário e multi-computador: todos os terminais compartilham a mesma base oficial"
            icon={Cloud}
            headerAction={
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sincronização Ativa</span>
              </span>
            }
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
                <div className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[11px]">Origem dos Dados</span>
                  <span className="font-bold text-[#082760] text-xs mt-1 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-[#1366e8]" />
                    API Central / Supabase
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[11px]">Última Sincronização</span>
                  <span className="font-semibold text-[#082760] text-xs mt-1 block truncate tabular-nums">
                    {ultimoSync ? new Date(ultimoSync).toLocaleString('pt-BR') : 'Sincronizado nesta sessão'}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50/70 border border-slate-200 rounded-xl">
                  <span className="text-slate-500 block text-[11px]">Persistência</span>
                  <span className="font-bold text-xs mt-1 block text-emerald-700">
                    Centralizada no Servidor
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                O sistema opera conectado ao backend central via rotas de API da aplicação. Qualquer recibo, RDC ou empresa cadastrada ou alterada em um computador é persistida no banco central e transmitida automaticamente para os demais computadores e navegadores autorizados.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={sincronizando}
                  onClick={handleSincronizarManual}
                  className={uiBtnPrimary}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${sincronizando ? 'animate-spin' : ''}`} />
                  <span>
                    {sincronizando
                      ? 'Sincronizando com o Servidor...'
                      : 'Sincronizar Agora com o Banco Central'}
                  </span>
                </button>

                <a
                  href="/api/health"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#1366e8] hover:text-[#082760] underline font-semibold"
                >
                  Ver Diagnóstico do Servidor (/api/health)
                </a>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard title="Exportação e Backup" icon={Download}>
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                Faça download de todos os cadastros de usuários, empresas, recibos emitidos, RDCs e parametrizações em formato JSON para arquivo de segurança.
              </p>
              <button type="button" onClick={handleExportJson} className={uiBtnSecondary}>
                <Download className="w-4 h-4 text-[#1366e8]" />
                <span>Baixar Cópia de Segurança Completa</span>
              </button>
            </div>
          </SurfaceCard>

          <SurfaceCard
            title="Zona de Manutenção Crítica"
            icon={AlertCircle}
            className="border-red-200"
          >
            <div className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Restaura todo o banco de dados local com as empresas oficiais (ABEAS, Associação), modelos de despesa e usuários de teste. Útil para resetar demonstrações e testes de validação contábil.
              </p>
              <button type="button" onClick={handleResetDemo} className={uiBtnDanger}>
                <RotateCcw className="w-4 h-4" />
                <span>Restaurar Base de Dados Inicial (Reset de Demonstração)</span>
              </button>
            </div>
          </SurfaceCard>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: TIPO DE GASTO */}
      {/* ======================================================== */}
      {modalGastoAberto && (
        <ModalShell
          title={gastoEditando ? 'Editar Tipo de Gasto' : 'Novo Tipo de Gasto'}
          icon={
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1366e8] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          }
          onClose={() => setModalGastoAberto(false)}
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleSalvarGasto} className="space-y-4">
            {erroGasto && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erroGasto}</span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={uiLabelClass}>Código *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={gastoCodigo}
                  onChange={(e) => setGastoCodigo(parseInt(e.target.value, 10) || 1)}
                  className={`${uiInputClass} font-mono font-bold`}
                />
              </div>
              <div className="col-span-2">
                <label className={uiLabelClass}>Nome da Natureza *</label>
                <input
                  type="text"
                  required
                  value={gastoNome}
                  onChange={(e) => setGastoNome(e.target.value)}
                  placeholder="Ex: Hospedagem, Alimentação..."
                  className={uiInputClass}
                />
              </div>
            </div>

            <div>
              <label className={uiLabelClass}>Descrição / Exemplos de Aplicação</label>
              <textarea
                rows={2}
                value={gastoDescricao}
                onChange={(e) => setGastoDescricao(e.target.value)}
                placeholder="Ex: Despesas com refeições durante viagens ou eventos corporativos..."
                className={uiInputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalGastoAberto(false)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button type="submit" className={uiBtnPrimary}>
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Tipo de Gasto</span>
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* ======================================================== */}
      {/* MODAL: TIPO DE DOCUMENTO */}
      {/* ======================================================== */}
      {modalDocAberto && (
        <ModalShell
          title={docEditando ? 'Editar Tipo de Documento' : 'Novo Tipo de Documento'}
          icon={
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#0c8a82] flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          }
          onClose={() => setModalDocAberto(false)}
          maxWidthClass="max-w-md"
        >
          <form onSubmit={handleSalvarDoc} className="space-y-4">
            {erroDoc && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erroDoc}</span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className={uiLabelClass}>Sigla / Código *</label>
                <input
                  type="text"
                  required
                  maxLength={8}
                  value={docCodigo}
                  onChange={(e) => setDocCodigo(e.target.value)}
                  placeholder="NF, Rec, CF"
                  className={`${uiInputClass} font-mono font-bold uppercase`}
                />
              </div>
              <div className="col-span-2">
                <label className={uiLabelClass}>Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={docNome}
                  onChange={(e) => setDocNome(e.target.value)}
                  placeholder="Ex: Nota Fiscal, Recibo Comercial..."
                  className={uiInputClass}
                />
              </div>
            </div>

            <div>
              <label className={uiLabelClass}>Descrição / Instrução de Auditoria</label>
              <textarea
                rows={2}
                value={docDescricao}
                onChange={(e) => setDocDescricao(e.target.value)}
                placeholder="Ex: Nota fiscal eletrônica (NFe, NFCe ou NFSe modelo 55/65)..."
                className={uiInputClass}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalDocAberto(false)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button type="submit" className={uiBtnPrimary}>
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Tipo de Doc</span>
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* ======================================================== */}
      {/* MODAL: CADASTRO / EDIÇÃO DE MODELO DE DESPESA */}
      {/* ======================================================== */}
      {modalModeloAberto && (
        <ModalShell
          title={modeloEditando ? 'Editar Modelo de Despesa' : 'Novo Modelo de Despesa para RDC'}
          subtitle="Defina os valores padrão e os itens preenchidos automaticamente na RDC"
          icon={
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          }
          onClose={() => setModalModeloAberto(false)}
          maxWidthClass="max-w-3xl"
        >
          <form onSubmit={handleSalvarModelo} className="space-y-4">
            {erroModelo && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erroModelo}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className={uiLabelClass}>Nome do Modelo *</label>
                <input
                  type="text"
                  required
                  value={modeloNome}
                  onChange={(e) => setModeloNome(e.target.value)}
                  placeholder="Ex: Viagem Técnica e Auditoria Institucional"
                  className={uiInputClass}
                />
              </div>

              <div>
                <label className={uiLabelClass}>Linha de Gasto *</label>
                <select
                  value={modeloLinhaGasto}
                  onChange={(e) =>
                    setModeloLinhaGasto(e.target.value as 'viagem' | 'corporativa' | 'ambas')
                  }
                  className={uiSelectClass}
                >
                  <option value="viagem">Viagem</option>
                  <option value="corporativa">Corporativa</option>
                  <option value="ambas">Ambas</option>
                </select>
              </div>
            </div>

            <div>
              <label className={uiLabelClass}>Descrição / Finalidade do Modelo</label>
              <input
                type="text"
                value={modeloDescricao}
                onChange={(e) => setModeloDescricao(e.target.value)}
                placeholder="Ex: Padrão para deslocamentos de inspeção predial e visitas técnicas..."
                className={uiInputClass}
              />
            </div>

            <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-[#082760] uppercase tracking-wide block">
                Valores Padrão do Solicitante / Viagem
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Local de Partida Padrão
                  </label>
                  <input
                    type="text"
                    value={modeloLocalPartida}
                    onChange={(e) => setModeloLocalPartida(e.target.value)}
                    placeholder="Ex: Brasília/DF"
                    className={`${uiInputClass} bg-white`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Destino Padrão
                  </label>
                  <input
                    type="text"
                    value={modeloDestino}
                    onChange={(e) => setModeloDestino(e.target.value)}
                    placeholder="Ex: São Paulo/SP"
                    className={`${uiInputClass} bg-white`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Setor / Função Padrão
                  </label>
                  <input
                    type="text"
                    value={modeloSetorFuncao}
                    onChange={(e) => setModeloSetorFuncao(e.target.value)}
                    placeholder="Ex: Auditor de Sistemas"
                    className={`${uiInputClass} bg-white`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Objetivo Padrão
                </label>
                <input
                  type="text"
                  value={modeloObjetivo}
                  onChange={(e) => setModeloObjetivo(e.target.value)}
                  placeholder="Ex: Auditoria técnica e vistoria in loco de infraestrutura predial..."
                  className={`${uiInputClass} bg-white`}
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-[#082760] uppercase tracking-wide block">
                Informações Bancárias e Adiantamento Padrão
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Adiantamento Sugerido (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={modeloAdiantamento}
                    onChange={(e) => setModeloAdiantamento(parseFloat(e.target.value) || 0)}
                    className={`${uiInputClass} bg-white font-mono font-bold`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Banco
                  </label>
                  <input
                    type="text"
                    value={modeloNomeBanco}
                    onChange={(e) => setModeloNomeBanco(e.target.value)}
                    placeholder="Ex: Banco do Brasil"
                    className={`${uiInputClass} bg-white`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Agência
                  </label>
                  <input
                    type="text"
                    value={modeloAgencia}
                    onChange={(e) => setModeloAgencia(e.target.value)}
                    placeholder="Ex: 1820-1"
                    className={`${uiInputClass} bg-white font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Conta
                  </label>
                  <input
                    type="text"
                    value={modeloConta}
                    onChange={(e) => setModeloConta(e.target.value)}
                    placeholder="Ex: 45.890-2"
                    className={`${uiInputClass} bg-white font-mono`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Diretoria Direta (Assinatura Padrão)
                  </label>
                  <input
                    type="text"
                    value={modeloDiretoria}
                    onChange={(e) => setModeloDiretoria(e.target.value)}
                    placeholder="Ex: Carlos Eduardo Silva"
                    className={`${uiInputClass} bg-white`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Contábil / Financeiro (Assinatura Padrão)
                  </label>
                  <input
                    type="text"
                    value={modeloContabil}
                    onChange={(e) => setModeloContabil(e.target.value)}
                    placeholder="Ex: Setor Contábil / Financeiro ABEAS"
                    className={`${uiInputClass} bg-white`}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 border border-slate-200 rounded-xl p-4 bg-white">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-[#082760] uppercase tracking-wide">
                    Itens de Gastos Padrão ({modeloItens.length})
                  </span>
                  <p className="text-[11px] text-slate-500">
                    Estes itens serão preenchidos automaticamente na RDC ao selecionar este modelo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAdicionarItemModelo}
                  className={uiBtnNavy}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Despesa</span>
                </button>
              </div>

              {modeloItens.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  Nenhuma despesa pré-configurada neste modelo. Clique em &ldquo;Adicionar Despesa&rdquo;.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {modeloItens.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200"
                    >
                      <span className="text-[10px] font-mono font-bold text-slate-500 w-5 text-center">
                        {index + 1}
                      </span>

                      <div className="w-full sm:w-36">
                        <input
                          type="date"
                          value={item.data || ''}
                          onChange={(e) =>
                            handleAtualizarItemModelo(item.id, 'data', e.target.value)
                          }
                          className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 outline-none font-mono"
                          title="Data da despesa"
                        />
                      </div>

                      <div className="w-full sm:w-44">
                        <select
                          value={item.tipo_gasto}
                          onChange={(e) =>
                            handleAtualizarItemModelo(
                              item.id,
                              'tipo_gasto',
                              parseInt(e.target.value, 10) || 1
                            )
                          }
                          className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 outline-none"
                        >
                          {tiposGasto.map((tg) => (
                            <option key={tg.id} value={tg.codigo}>
                              {tg.codigo} - {tg.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="w-full sm:w-28">
                        <select
                          value={item.tipo_doc}
                          onChange={(e) =>
                            handleAtualizarItemModelo(item.id, 'tipo_doc', e.target.value)
                          }
                          className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 outline-none uppercase font-mono"
                        >
                          {tiposDoc.map((td) => (
                            <option key={td.id} value={td.codigo}>
                              {td.codigo}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex-1 w-full">
                        <input
                          type="text"
                          value={item.descricao}
                          onChange={(e) =>
                            handleAtualizarItemModelo(item.id, 'descricao', e.target.value)
                          }
                          placeholder="Descrição da despesa..."
                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 outline-none"
                        />
                      </div>

                      <div className="w-full sm:w-28">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.valor}
                          onChange={(e) =>
                            handleAtualizarItemModelo(
                              item.id,
                              'valor',
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-[#082760] font-mono font-bold outline-none text-right"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoverItemModelo(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                        title="Remover Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalModeloAberto(false)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button type="submit" className={uiBtnPrimary}>
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Modelo de Despesa</span>
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* ======================================================== */}
      {/* MODAL: VISUALIZAÇÃO DE DETALHES DO MODELO */}
      {/* ======================================================== */}
      {modeloVisualizando && (
        <ModalShell
          title={`Detalhes do Modelo: ${modeloVisualizando.nome}`}
          icon={
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1366e8] flex items-center justify-center">
              <Info className="w-4 h-4" />
            </div>
          }
          onClose={() => setModeloVisualizando(null)}
          maxWidthClass="max-w-lg"
          footer={
            <button
              type="button"
              onClick={() => setModeloVisualizando(null)}
              className={uiBtnSecondary}
            >
              Fechar
            </button>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="space-y-1">
              <span className="font-semibold text-slate-500">Linha de Gastos:</span>
              <p className="text-[#082760] capitalize font-semibold">
                {modeloVisualizando.linha_gasto}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="font-semibold text-slate-500">Origem:</span>
                <p className="text-[#082760] font-medium">
                  {modeloVisualizando.local_partida_padrao || '—'}
                </p>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Destino:</span>
                <p className="text-[#082760] font-medium">
                  {modeloVisualizando.destino_padrao || '—'}
                </p>
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-500">Objetivo Padrão:</span>
              <p className="text-slate-800">{modeloVisualizando.objetivo_padrao || '—'}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="font-semibold text-slate-500">Adiantamento:</span>
                <p className="text-[#0c8a82] font-bold font-mono tabular-nums">
                  {formatarMoeda(modeloVisualizando.valor_adiantamento_sugerido || 0)}
                </p>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Banco:</span>
                <p className="text-slate-800">
                  {modeloVisualizando.nome_banco_padrao || '—'}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <span className="font-semibold text-[#082760] block mb-2">
                Itens de Despesa ({modeloVisualizando.itens_padrao?.length || 0}):
              </span>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {modeloVisualizando.itens_padrao?.map((it, idx) => (
                  <div
                    key={it.id || idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-[11px]"
                  >
                    <span className="text-slate-800">
                      [{it.tipo_gasto} - {it.tipo_doc}] {it.descricao}
                    </span>
                    <span className="font-mono font-bold text-[#082760] tabular-nums">
                      {formatarMoeda(it.valor)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ModalShell>
      )}

      {/* ======================================================== */}
      {/* MODAL: CONFIRMAÇÃO DE EXCLUSÃO */}
      {/* ======================================================== */}
      {itemExcluindo && (
        <ModalShell
          title="Confirmar Exclusão"
          icon={
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <Trash2 className="w-4 h-4" />
            </div>
          }
          onClose={() => setItemExcluindo(null)}
          maxWidthClass="max-w-sm"
          footer={
            <>
              <button
                type="button"
                onClick={() => setItemExcluindo(null)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={
                  itemExcluindo.tipo === 'gasto'
                    ? confirmarExcluirGasto
                    : itemExcluindo.tipo === 'doc'
                    ? confirmarExcluirDoc
                    : confirmarExcluirModelo
                }
                className={uiBtnDanger}
              >
                Excluir Definitivamente
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-600">
            Tem certeza que deseja excluir o item{' '}
            <strong className="text-[#082760]">{itemExcluindo.titulo}</strong>?
          </p>
        </ModalShell>
      )}

      {/* ======================================================== */}
      {/* MODAL: CONFIRMAÇÃO DE RESTAURAÇÃO */}
      {/* ======================================================== */}
      {modalConfirmReset && (
        <ModalShell
          title={
            modalConfirmReset === 'gastos'
              ? 'Restaurar Tipos de Gastos Padrão?'
              : modalConfirmReset === 'docs'
              ? 'Restaurar Tipos de Documentos Padrão?'
              : modalConfirmReset === 'modelos'
              ? 'Restaurar Modelos de Despesa Padrão?'
              : 'Restaurar Padrão de Fábrica?'
          }
          icon={
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </div>
          }
          onClose={() => setModalConfirmReset(null)}
          maxWidthClass="max-w-sm"
          footer={
            <>
              <button
                type="button"
                onClick={() => setModalConfirmReset(null)}
                className={uiBtnSecondary}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (modalConfirmReset === 'gastos') executarRestaurarPadraoGastos();
                  else if (modalConfirmReset === 'docs') executarRestaurarPadraoDocs();
                  else if (modalConfirmReset === 'modelos') executarRestaurarPadraoModelos();
                  else if (modalConfirmReset === 'fabrica') executarResetFabrica();
                }}
                className={uiBtnNavy}
              >
                Confirmar Restauração
              </button>
            </>
          }
        >
          <p className="text-xs text-slate-600 leading-relaxed">
            {modalConfirmReset === 'gastos' &&
              'Deseja restaurar os 6 Tipos de Gastos originais padrão da RDC (1 Alimentação a 6 Outros gastos)? Itens personalizados serão substituídos.'}
            {modalConfirmReset === 'docs' &&
              'Deseja restaurar os Tipos de Documentos originais (Rec: Recibo, Nf: Nota Fiscal, CF: Cupom Fiscal)?'}
            {modalConfirmReset === 'modelos' &&
              'Deseja restaurar os Modelos de Despesa originais (Viagem Técnica, Despesas Corporativas)?'}
            {modalConfirmReset === 'fabrica' &&
              'ATENÇÃO: Todas as empresas, documentos e configurações serão redefinidos para os valores de demonstração inicial.'}
          </p>
        </ModalShell>
      )}
    </div>
  );
}
