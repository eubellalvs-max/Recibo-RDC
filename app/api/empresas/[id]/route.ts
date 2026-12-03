import { NextRequest, NextResponse } from 'next/server';
import { ServerDb } from '@/lib/serverDb';
import { Empresa } from '@/lib/types';
import { podeAcessarCadastroEmpresas, usuarioPodeGerenciarEmpresa } from '@/lib/permissions';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actorId = req.headers.get('x-user-id');
    if (!actorId) {
      return NextResponse.json({ error: 'Usuário não autenticado.' }, { status: 401 });
    }
    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo' || !podeAcessarCadastroEmpresas(actor)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para alterar empresas.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!usuarioPodeGerenciarEmpresa(actor, id)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para alterar esta empresa.' },
        { status: 403 }
      );
    }

    const emp = (await req.json()) as Empresa;
    emp.id = id;

    const salva = await ServerDb.saveEmpresa(emp);
    return NextResponse.json(salva);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao atualizar empresa';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actorId = req.headers.get('x-user-id');
    if (!actorId) {
      return NextResponse.json({ error: 'Usuário não autenticado.' }, { status: 401 });
    }
    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo' || !podeAcessarCadastroEmpresas(actor)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para excluir ou inativar empresas.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    if (!usuarioPodeGerenciarEmpresa(actor, id)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para excluir ou inativar esta empresa.' },
        { status: 403 }
      );
    }

    const ok = await ServerDb.deleteEmpresa(id);
    return NextResponse.json({ success: ok });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao inativar empresa';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
