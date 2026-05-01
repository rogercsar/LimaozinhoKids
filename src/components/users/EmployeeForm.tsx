'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

import { Loader2, Save } from 'lucide-react';

export function EmployeeForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: () => void }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState(initialData || {
        full_name: '',
        cpf: '',
        role: 'employee',
        admission_date: new Date().toISOString().split('T')[0],
        email: '',
        phone: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .insert([formData]);

            if (error) throw error;
            
            alert('Dados do funcionário salvos com sucesso!');
            if (onSuccess) onSuccess();
        } catch (error: any) {
            alert('Erro ao salvar funcionário: ' + error.message);
        } finally {
            setLoading(false);
        }
    };


    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Nome Completo</label>
                    <input required name="full_name" value={formData.full_name} onChange={handleChange} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">CPF</label>
                    <input required name="cpf" value={formData.cpf} onChange={handleChange} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">E-mail</label>
                    <input type="email" required name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Telefone</label>
                    <input name="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Cargo / Função</label>
                    <select name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full rounded-md border border-neutral-300 p-2">
                        <option value="employee">Funcionário</option>
                        <option value="manager">Gerente</option>
                        <option value="admin">Administrador</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700">Data de Admissão</label>
                    <input type="date" required name="admission_date" value={formData.admission_date} onChange={handleChange} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" />
                </div>
            </div>
            <div className="flex justify-end pt-4">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800">
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                    Salvar Funcionário
                </button>
            </div>
        </form>
    );
}
