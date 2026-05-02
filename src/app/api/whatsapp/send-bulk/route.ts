import { NextResponse } from 'next/server';
import { WhatsAppService } from '@/services/whatsapp/WhatsAppService';

const whatsappService = new WhatsAppService();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages } = body;

    // 1. Validação de Inputs
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'O campo "messages" é obrigatório e deve ser um array de objetos.' },
        { status: 400 }
      );
    }

    if (messages.length === 0) {
      return NextResponse.json(
        { error: 'O array "messages" não pode estar vazio.' },
        { status: 400 }
      );
    }

    // Valida estrutura básica de cada item
    const hasInvalidItem = messages.some(
      (msg) => !msg.to || typeof msg.to !== 'string' || !msg.message || typeof msg.message !== 'string'
    );

    if (hasInvalidItem) {
      return NextResponse.json(
        { error: 'Todos os objetos no array "messages" devem conter as propriedades "to" (string) e "message" (string).' },
        { status: 400 }
      );
    }

    // 2. Chama o Service para envio em lote
    console.log(`[API /send-bulk] Recebida requisição para envio em massa de ${messages.length} mensagens`);
    
    await whatsappService.sendBulkMessages(messages);

    return NextResponse.json(
      { 
        success: true, 
        message: 'Lote processado.', 
        note: 'As mensagens foram encaminhadas para a Evolution API.' 
      },
      { status: 200 }
    );
    
  } catch (error: any) {
    console.error('❌ [API /send-bulk] Erro ao processar lote:', error.message || error);
    return NextResponse.json(
      { error: error.message || 'Erro interno do servidor ao processar o envio em massa.' },
      { status: 500 }
    );
  }
}
