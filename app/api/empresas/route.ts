import { NextRequest, NextResponse } from 'next/server';
import { ServerDb } from '@/lib/serverDb';
import { Empresa } from '@/lib/types';
import { podeAcessarCadastroEmpresas, usuarioPodeGerenciarEmpresa } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  try {
    const actorId = req.headers.get('x-user-id');
    if (!actorId) {
      return NextResponse.json({ error: 'Usuário não autenticado.' }, { status: 401 });
    }
    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo' || !podeAcessarCadastroEmpresas(actor)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para acessar o Cadastro de Empresas.' },
        { status: 403 }
      );
    }
    const empresas = await ServerDb.getEmpresas();
    const filtradas = empresas.filter((e) => usuarioPodeGerenciarEmpresa(actor, e.id));
    return NextResponse.json(filtradas);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao listar empresas';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const actorId = req.headers.get('x-user-id');
    if (!actorId) {
      return NextResponse.json({ error: 'Usuário não autenticado.' }, { status: 401 });
    }
    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo' || !podeAcessarCadastroEmpresas(actor)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para acessar ou salvar no Cadastro de Empresas.' },
        { status: 403 }
      );
    }

    const emp = (await req.json()) as Empresa;
    if (!emp.id || !emp.razao_social || !emp.cnpj) {
      return NextResponse.json({ error: 'Dados da empresa incompletos.' }, { status: 400 });
    }

    const existentes = await ServerDb.getEmpresas();
    const jaExiste = existentes.some((e) => e.id === emp.id);
    if (jaExiste && !usuarioPodeGerenciarEmpresa(actor, emp.id)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para alterar esta empresa.' },
        { status: 403 }
      );
    }

    const salva = await ServerDb.saveEmpresa(emp);

    if (
      !jaExiste &&
      actor.perfil !== 'admin' &&
      Array.isArray(actor.empresas_permitidas) &&
      actor.empresas_permitidas.length > 0 &&
      !actor.empresas_permitidas.includes(salva.id)
    ) {
      await ServerDb.saveUsuario({
        ...actor,
        empresas_permitidas: [...actor.empresas_permitidas, salva.id],
      });
    }

    return NextResponse.json(salva);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao salvar empresa';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
