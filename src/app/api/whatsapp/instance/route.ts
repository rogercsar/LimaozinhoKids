import { NextResponse } from 'next/server';

const API_URL = (process.env.EVOLUTION_API_URL || 'https://apiwhats.kodeisistemas.com.br').replace(/\/$/, '');
const API_KEY = process.env.EVOLUTION_API_KEY || 'PYMFhnH0raWYgGuvcBP80FSU8vbtBGh8KaJNG5JAGlVbZ92';
const DEFAULT_INSTANCE = process.env.EVOLUTION_INSTANCE || 'rendacafe_1';

const HEADERS = {
  'Content-Type': 'application/json',
  'apikey': API_KEY,
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const instance = searchParams.get('instance') || DEFAULT_INSTANCE;

  try {
    if (action === 'status') {
      try {
        const res = await fetch(`${API_URL}/instance/connectionState/${instance}`, { headers: HEADERS });
        if (!res.ok) {
          return NextResponse.json({ status: 'not_found', state: 'unpaired', instance });
        }
        
        const data = await res.json();
        return NextResponse.json({ 
          status: 'success', 
          state: data.instance?.state || 'unpaired', 
          instance,
          ownerJid: data.instance?.ownerJid || data.owner || null,
          profileName: data.instance?.profileName || null
        });
      } catch (error) {
        return NextResponse.json({ status: 'error', state: 'disconnected', instance, message: 'API Offline' });
      }
    }

    if (action === 'connect') {
      console.log(`[WhatsApp API] Solicitando conexão para: ${instance}`);
      
      const createRes = await fetch(`${API_URL}/instance/create`, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          instanceName: instance,
          qrcode: true,
          integration: "WHATSAPP-BAILEYS"
        })
      });
      
      const createData = await createRes.json().catch(() => ({}));
      console.log(`[WhatsApp API] Resposta create (${createRes.status}):`, createData);

      const res = await fetch(`${API_URL}/instance/connect/${instance}`, { headers: HEADERS });
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error(`[WhatsApp API] Erro ao buscar QR Code (${res.status}):`, errorText);
        return NextResponse.json({ error: 'Erro ao gerar QR Code na Evolution API', details: errorText }, { status: res.status });
      }

      const data = await res.json();
      return NextResponse.json({ ...data, instance });
    }

    return NextResponse.json({ error: 'Ação não especificada ou inválida.' }, { status: 400 });

  } catch (error: any) {
    console.error('[WhatsApp API] Erro no /instance:', error);
    return NextResponse.json({ error: 'Erro interno: ' + error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const instance = searchParams.get('instance') || DEFAULT_INSTANCE;

  try {
    const res = await fetch(`${API_URL}/instance/logout/${instance}`, { 
      method: 'DELETE',
      headers: HEADERS 
    });
    
    if (res.ok) {
      return NextResponse.json({ success: true, message: 'Desconectado com sucesso', instance });
    }
    return NextResponse.json({ error: 'Falha ao desconectar' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
