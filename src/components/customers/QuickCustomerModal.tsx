'use client';
import { useState } from 'react';
import { X, User, Phone, MapPin, Loader2, Save, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';
import { fetchCEPData, formatCEP } from '@/utils/documentValidation';

interface QuickCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCustomerCreated: (customer: { id: string; name: string; phone?: string; address?: string; cep?: string }) => void;
}

export function QuickCustomerModal({ isOpen, onClose, onCustomerCreated }: QuickCustomerModalProps) {
    const { showSuccess, showError, showWarning } = useFeedback();

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [cep, setCep] = useState('');
    const [address, setAddress] = useState('');
    const [searchingCep, setSearchingCep] = useState(false);
    const [saving, setSaving] = useState(false);

    if (!isOpen) return null;

    const formatPhone = (val: string) => {
        const digits = val.replace(/\D/g, '').slice(0, 11);
        if (digits.length <= 2) return digits;
        if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    };

    const handleSearchCEP = async () => {
        const cleanCep = cep.replace(/\D/g, '');
        if (cleanCep.length !== 8) {
            showWarning('Informe um CEP válido com 8 dígitos.', 'CEP Inválido');
            return;
        }
        setSearchingCep(true);
        try {
            const data = await fetchCEPData(cleanCep);
            const fullAddress = `${data.logradouro}, ${data.bairro} - ${data.localidade}/${data.uf}`;
            setAddress(fullAddress);
            setCep(data.cep || cleanCep);
        } catch (err: any) {
            showError(err.message || 'Erro ao buscar o CEP.', 'Erro no CEP');
        } finally {
            setSearchingCep(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            showWarning('Por favor, informe o nome do cliente.', 'Nome Obrigatório');
            return;
        }

        setSaving(true);
        try {
            const { data, error } = await supabase
                .from('customers')
                .insert([{
                    name: name.trim(),
                    phone: phone.trim() || null,
                    whatsapp: phone.trim() || null,
                    cep: cep.trim() || null,
                    address: address.trim() || null,
                    is_active: true
                }])
                .select()
                .single();

            if (error) throw error;

            showSuccess(`Cliente "${data.name}" cadastrado com sucesso!`, 'Cliente Salvo');
            onCustomerCreated(data);
            setName('');
            setPhone('');
            setCep('');
            setAddress('');
            onClose();
        } catch (err: any) {
            showError('Erro ao cadastrar cliente: ' + (err.message || 'Erro desconhecido'), 'Erro');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-neutral-100 overflow-hidden">
                {/* Header */}
                <div className="px-6 py-4 bg-gradient-to-r from-neutral-900 to-neutral-800 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-white/10 rounded-xl">
                            <Sparkles size={18} className="text-[#25D366]" />
                        </div>
                        <div>
                            <h3 className="font-bold text-sm">Novo Cliente</h3>
                            <p className="text-[11px] text-neutral-300">Cadastro rápido para orçamentos e vendas</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        type="button"
                        className="p-1.5 hover:bg-white/10 rounded-xl text-neutral-400 hover:text-white transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSave} className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                            <User size={14} className="text-[#25D366]" /> Nome do Cliente *
                        </label>
                        <input
                            type="text"
                            required
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Maria Silva"
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:bg-white focus:border-neutral-900 focus:ring-4 focus:ring-neutral-900/5 transition-all font-medium"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                            <Phone size={14} className="text-neutral-400" /> WhatsApp / Telefone
                        </label>
                        <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(formatPhone(e.target.value))}
                            placeholder="(00) 00000-0000"
                            maxLength={15}
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:bg-white focus:border-neutral-900 focus:ring-4 focus:ring-neutral-900/5 transition-all font-medium"
                        />
                    </div>

                    <div className="space-y-2 pt-1 border-t border-neutral-100">
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wide flex items-center gap-1.5">
                            <MapPin size={14} className="text-neutral-400" /> Localização / Endereço (Opcional)
                        </label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={cep}
                                onChange={(e) => setCep(formatCEP(e.target.value))}
                                onBlur={() => {
                                    if (cep.replace(/\D/g, '').length === 8 && !address) {
                                        handleSearchCEP();
                                    }
                                }}
                                placeholder="CEP: 00000-000"
                                maxLength={9}
                                className="w-36 px-3.5 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:bg-white focus:border-neutral-900 transition-all font-medium"
                            />
                            <button
                                type="button"
                                onClick={handleSearchCEP}
                                disabled={searchingCep}
                                className="px-3 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-1"
                            >
                                {searchingCep ? <Loader2 size={13} className="animate-spin" /> : 'Buscar CEP'}
                            </button>
                        </div>
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Rua, Número, Bairro, Cidade/UF"
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:bg-white focus:border-neutral-900 focus:ring-4 focus:ring-neutral-900/5 transition-all font-medium"
                        />
                    </div>

                    {/* Footer Actions */}
                    <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-neutral-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="px-4 py-2.5 text-xs font-bold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-all"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
                        >
                            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            {saving ? 'Cadastrando...' : 'Salvar e Selecionar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
