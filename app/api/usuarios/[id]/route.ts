import { NextRequest, NextResponse } from 'next/server';
import { ServerDb } from '@/lib/serverDb';
import { Usuario } from '@/lib/types';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actorId = req.headers.get('x-user-id')?.trim();
    if (!actorId) {
      return NextResponse.json(
        { error: 'Autenticação obrigatória para atualizar usuários e permissões.' },
        { status: 401 }
      );
    }

    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo' || actor.perfil !== 'admin') {
      return NextResponse.json(
        { error: 'Apenas administradores ativos podem alterar usuários ou permissões.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const usr = (await req.json()) as Usuario;
    usr.id = id;

    const salvo = await ServerDb.saveUsuario(usr);
    return NextResponse.json(salvo);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao atualizar usuário';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actorId = req.headers.get('x-user-id')?.trim();
    if (!actorId) {
      return NextResponse.json(
        { error: 'Autenticação obrigatória para excluir usuários.' },
        { status: 401 }
      );
    }

    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo' || actor.perfil !== 'admin') {
      return NextResponse.json(
        { error: 'Apenas administradores ativos podem excluir usuários.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const ok = await ServerDb.deleteUsuario(id);
    return NextResponse.json({ success: ok, id });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao excluir usuário';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
