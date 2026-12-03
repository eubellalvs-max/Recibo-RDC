import { NextRequest, NextResponse } from 'next/server';
import { ServerDb } from '@/lib/serverDb';
import { Documento } from '@/lib/types';
import { podeEmitirTipoDocumento, usuarioPodeEmitirEmpresa } from '@/lib/permissions';

export async function GET() {
  try {
    const docs = await ServerDb.getDocumentos();
    return NextResponse.json(docs);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao listar documentos';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const doc = (await req.json()) as Documento;
    if (!doc.id || !doc.numero || !doc.tipo) {
      return NextResponse.json({ error: 'Dados do documento incompletos.' }, { status: 400 });
    }

    const actorId = req.headers.get('x-user-id')?.trim() || doc.usuario_id;
    if (!actorId) {
      return NextResponse.json({ error: 'Usuário emissor não identificado.' }, { status: 401 });
    }

    const actor = await ServerDb.getUsuarioById(actorId);
    if (!actor || actor.status !== 'ativo') {
      return NextResponse.json({ error: 'Usuário inativo ou não autorizado.' }, { status: 403 });
    }

    if (!podeEmitirTipoDocumento(actor, doc.tipo)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para emitir este tipo de documento.' },
        { status: 403 }
      );
    }

    if (doc.tipo !== 'recibo_medico' && !usuarioPodeEmitirEmpresa(actor, doc.empresa_emissora_id)) {
      return NextResponse.json(
        { error: 'Você não possui permissão para emitir documentos por esta empresa.' },
        { status: 403 }
      );
    }

    const salvo = await ServerDb.saveDocumento(doc);
    return NextResponse.json(salvo);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Erro ao salvar documento';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
