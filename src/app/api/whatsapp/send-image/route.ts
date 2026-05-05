import { NextResponse } from 'next/server';
import { ZApiService } from '@/services/whatsapp/ZApiService';

const zapiService = new ZApiService();

export const dynamic = 'force-dynamic';
export const maxDuration = 60; // 60 seconds

export async function POST(request: Request) {
  try {
    const { to, image, caption } = await request.json();

    if (!to || !image) {
      return NextResponse.json(
        { error: 'Número e imagem (base64) são obrigatórios.' },
        { status: 400 }
      );
    }

    await zapiService.sendImage(to, image, caption);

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
