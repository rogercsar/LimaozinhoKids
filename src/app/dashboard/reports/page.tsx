'use client';
import { useState } from 'react';
import { FileBarChart, Download, FileText, Calendar, Filter, ChevronRight, PieChart, BarChart3, LineChart, Package, Users, DollarSign, Activity } from 'lucide-react';

type ReportCategory = 'Vendas' | 'Financeiro' | 'Estoque' | 'Clientes' | 'Operacional';

interface Report {
    id: number;
    title: string;
    description: string;
    type: 'PDF' | 'CSV' | 'XLS';
    category: ReportCategory;
}

const ALL_REPORTS: Report[] = [
    // Vendas
    { id: 1, category: 'Vendas', title: 'Vendas por Período', description: 'Detalhamento diário de vendas (Faturamento Bruto/Líquido)', type: 'PDF' },
    { id: 2, category: 'Vendas', title: 'Vendas por Produto', description: 'Ranking de produtos mais vendidos e curva ABC', type: 'CSV' },
    { id: 3, category: 'Vendas', title: 'Vendas por Vendedor', description: 'Comissões e performance individual', type: 'PDF' },
    { id: 4, category: 'Vendas', title: 'Ticket Médio', description: 'Evolução do ticket médio por dia/semana/mês', type: 'XLS' },
    { id: 5, category: 'Vendas', title: 'Cancelamentos e Devoluções', description: 'Produtos devolvidos e motivos', type: 'CSV' },

    // Financeiro
    { id: 6, category: 'Financeiro', title: 'DRE Gerencial', description: 'Demonstrativo de Resultados do Exercício', type: 'PDF' },
    { id: 7, category: 'Financeiro', title: 'Fluxo de Caixa', description: 'Entradas e saídas previstas x realizadas', type: 'XLS' },
    { id: 8, category: 'Financeiro', title: 'Contas a Pagar', description: 'Relatório de inadimplência e compromissos futuros', type: 'PDF' },
    { id: 9, category: 'Financeiro', title: 'Contas a Receber', description: 'Recebíveis de cartão e boletos', type: 'CSV' },
    { id: 10, category: 'Financeiro', title: 'Extrato de Comissões', description: 'Valores a pagar para parceiros/vendedores', type: 'PDF' },

    // Estoque
    { id: 11, category: 'Estoque', title: 'Posição de Estoque', description: 'Quantidade e valor atual do inventário', type: 'CSV' },
    { id: 12, category: 'Estoque', title: 'Sugestão de Compra', description: 'Produtos abaixo do estoque mínimo', type: 'PDF' },
    { id: 13, category: 'Estoque', title: 'Produtos sem Giro', description: 'Itens parados há mais de 90 dias', type: 'XLS' },
    { id: 14, category: 'Estoque', title: 'Movimentação de Estoque', description: 'Kardex (Entradas e Saídas)', type: 'CSV' },

    // Clientes
    { id: 15, category: 'Clientes', title: 'Aniversariantes do Mês', description: 'Lista para ações de marketing', type: 'CSV' },
    { id: 16, category: 'Clientes', title: 'Clientes Inativos', description: 'Clientes sem compras há mais de 30 dias', type: 'XLS' },
    { id: 17, category: 'Clientes', title: 'Histórico de Compras', description: 'Detalhes de compras por cliente', type: 'PDF' },

    // Operacional
    { id: 18, category: 'Operacional', title: 'Fechamento de Caixa', description: 'Conferência de valores por turno', type: 'PDF' },
    { id: 19, category: 'Operacional', title: 'Produtividade da Equipe', description: 'Atendimentos por hora/funcionário', type: 'PDF' },
    { id: 20, category: 'Operacional', title: 'Log de Acessos', description: 'Auditoria de segurança e acessos ao sistema', type: 'CSV' },
];

export default function ReportsPage() {
    const [selectedCategory, setSelectedCategory] = useState<ReportCategory | 'Todos'>('Todos');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredReports = ALL_REPORTS.filter(r =>
        (selectedCategory === 'Todos' || r.category === selectedCategory) &&
        (r.title.toLowerCase().includes(searchTerm.toLowerCase()) || r.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const categories: { label: string; value: ReportCategory | 'Todos'; icon: any }[] = [
        { label: 'Todos', value: 'Todos', icon: FileBarChart },
        { label: 'Vendas', value: 'Vendas', icon: DollarSign },
        { label: 'Financeiro', value: 'Financeiro', icon: PieChart },
        { label: 'Estoque', value: 'Estoque', icon: Package },
        { label: 'Clientes', value: 'Clientes', icon: Users },
        { label: 'Operacional', value: 'Operacional', icon: Activity },
    ];

    return (
        <div className="space-y-6">
            {/* Mobile Header Structure */}
            <div className="md:hidden space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-neutral-900">Relatórios</h1>
                    <div className="flex gap-2">
                        <button className="p-2 bg-white border border-neutral-200 text-neutral-600 rounded-lg hover:bg-neutral-50">
                            <Calendar size={20} />
                        </button>
                        <button className="p-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800">
                            <Filter size={20} />
                        </button>
                    </div>
                </div>

                {/* Search (Mobile Position) */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Buscar relatório..."
                        className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 pl-11 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FileBarChart className="absolute left-4 top-3.5 text-neutral-400" size={20} />
                </div>

                {/* Categories (Mobile: Clean Piller Scroll) */}
                <div className="w-full max-w-[calc(100vw-2rem)]">
                    <div className="flex overflow-x-auto gap-2 scrollbar-hide pb-1">
                        {categories.map(cat => (
                            <button
                                key={cat.label}
                                onClick={() => setSelectedCategory(cat.value)}
                                className={`px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${selectedCategory === cat.value
                                    ? 'bg-neutral-900 text-white border-neutral-900'
                                    : 'bg-white text-neutral-600 border-neutral-200'
                                    }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Desktop Header Structure */}
            <div className="hidden md:block space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-neutral-900">Relatórios Inteligentes</h1>
                        <p className="text-neutral-500">Mais de 100 relatórios para facilitar suas decisões.</p>
                    </div>
                    <div className="flex gap-2">
                        <button className="px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-50 flex items-center gap-2 text-sm font-medium">
                            <Calendar size={16} /> Este Mês
                        </button>
                        <button className="px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 flex items-center gap-2 text-sm font-medium">
                            <Filter size={16} /> Filtros Avançados
                        </button>
                    </div>
                </div>

                {/* Categories Desktop */}
                <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
                    {categories.map(cat => (
                        <button
                            key={cat.label}
                            onClick={() => setSelectedCategory(cat.value)}
                            className={`px-4 py-3 rounded-xl border flex items-center gap-2 whitespace-nowrap transition-all ${selectedCategory === cat.value
                                ? 'bg-neutral-900 text-white border-neutral-900 shadow-md'
                                : 'bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50'
                                }`}
                        >
                            <cat.icon size={18} />
                            <span className="font-medium text-sm">{cat.label}</span>
                        </button>
                    ))}
                </div>

                {/* Search Desktop */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Buscar relatório..."
                        className="w-full px-4 py-3 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 pl-11 shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FileBarChart className="absolute left-4 top-3.5 text-neutral-400" size={20} />
                </div>
            </div>

            {/* Reports List/Grid */}
            <div className="md:grid md:gap-4 md:grid-cols-2 lg:grid-cols-3">
                {/* Mobile: Seamless List Container */}
                <div className="md:hidden bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden">
                    {filteredReports.map(report => (
                        <div
                            key={report.id}
                            className="p-4 active:bg-neutral-50 flex items-center justify-between gap-4 cursor-pointer"
                        >
                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-neutral-900 text-sm truncate">
                                    {report.title}
                                </h3>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] uppercase font-bold text-neutral-500">
                                        {report.category}
                                    </span>
                                    <span className="text-[10px] font-medium text-neutral-400 border border-neutral-200 px-1.5 rounded">
                                        {report.type}
                                    </span>
                                </div>
                            </div>
                            <ChevronRight className="text-neutral-300 flex-shrink-0" size={18} />
                        </div>
                    ))}
                </div>

                {/* Desktop: Cards */}
                {filteredReports.map(report => (
                    <div
                        key={`desktop-${report.id}`}
                        className="hidden md:block bg-white p-5 rounded-xl border border-neutral-200 hover:border-neutral-400 hover:shadow-sm transition-all group cursor-pointer"
                    >
                        <div className="flex justify-between items-start mb-3">
                            <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded bg-neutral-100 text-neutral-600`}>
                                {report.category}
                            </span>
                            <span className="text-[10px] font-bold text-neutral-400 border border-neutral-200 px-1.5 py-0.5 rounded">
                                {report.type}
                            </span>
                        </div>
                        <h3 className="font-bold text-neutral-900 mb-1 group-hover:text-blue-600 transition-colors">
                            {report.title}
                        </h3>
                        <p className="text-sm text-neutral-500 mb-4 line-clamp-2">
                            {report.description}
                        </p>
                        <div className="flex justify-end">
                            <button className="text-xs font-medium text-neutral-900 flex items-center gap-1 hover:underline">
                                Gerar Relatório <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredReports.length === 0 && (
                <div className="text-center py-12 text-neutral-500">
                    <div className="inline-block p-4 bg-neutral-100 rounded-full mb-4">
                        <FileBarChart size={32} />
                    </div>
                    <p>Nenhum relatório encontrado para sua busca.</p>
                </div>
            )}
        </div>
    );
}
