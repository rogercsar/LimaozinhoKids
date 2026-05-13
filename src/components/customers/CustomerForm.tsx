'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Save, Users } from 'lucide-react';
import { useRef } from 'react';
import Select from '@/components/ui/Select';


export function CustomerForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: () => void }) {
    const hasInitialized = useRef(false);
    const [isDirty, setIsDirty] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialData || {
        name: '',
        email: '',
        phone: '',
        whatsapp: '',
        birth_date: '',
        gender: '',
        is_active: true,
        address: '',
        notes: ''
    });

    const parsePhoneToSizes = (phone: string) => {
        const match = phone?.match(/Calcinha: (.*)cm \| Sutiã: (.*)cm/);
        if (match) return { calcinha: match[1], sutia: match[2] };
        return { calcinha: '', sutia: '' };
    };

    const [sizes, setSizes] = useState({ calcinha: '', sutia: '' });

    useEffect(() => {
        if (initialData && !hasInitialized.current) {
            if (initialData?.measurements) {
                setSizes(parsePhoneToSizes(initialData.measurements));
            } else if (initialData?.phone) {
                setSizes(parsePhoneToSizes(initialData.phone));
            }
            setFormData(initialData);
            hasInitialized.current = true;
        }
    }, [initialData]);

    // Warn before closing tab if there are unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setIsDirty(true);
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setIsDirty(true);
        setSizes({ ...sizes, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setIsDirty(false);

        try {
            const dataToSave = { 
                ...formData,
                phone: formData.whatsapp || formData.phone, // Telefone real
                measurements: `Calcinha: ${sizes.calcinha || 'N/A'}cm | Sutiã: ${sizes.sutia || 'N/A'}cm`,
                birth_date: formData.birth_date || null,
                email: formData.email || null,
                gender: formData.gender || null
            };

            let error;
            if (formData.id) {
                // Update
                const { error: updateError } = await supabase
                    .from('customers')
                    .update(dataToSave)
                    .eq('id', formData.id);
                error = updateError;
            } else {
                // Insert
                const { error: insertError } = await supabase
                    .from('customers')
                    .insert([dataToSave]);
                error = insertError;
            }

            if (error) throw error;

            alert('Cliente salvo com sucesso!');
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Error saving customer:', error);
            alert('Erro ao salvar cliente. Verifique se o e-mail já existe.');
        } finally {
            setLoading(false);
        }
    };


    const inputClassName = "mt-1 block w-full rounded-md border border-neutral-300 p-2 text-neutral-900 focus:ring-neutral-900 focus:border-neutral-900";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Nome Completo</label>
                    <input required name="name" value={formData.name} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">E-mail</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">WhatsApp / Telefone Real</label>
                    <input name="whatsapp" value={formData.whatsapp} onChange={handleChange} className={inputClassName} />
                </div>
                
                {/* Numeração Section */}
                <div className="md:col-span-2 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                    <h3 className="text-sm font-bold text-neutral-900 mb-3">Numeração (em cm)</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-neutral-700">Calcinha</label>
                            <div className="relative mt-1">
                                <input name="calcinha" value={sizes.calcinha} onChange={handleSizeChange} className={`pr-8 ${inputClassName}`} placeholder="Ex: 40" />
                                <span className="absolute right-3 top-2.5 text-neutral-500 text-sm">cm</span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-neutral-700">Sutiã</label>
                            <div className="relative mt-1">
                                <input name="sutia" value={sizes.sutia} onChange={handleSizeChange} className={`pr-8 ${inputClassName}`} placeholder="Ex: 42" />
                                <span className="absolute right-3 top-2.5 text-neutral-500 text-sm">cm</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-neutral-700">Data de Nascimento</label>
                    <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className={inputClassName} />
                </div>
                <div className="space-y-1">
                    <Select
                        label="Sexo"
                        options={[
                            { id: 'F', name: 'Feminino' },
                            { id: 'M', name: 'Masculino' },
                            { id: 'O', name: 'Outro' }
                        ]}
                        value={formData.gender}
                        valueType="id"
                        onChange={(val) => setFormData({ ...formData, gender: val })}
                        placeholder="Selecione"
                        icon={<Users size={18} />}
                    />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Endereço Completo</label>
                    <input name="address" value={formData.address} onChange={handleChange} className={inputClassName} placeholder="Rua, Número, Bairro, Cidade" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Observações</label>
                    <textarea name="notes" value={formData.notes} onChange={handleChange} className={inputClassName} rows={3} />
                </div>
                <div className="md:col-span-2">
                    <label className="flex items-center gap-3 p-4 bg-neutral-50 rounded-xl border border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors">
                        <input 
                            type="checkbox" 
                            name="is_active" 
                            checked={formData.is_active} 
                            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                            className="w-5 h-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900" 
                        />
                        <div>
                            <p className="text-sm font-bold text-neutral-900">Cliente Ativo</p>
                            <p className="text-xs text-neutral-500">Desative para ocultar o cliente de buscas rápidas ou marcar como inativo.</p>
                        </div>
                    </label>
                </div>
            </div>
            <div className="flex justify-end pt-4">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800">
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                    Salvar Cliente
                </button>
            </div>
        </form>
    );
}

