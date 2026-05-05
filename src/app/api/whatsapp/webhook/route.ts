import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        
        // Log para debug (você poderá ver isso nos logs do servidor)
        console.log('--- WEBHOOK Z-API RECEBIDO ---');
        console.log('Tipo de evento:', body.type);
        console.log('Dados:', JSON.stringify(body, null, 2));

        // Aqui podemos adicionar lógicas no futuro, como:
        // - Atualizar o status de um pedido quando receber uma mensagem
        // - Responder automaticamente a certas palavras-chave
        // - Salvar o histórico de conversas com clientes

        return NextResponse.json({ success: true, message: 'Webhook recebido com sucesso' });
    } catch (error) {
        console.error('Erro ao processar webhook Z-API:', error);
        return NextResponse.json({ success: false, error: 'Erro interno' }, { status: 500 });
    }
}

// Opcional: Handler para GET (caso o Z-API faça uma verificação de URL)
export async function GET() {
    return NextResponse.json({ status: 'Webhook endpoint is active' });
}
