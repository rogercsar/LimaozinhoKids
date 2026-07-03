'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { FileBarChart, Download, FileText, Calendar, Filter, ChevronRight, PieChart, BarChart3, LineChart, Package, Users, DollarSign, Activity, X, Loader2 } from 'lucide-react';
import Select from '@/components/ui/Select';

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
    { id: 1, category: 'Vendas', title: 'Vendas por Período', description: 'Detalhamento diário/mensal de vendas', type: 'PDF' },
    { id: 2, category: 'Vendas', title: 'Vendas por Categoria', description: 'Performance de vendas agrupada por categoria de produto', type: 'CSV' },
    { id: 3, category: 'Vendas', title: 'Vendas por Tamanho', description: 'Performance de vendas agrupada por tamanho da peça', type: 'XLS' },
    { id: 4, category: 'Vendas', title: 'Vendas por Clientes', description: 'Ranking de clientes com mais volume de compras', type: 'PDF' },
    { id: 5, category: 'Vendas', title: 'Ticket Médio por Cliente', description: 'Evolução do ticket médio associado aos clientes', type: 'XLS' },
    { id: 6, category: 'Vendas', title: 'Vendas por Produto', description: 'Ranking de produtos mais vendidos e curva ABC', type: 'CSV' },
    { id: 7, category: 'Vendas', title: 'Cancelamentos e Devoluções', description: 'Produtos devolvidos e motivos', type: 'CSV' },
    { id: 22, category: 'Vendas', title: 'Relatório de Trocas', description: 'Detalhamento de produtos trocados, créditos e diferença de valores', type: 'CSV' },

    // Financeiro
    { id: 8, category: 'Financeiro', title: 'Relatório por Máquina', description: 'Taxas e recebimentos agrupados por máquina (Infinity Pay, Pagseguro, etc)', type: 'XLS' },
    { id: 9, category: 'Financeiro', title: 'DRE Gerencial', description: 'Demonstrativo de Resultados do Exercício', type: 'PDF' },
    { id: 10, category: 'Financeiro', title: 'Fluxo de Caixa', description: 'Entradas e saídas previstas x realizadas', type: 'XLS' },
    { id: 11, category: 'Financeiro', title: 'Contas a Receber', description: 'Recebíveis de cartão e boletos', type: 'CSV' },

    // Clientes
    { id: 12, category: 'Clientes', title: 'Clientes por Categoria', description: 'Agrupamento de clientes por perfil/categoria', type: 'CSV' },
    { id: 13, category: 'Clientes', title: 'Clientes por Período', description: 'Aquisição de novos clientes ao longo do tempo', type: 'PDF' },
    { id: 14, category: 'Clientes', title: 'Clientes por Tamanho', description: 'Preferência de tamanhos (manequim) dos clientes', type: 'XLS' },
    { id: 15, category: 'Clientes', title: 'Clientes Inativos', description: 'Clientes sem compras há mais de 30/90 dias', type: 'XLS' },

    // Operacional / Eventos
    { id: 16, category: 'Operacional', title: 'Relatório de Loja Físca', description: 'Indicadores exclusivos do ponto físico', type: 'PDF' },
    { id: 17, category: 'Operacional', title: 'Relatório de Malinhas', description: 'Performance das malinhas enviadas, taxas de conversão e retorno', type: 'CSV' },
    { id: 18, category: 'Operacional', title: 'Relatório de Orçamentos', description: 'Orçamentos gerados x convertidos em venda', type: 'XLS' },
    { id: 21, category: 'Operacional', title: 'Relatório por Entregador', description: 'Corridas, taxas pagas e entregas por motorista', type: 'XLS' },
    { id: 19, category: 'Estoque', title: 'Posição de Estoque Geral', description: 'Quantidade e valor atual do inventário', type: 'CSV' },
    { id: 20, category: 'Estoque', title: 'Produtos sem Giro', description: 'Itens parados há mais de 90 dias', type: 'XLS' },
];

export default function ReportsPage() {
    const [selectedCategory, setSelectedCategory] = useState<ReportCategory | 'Todos'>('Todos');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [exportFormat, setExportFormat] = useState<'CSV' | 'PDF'>('CSV');
    
    const [selectedReportCategory, setSelectedReportCategory] = useState('Todas');
    const [reportCustomers, setReportCustomers] = useState<any[]>([]);
    const [reportCategories, setReportCategories] = useState<string[]>([]);
    const [selectedReportCustomer, setSelectedReportCustomer] = useState('Todos');
    const [reportMachines, setReportMachines] = useState<string[]>([]);
    const [reportSizes, setReportSizes] = useState<string[]>([]);
    const [selectedReportMachine, setSelectedReportMachine] = useState('Todas');
    const [selectedReportSize, setSelectedReportSize] = useState('Todos');

    // Fetch filters data
    useEffect(() => {
        const fetchFilterData = async () => {
            const { data: custs } = await supabase.from('customers').select('id, name').order('name');
            if (custs) setReportCustomers(custs);

            const { data: prods } = await supabase.from('products').select('category, size');
            if (prods) {
                const cats = Array.from(new Set(prods.map((p: any) => p.category).filter(Boolean)));
                setReportCategories(cats as string[]);
                
                const sizes = Array.from(new Set(prods.map((p: any) => p.size).filter(Boolean)));
                setReportSizes(sizes as string[]);
            }

            const { data: trans } = await supabase.from('financial_transactions').select('description');
            if (trans) {
                const machines = Array.from(new Set(trans.map((t: any) => {
                    // Try to extract machine from "(Machine Name)" pattern at the end of description
                    const match = t.description?.match(/\(([^)]+)\)$/);
                    if (match) {
                        const content = match[1];
                        // If it contains " - ", it might be "Method - Machine"
                        const parts = content.split(' - ');
                        return parts.length > 1 ? parts[1] : content;
                    }
                    return null;
                }).filter(Boolean)));
                setReportMachines(machines as string[]);
            }
        };
        fetchFilterData();
    }, []);

    const reportHasFilter = (reportId: number, filterType: 'customer' | 'category' | 'machine' | 'size') => {
        const customerReports = [4, 5, 12, 13, 14, 15, 22];
        const categoryReports = [2, 6, 12, 22, 19, 20];
        const machineReports = [8];
        const sizeReports = [3, 14];

        if (filterType === 'customer') return customerReports.includes(reportId);
        if (filterType === 'category') return categoryReports.includes(reportId);
        if (filterType === 'machine') return machineReports.includes(reportId);
        if (filterType === 'size') return sizeReports.includes(reportId);
        return false;
    };

    const handleSetThisMonth = () => {
        const date = new Date();
        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        const formatLocal = (d: Date) => {
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        };
        
        setStartDate(formatLocal(firstDay));
        setEndDate(formatLocal(lastDay));
        alert('Período definido para Este Mês! As datas já estarão preenchidas quando você escolher um relatório.');
    };

    const handleAdvancedFiltersClick = () => {
        alert('Os filtros avançados (como Cliente, Categoria, Máquina, etc) são específicos para cada tipo de relatório. Clique em um relatório abaixo para visualizá-los e aplicá-los.');
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            let tableName = '';
            if (selectedReport?.category === 'Vendas') tableName = 'sales';
            if (selectedReport?.category === 'Financeiro') tableName = 'financial_transactions';
            if (selectedReport?.category === 'Estoque') tableName = 'products';
            if (selectedReport?.category === 'Clientes') tableName = 'customers';
            if (selectedReport?.category === 'Operacional') tableName = 'events_quotes';

            if (!tableName) throw new Error('Categoria não mapeada');

            let query;
            let dateColumn = 'created_at';

            // Custom queries with joins for better data readability
            if (selectedReport?.category === 'Vendas') {
                if (selectedReport.id === 22) { // Relatório de Trocas
                    query = supabase.from('sale_items')
                        .select('quantity, unit_price, sales(created_at, payment_method, customers(id, name), profiles!sales_user_id_fkey(full_name)), products(name, category, size, color)')
                        .lt('quantity', 0);
                    
                    if (selectedReportCustomer !== 'Todos') {
                        query = query.eq('sales.customer_id', selectedReportCustomer);
                    }
                    if (selectedReportCategory !== 'Todas') {
                        query = query.eq('products.category', selectedReportCategory);
                    }
                    dateColumn = 'sales.created_at';
                } else if (selectedReport.id === 7) { // Cancelamentos e Devoluções
                    query = supabase.from('sales').select('id, created_at, total_amount, payment_method, installments, status, customers(name, phone), profiles!sales_user_id_fkey(full_name)').eq('status', 'cancelled');
                } else if (selectedReport.id === 1 || selectedReport.id === 4 || selectedReport.id === 5) { // Vendas gerais
                    query = supabase.from('sales').select('id, created_at, total_amount, payment_method, installments, status, customers(name, phone), profiles!sales_user_id_fkey(full_name)');
                } else { // Vendas por produto/tamanho/categoria
                    query = supabase.from('sale_items').select('quantity, unit_price, sales(created_at, payment_method, customers(name), profiles!sales_user_id_fkey(full_name)), products(name, category, size, color)');
                    dateColumn = 'sales.created_at';
                }
            } else if (selectedReport?.category === 'Financeiro') {
                query = supabase.from('financial_transactions').select('id, date, description, type, category, amount, status, payment_method, customer_name');
                dateColumn = 'date';
            } else if (selectedReport?.category === 'Estoque') {
                query = supabase.from('products').select('name, category, size, color, cost_price, sale_price, quantity, barcode');
            } else if (selectedReport?.category === 'Clientes') {
                query = supabase.from('customers').select('name, phone, email, document, address, created_at');
            } else if (selectedReport?.category === 'Operacional') {
                if (selectedReport.id === 21) { // Relatório por Entregador
                    query = supabase.from('deliveries').select('created_at, driver_name, driver_phone, driver_plate, address, delivery_fee, status, customers(name)');
                    dateColumn = 'created_at';
                } else {
                    query = supabase.from('events_quotes').select('type, title, status, customer_name, valid_until, total_amount, created_at');
                }
            } else {
                query = supabase.from(tableName).select('*');
            }
            
            // Simple date filtering
            if (startDate) query = query.gte(dateColumn, startDate);
            if (endDate) query = query.lte(dateColumn, endDate + 'T23:59:59');

            // Apply Dynamic Filters
            if (selectedReport) {
                if (reportHasFilter(selectedReport.id, 'customer') && selectedReportCustomer !== 'Todos') {
                    if (selectedReport.category === 'Vendas') {
                        query = query.eq(selectedReport.id === 22 ? 'sales.customer_id' : 'customer_id', selectedReportCustomer);
                    } else if (selectedReport.category === 'Clientes') {
                        query = query.eq('id', selectedReportCustomer);
                    }
                }
                if (reportHasFilter(selectedReport.id, 'category') && selectedReportCategory !== 'Todas') {
                    query = query.eq(selectedReport.category === 'Vendas' || selectedReport.category === 'Estoque' ? 'products.category' : 'category', selectedReportCategory);
                }
                if (reportHasFilter(selectedReport.id, 'machine') && selectedReportMachine !== 'Todas') {
                    query = query.ilike('description', `%${selectedReportMachine}%`);
                }
                if (reportHasFilter(selectedReport.id, 'size') && selectedReportSize !== 'Todos') {
                    query = query.eq(selectedReport.category === 'Vendas' ? 'products.size' : 'size', selectedReportSize);
                }
            }

            const { data, error } = await query.limit(2000);
            if (error) throw error;

            if (!data || data.length === 0) {
                alert('Nenhum dado encontrado para gerar este relatório no período selecionado.');
                return;
            }

            let flattenedData: any[] = [];
            
            // Add Aggregations for specific reports
            if (selectedReport?.id === 5) { // Ticket Médio por Cliente
                const customerStats: Record<string, { totalSpent: number, saleCount: number }> = {};
                data.forEach((sale: any) => {
                    const customerName = sale.customers?.name || 'Cliente Balcão';
                    if (!customerStats[customerName]) {
                        customerStats[customerName] = { totalSpent: 0, saleCount: 0 };
                    }
                    customerStats[customerName].totalSpent += Number(sale.total_amount) || 0;
                    customerStats[customerName].saleCount += 1;
                });
                flattenedData = Object.keys(customerStats).map(name => {
                    const stats = customerStats[name];
                    return {
                        Cliente: name,
                        Total_Gasto: stats.totalSpent.toFixed(2),
                        Qtd_Compras: stats.saleCount,
                        Ticket_Medio: (stats.totalSpent / stats.saleCount).toFixed(2)
                    };
                }).sort((a, b) => Number(b.Total_Gasto) - Number(a.Total_Gasto));
            } else if (selectedReport?.id === 2) { // Vendas por Categoria
                const categoryStats: Record<string, { quantity: number, total: number }> = {};
                data.forEach((item: any) => {
                    const categoryName = item.products?.category || 'Sem Categoria';
                    if (!categoryStats[categoryName]) {
                        categoryStats[categoryName] = { quantity: 0, total: 0 };
                    }
                    categoryStats[categoryName].quantity += Number(item.quantity) || 0;
                    categoryStats[categoryName].total += (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
                });
                flattenedData = Object.keys(categoryStats).map(cat => ({
                    Categoria: cat,
                    Quantidade_Vendida: categoryStats[cat].quantity,
                    Faturamento_Total: categoryStats[cat].total.toFixed(2)
                })).sort((a, b) => Number(b.Faturamento_Total) - Number(a.Faturamento_Total));
            } else if (selectedReport?.id === 6) { // Vendas por Produto
                const productStats: Record<string, { quantity: number, total: number, category: string }> = {};
                data.forEach((item: any) => {
                    const productName = item.products?.name || 'Produto Desconhecido';
                    if (!productStats[productName]) {
                        productStats[productName] = { quantity: 0, total: 0, category: item.products?.category || 'Sem Categoria' };
                    }
                    productStats[productName].quantity += Number(item.quantity) || 0;
                    productStats[productName].total += (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
                });
                flattenedData = Object.keys(productStats).map(prod => ({
                    Produto: prod,
                    Categoria: productStats[prod].category,
                    Quantidade_Vendida: productStats[prod].quantity,
                    Faturamento_Total: productStats[prod].total.toFixed(2)
                })).sort((a, b) => Number(b.Quantidade_Vendida) - Number(a.Quantidade_Vendida));
            } else {
                // Flatten nested objects (like customers.name) and map to friendly Portuguese keys
                flattenedData = data.map((item: any) => {
                    const flatObj: any = {};
                    for (const [key, value] of Object.entries(item)) {
                        if (value && typeof value === 'object' && !Array.isArray(value)) {
                            for (const [nestedKey, nestedValue] of Object.entries(value)) {
                                // Translate common nested fields
                                const colName = `${key}_${nestedKey}`
                                    .replace('customers_name', 'Cliente')
                                    .replace('customers_phone', 'Telefone_Cliente')
                                    .replace('products_name', 'Produto')
                                    .replace('products_category', 'Categoria')
                                    .replace('products_size', 'Tamanho')
                                    .replace('products_color', 'Cor')
                                    .replace('sales_created_at', 'Data_Venda')
                                    .replace('sales_payment_method', 'Pagamento')
                                    .replace('sales_customers', 'Cliente_Obj')
                                    .replace('sales_profiles', 'Vendedor_Obj')
                                    .replace('profiles_full_name', 'Vendedor');
                                flatObj[colName] = nestedValue;
                            }
                        } else {
                            // Translate top-level fields
                            const colName = key
                                .replace('created_at', 'Data_Registro')
                                .replace('total_amount', 'Valor_Total')
                                .replace('payment_method', 'Metodo_Pagamento')
                                .replace('installments', 'Parcelas')
                                .replace('quantity', 'Quantidade')
                                .replace('unit_price', 'Preco_Unitario')
                                .replace('sale_price', 'Preco_Venda')
                                .replace('cost_price', 'Preco_Custo')
                                .replace('customer_name', 'Cliente')
                                .replace('driver_name', 'Entregador')
                                .replace('driver_phone', 'Telefone_Entregador')
                                .replace('driver_plate', 'Placa_Veiculo')
                                .replace('address', 'Endereco_Entrega')
                                .replace('delivery_fee', 'Taxa_Paga_Entregador')
                                .replace('status', 'Status')
                                .replace('amount', 'Valor')
                                .replace('description', 'Descricao')
                                .replace('date', 'Data');
                            flatObj[colName] = value;
                        }
                    }

                    // Cleanup 3rd level nesting if any (like sales_customers -> { name: '...' })
                    if (flatObj['Cliente_Obj'] && typeof flatObj['Cliente_Obj'] === 'object') {
                        flatObj['Cliente'] = flatObj['Cliente_Obj'].name || 'Venda Balcão';
                        delete flatObj['Cliente_Obj'];
                    }
                    if (flatObj['Vendedor_Obj'] && typeof flatObj['Vendedor_Obj'] === 'object') {
                        flatObj['Vendedor'] = flatObj['Vendedor_Obj'].full_name || 'Não Informado';
                        delete flatObj['Vendedor_Obj'];
                    }

                    return flatObj;
                });
            }

            if (exportFormat === 'CSV') {
                const headers = Object.keys(flattenedData[0]).join(',');
                const rows = flattenedData.map((obj: any) => Object.values(obj).map(v => `"${String(v || '').replace(/"/g, '""')}"`).join(',')).join('\n');
                const csv = `${headers}\n${rows}`;
                
                // Add BOM for Excel UTF-8 support
                const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `relatorio_${selectedReport?.title.replace(/\s+/g, '_').toLowerCase()}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
            } else {
                // PDF / Printable view
                const printWindow = window.open('', '_blank');
                if (printWindow) {
                    const headers = Object.keys(flattenedData[0]);
                    const html = `
                        <html>
                            <head>
                                <title>${selectedReport?.title}</title>
                                <style>
                                    body { font-family: sans-serif; padding: 20px; }
                                    h1 { color: #171717; margin-bottom: 5px; }
                                    p { color: #666; font-size: 12px; margin-bottom: 20px; }
                                    table { width: 100%; border-collapse: collapse; font-size: 10px; }
                                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                                    th { bg-color: #f5f5f5; font-weight: bold; }
                                    .footer { margin-top: 20px; font-size: 8px; text-align: center; color: #999; }
                                </style>
                            </head>
                            <body>
                                <h1>${selectedReport?.title}</h1>
                                <p>Gerado em: ${new Date().toLocaleString('pt-BR')} | Período: ${startDate || 'Início'} até ${endDate || 'Hoje'}</p>
                                <table>
                                    <thead>
                                        <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
                                    </thead>
                                    <tbody>
                                        ${flattenedData.map((row: any) => `
                                            <tr>${headers.map(h => `<td>${row[h]}</td>`).join('')}</tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                                <div class="footer">Gerado por Renda Café POS - Sistema de Gestão Inteligente</div>
                                <script>window.print();</script>
                            </body>
                        </html>
                    `;
                    printWindow.document.write(html);
                    printWindow.document.close();
                }
            }
            
            setSelectedReport(null);
        } catch (error: any) {
            console.error(error);
            alert('Erro ao gerar relatório: ' + error.message);
        } finally {
            setIsGenerating(false);
        }
    };

    const filteredReports = ALL_REPORTS.filter((r: Report) =>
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

    const uniqueCategories = ['Todos', ...Array.from(new Set(ALL_REPORTS.map((r: Report) => r.category).filter(Boolean)))];

    return (
        <div className="space-y-6">
            {/* Mobile Header Structure */}
            <div className="md:hidden space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-neutral-900">Relatórios</h1>
                    <div className="flex gap-2">
                        <button onClick={handleSetThisMonth} className="p-2 bg-white border border-neutral-200 text-neutral-600 rounded-lg hover:bg-neutral-50" title="Este Mês">
                            <Calendar size={20} />
                        </button>
                        <button onClick={handleAdvancedFiltersClick} className="p-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800" title="Filtros Avançados">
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

                {/* Categories (Mobile: Select) */}
                <div className="w-full">
                    <Select
                        options={categories.map(c => ({ id: c.value, name: c.label }))}
                        value={selectedCategory}
                        valueType="id"
                        onChange={(val) => setSelectedCategory(val as ReportCategory | 'Todos')}
                        placeholder="Categoria"
                        icon={<Filter size={18} />}
                    />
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
                        <button onClick={handleSetThisMonth} className="px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-50 flex items-center gap-2 text-sm font-medium">
                            <Calendar size={16} /> Este Mês
                        </button>
                        <button onClick={handleAdvancedFiltersClick} className="px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 flex items-center gap-2 text-sm font-medium">
                            <Filter size={16} /> Filtros Avançados
                        </button>
                    </div>
                </div>

                {/* Categories Desktop */}
                <div className="w-64">
                    <Select
                        options={categories.map(c => ({ id: c.value, name: c.label }))}
                        value={selectedCategory}
                        valueType="id"
                        onChange={(val) => setSelectedCategory(val as ReportCategory | 'Todos')}
                        placeholder="Categoria"
                        icon={<Filter size={18} />}
                    />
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
                    {filteredReports.map((report: Report) => (
                        <div
                            key={report.id}
                            onClick={() => setSelectedReport(report)}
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
                {filteredReports.map((report: Report) => (
                    <div
                        key={`desktop-${report.id}`}
                        onClick={() => setSelectedReport(report)}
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

            {/* Modal de Geração de Relatório */}
            {selectedReport && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => !isGenerating && setSelectedReport(null)} />
                    <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-neutral-900">{selectedReport.title}</h3>
                                    <p className="text-sm text-neutral-500 mt-1">{selectedReport.description}</p>
                                </div>
                                <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-neutral-100 rounded-full text-neutral-500">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Data Inicial (Opcional)</label>
                                    <input 
                                        type="date" 
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full p-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:outline-none text-neutral-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Data Final (Opcional)</label>
                                    <input 
                                        type="date" 
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full p-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:outline-none text-neutral-900"
                                    />
                                </div>

                                {selectedReport && (
                                    <>
                                        {reportHasFilter(selectedReport.id, 'customer') && (
                                            <div>
                                                <label className="block text-sm font-medium text-neutral-700 mb-1">Cliente</label>
                                                <Select
                                                    options={[{ id: 'Todos', name: 'Todos os Clientes' }, ...reportCustomers]}
                                                    value={selectedReportCustomer}
                                                    valueType="id"
                                                    onChange={(val) => setSelectedReportCustomer(val as string)}
                                                    placeholder="Selecione o cliente"
                                                />
                                            </div>
                                        )}
                                        {reportHasFilter(selectedReport.id, 'category') && (
                                            <div>
                                                <label className="block text-sm font-medium text-neutral-700 mb-1">Categoria</label>
                                                <Select
                                                    options={[{ id: 'Todas', name: 'Todas as Categorias' }, ...reportCategories.map(c => ({ id: c, name: c }))]}
                                                    value={selectedReportCategory}
                                                    valueType="id"
                                                    onChange={(val) => setSelectedReportCategory(val as string)}
                                                    placeholder="Selecione a categoria"
                                                />
                                            </div>
                                        )}
                                        {reportHasFilter(selectedReport.id, 'machine') && (
                                            <div>
                                                <label className="block text-sm font-medium text-neutral-700 mb-1">Máquina</label>
                                                <Select
                                                    options={[{ id: 'Todas', name: 'Todas as Máquinas' }, ...reportMachines.map(m => ({ id: m, name: m }))]}
                                                    value={selectedReportMachine}
                                                    valueType="id"
                                                    onChange={(val) => setSelectedReportMachine(val as string)}
                                                    placeholder="Selecione a máquina"
                                                />
                                            </div>
                                        )}
                                        {reportHasFilter(selectedReport.id, 'size') && (
                                            <div>
                                                <label className="block text-sm font-medium text-neutral-700 mb-1">Tamanho</label>
                                                <Select
                                                    options={[{ id: 'Todos', name: 'Todos os Tamanhos' }, ...reportSizes.map(s => ({ id: s, name: s }))]}
                                                    value={selectedReportSize}
                                                    valueType="id"
                                                    onChange={(val) => setSelectedReportSize(val as string)}
                                                    placeholder="Selecione o tamanho"
                                                />
                                            </div>
                                        )}
                                    </>
                                )}
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-2">Formato de Exportação</label>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => setExportFormat('CSV')}
                                            className={`flex-1 py-2 px-3 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 transition-all ${exportFormat === 'CSV' ? 'bg-neutral-900 text-white border-neutral-900 shadow-md' : 'bg-white text-neutral-600 border-neutral-200'}`}
                                        >
                                            <Download size={16} /> Excel (CSV)
                                        </button>
                                        <button 
                                            onClick={() => setExportFormat('PDF')}
                                            className={`flex-1 py-2 px-3 rounded-lg border text-sm font-bold flex items-center justify-center gap-2 transition-all ${exportFormat === 'PDF' ? 'bg-neutral-900 text-white border-neutral-900 shadow-md' : 'bg-white text-neutral-600 border-neutral-200'}`}
                                        >
                                            <FileText size={16} /> Impressão / PDF
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mt-4">
                                    <p className="text-xs text-blue-800">
                                        {exportFormat === 'CSV' 
                                            ? 'Os dados brutos serão exportados em formato CSV compatível com Excel e Google Sheets.'
                                            : 'Será gerada uma visualização otimizada para impressão que você pode salvar como PDF.'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setSelectedReport(null)}
                                    className="flex-1 px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg font-medium hover:bg-neutral-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleGenerate}
                                    disabled={isGenerating}
                                    className="flex-1 px-4 py-2 bg-neutral-900 text-white rounded-lg font-bold hover:bg-neutral-800 flex items-center justify-center gap-2"
                                >
                                    {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                                    {isGenerating ? 'Baixando...' : 'Baixar Dados'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
