'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Save, Plus, ImagePlus, X } from 'lucide-react';

import { SupplierModal } from '@/components/suppliers/SupplierModal';
import { QuickAddModal } from './QuickAddModal';

interface ProductFormProps {
    initialData?: any;
}

export function ProductForm({ initialData }: ProductFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [sizes, setSizes] = useState<any[]>([]);
    const [colors, setColors] = useState<any[]>([]);
    const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
    const [quickAdd, setQuickAdd] = useState<{ open: boolean, type: 'category' | 'size' | 'color' }>({ open: false, type: 'category' });
    
    // Novo estado de adição de estoque
    const [addedQuantity, setAddedQuantity] = useState<number | ''>('');

    const [formData, setFormData] = useState({
        name: '',
        category: '', // Nome para o input
        size: '',     // Nome para o input
        color: '',    // Nome para o input
        category_id: null as string | null,
        size_id: null as string | null,
        color_id: null as string | null,
        barcode: '',
        cost_price: 0 as number | '',
        sale_price: 0 as number | '',
        quantity: 0 as number | '',
        min_stock_alert: 5,
        supplier_id: '',
        description: '',
        image_url: '',
        image_url_2: '',
        image_url_3: ''
    });

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imageFile2, setImageFile2] = useState<File | null>(null);
    const [imageFile3, setImageFile3] = useState<File | null>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'image_url' | 'image_url_2' | 'image_url_3', setFile: React.Dispatch<React.SetStateAction<File | null>>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData((prev) => ({ ...prev, [fieldName]: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                category: initialData.categories?.name || initialData.category || '',
                color: initialData.colors?.name || initialData.color || '',
                size: initialData.sizes?.name || initialData.size || '',
                image_url_2: initialData.image_url_2 || '',
                image_url_3: initialData.image_url_3 || ''
            });
        }
        fetchSuppliers();
        fetchDynamicOptions();
    }, [initialData]);

    const fetchSuppliers = async () => {
        const { data } = await supabase.from('suppliers').select('id, name');
        if (data) setSuppliers(data);
    };

    const fetchDynamicOptions = async () => {
        const { data: catData } = await supabase.from('categories').select('*').order('name');
        const { data: sizeData } = await supabase.from('sizes').select('*').order('name');
        const { data: colData } = await supabase.from('colors').select('*').order('name');
        
        if (catData) setCategories(catData);
        if (sizeData) setSizes(sizeData);
        if (colData) setColors(colData);
    };

    const handleAddNew = (type: 'category' | 'size' | 'color') => {
        setQuickAdd({ open: true, type });
    };

    const handleQuickAddSuccess = (newValue: string) => {
        const type = quickAdd.type;
        setFormData(prev => ({ ...prev, [type]: newValue }));
        fetchDynamicOptions(); // Refresh lists
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSupplierCreated = (newSupplier: any) => {
        setSuppliers((prev) => [...prev, newSupplier]);
        setFormData((prev) => ({ ...prev, supplier_id: newSupplier.id }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Função para garantir que a opção existe e retornar o ID
            const getOrCreateOptionId = async (table: string, value: string) => {
                if (!value || value.trim() === '') return null;
                const trimmed = value.trim();
                
                // Primeiro busca se já existe
                const { data } = await supabase.from(table).select('id').eq('name', trimmed).maybeSingle();
                if (data) return data.id;

                // Se não existe, cria
                const { data: newData, error } = await supabase.from(table).insert([{ name: trimmed }]).select('id').single();
                if (error) throw error;
                return newData.id;
            };

            const catId = await getOrCreateOptionId('categories', formData.category);
            const sizeId = await getOrCreateOptionId('sizes', formData.size);
            const colorId = await getOrCreateOptionId('colors', formData.color);

            const uploadFile = async (file: File) => {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
                const { error } = await supabase.storage.from('products').upload(fileName, file);
                if (error) throw error;
                const { data: { publicUrl } } = supabase.storage.from('products').getPublicUrl(fileName);
                return publicUrl;
            };

            let currentImageUrl1 = formData.image_url;
            let currentImageUrl2 = formData.image_url_2;
            let currentImageUrl3 = formData.image_url_3;

            if (imageFile) currentImageUrl1 = await uploadFile(imageFile);
            if (imageFile2) currentImageUrl2 = await uploadFile(imageFile2);
            if (imageFile3) currentImageUrl3 = await uploadFile(imageFile3);

            let finalQuantity = formData.quantity === '' ? 0 : Number(formData.quantity) || 0;
            
            if (initialData?.id && addedQuantity !== '') {
                finalQuantity = finalQuantity + (Number(addedQuantity) || 0);
            }

            const dataToSave = { 
                name: formData.name,
                category: formData.category, // Mantemos por segurança/histórico
                color: formData.color,
                size: formData.size,
                category_id: catId,
                color_id: colorId,
                size_id: sizeId,
                barcode: formData.barcode?.trim() || null,
                quantity: finalQuantity,
                cost_price: formData.cost_price === '' ? 0 : Number(formData.cost_price) || 0,
                sale_price: formData.sale_price === '' ? 0 : Number(formData.sale_price) || 0,
                image_url: currentImageUrl1,
                image_url_2: currentImageUrl2,
                image_url_3: currentImageUrl3,
                supplier_id: formData.supplier_id || null,
                description: formData.description
            };

            let error;
            if (initialData?.id) {
                const { error: updateError } = await supabase.from('products').update(dataToSave).eq('id', initialData.id);
                error = updateError;
            } else {
                const { error: insertError } = await supabase.from('products').insert([dataToSave]);
                error = insertError;
            }

            if (error) throw error;

            router.push('/dashboard/inventory');
            router.refresh();
        } catch (error) {
            alert('Erro ao salvar produto!');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const ImageUploadBox = ({ label, field, fileState, setFileState }: { label: string, field: 'image_url' | 'image_url_2' | 'image_url_3', fileState: File | null, setFileState: React.Dispatch<React.SetStateAction<File | null>> }) => (
        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-neutral-300 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors relative h-40">
            {formData[field] ? (
                <div className="relative w-full h-full flex items-center justify-center">
                    <img src={formData[field]} alt="Produto" className="w-full h-full object-cover rounded-md border border-neutral-200" />
                    <button
                        type="button"
                        onClick={() => { setFormData(prev => ({ ...prev, [field]: '' })); setFileState(null); }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 shadow-sm z-10"
                    >
                        <X size={14} />
                    </button>
                </div>
            ) : (
                <>
                    <ImagePlus size={24} className="text-neutral-400 mb-2" />
                    <p className="text-xs text-neutral-500 mb-3 text-center">{label}</p>
                    <label className="cursor-pointer bg-white px-3 py-1.5 border border-neutral-300 rounded-md text-xs font-medium text-neutral-700 hover:bg-neutral-50 shadow-sm">
                        Selecionar
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, field, setFileState)} />
                    </label>
                </>
            )}
        </div>
    );

    return (
        <>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-md shadow-sm border border-neutral-200 space-y-4 max-w-2xl mx-auto">

                <div className="mb-6">
                    <label className="block text-sm font-medium text-neutral-700 mb-2">Fotos do Produto (Até 3 imagens)</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <ImageUploadBox label="Foto Principal (Capa)" field="image_url" fileState={imageFile} setFileState={setImageFile} />
                        <ImageUploadBox label="Foto Adicional 2" field="image_url_2" fileState={imageFile2} setFileState={setImageFile2} />
                        <ImageUploadBox label="Foto Adicional 3" field="image_url_3" fileState={imageFile3} setFileState={setImageFile3} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-neutral-700">Nome</label>
                        <input required name="name" value={formData.name} className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Categoria</label>
                        <div className="flex gap-2">
                            <input 
                                name="category" 
                                list="categories-list" 
                                value={formData.category} 
                                onChange={handleChange} 
                                placeholder="Selecione ou digite nova..."
                                className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" 
                            />
                            <button
                                type="button"
                                onClick={() => handleAddNew('category')}
                                className="mt-1 p-2 bg-neutral-100 rounded-md border border-neutral-300 hover:bg-neutral-200 shrink-0"
                                title="Nova Categoria"
                            >
                                <Plus size={20} className="text-neutral-700" />
                            </button>
                        </div>
                        <datalist id="categories-list">
                            {categories.map(c => <option key={c.id} value={c.name} />)}
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Fornecedor</label>
                        <div className="flex gap-2">
                            <select name="supplier_id" value={formData.supplier_id} className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" onChange={handleChange}>
                                <option value="">Selecione</option>
                                {suppliers.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => setIsSupplierModalOpen(true)}
                                className="mt-1 p-2 bg-neutral-100 rounded-md border border-neutral-300 hover:bg-neutral-200 shrink-0"
                                title="Novo Fornecedor"
                            >
                                <Plus size={20} className="text-neutral-700" />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Tamanho</label>
                        <div className="flex gap-2">
                            <input 
                                name="size" 
                                list="sizes-list" 
                                value={formData.size} 
                                onChange={handleChange} 
                                placeholder="Selecione ou digite novo..."
                                className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" 
                            />
                            <button
                                type="button"
                                onClick={() => handleAddNew('size')}
                                className="mt-1 p-2 bg-neutral-100 rounded-md border border-neutral-300 hover:bg-neutral-200 shrink-0"
                                title="Novo Tamanho"
                            >
                                <Plus size={20} className="text-neutral-700" />
                            </button>
                        </div>
                        <datalist id="sizes-list">
                            {sizes.map(s => <option key={s.id} value={s.name} />)}
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Cor</label>
                        <div className="flex gap-2">
                            <input 
                                name="color" 
                                list="colors-list" 
                                value={formData.color} 
                                onChange={handleChange} 
                                placeholder="Selecione ou digite nova..."
                                className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" 
                            />
                            <button
                                type="button"
                                onClick={() => handleAddNew('color')}
                                className="mt-1 p-2 bg-neutral-100 rounded-md border border-neutral-300 hover:bg-neutral-200 shrink-0"
                                title="Nova Cor"
                            >
                                <Plus size={20} className="text-neutral-700" />
                            </button>
                        </div>
                        <datalist id="colors-list">
                            {colors.map(c => <option key={c.id} value={c.name} />)}
                        </datalist>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Código de Barras</label>
                        <input name="barcode" value={formData.barcode} placeholder="(Opcional)" className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" onChange={handleChange} />
                    </div>

                    {initialData?.id ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700">Estoque Atual (Travado)</label>
                                <input type="number" value={formData.quantity} disabled className="mt-1 block w-full rounded-md border border-neutral-300 bg-neutral-100 text-neutral-500 p-2 cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700">Adicionar/Remover Estoque</label>
                                <input 
                                    type="number" 
                                    value={addedQuantity} 
                                    placeholder="Ex: 5 ou -2" 
                                    onChange={(e) => setAddedQuantity(e.target.value === '' ? '' : parseFloat(e.target.value))} 
                                    className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" 
                                />
                                <p className="text-xs text-neutral-500 mt-1 font-medium">Estoque Final: <span className={`font-bold ${((parseFloat(formData.quantity as string) || 0) + (parseFloat(addedQuantity as string) || 0)) < 0 ? 'text-red-500' : 'text-neutral-900'}`}>{(parseFloat(formData.quantity as string) || 0) + (parseFloat(addedQuantity as string) || 0)}</span></p>
                            </div>
                        </>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-neutral-700">Estoque Inicial</label>
                            <input type="number" name="quantity" value={formData.quantity} className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" onChange={handleChange} />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Preço Custo</label>
                        <div className="relative mt-1">
                            <span className="absolute left-3 top-2.5 text-neutral-500 text-sm">R$</span>
                            <input type="number" step="0.01" name="cost_price" value={formData.cost_price} className="block w-full rounded-md border border-neutral-300 pl-10 p-2 focus:ring-2 focus:ring-neutral-900 outline-none" onChange={handleChange} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Preço Venda</label>
                        <div className="relative mt-1">
                            <span className="absolute left-3 top-2.5 text-neutral-500 text-sm">R$</span>
                            <input type="number" step="0.01" name="sale_price" value={formData.sale_price} className="block w-full rounded-md border border-neutral-300 pl-10 p-2 focus:ring-2 focus:ring-neutral-900 outline-none" onChange={handleChange} />
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-neutral-700">Descrição</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            rows={3}
                            className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900"
                            onChange={handleChange}
                            placeholder="Detalhes do produto para o catálogo online..."
                        />
                    </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-4 py-2 text-neutral-600 hover:bg-neutral-100 rounded-md transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                        {initialData?.id ? 'Salvar Alterações' : 'Salvar Produto'}
                    </button>
                </div>
            </form>
            <SupplierModal
                isOpen={isSupplierModalOpen}
                onClose={() => setIsSupplierModalOpen(false)}
                onSuccess={handleSupplierCreated}
            />
            <QuickAddModal 
                isOpen={quickAdd.open}
                type={quickAdd.type}
                onClose={() => setQuickAdd(prev => ({ ...prev, open: false }))}
                onSuccess={handleQuickAddSuccess}
            />
        </>
    );
}
