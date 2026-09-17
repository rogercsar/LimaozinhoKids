'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
    ShoppingBag, ArrowRight, Star, Heart, Instagram,
    ShoppingCart, ShieldCheck, Truck, Menu, X, Search, Sparkles, Smile, Baby,
    MapPin, Clock, MessageCircle, ExternalLink
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

const STORE_WHATSAPP = "https://api.whatsapp.com/message/R2KF3JZGCEPUI1?autoload=1&app_absent=0&utm_source=ig";
const STORE_ADDRESS = "Av. Brasil, 502, CPA 2 – Cuiabá MT";
const STORE_FULL_ADDRESS = "Av. Brasil, 502 CPA-II, Cuiabá, MT - CEP 78055-508";
const STORE_MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Av.+Brasil%2C+502%2C+CPA+2%2C+Cuiab%C3%A1+-+MT%2C+78055-508";
const STORE_HOURS = "Segunda a Domingo: 09:00 às 18:00";
const STORE_SLOGAN = "Moda infantil e Juvenil para pequenos cheios de estilo!";

// Produtos infantis de demonstração (exibidos com charme caso o banco ainda esteja sendo populado)
const DEFAULT_KIDS_PRODUCTS = [
    {
        id: 'kids-1',
        name: 'Conjunto Safari Algodão Menino',
        category: 'Meninos',
        sale_price: 79.90,
        image_url: '/limaozinho_hero.jpg',
        badge: 'Mais Vendido'
    },
    {
        id: 'kids-2',
        name: 'Vestido Infantil Floral Limãozinho',
        category: 'Meninas',
        sale_price: 89.90,
        image_url: '/limaozinho_hero.jpg',
        badge: 'Novidade'
    },
    {
        id: 'kids-3',
        name: 'Romper Bebê Fofura Algodão Egípcio',
        category: 'Bebês',
        sale_price: 59.90,
        image_url: '/limaozinho_hero.jpg',
        badge: 'Antialérgico'
    },
    {
        id: 'kids-4',
        name: 'Conjunto Moletom Kids Confort',
        category: 'Conjuntos',
        sale_price: 99.90,
        image_url: '/limaozinho_hero.jpg',
        badge: 'Favorito'
    }
];

export default function LandingPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [featuredProducts, setFeaturedProducts] = useState<any[]>(DEFAULT_KIDS_PRODUCTS);
    const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isMenuOpen]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [theme, setTheme] = useState<any>({
        company_name: 'Limãozinho Kids',
        title: 'Limãozinho Kids - Moda Infantil',
        description: 'Roupas, calçados e acessórios infantis cheios de estilo, alegria e conforto para acompanhar as melhores fases da infância.',
        hero_text: 'Alegria e conforto para o seu <span style="color: #FACC15">pequeno</span>.',
        hero_description: 'Descubra peças selecionadas com todo o carinho para vestir a infância com liberdade, maciez e muito charme.',
        logo_url: '/logo.png',
        primary_color: '#65B32E',
        secondary_color: '#FACC15',
        address: 'Av. Brasil, 502, CPA 2 – Cuiabá MT',
        phone: '(65) 99999-9999',
        email: 'contato@limaozinhokids.com.br',
        instagram: 'https://www.instagram.com/limaozinhokids'
    });

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        async function loadData() {
            try {
                // Tenta carregar tema personalizado sem gerar logs de erro caso as tabelas ainda estejam sendo criadas
                const { data: themeData } = await supabase
                    .from('company_themes')
                    .select('*')
                    .limit(1)
                    .maybeSingle();

                if (themeData) {
                    setTheme((prev: any) => ({ ...prev, ...themeData }));
                }
            } catch {
                // Silencioso: usa o tema padrão Limãozinho Kids
            }

            try {
                // Tenta carregar produtos reais do Supabase
                const { data: productsData } = await supabase
                    .from('products')
                    .select('*')
                    .limit(4);

                if (productsData && productsData.length > 0) {
                    setFeaturedProducts(productsData);
                }
            } catch {
                // Silencioso: mantém os produtos infantis de exemplo
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, []);

    // Configurações dinâmicas da Landing Page vindas do Supabase com fallbacks elegantes
    const landingConfig = theme?.landing_config || {};

    const announcement = {
        enabled: landingConfig.announcement?.enabled ?? true,
        text: landingConfig.announcement?.text || '🍋 Bem-vindo ao Limãozinho Kids • Entregas somente para Cuiabá e Várzea Grande'
    };

    const heroImages: string[] = (
        landingConfig.hero?.images && landingConfig.hero.images.length > 0
            ? landingConfig.hero.images
            : [landingConfig.hero?.image_url || '/limaozinho_hero.jpg']
    );

    useEffect(() => {
        if (heroImages.length <= 1) return;
        const timer = setInterval(() => {
            setCurrentHeroSlide(prev => (prev + 1) % heroImages.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [heroImages.length]);

    const heroConfig = {
        tagline: landingConfig.hero?.tagline || '#Moda infantil e Juvenil para pequenos cheios de estilo!',
        title: landingConfig.hero?.title || 'Roupas fofas, confortáveis e cheias de alegria!',
        description: landingConfig.hero?.description || theme?.hero_description || 'Na Limãozinho Kids, cada peça une charme, conforto e tecidos de alta qualidade para vestir sorrisos e acompanhar seu pequeno em cada momento especial.',
        image_url: heroImages[0] || '/limaozinho_hero.jpg',
        badge_title: landingConfig.hero?.badge_title || 'Limãozinho Kids',
        badge_subtitle: landingConfig.hero?.badge_subtitle || 'Moda Infantil com Amor',
        badge_pill: landingConfig.hero?.badge_pill || '100% Limãozinho Kids'
    };

    const categories = {
        title: landingConfig.categories?.title || 'Compre por Categoria',
        subtitle: landingConfig.categories?.subtitle || 'Encontre com facilidade o tamanho e estilo ideal',
        items: (landingConfig.categories?.items && landingConfig.categories.items.length > 0)
            ? landingConfig.categories.items
            : [
                { name: 'Bebês (RN ao GG)', icon: '🍼', query: 'Bebês' },
                { name: 'Meninas', icon: '👗', query: 'Meninas' },
                { name: 'Meninos', icon: '👕', query: 'Meninos' },
                { name: 'Conjuntinhos', icon: '✨', query: 'Conjuntos' },
                { name: 'Calçados', icon: '👟', query: 'Calçados' },
                { name: 'Acessórios', icon: '🎀', query: 'Acessórios' }
            ]
    };

    const differentials = (landingConfig.differentials && landingConfig.differentials.length > 0)
        ? landingConfig.differentials
        : [
            { title: 'Toque Suave & Macio', desc: 'Tecidos naturais com costuras que não incomodam a pele do bebê.' },
            { title: 'Entrega Rápida & Segura', desc: 'Envio ágil para Cuiabá e Várzea Grande com embalagens feitas com carinho.' },
            { title: 'Pagamento Fácil & PagBank', desc: 'Pix instantâneo, Cartão em até 12x com total segurança.' }
        ];

    const highlights = {
        tagline: landingConfig.highlights?.tagline || 'Escolhas Mais Amadas',
        title: landingConfig.highlights?.title || 'Destaques do Limãozinho'
    };

    const promo = {
        enabled: landingConfig.promo?.enabled ?? true,
        tagline: landingConfig.promo?.tagline || 'Atendimento com Carinho',
        title: landingConfig.promo?.title || 'Precisa de ajuda com o tamanho do seu pequeno?',
        description: landingConfig.promo?.description || 'Nossa equipe de consultoras está pronta para te ajudar a escolher a roupinha perfeita para a idade e medidas da sua criança!',
        button_text: landingConfig.promo?.button_text || 'Chamar no WhatsApp',
        button_url: landingConfig.promo?.button_url || theme?.whatsapp_url || STORE_WHATSAPP
    };

    const storeInfo = {
        tagline: landingConfig.store_info?.tagline || 'Ponto de Encontro da Alegria',
        title: landingConfig.store_info?.title || 'Venha Conhecer Nossa Loja Física',
        subtitle: landingConfig.store_info?.subtitle || '#Moda infantil e Juvenil para pequenos cheios de estilo!',
        address_line1: landingConfig.store_info?.address_line1 || 'Av. Brasil, 502, CPA 2',
        address_line2: landingConfig.store_info?.address_line2 || 'Cuiabá - MT • CEP 78055-508',
        maps_url: landingConfig.store_info?.maps_url || STORE_MAPS_URL,
        maps_badge: landingConfig.store_info?.maps_badge || '📍 CPA-II Cuiabá',
        hours_title: landingConfig.store_info?.hours_title || 'Horário de Funcionamento',
        hours_days: landingConfig.store_info?.hours_days || 'Segunda a Domingo',
        hours_time: landingConfig.store_info?.hours_time || 'Das 09:00 às 18:00',
        hours_badge: landingConfig.store_info?.hours_badge || '⭐ Aberto Todos os Dias',
        delivery_title: landingConfig.store_info?.delivery_title || 'WhatsApp & Entregas',
        delivery_desc: landingConfig.store_info?.delivery_desc || 'Atendimento personalizado para tirar dúvidas e separar seu pedido.',
        delivery_notice: landingConfig.store_info?.delivery_notice || '🚚 Frete rápido somente para Cuiabá e Várzea Grande'
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] text-neutral-900 overflow-x-hidden font-sans">
            {/* Sticky Header: Announcement Bar + Main Navigation */}
            <header className="sticky top-0 left-0 right-0 z-50 w-full shadow-sm bg-white/95 backdrop-blur-md">
                {/* Top Announcement Bar */}
                {announcement.enabled && (
                    <div 
                        style={{ backgroundColor: theme?.primary_color || '#65B32E' }}
                        className="text-white text-[11px] font-black uppercase tracking-widest py-2 px-4 text-center flex items-center justify-center gap-2 shadow-inner"
                    >
                        <Sparkles size={14} className="animate-spin" />
                        <span>{announcement.text}</span>
                    </div>
                )}

                {/* Navigation */}
                <nav className="border-b border-neutral-100 py-3.5 transition-all duration-300">
                    <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center bg-white shadow-md border border-neutral-100 overflow-hidden group-hover:scale-105 transition-transform p-1">
                                <img
                                    src={theme?.logo_url || "/logo.png"}
                                    alt="Logo Limãozinho Kids"
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/logo.png";
                                    }}
                                />
                            </div>
                            <div>
                                <span className="font-black text-xl sm:text-2xl tracking-tighter uppercase text-neutral-900 leading-none block">
                                    {theme?.company_name || 'Limãozinho Kids'}
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-[#65B32E]">
                                    Moda Infantil com Amor
                                </span>
                            </div>
                        </Link>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center gap-8">
                            <Link href="/catalogo" className="font-bold text-xs uppercase tracking-widest text-neutral-700 hover:text-[#65B32E] transition-colors">
                                Coleção Completa
                            </Link>
                            <Link href="#categorias" className="font-bold text-xs uppercase tracking-widest text-neutral-700 hover:text-[#65B32E] transition-colors">
                                Categorias
                            </Link>
                            <Link href="#destaques" className="font-bold text-xs uppercase tracking-widest text-neutral-700 hover:text-[#65B32E] transition-colors">
                                Destaques
                            </Link>
                            <Link
                                href="/dashboard/login"
                                className="px-6 py-2.5 bg-neutral-900 hover:bg-black text-white rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-md active:scale-95"
                            >
                                Área Restrita
                            </Link>
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={() => setIsMenuOpen(true)}
                            aria-label="Abrir menu de navegação"
                            className="md:hidden p-2 rounded-xl bg-white shadow-sm border border-neutral-200 text-neutral-900 hover:bg-neutral-50 active:scale-95 transition-all"
                        >
                            <Menu size={24} />
                        </button>
                    </div>
                </nav>
            </header>

            {/* Hero Section */}
            <section className="relative pt-10 sm:pt-14 pb-20 px-6 overflow-hidden bg-gradient-to-b from-lime-50/70 via-white to-neutral-50">
                <div className="absolute -top-32 -left-32 w-96 h-96 bg-[#65B32E]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-40 -right-32 w-96 h-96 bg-[#FACC15]/20 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-7 z-10 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider mb-6 bg-lime-100/80 text-[#3f7a18] shadow-sm border border-lime-200">
                            <Baby size={16} /> {heroConfig.tagline}
                        </div>

                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-neutral-900 leading-[1.05] mb-6 tracking-tight">
                            {heroConfig.title}
                        </h1>

                        <p className="text-base sm:text-lg text-neutral-600 mb-8 max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
                            {heroConfig.description}
                        </p>

                        {/* Search Box */}
                        <div className="relative max-w-lg mx-auto lg:mx-0 mb-8">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    window.location.href = `/catalogo?search=${encodeURIComponent(searchTerm)}`;
                                }}
                                className="relative flex items-center bg-white rounded-full shadow-lg border border-neutral-200 overflow-hidden p-1.5 focus-within:border-[#65B32E] focus-within:ring-2 focus-within:ring-lime-100 transition-all"
                            >
                                <Search className="ml-4 text-neutral-400 shrink-0" size={20} />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Buscar vestidos, conjuntos, rompers..."
                                    className="w-full px-4 py-3 text-xs sm:text-sm font-bold text-neutral-900 outline-none placeholder:text-neutral-400 bg-transparent"
                                />
                                <button
                                    type="submit"
                                    style={{ backgroundColor: theme?.primary_color || '#65B32E' }}
                                    className="hover:opacity-90 text-white px-6 py-3 rounded-full font-black text-xs uppercase tracking-wider transition-all shrink-0 active:scale-95"
                                >
                                    Buscar
                                </button>
                            </form>
                        </div>

                        {/* CTAs */}
                        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                            <Link
                                href="/catalogo"
                                style={{ backgroundColor: theme?.primary_color || '#65B32E' }}
                                className="w-full sm:w-auto px-8 py-4 text-white rounded-full font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl transition-all active:scale-95 group hover:opacity-90"
                            >
                                Ver Todas as Peças <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <a
                                href={theme?.whatsapp_url || STORE_WHATSAPP}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-neutral-50 text-neutral-800 border-2 border-neutral-200 rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-sm flex items-center justify-center gap-2"
                            >
                                💬 Falar no WhatsApp
                            </a>
                        </div>
                    </div>

                    {/* Hero Image Showcase / Slideshow */}
                    <div className="lg:col-span-5 relative">
                        <div className="relative rounded-[40px] overflow-hidden shadow-2xl border-4 border-white bg-white group aspect-[4/3] lg:aspect-[4/5]">
                            {heroImages.map((imgUrl, idx) => (
                                <div
                                    key={idx}
                                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                                        idx === currentHeroSlide ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
                                    }`}
                                >
                                    <img
                                        src={imgUrl}
                                        alt={`Limãozinho Kids Foto ${idx + 1}`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                    />
                                </div>
                            ))}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none z-10" />

                            {/* Slideshow Indicators / Dots */}
                            {heroImages.length > 1 && (
                                <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full shadow-md">
                                    {heroImages.map((_, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setCurrentHeroSlide(idx)}
                                            aria-label={`Ver foto ${idx + 1}`}
                                            className={`h-2 rounded-full transition-all duration-300 ${
                                                idx === currentHeroSlide
                                                    ? 'w-6 bg-[#FACC15]'
                                                    : 'w-2 bg-white/60 hover:bg-white'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* Floating Badges */}
                            <div className="absolute bottom-6 left-6 right-6 p-5 bg-white/95 backdrop-blur-md rounded-3xl border border-white/40 shadow-xl z-20">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[#65B32E] text-[10px] font-black uppercase tracking-widest mb-0.5 flex items-center gap-1">
                                            <Sparkles size={12} /> {heroConfig.badge_title}
                                        </p>
                                        <h3 className="text-neutral-900 text-sm sm:text-base font-black">{heroConfig.badge_subtitle}</h3>
                                    </div>
                                    <span 
                                        style={{ backgroundColor: theme?.secondary_color || '#FACC15' }}
                                        className="text-neutral-900 text-xs font-black px-3.5 py-1.5 rounded-full shadow-sm shrink-0 whitespace-nowrap"
                                    >
                                        {heroConfig.badge_pill}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categorias Rápidas */}
            <section id="categorias" className="py-12 bg-white border-y border-neutral-100">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">{categories.title}</h2>
                            <p className="text-xs text-neutral-500 font-medium">{categories.subtitle}</p>
                        </div>
                        <Link href="/catalogo" className="text-xs font-bold text-[#65B32E] hover:underline flex items-center gap-1">
                            Ver tudo <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        {categories.items.map((cat: any, idx: number) => (
                            <Link
                                key={idx}
                                href={`/catalogo?category=${encodeURIComponent(cat.query || cat.name)}`}
                                className="flex flex-col items-center justify-center p-5 rounded-3xl bg-neutral-50 hover:bg-lime-50/80 border border-neutral-100 hover:border-lime-200 transition-all group shadow-sm active:scale-95"
                            >
                                <span className="text-3xl mb-2 group-hover:scale-125 transition-transform">{cat.icon}</span>
                                <span className="text-xs font-black text-neutral-800 text-center group-hover:text-[#65B32E] transition-colors">{cat.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Diferenciais / Selos de Qualidade */}
            <section className="py-16 bg-neutral-50">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
                        <div className="w-14 h-14 bg-lime-100 text-[#65B32E] rounded-2xl flex items-center justify-center shrink-0">
                            <Smile size={28} />
                        </div>
                        <div>
                            <h4 className="font-black text-sm text-neutral-900 mb-1">{differentials[0]?.title || 'Toque Suave & Macio'}</h4>
                            <p className="text-xs text-neutral-500 leading-relaxed">{differentials[0]?.desc || 'Tecidos naturais com costuras que não incomodam a pele do bebê.'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
                        <div className="w-14 h-14 bg-yellow-100 text-yellow-700 rounded-2xl flex items-center justify-center shrink-0">
                            <Truck size={28} />
                        </div>
                        <div>
                            <h4 className="font-black text-sm text-neutral-900 mb-1">{differentials[1]?.title || 'Entrega Rápida & Segura'}</h4>
                            <p className="text-xs text-neutral-500 leading-relaxed">{differentials[1]?.desc || 'Envio ágil para Cuiabá e Várzea Grande com embalagens feitas com carinho.'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 bg-white p-6 rounded-3xl border border-neutral-100 shadow-sm">
                        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center shrink-0">
                            <ShieldCheck size={28} />
                        </div>
                        <div>
                            <h4 className="font-black text-sm text-neutral-900 mb-1">{differentials[2]?.title || 'Pagamento Fácil & PagBank'}</h4>
                            <p className="text-xs text-neutral-500 leading-relaxed">{differentials[2]?.desc || 'Pix instantâneo, Cartão em até 12x com total segurança.'}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Destaques da Loja */}
            <section id="destaques" className="py-20 px-6 bg-white">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                        <div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-[#65B32E] mb-1 block">
                                {highlights.tagline}
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black text-neutral-900 tracking-tight">
                                {highlights.title}
                            </h2>
                        </div>
                        <Link
                            href="/catalogo"
                            className="font-black uppercase tracking-widest text-xs flex items-center gap-2 text-[#65B32E] hover:underline"
                        >
                            Ver Todo o Catálogo <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                        {featuredProducts.map((product) => (
                            <div key={product.id} className="group bg-white rounded-3xl border border-neutral-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
                                <Link href={`/catalogo`} className="relative aspect-[4/5] bg-neutral-100 overflow-hidden block">
                                    <img
                                        src={product.image_url || "/limaozinho_hero.jpg"}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <span className="absolute top-3 left-3 bg-white/95 backdrop-blur px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider text-neutral-900 shadow-sm">
                                        {product.category || 'Infantil'}
                                    </span>
                                </Link>

                                <div className="p-4 flex flex-col flex-1 justify-between">
                                    <div>
                                        <h3 className="font-bold text-xs sm:text-sm text-neutral-900 line-clamp-1 mb-1">{product.name}</h3>
                                        <p className="text-base sm:text-lg font-black text-neutral-900">
                                            R$ {Number(product.sale_price).toFixed(2)}
                                        </p>
                                    </div>

                                    <Link
                                        href="/catalogo"
                                        className="mt-4 w-full py-2.5 bg-neutral-900 hover:bg-[#65B32E] text-white text-xs font-black rounded-2xl flex items-center justify-center gap-1.5 transition-colors uppercase tracking-wider"
                                    >
                                        <ShoppingCart size={14} /> Ver Peça
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Banner Chamada WhatsApp / Promoção */}
            {promo.enabled && (
                <section 
                    style={{ 
                        background: `linear-gradient(135deg, ${theme?.primary_color || '#65B32E'}, ${theme?.secondary_color || '#88D43B'})` 
                    }}
                    className="py-16 px-6 text-white"
                >
                    <div className="max-w-5xl mx-auto rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
                        <div className="space-y-3">
                            <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
                                {promo.tagline}
                            </span>
                            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
                                {promo.title}
                            </h2>
                            <p className="text-white/90 text-sm font-medium max-w-xl">
                                {promo.description}
                            </p>
                        </div>

                        <a
                            href={promo.button_url || theme?.whatsapp_url || STORE_WHATSAPP}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-8 py-4 bg-white text-neutral-900 hover:bg-neutral-100 rounded-full font-black text-xs uppercase tracking-widest shadow-xl shrink-0 transition-transform active:scale-95 flex items-center gap-2"
                        >
                            <MessageCircle size={18} className="text-[#25D366]" /> {promo.button_text}
                        </a>
                    </div>
                </section>
            )}

            {/* Informações da Loja Física */}
            <section className="py-16 px-6 bg-white border-b border-neutral-100">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-10">
                        <span className="text-xs font-black uppercase tracking-widest text-[#65B32E] block mb-2">
                            {storeInfo.tagline}
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight">
                            {storeInfo.title}
                        </h2>
                        <p className="text-neutral-500 text-sm font-medium mt-1">
                            {storeInfo.subtitle}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Endereço com GPS */}
                        <a
                            href={storeInfo.maps_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-lime-50/50 border border-lime-200/70 rounded-3xl p-6 flex flex-col justify-between hover:bg-lime-100/70 hover:border-[#65B32E] hover:shadow-lg transition-all duration-300 group cursor-pointer active:scale-98"
                            title="Clique para abrir localização no GPS / Google Maps"
                        >
                            <div>
                                <div className="w-12 h-12 rounded-2xl bg-[#65B32E] text-white flex items-center justify-center mb-4 shadow-md group-hover:scale-105 transition-transform">
                                    <MapPin size={24} />
                                </div>
                                <h3 className="font-black text-base text-neutral-900 mb-1 flex items-center gap-1.5">
                                    Nosso Endereço
                                    <ExternalLink size={14} className="text-[#65B32E] opacity-70 group-hover:opacity-100 transition-opacity" />
                                </h3>
                                <p className="text-xs font-bold text-neutral-700 leading-relaxed">
                                    {storeInfo.address_line1}
                                </p>
                                <p className="text-xs text-neutral-500">
                                    {storeInfo.address_line2}
                                </p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-lime-200/50 flex items-center justify-between">
                                <span className="text-[11px] font-black text-[#65B32E] uppercase tracking-wider">
                                    {storeInfo.maps_badge}
                                </span>
                                <span className="text-[11px] font-bold text-[#65B32E] flex items-center gap-1 group-hover:underline">
                                    Abrir no GPS <ExternalLink size={12} />
                                </span>
                            </div>
                        </a>

                        {/* Horário */}
                        <div className="bg-amber-50/50 border border-amber-200/70 rounded-3xl p-6 flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-2xl bg-[#FACC15] text-neutral-900 flex items-center justify-center mb-4 shadow-md">
                                    <Clock size={24} />
                                </div>
                                <h3 className="font-black text-base text-neutral-900 mb-1">{storeInfo.hours_title}</h3>
                                <p className="text-xs font-bold text-neutral-800">
                                    {storeInfo.hours_days}
                                </p>
                                <p className="text-xs text-neutral-600 font-semibold mt-0.5">
                                    {storeInfo.hours_time}
                                </p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-amber-200/50">
                                <span className="text-[11px] font-black text-amber-700 uppercase tracking-wider">
                                    {storeInfo.hours_badge}
                                </span>
                            </div>
                        </div>

                        {/* Atendimento & Frete */}
                        <div className="bg-neutral-50 border border-neutral-200 rounded-3xl p-6 flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-2xl bg-[#25D366] text-white flex items-center justify-center mb-4 shadow-md">
                                    <MessageCircle size={24} />
                                </div>
                                <h3 className="font-black text-base text-neutral-900 mb-1">{storeInfo.delivery_title}</h3>
                                <p className="text-xs text-neutral-600 leading-relaxed mb-3">
                                    {storeInfo.delivery_desc}
                                </p>
                                <div className="bg-white rounded-xl p-2.5 border border-neutral-200/70 mb-3">
                                    <p className="text-[11px] font-bold text-neutral-800">
                                        {storeInfo.delivery_notice}
                                    </p>
                                </div>
                            </div>
                            <a
                                href={theme?.whatsapp_url || STORE_WHATSAPP}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-2.5 bg-[#25D366] hover:bg-[#20b858] text-white rounded-2xl font-black text-xs uppercase tracking-wider text-center flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
                            >
                                <MessageCircle size={14} /> Abrir WhatsApp
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-16 bg-white border-t border-neutral-100">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                    <div className="col-span-1">
                        <div className="flex items-center gap-3 mb-4">
                            <img src={theme?.logo_url || "/logo.png"} alt="Logo Limãozinho Kids" className="w-10 h-10 object-contain rounded-xl" />
                            <span className="font-black text-xl tracking-tight uppercase text-neutral-900">
                                {theme?.company_name || 'Limãozinho Kids'}
                            </span>
                        </div>
                        <p className="text-neutral-500 text-xs font-medium leading-relaxed mb-4">
                            {theme?.description || 'Moda infantil e Juvenil para pequenos cheios de estilo! Peças cheias de alegria e carinho.'}
                        </p>
                        <div className="flex items-center gap-3">
                            <a
                                href={theme?.instagram || "https://www.instagram.com/limaozinhokids"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-600 hover:bg-[#65B32E] hover:text-white transition-all"
                                title="Instagram"
                            >
                                <Instagram size={18} />
                            </a>
                            <a
                                href={theme?.whatsapp_url || STORE_WHATSAPP}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-9 h-9 rounded-full bg-lime-100 flex items-center justify-center text-[#65B32E] hover:bg-[#25D366] hover:text-white transition-all"
                                title="WhatsApp"
                            >
                                <MessageCircle size={18} />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h5 className="font-black uppercase tracking-widest text-[11px] text-neutral-900 mb-6">Categorias</h5>
                        <ul className="space-y-3 text-xs font-medium text-neutral-500">
                            {categories.items.slice(0, 4).map((cat: any, idx: number) => (
                                <li key={idx}>
                                    <Link href={`/catalogo?category=${encodeURIComponent(cat.query || cat.name)}`} className="hover:text-[#65B32E] transition-colors">
                                        {cat.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h5 className="font-black uppercase tracking-widest text-[11px] text-neutral-900 mb-6">Loja & Contato</h5>
                        <ul className="space-y-3 text-xs font-medium text-neutral-600">
                            <li className="flex items-start gap-1.5">
                                <MapPin size={14} className="text-[#65B32E] shrink-0 mt-0.5" />
                                <a href={storeInfo.maps_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#65B32E] hover:underline transition-colors" title="Abrir localização no GPS">
                                    {storeInfo.address_line1} - {storeInfo.address_line2}
                                </a>
                            </li>
                            <li className="flex items-center gap-1.5">
                                <Clock size={14} className="text-[#FACC15] shrink-0" />
                                <span>{storeInfo.hours_days}: {storeInfo.hours_time}</span>
                            </li>
                            <li className="flex items-center gap-1.5">
                                <MessageCircle size={14} className="text-[#25D366] shrink-0" />
                                <a href={theme?.whatsapp_url || STORE_WHATSAPP} target="_blank" rel="noopener noreferrer" className="hover:underline text-[#65B32E] font-bold">
                                    Atendimento WhatsApp
                                </a>
                            </li>
                            <li>✉️ {theme?.email || 'contato@limaozinhokids.com.br'}</li>
                        </ul>
                    </div>

                    <div>
                        <h5 className="font-black uppercase tracking-widest text-[11px] text-neutral-900 mb-6">Administração</h5>
                        <ul className="space-y-3 text-xs font-medium text-neutral-500">
                            <li><Link href="/dashboard/login" className="hover:text-[#65B32E] transition-colors">Acesso ao Painel</Link></li>
                            <li><Link href="/catalogo" className="hover:text-[#65B32E] transition-colors">Catálogo Digital</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-bold text-neutral-400">
                    <p>© {new Date().getFullYear()} {theme?.company_name || 'Limãozinho Kids'}. Todos os direitos reservados.</p>
                    <div className="flex items-center gap-1">
                        <span>Feito com</span>
                        <Heart size={14} className="text-red-500 fill-red-500" />
                        <span>para vestir sorrisos</span>
                    </div>
                </div>
            </footer>

            {/* Floating WhatsApp Button */}
            <FloatingWhatsApp />

            {/* Mobile Side Drawer (Renderizado via Portal diretamente no document.body) */}
            {mounted && isMenuOpen && createPortal(
                <div className="fixed inset-0 z-[99999] md:hidden">
                    {/* Backdrop Escurecido com animação suave */}
                    <div
                        className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm animate-in fade-in duration-300"
                        onClick={() => setIsMenuOpen(false)}
                    />

                    {/* Painel Lateral que desliza da direita ocupando 100% da altura da tela */}
                    <div className="fixed inset-y-0 right-0 h-full w-[85vw] max-w-[320px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 rounded-l-3xl overflow-hidden z-10 border-l border-neutral-100">
                        {/* Cabeçalho do Menu */}
                        <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-white shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-white shadow-sm border border-neutral-100 p-1 overflow-hidden flex items-center justify-center">
                                    <img
                                        src={theme?.logo_url || "/logo.png"}
                                        alt="Logo Limãozinho Kids"
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = "/logo.png";
                                        }}
                                    />
                                </div>
                                <div>
                                    <h3 className="font-black text-sm text-neutral-900 uppercase tracking-tight leading-tight">Limãozinho Kids</h3>
                                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Navegação</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsMenuOpen(false)}
                                aria-label="Fechar menu"
                                className="p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-600 transition-colors active:scale-95"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Links de Navegação */}
                        <div className="flex-1 overflow-y-auto p-5 space-y-2.5">
                            <Link
                                href="/catalogo"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 hover:bg-lime-50 font-bold text-xs uppercase tracking-wider text-neutral-800 hover:text-[#65B32E] transition-all"
                            >
                                <span className="flex items-center gap-3">
                                    <ShoppingBag size={18} className="text-[#65B32E]" />
                                    Coleção Completa
                                </span>
                                <ArrowRight size={14} className="text-neutral-400" />
                            </Link>

                            <Link
                                href="#categorias"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 hover:bg-lime-50 font-bold text-xs uppercase tracking-wider text-neutral-800 hover:text-[#65B32E] transition-all"
                            >
                                <span className="flex items-center gap-3">
                                    <Sparkles size={18} className="text-[#FACC15]" />
                                    Categorias
                                </span>
                                <ArrowRight size={14} className="text-neutral-400" />
                            </Link>

                            <Link
                                href="#destaques"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 hover:bg-lime-50 font-bold text-xs uppercase tracking-wider text-neutral-800 hover:text-[#65B32E] transition-all"
                            >
                                <span className="flex items-center gap-3">
                                    <Star size={18} className="text-amber-500" />
                                    Destaques
                                </span>
                                <ArrowRight size={14} className="text-neutral-400" />
                            </Link>

                            <a
                                href={storeInfo.maps_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-between p-3.5 rounded-2xl bg-neutral-50 hover:bg-lime-50 font-bold text-xs uppercase tracking-wider text-neutral-800 hover:text-[#65B32E] transition-all"
                            >
                                <span className="flex items-center gap-3">
                                    <MapPin size={18} className="text-[#65B32E]" />
                                    Como Chegar (GPS)
                                </span>
                                <ExternalLink size={14} className="text-neutral-400" />
                            </a>

                            <a
                                href={theme?.whatsapp_url || STORE_WHATSAPP}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100/70 font-bold text-xs uppercase tracking-wider text-emerald-800 transition-all border border-emerald-100"
                            >
                                <span className="flex items-center gap-3">
                                    <MessageCircle size={18} className="text-[#25D366]" />
                                    Falar no WhatsApp
                                </span>
                                <ArrowRight size={14} className="text-emerald-500" />
                            </a>
                        </div>

                        {/* Rodapé do Menu */}
                        <div className="p-5 bg-neutral-50 border-t border-neutral-100 space-y-2.5 shrink-0">
                            <Link
                                href="/dashboard/login"
                                onClick={() => setIsMenuOpen(false)}
                                className="w-full bg-neutral-900 hover:bg-black text-white py-3.5 rounded-2xl font-black text-center text-xs uppercase tracking-widest shadow-md flex items-center justify-center gap-2 transition-all active:scale-95"
                            >
                                <span>Área Restrita / Painel</span>
                            </Link>
                            <p className="text-[10px] text-center text-neutral-400 font-medium">
                                Limãozinho Kids • Moda Infantil e Juvenil
                            </p>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}
