'use client';
import Link from 'next/link';
import { ArrowLeft, Printer, Share2, Calendar, User, CreditCard, ShoppingBag, Truck } from 'lucide-react';

export default function SaleDetailsPage({ params }: { params: { id: string } }) {
    // Mock Data based on ID (In real app, fetch from Supabase)
    const sale = {
        id: params.id,
        date: '15/05/2026 14:30',
        customer: {
            name: 'Maria Silva',
            email: 'maria@example.com',
            phone: '(11) 98765-4321'
        },
        delivery: {
            method: 'Delivery',
            address: 'Rua das Flores, 123 - Centro'
        },
        payment: {
            method: 'Credit Card',
            status: 'Approved'
        },
        items: [
            { id: 1, name: 'Vestido Florido', quantity: 2, price: 159.90 },
            { id: 2, name: 'Cinto de Couro', quantity: 1, price: 59.90 },
            { id: 3, name: 'Brinco Argola', quantity: 1, price: 99.90 },
        ],
        subtotal: 479.60,
        discount: 0,
        total: 479.60
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 md:p-6 rounded-xl border border-neutral-200 shadow-sm">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/sales" className="p-2 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl md:text-2xl font-bold text-neutral-900">Venda #{sale.id}</h1>
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                                Concluída
                            </span>
                        </div>
                        <div className="text-neutral-500 flex items-center gap-2 text-sm mt-1">
                            <Calendar size={14} className="text-neutral-400" /> {sale.date}
                        </div>
                    </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <button className="flex-1 md:flex-none justify-center flex items-center gap-2 px-4 py-2.5 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 text-neutral-700 font-medium shadow-sm transition-all">
                        <Printer size={18} /> <span className="hidden sm:inline">Imprimir</span>
                    </button>
                    <button className="flex-1 md:flex-none justify-center flex items-center gap-2 px-4 py-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 font-medium shadow-sm transition-all">
                        <Share2 size={18} /> <span className="hidden sm:inline">Compartilhar</span>
                    </button>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Main Content: Items */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-sm">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <ShoppingBag size={18} /> Itens do Pedido
                        </div>
                        <div className="divide-y divide-neutral-100">
                            {sale.items.map((item, idx) => (
                                <div key={idx} className="p-4 flex justify-between items-center group hover:bg-neutral-50">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-neutral-100 rounded-md flex items-center justify-center text-neutral-400 font-bold">
                                            {item.quantity}x
                                        </div>
                                        <div>
                                            <p className="font-medium text-neutral-900 text-sm">{item.name}</p>
                                            <p className="text-xs text-neutral-500">Unit: R$ {item.price.toFixed(2)}</p>
                                        </div>
                                    </div>
                                    <p className="font-bold text-neutral-900">R$ {(item.quantity * item.price).toFixed(2)}</p>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 bg-neutral-50 border-t border-neutral-200 space-y-2">
                            <div className="flex justify-between text-sm text-neutral-600">
                                <span>Subtotal</span>
                                <span>R$ {sale.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-neutral-600">
                                <span>Desconto</span>
                                <span>- R$ {sale.discount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-neutral-900 border-t border-neutral-200 pt-2 mt-2">
                                <span>Total</span>
                                <span>R$ {sale.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Info */}
                {/* Sidebar: Info */}
                <div className="space-y-4">
                    {/* Customer */}
                    <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-4 flex items-center gap-2 pb-3 border-b border-neutral-100">
                            <User size={16} className="text-neutral-400" /> Cliente
                        </h3>
                        <div className="space-y-1">
                            <p className="font-bold text-neutral-900">{sale.customer.name}</p>
                            <p className="text-sm text-neutral-500">{sale.customer.email}</p>
                            <p className="text-sm font-medium text-neutral-700 mt-2">{sale.customer.phone}</p>
                        </div>
                        <button className="mt-4 w-full py-2 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-sm font-medium rounded-lg transition-colors border border-neutral-200">
                            Ver Perfil
                        </button>
                    </div>

                    {/* Delivery */}
                    <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-4 flex items-center gap-2 pb-3 border-b border-neutral-100">
                            <Truck size={16} className="text-neutral-400" /> Entrega
                        </h3>
                        <div className="space-y-1">
                            <p className="font-bold text-neutral-900">{sale.delivery.method}</p>
                            <p className="text-sm text-neutral-600 mt-2">{sale.delivery.address}</p>
                        </div>
                    </div>

                    {/* Payment */}
                    <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                        <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-4 flex items-center gap-2 pb-3 border-b border-neutral-100">
                            <CreditCard size={16} className="text-neutral-400" /> Pagamento
                        </h3>
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="font-bold text-neutral-900">{sale.payment.method}</p>
                                <p className="text-xs text-neutral-500 mt-0.5">Finalizado</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-green-100 text-green-700 border border-green-200">
                                {sale.payment.status}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
