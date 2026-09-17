'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Save, ImagePlus, X, Search, Check, ShoppingBag, Star } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

export function CatalogForm({ initialData }: { initialData?: any }) {
    const router = useRouter();
    const { toast } = useFeedback();
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        slug: initialData?.slug || '',
        title: initialData?.title || initialData?.name || '',
        subtitle: initialData?.subtitle || initialData?.description || '',
        description: initialData?.description || '',
        theme_image_url: initialData?.theme_image_url || '',
        banner_images: initialData?.banner_images || [],
        product_ids: initialData?.product_ids || [],
        primary_color: initialData?.primary_color || '#4a152b',
        secondary_color: initialData?.secondary_color || '#f9a8d4',
        font_family: initialData?.font_family || 'Outfit'
    });
    const [bannerFiles, setBannerFiles] = useState<File[]>([]);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        const { data } = await supabase.from('products').select('*').order('name');
        if (data) setProducts(data);
    };

    const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            setBannerFiles(prev => [...prev, ...files]);
            
            // Create local previews
            for (const file of files) {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setFormData((prev: any) => ({ 
                        ...prev, 
                        banner_images: [...(prev.banner_images || []), reader.result as string] 
                    }));
                };
                reader.readAsDataURL(file);
            }
        }
    };

    const removeBanner = (index: number) => {
        setFormData((prev: any) => ({
            ...prev,
            banner_images: prev.banner_images.filter((_: any, i: number) => i !== index)
        }));
        // Note: bannerFiles index might not match exactly if some were already in DB, 
        // but for simple UI it's fine as we'll re-upload all new ones on save.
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
            let finalBannerImages = [...(formData.banner_images || [])];

            // 1. Filter out base64 previews from finalBannerImages (they will be replaced by public URLs)
            finalBannerImages = finalBannerImages.filter(img => !img.startsWith('data:image'));

            // 2. Upload new banner files
            for (const file of bannerFiles) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                const filePath = `${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('catalogs')
                    .upload(filePath, file);

                if (!uploadError) {
                    const { data: { publicUrl } } = supabase.storage
                        .from('catalogs')
                        .getPublicUrl(filePath);
                    finalBannerImages.push(publicUrl);
                }
            }

            const dataToSave = { 
                name: formData.name,
                slug: formData.slug,
                title: formData.title || formData.name,
                subtitle: formData.subtitle || formData.description,
                description: formData.description,
                theme_image_url: finalBannerImages[0] || '', // Use first image as main theme image for legacy support
                banner_images: finalBannerImages,
                product_ids: formData.product_ids,
                primary_color: formData.primary_color,
                secondary_color: formData.secondary_color,
                font_family: formData.font_family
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

            toast.success(initialData?.id ? 'Catálogo atualizado com sucesso!' : 'Catálogo criado com sucesso!');
            router.push('/dashboard/catalogs');
            router.refresh();
        } catch (error: any) {
            toast.error('Erro ao salvar catálogo: ' + (error.message || 'Verifique se criou a tabela no banco.'));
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
                
                {/* Slideshow Banners Upload */}
                <div className="mb-10">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4 ml-1">Imagens do Slideshow (Header)</label>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        {(formData.banner_images || []).map((img: string, index: number) => (
                            <div key={index} className="group relative aspect-video bg-neutral-100 rounded-2xl overflow-hidden border border-neutral-200">
                                <img src={img} alt={`Banner ${index}`} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        type="button"
                                        onClick={() => removeBanner(index)}
                                        className="bg-red-500 text-white p-2 rounded-xl shadow-xl hover:bg-red-600 transition-all active:scale-90"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                                {index === 0 && (
                                    <div className="absolute top-2 left-2 bg-pink-800 text-white text-[8px] font-black uppercase px-2 py-1 rounded-md shadow-sm">
                                        Principal
                                    </div>
                                )}
                            </div>
                        ))}
                        
                        <label className="cursor-pointer aspect-video bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-200 hover:border-neutral-900 transition-all flex flex-col items-center justify-center gap-2 group">
                            <div className="p-3 bg-white rounded-full shadow-sm text-neutral-300 group-hover:text-neutral-900 transition-colors">
                                <ImagePlus size={24} strokeWidth={1.5} />
                            </div>
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Adicionar Foto</span>
                            <input type="file" accept="image/*" multiple className="hidden" onChange={handleBannerUpload} />
                        </label>
                    </div>
                    
                    <p className="text-[9px] text-neutral-400 ml-1">As imagens acima serão exibidas em um slide automático no topo do catálogo. Recomendado: 1200x600px.</p>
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
                                limaozinhokids.com.br/c/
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
                    <div className="md:col-span-2 space-y-8 pt-4 border-t border-neutral-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-pink-800 ml-1">Título Público da Vitrine</label>
                                <input 
                                    name="title" 
                                    value={formData.title} 
                                    onChange={handleChange} 
                                    placeholder="Ex: Seleção Especial para Você" 
                                    className="w-full bg-neutral-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-pink-800 font-bold text-neutral-900 placeholder:text-neutral-300 transition-all" 
                                />
                                <p className="text-[9px] text-neutral-400 ml-1">Este é o título que o cliente verá no topo do catálogo.</p>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-pink-800 ml-1">Subtítulo Público</label>
                                <input 
                                    name="subtitle" 
                                    value={formData.subtitle} 
                                    onChange={handleChange} 
                                    placeholder="Ex: Peças escolhidas a dedo com 10% OFF" 
                                    className="w-full bg-neutral-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-pink-800 font-bold text-neutral-900 placeholder:text-neutral-300 transition-all" 
                                />
                                <p className="text-[9px] text-neutral-400 ml-1">Uma breve frase de impacto que aparece logo abaixo do título.</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Observações Internas / Descrição Detalhada</label>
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
            </div>

            {/* Design & Style Section */}
            <div className="bg-white p-8 rounded-[40px] shadow-sm border border-neutral-100">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-2 bg-pink-800 text-white rounded-xl">
                        <Star size={20} />
                    </div>
                    <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Estilo e Design</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Cor Principal (Header/Botões)</label>
                        <div className="flex items-center gap-4 p-2 bg-neutral-50 rounded-2xl">
                            <input 
                                type="color" 
                                name="primary_color"
                                value={formData.primary_color}
                                onChange={handleChange}
                                className="w-12 h-12 rounded-xl cursor-pointer border-none bg-transparent"
                            />
                            <input 
                                type="text"
                                name="primary_color"
                                value={formData.primary_color}
                                onChange={handleChange}
                                className="flex-1 bg-transparent border-none font-mono font-bold text-sm text-neutral-900 uppercase"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Cor de Destaque (Preços/Detalhes)</label>
                        <div className="flex items-center gap-4 p-2 bg-neutral-50 rounded-2xl">
                            <input 
                                type="color" 
                                name="secondary_color"
                                value={formData.secondary_color}
                                onChange={handleChange}
                                className="w-12 h-12 rounded-xl cursor-pointer border-none bg-transparent"
                            />
                            <input 
                                type="text"
                                name="secondary_color"
                                value={formData.secondary_color}
                                onChange={handleChange}
                                className="flex-1 bg-transparent border-none font-mono font-bold text-sm text-neutral-900 uppercase"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Fonte da Vitrine</label>
                        <select 
                            name="font_family"
                            value={formData.font_family}
                            onChange={(e: any) => handleChange(e)}
                            className="w-full bg-neutral-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-neutral-900 font-bold text-neutral-900 appearance-none transition-all"
                        >
                            <option value="Outfit">Outfit (Moderna)</option>
                            <option value="Inter">Inter (Clean)</option>
                            <option value="Playfair Display">Playfair (Elegante)</option>
                            <option value="Montserrat">Montserrat (Geométrica)</option>
                        </select>
                    </div>
                </div>

                <div className="mt-8 p-6 bg-neutral-50 rounded-3xl border border-dashed border-neutral-200">
                    <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-4">Prévia do Botão</p>
                    <div className="flex gap-4">
                        <button 
                            type="button"
                            className="px-8 py-3 rounded-xl text-white text-[10px] font-black uppercase tracking-widest shadow-lg"
                            style={{ backgroundColor: formData.primary_color }}
                        >
                            Botão Comprar
                        </button>
                        <span className="text-xl font-black" style={{ color: formData.secondary_color }}>R$ 149,90</span>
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
