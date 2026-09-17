'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    CreditCard, Save, Plus, Trash2, 
    RefreshCw, Smartphone, DollarSign, Wallet 
} from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function PaymentMachineManager({ isEditing }: { isEditing: boolean }) {
    const { confirm, toast } = useFeedback();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [machines, setMachines] = useState<any[]>([]);
    const [newMachine, setNewMachine] = useState({ name: '', type: 'card' });

    useEffect(() => {
        fetchMachines();
    }, []);

    async function fetchMachines() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('payment_machines')
                .select('*')
                .order('name');

            if (data) setMachines(data);
        } catch (error) {
            console.error('Erro ao buscar máquinas:', error);
        } finally {
            setLoading(false);
        }
    }

    const handleAdd = async () => {
        if (!newMachine.name) return;
        try {
            setSaving(true);
            const { data, error } = await supabase
                .from('payment_machines')
                .insert([newMachine])
                .select()
                .single();

            if (error) throw error;
            if (data) {
                setMachines([...machines, data]);
                setNewMachine({ name: '', type: 'card' });
                toast.success('Máquina cadastrada com sucesso!');
            }
        } catch (error: any) {
            toast.error('Erro ao adicionar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Máquina',
            message: 'Deseja realmente excluir esta máquina de cartão?',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        try {
            const { error } = await supabase
                .from('payment_machines')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setMachines(machines.filter(m => m.id !== id));
            toast.success('Máquina excluída com sucesso!');
        } catch (error: any) {
            toast.error('Erro ao excluir: ' + error.message);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12">
                <RefreshCw className="animate-spin text-neutral-400 mb-4" size={32} />
                <p className="text-sm font-medium text-neutral-500">Carregando máquinas e pagamentos...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                <div className="p-2 bg-neutral-900 text-white rounded-xl shadow-lg">
                    <CreditCard size={20} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Maquininhas & Pagamentos</h2>
                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Gerencie os terminais físicos e métodos de recebimento</p>
                </div>
            </div>

            {isEditing && (
                <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200 space-y-4 shadow-inner">
                    <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest flex items-center gap-2">
                        <Plus size={14} className="text-green-500" /> Cadastrar Novo Terminal
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Nome/Identificação</label>
                            <input 
                                type="text"
                                value={newMachine.name}
                                onChange={(e) => setNewMachine({ ...newMachine, name: e.target.value })}
                                placeholder="Ex: Infinity Pay 01, Cofre Loja..."
                                className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-sm focus:ring-1 focus:ring-neutral-900 outline-none"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Tipo</label>
                            <select 
                                value={newMachine.type}
                                onChange={(e) => setNewMachine({ ...newMachine, type: e.target.value })}
                                className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-sm focus:ring-1 focus:ring-neutral-900 outline-none"
                            >
                                <option value="card">Maquininha (Cartão)</option>
                                <option value="cash">Caixa Físico (Dinheiro)</option>
                                <option value="digital">Conta Digital (Pix)</option>
                                <option value="other">Outros</option>
                            </select>
                        </div>
                        <div className="flex items-end">
                            <button 
                                onClick={handleAdd}
                                disabled={saving || !newMachine.name}
                                className="w-full flex items-center justify-center gap-2 bg-neutral-900 text-white p-2.5 rounded-xl hover:bg-black transition-all font-bold text-xs uppercase tracking-widest disabled:opacity-50"
                            >
                                {saving ? <RefreshCw className="animate-spin" size={16} /> : <Plus size={16} />}
                                Adicionar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {machines.length === 0 ? (
                    <div className="col-span-full py-12 text-center bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
                        <p className="text-sm text-neutral-400 font-bold uppercase tracking-widest">Nenhuma máquina cadastrada</p>
                    </div>
                ) : (
                    machines.map((m) => (
                        <div key={m.id} className="p-4 bg-white border border-neutral-200 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-xl ${
                                    m.type === 'card' ? 'bg-blue-50 text-blue-600' : 
                                    m.type === 'cash' ? 'bg-green-50 text-green-600' :
                                    m.type === 'digital' ? 'bg-purple-50 text-purple-600' :
                                    'bg-neutral-50 text-neutral-600'
                                }`}>
                                    {m.type === 'card' && <Smartphone size={20} />}
                                    {m.type === 'cash' && <Wallet size={20} />}
                                    {m.type === 'digital' && <DollarSign size={20} />}
                                    {m.type === 'other' && <CreditCard size={20} />}
                                </div>
                                <div>
                                    <h4 className="font-black text-neutral-900 uppercase tracking-tight text-sm">{m.name}</h4>
                                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                                        {m.type === 'card' ? 'Terminal de Cartão' : 
                                         m.type === 'cash' ? 'Gaveta de Dinheiro' :
                                         m.type === 'digital' ? 'Pagamento Digital' : 'Outro'}
                                    </p>
                                </div>
                            </div>
                            {isEditing && (
                                <button 
                                    onClick={() => handleDelete(m.id)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
