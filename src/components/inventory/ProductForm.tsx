'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Save, Plus, ImagePlus, X, ArrowLeft } from 'lucide-react';

import { SupplierModal } from '@/components/suppliers/SupplierModal';

interface ProductFormProps {
    initialData?: any;
}

export function ProductForm({ initialData }: ProductFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        size: '',
        color: '',
        barcode: '',
        cost_price: 0,
        sale_price: 0,
        quantity: 0,
        min_stock_alert: 5,

        supplier_id: '',
        description: '',
        image_url: ''
    });

    const [imageFile, setImageFile] = useState<File | null>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData((prev) => ({ ...prev, image_url: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        }
        fetchSuppliers();
    }, [initialData]);

    const fetchSuppliers = async () => {
        const { data, error } = await supabase
            .from('suppliers')
            .select('id, name');

        if (data) setSuppliers(data);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        let value: any = e.target.value;
        if (e.target.type === 'number') {
            value = value === '' ? 0 : parseFloat(value);
        }
        setFormData((prev) => ({ ...prev, [e.target.name]: value }));
    };


    const handleSupplierCreated = (newSupplier: any) => {
        setSuppliers((prev) => [...prev, newSupplier]);
        setFormData((prev) => ({ ...prev, supplier_id: newSupplier.id }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let currentImageUrl = formData.image_url;

            // Se houver um novo arquivo de imagem, faz o upload para o Storage
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `${Date.now()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('products')
                    .upload(filePath, imageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('products')
                    .getPublicUrl(filePath);

                currentImageUrl = publicUrl;
            }

            let error;
            const dataToSave = { 
                ...formData, 
                image_url: currentImageUrl,
                supplier_id: formData.supplier_id || null 
            };


            if (initialData?.id) {
                // Update
                const { error: updateError } = await supabase
                    .from('products')
                    .update(dataToSave)
                    .eq('id', initialData.id);
                error = updateError;
            } else {
                // Create
                const { error: insertError } = await supabase
                    .from('products')
                    .insert([dataToSave]);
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


    return (
        <>
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-md shadow-sm border border-neutral-200 space-y-4 max-w-2xl mx-auto">
                <div className="flex items-center gap-3 mb-4">
                    <button 
                        type="button" 
                        onClick={() => router.back()} 
                        className="p-1.5 hover:bg-neutral-100 rounded-full transition-colors"
                        title="Voltar"
                    >
                        <ArrowLeft size={20} className="text-neutral-600" />
                    </button>
                    <h2 className="text-lg font-semibold">{initialData ? 'Editar Produto' : 'Novo Produto'}</h2>
                </div>


                <div className="mb-6 flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-300 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors relative">
                    {formData.image_url ? (
                        <div className="relative w-32 h-32">
                            <img src={formData.image_url} alt="Produto" className="w-full h-full object-cover rounded-md border border-neutral-200" />
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-sm"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ) : (
                        <>
                            <ImagePlus size={40} className="text-neutral-400 mb-2" />
                            <p className="text-sm text-neutral-500 mb-4">Upload da imagem do produto</p>
                            <label className="cursor-pointer bg-white px-4 py-2 border border-neutral-300 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-50 shadow-sm">
                                Selecionar Imagem
                                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                            </label>
                        </>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-neutral-700">Nome</label>
                        <input required name="name" value={formData.name} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Categoria</label>
                        <select name="category" value={formData.category} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange}>
                            <option value="">Selecione</option>
                            <option value="Vestido">Vestido</option>
                            <option value="Blusa">Blusa</option>
                            <option value="Calça">Calça</option>
                            <option value="Acessório">Acessório</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Fornecedor</label>
                        <div className="flex gap-2">
                            <select name="supplier_id" value={formData.supplier_id} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange}>
                                <option value="">Selecione</option>
                                {suppliers.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                            <button
                                type="button"
                                onClick={() => setIsSupplierModalOpen(true)}
                                className="mt-1 p-2 bg-neutral-100 rounded-md border border-neutral-300 hover:bg-neutral-200"
                                title="Novo Fornecedor"
                            >
                                <Plus size={20} className="text-neutral-700" />
                            </button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Tamanho</label>
                        <input name="size" value={formData.size} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Cor</label>
                        <input name="color" value={formData.color} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Código de Barras</label>
                        <input name="barcode" value={formData.barcode} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Estoque Atual</label>
                        <input type="number" name="quantity" value={formData.quantity} className="mt-1 block w-full rounded-md border border-neutral-300 p-2" onChange={handleChange} />
                    </div>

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
                            className="mt-1 block w-full rounded-md border border-neutral-300 p-2"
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
        </>
    );
}
