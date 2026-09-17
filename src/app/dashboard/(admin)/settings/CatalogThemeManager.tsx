'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    Palette, Save, RefreshCw, Image as ImageIcon, 
    Type, Layout, Check, Globe, Gift, Heart, Sun, Leaf, Upload, X as XIcon
} from 'lucide-react';
import Select from '@/components/ui/Select';
import { useFeedback } from '@/components/ui/FeedbackModal';

const PREDEFINED_TEMPLATES = [
    {
        id: 'default',
        name: 'Padrão Premium',
        icon: <Palette size={18} />,
        colors: {
            primary_color: '#4a152b',
            secondary_color: '#701c42',
            text_color: '#ffffff',
            background_color: '#fafafa',
        }
    },
    {
        id: 'world_cup',
        name: 'Copa do Mundo',
        icon: <Globe size={18} />,
        colors: {
            primary_color: '#006437',
            secondary_color: '#FFDF00',
            text_color: '#ffffff',
            background_color: '#f0fdf4',
        }
    },
    {
        id: 'easter',
        name: 'Páscoa',
        icon: <Gift size={18} />,
        colors: {
            primary_color: '#FFD1DC',
            secondary_color: '#B2CEFE',
            text_color: '#4a152b',
            background_color: '#fffaff',
        }
    },
    {
        id: 'christmas',
        name: 'Natal',
        icon: <Heart size={18} />,
        colors: {
            primary_color: '#8B0000',
            secondary_color: '#D4AF37',
            text_color: '#ffffff',
            background_color: '#fef2f2',
        }
    },
    {
        id: 'autumn',
        name: 'Estações (Outono)',
        icon: <Leaf size={18} />,
        colors: {
            primary_color: '#D2691E',
            secondary_color: '#8B4513',
            text_color: '#ffffff',
            background_color: '#fff7ed',
        }
    },
    {
        id: 'summer',
        name: 'Estações (Verão)',
        icon: <Sun size={18} />,
        colors: {
            primary_color: '#0ea5e9',
            secondary_color: '#facc15',
            text_color: '#ffffff',
            background_color: '#f0f9ff',
        }
    }
];

export default function CatalogThemeManager({ isEditing }: { isEditing: boolean }) {
    const { toast } = useFeedback();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [theme, setTheme] = useState({
        template_name: 'default',
        company_name: 'Limãozinho Kids',
        title: 'Limãozinho Kids - Moda Infantil',
        description: 'Roupas, calçados e acessórios infantis cheios de estilo, alegria e conforto.',
        address: 'Rua Principal, 123 - Centro',
        phone: '(65) 99999-9999',
        primary_color: '#65B32E',
        secondary_color: '#FACC15',
        text_color: '#171717',
        background_color: '#fafafa',
        background_image_url: '',
        logo_url: '/logo.png',
        banner_url: '',
        font_family: 'Outfit',
        hero_text: '',
        hero_description: '',
        banner_images: [] as string[]
    });

    useEffect(() => {
        fetchTheme();
    }, []);

    async function fetchTheme() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('company_themes')
                .select('*')
                .single();

            if (data) {
                setTheme({
                    ...data,
                    banner_images: data.banner_images || []
                });
            }
        } catch (error) {
            console.error('Erro ao buscar tema:', error);
        } finally {
            setLoading(false);
        }
    }

    const handleApplyTemplate = (template: typeof PREDEFINED_TEMPLATES[0]) => {
        if (!isEditing) return;
        setTheme(prev => ({
            ...prev,
            template_name: template.id,
            ...template.colors
        }));
    };

    const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || !e.target.files[0]) return;
        
        try {
            setSaving(true);
            const files = Array.from(e.target.files);
            const uploadedUrls = [...(theme.banner_images || [])];

            for (const file of files) {
                const fileExt = file.name.split('.').pop();
                const fileName = `banner-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                const filePath = `themes/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('catalogs')
                    .upload(filePath, file);

                if (!uploadError) {
                    const { data: { publicUrl } } = supabase.storage
                        .from('catalogs')
                        .getPublicUrl(filePath);
                    uploadedUrls.push(publicUrl);
                }
            }

            setTheme({ 
                ...theme, 
                banner_images: uploadedUrls,
                banner_url: uploadedUrls[0] || theme.banner_url 
            });
            toast.success('Imagens carregadas com sucesso!');
        } catch (error: any) {
            toast.error('Erro ao carregar imagens: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const removeBanner = (index: number) => {
        const newBanners = theme.banner_images.filter((_, i) => i !== index);
        setTheme({
            ...theme,
            banner_images: newBanners,
            banner_url: newBanners[0] || ''
        });
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || !e.target.files[0]) return;
        
        try {
            setSaving(true);
            const file = e.target.files[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `logo-${Date.now()}.${fileExt}`;
            const filePath = `themes/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('catalogs')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('catalogs')
                .getPublicUrl(filePath);

            setTheme({ ...theme, logo_url: publicUrl });
            toast.success('Logo carregada com sucesso!');
        } catch (error: any) {
            toast.error('Erro ao carregar logo: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const { error } = await supabase
                .from('company_themes')
                .upsert({
                    ...theme,
                    updated_at: new Date().toISOString()
                });

            if (error) throw error;
            toast.success('Tema do catálogo atualizado com sucesso!');
        } catch (error: any) {
            toast.error('Erro ao salvar tema: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12">
                <RefreshCw className="animate-spin text-neutral-400 mb-4" size={32} />
                <p className="text-sm font-medium text-neutral-500">Carregando configurações de design...</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Area */}
            <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                <div className="p-2 bg-neutral-900 text-white rounded-xl shadow-lg">
                    <Layout size={20} />
                </div>
                <div>
                    <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Design do Catálogo</h2>
                    <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Personalize a cara do seu negócio para os clientes</p>
                </div>
            </div>

            {/* Templates Grid */}
            <section>
                <h3 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-4 ml-1 flex items-center gap-2">
                    <Check size={14} className="text-green-500" /> Templates Temáticos
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    {PREDEFINED_TEMPLATES.map((t) => (
                        <button
                            key={t.id}
                            disabled={!isEditing}
                            onClick={() => handleApplyTemplate(t)}
                            className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                                theme.template_name === t.id 
                                ? 'border-neutral-900 bg-neutral-50 shadow-md' 
                                : 'border-neutral-100 bg-white hover:border-neutral-300 opacity-90 hover:opacity-100'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm" style={{ backgroundColor: t.colors.primary_color, color: t.colors.text_color }}>
                                {t.icon}
                            </div>
                            <span className="text-[10px] font-black uppercase text-center tracking-tight leading-tight text-neutral-900">
                                {t.name}
                            </span>
                        </button>
                    ))}
                </div>
            </section>

            {/* Manual Customization */}
            <div className="grid md:grid-cols-2 gap-8">
                {/* Colors Section */}
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <Palette size={14} /> Cores da Identidade
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Cor Primária</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-100 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.primary_color}
                                    onChange={(e) => setTheme({...theme, primary_color: e.target.value, template_name: 'custom'})}
                                    className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-400 uppercase">{theme.primary_color}</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Cor Secundária</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-100 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.secondary_color}
                                    onChange={(e) => setTheme({...theme, secondary_color: e.target.value, template_name: 'custom'})}
                                    className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-400 uppercase">{theme.secondary_color}</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Cor do Texto (Botões)</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-100 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.text_color}
                                    onChange={(e) => setTheme({...theme, text_color: e.target.value, template_name: 'custom'})}
                                    className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-400 uppercase">{theme.text_color}</span>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Cor de Fundo</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-100 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.background_color}
                                    onChange={(e) => setTheme({...theme, background_color: e.target.value, template_name: 'custom'})}
                                    className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-400 uppercase">{theme.background_color}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Imagery Section */}
                <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                        <ImageIcon size={14} /> Imagens e Tipografia
                    </h3>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Logo da Loja</label>
                            
                            {theme.logo_url ? (
                                <div className="relative group w-32 h-32 rounded-2xl overflow-hidden border border-neutral-100 shadow-sm bg-neutral-50">
                                    <img src={theme.logo_url} alt="Logo Preview" className="w-full h-full object-contain p-2" />
                                    {isEditing && (
                                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-2 transition-all">
                                            <label className="cursor-pointer bg-white text-neutral-900 p-2 rounded-lg shadow-xl active:scale-95 transition-all" title="Trocar Logo">
                                                <RefreshCw size={16} />
                                                <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                            </label>
                                            <button 
                                                onClick={() => setTheme({...theme, logo_url: ''})}
                                                className="bg-red-500 text-white p-2 rounded-lg shadow-xl hover:bg-red-600 transition-colors"
                                                title="Apagar Logo"
                                            >
                                                <XIcon size={16} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <label className={`
                                    flex flex-col items-center justify-center gap-2 w-32 h-32 bg-neutral-50 border-2 border-dashed border-neutral-200 rounded-2xl transition-all
                                    ${isEditing ? 'cursor-pointer hover:border-neutral-900 hover:bg-neutral-100' : 'opacity-50'}
                                `}>
                                    <Upload size={20} className="text-neutral-300" />
                                    <span className="text-[9px] font-black text-neutral-400 uppercase">Logo</span>
                                    {isEditing && <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />}
                                </label>
                            )}
                        </div>

                        <div className="md:col-span-2 space-y-4">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Imagens do Slideshow (Geral)</label>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {(theme.banner_images || []).map((img: string, index: number) => (
                                    <div key={index} className="group relative aspect-video bg-neutral-100 rounded-2xl overflow-hidden border border-neutral-200">
                                        <img src={img} alt={`Banner ${index}`} className="w-full h-full object-cover" />
                                        {isEditing && (
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button
                                                    onClick={() => removeBanner(index)}
                                                    className="bg-red-500 text-white p-2 rounded-xl shadow-xl hover:bg-red-600 transition-all active:scale-90"
                                                >
                                                    <XIcon size={16} />
                                                </button>
                                            </div>
                                        )}
                                        {index === 0 && (
                                            <div className="absolute top-2 left-2 bg-neutral-900 text-white text-[8px] font-black uppercase px-2 py-1 rounded-md shadow-sm">
                                                Principal
                                            </div>
                                        )}
                                    </div>
                                ))}
                                
                                {isEditing && (
                                    <label className="cursor-pointer aspect-video bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-200 hover:border-neutral-900 transition-all flex flex-col items-center justify-center gap-2 group">
                                        <div className="p-2 bg-white rounded-full shadow-sm text-neutral-300 group-hover:text-neutral-900 transition-colors">
                                            <Upload size={18} />
                                        </div>
                                        <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Adicionar Foto</span>
                                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleBannerUpload} />
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>

                        <div className="space-y-1">
                            <Select
                                label="Fonte do Catálogo"
                                options={[
                                    { id: 'Outfit', name: 'Outfit (Moderna/Padrão)' },
                                    { id: 'Inter', name: 'Inter (Clean/Minimalista)' },
                                    { id: 'Playfair Display', name: 'Playfair (Sofisticada/Serifada)' },
                                    { id: 'Montserrat', name: 'Montserrat (Geométrica)' }
                                ]}
                                value={theme.font_family}
                                valueType="id"
                                onChange={(val) => setTheme({...theme, font_family: val})}
                                placeholder="Selecione uma fonte"
                                icon={<Type size={18} />}
                                className={!isEditing ? 'opacity-60 pointer-events-none' : ''}
                            />
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1 text-blue-600">Título de Destaque (Hero)</label>
                            <input 
                                type="text"
                                disabled={!isEditing}
                                value={theme.hero_text || ''}
                                onChange={(e) => setTheme({...theme, hero_text: e.target.value})}
                                placeholder="Elegância em cada detalhe..."
                                className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-sm focus:ring-1 focus:ring-neutral-900 outline-none disabled:opacity-50 font-bold"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-neutral-600 ml-1">Descrição de Destaque</label>
                            <textarea 
                                disabled={!isEditing}
                                value={theme.hero_description || ''}
                                onChange={(e) => setTheme({...theme, hero_description: e.target.value})}
                                placeholder="Descubra nossa coleção exclusiva..."
                                className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-sm min-h-[80px] focus:ring-1 focus:ring-neutral-900 outline-none resize-none disabled:opacity-50"
                            />
                            <p className="text-[10px] text-neutral-400 italic">Estes textos aparecem no topo da página inicial para os clientes.</p>
                        </div>

                        {/* Dados da Loja / Site */}
                        <div className="p-4 bg-lime-50/50 rounded-2xl border border-lime-200/60 space-y-4">
                            <h4 className="text-xs font-black text-neutral-900 uppercase tracking-widest flex items-center gap-2">
                                🍋 Dados da Loja no Site
                            </h4>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-neutral-600 ml-1">Nome / Título da Loja</label>
                                <input 
                                    type="text"
                                    disabled={!isEditing}
                                    value={theme.company_name || ''}
                                    onChange={(e) => setTheme({...theme, company_name: e.target.value})}
                                    placeholder="Limãozinho Kids"
                                    className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-neutral-600 ml-1">Descrição do Site (Rodapé e SEO)</label>
                                <textarea 
                                    disabled={!isEditing}
                                    value={theme.description || ''}
                                    onChange={(e) => setTheme({...theme, description: e.target.value})}
                                    rows={2}
                                    placeholder="Moda infantil com amor e estilo..."
                                    className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs outline-none disabled:opacity-50 resize-none"
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-neutral-600 ml-1">Endereço Físico</label>
                                    <input 
                                        type="text"
                                        disabled={!isEditing}
                                        value={theme.address || ''}
                                        onChange={(e) => setTheme({...theme, address: e.target.value})}
                                        placeholder="Rua, Número - Bairro, Cidade"
                                        className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs outline-none disabled:opacity-50"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-neutral-600 ml-1">Telefone / Contato</label>
                                    <input 
                                        type="text"
                                        disabled={!isEditing}
                                        value={theme.phone || ''}
                                        onChange={(e) => setTheme({...theme, phone: e.target.value})}
                                        placeholder="(65) 99999-9999"
                                        className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs outline-none disabled:opacity-50"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Save Button (Individual) */}
            {isEditing && (
                <div className="pt-6 border-t border-neutral-50 flex justify-end">
                    <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-neutral-900 text-white px-8 py-3 rounded-2xl hover:bg-black shadow-xl shadow-neutral-200 transition-all active:scale-95 font-black uppercase tracking-widest text-[10px] disabled:opacity-50"
                    >
                        {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                        Salvar Design do Catálogo
                    </button>
                </div>
            )}
        </div>
    );
}
