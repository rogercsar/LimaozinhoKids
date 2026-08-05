import { NextResponse } from 'next/server';
import { WhatsAppService } from '@/services/whatsapp/WhatsAppService';

export const dynamic = 'force-dynamic';

const whatsappService = new WhatsAppService();

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const number = searchParams.get('number');

  if (!number) {
    return NextResponse.json({ error: 'O número é obrigatório' }, { status: 400 });
  }

  try {
    const url = await whatsappService.getProfilePictureUrl(number);
    return NextResponse.json({ profilePictureUrl: url });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
