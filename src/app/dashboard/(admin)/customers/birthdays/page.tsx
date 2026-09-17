'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    Cake, ArrowLeft, Search, Calendar, PartyPopper, MessageCircle, 
    Zap, CheckCircle2, Loader2, Sparkles, Filter, X, Eye, Phone 
} from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

const MONTHS = [
    { id: '1', name: 'Janeiro' },
    { id: '2', name: 'Fevereiro' },
    { id: '3', name: 'Março' },
    { id: '4', name: 'Abril' },
    { id: '5', name: 'Maio' },
    { id: '6', name: 'Junho' },
    { id: '7', name: 'Julho' },
    { id: '8', name: 'Agosto' },
    { id: '9', name: 'Setembro' },
    { id: '10', name: 'Outubro' },
    { id: '11', name: 'Novembro' },
    { id: '12', name: 'Dezembro' },
];

export default function CustomerBirthdaysPage() {
    const { toast } = useFeedback();
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    const today = new Date();
    const currentMonthNum = today.getMonth() + 1;
    const currentDayNum = today.getDate();

    const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthNum.toString());
    const [selectedDay, setSelectedDay] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Modal de Envio de Mensagem de Aniversário
    const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
    const [customMessage, setCustomMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    useEffect(() => {
        fetchBirthdayCustomers();
    }, []);

    const fetchBirthdayCustomers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .not('birth_date', 'is', null)
                .order('name');
            
            if (error) throw error;
            setCustomers(data || []);
        } catch (err) {
            console.error('Erro ao buscar aniversariantes:', err);
        } finally {
            setLoading(false);
        }
    };

    // Função de extração de dia e mês de datas ISO/string sem desvio de Fuso Horário
    const parseBirthDate = (dateStr: string) => {
        if (!dateStr) return { day: null, month: null, year: null, formatted: 'Não informada' };
        const clean = dateStr.split('T')[0];
        const parts = clean.split('-');
        if (parts.length < 3) return { day: null, month: null, year: null, formatted: dateStr };
        
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const day = parseInt(parts[2], 10);
        
        const formatted = `${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}/${year}`;
        return { day, month, year, formatted };
    };

    // Processamento e marcação dos clientes
    const processedCustomers = customers.map(c => {
        const { day, month, year, formatted } = parseBirthDate(c.birth_date);
        const isToday = day === currentDayNum && month === currentMonthNum;
        const isThisMonth = month === currentMonthNum;
        
        let age = null;
        if (year) {
            age = today.getFullYear() - year;
        }

        return {
            ...c,
            birthDay: day,
            birthMonth: month,
            birthYear: year,
            formattedDate: formatted,
            isToday,
            isThisMonth,
            age
        };
    });

    // Filtros por Mês, Dia e Termo de busca
    const filteredCustomers = processedCustomers.filter(c => {
        if (!c.birthMonth) return false;

        // Filtro por Mês
        if (selectedMonth !== 'all' && c.birthMonth.toString() !== selectedMonth) {
            return false;
        }

        // Filtro por Dia
        if (selectedDay !== 'all' && c.birthDay.toString() !== selectedDay) {
            return false;
        }

        // Filtro por termo de busca
        if (searchTerm.trim()) {
            const term = searchTerm.toLowerCase().trim();
            const matchName = c.name?.toLowerCase().includes(term);
            const matchPhone = c.phone?.includes(term) || c.whatsapp?.includes(term);
            return matchName || matchPhone;
        }

        return true;
    });

    // Ordenar para mostrar quem faz aniversário hoje primeiro
    filteredCustomers.sort((a, b) => {
        if (a.isToday && !b.isToday) return -1;
        if (!a.isToday && b.isToday) return 1;
        if (a.birthDay !== b.birthDay) return (a.birthDay || 0) - (b.birthDay || 0);
        return a.name.localeCompare(b.name);
    });

    // Métricas
    const todayCount = processedCustomers.filter(c => c.isToday).length;
    const thisMonthCount = processedCustomers.filter(c => c.isThisMonth).length;

    // Gerar mensagem inicial para o cliente selecionado
    const handleOpenMessageModal = (customer: any) => {
        setSelectedCustomer(customer);
        const firstName = customer.name.split(' ')[0];
        const defaultMsg = `Olá *${firstName}*! 🥳\n\nToda a equipe da *Limãozinho Kids* passa por aqui para te desejar um *Feliz Aniversário!* 🎂🎈\n\nQue seu dia seja repleto de alegrias, saúde e momentos inesquecíveis! ✨\n\nVenha nos fazer uma visita para comemorarmos juntos! 🎉`;
        setCustomMessage(defaultMsg);
    };

    // Enviar via Evolution API
    const handleSendViaApi = async () => {
        if (!selectedCustomer || !customMessage.trim()) return;
        const phone = selectedCustomer.whatsapp || selectedCustomer.phone;
        if (!phone) {
            toast.warning('Cliente não possui telefone cadastrado.');
            return;
        }

        let cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length >= 10 && !cleanPhone.startsWith('55')) {
            cleanPhone = `55${cleanPhone}`;
        }

        setIsSending(true);
        try {
            const res = await fetch('/api/whatsapp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: cleanPhone,
                    message: customMessage
                })
            });

            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || 'Falha ao enviar mensagem.');

            toast.success(`Mensagem de aniversário enviada com sucesso para ${selectedCustomer.name}! 🎉`);
            setSelectedCustomer(null);
        } catch (err: any) {
            toast.error('Erro ao enviar via API: ' + (err.message || 'Verifique a conexão em Configurações.'));
        } finally {
            setIsSending(false);
        }
    };

    // Abrir no WhatsApp Web (Manual)
    const handleSendViaWhatsAppWeb = (customer: any, messageToSend?: string) => {
        const phone = customer.whatsapp || customer.phone;
        if (!phone) {
            toast.warning('Cliente não possui telefone cadastrado.');
            return;
        }

        let cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length <= 11) {
            if (cleanPhone.startsWith('0')) cleanPhone = cleanPhone.substring(1);
            cleanPhone = `55${cleanPhone}`;
        }

        const firstName = customer.name.split(' ')[0];
        const msg = messageToSend || customMessage || `Olá *${firstName}*! 🥳\n\nToda a equipe da *Limãozinho Kids* passa por aqui para te desejar um *Feliz Aniversário!* 🎂🎈\n\nQue seu dia seja repleto de alegrias! ✨`;

        const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(msg)}`;
        window.open(url, '_blank');
    };

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-16">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                    <Link 
                        href="/dashboard/customers" 
                        className="p-2 hover:bg-neutral-100 rounded-full transition-colors text-neutral-600"
                    >
                        <ArrowLeft size={22} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
                            <Cake className="text-pink-500" size={26} />
                            Aniversariantes
                        </h1>
                        <p className="text-neutral-500 text-sm">Filtre por dia e mês para parabenizar seus clientes via WhatsApp.</p>
                    </div>
                </div>
            </div>

            {/* Metric Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div 
                    onClick={() => {
                        setSelectedMonth(currentMonthNum.toString());
                        setSelectedDay(currentDayNum.toString());
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedMonth === currentMonthNum.toString() && selectedDay === currentDayNum.toString()
                            ? 'bg-pink-500 text-white border-pink-600 shadow-md ring-2 ring-pink-300'
                            : 'bg-white text-neutral-900 border-neutral-200 hover:border-pink-300'
                    }`}
                >
                    <div>
                        <p className={`text-xs font-bold uppercase tracking-wider ${selectedMonth === currentMonthNum.toString() && selectedDay === currentDayNum.toString() ? 'text-pink-100' : 'text-pink-600'}`}>
                            Aniversariantes de Hoje
                        </p>
                        <p className="text-2xl font-black mt-0.5">{todayCount}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${selectedMonth === currentMonthNum.toString() && selectedDay === currentDayNum.toString() ? 'bg-pink-600 text-white' : 'bg-pink-50 text-pink-600'}`}>
                        <PartyPopper size={24} />
                    </div>
                </div>

                <div 
                    onClick={() => {
                        setSelectedMonth(currentMonthNum.toString());
                        setSelectedDay('all');
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedMonth === currentMonthNum.toString() && selectedDay === 'all'
                            ? 'bg-neutral-900 text-white border-neutral-800 shadow-md'
                            : 'bg-white text-neutral-900 border-neutral-200 hover:border-neutral-400'
                    }`}
                >
                    <div>
                        <p className={`text-xs font-bold uppercase tracking-wider ${selectedMonth === currentMonthNum.toString() && selectedDay === 'all' ? 'text-neutral-300' : 'text-neutral-500'}`}>
                            Este Mês ({MONTHS.find(m => m.id === currentMonthNum.toString())?.name})
                        </p>
                        <p className="text-2xl font-black mt-0.5">{thisMonthCount}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${selectedMonth === currentMonthNum.toString() && selectedDay === 'all' ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-800'}`}>
                        <Calendar size={24} />
                    </div>
                </div>

                <div 
                    onClick={() => {
                        setSelectedMonth('all');
                        setSelectedDay('all');
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selectedMonth === 'all' && selectedDay === 'all'
                            ? 'bg-blue-600 text-white border-blue-700 shadow-md'
                            : 'bg-white text-neutral-900 border-neutral-200 hover:border-blue-300'
                    }`}
                >
                    <div>
                        <p className={`text-xs font-bold uppercase tracking-wider ${selectedMonth === 'all' && selectedDay === 'all' ? 'text-blue-100' : 'text-blue-600'}`}>
                            Total com Data Cadastrada
                        </p>
                        <p className="text-2xl font-black mt-0.5">{processedCustomers.length}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${selectedMonth === 'all' && selectedDay === 'all' ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-600'}`}>
                        <Cake size={24} />
                    </div>
                </div>
            </div>

            {/* Control Bar: Filters & Search */}
            <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Atalhos Rápidos */}
                    <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                        <button
                            onClick={() => {
                                setSelectedMonth(currentMonthNum.toString());
                                setSelectedDay(currentDayNum.toString());
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                                selectedMonth === currentMonthNum.toString() && selectedDay === currentDayNum.toString()
                                    ? 'bg-pink-500 text-white shadow-xs'
                                    : 'bg-pink-50 text-pink-700 hover:bg-pink-100'
                            }`}
                        >
                            <PartyPopper size={14} /> Hoje ({currentDayNum}/{currentMonthNum})
                        </button>
                        <button
                            onClick={() => {
                                setSelectedMonth(currentMonthNum.toString());
                                setSelectedDay('all');
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                                selectedMonth === currentMonthNum.toString() && selectedDay === 'all'
                                    ? 'bg-neutral-900 text-white shadow-xs'
                                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                            }`}
                        >
                            <Calendar size={14} /> Este Mês
                        </button>
                        <button
                            onClick={() => {
                                setSelectedMonth('all');
                                setSelectedDay('all');
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                                selectedMonth === 'all' && selectedDay === 'all'
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                            }`}
                        >
                            Todos os Meses
                        </button>
                    </div>

                    {/* Campo de Pesquisa de Cliente */}
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                        <input
                            type="text"
                            placeholder="Buscar cliente por nome ou telefone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-8 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-pink-500"
                        />
                        {searchTerm && (
                            <button onClick={() => setSearchTerm('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                                <X size={14} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Seletores de Mês e Dia */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-neutral-100">
                    <div>
                        <label className="block text-[11px] font-bold text-neutral-500 uppercase mb-1">Filtrar Mês</label>
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="w-full p-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-800 outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer"
                        >
                            <option value="all">🗓️ Todos os Meses</option>
                            {MONTHS.map(m => (
                                <option key={m.id} value={m.id}>
                                    {m.name} {m.id === currentMonthNum.toString() ? '(Mês Atual)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-neutral-500 uppercase mb-1">Filtrar Dia</label>
                        <select
                            value={selectedDay}
                            onChange={(e) => setSelectedDay(e.target.value)}
                            className="w-full p-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-800 outline-none focus:ring-2 focus:ring-pink-500 cursor-pointer"
                        >
                            <option value="all">📅 Todos os Dias (1 a 31)</option>
                            {Array.from({ length: 31 }, (_, i) => (i + 1).toString()).map(d => (
                                <option key={d} value={d}>
                                    Dia {d} {selectedMonth === currentMonthNum.toString() && d === currentDayNum.toString() ? '(Hoje)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="sm:col-span-2 flex items-end justify-between text-xs text-neutral-500 font-medium">
                        <div>
                            Exibindo <span className="font-bold text-neutral-900">{filteredCustomers.length}</span> cliente(s)
                        </div>
                        {(selectedMonth !== 'all' || selectedDay !== 'all' || searchTerm) && (
                            <button
                                onClick={() => {
                                    setSelectedMonth('all');
                                    setSelectedDay('all');
                                    setSearchTerm('');
                                }}
                                className="text-pink-600 font-bold hover:underline flex items-center gap-1"
                            >
                                <X size={12} /> Limpar Filtros
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* List Table */}
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Cliente</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Contato</th>
                                <th className="px-6 py-3.5 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Aniversário</th>
                                <th className="px-6 py-3.5 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Idade</th>
                                <th className="px-6 py-3.5 text-right text-xs font-bold text-neutral-500 uppercase tracking-wider">Ações WhatsApp</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-400 text-xs">
                                        <Loader2 className="animate-spin inline mr-2 text-pink-500" size={18} />
                                        Carregando aniversariantes...
                                    </td>
                                </tr>
                            ) : filteredCustomers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-neutral-500 text-xs">
                                        Nenhum cliente aniversariante encontrado para os filtros selecionados.
                                    </td>
                                </tr>
                            ) : (
                                filteredCustomers.map(c => (
                                    <tr key={c.id} className={c.isToday ? 'bg-pink-50/50 hover:bg-pink-50 transition-colors' : 'hover:bg-neutral-50 transition-colors'}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-xs text-neutral-900">{c.name}</span>
                                                {c.isToday && (
                                                    <span className="bg-pink-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs animate-pulse">
                                                        <PartyPopper size={10} /> HOJE!
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-neutral-600">
                                            {c.whatsapp || c.phone || 'Sem telefone'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-xs font-bold text-neutral-800">
                                            {c.formattedDate}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-xs text-neutral-500">
                                            {c.age ? `${c.age} anos` : '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex justify-end items-center gap-2">
                                                {/* Botão de Envio via API / Modal */}
                                                <button
                                                    onClick={() => handleOpenMessageModal(c)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] hover:bg-[#1ebd5b] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                                                    title="Parabenizar cliente via WhatsApp"
                                                >
                                                    <MessageCircle size={14} />
                                                    <span>Parabenizar</span>
                                                </button>

                                                <Link
                                                    href={`/dashboard/customers/${c.id}`}
                                                    className="p-2 text-neutral-500 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors"
                                                    title="Ver Detalhes do Cliente"
                                                >
                                                    <Eye size={16} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile View Cards */}
                <div className="md:hidden divide-y divide-neutral-100">
                    {loading ? (
                        <div className="p-8 text-center text-neutral-400 text-xs">Carregando aniversariantes...</div>
                    ) : filteredCustomers.length === 0 ? (
                        <div className="p-8 text-center text-neutral-500 text-xs">Nenhum cliente aniversariante encontrado.</div>
                    ) : (
                        filteredCustomers.map(c => (
                            <div key={c.id} className={`p-4 space-y-3 ${c.isToday ? 'bg-pink-50/40' : ''}`}>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-neutral-900 text-xs">{c.name}</h3>
                                            {c.isToday && (
                                                <span className="bg-pink-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                                                    HOJE!
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-neutral-500 mt-0.5">{c.whatsapp || c.phone}</p>
                                    </div>
                                    <span className="text-xs font-extrabold text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded-lg">
                                        {c.formattedDate}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-[11px] text-neutral-500">{c.age ? `${c.age} anos` : ''}</span>
                                    <button
                                        onClick={() => handleOpenMessageModal(c)}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] text-white text-xs font-bold rounded-xl"
                                    >
                                        <MessageCircle size={14} /> Parabenizar WhatsApp
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Modal de Envio da Mensagem de Aniversário */}
            {selectedCustomer && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
                        <button 
                            onClick={() => setSelectedCustomer(null)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100"
                        >
                            <X size={20} />
                        </button>

                        <div>
                            <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                                <PartyPopper size={22} className="text-pink-500" /> Parabenizar {selectedCustomer.name}
                            </h3>
                            <p className="text-xs text-neutral-500 mt-0.5">Envie uma mensagem personalizada diretamente no WhatsApp do cliente.</p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-neutral-700 mb-1">Mensagem de Aniversário:</label>
                            <textarea
                                value={customMessage}
                                onChange={(e) => setCustomMessage(e.target.value)}
                                rows={6}
                                className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-pink-500 leading-relaxed font-sans"
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => handleSendViaWhatsAppWeb(selectedCustomer)}
                                className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs rounded-xl transition-colors"
                            >
                                Abrir no WhatsApp Web
                            </button>
                            <button
                                type="button"
                                onClick={handleSendViaApi}
                                disabled={isSending || !customMessage.trim()}
                                className="px-5 py-2 bg-[#25D366] hover:bg-[#1ebd5b] text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                            >
                                {isSending ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                                <span>Enviar via Evolution API</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
