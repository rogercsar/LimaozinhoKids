import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { WhatsAppService } from '@/services/whatsapp/WhatsAppService';

const whatsappService = new WhatsAppService();

// Chave de segurança simples para evitar chamadas maliciosas
const CRON_SECRET = process.env.CRON_SECRET || 'renda_cafe_secret_123';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get('key');

  if (key !== CRON_SECRET) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    // 1. Pegar dia e mês atual
    const today = new Date();
    const day = today.getDate().toString().padStart(2, '0');
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const todayMD = `${month}-${day}`; // Formato MM-DD

    console.log(`[Birthday Cron] Iniciando checagem para ${todayMD}`);

    // 2. Buscar clientes que fazem aniversário hoje
    // No Postgres, podemos extrair o mês e dia da data
    const { data: customers, error } = await supabase
      .from('customers')
      .select('id, name, whatsapp, birth_date')
      .not('birth_date', 'is', null);

    if (error) throw error;

    const birthdayPeople = (customers as any[]).filter((c: any) => {
      if (!c.birth_date) return false;
      const bDate = new Date(c.birth_date);
      const bDay = (bDate.getUTCDate()).toString().padStart(2, '0');
      const bMonth = (bDate.getUTCMonth() + 1).toString().padStart(2, '0');
      return `${bMonth}-${bDay}` === todayMD;
    });

    console.log(`[Birthday Cron] Encontrados ${birthdayPeople.length} aniversariantes.`);

    // 3. Enviar as mensagens
    const results = [];
    for (const person of birthdayPeople) {
      if (!person.whatsapp) continue;

      const firstName = person.name.split(' ')[0];
      const message = `Olá *${firstName}*! 🥳\n\nToda a equipe da *Renda Café* passa por aqui para te desejar um *Feliz Aniversário!* 🎂☕\n\nQue seu dia seja repleto de alegrias e momentos especiais. Como presente, você ganhou um café por nossa conta na sua próxima visita! 🎁\n\nTenha um dia maravilhoso! ✨`;

      try {
        await whatsappService.sendMessage(person.whatsapp, message);
        results.push({ name: person.name, status: 'success' });
      } catch (err: any) {
        results.push({ name: person.name, status: 'error', error: err.message });
      }
    }

    return NextResponse.json({
      processed: birthdayPeople.length,
      results
    });

  } catch (error: any) {
    console.error('[Birthday Cron] Erro:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
