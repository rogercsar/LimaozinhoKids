'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
    ChevronRight, ExternalLink, ShieldCheck, Tag, Palette,
    CreditCard as CardIcon, Printer, FileText, QrCode, HelpCircle, Save, 
    MessageCircle, Mail, PhoneCall, BookOpen, 
    ShoppingBag, Users, Truck, BarChart3
} from 'lucide-react';
import WhatsAppConnectionManager from './WhatsAppConnectionManager';
import AttributeManager from './AttributeManager';
import CatalogThemeManager from './CatalogThemeManager';
import PaymentMachineManager from '@/app/dashboard/(admin)/settings/PaymentMachineManager';
import OnlinePaymentManager from './OnlinePaymentManager';
import RoleManager from '@/components/dashboard/settings/RoleManager';
import Select from '@/components/ui/Select';

import { useFeedback } from '@/components/ui/FeedbackModal';

function SettingsContent() {
    const searchParams = useSearchParams();
    const tabParam = searchParams.get('tab');
    const { showSuccess, showError } = useFeedback();
    const [activeTab, setActiveTab] = useState<string>(tabParam || 'printer');
    const [expandedTutorial, setExpandedTutorial] = useState<number | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        if (tabParam) {
            setActiveTab(tabParam);
        }
    }, [tabParam]);

    const [settings, setSettings] = useState<any>({
        companyName: 'Limãozinho Kids',
        cnpj: '12.345.678/0001-90',
        phone: '(65) 99999-9999',
        address: 'Rua Principal, 123 - Centro',
        taxRate: 6.5,
        currency: 'BRL',
        printerName: 'Usar Diálogo do Sistema (Recomendado)',
        paperWidth: 80,
        paperSpacing: 2,
        labelType: 'PDF (A4)',
        labelWidth: 50,
        labelHeight: 30,
        autoPrint: true,
        headerText: 'LIMÃOZINHO KIDS\nObrigado pela preferência!',
        footerText: 'Volte sempre!\nwww.limaozinhokids.com.br',
        showLogo: true,
        showBarcode: true,
        showQRCode: true,
        qrContent: 'Link para Catálogo Público (Recomendado)',
        qrCorrection: 'M'
    });

    useEffect(() => {
        // Any initial settings fetch
    }, []);



    const handleSaveAll = async () => {
        try {
            // Save general settings if needed
            setIsEditing(false);
            setHasChanges(false);
            showSuccess('Configurações salvas com sucesso!', 'Salvo');
        } catch (error: any) {
            showError('Erro ao salvar: ' + error.message, 'Erro');
        }
    };

    const handleInputChange = (field: string, value: any) => {
        setSettings((prev: any) => ({ ...prev, [field]: value }));
        setHasChanges(true);
    };

    const handlePrintTest = () => {
        const printWindow = window.open('', '_blank', 'width=600,height=600');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Teste de Impressão - Limãozinho Kids</title>
                        <style>
                            @page { margin: 0; }
                            body { 
                                font-family: 'Courier New', Courier, monospace; 
                                width: 80mm; 
                                padding: 20px;
                                color: #000;
                            }
                            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; }
                            .content { font-size: 12px; line-height: 1.4; }
                            .item { display: flex; justify-content: space-between; margin: 5px 0; }
                            .total { border-top: 1px dashed #000; margin-top: 10px; padding-top: 10px; font-weight: bold; font-size: 14px; }
                            .footer { margin-top: 30px; text-align: center; font-size: 10px; border-top: 1px solid #eee; padding-top: 10px; }
                        </style>
                    </head>
                    <body>
                        <div class="header">
                            <h1 style="margin:0; font-size: 20px;">LIMÃOZINHO KIDS</h1>
                            <p style="margin:5px 0; font-size: 12px;">MODA INFANTIL</p>
                        </div>
                        <div class="content">
                            <p>Data: ${new Date().toLocaleDateString('pt-BR')}</p>
                            <p>Hora: ${new Date().toLocaleTimeString('pt-BR')}</p>
                            <p>--------------------------------</p>
                            <div class="item">
                                <span>PEÇA INFANTIL (TESTE)</span>
                                <span>R$ 49,90</span>
                            </div>
                            <div class="total">
                                <span>TOTAL DO TESTE</span>
                                <span>R$ 49,90</span>
                            </div>
                        </div>
                        <div class="footer">
                            <p>Impressão realizada via Limãozinho Kids</p>
                            <p>Suporte: (65) 99269-3812</p>
                        </div>
                        <script>
                            window.onload = function() { 
                                window.print(); 
                                setTimeout(() => { window.close(); }, 500);
                            }
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();
        }
    };


    const tutorials = [
        {
            title: 'Dashboard (Visão Geral)',
            icon: <BarChart3 className="text-indigo-600" />,
            description: 'Entenda os gráficos de vendas, faturamento diário e alertas de estoque.',
            steps: [
                'Veja o faturamento total do dia no topo',
                'Acompanhe o gráfico de vendas por categoria',
                'Fique atento aos cards de "Baixo Estoque" para reposição rápida',
                'Consulte o resumo de vendas recentes na tabela inferior'
            ]
        },
        {
            title: 'Frente de Caixa (PDV)',
            icon: <ShoppingBag className="text-blue-600" />,
            description: 'Como realizar vendas, aplicar descontos e emitir recibos rápidos.',
            steps: [
                'Abra o menu PDV na barra lateral',
                'Use o leitor de código de barras ou busque o produto pelo nome',
                'Confirme os itens no carrinho no lado direito',
                'Escolha a forma de pagamento (Dinheiro, Pix, Cartão)',
                'Finalize para registrar a venda e dar baixa no estoque'
            ]
        },
        {
            title: 'Gestão de Estoque',
            icon: <Truck className="text-emerald-600" />,
            description: 'Cadastramento de produtos, controle de tamanhos/cores e fornecedores.',
            steps: [
                'No menu Estoque, clique em "Novo Produto"',
                'Preencha nome, preço de custo e preço de venda',
                'Selecione o fornecedor e defina a quantidade atual',
                'Defina o "Estoque Mínimo" para receber notificações de falta',
                'Use o ícone do Olho para ver o lucro e margem de cada item'
            ]
        },
        {
            title: 'Relatórios de Vendas',
            icon: <FileText className="text-purple-600" />,
            description: 'Consulte o histórico de todas as transações realizadas.',
            steps: [
                'Acesse o menu Vendas',
                'Use os filtros de data para ver períodos específicos',
                'Clique em uma venda para ver quais produtos foram vendidos',
                'Verifique o método de pagamento utilizado em cada transação'
            ]
        },
        {
            title: 'Clientes e Fornecedores',
            icon: <Users className="text-amber-600" />,
            description: 'Gestão de contatos e fidelização de clientes.',
            steps: [
                'Cadastre clientes com data de nascimento para notificações de aniversário',
                'Veja o histórico de compras de cada cliente na ficha de detalhes',
                'Mantenha o contato dos fornecedores atualizado para pedidos rápidos'
            ]
        },
        {
            title: 'Configurações do Sistema',
            icon: <QrCode className="text-neutral-600" />,
            description: 'Ajuste impressoras, etiquetas e dados do suporte.',
            steps: [
                'Defina a impressora padrão para recibos',
                'Ajuste o tamanho das etiquetas de preço',
                'Configure o nível de correção do QR Code do catálogo',
                'Acesse esta aba de Ajuda sempre que tiver dúvidas'
            ]
        }
    ];


    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Configurações</h1>
                    <p className="text-neutral-500">Ajuste o sistema e acesse a central de ajuda.</p>
                </div>
                {activeTab !== 'help' && (
                    <button 
                        onClick={() => {
                            if (isEditing) {
                                setIsEditing(false);
                                setHasChanges(false);
                            } else {
                                setIsEditing(true);
                            }
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${isEditing ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-neutral-900 text-white hover:bg-neutral-800'}`}
                    >
                        {isEditing ? 'Cancelar Edição' : 'Editar Configurações'}
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-6">
                {/* Horizontal Tabs at the Top */}
                <div className="flex flex-wrap items-center gap-2 p-1.5 bg-neutral-100 border border-neutral-200 rounded-2xl shadow-inner w-fit">
                    <button
                        onClick={() => setActiveTab('printer')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'printer' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <Printer size={18} /> Impressora
                    </button>
                    <button
                        onClick={() => setActiveTab('label')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'label' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <FileText size={18} /> Etiquetas
                    </button>
                    <button
                        onClick={() => setActiveTab('qrcode')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'qrcode' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <QrCode size={18} /> QR Code
                    </button>
                    <button
                        onClick={() => setActiveTab('access')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'access' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <ShieldCheck size={18} /> Acessos
                    </button>
                    <button
                        onClick={() => setActiveTab('whatsapp')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'whatsapp' ? 'bg-[#25D366] text-white shadow-md scale-[1.02] border border-[#1ebd5b]' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <MessageCircle size={18} /> WhatsApp
                    </button>
                    <button
                        onClick={() => setActiveTab('attributes')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'attributes' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <Tag size={18} /> Atributos
                    </button>
                    <button
                        onClick={() => setActiveTab('catalog')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'catalog' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <Palette size={18} /> Catálogo
                    </button>
                    <button
                        onClick={() => setActiveTab('machines')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'machines' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <CardIcon size={18} /> Maquininhas
                    </button>
                    <button
                        onClick={() => setActiveTab('online_payment')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'online_payment' ? 'bg-[#00A868] text-white shadow-md scale-[1.02]' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <CardIcon size={18} /> PagBank Online
                    </button>
                    <button
                        onClick={() => setActiveTab('help')}
                        className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === 'help' ? 'bg-white text-neutral-900 shadow-md scale-[1.02] border border-neutral-100' : 'text-neutral-500 hover:text-neutral-900 hover:bg-white/50'}`}
                    >
                        <HelpCircle size={18} /> Ajuda & Tutoriais
                    </button>
                </div>

                {/* Content Area */}
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm min-h-[500px]">

                        {activeTab === 'printer' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-neutral-100 rounded-lg"><Printer className="text-neutral-900" /></div>
                                    <h2 className="text-lg font-bold">Impressora</h2>
                                </div>
                                <div className="space-y-4">
                                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                                        <div className="p-2 bg-blue-600 text-white rounded-lg shadow-md"><Printer size={18} /></div>
                                        <div>
                                            <h3 className="font-bold text-blue-900 text-sm">Teste de Conexão</h3>
                                            <p className="text-xs text-blue-700 mb-3">Clique abaixo para validar se o sistema consegue se comunicar com sua impressora.</p>
                                            <button 
                                                onClick={handlePrintTest}
                                                className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-all shadow-md active:scale-95 flex items-center gap-2"
                                            >
                                                <Printer size={14} /> Imprimir Página de Teste
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <Select
                                            label="Dispositivo de Impressão"
                                            options={[
                                                { id: 'Usar Diálogo do Sistema (Recomendado)', name: 'Usar Diálogo do Sistema (Recomendado)' },
                                                { id: 'Zebra ZD220 (Simulada)', name: 'Zebra ZD220 (Simulada)' },
                                                { id: 'Epson TM-T20 (Simulada)', name: 'Epson TM-T20 (Simulada)' }
                                            ]}
                                            value={settings.printerName}
                                            valueType="id"
                                            onChange={(val) => handleInputChange('printerName', val)}
                                            placeholder="Selecione"
                                            icon={<Printer size={18} />}
                                            className={!isEditing ? 'opacity-60 pointer-events-none' : ''}
                                        />
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-neutral-700">Largura do Papel (mm)</label>
                                            <input 
                                                type="number" 
                                                disabled={!isEditing}
                                                value={settings.paperWidth} 
                                                onChange={(e) => handleInputChange('paperWidth', e.target.value)}
                                                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg disabled:opacity-60" 
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-neutral-700">Espaçamento (mm)</label>
                                            <input 
                                                type="number" 
                                                disabled={!isEditing}
                                                value={settings.paperSpacing} 
                                                onChange={(e) => handleInputChange('paperSpacing', e.target.value)}
                                                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg disabled:opacity-60" 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'label' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-neutral-100 rounded-lg"><FileText className="text-neutral-900" /></div>
                                    <h2 className="text-lg font-bold">Formato de Etiquetas</h2>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <Select
                                            label="Tipo de Saída"
                                            options={[
                                                { id: 'PDF (A4)', name: 'PDF (A4)' },
                                                { id: 'ZPL (Térmica Zebra)', name: 'ZPL (Térmica Zebra)' },
                                                { id: 'PNG (Imagem)', name: 'PNG (Imagem)' }
                                            ]}
                                            value={settings.labelType}
                                            valueType="id"
                                            onChange={(val) => handleInputChange('labelType', val)}
                                            placeholder="Selecione"
                                            icon={<FileText size={18} />}
                                            className={!isEditing ? 'opacity-60 pointer-events-none' : ''}
                                        />
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-neutral-700">Largura (mm)</label>
                                            <input 
                                                type="number" 
                                                disabled={!isEditing}
                                                value={settings.labelWidth} 
                                                onChange={(e) => handleInputChange('labelWidth', e.target.value)}
                                                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg disabled:opacity-60" 
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-neutral-700">Altura (mm)</label>
                                            <input 
                                                type="number" 
                                                disabled={!isEditing}
                                                value={settings.labelHeight} 
                                                onChange={(e) => handleInputChange('labelHeight', e.target.value)}
                                                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-lg disabled:opacity-60" 
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'access' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-neutral-100 rounded-lg"><ShieldCheck className="text-neutral-900" /></div>
                                    <div>
                                        <h2 className="text-lg font-bold">Gerenciador de Acessos & Permissões</h2>
                                        <p className="text-xs text-neutral-500">Controle granular do que cada cargo pode fazer em cada módulo.</p>
                                    </div>
                                </div>

                                <RoleManager isEditing={isEditing} />
                            </div>
                        )}

                        {activeTab === 'qrcode' && (
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-neutral-100 rounded-lg"><QrCode className="text-neutral-900" /></div>
                                    <h2 className="text-lg font-bold">Configuração de QR Code</h2>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <Select
                                            label="Conteúdo Base"
                                            options={[
                                                { id: 'Link para Catálogo Público (Recomendado)', name: 'Link para Catálogo Público (Recomendado)' },
                                                { id: 'Código SKU do Produto', name: 'Código SKU do Produto' },
                                                { id: 'ID Interno (UUID)', name: 'ID Interno (UUID)' }
                                            ]}
                                            value={settings.qrContent}
                                            valueType="id"
                                            onChange={(val) => handleInputChange('qrContent', val)}
                                            placeholder="Selecione"
                                            icon={<QrCode size={18} />}
                                            className={!isEditing ? 'opacity-60 pointer-events-none' : ''}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Select
                                            label="Correção de Erro"
                                            options={[
                                                { id: 'L', name: 'Baixo (7%)' },
                                                { id: 'M', name: 'Médio (15%)' },
                                                { id: 'Q', name: 'Quartil (25%)' },
                                                { id: 'H', name: 'Alto (30%)' }
                                            ]}
                                            value={settings.qrCorrection}
                                            valueType="id"
                                            onChange={(val) => handleInputChange('qrCorrection', val)}
                                            placeholder="Selecione"
                                            icon={<ShieldCheck size={18} />}
                                            className={!isEditing ? 'opacity-60 pointer-events-none' : ''}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'whatsapp' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <WhatsAppConnectionManager isEditing={isEditing} />
                            </div>
                        )}

                        {activeTab === 'attributes' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <AttributeManager isEditing={isEditing} />
                            </div>
                        )}

                        {activeTab === 'catalog' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <CatalogThemeManager isEditing={isEditing} />
                            </div>
                        )}

                        {activeTab === 'machines' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <PaymentMachineManager isEditing={isEditing} />
                            </div>
                        )}

                        {activeTab === 'online_payment' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <OnlinePaymentManager isEditing={isEditing} />
                            </div>
                        )}

                        {activeTab === 'help' && (
                            <div className="space-y-8">
                                {/* Support Header */}
                                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                                    <div className="p-2 bg-blue-100 rounded-lg text-blue-700"><HelpCircle /></div>
                                    <div>
                                        <h2 className="text-lg font-bold text-neutral-900">Central de Ajuda</h2>
                                        <p className="text-xs text-neutral-500">Tudo o que você precisa para dominar o Limãozinho Kids.</p>
                                    </div>
                                </div>

                                {/* Tutorials Grid */}
                                <div className="grid md:grid-cols-1 gap-4">
                                    <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                                        <BookOpen size={16} /> Guia Completo do Sistema
                                    </h3>
                                    {tutorials.map((t: any, i: number) => (
                                        <div 
                                            key={i} 
                                            className={`p-4 border rounded-xl transition-all cursor-pointer ${expandedTutorial === i ? 'bg-white border-neutral-900 shadow-md scale-[1.01]' : 'bg-neutral-50 border-neutral-200 hover:border-neutral-400'}`}
                                            onClick={() => setExpandedTutorial(expandedTutorial === i ? null : i)}
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="p-3 bg-white rounded-lg shadow-sm border border-neutral-100">{t.icon}</div>
                                                <div className="flex-1">
                                                    <h4 className="font-bold text-neutral-900 mb-1">{t.title}</h4>
                                                    <p className="text-sm text-neutral-600">{t.description}</p>
                                                    
                                                    {expandedTutorial === i && (
                                                        <div className="mt-4 space-y-3 pt-4 border-t border-neutral-100">
                                                            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1">Como usar este módulo:</p>
                                                            {t.steps.map((step: string, si: number) => (
                                                                <div key={si} className="flex gap-3 text-sm text-neutral-700 items-start">
                                                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-neutral-900 text-white text-[10px] flex items-center justify-center font-bold mt-0.5">{si + 1}</span>
                                                                    <span className="leading-relaxed">{step}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <ChevronRight size={18} className={`text-neutral-300 mt-1 transition-transform duration-300 ${expandedTutorial === i ? 'rotate-90 text-neutral-900' : ''}`} />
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
                                            <p className="text-sm font-bold">Limãozinho Kids</p>
                                            <p className="text-xs text-neutral-400">© 2026 Limãozinho Kids - Todos os direitos reservados.</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-bold bg-white/10 px-2 py-1 rounded">V 1.0.0</span>
                                </div>
                            </div>
                        )}

                        {activeTab !== 'help' && isEditing && hasChanges && (
                            <div className="mt-8 pt-6 border-t border-neutral-100 flex justify-end animate-in fade-in slide-in-from-bottom-4 duration-300">
                                <button 
                                    onClick={handleSaveAll}
                                    className="flex items-center gap-2 bg-neutral-900 text-white px-6 py-2.5 rounded-lg hover:bg-neutral-800 shadow-lg transition-all active:scale-95 font-bold"
                                >
                                    <Save size={18} />
                                    Salvar Alterações
                                </button>
                            </div>
                        )}
                </div>
            </div>
        </div>
    );
}

export default function SettingsPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-neutral-500">Carregando configurações...</div>}>
            <SettingsContent />
        </Suspense>
    );
}
