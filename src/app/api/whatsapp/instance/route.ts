import { NextResponse } from 'next/server';

const API_URL = process.env.EVOLUTION_API_URL || 'http://localhost:8080';
const API_KEY = process.env.EVOLUTION_API_KEY || '';
const INSTANCE = process.env.EVOLUTION_INSTANCE || 'rendacafe';

const HEADERS = {
  'Content-Type': 'application/json',
  'apikey': API_KEY,
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  try {
    if (action === 'status') {
      // 1. Tenta buscar o status da conexão
      try {
        const res = await fetch(`${API_URL}/instance/connectionState/${INSTANCE}`, { headers: HEADERS });
        if (!res.ok) {
          // Se a instância não existe, o status será 404, indicando necessidade de criar
          return NextResponse.json({ status: 'not_found', state: 'unpaired' });
        }
        
        const data = await res.json();
        // data.instance.state -> "open", "connecting", "close"
        return NextResponse.json({ status: 'success', state: data.instance?.state || 'unpaired' });
      } catch (error) {
        return NextResponse.json({ status: 'error', state: 'disconnected', message: 'API Offline' });
      }
    }

    if (action === 'connect') {
      console.log(`[WhatsApp API] Solicitando conexão para: ${INSTANCE}`);
      
      // 1. Garante que a instância existe
      const createRes = await fetch(`${API_URL}/instance/create`, {
        method: 'POST',
        headers: HEADERS,
        body: JSON.stringify({
          instanceName: INSTANCE,
          qrcode: true,
          integration: "WHATSAPP-BAILEYS"
        })
      });
      
      const createData = await createRes.json().catch(() => ({}));
      console.log(`[WhatsApp API] Resposta create (${createRes.status}):`, createData);

      // 2. Busca o QR Code
      console.log(`[WhatsApp API] Buscando QR Code em: ${API_URL}/instance/connect/${INSTANCE}`);
      const res = await fetch(`${API_URL}/instance/connect/${INSTANCE}`, { headers: HEADERS });
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error(`[WhatsApp API] Erro ao buscar QR Code (${res.status}):`, errorText);
        return NextResponse.json({ error: 'Erro ao gerar QR Code na Evolution API', details: errorText }, { status: res.status });
      }

      const data = await res.json();
      console.log(`[WhatsApp API] Resposta connect:`, { 
        hasBase64: !!data.base64,
        state: data.instance?.state 
      });

      return NextResponse.json(data);
    }

    return NextResponse.json({ error: 'Ação não especificada ou inválida.' }, { status: 400 });

  } catch (error: any) {
    console.error('[WhatsApp API] Erro no /instance:', error);
    return NextResponse.json({ error: 'Erro interno: ' + error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const res = await fetch(`${API_URL}/instance/logout/${INSTANCE}`, { 
      method: 'DELETE',
      headers: HEADERS 
    });
    
    if (res.ok) {
      return NextResponse.json({ success: true, message: 'Desconectado com sucesso' });
    }
    return NextResponse.json({ error: 'Falha ao desconectar' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
