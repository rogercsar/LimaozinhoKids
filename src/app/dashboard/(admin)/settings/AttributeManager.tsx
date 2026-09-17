'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Trash2, Edit2, Check, X, Loader2, Tag, Palette, Maximize2, Lock } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function AttributeManager({ isEditing }: { isEditing: boolean }) {
    const { confirm, toast } = useFeedback();
    const [activeSubTab, setActiveSubTab] = useState<'categories' | 'colors' | 'sizes'>('categories');
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');
    const [newValue, setNewValue] = useState('');
    const [saving, setSaving] = useState(false);

    const tables = {
        categories: { name: 'categories', label: 'Categorias', icon: <Tag size={18} /> },
        colors: { name: 'colors', label: 'Cores', icon: <Palette size={18} /> },
        sizes: { name: 'sizes', label: 'Tamanhos', icon: <Maximize2 size={18} /> }
    };

    useEffect(() => {
        fetchItems();
    }, [activeSubTab]);

    async function fetchItems() {
        setLoading(true);
        const { data, error } = await supabase
            .from(tables[activeSubTab].name)
            .select('*')
            .order('name');
        
        if (data) setItems(data);
        setLoading(false);
    }

    const handleAdd = async () => {
        if (!newValue.trim()) return;
        setSaving(true);
        const { error } = await supabase
            .from(tables[activeSubTab].name)
            .insert([{ name: newValue.trim() }]);
        
        if (error) {
            toast.error('Erro ao adicionar: ' + error.message);
        } else {
            setNewValue('');
            toast.success('Item adicionado com sucesso!');
            fetchItems();
        }
        setSaving(false);
    };

    const handleUpdate = async (id: string) => {
        if (!editValue.trim()) return;
        setSaving(true);
        const { error } = await supabase
            .from(tables[activeSubTab].name)
            .update({ name: editValue.trim() })
            .eq('id', id);
        
        if (error) {
            toast.error('Erro ao atualizar: ' + error.message);
        } else {
            setEditingId(null);
            toast.success('Item atualizado com sucesso!');
            fetchItems();
        }
        setSaving(false);
    };

    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Item',
            message: 'Tem certeza que deseja excluir este item? Isso pode afetar produtos vinculados a ele.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        setSaving(true);
        const { error } = await supabase
            .from(tables[activeSubTab].name)
            .delete()
            .eq('id', id);
        
        if (error) {
            toast.error('Erro ao excluir: ' + error.message);
        } else {
            toast.success('Item excluído com sucesso!');
            fetchItems();
        }
        setSaving(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                <div className="p-2 bg-neutral-100 rounded-lg"><Tag className="text-neutral-900" /></div>
                <div>
                    <h2 className="text-lg font-bold">Atributos de Produtos</h2>
                    <p className="text-xs text-neutral-500">Gerencie as opções que aparecem no cadastro de estoque.</p>
                </div>
            </div>

            {/* Sub-tabs Selection */}
            <div className="flex gap-1 md:gap-2 p-1 bg-neutral-50 rounded-xl w-fit border border-neutral-100">
                {(Object.keys(tables) as Array<keyof typeof tables>).map((key) => (
                    <button
                        key={key}
                        onClick={() => setActiveSubTab(key)}
                        className={`px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-bold flex items-center gap-1.5 md:gap-2 transition-all ${
                            activeSubTab === key 
                            ? 'bg-white text-neutral-900 shadow-sm border border-neutral-200' 
                            : 'text-neutral-400 hover:text-neutral-600'
                        }`}
                    >
                        {tables[key].icon}
                        {tables[key].label}
                    </button>
                ))}
            </div>

            {/* Add New Input */}
            <div className={`flex gap-2 transition-all ${!isEditing ? 'opacity-50 grayscale pointer-events-none' : ''}`}>
                <input
                    type="text"
                    disabled={!isEditing}
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder={isEditing ? `Nova ${tables[activeSubTab].label.toLowerCase()}...` : "Clique em 'Editar' para adicionar"}
                    className="flex-1 p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-neutral-900"
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                />
                <button
                    onClick={handleAdd}
                    disabled={saving || !newValue.trim() || !isEditing}
                    className="px-3 md:px-4 py-2 bg-neutral-900 text-white rounded-lg font-bold text-sm hover:bg-neutral-800 disabled:opacity-50 flex items-center gap-2 shrink-0"
                >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                    <span className="hidden md:inline">Adicionar</span>
                </button>
            </div>

            {/* Items List */}
            <div className="border border-neutral-100 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-12 flex justify-center"><Loader2 className="animate-spin text-neutral-300" /></div>
                ) : (
                    <table className="min-w-full divide-y divide-neutral-100">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-neutral-400 uppercase tracking-wider">Nome</th>
                                <th className="px-6 py-3 text-right text-xs font-bold text-neutral-400 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-50">
                            {items.length === 0 ? (
                                <tr>
                                    <td colSpan={2} className="px-6 py-8 text-center text-sm text-neutral-400">Nenhum item cadastrado.</td>
                                </tr>
                            ) : items.map((item) => (
                                <tr key={item.id} className="hover:bg-neutral-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {editingId === item.id ? (
                                            <input
                                                autoFocus
                                                type="text"
                                                value={editValue}
                                                onChange={(e) => setEditValue(e.target.value)}
                                                className="p-1 px-2 border border-neutral-300 rounded-md text-sm outline-none focus:ring-2 focus:ring-neutral-900"
                                                onKeyDown={(e) => e.key === 'Enter' && handleUpdate(item.id)}
                                            />
                                        ) : (
                                            <span className="text-sm font-medium text-neutral-700">{item.name}</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <div className="flex justify-end gap-2">
                                            {!isEditing ? (
                                                <Lock size={16} className="text-neutral-300" />
                                            ) : editingId === item.id ? (
                                                <>
                                                    <button onClick={() => handleUpdate(item.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-md"><Check size={16} /></button>
                                                    <button onClick={() => setEditingId(null)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"><X size={16} /></button>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => { setEditingId(item.id); setEditValue(item.name); }} className="p-1.5 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-md"><Edit2 size={16} /></button>
                                                    <button onClick={() => handleDelete(item.id)} className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-md"><Trash2 size={16} /></button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
