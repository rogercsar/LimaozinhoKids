'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    Palette, Save, RefreshCw, Image as ImageIcon, 
    Type, Layout, Check, Globe, Gift, Heart, Sun, Leaf, Upload, X as XIcon,
    Home, Tag, Star, Megaphone, MapPin, Plus, Trash2, Clock, Truck, ShieldCheck,
    Smile, Sparkles, ExternalLink, MessageCircle
} from 'lucide-react';
import Select from '@/components/ui/Select';
import { useFeedback } from '@/components/ui/FeedbackModal';

const PREDEFINED_TEMPLATES = [
    {
        id: 'default',
        name: 'Limãozinho Kids (Oficial)',
        icon: <Palette size={18} />,
        colors: {
            primary_color: '#65B32E',
            secondary_color: '#FACC15',
            text_color: '#171717',
            background_color: '#fafafa',
        }
    },
    {
        id: 'premium',
        name: 'Padrão Vinho Premium',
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

export const DEFAULT_LANDING_CONFIG = {
    announcement: {
        enabled: true,
        text: '🍋 Bem-vindo ao Limãozinho Kids • Entregas somente para Cuiabá e Várzea Grande'
    },
    hero: {
        tagline: '#Moda infantil e Juvenil para pequenos cheios de estilo!',
        title: 'Roupas fofas, confortáveis e cheias de alegria!',
        description: 'Na Limãozinho Kids, cada peça une charme, conforto e tecidos de alta qualidade para vestir sorrisos e acompanhar seu pequeno em cada momento especial.',
        image_url: '/limaozinho_hero.jpg',
        images: ['/limaozinho_hero.jpg'],
        badge_title: 'Limãozinho Kids',
        badge_subtitle: 'Moda Infantil com Amor',
        badge_pill: '100% Limãozinho Kids'
    },
    categories: {
        title: 'Compre por Categoria',
        subtitle: 'Encontre com facilidade o tamanho e estilo ideal',
        items: [
            { name: 'Bebês (RN ao GG)', icon: '🍼', query: 'Bebês' },
            { name: 'Meninas', icon: '👗', query: 'Meninas' },
            { name: 'Meninos', icon: '👕', query: 'Meninos' },
            { name: 'Conjuntinhos', icon: '✨', query: 'Conjuntos' },
            { name: 'Calçados', icon: '👟', query: 'Calçados' },
            { name: 'Acessórios', icon: '🎀', query: 'Acessórios' }
        ]
    },
    differentials: [
        { title: 'Toque Suave & Macio', desc: 'Tecidos naturais com costuras que não incomodam a pele do bebê.', icon: 'Smile' },
        { title: 'Entrega Rápida & Segura', desc: 'Envio ágil para Cuiabá e Várzea Grande com embalagens feitas com carinho.', icon: 'Truck' },
        { title: 'Pagamento Fácil & PagBank', desc: 'Pix instantâneo, Cartão em até 12x com total segurança.', icon: 'ShieldCheck' }
    ],
    highlights: {
        tagline: 'Escolhas Mais Amadas',
        title: 'Destaques do Limãozinho'
    },
    promo: {
        enabled: true,
        tagline: 'Atendimento com Carinho',
        title: 'Precisa de ajuda com o tamanho do seu pequeno?',
        description: 'Nossa equipe de consultoras está pronta para te ajudar a escolher a roupinha perfeita para a idade e medidas da sua criança!',
        button_text: 'Chamar no WhatsApp',
        button_url: ''
    },
    store_info: {
        tagline: 'Ponto de Encontro da Alegria',
        title: 'Venha Conhecer Nossa Loja Física',
        subtitle: '#Moda infantil e Juvenil para pequenos cheios de estilo!',
        address_line1: 'Av. Brasil, 502, CPA 2',
        address_line2: 'Cuiabá - MT • CEP 78055-508',
        maps_url: 'https://www.google.com/maps/search/?api=1&query=Av.+Brasil%2C+502%2C+CPA+2%2C+Cuiab%C3%A1+-+MT%2C+78055-508',
        maps_badge: '📍 CPA-II Cuiabá',
        hours_title: 'Horário de Funcionamento',
        hours_days: 'Segunda a Domingo',
        hours_time: 'Das 09:00 às 18:00',
        hours_badge: '⭐ Aberto Todos os Dias',
        delivery_title: 'WhatsApp & Entregas',
        delivery_desc: 'Atendimento personalizado para tirar dúvidas e separar seu pedido.',
        delivery_notice: '🚚 Frete rápido somente para Cuiabá e Várzea Grande'
    }
};

type TabKey = 'identity' | 'hero' | 'categories' | 'highlights' | 'promo' | 'store';

export default function CatalogThemeManager({ isEditing }: { isEditing: boolean }) {
    const { toast } = useFeedback();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<TabKey>('hero');

    const [theme, setTheme] = useState({
        template_name: 'default',
        company_name: 'Limãozinho Kids',
        title: 'Limãozinho Kids - Moda Infantil',
        description: 'Roupas, calçados e acessórios infantis cheios de estilo, alegria e conforto.',
        address: 'Av. Brasil, 502, CPA 2 – Cuiabá MT',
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

    const [landingConfig, setLandingConfig] = useState(DEFAULT_LANDING_CONFIG);

    useEffect(() => {
        fetchTheme();
    }, []);

    async function fetchTheme() {
        try {
            setLoading(true);
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .single();

            if (data) {
                setTheme({
                    ...data,
                    banner_images: data.banner_images || []
                });

                if (data.landing_config && typeof data.landing_config === 'object') {
                    const rawHero = data.landing_config.hero || {};
                    const heroImages = Array.isArray(rawHero.images) && rawHero.images.length > 0
                        ? rawHero.images
                        : (rawHero.image_url ? [rawHero.image_url] : DEFAULT_LANDING_CONFIG.hero.images);

                    setLandingConfig({
                        announcement: { ...DEFAULT_LANDING_CONFIG.announcement, ...data.landing_config.announcement },
                        hero: { 
                            ...DEFAULT_LANDING_CONFIG.hero, 
                            ...rawHero,
                            images: heroImages,
                            image_url: heroImages[0] || DEFAULT_LANDING_CONFIG.hero.image_url
                        },
                        categories: { 
                            ...DEFAULT_LANDING_CONFIG.categories, 
                            ...data.landing_config.categories,
                            items: data.landing_config.categories?.items || DEFAULT_LANDING_CONFIG.categories.items
                        },
                        differentials: data.landing_config.differentials || DEFAULT_LANDING_CONFIG.differentials,
                        highlights: { ...DEFAULT_LANDING_CONFIG.highlights, ...data.landing_config.highlights },
                        promo: { ...DEFAULT_LANDING_CONFIG.promo, ...data.landing_config.promo },
                        store_info: { ...DEFAULT_LANDING_CONFIG.store_info, ...data.landing_config.store_info }
                    });
                }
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

    const handleHeroImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || !e.target.files.length) return;

        try {
            setSaving(true);
            const files = Array.from(e.target.files);
            const currentImages = landingConfig.hero.images && landingConfig.hero.images.length > 0 
                ? [...landingConfig.hero.images] 
                : [landingConfig.hero.image_url || '/limaozinho_hero.jpg'];

            for (const file of files) {
                const fileExt = file.name.split('.').pop();
                const fileName = `hero-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
                const filePath = `themes/${fileName}`;

                const { error: uploadError } = await supabase.storage
                    .from('catalogs')
                    .upload(filePath, file);

                if (!uploadError) {
                    const { data: { publicUrl } } = supabase.storage
                        .from('catalogs')
                        .getPublicUrl(filePath);
                    currentImages.push(publicUrl);
                }
            }

            setLandingConfig(prev => ({
                ...prev,
                hero: {
                    ...prev.hero,
                    images: currentImages,
                    image_url: currentImages[0] || ''
                }
            }));
            toast.success(`${files.length} foto(s) do Hero adicionada(s) com sucesso!`);
        } catch (error: any) {
            toast.error('Erro ao carregar imagens: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const removeHeroImage = (index: number) => {
        const currentImages = landingConfig.hero.images && landingConfig.hero.images.length > 0 
            ? [...landingConfig.hero.images] 
            : [landingConfig.hero.image_url || '/limaozinho_hero.jpg'];

        const newImages = currentImages.filter((_, i) => i !== index);
        setLandingConfig(prev => ({
            ...prev,
            hero: {
                ...prev.hero,
                images: newImages,
                image_url: newImages[0] || ''
            }
        }));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const payload: any = {
                ...theme,
                landing_config: landingConfig,
                updated_at: new Date().toISOString()
            };

            const { error } = await supabase
                .from('company_themes')
                .upsert(payload);

            if (error) {
                // Se a coluna landing_config ainda não foi adicionada no Supabase
                if (error.message?.includes('landing_config') || error.code === 'PGRST204') {
                    // Tenta salvar os campos padrões para não perder as edições
                    const fallbackPayload = { ...theme, updated_at: new Date().toISOString() };
                    await supabase.from('company_themes').upsert(fallbackPayload);
                    toast.error('Execute a migration 0018_add_landing_config.sql no SQL Editor do Supabase para ativar a edição completa.');
                    return;
                }
                throw error;
            }

            toast.success('Design e conteúdo da landing page salvos com sucesso!');
        } catch (error: any) {
            toast.error('Erro ao salvar tema: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    // Funções auxiliares para Categorias dinâmicas
    const addCategoryItem = () => {
        setLandingConfig(prev => ({
            ...prev,
            categories: {
                ...prev.categories,
                items: [
                    ...prev.categories.items,
                    { name: 'Nova Categoria', icon: '✨', query: 'Nova Categoria' }
                ]
            }
        }));
    };

    const removeCategoryItem = (idx: number) => {
        setLandingConfig(prev => ({
            ...prev,
            categories: {
                ...prev.categories,
                items: prev.categories.items.filter((_, i) => i !== idx)
            }
        }));
    };

    const updateCategoryItem = (idx: number, field: string, value: string) => {
        setLandingConfig(prev => {
            const newItems = [...prev.categories.items];
            newItems[idx] = { ...newItems[idx], [field]: value };
            return {
                ...prev,
                categories: {
                    ...prev.categories,
                    items: newItems
                }
            };
        });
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
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#65B32E] text-white rounded-2xl shadow-md">
                        <Layout size={22} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Design & Conteúdo da Loja</h2>
                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Edite cores, banners e todo o conteúdo da landing page</p>
                    </div>
                </div>

                {isEditing && (
                    <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-neutral-900 hover:bg-black text-white px-6 py-2.5 rounded-2xl shadow-xl shadow-neutral-200 transition-all active:scale-95 font-black uppercase tracking-widest text-[11px] disabled:opacity-50 self-start sm:self-auto"
                    >
                        {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                        Salvar Alterações
                    </button>
                )}
            </div>

            {/* SEÇÃO FIXA SUPERIOR: TEMPLATES TEMÁTICOS & CORES DA IDENTIDADE */}
            <div className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-sm space-y-6">
                {/* Templates Grid */}
                <div>
                    <h3 className="text-[11px] font-black text-neutral-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Check size={14} className="text-[#65B32E]" /> Templates Temáticos
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
                        {PREDEFINED_TEMPLATES.map((t) => (
                            <button
                                key={t.id}
                                disabled={!isEditing}
                                onClick={() => handleApplyTemplate(t)}
                                className={`flex flex-col items-center gap-2.5 p-3 rounded-2xl border-2 transition-all active:scale-95 ${
                                    theme.template_name === t.id 
                                    ? 'border-neutral-900 bg-neutral-50 shadow-md ring-2 ring-neutral-900/10' 
                                    : 'border-neutral-100 bg-white hover:border-neutral-300 opacity-90 hover:opacity-100'
                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                                <div className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm" style={{ backgroundColor: t.colors.primary_color, color: t.colors.text_color }}>
                                    {t.icon}
                                </div>
                                <span className="text-[9px] font-black uppercase text-center tracking-tight leading-tight text-neutral-900">
                                    {t.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Cores da Identidade */}
                <div className="pt-5 border-t border-neutral-100">
                    <h3 className="text-[11px] font-black text-neutral-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Palette size={14} className="text-[#65B32E]" /> Cores da Identidade Visual
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-neutral-600">Cor Primária</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-200 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.primary_color}
                                    onChange={(e) => setTheme({...theme, primary_color: e.target.value, template_name: 'custom'})}
                                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-500 uppercase">{theme.primary_color}</span>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-neutral-600">Cor Secundária</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-200 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.secondary_color}
                                    onChange={(e) => setTheme({...theme, secondary_color: e.target.value, template_name: 'custom'})}
                                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-500 uppercase">{theme.secondary_color}</span>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-neutral-600">Cor do Texto (Botões)</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-200 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.text_color}
                                    onChange={(e) => setTheme({...theme, text_color: e.target.value, template_name: 'custom'})}
                                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-500 uppercase">{theme.text_color}</span>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-neutral-600">Cor de Fundo</label>
                            <div className="flex items-center gap-2 p-2 bg-neutral-50 border border-neutral-200 rounded-xl">
                                <input 
                                    type="color" 
                                    disabled={!isEditing}
                                    value={theme.background_color}
                                    onChange={(e) => setTheme({...theme, background_color: e.target.value, template_name: 'custom'})}
                                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-none"
                                />
                                <span className="text-xs font-mono font-bold text-neutral-500 uppercase">{theme.background_color}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="space-y-4">
                <div>
                    <h3 className="text-sm font-black text-neutral-900 uppercase tracking-tight">Conteúdo & Seções da Loja</h3>
                    <p className="text-[11px] text-neutral-400">Edite as seções, fotos e informações da landing page</p>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-neutral-100">
                    <button
                        onClick={() => setActiveTab('hero')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                            activeTab === 'hero'
                            ? 'bg-[#65B32E] text-white shadow-md shadow-lime-200'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70'
                        }`}
                    >
                        <Home size={16} /> Início & Hero
                    </button>

                    <button
                        onClick={() => setActiveTab('categories')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                            activeTab === 'categories'
                            ? 'bg-[#65B32E] text-white shadow-md shadow-lime-200'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70'
                        }`}
                    >
                        <Tag size={16} /> Categorias
                    </button>

                    <button
                        onClick={() => setActiveTab('highlights')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                            activeTab === 'highlights'
                            ? 'bg-[#65B32E] text-white shadow-md shadow-lime-200'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70'
                        }`}
                    >
                        <Star size={16} /> Destaques & Diferenciais
                    </button>

                    <button
                        onClick={() => setActiveTab('promo')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                            activeTab === 'promo'
                            ? 'bg-[#65B32E] text-white shadow-md shadow-lime-200'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70'
                        }`}
                    >
                        <Megaphone size={16} /> Promoção & WhatsApp
                    </button>

                    <button
                        onClick={() => setActiveTab('store')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                            activeTab === 'store'
                            ? 'bg-[#65B32E] text-white shadow-md shadow-lime-200'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70'
                        }`}
                    >
                        <MapPin size={16} /> Loja Física & GPS
                    </button>

                    <button
                        onClick={() => setActiveTab('identity')}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all shrink-0 ${
                            activeTab === 'identity'
                            ? 'bg-[#65B32E] text-white shadow-md shadow-lime-200'
                            : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200/70'
                        }`}
                    >
                        <ImageIcon size={16} /> Logo, Banners & Fonte
                    </button>
                </div>
            </div>

            {/* TAB 1: HERO & TOPO */}
            {activeTab === 'hero' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                    {/* Announcement Bar */}
                    <div className="p-5 bg-lime-50/70 rounded-3xl border border-lime-200 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Sparkles size={18} className="text-[#65B32E]" />
                                <h3 className="text-sm font-black text-neutral-900 uppercase tracking-tight">Barra de Aviso do Topo</h3>
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-700">
                                <input
                                    type="checkbox"
                                    disabled={!isEditing}
                                    checked={landingConfig.announcement.enabled}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        announcement: { ...landingConfig.announcement, enabled: e.target.checked }
                                    })}
                                    className="w-4 h-4 rounded text-[#65B32E] focus:ring-[#65B32E]"
                                />
                                Exibir no Topo
                            </label>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-600">Texto da Barra Superior</label>
                            <input
                                type="text"
                                disabled={!isEditing || !landingConfig.announcement.enabled}
                                value={landingConfig.announcement.text}
                                onChange={(e) => setLandingConfig({
                                    ...landingConfig,
                                    announcement: { ...landingConfig.announcement, text: e.target.value }
                                })}
                                placeholder="🍋 Bem-vindo ao Limãozinho Kids • Entregas somente para Cuiabá e Várzea Grande"
                                className="w-full p-3 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                            />
                        </div>
                    </div>

                    {/* Hero Texts */}
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest flex items-center gap-2">
                                <Home size={14} /> Textos Principais do Destaque
                            </h3>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-neutral-600">Selo / Tagline Superior</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.hero.tagline}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        hero: { ...landingConfig.hero, tagline: e.target.value }
                                    })}
                                    placeholder="#Moda infantil e Juvenil para pequenos cheios de estilo!"
                                    className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-neutral-600">Título Principal (Hero)</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.hero.title}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        hero: { ...landingConfig.hero, title: e.target.value }
                                    })}
                                    placeholder="Roupas fofas, confortáveis e cheias de alegria!"
                                    className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-black outline-none disabled:opacity-50"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-neutral-600">Descrição do Hero</label>
                                <textarea
                                    disabled={!isEditing}
                                    value={landingConfig.hero.description}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        hero: { ...landingConfig.hero, description: e.target.value }
                                    })}
                                    rows={3}
                                    placeholder="Na Limãozinho Kids, cada peça une charme, conforto e tecidos de alta qualidade..."
                                    className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs leading-relaxed outline-none disabled:opacity-50 resize-none"
                                />
                            </div>
                        </div>

                        {/* Hero Images Gallery and Floating Card */}
                        <div className="space-y-5">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest flex items-center gap-2">
                                    <ImageIcon size={14} /> Imagens do Hero (Slideshow - Mínimo 3)
                                </h3>
                                <span className="text-[11px] font-bold text-neutral-500">
                                    {(landingConfig.hero.images?.length || (landingConfig.hero.image_url ? 1 : 0))} foto(s)
                                </span>
                            </div>

                            {/* Grid de Imagens do Hero */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {(landingConfig.hero.images && landingConfig.hero.images.length > 0
                                    ? landingConfig.hero.images
                                    : [landingConfig.hero.image_url || '/limaozinho_hero.jpg']
                                ).map((imgUrl: string, idx: number) => (
                                    <div key={idx} className="group relative aspect-[4/5] bg-neutral-100 rounded-2xl overflow-hidden border border-neutral-200 shadow-sm">
                                        <img src={imgUrl} alt={`Hero ${idx + 1}`} className="w-full h-full object-cover" />
                                        {idx === 0 && (
                                            <div className="absolute top-2 left-2 bg-[#65B32E] text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-md shadow-sm">
                                                Principal
                                            </div>
                                        )}
                                        {isEditing && (
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button
                                                    type="button"
                                                    onClick={() => removeHeroImage(idx)}
                                                    className="bg-red-500 text-white p-2 rounded-xl shadow-xl hover:bg-red-600 transition-all active:scale-90"
                                                    title="Remover Imagem"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {isEditing && (
                                    <label className="cursor-pointer aspect-[4/5] bg-neutral-50 rounded-2xl border-2 border-dashed border-neutral-200 hover:border-[#65B32E] transition-all flex flex-col items-center justify-center gap-2 group">
                                        <div className="p-2.5 bg-white rounded-full shadow-sm text-neutral-400 group-hover:text-[#65B32E] transition-colors">
                                            <Upload size={18} />
                                        </div>
                                        <span className="text-[10px] font-black text-neutral-500 uppercase tracking-wider text-center px-2">
                                            Adicionar Fotos
                                        </span>
                                        <input type="file" accept="image/*" multiple className="hidden" onChange={handleHeroImagesUpload} />
                                    </label>
                                )}
                            </div>
                            <p className="text-[11px] text-neutral-400 italic">
                                💡 Você pode adicionar 3 ou mais fotos. Elas alternam automaticamente no topo da loja como um slideshow suave.
                            </p>

                            {/* Card Flutuante */}
                            <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-2xl space-y-3">
                                <h4 className="text-xs font-black text-neutral-800 uppercase tracking-wider flex items-center gap-1.5">
                                    <Sparkles size={14} className="text-[#65B32E]" /> Card Flutuante sobre a Imagem
                                </h4>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-neutral-600">Título no Card Flutuante</label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={landingConfig.hero.badge_title}
                                            onChange={(e) => setLandingConfig({
                                                ...landingConfig,
                                                hero: { ...landingConfig.hero, badge_title: e.target.value }
                                            })}
                                            placeholder="Limãozinho Kids"
                                            className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-neutral-600">Subtítulo no Card Flutuante</label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={landingConfig.hero.badge_subtitle}
                                            onChange={(e) => setLandingConfig({
                                                ...landingConfig,
                                                hero: { ...landingConfig.hero, badge_subtitle: e.target.value }
                                            })}
                                            placeholder="Moda Infantil com Amor"
                                            className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-neutral-600">Selo Amarelo (Pill)</label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={landingConfig.hero.badge_pill}
                                            onChange={(e) => setLandingConfig({
                                                ...landingConfig,
                                                hero: { ...landingConfig.hero, badge_pill: e.target.value }
                                            })}
                                            placeholder="100% Limãozinho Kids"
                                            className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: CATEGORIAS */}
            {activeTab === 'categories' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-600">Título da Seção</label>
                            <input
                                type="text"
                                disabled={!isEditing}
                                value={landingConfig.categories.title}
                                onChange={(e) => setLandingConfig({
                                    ...landingConfig,
                                    categories: { ...landingConfig.categories, title: e.target.value }
                                })}
                                placeholder="Compre por Categoria"
                                className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-sm font-black outline-none disabled:opacity-50"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-600">Subtítulo da Seção</label>
                            <input
                                type="text"
                                disabled={!isEditing}
                                value={landingConfig.categories.subtitle}
                                onChange={(e) => setLandingConfig({
                                    ...landingConfig,
                                    categories: { ...landingConfig.categories, subtitle: e.target.value }
                                })}
                                placeholder="Encontre com facilidade o tamanho e estilo ideal"
                                className="w-full p-3 bg-neutral-50 border border-neutral-100 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                        <div>
                            <h3 className="text-xs font-black text-neutral-900 uppercase tracking-tight">Itens de Categorias Rápidas</h3>
                            <p className="text-[11px] text-neutral-400">Personalize o nome, emoji e o termo que busca os produtos no catálogo</p>
                        </div>
                        {isEditing && (
                            <button
                                onClick={addCategoryItem}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#65B32E] hover:bg-[#529324] text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-sm active:scale-95"
                            >
                                <Plus size={14} /> Adicionar Categoria
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {landingConfig.categories.items.map((cat, idx) => (
                            <div key={idx} className="p-4 bg-white border border-neutral-200 rounded-2xl shadow-sm space-y-3 relative group">
                                <div className="flex items-center gap-3">
                                    <div className="w-12">
                                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Ícone</label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={cat.icon}
                                            onChange={(e) => updateCategoryItem(idx, 'icon', e.target.value)}
                                            className="w-full text-center text-xl p-1.5 bg-neutral-50 border border-neutral-200 rounded-xl outline-none"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="text-[10px] font-bold text-neutral-400 block mb-1">Nome Exibido</label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={cat.name}
                                            onChange={(e) => updateCategoryItem(idx, 'name', e.target.value)}
                                            className="w-full p-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                        />
                                    </div>
                                    {isEditing && (
                                        <button
                                            onClick={() => removeCategoryItem(idx)}
                                            className="text-neutral-300 hover:text-red-500 p-2 rounded-lg transition-colors mt-3"
                                            title="Remover Categoria"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-neutral-400 block mb-1">Filtro / Busca no Catálogo</label>
                                    <input
                                        type="text"
                                        disabled={!isEditing}
                                        value={cat.query}
                                        onChange={(e) => updateCategoryItem(idx, 'query', e.target.value)}
                                        placeholder="Ex: Bebês, Meninas..."
                                        className="w-full p-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium outline-none"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* TAB 3: DESTAQUES & DIFERENCIAIS */}
            {activeTab === 'highlights' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                    {/* Vitrine de Destaques */}
                    <div className="p-5 bg-white rounded-3xl border border-neutral-200 space-y-4">
                        <div className="flex items-center gap-2">
                            <Star size={18} className="text-amber-500" />
                            <h3 className="text-sm font-black text-neutral-900 uppercase tracking-tight">Cabeçalho da Seção de Destaques</h3>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Selo Superior</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.highlights.tagline}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        highlights: { ...landingConfig.highlights, tagline: e.target.value }
                                    })}
                                    placeholder="Escolhas Mais Amadas"
                                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Título Principal</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.highlights.title}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        highlights: { ...landingConfig.highlights, title: e.target.value }
                                    })}
                                    placeholder="Destaques do Limãozinho"
                                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-black outline-none disabled:opacity-50"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 3 Diferenciais / Selos de Qualidade */}
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-xs font-black text-neutral-400 uppercase tracking-widest flex items-center gap-2">
                                <ShieldCheck size={16} /> 3 Diferenciais / Selos de Qualidade
                            </h3>
                            <p className="text-[11px] text-neutral-500">Exibidos na barra entre as categorias e a vitrine de produtos</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-6">
                            {landingConfig.differentials.map((diff, idx) => (
                                <div key={idx} className="p-5 bg-neutral-50 border border-neutral-200 rounded-3xl space-y-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-lime-100 text-[#65B32E] font-black flex items-center justify-center text-xs">
                                            #{idx + 1}
                                        </div>
                                        <span className="text-xs font-bold text-neutral-700">Diferencial {idx + 1}</span>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[11px] font-bold text-neutral-500">Título</label>
                                        <input
                                            type="text"
                                            disabled={!isEditing}
                                            value={diff.title}
                                            onChange={(e) => {
                                                const newDiffs = [...landingConfig.differentials];
                                                newDiffs[idx] = { ...newDiffs[idx], title: e.target.value };
                                                setLandingConfig({ ...landingConfig, differentials: newDiffs });
                                            }}
                                            className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[11px] font-bold text-neutral-500">Descrição</label>
                                        <textarea
                                            rows={2}
                                            disabled={!isEditing}
                                            value={diff.desc}
                                            onChange={(e) => {
                                                const newDiffs = [...landingConfig.differentials];
                                                newDiffs[idx] = { ...newDiffs[idx], desc: e.target.value };
                                                setLandingConfig({ ...landingConfig, differentials: newDiffs });
                                            }}
                                            className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs outline-none resize-none"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 4: BANNER PROMOCIONAL / WHATSAPP */}
            {activeTab === 'promo' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    <div className="p-6 bg-gradient-to-r from-lime-500/10 to-amber-500/10 rounded-3xl border border-lime-200 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Megaphone size={20} className="text-[#65B32E]" />
                                <h3 className="text-sm font-black text-neutral-900 uppercase tracking-tight">Faixa de Atendimento & Promoções</h3>
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-700">
                                <input
                                    type="checkbox"
                                    disabled={!isEditing}
                                    checked={landingConfig.promo.enabled}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        promo: { ...landingConfig.promo, enabled: e.target.checked }
                                    })}
                                    className="w-4 h-4 rounded text-[#65B32E] focus:ring-[#65B32E]"
                                />
                                Ativar Faixa Promocional
                            </label>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Selo Superior (Tagline)</label>
                                <input
                                    type="text"
                                    disabled={!isEditing || !landingConfig.promo.enabled}
                                    value={landingConfig.promo.tagline}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        promo: { ...landingConfig.promo, tagline: e.target.value }
                                    })}
                                    placeholder="Atendimento com Carinho"
                                    className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Texto do Botão CTA</label>
                                <input
                                    type="text"
                                    disabled={!isEditing || !landingConfig.promo.enabled}
                                    value={landingConfig.promo.button_text}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        promo: { ...landingConfig.promo, button_text: e.target.value }
                                    })}
                                    placeholder="Chamar no WhatsApp"
                                    className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-50"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-600">Título Chamativo</label>
                            <input
                                type="text"
                                disabled={!isEditing || !landingConfig.promo.enabled}
                                value={landingConfig.promo.title}
                                onChange={(e) => setLandingConfig({
                                    ...landingConfig,
                                    promo: { ...landingConfig.promo, title: e.target.value }
                                })}
                                placeholder="Precisa de ajuda com o tamanho do seu pequeno?"
                                className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-sm font-black outline-none disabled:opacity-50"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-600">Descrição</label>
                            <textarea
                                rows={2}
                                disabled={!isEditing || !landingConfig.promo.enabled}
                                value={landingConfig.promo.description}
                                onChange={(e) => setLandingConfig({
                                    ...landingConfig,
                                    promo: { ...landingConfig.promo, description: e.target.value }
                                })}
                                placeholder="Nossa equipe de consultoras está pronta para te ajudar..."
                                className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs outline-none disabled:opacity-50 resize-none"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-600">Link Personalizado (Deixe em branco para usar o WhatsApp da Loja)</label>
                            <input
                                type="text"
                                disabled={!isEditing || !landingConfig.promo.enabled}
                                value={landingConfig.promo.button_url}
                                onChange={(e) => setLandingConfig({
                                    ...landingConfig,
                                    promo: { ...landingConfig.promo, button_url: e.target.value }
                                })}
                                placeholder="https://api.whatsapp.com/send?phone=... ou /catalogo"
                                className="w-full p-2.5 bg-white border border-neutral-200 rounded-xl text-xs outline-none disabled:opacity-50"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 5: LOJA FÍSICA & GPS */}
            {activeTab === 'store' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                    <div className="p-5 bg-white rounded-3xl border border-neutral-200 space-y-4">
                        <div className="flex items-center gap-2">
                            <MapPin size={18} className="text-[#65B32E]" />
                            <h3 className="text-sm font-black text-neutral-900 uppercase tracking-tight">Cabeçalho da Seção Loja Física</h3>
                        </div>
                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Selo Superior</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.tagline}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, tagline: e.target.value }
                                    })}
                                    placeholder="Ponto de Encontro da Alegria"
                                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Título da Seção</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.title}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, title: e.target.value }
                                    })}
                                    placeholder="Venha Conhecer Nossa Loja Física"
                                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-black outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-neutral-600">Subtítulo</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.subtitle}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, subtitle: e.target.value }
                                    })}
                                    placeholder="#Moda infantil e Juvenil para pequenos cheios de estilo!"
                                    className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Card 1: Endereço & GPS */}
                        <div className="p-5 bg-lime-50/50 border border-lime-200 rounded-3xl space-y-3">
                            <div className="flex items-center gap-2">
                                <MapPin size={18} className="text-[#65B32E]" />
                                <h4 className="text-xs font-black text-neutral-900 uppercase">Card 1: Endereço & GPS</h4>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Linha 1 (Rua / Número)</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.address_line1}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, address_line1: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Linha 2 (Bairro / Cidade / CEP)</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.address_line2}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, address_line2: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Badge / Tag do Bairro</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.maps_badge}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, maps_badge: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Link Google Maps / GPS</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.maps_url}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, maps_url: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs outline-none"
                                />
                            </div>
                        </div>

                        {/* Card 2: Horário */}
                        <div className="p-5 bg-amber-50/50 border border-amber-200 rounded-3xl space-y-3">
                            <div className="flex items-center gap-2">
                                <Clock size={18} className="text-amber-500" />
                                <h4 className="text-xs font-black text-neutral-900 uppercase">Card 2: Horários</h4>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Título do Card</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.hours_title}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, hours_title: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Dias de Funcionamento</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.hours_days}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, hours_days: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Horário</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.hours_time}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, hours_time: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Badge de Status</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.hours_badge}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, hours_badge: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                        </div>

                        {/* Card 3: WhatsApp & Frete */}
                        <div className="p-5 bg-emerald-50/50 border border-emerald-200 rounded-3xl space-y-3">
                            <div className="flex items-center gap-2">
                                <MessageCircle size={18} className="text-[#25D366]" />
                                <h4 className="text-xs font-black text-neutral-900 uppercase">Card 3: WhatsApp & Frete</h4>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Título</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.delivery_title}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, delivery_title: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Descrição</label>
                                <textarea
                                    rows={2}
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.delivery_desc}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, delivery_desc: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs outline-none resize-none"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-neutral-500">Aviso de Frete / Entregas</label>
                                <input
                                    type="text"
                                    disabled={!isEditing}
                                    value={landingConfig.store_info.delivery_notice}
                                    onChange={(e) => setLandingConfig({
                                        ...landingConfig,
                                        store_info: { ...landingConfig.store_info, delivery_notice: e.target.value }
                                    })}
                                    className="w-full p-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 6: LOGO, BANNERS & TIPOGRAFIA */}
            {activeTab === 'identity' && (
                <div className="space-y-8 animate-in fade-in duration-300">
                    <div className="p-6 bg-white rounded-3xl border border-neutral-200 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 pb-3 border-b border-neutral-100">
                            <ImageIcon size={18} className="text-[#65B32E]" />
                            <h3 className="text-xs font-black text-neutral-900 uppercase tracking-tight">Logo, Tipografia & Banners Gerais</h3>
                        </div>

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
                    </div>
                </div>
            )}
        </div>
    );
}
