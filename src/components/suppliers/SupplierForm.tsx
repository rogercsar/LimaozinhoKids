'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Save, Tag } from 'lucide-react';
import { useRef } from 'react';

export function SupplierForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: (supplier?: any) => void }) {
    const hasInitialized = useRef(false);
    const [isDirty, setIsDirty] = useState(false);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<string[]>([]);
    const [formData, setFormData] = useState(initialData || {
        name: '',
        cnpj: '',
        email: '',
        contact_name: '',
        phone: '',
        address: '',
        products: ''
    });

    useEffect(() => {
        if (initialData && !hasInitialized.current) {
            setFormData(initialData);
            hasInitialized.current = true;
        }
        fetchCategories();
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

    const fetchCategories = async () => {
        const { data } = await supabase.from('products').select('category');
        if (data) {
            const uniqueCategories = Array.from(new Set(data.map((p: any) => p.category).filter(Boolean)));
            setCategories(uniqueCategories as string[]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setIsDirty(true);
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const toggleCategoryTag = (category: string) => {
        const currentProducts = formData.products ? formData.products.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
        if (currentProducts.includes(category)) {
            // Remove
            const newProducts = currentProducts.filter((c: string) => c !== category).join(', ');
            setFormData({ ...formData, products: newProducts });
        } else {
            // Add
            currentProducts.push(category);
            setFormData({ ...formData, products: currentProducts.join(', ') });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setIsDirty(false);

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

    const currentSelectedTags = formData.products ? formData.products.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

    const handleAddNew = () => {
        const newValue = prompt('Digite a nova categoria:');
        if (newValue && newValue.trim() !== '') {
            const trimmed = newValue.trim();
            setCategories(prev => Array.from(new Set([...prev, trimmed])));
            
            // Automatically select the new category
            const currentProducts = formData.products ? formData.products.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
            if (!currentProducts.includes(trimmed)) {
                currentProducts.push(trimmed);
                setFormData({ ...formData, products: currentProducts.join(', ') });
            }
        }
    };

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
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-neutral-700">Categorias de Produtos Fornecidos</label>
                        <button type="button" onClick={handleAddNew} className="text-xs text-blue-600 hover:text-blue-800 font-medium">+ Nova Categoria</button>
                    </div>
                    
                    {categories.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {categories.map(category => {
                                const isSelected = currentSelectedTags.includes(category);
                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        onClick={() => toggleCategoryTag(category)}
                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                                            isSelected 
                                            ? 'bg-neutral-900 text-white border-neutral-900' 
                                            : 'bg-neutral-100 text-neutral-600 border-neutral-200 hover:border-neutral-900 hover:text-neutral-900'
                                        }`}
                                    >
                                        #{category}
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-neutral-500 italic">Nenhuma categoria cadastrada ainda. Clique em "+ Nova Categoria" para adicionar.</p>
                    )}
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

