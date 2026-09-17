'use client';

import { useState } from 'react';
import { Printer, X, Receipt, FileText, MessageCircle, Mail } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

interface ReceiptItem {
    name: string;
    quantity: number;
    price: number;
}

export interface TransactionReceiptData {
    id: string;
    date: string;
    items: ReceiptItem[];
    total: number;
    paymentMethod: string;
    customerName: string;
    customerPhone?: string;
    sellerName?: string;
    amountPaid?: number;
    change?: number;
    subtotal?: number;
    discount?: number;
}

interface FiscalCouponProps {
    isOpen: boolean;
    onClose: () => void;
    data: TransactionReceiptData;
}

export default function FiscalCoupon({ isOpen, onClose, data }: FiscalCouponProps) {
    const { prompt, confirm, toast } = useFeedback();
    const [mode, setMode] = useState<'coupon' | 'invoice'>('coupon');
    const [isSending, setIsSending] = useState(false);

    if (!isOpen) return null;

    const handlePrint = () => {
        window.print();
    };

    const handleSendWhatsApp = async () => {
        const phone = await prompt({
            title: 'Enviar Comprovante por WhatsApp',
            message: 'Digite o número do WhatsApp com DDD (apenas números):',
            defaultValue: data.customerPhone || '',
            inputType: 'tel',
            placeholder: 'Ex: 11999999999'
        });
        if (!phone) return;

        setIsSending(true);
        console.log('[WhatsApp] Iniciando envio de texto para:', phone);
        try {
            const discountText = data.discount && data.discount > 0 ? `\n*Desconto:* R$ ${data.discount.toFixed(2)}` : '';
            const subtotalText = data.subtotal ? `*Subtotal:* R$ ${data.subtotal.toFixed(2)}\n` : '';
            
            const textMessage = `*Comprovante de Venda - Limãozinho Kids*\nData: ${new Date(data.date).toLocaleDateString()}\n\n*Itens:*\n${data.items.map(i => `${i.quantity}x ${i.name} - R$ ${(i.price * i.quantity).toFixed(2)}`).join('\n')}\n\n${subtotalText}${discountText}\n*Total:* R$ ${data.total.toFixed(2)}\n*Pagamento:* ${data.paymentMethod.toUpperCase()}\n\nObrigado pela preferência!`;

            const res = await fetch('/api/whatsapp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ to: phone, message: textMessage })
            });

            if (res.ok) {
                toast.success('Comprovante enviado com sucesso pelo WhatsApp!');
            } else {
                const result = await res.json().catch(() => ({}));
                toast.error('Envio automático indisponível: ' + (result.error || 'Servidor WhatsApp desconectado.'));
                
                const wantWeb = await confirm({
                    title: 'Abrir no WhatsApp Web?',
                    message: 'O servidor de envio automático está indisponível no momento. Deseja abrir a conversa no WhatsApp Web para enviar a mensagem diretamente ao cliente?',
                    confirmText: 'Abrir WhatsApp Web',
                    cancelText: 'Agora Não',
                    variant: 'default'
                });

                if (wantWeb) {
                    let clean = phone.replace(/\D/g, '');
                    if (clean.length <= 11) clean = `55${clean}`;
                    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(textMessage)}`, '_blank');
                }
            }
        } catch (error: any) {
            toast.error('Erro de conexão: ' + error.message);
        } finally {
            setIsSending(false);
        }
    };

    const handleSendImageWhatsApp = async () => {
        const phone = await prompt({
            title: 'Enviar Imagem por WhatsApp',
            message: 'Digite o número do WhatsApp com DDD (apenas números):',
            defaultValue: data.customerPhone || '',
            inputType: 'tel',
            placeholder: 'Ex: 11999999999'
        });
        if (!phone) return;

        setIsSending(true);
        try {
            const { toJpeg } = await import('html-to-image');
            const element = document.getElementById('printable-content');
            if (!element) throw new Error('Elemento não encontrado');

            // Captura o cupom centralizado
            const dataUrl = await toJpeg(element, { 
                quality: 0.95,
                backgroundColor: '#ffffff',
                width: 350,
                style: {
                    margin: '0',
                    padding: '10px',
                    width: '350px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center'
                }
            });

            const res = await fetch('/api/whatsapp/send-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    to: phone, 
                    image: dataUrl,
                    caption: `Comprovante Limãozinho Kids - ${data.id.slice(0, 8)}`
                })
            });

            if (res.ok) {
                toast.success('Imagem do comprovante enviada com sucesso!');
            } else {
                const result = await res.json().catch(() => ({}));
                toast.error('Envio automático indisponível: ' + (result.error || 'Servidor WhatsApp desconectado.'));

                const wantWeb = await confirm({
                    title: 'Abrir WhatsApp Web & Baixar Imagem',
                    message: 'O servidor de envio automático está indisponível no momento. Deseja baixar a imagem do comprovante e abrir a conversa no WhatsApp Web para enviar diretamente?',
                    confirmText: 'Baixar & Abrir WhatsApp',
                    cancelText: 'Agora Não',
                    variant: 'default'
                });

                if (wantWeb) {
                    // Baixa a imagem gerada
                    const link = document.createElement('a');
                    link.download = `comprovante-limaozinho-${data.id.slice(0, 8)}.jpg`;
                    link.href = dataUrl;
                    link.click();

                    // Abre a conversa do cliente no WhatsApp Web
                    let clean = phone.replace(/\D/g, '');
                    if (clean.length <= 11) clean = `55${clean}`;
                    const caption = encodeURIComponent(`Olá! Segue o seu comprovante de compra na Limãozinho Kids (Venda #${data.id.slice(0, 8)}).`);
                    window.open(`https://wa.me/${clean}?text=${caption}`, '_blank');
                }
            }
        } catch (error: any) {
            console.error('Erro ao capturar imagem:', error);
            toast.error('Erro ao processar imagem do cupom: ' + error.message);
        } finally {
            setIsSending(false);
        }
    };

    const handleSendEmail = async () => {
        const email = await prompt({
            title: 'Enviar Comprovante por E-mail',
            message: 'Digite o e-mail do cliente:',
            placeholder: 'cliente@exemplo.com',
            inputType: 'email'
        });
        if (!email) return;

        const subject = encodeURIComponent(`Comprovante de Venda - Limãozinho Kids (#${data.id.slice(0, 8)})`);
        const itemsList = data.items.map(i => `${i.quantity}x ${i.name} - R$ ${(i.price * i.quantity).toFixed(2)}`).join('%0A');
        const discountText = data.discount && data.discount > 0 ? `%0A*Desconto:* R$ ${data.discount.toFixed(2)}` : '';
        const subtotalText = data.subtotal ? `*Subtotal:* R$ ${data.subtotal.toFixed(2)}%0A` : '';
        
        const body = encodeURIComponent(`Olá, segue o seu comprovante de venda da Limãozinho Kids:\n\n`) + 
                     `*ID:* ${data.id.slice(0, 8)}%0A` +
                     `*Data:* ${new Date(data.date).toLocaleDateString()}%0A%0A` +
                     `*Itens:*%0A${itemsList}%0A%0A` +
                     `${subtotalText}${discountText}%0A` +
                     `*Total:* R$ ${data.total.toFixed(2)}%0A` +
                     `*Pagamento:* ${data.paymentMethod.toUpperCase()}%0A%0A` +
                     encodeURIComponent(`Obrigado pela preferência!`);

        window.open(`mailto:${email}?subject=${subject}&body=${body}`, '_blank');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0">
            {/* Overlay - Hidden on print */}
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm print:hidden" onClick={onClose} />

            {/* Modal Container */}
            <div className={`relative bg-white rounded-xl shadow-xl w-full ${mode === 'invoice' ? 'max-w-3xl' : 'max-w-sm'} max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 print:shadow-none print:w-full print:max-w-none print:rounded-none print:max-h-none print:overflow-visible transition-all duration-300`}>

                {/* Header Actions (Hidden when printing) */}
                <div className="flex flex-col border-b border-neutral-100 print:hidden bg-neutral-50/50">
                    <div className="flex justify-between items-center p-4">
                        <h3 className="font-bold text-neutral-900">Documento Fiscal</h3>
                        <button onClick={onClose} className="text-neutral-500 hover:text-neutral-900">
                            <X size={20} />
                        </button>
                    </div>
                    {/* Tabs */}
                    <div className="flex px-4 gap-4">
                        <button
                            onClick={() => setMode('coupon')}
                            className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors ${mode === 'coupon' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            <Receipt size={16} />
                            Cupom (48mm/80mm)
                        </button>
                        <button
                            onClick={() => setMode('invoice')}
                            className={`flex items-center gap-2 pb-3 text-sm font-medium border-b-2 transition-colors ${mode === 'invoice' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            <FileText size={16} />
                            Nota Fiscal (A4)
                        </button>
                    </div>
                </div>

                {/* Printable Content Wrapper */}
                {/* Printable Content Wrapper */}
                <div id="printable-content" className={`bg-white text-black flex-1 min-h-0 overflow-y-auto ${mode === 'coupon' ? 'p-6 w-full max-w-[300px] mx-auto print:max-w-none print:mx-0' : 'p-8'} print:p-0 print:overflow-visible`}>

                    {/* === MODE: CUPOM === */}
                    {mode === 'coupon' && (
                        <div className="font-mono text-xs leading-tight">
                            <div className="text-center mb-6">
                                <h2 className="font-bold text-sm uppercase tracking-wider mb-1">Limãozinho Kids</h2>
                                <p className="text-[10px] text-neutral-500">Moda Infantil e Juvenil</p>
                                <p className="text-[10px] text-neutral-500">Av. Brasil, 502 - CPA 2</p>
                                <p className="text-[10px] text-neutral-500">Cuiabá - MT, CEP 78055-508</p>
                                <p className="text-[10px] text-neutral-500">WhatsApp: Atendimento Online</p>
                            </div>

                            <div className="border-b border-dashed border-neutral-400 mb-3 pb-2">
                                <p className="flex justify-between">
                                    <span>{new Date(data.date).toLocaleDateString()}</span>
                                    <span>{new Date(data.date).toLocaleTimeString()}</span>
                                </p>
                                <p>DOC: {data.id.slice(0, 8)}</p>
                                <p>CLIENTE: {data.customerName}</p>
                                {data.sellerName && <p>VENDEDOR: {data.sellerName}</p>}
                            </div>

                            <div className="mb-3 border-b border-dashed border-neutral-400 pb-3">
                                <div className="flex justify-between font-bold mb-1">
                                    <span>ITEM</span>
                                    <span>VALOR</span>
                                </div>
                                {data.items.map((item, index) => (
                                    <div key={index} className="flex justify-between mb-1">
                                        <span className="truncate pr-2">{item.quantity}x {item.name}</span>
                                        <span className="whitespace-nowrap">{(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-1 mb-6 text-sm">
                                {data.subtotal && data.subtotal > data.total && (
                                    <div className="flex justify-between text-xs text-neutral-500">
                                        <span>SUBTOTAL</span>
                                        <span>R$ {data.subtotal.toFixed(2)}</span>
                                    </div>
                                )}
                                {data.discount && data.discount > 0 && (
                                    <div className="flex justify-between text-xs text-red-600 font-bold">
                                        <span>DESCONTO</span>
                                        <span>- R$ {data.discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-base">
                                    <span>TOTAL</span>
                                    <span>R$ {data.total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span>Pagamento:</span>
                                    <span className="uppercase">{data.paymentMethod}</span>
                                </div>
                            </div>

                            <div className="text-center text-[10px] text-neutral-400 mt-8">
                                <p>Obrigado pela preferência!</p>
                                <p>Consulte pela chave de acesso em:</p>
                                <p>www.fazenda.df.gov.br</p>
                            </div>
                        </div>
                    )}

                    {/* === MODE: INVOICE (A4) === */}
                    {mode === 'invoice' && (
                        <div className="font-sans text-sm">
                            {/* Header */}
                            <div className="flex justify-between items-start border-b-2 border-neutral-800 pb-6 mb-8">
                                <div>
                                    <h1 className="text-3xl font-bold text-neutral-900 uppercase tracking-tight mb-2">Limãozinho Kids</h1>
                                    <div className="text-neutral-500 space-y-0.5 text-xs">
                                        <p>Moda Infantil e Juvenil</p>
                                        <p>Av. Brasil, 502, CPA 2 - Cuiabá/MT, CEP 78055-508</p>
                                        <p>contato@limaozinhokids.com.br</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h2 className="text-xl font-bold text-neutral-900 mb-1">NOTA FISCAL</h2>
                                    <p className="text-neutral-500 font-mono">Nº {data.id.slice(0, 8).toUpperCase()}</p>
                                    <div className="mt-4 bg-neutral-100 p-3 rounded-lg inline-block text-left min-w-[200px]">
                                        <p className="text-[10px] uppercase text-neutral-500 font-bold">Data de Emissão</p>
                                        <p className="font-medium">{new Date(data.date).toLocaleDateString()} às {new Date(data.date).toLocaleTimeString()}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Consumer Info */}
                            <div className="mb-8">
                                <h3 className="text-xs font-bold uppercase text-neutral-500 mb-2 border-b border-neutral-200 pb-1">Destinatário</h3>
                                <div className="grid grid-cols-2 gap-4 bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                                    <div>
                                        <p className="text-[10px] uppercase text-neutral-500 font-bold">Nome / Razão Social</p>
                                        <p className="font-medium text-lg">{data.customerName}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] uppercase text-neutral-500 font-bold">CPF / CNPJ</p>
                                        <p className="font-medium text-neutral-600">000.000.000-00 (Não informado)</p>
                                    </div>
                                </div>
                            </div>

                            {/* Options for Invoice Only */}
                            <div className="mb-8 print:hidden">
                                <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-3">
                                    <div className="mt-0.5 text-amber-600"><FileText size={18} /></div>
                                    <p className="text-xs text-amber-800">
                                        <strong>Modo de Visualização:</strong> Este layout é formatado para impressão em papel <strong>A4</strong>.
                                        Para impressoras térmicas pequenas, utilize a aba "Cupom". O documento abaixo não possui valor fiscal real (Ambiente de Teste).
                                    </p>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="mb-8">
                                <h3 className="text-xs font-bold uppercase text-neutral-500 mb-2 border-b border-neutral-200 pb-1">Produtos / Serviços</h3>
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-neutral-300 text-xs text-neutral-500">
                                            <th className="py-2 px-1 w-16">Cód.</th>
                                            <th className="py-2 px-1">Descrição</th>
                                            <th className="py-2 px-1 text-center w-20">Qtd.</th>
                                            <th className="py-2 px-1 text-right w-24">Vl. Unit.</th>
                                            <th className="py-2 px-1 text-right w-24">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {data.items.map((item, index) => (
                                            <tr key={index} className="border-b border-neutral-100">
                                                <td className="py-3 px-1 font-mono text-neutral-400">00{index + 1}</td>
                                                <td className="py-3 px-1 font-medium">{item.name}</td>
                                                <td className="py-3 px-1 text-center">{item.quantity}</td>
                                                <td className="py-3 px-1 text-right">R$ {item.price.toFixed(2)}</td>
                                                <td className="py-3 px-1 text-right font-bold">R$ {(item.price * item.quantity).toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Totals */}
                            <div className="flex justify-end mb-12">
                                <div className="w-64 bg-neutral-900 text-white p-6 rounded-xl shadow-lg print:shadow-none print:border print:border-neutral-900 print:text-black print:bg-transparent">
                                    <div className="space-y-2 text-sm opacity-90">
                                        <div className="flex justify-between">
                                            <span>Subtotal</span>
                                            <span>R$ {(data.subtotal || data.total).toFixed(2)}</span>
                                        </div>
                                        {data.discount && data.discount > 0 && (
                                            <div className="flex justify-between text-red-400 font-bold">
                                                <span>Desconto</span>
                                                <span>- R$ {data.discount.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="pt-2 border-t border-white/20 print:border-black/20 flex justify-between text-xl font-bold text-white print:text-black">
                                            <span>TOTAL</span>
                                            <span>R$ {data.total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer Info */}
                            <div className="border-t border-neutral-200 pt-6 text-xs text-neutral-500">
                                <div className="flex justify-between">
                                    <div>
                                        <p className="font-bold mb-1">Forma de Pagamento</p>
                                        <p className="uppercase">{data.paymentMethod}</p>
                                    </div>
                                    <div className="text-right">
                                        <p>Documento emitido por ME ou EPP optante pelo Simples Nacional.</p>
                                        <p>Não gera direito a crédito fiscal de IPI.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions (Hidden when printing) */}
                <div className="p-4 border-t border-neutral-100 bg-neutral-50 print:hidden flex flex-wrap gap-3 flex-shrink-0">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 px-4 rounded-lg border border-neutral-300 text-neutral-700 font-medium hover:bg-white transition-colors"
                    >
                        Fechar
                    </button>
                    <button
                        onClick={handleSendWhatsApp}
                        disabled={isSending}
                        className="flex-1 py-3 px-4 rounded-lg border border-[#25D366] text-[#25D366] font-bold hover:bg-[#25D366]/5 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                    >
                        <MessageCircle size={18} />
                        Texto
                    </button>
                    <button
                        onClick={handleSendImageWhatsApp}
                        disabled={isSending}
                        className="flex-1 py-3 px-4 rounded-lg bg-[#25D366] text-white font-bold hover:bg-[#1ebd5b] transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                    >
                        <MessageCircle size={18} />
                        {isSending ? 'Gerando...' : 'Imagem'}
                    </button>
                    <button
                        onClick={handleSendEmail}
                        className="flex-1 py-3 px-4 rounded-lg border border-blue-500 text-blue-500 font-bold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                        <Mail size={18} />
                        E-mail
                    </button>
                    <button
                        onClick={handlePrint}
                        className="flex-1 py-3 px-4 rounded-lg bg-neutral-900 text-white font-bold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-neutral-900/10"
                    >
                        <Printer size={18} />
                        Imprimir {mode === 'coupon' ? 'Cupom' : 'Nota'}
                    </button>
                </div>
            </div>

            {/* Robust Print Styles */}
            <style jsx global>{`
                @media print {
                    /* Globally hide everything using visibility to allow overrides */
                    body * {
                        visibility: hidden;
                    }

                    /* Unhide the specific content we want to print */
                    #printable-content,
                    #printable-content * {
                        visibility: visible;
                    }

                    /* Position the content to fill the page */
                    #printable-content {
                        position: fixed;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: auto;
                        margin: 0;
                        padding: 20px; /* Safe margin for printers */
                        background: white;
                        color: black;
                        z-index: 9999;
                        overflow: visible !important;
                    }

                    /* Reset specific styles that might look bad on print */
                    #printable-content {
                        box-shadow: none !important;
                        max-width: none !important;
                        min-height: 0 !important;
                        border: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
