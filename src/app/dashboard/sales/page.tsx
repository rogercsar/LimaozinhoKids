'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Eye, Search, Filter } from 'lucide-react';

export default function SalesPage() {
    const [searchTerm, setSearchTerm] = useState('');

    // Mock Data
    const sales = [
        { id: '1001', date: '15/05/2026 14:30', customer: 'Maria Silva', items: 3, total: 479.70, status: 'completed', payment: 'Credit Card' },
        { id: '1002', date: '15/05/2026 15:45', customer: 'João Souza', items: 1, total: 129.90, status: 'completed', payment: 'Pix' },
        { id: '1003', date: '14/05/2026 10:15', customer: 'Venda Balcão', items: 2, total: 89.90, status: 'completed', payment: 'Cash' },
        { id: '1004', date: '14/05/2026 11:20', customer: 'Ana Clara', items: 5, total: 850.00, status: 'refunded', payment: 'Debit Card' },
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

            <div className="bg-white p-4 rounded-xl border border-neutral-200 flex gap-4">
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
                <button className="flex items-center gap-2 px-4 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 text-neutral-700">
                    <Filter size={20} />
                    Filtros
                </button>
            </div>

            <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Data/Hora</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Cliente</th>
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
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900 font-medium">{sale.customer}</td>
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
            </div>
        </div>
    );
}
