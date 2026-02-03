'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Eye, Search, Filter } from 'lucide-react';

export default function SalesPage() {
    const [searchTerm, setSearchTerm] = useState('');

    // Mock Data
    const sales = [
        { id: '1001', date: '15/05/2026 14:30', customer: 'Maria Silva', items: 3, total: 479.70, status: 'completed', payment: 'Credit Card', source: 'Loja' },
        { id: '1002', date: '15/05/2026 15:45', customer: 'João Souza', items: 1, total: 129.90, status: 'completed', payment: 'Pix', source: 'Orçamento: Casamento João' },
        { id: '1003', date: '14/05/2026 10:15', customer: 'Venda Balcão', items: 2, total: 89.90, status: 'completed', payment: 'Cash', source: 'Loja' },
        { id: '1004', date: '14/05/2026 11:20', customer: 'Ana Clara', items: 5, total: 850.00, status: 'refunded', payment: 'Debit Card', source: 'Evento: Aniversário Maria' },
    ];

    const filteredSales = sales.filter(s =>
        s.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.id.includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Histórico de Vendas</h1>
                    <p className="text-neutral-500">Consulte todas as vendas realizadas.</p>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-neutral-200 flex flex-col gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 text-neutral-400" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por cliente ou ID da venda..."
                        className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 text-neutral-900"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <select className="px-3 py-2 border border-neutral-300 rounded-lg text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900">
                        <option value="">Origem (Todas)</option>
                        <option value="Loja">Loja</option>
                        <option value="Evento">Eventos</option>
                        <option value="Orçamento">Orçamentos</option>
                    </select>
                    <select className="px-3 py-2 border border-neutral-300 rounded-lg text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900">
                        <option value="">Pagamento (Todos)</option>
                        <option value="Pix">Pix</option>
                        <option value="Cash">Dinheiro</option>
                        <option value="Credit Card">Crédito</option>
                        <option value="Debit Card">Débito</option>
                        <option value="Nota">Nota</option>
                    </select>
                    <select className="px-3 py-2 border border-neutral-300 rounded-lg text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900">
                        <option value="">Status (Todos)</option>
                        <option value="completed">Concluída</option>
                        <option value="refunded">Reembolsada</option>
                    </select>
                    <input
                        type="date"
                        className="px-3 py-2 border border-neutral-300 rounded-lg text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                </div>
            </div>

            <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-sm">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Data/Hora</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Cliente / Origem</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Pagamento</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase tracking-wider">Itens</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Total</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {filteredSales.map((sale) => (
                                <tr key={sale.id} className="hover:bg-neutral-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">#{sale.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{sale.date}</td>
                                    <td className="px-6 py-4 text-sm text-neutral-900">
                                        <div className="font-medium">{sale.customer}</div>
                                        {sale.source && sale.source !== 'Loja' && (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 mt-0.5">
                                                {sale.source}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{sale.payment}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500 text-center">{sale.items}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900 font-bold text-right">R$ {sale.total.toFixed(2)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${sale.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {sale.status === 'completed' ? 'Concluída' : 'Reembolsada'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <Link href={`/dashboard/sales/${sale.id}`} className="text-neutral-600 hover:text-neutral-900 inline-flex items-center gap-1">
                                            <Eye size={18} /> Detalhes
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {filteredSales.map((sale) => (
                        <div key={sale.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-neutral-900">#{sale.id}</span>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${sale.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}>
                                            {sale.status === 'completed' ? 'Concluída' : 'Reembolsada'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-neutral-500 mt-1">{sale.customer}</p>
                                    {sale.source && sale.source !== 'Loja' && (
                                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 mt-1">
                                            {sale.source}
                                        </span>
                                    )}
                                    <p className="text-xs text-neutral-400 mt-1">{sale.date}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-neutral-900">R$ {sale.total.toFixed(2)}</p>
                                    <p className="text-xs text-neutral-500">{sale.payment}</p>
                                </div>
                            </div>
                            <Link
                                href={`/dashboard/sales/${sale.id}`}
                                className="block w-full text-center py-2 bg-neutral-50 text-neutral-900 rounded-lg hover:bg-neutral-100 text-sm font-medium"
                            >
                                Ver Detalhes
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
