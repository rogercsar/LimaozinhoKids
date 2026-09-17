import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { WhatsAppService } from '@/services/whatsapp/WhatsAppService';

const whatsappService = new WhatsAppService();
const CRON_SECRET = process.env.CRON_SECRET || 'renda_cafe_secret_123';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (key !== CRON_SECRET) {
        return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    try {
        console.log('[Admin Notification Cron] Iniciando processamento...');

        // 1. Buscar dados do Z-API (para saber quem é o admin/destinatário)
        const { data: config } = await supabase
            .from('company_themes')
            .select('zapi_recipient')
            .eq('id', '00000000-0000-0000-0000-000000000001')
            .single();

        const adminPhone = config?.zapi_recipient;
        if (!adminPhone) throw new Error('Telefone do admin não configurado nas configurações de WhatsApp.');

        // 2. Checar Estoque Zerado (== 0 unidades)
        const { data: lowStockProducts } = await supabase
            .from('products')
            .select('name, stock_quantity, size, color')
            .eq('stock_quantity', 0)
            .order('name', { ascending: true });

        // 3. Checar Aniversariantes do Dia
        const today = new Date();
        const todayMD = `${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
        
        const { data: allCustomers } = await supabase.from('customers').select('id, name, birth_date');
        const birthdayCustomers = allCustomers?.filter((c: any) => {
            if (!c.birth_date) return false;
            const bDate = new Date(c.birth_date);
            const bMD = `${(bDate.getUTCMonth() + 1).toString().padStart(2, '0')}-${bDate.getUTCDate().toString().padStart(2, '0')}`;
            return bMD === todayMD;
        }) || [];

        // 4. Checar Clientes Inativos (há mais de 90 dias sem comprar)
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        
        // Buscamos as vendas dos últimos 90 dias
        const { data: recentSales } = await supabase
            .from('sales')
            .select('customer_id')
            .gte('created_at', ninetyDaysAgo.toISOString());
        
        const activeCustomerIds = new Set(recentSales?.map((s: any) => s.customer_id).filter(Boolean));
        
        // Clientes que têm pelo menos uma venda (para não pegar clientes novos sem compra)
        // mas que NÃO estão no activeCustomerIds
        const { data: customersWithSales } = await supabase.from('sales').select('customer_id');
        const totalCustomersWithSalesIds = new Set(customersWithSales?.map((s: any) => s.customer_id).filter(Boolean));
        
        const inactiveCustomers = allCustomers?.filter((c: any) => 
            totalCustomersWithSalesIds.has(c.id) && !activeCustomerIds.has(c.id)
        ) || [];

        // 5. Montar a Mensagem
        let message = `📊 *RESUMO DIÁRIO - LIMÃOZINHO KIDS* 🍋\n\n`;

        // Seção Aniversários
        message += `🥳 *Aniversariantes de Hoje:*\n`;
        if (birthdayCustomers.length > 0) {
            birthdayCustomers.forEach((c: any) => {
                message += `• ${c.name}\n`;
            });
        } else {
            message += `_Nenhum aniversariante hoje._\n`;
        }

        // Seção Estoque
        message += `\n⚠️ *Itens Fora de Estoque (Zerados):*\n`;
        if (lowStockProducts && lowStockProducts.length > 0) {
            lowStockProducts.slice(0, 10).forEach((p: any) => {
                message += `• ${p.name} (${p.size}/${p.color}): *${p.stock_quantity} un*\n`;
            });
            if (lowStockProducts.length > 10) message += `_...e mais ${lowStockProducts.length - 10} itens._\n`;
        } else {
            message += `✅ _Estoque em dia!_\n`;
        }

        // Seção Inativos
        message += `\n📉 *Clientes Inativos (+90 dias):*\n`;
        if (inactiveCustomers.length > 0) {
            message += `Existem *${inactiveCustomers.length}* clientes que não compram há mais de 3 meses. Que tal uma promoção hoje?\n`;
        } else {
            message += `_Todos os seus clientes compraram recentemente!_ 👏\n`;
        }

        message += `\n_Tenha um ótimo dia de vendas!_ 🚀`;

        // 6. Enviar para o Admin
        await whatsappService.sendMessage(adminPhone, message);

        return NextResponse.json({
            success: true,
            birthdayCount: birthdayCustomers.length,
            lowStockCount: lowStockProducts?.length || 0,
            inactiveCount: inactiveCustomers.length
        });

    } catch (error: any) {
        console.error('[Admin Notification Cron] Erro:', error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
