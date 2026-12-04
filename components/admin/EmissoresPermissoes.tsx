'use client';

import React, { useState } from 'react';
import { Usuario } from '@/lib/types';
import { StorageService } from '@/lib/storage';
import { mascaraCnpj } from '@/lib/masks';
import { Shield, Check, Save, UserCheck, Building2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SurfaceCard } from '@/components/ui/SurfaceCard';
import { uiBtnPrimary } from '@/components/ui/FormPrimitives';

export function EmissoresPermissoes() {
  const [usuarios, setUsuarios] = useState<Usuario[]>(() =>
    StorageService.getUsuarios().filter((u) => u.perfil === 'emissor')
  );
  const empresasEmissoras = StorageService.getEmpresas().filter(
    (e) => e.tipo === 'emissora' || e.tipo === 'ambas'
  );

  const [usuarioSelecionadoId, setUsuarioSelecionadoId] = useState<string>(
    usuarios[0]?.id || ''
  );
  const [empresasPermitidas, setEmpresasPermitidas] = useState<string[]>(() => {
    const u = usuarios.find((item) => item.id === usuarios[0]?.id);
    return u?.empresas_permitidas || [];
  });
  const [todasLiberadas, setTodasLiberadas] = useState<boolean>(() => {
    const u = usuarios.find((item) => item.id === usuarios[0]?.id);
    return !u?.empresas_permitidas || u.empresas_permitidas.length === 0;
  });

  const [sucesso, setSucesso] = useState(false);

  const handleSelectUsuario = (id: string) => {
    setUsuarioSelecionadoId(id);
    setSucesso(false);
    const u = usuarios.find((item) => item.id === id);
    if (u) {
      if (!u.empresas_permitidas || u.empresas_permitidas.length === 0) {
        setTodasLiberadas(true);
        setEmpresasPermitidas([]);
      } else {
        setTodasLiberadas(false);
        setEmpresasPermitidas(u.empresas_permitidas);
      }
    }
  };

  const handleToggleEmpresa = (empresaId: string) => {
    setSucesso(false);
    if (todasLiberadas) {
      const todas = empresasEmissoras.map((e) => e.id).filter((id) => id !== empresaId);
      setTodasLiberadas(false);
      setEmpresasPermitidas(todas);
      return;
    }

    if (empresasPermitidas.includes(empresaId)) {
      setEmpresasPermitidas(empresasPermitidas.filter((id) => id !== empresaId));
    } else {
      setEmpresasPermitidas([...empresasPermitidas, empresaId]);
    }
  };

  const handleSalvar = () => {
    const u = usuarios.find((item) => item.id === usuarioSelecionadoId);
    if (!u) return;

    const listaFinal = todasLiberadas ? [] : empresasPermitidas;
    StorageService.saveUsuario({
      ...u,
      empresas_permitidas: listaFinal,
    });

    setUsuarios(StorageService.getUsuarios().filter((user) => user.perfil === 'emissor'));
    setSucesso(true);
    setTimeout(() => setSucesso(false), 3000);
  };

  const usuarioAtual = usuarios.find((u) => u.id === usuarioSelecionadoId);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
      <PageHeader
        title="Permissões de Emissores"
        subtitle="Controle de quais empresas cada emissor tem autorização para emitir documentos"
        icon={Shield}
        iconTone="navy"
      />

      {sucesso && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">Permissões atualizadas com sucesso!</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Coluna 1: Lista de Emissores */}
        <SurfaceCard title="Selecione o Emissor" icon={UserCheck} noPadding>
          <div className="p-3 space-y-1.5">
            {usuarios.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">Nenhum emissor cadastrado.</p>
            ) : (
              usuarios.map((u) => {
                const isSelected = u.id === usuarioSelecionadoId;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectUsuario(u.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl text-xs transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#082760] text-white font-semibold shadow-sm'
                        : 'hover:bg-slate-100/80 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate">{u.nome}</div>
                      <div
                        className={`text-[10px] font-mono mt-0.5 truncate ${
                          isSelected ? 'text-blue-200' : 'text-slate-400'
                        }`}
                      >
                        {u.login}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </SurfaceCard>

        {/* Coluna 2 e 3: Empresas Autorizadas */}
        <div className="md:col-span-2">
          <SurfaceCard
            title="Empresas Autorizadas para Emissão"
            subtitle={
              usuarioAtual
                ? `Defina as empresas para as quais ${usuarioAtual.nome} pode emitir documentos.`
                : undefined
            }
            icon={Building2}
            headerAction={
              <button
                type="button"
                onClick={handleSalvar}
                disabled={!usuarioAtual}
                className={uiBtnPrimary}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Permissões</span>
              </button>
            }
          >
            <div className="space-y-5">
              {/* Opção Todas Liberadas */}
              <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-200/70">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={todasLiberadas}
                    onChange={(e) => {
                      setTodasLiberadas(e.target.checked);
                      if (e.target.checked) {
                        setEmpresasPermitidas([]);
                      }
                    }}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#1366e8] focus:ring-[#1366e8]"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#082760]">
                      Liberar todas as empresas emissoras atuais e futuras
                    </span>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Quando marcado, o usuário poderá emitir em nome de qualquer empresa cadastrada.
                    </p>
                  </div>
                </label>
              </div>

              {/* Lista de Seleção Manual */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-700">
                  Ou selecione as empresas autorizadas individualmente:
                </div>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden max-h-96 overflow-y-auto">
                  {empresasEmissoras.map((emp) => {
                    const isChecked = todasLiberadas || empresasPermitidas.includes(emp.id);

                    return (
                      <div
                        key={emp.id}
                        onClick={() => handleToggleEmpresa(emp.id)}
                        className={`px-4 py-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-blue-50/50 hover:bg-blue-50/80'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <div className="text-xs font-semibold text-[#082760] truncate">
                            {emp.razao_social}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span className="font-mono">{mascaraCnpj(emp.cnpj)}</span>
                            <span>·</span>
                            <span>
                              {emp.cidade}/{emp.uf}
                            </span>
                          </div>
                        </div>

                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="w-4 h-4 rounded border-slate-300 text-[#1366e8] pointer-events-none shrink-0"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
