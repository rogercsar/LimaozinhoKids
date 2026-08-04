import { NextResponse } from 'next/server';
import { WhatsAppService } from '@/services/whatsapp/WhatsAppService';

const whatsappService = new WhatsAppService();

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // 60 seconds

export async function POST(request: Request) {
  try {
    const { to, image, caption, instance } = await request.json();

    if (!to || !image) {
      return NextResponse.json(
        { error: 'Número e imagem (base64) são obrigatórios.' },
        { status: 400 }
      );
    }

    const service = instance ? new WhatsAppService(instance) : whatsappService;
    await service.sendMedia(to, image, 'imagem.jpg', caption);

    return NextResponse.json({ 
      success: true, 
      message: 'Imagem enviada com sucesso.' 
    });
  } catch (error: any) {
    console.error('Erro ao enviar imagem WhatsApp:', error);
    return NextResponse.json(
      { error: error.message || 'Falha interna ao enviar imagem.' },
      { status: 500 }
    );
  }
}
