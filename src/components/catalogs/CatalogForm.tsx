'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Save, ImagePlus, X, Search, Check } from 'lucide-react';

export function CatalogForm({ initialData }: { initialData?: any }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [formData, setFormData] = useState(initialData || {
        name: '',
        slug: '',
        description: '',
        theme_image_url: '',
        product_ids: [] as string[]
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        const { data } = await supabase.from('products').select('*').order('name');
        if (data) setProducts(data);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            // Create local preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData((prev: any) => ({ ...prev, theme_image_url: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        
        setFormData((prev: any) => {
            const updates: any = { [name]: value };
            
            // Auto generate slug if typing name and no slug exists or editing a new one
            if (name === 'name' && (!initialData || !initialData.id)) {
                updates.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            }
            
            return { ...prev, ...updates };
        });
    };

    const toggleProduct = (productId: string) => {
        setFormData((prev: any) => {
            const currentIds: string[] = prev.product_ids || [];
            if (currentIds.includes(productId)) {
                return { ...prev, product_ids: currentIds.filter((id: string) => id !== productId) };
            } else {
                return { ...prev, product_ids: [...currentIds, productId] };
            }
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            let currentImageUrl = formData.theme_image_url;

            // Upload image to Supabase Storage if changed
            if (imageFile) {
                const fileExt = imageFile.name.split('.').pop();
                const fileName = `${Date.now()}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('catalogs')
                    .upload(filePath, imageFile);

                if (uploadError) throw uploadError;

                const { data: { publicUrl } } = supabase.storage
                    .from('catalogs')
                    .getPublicUrl(filePath);

                currentImageUrl = publicUrl;
            }

            const dataToSave = { 
                name: formData.name,
                slug: formData.slug,
                description: formData.description,
                theme_image_url: currentImageUrl,
                product_ids: formData.product_ids
            };

            let error;
            if (initialData?.id) {
                const { error: updateError } = await supabase
                    .from('custom_catalogs')
                    .update(dataToSave)
                    .eq('id', initialData.id);
                error = updateError;
            } else {
                const { error: insertError } = await supabase
                    .from('custom_catalogs')
                    .insert([dataToSave]);
                error = insertError;
            }

            if (error) {
                if (error.code === '23505') { // unique violation
                    throw new Error('Já existe um catálogo com este Link Personalizado (slug). Escolha outro.');
                }
                throw error;
            }

            router.push('/dashboard/catalogs');
            router.refresh();
        } catch (error: any) {
            alert('Erro ao salvar catálogo: ' + (error.message || 'Verifique se criou a tabela no banco.'));
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category?.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
                <h2 className="text-lg font-bold text-neutral-900 mb-4 border-b border-neutral-100 pb-2">Informações Principais</h2>
                
                {/* Banner Upload */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-neutral-700 mb-2">Imagem de Capa (Banner)</label>
                    <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-300 rounded-lg bg-neutral-50 hover:bg-neutral-100 transition-colors relative h-48">
                        {formData.theme_image_url ? (
                            <div className="relative w-full h-full">
                                <img src={formData.theme_image_url} alt="Capa do Catálogo" className="w-full h-full object-cover rounded-md border border-neutral-200" />
                                <button
                                    type="button"
                                    onClick={() => { setFormData((prev: any) => ({ ...prev, theme_image_url: '' })); setImageFile(null); }}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 shadow-sm"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        ) : (
                            <>
                                <ImagePlus size={40} className="text-neutral-400 mb-2" />
                                <p className="text-sm text-neutral-500 mb-4 text-center">Formato horizontal recomendado (ex: 1200x400)</p>
                                <label className="cursor-pointer bg-white px-4 py-2 border border-neutral-300 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-50 shadow-sm">
                                    Selecionar Imagem
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                </label>
                            </>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Nome do Catálogo</label>
                        <input required name="name" value={formData.name} onChange={handleChange} placeholder="Ex: Especial Dia das Mães" className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-neutral-700">Link Personalizado (Slug)</label>
                        <div className="flex mt-1 rounded-md shadow-sm">
                            <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-neutral-300 bg-neutral-50 text-neutral-500 text-sm">
                                /c/
                            </span>
                            <input required name="slug" value={formData.slug} onChange={handleChange} placeholder="dia-das-maes" className="flex-1 block w-full rounded-none rounded-r-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900 lowercase" />
                        </div>
                        <p className="text-xs text-neutral-500 mt-1">Apenas letras minúsculas, números e traços.</p>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-neutral-700">Descrição (Opcional)</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={3} placeholder="Uma mensagem curta que aparecerá abaixo do título..." className="mt-1 block w-full rounded-md border border-neutral-300 p-2 focus:ring-neutral-900 focus:border-neutral-900" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 border-b border-neutral-100 pb-2">
                    <div>
                        <h2 className="text-lg font-bold text-neutral-900">Seleção de Produtos</h2>
                        <p className="text-sm text-neutral-500">{formData.product_ids.length} produtos selecionados</p>
                    </div>
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-2.5 text-neutral-400" />
                        <input 
                            type="text" 
                            placeholder="Buscar produtos..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-neutral-300 rounded-md text-sm focus:ring-neutral-900 focus:border-neutral-900 w-full md:w-64"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[500px] overflow-y-auto p-2">
                    {filteredProducts.map(product => {
                        const isSelected = formData.product_ids?.includes(product.id);
                        return (
                            <div 
                                key={product.id} 
                                onClick={() => toggleProduct(product.id)}
                                className={`relative rounded-lg border-2 cursor-pointer overflow-hidden transition-all ${
                                    isSelected ? 'border-neutral-900 ring-2 ring-neutral-900 ring-offset-1' : 'border-neutral-200 hover:border-neutral-400'
                                }`}
                            >
                                <div className="aspect-square bg-neutral-100 relative">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt={product.name} className={`w-full h-full object-cover ${isSelected ? '' : 'opacity-80'}`} />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">Sem Imagem</div>
                                    )}
                                    
                                    {/* Selection Checkmark */}
                                    {isSelected && (
                                        <div className="absolute top-2 right-2 bg-neutral-900 text-white rounded-full p-1 shadow-md">
                                            <Check size={14} strokeWidth={3} />
                                        </div>
                                    )}
                                </div>
                                <div className={`p-2 text-xs ${isSelected ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`}>
                                    <p className="font-bold line-clamp-1">{product.name}</p>
                                    <p className={isSelected ? 'text-neutral-300' : 'text-neutral-500'}>R$ {product.sale_price}</p>
                                </div>
                            </div>
                        );
                    })}
                    {filteredProducts.length === 0 && (
                        <div className="col-span-full text-center py-8 text-neutral-500">
                            Nenhum produto encontrado.
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-end pt-2 sticky bottom-4">
                <button type="submit" disabled={loading} className="flex items-center gap-2 bg-neutral-900 text-white px-6 py-3 rounded-md hover:bg-neutral-800 shadow-lg font-medium text-lg">
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                    {initialData?.id ? 'Atualizar Catálogo' : 'Salvar e Publicar Catálogo'}
                </button>
            </div>
        </form>
    );
}
