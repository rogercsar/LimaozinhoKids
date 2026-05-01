'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
    ArrowLeft, User, Mail, Phone, MessageCircle, 
    MapPin, Calendar, Cake, Heart, Edit, 
    Trash2, ShoppingBag, ArrowRight, Notebook
} from 'lucide-react';
import Link from 'next/link';

export default function CustomerDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [customer, setCustomer] = useState<any>(null);
    const [sales, setSales] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchCustomerDetails();
        }
    }, [params.id]);

    const fetchCustomerDetails = async () => {
        setLoading(true);
        try {
            // 1. Fetch Customer Info
            const { data: customerData, error: customerError } = await supabase
                .from('customers')
                .select('*')
                .eq('id', params.id)
                .single();

            if (customerError) throw customerError;
            setCustomer(customerData);

            // 2. Fetch Sales History
            const { data: salesData, error: salesError } = await supabase
                .from('sales')
                .select('*, sale_items(products(name))')
                .eq('customer_id', params.id)
                .order('created_at', { ascending: false });

            if (salesError) throw salesError;
            setSales(salesData || []);

        } catch (error) {
            console.error('Error fetching customer details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Tem certeza que deseja excluir este cliente?')) return;
        try {
            const { error } = await supabase.from('customers').delete().eq('id', params.id);
            if (error) throw error;
            router.push('/dashboard/customers');
        } catch (error) {
            console.error('Error deleting:', error);
            alert('Erro ao excluir cliente. Verifique se ele possui vendas vinculadas.');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
            </div>
        );
    }

    if (!customer) {
        return (
            <div className="text-center py-20">
                <p className="text-neutral-500 text-lg">Cliente não encontrado.</p>
                <button onClick={() => router.back()} className="mt-4 text-blue-600 hover:underline">Voltar</button>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                        <ArrowLeft size={24} className="text-neutral-600" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 text-sm text-neutral-500 mb-1">
                            <User size={14} /> Cliente
                        </div>
                        <h1 className="text-2xl font-bold text-neutral-900">{customer.name}</h1>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm font-bold text-neutral-700 hover:bg-neutral-50 transition-colors">
                        <Edit size={18} /> Editar
                    </button>
                    <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-sm font-bold text-red-600 hover:bg-red-100 transition-colors">
                        <Trash2 size={18} /> Excluir
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <User size={18} /> Informações do Cadastro
                        </div>
                        <div className="p-6 grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Data de Nascimento</label>
                                <p className="text-neutral-900 font-medium mt-1 flex items-center gap-2">
                                    <Cake size={16} className="text-pink-400" />
                                    {customer.birth_date ? new Date(customer.birth_date).toLocaleDateString('pt-BR') : 'Não informado'}
                                </p>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Sexo / Gênero</label>
                                <p className="text-neutral-900 font-medium mt-1 flex items-center gap-2">
                                    <Heart size={16} className="text-red-400" />
                                    {customer.gender === 'M' ? 'Masculino' : customer.gender === 'F' ? 'Feminino' : customer.gender === 'O' ? 'Outro' : 'Não informado'}
                                </p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Endereço de Entrega/Cobrança</label>
                                <p className="text-neutral-900 font-medium mt-1 flex items-center gap-2">
                                    <MapPin size={16} className="text-neutral-400" />
                                    {customer.address || 'Não informado'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Sales History */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <ShoppingBag size={18} /> Histórico de Compras
                            </div>
                            <span className="text-xs bg-neutral-200 text-neutral-700 px-2 py-1 rounded-full">{sales.length} vendas</span>
                        </div>
                        <div className="overflow-x-auto">
                            {sales.length === 0 ? (
                                <div className="p-8 text-center text-neutral-500 italic">
                                    Este cliente ainda não realizou compras.
                                </div>
                            ) : (
                                <table className="min-w-full divide-y divide-neutral-100">
                                    <thead className="bg-neutral-50/50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-bold text-neutral-500 uppercase">Data</th>
                                            <th className="px-4 py-3 text-left text-xs font-bold text-neutral-500 uppercase">Produtos</th>
                                            <th className="px-4 py-3 text-left text-xs font-bold text-neutral-500 uppercase">Pagamento</th>
                                            <th className="px-4 py-3 text-left text-xs font-bold text-neutral-500 uppercase">Status</th>
                                            <th className="px-4 py-3 text-right text-xs font-bold text-neutral-500 uppercase">Total</th>
                                            <th className="px-4 py-3"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-100">
                                        {sales.map(sale => {
                                            const productNames = sale.sale_items?.map((item: any) => item.products?.name).filter(Boolean).join(', ') || 'Produtos não encontrados';
                                            return (
                                                <tr key={sale.id} className="hover:bg-neutral-50 transition-colors">
                                                    <td className="px-4 py-3 whitespace-nowrap text-sm text-neutral-900 font-medium">
                                                        {new Date(sale.created_at).toLocaleDateString('pt-BR')}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-neutral-600 max-w-[150px] truncate" title={productNames}>
                                                        {productNames}
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className="text-xs font-bold px-2 py-1 bg-neutral-100 text-neutral-600 rounded-md uppercase">
                                                            {sale.payment_method}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap">
                                                        <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase ${
                                                            sale.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                            sale.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                                            'bg-neutral-100 text-neutral-600'
                                                        }`}>
                                                            {sale.status === 'completed' ? 'Concluída' : sale.status === 'pending' ? 'Pendente' : sale.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-bold text-neutral-900">
                                                        R$ {sale.total_amount.toFixed(2)}
                                                    </td>
                                                    <td className="px-4 py-4 text-right">
                                                        <button className="text-neutral-400 hover:text-neutral-900">
                                                            <ArrowRight size={16} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Contact Sidebar */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900">
                            Canais de Contato
                        </div>
                        <div className="p-6 space-y-4">
                            <a href={`tel:${customer.phone}`} className="flex items-center gap-4 p-3 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition-colors group">
                                <div className="p-2 bg-neutral-900 text-white rounded-md">
                                    <Phone size={18} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-neutral-500 uppercase">Telefone</p>
                                    <p className="text-neutral-900 font-bold">{customer.phone || 'Não informado'}</p>
                                </div>
                            </a>

                            <a href={`https://wa.me/55${customer.phone?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors group border border-green-100">
                                <div className="p-2 bg-green-600 text-white rounded-md">
                                    <MessageCircle size={18} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-green-700 uppercase">WhatsApp</p>
                                    <p className="text-green-900 font-bold">Enviar Mensagem</p>
                                </div>
                            </a>

                            <a href={`mailto:${customer.email}`} className={`flex items-center gap-4 p-3 rounded-lg transition-colors group border ${customer.email ? 'bg-blue-50 border-blue-100 hover:bg-blue-100' : 'bg-neutral-50 opacity-50 cursor-not-allowed'}`} onClick={e => !customer.email && e.preventDefault()}>
                                <div className={`p-2 rounded-md ${customer.email ? 'bg-blue-600 text-white' : 'bg-neutral-400 text-white'}`}>
                                    <Mail size={18} />
                                </div>
                                <div>
                                    <p className={`text-xs font-bold uppercase ${customer.email ? 'text-blue-700' : 'text-neutral-500'}`}>E-mail</p>
                                    <p className={`font-bold ${customer.email ? 'text-blue-900' : 'text-neutral-400'}`}>{customer.email || 'Não informado'}</p>
                                </div>
                            </a>
                        </div>
                    </div>

                    {/* Notes Card */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-amber-50 border-b border-amber-100 font-bold text-amber-900 flex items-center gap-2">
                            <Notebook size={18} /> Notas / Observações
                        </div>
                        <div className="p-6 text-sm text-neutral-600 leading-relaxed italic">
                            {customer.notes || 'Nenhuma observação cadastrada para este cliente.'}
                        </div>
                    </div>

                    {/* Meta Info */}
                    <div className="bg-neutral-900 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
                        <div className="relative z-10">
                            <p className="text-neutral-400 text-xs font-bold uppercase tracking-wider mb-1">Cliente Desde</p>
                            <div className="flex items-center gap-2 text-xl font-bold mb-2">
                                <Calendar size={20} className="text-blue-400" />
                                {new Date(customer.created_at).toLocaleDateString('pt-BR')}
                            </div>
                        </div>
                        <User className="absolute -right-4 -bottom-4 w-24 h-24 text-white/5 rotate-12" />
                    </div>
                </div>
            </div>
        </div>
    );
}
