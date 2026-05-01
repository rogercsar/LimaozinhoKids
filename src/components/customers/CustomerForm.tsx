'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Save } from 'lucide-react';


export function CustomerForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: () => void }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialData || {
        name: '',
        email: '',
        phone: '',
        whatsapp: '',
        birth_date: '',
        gender: '',
        address: '',
        notes: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const dataToSave = { 
                ...formData,
                birth_date: formData.birth_date || null,
                email: formData.email || null,
                gender: formData.gender || null
            };

            const { data, error } = await supabase
                .from('customers')
                .insert([dataToSave])
                .select()
                .single();


            if (error) throw error;

            alert('Cliente salvo com sucesso!');
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Error saving customer:', error);
            alert('Erro ao salvar cliente. Verifique se o e-mail ou telefone já existem.');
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
                    <label className="block text-sm font-medium text-neutral-700">Telefone</label>
                    <input required name="phone" value={formData.phone} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">WhatsApp</label>
                    <input name="whatsapp" value={formData.whatsapp} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Data de Nascimento</label>
                    <input type="date" name="birth_date" value={formData.birth_date} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Sexo</label>
                    <select name="gender" value={formData.gender} onChange={handleChange} className={inputClassName}>
                        <option value="">Selecione</option>
                        <option value="F">Feminino</option>
                        <option value="M">Masculino</option>
                        <option value="O">Outro</option>
                    </select>
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Endereço Completo</label>
                    <input name="address" value={formData.address} onChange={handleChange} className={inputClassName} placeholder="Rua, Número, Bairro, Cidade" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Observações</label>
                    <textarea name="notes" value={formData.notes} onChange={handleChange} className={inputClassName} rows={3} />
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
