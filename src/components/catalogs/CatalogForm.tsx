'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Save, ImagePlus, X, Search, Check, ShoppingBag } from 'lucide-react';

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
        <form onSubmit={handleSubmit} className="space-y-10 pb-12" style={{ fontFamily: "'Outfit', sans-serif" }}>
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-neutral-100">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-neutral-900 text-white rounded-xl">
                        <Save size={20} />
                    </div>
                    <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Identidade da Vitrine</h2>
                </div>
                
                {/* Banner Upload */}
                <div className="mb-10">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4 ml-1">Imagem de Capa (Banner)</label>
                    <div className="group relative h-56 w-full bg-neutral-50 rounded-[32px] border-2 border-dashed border-neutral-200 hover:border-neutral-900 transition-all overflow-hidden flex flex-col items-center justify-center">
                        {formData.theme_image_url ? (
                            <>
                                <img src={formData.theme_image_url} alt="Capa" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                    <label className="cursor-pointer bg-white text-neutral-900 px-6 py-2.5 rounded-2xl font-bold text-sm shadow-xl active:scale-95 transition-all">
                                        Alterar Imagem
                                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => { setFormData((prev: any) => ({ ...prev, theme_image_url: '' })); setImageFile(null); }}
                                        className="bg-red-500 text-white p-2.5 rounded-2xl shadow-xl hover:bg-red-600 transition-colors"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <label className="cursor-pointer flex flex-col items-center gap-3 p-12 text-center w-full h-full justify-center">
                                <div className="p-4 bg-white rounded-full shadow-sm text-neutral-300 group-hover:text-neutral-900 transition-colors">
                                    <ImagePlus size={32} strokeWidth={1.5} />
                                </div>
                                <p className="text-sm font-bold text-neutral-400">Clique para selecionar uma capa elegante</p>
                                <p className="text-[10px] text-neutral-300 font-bold uppercase tracking-widest">Recomendado: 1200x450px</p>
                                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                            </label>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Nome do Catálogo</label>
                        <input 
                            required 
                            name="name" 
                            value={formData.name} 
                            onChange={handleChange} 
                            placeholder="Ex: Coleção Inverno 2024" 
                            className="w-full bg-neutral-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-neutral-900 font-bold text-neutral-900 placeholder:text-neutral-300 transition-all" 
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Link da Vitrine</label>
                        <div className="flex bg-neutral-50 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-neutral-900 transition-all">
                            <span className="flex items-center px-6 bg-neutral-100 text-neutral-400 font-bold text-sm">
                                rendacafe.com.br/c/
                            </span>
                            <input 
                                required 
                                name="slug" 
                                value={formData.slug} 
                                onChange={handleChange} 
                                placeholder="nome-do-cliente" 
                                className="flex-1 bg-transparent border-none px-4 py-4 font-bold text-neutral-900 placeholder:text-neutral-300 lowercase" 
                            />
                        </div>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Descrição para o Cliente (Opcional)</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            rows={3} 
                            placeholder="Escreva uma mensagem carinhosa ou detalhes sobre esta seleção exclusiva..." 
                            className="w-full bg-neutral-50 border-none rounded-3xl px-6 py-4 focus:ring-2 focus:ring-neutral-900 font-medium text-neutral-900 placeholder:text-neutral-300 transition-all resize-none" 
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-neutral-100">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-neutral-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-neutral-900 text-white rounded-xl">
                            <ShoppingBag size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Seleção de Produtos</h2>
                            <p className="text-xs font-bold text-pink-800 uppercase tracking-widest mt-1">{formData.product_ids.length} selecionados</p>
                        </div>
                    </div>
                    <div className="relative group w-full md:w-80">
                        <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-neutral-900 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Filtrar por nome ou categoria..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-neutral-50 border-none rounded-2xl pl-12 pr-6 py-4 focus:ring-2 focus:ring-neutral-900 font-bold text-sm text-neutral-900 placeholder:text-neutral-300 transition-all"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[600px] overflow-y-auto pr-2 no-scrollbar">
                    {filteredProducts.map(product => {
                        const isSelected = formData.product_ids?.includes(product.id);
                        return (
                            <div 
                                key={product.id} 
                                onClick={() => toggleProduct(product.id)}
                                className={`group relative rounded-[28px] border-2 cursor-pointer overflow-hidden transition-all duration-300 ${
                                    isSelected ? 'border-neutral-900 ring-4 ring-neutral-900/5' : 'border-neutral-50 hover:border-neutral-200'
                                }`}
                            >
                                <div className="aspect-[4/5] bg-neutral-50 relative">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt={product.name} className={`w-full h-full object-cover transition-opacity duration-300 ${isSelected ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`} />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-300 font-black uppercase tracking-widest">Sem Imagem</div>
                                    )}
                                    
                                    {/* Selection Overlay */}
                                    <div className={`absolute inset-0 transition-all duration-300 flex items-center justify-center ${isSelected ? 'bg-neutral-900/10' : 'bg-transparent group-hover:bg-black/5'}`}>
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
                                            isSelected ? 'bg-neutral-900 text-white scale-100' : 'bg-white text-neutral-900 scale-0 group-hover:scale-100'
                                        }`}>
                                            <Check size={20} strokeWidth={3} />
                                        </div>
                                    </div>
                                    
                                    <div className="absolute top-3 left-3">
                                        <span className="px-2 py-1 bg-white/90 backdrop-blur-md rounded-lg text-[8px] font-black uppercase tracking-widest text-neutral-900 shadow-sm">
                                            {product.categories?.name || product.category}
                                        </span>
                                    </div>
                                </div>
                                <div className={`p-4 ${isSelected ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-900'}`}>
                                    <p className="font-bold text-[11px] truncate mb-1">{product.name}</p>
                                    <p className={`text-xs font-black ${isSelected ? 'text-pink-300' : 'text-neutral-400'}`}>R$ {Number(product.sale_price).toFixed(2)}</p>
                                </div>
                            </div>
                        );
                    })}
                    {filteredProducts.length === 0 && (
                        <div className="col-span-full text-center py-12">
                            <p className="text-neutral-400 font-bold uppercase tracking-widest text-xs">Nenhum produto encontrado...</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-between items-center bg-white p-6 rounded-[32px] border border-neutral-100 sticky bottom-4 shadow-2xl z-20">
                <div className="hidden md:block">
                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Resumo da Vitrine</p>
                    <p className="font-black text-neutral-900">{formData.product_ids.length} produtos selecionados</p>
                </div>
                <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-full md:w-auto flex items-center justify-center gap-3 bg-neutral-900 text-white px-10 py-5 rounded-2xl hover:bg-black shadow-xl shadow-neutral-200 font-black uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                    {initialData?.id ? 'Atualizar Vitrine' : 'Publicar Vitrine'}
                </button>
            </div>
        </form>
    );
}
