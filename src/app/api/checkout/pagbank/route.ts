import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { PagBankService } from '@/services/payment/pagbank';
import { sendZApiMessage } from '@/lib/zapi';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { items, customer, payment_method_type = 'pix', redirect_url } = body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'Carrinho vazio ou inválido.' }, { status: 400 });
        }

        if (!customer?.name || !customer?.phone) {
            return NextResponse.json({ error: 'Nome e telefone do cliente são obrigatórios.' }, { status: 400 });
        }

        // 1. Calcular totais
        const totalAmount = items.reduce((acc: number, item: any) => {
            const qty = Number(item.quantity || item.cartQuantity || 1);
            const price = Number(item.sale_price || item.price || 0);
            return acc + (qty * price);
        }, 0);

        if (totalAmount <= 0) {
            return NextResponse.json({ error: 'Valor total do pedido inválido.' }, { status: 400 });
        }

        // 2. Buscar configurações do PagBank no banco de dados
        const { data: paymentConfig } = await supabase
            .from('payment_settings')
            .select('*')
            .limit(1)
            .maybeSingle();

        const cleanToken = paymentConfig?.api_token?.trim();
        const isSandbox = Boolean(paymentConfig?.sandbox);

        // Se não houver token configurado pelo lojista, avisar com elegância
        if (!cleanToken) {
            return NextResponse.json({
                success: false,
                error: 'O checkout online do PagBank ainda está sendo configurado pelo lojista. Por favor, conclua seu pedido pelo WhatsApp!',
                fallback_to_whatsapp: true
            }, { status: 422 });
        }

        const pagbank = new PagBankService(cleanToken, isSandbox);

        // Formatar cliente para a API do PagBank
        const cleanCpf = (customer.cpf || '').replace(/\D/g, '');
        const cleanPhone = (customer.phone || '').replace(/\D/g, '');
        const areaCode = cleanPhone.length >= 10 ? cleanPhone.slice(-11, -9) : '65';
        const phoneNumber = cleanPhone.length >= 10 ? cleanPhone.slice(-9) : cleanPhone || '999999999';

        const pagBankCustomer = {
            name: customer.name.trim(),
            email: customer.email?.trim() || `${cleanCpf || 'cliente'}@limaozinhokids.com.br`,
            tax_id: cleanCpf.length === 11 ? cleanCpf : undefined,
            phones: [
                {
                    country: '55',
                    area: areaCode,
                    number: phoneNumber,
                    type: 'MOBILE'
                }
            ]
        };

        const pagBankItems = items.map((item: any, index: number) => {
            const qty = Number(item.quantity || item.cartQuantity || 1);
            const priceInCents = Math.round(Number(item.sale_price || item.price || 0) * 100);
            return {
                reference_id: String(item.id || `item-${index + 1}`),
                name: String(item.name || 'Produto Limãozinho Kids').slice(0, 60),
                quantity: qty,
                unit_amount: priceInCents
            };
        });

        const referenceId = `LK-${Date.now().toString().slice(-6)}`;

        // 3. Executar chamada ao PagBank
        let pagBankResult: any = null;
        let qrCodeText = '';
        let qrCodeUrl = '';
        let checkoutPayUrl = '';

        if (payment_method_type === 'pix') {
            pagBankResult = await pagbank.createPixOrder({
                reference_id: referenceId,
                customer: pagBankCustomer,
                items: pagBankItems
            });

            const qrCodeObj = pagBankResult?.qr_codes?.[0];
            qrCodeText = qrCodeObj?.text || '';
            const pngLink = qrCodeObj?.links?.find((l: any) => l.media === 'image/png' || l.type === 'image/png' || l.rel?.includes('QRCODE'));
            qrCodeUrl = pngLink?.href || '';
            // Cartão de Crédito / Checkout Geral
            // Regra: "De 100 acima divide em até 2x sem juros, acima de 2x é com juros"
            const installmentsFree = totalAmount >= 100 ? 2 : 1;

            pagBankResult = await pagbank.createCheckoutSession({
                reference_id: referenceId,
                customer: pagBankCustomer,
                items: pagBankItems,
                redirect_url: redirect_url || undefined,
                installments_max: paymentConfig?.installments_max || 12,
                installments_free: installmentsFree
            });

            const payLink = pagBankResult?.links?.find((l: any) => l.rel === 'PAY' || l.rel === 'pay');
            checkoutPayUrl = payLink?.href || '';
        }

        // 4. Gravar Venda no Supabase (status pending)
        const { data: saleData } = await supabase
            .from('sales')
            .insert([
                {
                    total_amount: totalAmount,
                    payment_method: 'pagbank_online',
                    status: 'pending',
                    notes: `Pedido Online PagBank (${payment_method_type.toUpperCase()}) | Ref: ${referenceId} | Entrega: ${customer.delivery_type || 'Retirada'} | Endereço: ${customer.address || 'Balcão/Loja'}`,
                    payment_details: {
                        provider: 'pagbank',
                        reference_id: referenceId,
                        pagbank_id: pagBankResult?.id,
                        payment_method_type,
                        customer_name: customer.name,
                        customer_phone: customer.phone,
                        customer_cpf: customer.cpf || null,
                        delivery_type: customer.delivery_type || 'Retirada',
                        delivery_address: customer.address || null
                    }
                }
            ])
            .select()
            .single();

        // 5. Gravar Itens da Venda
        if (saleData?.id) {
            const saleItemsPayload = items.map((item: any) => ({
                sale_id: saleData.id,
                product_id: item.id && item.id.length === 36 ? item.id : null,
                quantity: Number(item.quantity || item.cartQuantity || 1),
                unit_price: Number(item.sale_price || item.price || 0)
            }));

            await supabase.from('sale_items').insert(saleItemsPayload);
        }

        // 6. Notificar no Painel do Administrador (Sino de Notificações)
        try {
            await supabase.from('notifications').insert([{
                title: 'Novo Pedido Online! 🛒',
                message: `Cliente "${customer.name}" realizou um pedido de R$ ${totalAmount.toFixed(2)} (${payment_method_type.toUpperCase()}). Ref: ${referenceId}`,
                type: 'online_order',
                is_read: false
            }]);
        } catch (notifErr) {
            console.warn('Erro ao registrar notificação no painel:', notifErr);
        }

        // 7. Notificar Administrador da Loja no WhatsApp em background
        try {
            const itemsSummary = items.map((p: any) => 
                `• ${p.quantity || p.cartQuantity || 1}x ${p.name} (R$ ${Number(p.sale_price).toFixed(2)})`
            ).join('\n');

            const adminMsg = `🛒 *NOVO PEDIDO ONLINE VIA PAGBANK!* 🍋\n\n` +
                `*Ref:* ${referenceId}\n` +
                `*Cliente:* ${customer.name}\n` +
                `*WhatsApp:* ${customer.phone}\n` +
                `*Forma de Pagamento:* ${payment_method_type === 'pix' ? 'Pix PagBank (QR Code)' : 'Cartão / Checkout PagBank'}\n` +
                `*Total:* R$ ${totalAmount.toFixed(2)}\n\n` +
                `*Peças:*\n${itemsSummary}\n\n` +
                `*Entrega:* ${customer.delivery_type || 'Retirada'}\n` +
                (customer.address ? `*Endereço:* ${customer.address}\n` : '') +
                `*Status:* Aguardando confirmação do PagBank.`;

            sendZApiMessage(adminMsg);
        } catch (zapiErr) {
            console.warn('Erro ao disparar aviso WhatsApp ao admin:', zapiErr);
        }

        return NextResponse.json({
            success: true,
            reference_id: referenceId,
            order_id: pagBankResult?.id,
            sale_id: saleData?.id,
            payment_type: payment_method_type,
            qr_code_text: qrCodeText,
            qr_code_url: qrCodeUrl,
            checkout_url: checkoutPayUrl,
            total_amount: totalAmount
        });

    } catch (err: any) {
        console.error('Erro na rota PagBank Checkout:', err);
        return NextResponse.json({
            success: false,
            error: err.message || 'Falha ao processar pagamento via PagBank',
            fallback_to_whatsapp: true
        }, { status: 500 });
    }
}
