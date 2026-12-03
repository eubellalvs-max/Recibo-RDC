import { NextRequest, NextResponse } from 'next/server';
import { ServerDb } from '@/lib/serverDb';
import { SistemaConfig } from '@/lib/types';

export async function GET() {
  try {
    const config = await ServerDb.getConfig();
    return NextResponse.json(config);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao obter configurações';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const cfg = (await req.json()) as SistemaConfig;
    const actorId = req.headers.get('x-user-id')?.trim();
    const actor = actorId ? await ServerDb.getUsuarioById(actorId) : null;
    const isAdmin = !!actor && actor.status === 'ativo' && actor.perfil === 'admin';

    if (!isAdmin) {
      const atual = await ServerDb.getConfig();
      cfg.permissoes_usuarios = atual.permissoes_usuarios;
    }

    const salva = await ServerDb.saveConfig(cfg);
    return NextResponse.json(salva);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao atualizar configurações';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
