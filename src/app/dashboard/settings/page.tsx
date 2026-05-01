'use client';
import { useState } from 'react';
import { 
    Printer, FileText, QrCode, HelpCircle, Save, 
    MessageCircle, Mail, PhoneCall, BookOpen, 
    ShoppingBag, Users, Truck, BarChart3, 
    ChevronRight, ExternalLink, ShieldCheck
} from 'lucide-react';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('printer');

    const tutorials = [
        {
            title: 'Frente de Caixa (PDV)',
            icon: <ShoppingBag className="text-blue-600" />,
            description: 'Como realizar vendas, aplicar descontos e emitir recibos rápidos.',
            steps: ['Abra o PDV', 'Adicione produtos (leitor ou busca)', 'Escolha a forma de pagamento', 'Finalize a venda']
        },
        {
            title: 'Gestão de Estoque',
            icon: <BarChart3 className="text-emerald-600" />,
            description: 'Cadastramento de produtos, controle de tamanhos/cores e alertas de estoque baixo.',
            steps: ['Cadastre novo produto', 'Defina estoque mínimo', 'Monitore notificações de reposição']
        },
        {
            title: 'Clientes e Fornecedores',
            icon: <Users className="text-amber-600" />,
            description: 'Como manter o cadastro atualizado e ver o histórico de compras/fornecimento.',
            steps: ['Cadastre clientes para fidelização', 'Vincule fornecedores aos produtos', 'Veja o histórico detalhado']
        }
    ];

    return (
        <div className="space-y-6 pb-20">
            <div>
                <h1 className="text-2xl font-bold text-neutral-900">Configurações</h1>
                <p className="text-neutral-500">Ajuste o sistema e acesse a central de ajuda.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Tabs */}
                <div className="w-full md:w-64 flex flex-col gap-1">
                    <button
                        onClick={() => setActiveTab('printer')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'printer' ? 'bg-neutral-900 text-white shadow-lg' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <Printer size={18} /> Impressora
                    </button>
                    <button
                        onClick={() => setActiveTab('label')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'label' ? 'bg-neutral-900 text-white shadow-lg' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <FileText size={18} /> Etiquetas
                    </button>
                    <button
                        onClick={() => setActiveTab('qrcode')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'qrcode' ? 'bg-neutral-900 text-white shadow-lg' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <QrCode size={18} /> QR Code
                    </button>
                    <button
                        onClick={() => setActiveTab('help')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'help' ? 'bg-neutral-900 text-white shadow-lg' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <HelpCircle size={18} /> Ajuda & Tutoriais
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm min-h-[500px]">
                        {activeTab === 'printer' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-neutral-100 rounded-lg"><Printer className="text-neutral-900" /></div>
                                    <h2 className="text-lg font-bold">Impressora</h2>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-bold text-neutral-700">Dispositivo de Impressão</label>
                                        <select className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-neutral-900 focus:ring-2 focus:ring-neutral-900 outline-none">
                                            <option>Zebra ZD220 (Padrão)</option>
                                            <option>Epson TM-T20 (Recibo)</option>
                                            <option>Nenhuma impressora detectada</option>
                                        </select>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-neutral-700">Largura do Papel (mm)</label>
                                            <input type="number" defaultValue={80} className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-neutral-700">Espaçamento (mm)</label>
                                            <input type="number" defaultValue={2} className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'help' && (
                            <div className="space-y-8">
                                {/* Support Header */}
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-blue-100 rounded-lg text-blue-700"><HelpCircle /></div>
                                    <div>
                                        <h2 className="text-lg font-bold text-neutral-900">Central de Ajuda</h2>
                                        <p className="text-xs text-neutral-500">Tudo o que você precisa para dominar o Renda Café.</p>
                                    </div>
                                </div>

                                {/* Tutorials Grid */}
                                <div className="grid md:grid-cols-1 gap-4">
                                    <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                                        <BookOpen size={16} /> Guia de Uso
                                    </h3>
                                    {tutorials.map((t, i) => (
                                        <div key={i} className="group p-4 bg-neutral-50 border border-neutral-200 rounded-xl hover:border-neutral-900 transition-all">
                                            <div className="flex items-start gap-4">
                                                <div className="p-3 bg-white rounded-lg shadow-sm">{t.icon}</div>
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-neutral-900 mb-1">{t.title}</h4>
                                                    <p className="text-sm text-neutral-600 mb-3">{t.description}</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {t.steps.map((step, si) => (
                                                            <span key={si} className="text-[10px] font-bold px-2 py-1 bg-white border border-neutral-200 text-neutral-500 rounded-md">
                                                                {si + 1}. {step}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                                <ChevronRight size={18} className="text-neutral-300 group-hover:text-neutral-900" />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Contact Support */}
                                <div className="pt-6 border-t border-neutral-100">
                                    <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <PhoneCall size={16} /> Suporte Técnico Direto
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <a href="https://wa.me/5565992693812" target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-green-50 border border-green-100 rounded-xl hover:bg-green-100 transition-colors group">
                                            <div className="p-2 bg-green-600 text-white rounded-lg"><MessageCircle size={18} /></div>
                                            <div className="flex-1 truncate">
                                                <p className="text-[10px] font-bold text-green-700 uppercase">WhatsApp</p>
                                                <p className="text-sm font-bold text-green-900">(65) 99269-3812</p>
                                            </div>
                                            <ExternalLink size={14} className="text-green-300 group-hover:text-green-600" />
                                        </a>

                                        <a href="tel:65992693812" className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl hover:bg-blue-100 transition-colors group">
                                            <div className="p-2 bg-blue-600 text-white rounded-lg"><PhoneCall size={18} /></div>
                                            <div className="flex-1 truncate">
                                                <p className="text-[10px] font-bold text-blue-700 uppercase">Celular</p>
                                                <p className="text-sm font-bold text-blue-900">(65) 99269-3812</p>
                                            </div>
                                        </a>

                                        <a href="mailto:rogercsardev@gmail.com" className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl hover:bg-amber-100 transition-colors group">
                                            <div className="p-2 bg-amber-600 text-white rounded-lg"><Mail size={18} /></div>
                                            <div className="flex-1 truncate">
                                                <p className="text-[10px] font-bold text-amber-700 uppercase">E-mail</p>
                                                <p className="text-sm font-bold text-amber-900">rogercsardev@gmail.com</p>
                                            </div>
                                        </a>
                                    </div>
                                </div>

                                {/* Security Info */}
                                <div className="p-4 bg-neutral-900 text-white rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <ShieldCheck className="text-blue-400" />
                                        <div>
                                            <p className="text-sm font-bold">Desenvolvido por Roger Csar</p>
                                            <p className="text-xs text-neutral-400">© 2024 Renda Café - Todos os direitos reservados.</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-bold bg-white/10 px-2 py-1 rounded">V 1.0.0</span>
                                </div>
                            </div>
                        )}

                        {activeTab !== 'help' && (
                            <div className="mt-8 pt-6 border-t border-neutral-100 flex justify-end">
                                <button className="flex items-center gap-2 bg-neutral-900 text-white px-6 py-2.5 rounded-lg hover:bg-neutral-800 shadow-lg transition-all active:scale-95 font-bold">
                                    <Save size={18} />
                                    Salvar Alterações
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

