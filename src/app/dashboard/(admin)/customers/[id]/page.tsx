'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
    ArrowLeft, User, Mail, Phone, MessageCircle, 
    MapPin, Calendar, Cake, Heart, Edit, 
    Trash2, ShoppingBag, ArrowRight, Notebook, AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function CustomerDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { confirm, toast } = useFeedback();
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
        const ok = await confirm({
            title: 'Excluir Cliente',
            message: 'Tem certeza que deseja excluir este cliente? Esta ação é irreversível.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        try {
            const { error } = await supabase.from('customers').delete().eq('id', params.id);
            if (error) throw error;
            toast.success('Cliente excluído com sucesso!');
            router.push('/dashboard/customers');
        } catch (error: any) {
            console.error('Error deleting:', error);
            toast.error('Erro ao excluir cliente. Verifique se ele possui vendas vinculadas.');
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
                        <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-3">
                            {customer.name}
                            {(customer.is_active === false || customer.status === 'inactive') && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase bg-red-100 text-red-700">
                                    <AlertCircle size={14} /> Inativo
                                </span>
                            )}
                        </h1>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/dashboard/customers/${params.id}/edit`} className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm font-bold text-neutral-700 hover:bg-neutral-50 transition-colors">
                        <Edit size={18} /> Editar
                    </Link>
                    <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-sm font-bold text-red-600 hover:bg-red-100 transition-colors">
                        <Trash2 size={18} /> Excluir
                    </button>
                </div>
            </div>

            {/* Inactivity Summary Banner */}
            {(() => {
                const lastSale = sales[0];
                if (lastSale) {
                    const diffTime = Math.abs(new Date().getTime() - new Date(lastSale.created_at).getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    if (diffDays > 30) {
                        return (
                            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center gap-4">
                                <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                                    <AlertCircle size={20} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-amber-900">Cliente Ausente</p>
                                    <p className="text-xs text-amber-700">Última compra realizada há <strong>{diffDays} dias</strong> ({new Date(lastSale.created_at).toLocaleDateString('pt-BR')}).</p>
                                </div>
                            </div>
                        );
                    }
                } else {
                    return (
                        <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex items-center gap-4">
                            <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                                <ShoppingBag size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-blue-900">Novo Cliente</p>
                                <p className="text-xs text-blue-700">Ainda não realizou nenhuma compra no sistema.</p>
                            </div>
                        </div>
                    );
                }
                return null;
            })()}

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
                            {(() => {
                                const contactPhone = customer.whatsapp || (customer.phone && !customer.phone.includes('Calcinha:') ? customer.phone : null);
                                return (
                                    <>
                                        <a href={`tel:${contactPhone || ''}`} className={`flex items-center gap-4 p-3 rounded-lg transition-colors group border ${contactPhone ? 'bg-neutral-50 hover:bg-neutral-100 border-neutral-100' : 'bg-neutral-50 opacity-50 cursor-not-allowed'}`} onClick={e => !contactPhone && e.preventDefault()}>
                                            <div className={`p-2 rounded-md ${contactPhone ? 'bg-neutral-900 text-white' : 'bg-neutral-400 text-white'}`}>
                                                <Phone size={18} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-neutral-500 uppercase">Telefone</p>
                                                <p className="text-neutral-900 font-bold">{contactPhone || 'Não informado'}</p>
                                            </div>
                                        </a>

                                        <Link 
                                            href={`/dashboard/chat?number=${contactPhone?.replace(/\D/g, '') || ''}&name=${encodeURIComponent(customer.name || '')}`} 
                                            className={`flex items-center gap-4 p-3 rounded-lg transition-colors group border ${contactPhone ? 'bg-green-50 hover:bg-green-100 border-green-100' : 'bg-neutral-50 opacity-50 cursor-not-allowed'}`} 
                                            onClick={e => !contactPhone && e.preventDefault()}
                                        >
                                            <div className={`p-2 rounded-md ${contactPhone ? 'bg-green-600 text-white' : 'bg-neutral-400 text-white'}`}>
                                                <MessageCircle size={18} />
                                            </div>
                                            <div>
                                                <p className={`text-xs font-bold uppercase ${contactPhone ? 'text-green-700' : 'text-neutral-500'}`}>WhatsApp</p>
                                                <p className={`font-bold ${contactPhone ? 'text-green-900' : 'text-neutral-700'}`}>{contactPhone ? 'Abrir no Chat Interno' : 'Não informado'}</p>
                                            </div>
                                        </Link>
                                    </>
                                );
                            })()}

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

                    {/* Measurements Card */}
                    {(customer.measurements || (customer.phone && customer.phone.includes('Calcinha:'))) && (
                        <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                            <div className="p-4 bg-pink-50 border-b border-pink-100 font-bold text-pink-900 flex items-center gap-2">
                                <Heart size={18} /> Medidas / Numeração
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-2 gap-4">
                                    {(() => {
                                        const text = customer.measurements || customer.phone;
                                        const parseSizes = (str: string) => {
                                            if (!str) return null;
                                            // 1. Try matching with "cm" suffix
                                            let match = str.match(/Calcinha:\s*(.*?)cm\s*\|\s*Sutiã:\s*(.*?)cm/);
                                            if (match) return { calcinha: match[1].trim(), sutia: match[2].trim(), hasCm: true };
                                            // 2. Try matching without "cm" suffix
                                            match = str.match(/Calcinha:\s*(.*?)\s*\|\s*Sutiã:\s*(.*)/);
                                            if (match) return { calcinha: match[1].trim(), sutia: match[2].trim(), hasCm: false };
                                            return null;
                                        };
                                        const parsed = parseSizes(text);
                                        if (parsed) {
                                            return (
                                                <>
                                                    <div className="bg-pink-50/50 p-3 rounded-lg border border-pink-100">
                                                        <p className="text-[10px] font-bold text-pink-700 uppercase">Calcinha</p>
                                                        <p className="text-lg font-bold text-pink-900">
                                                            {parsed.calcinha}
                                                            {parsed.hasCm && <span className="text-xs ml-0.5">cm</span>}
                                                        </p>
                                                    </div>
                                                    <div className="bg-pink-50/50 p-3 rounded-lg border border-pink-100">
                                                        <p className="text-[10px] font-bold text-pink-700 uppercase">Sutiã</p>
                                                        <p className="text-lg font-bold text-pink-900">
                                                            {parsed.sutia}
                                                            {parsed.hasCm && <span className="text-xs ml-0.5">cm</span>}
                                                        </p>
                                                    </div>
                                                </>
                                            );
                                        }
                                        return <p className="col-span-2 text-sm text-neutral-500 italic">{text}</p>;
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}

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
