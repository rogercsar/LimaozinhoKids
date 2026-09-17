'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { X, Plus, Loader2 } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

interface QuickAddModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'category' | 'size' | 'color';
    onSuccess: (newValue: string) => void;
}

export function QuickAddModal({ isOpen, onClose, type, onSuccess }: QuickAddModalProps) {
    const { toast } = useFeedback();
    const [value, setValue] = useState('');
    const [loading, setLoading] = useState(false);

    const labels = {
        category: { table: 'categories', label: 'Nova Categoria', placeholder: 'Ex: Vestidos, Blusas...' },
        size: { table: 'sizes', label: 'Novo Tamanho', placeholder: 'Ex: P, M, G, 42...' },
        color: { table: 'colors', label: 'Nova Cor', placeholder: 'Ex: Azul Marinho, Off White...' }
    };

    if (!isOpen) return null;

    const handleSave = async () => {
        if (!value.trim()) return;
        setLoading(true);
        
        try {
            const { data, error } = await supabase
                .from(labels[type].table)
                .insert([{ name: value.trim() }])
                .select()
                .single();

            if (error) {
                if (error.code === '23505') { // Unique violation
                    onSuccess(value.trim()); // Just return it as if it was created
                } else {
                    throw error;
                }
            } else {
                onSuccess(data.name);
            }
            setValue('');
            toast.success('Adicionado com sucesso!');
            onClose();
        } catch (error: any) {
            toast.error('Erro ao adicionar: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-neutral-100 flex justify-between items-center bg-neutral-50">
                    <h3 className="font-bold text-neutral-900">{labels[type].label}</h3>
                    <button onClick={onClose} className="p-1 hover:bg-neutral-200 rounded-full transition-colors">
                        <X size={18} />
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2">Nome do Atributo</label>
                        <input
                            autoFocus
                            type="text"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder={labels[type].placeholder}
                            className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-neutral-900 transition-all"
                            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                        />
                    </div>

                    <button
                        onClick={handleSave}
                        disabled={loading || !value.trim()}
                        className="w-full py-3 bg-neutral-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-neutral-800 disabled:opacity-50 transition-all shadow-lg active:scale-95"
                    >
                        {loading ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
                        Adicionar Opção
                    </button>
                </div>
            </div>
        </div>
    );
}
