import { NextResponse } from 'next/server';
import { ZApiService } from '@/services/whatsapp/ZApiService';

const zapiService = new ZApiService();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { to, message } = body;

    // 1. Validação de Inputs
    if (!to || typeof to !== 'string') {
      return NextResponse.json(
        { error: 'O campo "to" é obrigatório e deve ser uma string com o número do telefone.' },
        { status: 400 }
      );
    }

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: 'O campo "message" é obrigatório e deve ser uma string contendo o texto.' },
        { status: 400 }
      );
    }

    // 2. Chama o Service (que já sanitiza o número internamente)
    console.log(`[API /send] Recebida requisição para enviar mensagem a ${to}`);
    await zapiService.sendMessage(to, message);

    return NextResponse.json(
      { success: true, message: 'Mensagem enviada com sucesso.' },
      { status: 200 }
    );
    
  } catch (error: any) {
    console.error('❌ [API /send] Erro ao processar envio:', error.message || error);
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor ao processar o envio.' },
      { status: 500 }
    );
  }
}
