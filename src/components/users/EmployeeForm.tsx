'use client';
import { useState } from 'react';
import { Loader2, Save, Key, User, Calendar, Mail, Phone, Percent, ShieldCheck } from 'lucide-react';
import { createEmployee, updateEmployee } from '@/app/actions/users';

export function EmployeeForm({ initialData, onSuccess, isEditing = false }: { initialData?: any, onSuccess?: () => void, isEditing?: boolean }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        full_name: initialData?.full_name || '',
        cpf: initialData?.cpf || '',
        role: initialData?.role || 'employee',
        admission_date: initialData?.admission_date || new Date().toISOString().split('T')[0],
        email: initialData?.email || '',
        phone: initialData?.phone || '',
        password: '', // Sempre começa vazio
        commission_percentage: initialData?.commission_percentage || 0,
        must_change_password: initialData?.must_change_password ?? true,
        id: initialData?.id
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as any;
        setFormData({ 
            ...formData, 
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isEditing) {
                const { success, error } = await updateEmployee(formData.id, {
                    full_name: formData.full_name,
                    cpf: formData.cpf,
                    role: formData.role,
                    admission_date: formData.admission_date,
                    email: formData.email,
                    phone: formData.phone,
                    commission_percentage: parseFloat(formData.commission_percentage as any) || 0,
                    must_change_password: formData.must_change_password
                });
                if (!success) throw new Error(error);
            } else {
                const { success, error } = await createEmployee(formData);
                if (!success) throw new Error(error);
            }
            
            alert(`Funcionário ${isEditing ? 'atualizado' : 'cadastrado'} com sucesso!`);
            if (onSuccess) onSuccess();
        } catch (error: any) {
            console.error('Error saving employee:', error);
            alert('Erro ao salvar funcionário: ' + error.message + '\n\nCertifique-se de que a SUPABASE_SERVICE_ROLE_KEY está configurada no seu .env.local');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Nome */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <User size={14} /> Nome Completo
                    </label>
                    <input 
                        required 
                        name="full_name" 
                        value={formData.full_name} 
                        onChange={handleChange} 
                        placeholder="Ex: Maria Silva"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                    />
                </div>

                {/* CPF */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <ShieldCheck size={14} /> CPF
                    </label>
                    <input 
                        required 
                        name="cpf" 
                        value={formData.cpf} 
                        onChange={handleChange} 
                        placeholder="000.000.000-00"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                    />
                </div>

                {/* E-mail */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <Mail size={14} /> E-mail (Login)
                    </label>
                    <input 
                        type="email" 
                        required 
                        name="email" 
                        value={formData.email} 
                        onChange={handleChange} 
                        placeholder="email@empresa.com"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                    />
                </div>

                {/* Telefone */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <Phone size={14} /> Telefone
                    </label>
                    <input 
                        name="phone" 
                        value={formData.phone} 
                        onChange={handleChange} 
                        placeholder="(00) 00000-0000"
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                    />
                </div>

                {/* Cargo */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <ShieldCheck size={14} /> Cargo / Função
                    </label>
                    <select 
                        name="role" 
                        value={formData.role} 
                        onChange={handleChange} 
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900 bg-white"
                    >
                        <option value="employee">Funcionário</option>
                        <option value="manager">Gerente</option>
                        <option value="admin">Administrador</option>
                    </select>
                </div>

                {/* Comissão */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <Percent size={14} /> Comissão (%)
                    </label>
                    <div className="relative">
                        <input 
                            type="number" 
                            step="0.01" 
                            name="commission_percentage" 
                            value={formData.commission_percentage} 
                            onChange={handleChange} 
                            className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                            placeholder="5.00" 
                        />
                        <span className="absolute right-4 top-2.5 text-neutral-400">%</span>
                    </div>
                </div>

                {/* Data Admissão */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <Calendar size={14} /> Data de Admissão
                    </label>
                    <input 
                        type="date" 
                        required 
                        name="admission_date" 
                        value={formData.admission_date} 
                        onChange={handleChange} 
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                    />
                </div>

                {/* Senha */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-500 uppercase flex items-center gap-1.5">
                        <Key size={14} /> {isEditing ? 'Nova Senha (deixe em branco para manter)' : 'Senha Inicial'}
                    </label>
                    <input 
                        type="password" 
                        name="password" 
                        required={!isEditing}
                        value={formData.password} 
                        onChange={handleChange} 
                        placeholder={isEditing ? '******' : 'Mínimo 6 caracteres'}
                        className="w-full px-4 py-2.5 rounded-lg border border-neutral-200 focus:ring-2 focus:ring-neutral-900 outline-none text-neutral-900" 
                    />
                </div>

                {/* Checkbox Troca de Senha */}
                <div className="flex items-center gap-2 pt-6">
                    <input 
                        type="checkbox" 
                        id="must_change_password"
                        name="must_change_password"
                        checked={formData.must_change_password}
                        onChange={handleChange}
                        className="w-4 h-4 rounded text-neutral-900 focus:ring-neutral-900"
                    />
                    <label htmlFor="must_change_password" className="text-sm font-medium text-neutral-700 cursor-pointer select-none">
                        Exigir troca de senha no primeiro login
                    </label>
                </div>
            </div>

            <div className="flex justify-end pt-4 gap-3">
                {isEditing && (
                    <button 
                        type="button" 
                        onClick={() => onSuccess?.()}
                        className="px-6 py-2.5 rounded-lg border border-neutral-200 font-bold text-neutral-600 hover:bg-neutral-50 transition-colors"
                    >
                        Cancelar
                    </button>
                )}
                <button 
                    type="submit" 
                    disabled={loading} 
                    className="flex items-center gap-2 bg-neutral-900 text-white px-8 py-2.5 rounded-lg font-bold hover:bg-neutral-800 transition-all disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                    {isEditing ? 'Salvar Alterações' : 'Cadastrar Funcionário'}
                </button>
            </div>
        </form>
    );
}
