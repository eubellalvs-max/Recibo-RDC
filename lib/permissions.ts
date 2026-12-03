import { TipoDocumento, UserPermissions, Usuario } from './types';

export const DEFAULT_EMISSOR_PERMISSIONS: UserPermissions = {
  emitir_recibo_medico: true,
  emitir_recibo_comum: true,
  emitir_rdc: true,
  acessar_relatorio_financeiro_geral: false,
  acessar_cadastro_empresas: true,
};

export const ADMIN_PERMISSIONS: UserPermissions = {
  emitir_recibo_medico: true,
  emitir_recibo_comum: true,
  emitir_rdc: true,
  acessar_relatorio_financeiro_geral: true,
  acessar_cadastro_empresas: true,
};

export const NO_PERMISSIONS: UserPermissions = {
  emitir_recibo_medico: false,
  emitir_recibo_comum: false,
  emitir_rdc: false,
  acessar_relatorio_financeiro_geral: false,
  acessar_cadastro_empresas: false,
};

export function normalizarPermissoes(
  permissoes?: Partial<UserPermissions> | null,
  perfil: Usuario['perfil'] = 'emissor'
): UserPermissions {
  if (perfil === 'admin') {
    return { ...ADMIN_PERMISSIONS };
  }
  return {
    emitir_recibo_medico:
      typeof permissoes?.emitir_recibo_medico === 'boolean'
        ? permissoes.emitir_recibo_medico
        : DEFAULT_EMISSOR_PERMISSIONS.emitir_recibo_medico,
    emitir_recibo_comum:
      typeof permissoes?.emitir_recibo_comum === 'boolean'
        ? permissoes.emitir_recibo_comum
        : DEFAULT_EMISSOR_PERMISSIONS.emitir_recibo_comum,
    emitir_rdc:
      typeof permissoes?.emitir_rdc === 'boolean'
        ? permissoes.emitir_rdc
        : DEFAULT_EMISSOR_PERMISSIONS.emitir_rdc,
    acessar_relatorio_financeiro_geral:
      typeof permissoes?.acessar_relatorio_financeiro_geral === 'boolean'
        ? permissoes.acessar_relatorio_financeiro_geral
        : DEFAULT_EMISSOR_PERMISSIONS.acessar_relatorio_financeiro_geral,
    acessar_cadastro_empresas:
      typeof permissoes?.acessar_cadastro_empresas === 'boolean'
        ? permissoes.acessar_cadastro_empresas
        : DEFAULT_EMISSOR_PERMISSIONS.acessar_cadastro_empresas,
  };
}

export function getUsuarioPermissoes(user?: Usuario | null): UserPermissions {
  if (!user || user.status !== 'ativo') {
    return { ...NO_PERMISSIONS };
  }
  return normalizarPermissoes(user.permissoes, user.perfil);
}

export function podeEmitirReciboMedico(user?: Usuario | null): boolean {
  return getUsuarioPermissoes(user).emitir_recibo_medico;
}

export function podeEmitirReciboComum(user?: Usuario | null): boolean {
  return getUsuarioPermissoes(user).emitir_recibo_comum;
}

export function podeEmitirRdc(user?: Usuario | null): boolean {
  return getUsuarioPermissoes(user).emitir_rdc;
}

export function podeEmitirTipoDocumento(
  user: Usuario | null | undefined,
  tipo: TipoDocumento
): boolean {
  if (tipo === 'recibo_medico') return podeEmitirReciboMedico(user);
  if (tipo === 'recibo') return podeEmitirReciboComum(user);
  if (tipo === 'rdc') return podeEmitirRdc(user);
  return false;
}

export function podeAcessarRelatorioGeral(user?: Usuario | null): boolean {
  return getUsuarioPermissoes(user).acessar_relatorio_financeiro_geral;
}

export function podeAcessarCadastroEmpresas(user?: Usuario | null): boolean {
  return getUsuarioPermissoes(user).acessar_cadastro_empresas;
}

const ADMIN_ONLY_TABS = new Set(['usuarios', 'emissores', 'configuracoes', 'documentos']);
const VALID_TABS = new Set([
  'dashboard',
  'recibos-medicos',
  'relatorio-financeiro',
  'relatorio-financeiro-geral',
  'empresas',
  'empresas-consulta',
  'meus-documentos',
  'usuarios',
  'emissores',
  'documentos',
  'configuracoes',
]);

export function podeAcessarTab(user: Usuario | null | undefined, tab: string): boolean {
  if (!user || user.status !== 'ativo') return false;
  if (!VALID_TABS.has(tab)) return false;

  if (user.perfil === 'admin') {
    return true;
  }

  if (ADMIN_ONLY_TABS.has(tab)) {
    return false;
  }

  if (tab === 'recibos-medicos') {
    return podeEmitirReciboMedico(user);
  }

  if (tab === 'relatorio-financeiro-geral') {
    return podeAcessarRelatorioGeral(user);
  }

  if (tab === 'empresas' || tab === 'empresas-consulta') {
    return podeAcessarCadastroEmpresas(user);
  }

  return true;
}

export function usuarioPodeEmitirEmpresa(
  user: Usuario | null | undefined,
  empresaId?: string
): boolean {
  if (!user || user.status !== 'ativo') return false;
  if (user.perfil === 'admin') return true;
  if (!empresaId) return false;
  if (!user.empresas_permitidas || user.empresas_permitidas.length === 0) {
    return true;
  }
  return user.empresas_permitidas.includes(empresaId);
}

export function usuarioPodeGerenciarEmpresa(
  user: Usuario | null | undefined,
  empresaId?: string
): boolean {
  if (!podeAcessarCadastroEmpresas(user) || !user) return false;
  if (user.perfil === 'admin') return true;
  if (!empresaId) return false;
  if (!user.empresas_permitidas || user.empresas_permitidas.length === 0) {
    return true;
  }
  return user.empresas_permitidas.includes(empresaId) || user.empresa_id === empresaId;
}
