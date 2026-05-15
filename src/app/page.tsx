'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Star, Heart, Instagram, ShoppingCart, ShieldCheck, Truck, Menu, X, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function LandingPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [theme, setTheme] = useState<any>(null);

    // Dynamic Font Loading
    useEffect(() => {
        if (theme?.font_family && theme.font_family !== 'Inter' && theme.font_family !== 'Outfit') {
            const link = document.createElement('link');
            link.href = `https://fonts.googleapis.com/css2?family=${theme.font_family.replace(/\s+/g, '+')}:wght@300;400;500;600;700;800;900&display=swap`;
            link.rel = 'stylesheet';
            document.head.appendChild(link);
            return () => {
                document.head.removeChild(link);
            };
        }
    }, [theme]);

    useEffect(() => {
        const fetchTheme = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .single();
            if (data) setTheme(data);
        };
        fetchTheme();
    }, []);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        async function fetchHighlights() {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .limit(4);
                if (error) {
                    console.error('Error fetching highlights:', error);
                } else if (data) {
                    console.log('Fetched highlights:', data.length);
                    setFeaturedProducts(data);
                } else {
                    console.log('No data returned for highlights');
                }
            } catch (error) {
                console.error('Exception fetching highlights:', error);
            } finally {
                setLoading(false);
            }
        }
        fetchHighlights();
    }, []);

    return (
        <div className="min-h-screen bg-white text-neutral-900 overflow-x-hidden">
            {/* Navigation */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-white/80 backdrop-blur-lg py-4 shadow-sm' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <div 
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-transform group-hover:scale-110 overflow-hidden bg-white shadow-sm border border-neutral-100"
                        >
                            <img 
                                src={theme?.logo_url || "/logo.png"} 
                                alt="Logo" 
                                className="w-full h-full object-contain p-1" 
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/logo.png";
                                }}
                            />
                        </div>
                        <span className="font-black text-2xl tracking-tighter uppercase transition-colors text-neutral-900">
                            {theme?.company_name || 'Renda Café'}
                        </span>
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-10">
                        <Link href="/catalogo" className="font-bold text-sm uppercase tracking-widest hover:opacity-70 transition-colors" style={{ color: theme?.primary_color }}>Coleção</Link>
                        <Link href="#destaques" className="font-bold text-sm uppercase tracking-widest hover:opacity-70 transition-colors" style={{ color: theme?.primary_color }}>Destaques</Link>
                        <Link 
                            href="/dashboard/login" 
                            className="px-6 py-3 text-white rounded-full font-bold text-xs uppercase tracking-widest transition-all shadow-xl shadow-neutral-200 active:scale-95"
                            style={{ backgroundColor: theme?.primary_color || '#171717' }}
                        >
                            Entrar
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-neutral-900">
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="absolute top-full left-0 right-0 bg-white border-b border-neutral-100 p-6 flex flex-col gap-6 md:hidden animate-in slide-in-from-top duration-300">
                        <Link href="/catalogo" onClick={() => setIsMenuOpen(false)} className="font-bold text-lg uppercase tracking-widest text-center">Coleção</Link>
                        <Link href="#destaques" onClick={() => setIsMenuOpen(false)} className="font-bold text-lg uppercase tracking-widest text-center">Destaques</Link>
                        <Link href="/dashboard/login" className="bg-neutral-900 text-white py-4 rounded-2xl font-bold text-center">LOGIN SISTEMA</Link>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-[90vh] flex items-center pt-20 px-6" style={{ backgroundColor: theme?.background_color }}>
                <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="z-10 text-center lg:text-left">
                        <div 
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 animate-bounce"
                            style={{ backgroundColor: `${theme?.secondary_color}20` || '#fdf2f8', color: theme?.primary_color || '#db2777' }}
                        >
                            <Star size={14} fill="currentColor" /> Nova Coleção Outono/Inverno
                        </div>
                        <h1 className="text-5xl md:text-8xl font-black text-neutral-900 leading-[0.95] mb-8 tracking-tighter uppercase">
                            {theme?.hero_text ? (
                                <span dangerouslySetInnerHTML={{ __html: theme.hero_text.replace(/\n/g, '<br />') }} />
                            ) : (
                                <>
                                    ELEGÂNCIA <br /> 
                                    <span className="text-transparent bg-clip-text italic" style={{ backgroundImage: `linear-gradient(to right, ${theme?.primary_color || '#db2777'}, ${theme?.secondary_color || '#fb7185'})` }}>REVELADA.</span>
                                </>
                            )}
                        </h1>
                        <p className="text-lg md:text-xl text-neutral-500 mb-10 max-w-lg mx-auto lg:mx-0 font-medium leading-relaxed">
                            {theme?.hero_description || 'Descubra nossa coleção exclusiva de lingerie e acessórios que celebram sua beleza única com conforto e sofisticação.'}
                        </p>

                        {/* Hero Search Bar */}
                        <div className="relative group max-w-lg mx-auto lg:mx-0 mb-10">
                            <div className="absolute inset-0 bg-neutral-900/5 blur-2xl group-focus-within:bg-neutral-900/10 transition-all rounded-[32px]"></div>
                            <div className="relative flex items-center bg-white rounded-[28px] shadow-2xl overflow-hidden border border-neutral-100">
                                <Search className="ml-6 text-neutral-400" size={20} />
                                <input 
                                    placeholder="O que você procura hoje?" 
                                    className="w-full px-5 py-5 text-neutral-900 outline-none text-base font-bold placeholder:text-neutral-400 bg-transparent"
                                    type="text"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            window.location.href = `/catalogo?search=${(e.target as HTMLInputElement).value}`;
                                        }
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                            <Link href="/catalogo" className="w-full sm:w-auto px-10 py-5 bg-neutral-900 text-white rounded-full font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-neutral-800 transition-all shadow-2xl shadow-neutral-200 active:scale-95 group">
                                Ver Catálogo <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                            <Link href="#destaques" className="w-full sm:w-auto px-10 py-5 border-2 border-neutral-200 text-neutral-900 rounded-full font-black text-sm uppercase tracking-widest hover:border-neutral-900 transition-all">
                                Explorar
                            </Link>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute -top-20 -left-20 w-64 h-64 bg-pink-200/50 rounded-full blur-[100px]" />
                        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-rose-200/40 rounded-full blur-[120px]" />
                        <div className="relative rounded-[48px] overflow-hidden shadow-2xl shadow-neutral-300 aspect-[4/5] group bg-neutral-100">
                            <img 
                                src={featuredProducts[0]?.image_url || theme?.banner_url || "/renda_cafe_hero_1778792936718.png"} 
                                alt="Coleção Renda Café" 
                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                            <div className="absolute bottom-10 left-10 right-10 p-8 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20">
                                <p className="text-white text-sm font-bold uppercase tracking-widest mb-1">Destaque do Mês</p>
                                <h3 className="text-white text-2xl font-black italic">{theme?.company_name || 'Renda Café'} Selection</h3>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats / Features */}
            <section className="py-20" style={{ backgroundColor: `${theme?.background_color}CC` || '#f9f9f9' }}>
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg" style={{ color: theme?.primary_color || '#db2777' }}>
                            <Truck size={32} />
                        </div>
                        <h4 className="font-black uppercase tracking-widest text-sm">Entrega Expressa</h4>
                        <p className="text-neutral-500 text-sm font-medium">Receba suas peças favoritas no conforto da sua casa com agilidade.</p>
                    </div>
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg" style={{ color: theme?.primary_color || '#db2777' }}>
                            <ShieldCheck size={32} />
                        </div>
                        <h4 className="font-black uppercase tracking-widest text-sm">Qualidade Premium</h4>
                        <p className="text-neutral-500 text-sm font-medium">Materiais selecionados e acabamento impecável em cada detalhe.</p>
                    </div>
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-lg" style={{ color: theme?.primary_color || '#db2777' }}>
                            <ShoppingCart size={32} />
                        </div>
                        <h4 className="font-black uppercase tracking-widest text-sm">Compra Segura</h4>
                        <p className="text-neutral-500 text-sm font-medium">Processo de compra simplificado e suporte personalizado via WhatsApp.</p>
                    </div>
                </div>
            </section>

            {/* Highlights Section */}
            <section id="destaques" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
                        <div>
                            <h2 className="text-4xl md:text-6xl font-black text-neutral-900 tracking-tighter mb-4 italic uppercase">Nossos Destaques</h2>
                            <p className="text-neutral-500 font-medium max-w-md">As peças mais amadas pela nossa comunidade agora disponíveis para você.</p>
                        </div>
                        <Link href="/catalogo" className="font-black uppercase tracking-widest text-sm flex items-center gap-2 group border-b-2 border-neutral-900 pb-1">
                            Ver toda a coleção <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="aspect-[3/4] bg-neutral-100 animate-pulse rounded-[32px]" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-10">
                            {featuredProducts.map((product) => (
                                <div key={product.id} className="group flex flex-col h-full">
                                    <Link href={`/catalogo/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-neutral-100 rounded-[32px] mb-6 block shadow-sm hover:shadow-xl transition-all duration-500">
                                        {product.image_url ? (
                                            <img 
                                                src={product.image_url} 
                                                alt={product.name} 
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                                <ShoppingBag size={48} strokeWidth={1} />
                                            </div>
                                        )}
                                        <div className="absolute top-4 right-4">
                                            <button 
                                                className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-neutral-900 transition-all shadow-lg active:scale-90 hover:text-white"
                                                style={{ '--hover-bg': theme?.primary_color || '#db2777' } as any}
                                            >
                                                <Heart size={20} />
                                            </button>
                                        </div>
                                    </Link>
                                    <div className="px-2">
                                        <p className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: theme?.primary_color || '#db2777' }}>{product.category || 'Coleção'}</p>
                                        <h3 className="font-bold text-neutral-900 text-lg mb-2 line-clamp-1">{product.name}</h3>
                                        <p className="font-black text-xl text-neutral-900">R$ {Number(product.sale_price).toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Newsletter / CTA */}
            <section className="py-20 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="rounded-[48px] p-8 md:p-20 relative overflow-hidden text-center" style={{ backgroundColor: theme?.primary_color || '#171717' }}>
                        <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full blur-[100px]" style={{ backgroundColor: `${theme?.secondary_color}40` || '#db277720' }} />
                        <div className="absolute -bottom-40 -right-40 w-80 h-80 rounded-full blur-[100px]" style={{ backgroundColor: `${theme?.secondary_color}40` || '#db277720' }} />
                        
                        <div className="relative z-10 max-w-2xl mx-auto">
                            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter mb-8 uppercase">Não perca as novidades</h2>
                            <p className="text-neutral-400 text-lg mb-10 font-medium">Inscreva-se para receber avisos de novos lançamentos e promoções exclusivas.</p>
                            
                            <div className="flex flex-col sm:flex-row gap-4">
                                <input 
                                    type="email" 
                                    placeholder="Seu melhor e-mail" 
                                    className="flex-1 bg-white/5 border border-white/10 rounded-full px-8 py-5 text-white outline-none focus:border-pink-600 transition-colors"
                                />
                                <button className="px-10 py-5 bg-white text-neutral-900 rounded-full font-black text-sm uppercase tracking-widest hover:bg-pink-50 transition-all">
                                    Inscrever
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-20 bg-white border-t border-neutral-100">
                <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
                    <div className="col-span-1 md:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-8">
                            <div 
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-white overflow-hidden"
                                style={{ backgroundColor: theme?.primary_color || '#171717' }}
                            >
                                {theme?.logo_url ? (
                                    <img src={theme.logo_url} alt="Logo" className="w-full h-full object-contain" />
                                ) : (
                                    <span className="font-black text-base italic">R</span>
                                )}
                            </div>
                            <span className="font-black text-xl tracking-tighter uppercase">{theme?.company_name || 'Renda Café'}</span>
                        </Link>
                        <p className="text-neutral-500 text-sm font-medium leading-relaxed mb-6">
                            {theme?.description || 'Celebrando a beleza e a auto-estima feminina através da moda íntima de luxo.'}
                        </p>
                        <div className="flex items-center gap-4">
                            <a 
                                href="https://www.instagram.com/rendacafe/" 
                                target="_blank"
                                className="w-10 h-10 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:text-white transition-all"
                                style={{ '--hover-bg': theme?.primary_color || '#db2777' } as any}
                            >
                                <Instagram size={20} />
                            </a>
                        </div>
                    </div>
                    
                    <div>
                        <h5 className="font-black uppercase tracking-widest text-[10px] mb-8">Navegação</h5>
                        <ul className="space-y-4">
                            <li><Link href="/" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Home</Link></li>
                            <li><Link href="/catalogo" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Catálogo</Link></li>
                            <li><Link href="#destaques" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Destaques</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h5 className="font-black uppercase tracking-widest text-[10px] mb-8">Suporte</h5>
                        <ul className="space-y-4">
                            <li><a href="#" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Termos de Uso</a></li>
                            <li><a href="#" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Privacidade</a></li>
                            <li><a href="#" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Contato</a></li>
                        </ul>
                    </div>

                    <div>
                        <h5 className="font-black uppercase tracking-widest text-[10px] mb-8">Sistema</h5>
                        <ul className="space-y-4">
                            <li><Link href="/dashboard/login" className="text-neutral-500 text-sm font-bold hover:opacity-70 transition-colors">Acesso Administrativo</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-6 pt-10 border-t border-neutral-100 flex flex-col md:flex-row items-center justify-between gap-6">
                    <p className="text-neutral-400 text-xs font-bold uppercase tracking-widest">© {new Date().getFullYear()} {theme?.company_name || 'Renda Café'}. Todos os direitos reservados.</p>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Desenvolvido com</span>
                        <Heart size={12} className="fill-current" style={{ color: theme?.primary_color || '#db2777' }} />
                    </div>
                </div>
            </footer>

            <style jsx global>{`
                body {
                    font-family: '${theme?.font_family || 'Inter'}', sans-serif;
                }
                .hover-text-primary:hover {
                    color: ${theme?.primary_color || '#db2777'};
                }
                button:hover {
                    background-color: var(--hover-bg) !important;
                }
                a:hover {
                    background-color: var(--hover-bg) !important;
                }
            `}</style>
        </div>
    );
}
