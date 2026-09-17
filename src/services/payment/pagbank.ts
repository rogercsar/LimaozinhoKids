/**
 * PagBank API Service
 * Documentação oficial PagBank: https://dev.pagbank.uol.com.br/reference/criar-pedido
 */

export interface PagBankCustomer {
    name: string;
    email: string;
    tax_id?: string; // CPF ou CNPJ
    phones?: Array<{
        country?: string;
        area: string;
        number: string;
        type?: string;
    }>;
}

export interface PagBankItem {
    reference_id: string;
    name: string;
    quantity: number;
    unit_amount: number; // Em centavos (ex: R$ 10,00 = 1000)
}

export interface PagBankOrderPayload {
    reference_id: string;
    customer: PagBankCustomer;
    items: PagBankItem[];
    notification_urls?: string[];
}

export class PagBankService {
    private token: string;
    private sandbox: boolean;

    constructor(token: string, sandbox: boolean = false) {
        this.token = token;
        this.sandbox = sandbox;
    }

    private get baseUrl(): string {
        return this.sandbox 
            ? 'https://sandbox.api.pagseguro.com' 
            : 'https://api.pagseguro.com';
    }

    private get headers(): HeadersInit {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.token}`,
            'accept': 'application/json'
        };
    }

    /**
     * Cria uma ordem de cobrança Pix via PagBank
     */
    async createPixOrder(order: PagBankOrderPayload) {
        const url = `${this.baseUrl}/orders`;
        const body = {
            reference_id: order.reference_id,
            customer: order.customer,
            items: order.items,
            qr_codes: [
                {
                    amount: {
                        value: order.items.reduce((acc, item) => acc + (item.unit_amount * item.quantity), 0)
                    },
                    expiration_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
                }
            ],
            notification_urls: order.notification_urls || []
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData?.error_messages?.[0]?.description || 'Erro ao gerar pedido PagBank Pix');
        }

        return await response.json();
    }

    /**
     * Consulta status do pedido no PagBank
     */
    async getOrderStatus(orderId: string) {
        const url = `${this.baseUrl}/orders/${orderId}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers
        });

        if (!response.ok) {
            throw new Error('Falha ao consultar status da ordem no PagBank');
        }

        return await response.json();
    }

    /**
     * Cria uma sessão de Checkout PagBank com link de pagamento (Cartão de Crédito, Débito e Pix)
     */
    async createCheckoutSession(payload: {
        reference_id: string;
        customer: PagBankCustomer;
        items: PagBankItem[];
        redirect_url?: string;
        payment_methods?: Array<{ type: string }>;
        installments_max?: number;
        installments_free?: number;
    }) {
        const url = `${this.baseUrl}/checkouts`;
        const body: any = {
            reference_id: payload.reference_id,
            customer: payload.customer,
            items: payload.items,
            payment_methods: payload.payment_methods || [
                { type: 'CREDIT_CARD' },
                { type: 'DEBIT_CARD' },
                { type: 'PIX' },
                { type: 'BOLETO' }
            ],
            payment_methods_configs: [
                {
                    type: 'CREDIT_CARD',
                    config_options: [
                        { option: 'INSTALLMENTS_LIMIT', value: String(payload.installments_max || 12) },
                        { option: 'INSTALLMENTS_LIMIT_WITHOUT_INTEREST', value: String(payload.installments_free || 1) }
                    ]
                }
            ]
        };

        if (payload.redirect_url) {
            body.redirect_url = payload.redirect_url;
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const msg = errData?.error_messages?.[0]?.description || 'Erro ao gerar checkout PagBank';
            throw new Error(msg);
        }

        return await response.json();
    }
}
