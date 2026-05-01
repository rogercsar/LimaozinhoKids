'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Save } from 'lucide-react';

export function SupplierForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: (supplier?: any) => void }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialData || {
        name: '',
        cnpj: '',
        email: '',
        contact_name: '',
        phone: '',
        address: '',
        products: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Removing id if it exists, as supabase handles it (unless we are updating, but for now assuming new)
            // But if initialData has ID, we might be editing. The prompt said "create new", but good to be safe.
            // For now, let's stick to the brief: "cadastrar um novo fornecedor".

        try {
            let error;
            let data;

            if (formData.id) {
                // Update
                const { error: updateError, data: updateData } = await supabase
                    .from('suppliers')
                    .update(formData)
                    .eq('id', formData.id)
                    .select()
                    .single();
                error = updateError;
                data = updateData;
            } else {
                // Create
                const { error: insertError, data: insertData } = await supabase
                    .from('suppliers')
                    .insert([formData])
                    .select()
                    .single();
                error = insertError;
                data = insertData;
            }

            if (error) throw error;

            alert('Fornecedor salvo com sucesso!');
            if (onSuccess && data) onSuccess(data); 

        } catch (error) {
            console.error('Error saving supplier:', error);
            alert('Erro ao salvar fornecedor. Verifique os dados e tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    const inputClassName = "mt-1 block w-full rounded-md border border-neutral-300 p-2 text-neutral-900 focus:ring-neutral-900 focus:border-neutral-900";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Razão Social / Nome</label>
                    <input required name="name" value={formData.name} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">CNPJ / CPF</label>
                    <input required name="cnpj" value={formData.cnpj} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">E-mail</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Nome do Contato</label>
                    <input name="contact_name" value={formData.contact_name} onChange={handleChange} className={inputClassName} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Telefone</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className={inputClassName} />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Endereço Completo</label>
                    <input name="address" value={formData.address} onChange={handleChange} className={inputClassName} placeholder="Rua, Número, Bairro, Cidade" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-neutral-700">Produtos Fornecidos (tags)</label>
                    <input name="products" value={formData.products} onChange={handleChange} className={inputClassName} placeholder="Ex: Tecidos, Botões, Linhas" />
                </div>
            </div>
            <div className="flex justify-end pt-4">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800">
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                    Salvar Fornecedor
                </button>
            </div>
        </form>
    );
}
