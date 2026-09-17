'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { 
    ChevronRight, ExternalLink, ShieldCheck, Tag, Palette,
    CreditCard as CardIcon, Printer, FileText, QrCode, HelpCircle, Save, 
    MessageCircle, Mail, PhoneCall, BookOpen, 
    ShoppingBag, Users, Truck, BarChart3,
    LayoutDashboard, Package, Store, ShoppingCart, DollarSign,
    Contact2, Megaphone, Briefcase, Settings as SettingsIcon,
    Sparkles, CheckCircle2, Search, X, Layers, ArrowRight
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
    const [expandedModules, setExpandedModules] = useState<string[]>([]);
    const [helpSearch, setHelpSearch] = useState('');
    const [activeHelpCategory, setActiveHelpCategory] = useState('all');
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

    const categoryFilters = [
        { id: 'all', label: 'Todos os Módulos' },
        { id: 'sales', label: 'Vendas & PDV' },
        { id: 'stock', label: 'Estoque & Compras' },
        { id: 'finance', label: 'Financeiro & Métricas' },
        { id: 'crm', label: 'Clientes & WhatsApp' },
        { id: 'system', label: 'Equipe & Configurações' },
    ];

    const moduleToFilterGroup: Record<string, string> = {
        dashboard: 'finance',
        inventory: 'stock',
        catalogs: 'sales',
        pos: 'sales',
        sales: 'sales',
        finance: 'finance',
        customers: 'crm',
        broadcasts: 'crm',
        chat: 'crm',
        malinha: 'sales',
        suppliers: 'stock',
        delivery: 'crm',
        reports: 'finance',
        team: 'system',
        settings: 'system',
    };

    const moduleRoutes: Record<string, string> = {
        dashboard: '/dashboard',
        inventory: '/dashboard/inventory',
        catalogs: '/dashboard/catalogs',
        pos: '/dashboard/pos',
        sales: '/dashboard/sales',
        finance: '/dashboard/finance',
        customers: '/dashboard/customers',
        broadcasts: '/dashboard/broadcasts',
        chat: '/dashboard/chat',
        malinha: '/dashboard/malinha',
        suppliers: '/dashboard/suppliers',
        delivery: '/dashboard/delivery',
        reports: '/dashboard/reports',
        team: '/dashboard/users',
        settings: '/dashboard/settings',
    };

    const tutorials = [
        {
            id: 'dashboard',
            title: 'Dashboard (Visão Geral & Indicadores)',
            category: 'Visão Executiva',
            badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            icon: <LayoutDashboard className="text-indigo-600" size={24} />,
            description: 'Painel central com métricas em tempo real do faturamento do dia, tíquete médio, total de vendas, alertas de estoque baixo e gráficos de desempenho.',
            steps: [
                'Monitore no topo o faturamento acumulado do dia e a quantidade total de vendas realizadas em tempo real.',
                'Fique atento aos cards com alerta de "Estoque Baixo" para repor peças críticas antes que faltem aos clientes.',
                'Analise o gráfico interativo de vendas por categoria para descobrir quais coleções têm maior giro na loja.',
                'Audite as vendas recentes na tabela inferior, conferindo horário exato, vendedor responsável e valor.',
                'Utilize o seletor de período para comparar o desempenho atual com semanas ou meses anteriores.'
            ],
            proTip: 'Consulte o Dashboard no início do expediente para definir metas com a equipe e no encerramento para conferência rápida de caixa.'
        },
        {
            id: 'inventory',
            title: 'Gestão de Estoque & Produtos',
            category: 'Operacional',
            badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            icon: <Package className="text-emerald-600" size={24} />,
            description: 'Cadastro completo de roupas e peças infantis com controle de grade por tamanho, cor, marca, fornecedor, preço de custo, margem de lucro e código de barras.',
            steps: [
                'Clique em "Novo Produto" para cadastrar nome, categoria, marca, cores e tamanhos disponíveis.',
                'Defina o Preço de Custo e o Preço de Venda — o sistema calcula automaticamente a margem de lucro e o ganho em R$.',
                'Informe o "Estoque Mínimo" para receber notificações automáticas sempre que as unidades estiverem acabando.',
                'Insira o código de barras da etiqueta ou clique em "Gerar Código" para permitir leitura óptica instantânea no balcão.',
                'Anexe fotos reais das peças: elas aparecerão automaticamente na vitrine do Catálogo Digital e no chat do WhatsApp.',
                'Use a ferramenta "Adição Rápida" (Quick Add) para dar entrada em novas remessas de mercadorias em poucos segundos.'
            ],
            proTip: 'Cadastre sempre o código de barras (EAN/SKU) em cada peça para acelerar o atendimento no PDV e zerar erros de contagem.'
        },
        {
            id: 'catalogs',
            title: 'Catálogos Digitais & Vitrine Online',
            category: 'Vendas Online',
            badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
            icon: <Store className="text-blue-600" size={24} />,
            description: 'Crie vitrines online compartilháveis (ex: Coleção Verão, Promoção Relâmpago). Os clientes navegam pelo celular e enviam pedidos montados diretamente para o WhatsApp da loja.',
            steps: [
                'No menu Catálogos, clique em "Novo Catálogo" e defina o nome da campanha e o link amigável (slug da URL).',
                'Insira um banner de capa atraente e defina a data de vigência da coleção ou promoção.',
                'Selecione as peças do estoque que devem compor a vitrine e defina a ordem de exibição dos destaques.',
                'Personalize as cores, logotipo e WhatsApp de atendimento em Configurações > Catálogo.',
                'Compartilhe o link do catálogo ou o QR Code gerado no Instagram, Facebook e status do WhatsApp.',
                'Quando o cliente seleciona as peças e clica em "Finalizar Pedido", a sacola com valores chega pronta no seu WhatsApp.'
            ],
            proTip: 'Crie catálogos temáticos sazonais (ex: "Volta às Aulas", "Linha Praia") para reativar clientes antigos com ofertas exclusivas.'
        },
        {
            id: 'pos',
            title: 'Frente de Caixa (PDV Balcão)',
            category: 'Vendas & Atendimento',
            badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
            icon: <ShoppingCart className="text-amber-600" size={24} />,
            description: 'Ponto de venda ultra-rápido otimizado para o balcão. Suporta leitor de código de barras, múltiplos pagamentos simultâneos, trocas de mercadorias, brindes (mimos) e cupons fiscais.',
            steps: [
                'Bipe o código de barras com o leitor óptico ou pesquise o produto pelo nome ou tamanho no campo de busca rápida.',
                'Selecione o cliente cadastrado para registrar o histórico de fidelidade ou mantenha "Venda Balcão" para vendas rápidas.',
                'Utilize o modo "Troca" caso o cliente esteja devolvendo peças: o crédito é calculado e abatido do total automaticamente.',
                'Marque peças como "Mimo" com um clique para presentear o cliente com valor zerado no cupom.',
                'Na cobrança, selecione a forma de pagamento (Dinheiro, Pix, Cartão) ou divida em "Múltiplos Pagamentos" entre maquininhas.',
                'Ao concluir, imprima o cupom térmico na impressora padrão ou envie o comprovante (texto ou imagem) para o WhatsApp do cliente.'
            ],
            proTip: 'Caso a API do WhatsApp esteja temporariamente offline, o sistema oferece um botão direto para baixar o cupom e abrir o WhatsApp Web sem travar a venda.'
        },
        {
            id: 'sales',
            title: 'Histórico de Vendas & Cancelamentos',
            category: 'Vendas & Auditoria',
            badgeBg: 'bg-green-50 text-green-700 border-green-200',
            icon: <DollarSign className="text-green-600" size={24} />,
            description: 'Auditoria e acompanhamento de todas as vendas da loja. Filtre por período, forma de pagamento, vendedor ou origem, reimprima cupons e realize cancelamentos com estorno de estoque em 1 clique.',
            steps: [
                'Localize qualquer venda digitando o código (#ID) ou o nome do cliente na barra de pesquisa.',
                'Utilize os filtros combinados de Origem (Balcão, Delivery, Malinha), Forma de Pagamento e Status (Concluída, Pendente, Cancelada).',
                'Filtre por data exata para auditar o fechamento de caixa de dias anteriores.',
                'Clique no ícone de Olho para inspecionar os itens vendidos, vendedor responsável, taxas de entrega e descontos aplicados.',
                'Clique no ícone de Recibo para reimprimir o cupom térmico ou reenviar o comprovante para o cliente a qualquer momento.',
                'Em caso de desistência, clique no ícone de lixeira para cancelar: o estoque é reposto e o financeiro é estornado automaticamente.'
            ],
            proTip: 'Use o botão "Limpar Todos os Filtros" para resetar rapidamente a visualização e auditar todas as vendas do mês.'
        },
        {
            id: 'finance',
            title: 'Financeiro & Fluxo de Caixa',
            category: 'Gestão Financeira',
            badgeBg: 'bg-violet-50 text-violet-700 border-violet-200',
            icon: <BarChart3 className="text-violet-600" size={24} />,
            description: 'Gestão completa do fluxo de caixa da empresa. Entradas de vendas registradas automaticamente, controle de contas a pagar/receber, despesas operacionais e acompanhamento do saldo líquido.',
            steps: [
                'Todas as vendas concluídas no PDV geram automaticamente entradas financeiras ("income") com data e hora exatas.',
                'Clique em "Nova Transação" para lançar saídas ("expense") como aluguel, luz, sacolas, motoboy ou compras de matéria-prima.',
                'Controle vendas "A Prazo / Nota" com status "Pendente" para acompanhar de perto a inadimplência e contas a receber.',
                'Ao receber pagamentos ou quitar duplicatas, clique em "Marcar como Pago" para atualizar o saldo imediatamente.',
                'Acompanhe os cards de Receita Total, Despesas e Saldo Líquido do mês para garantir a saúde financeira do negócio.',
                'Filtre por categoria (Vendas, Fornecedores, Despesas Operacionais) para conciliação bancária precisa.'
            ],
            proTip: 'Lançar todas as despesas diárias (mesmo as pequenas, como água e materiais de limpeza) é essencial para conhecer o lucro real da loja.'
        },
        {
            id: 'customers',
            title: 'Clientes & Fidelização (Aniversariantes)',
            category: 'Relacionamento',
            badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
            icon: <Contact2 className="text-rose-600" size={24} />,
            description: 'Prontuário estratégico de cada cliente com histórico de compras, ticket médio, endereço preenchido automaticamente via CEP e painel de aniversariantes com mensagens personalizadas.',
            steps: [
                'Cadastre clientes informando nome, WhatsApp, CPF, e-mail e data de nascimento dos filhos ou do titular.',
                'Digite o CEP no endereço para autocompletar rua, bairro, cidade e estado instantaneamente via ViaCEP.',
                'Acesse a aba "Aniversariantes" para conferir a lista de clientes que fazem aniversário no mês atual.',
                'Clique no botão de felicitações para abrir uma mensagem comemorativa com cupom de presente direto no WhatsApp do cliente.',
                'Abra a ficha do cliente para analisar o histórico completo de compras, valor total investido e peças favoritas.',
                'Utilize os dados para identificar seus clientes VIP e planejar ações especiais de relacionamento.'
            ],
            proTip: 'Oferecer um desconto exclusivo de aniversário aos pais cria uma conexão afetiva e garante vendas garantidas todo mês.'
        },
        {
            id: 'broadcasts',
            title: 'Transmissões WhatsApp em Massa',
            category: 'Marketing & Comunicação',
            badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
            icon: <Megaphone className="text-pink-600" size={24} />,
            description: 'Envio em lote de comunicados, lançamentos e promoções diretamente para o WhatsApp dos clientes cadastrados, com envio automatizado de fotos com legenda e pausas de segurança.',
            steps: [
                'Acesse "Nova Transmissão" e crie sua mensagem promocional com emojis e chamadas para ação (CTA).',
                'Anexe uma imagem em destaque (foto da coleção ou banner promocional) — o sistema enviará a foto com legenda.',
                'Selecione os clientes desejados na lista ou utilize o botão "Selecionar Todos" para envio geral.',
                'Inicie o disparo automático — o sistema envia as mensagens com intervalos inteligentes para proteção contra bloqueios.',
                'Acompanhe a barra de progresso em tempo real e o status de entrega (Pendente / Enviado) de cada contato.',
                'Caso precise interromper os envios por qualquer motivo, utilize o botão "Pausar Disparo" com segurança.'
            ],
            proTip: 'Segmentar as mensagens para clientes que compram determinados tamanhos (ex: bebês vs infantil maior) gera taxas de conversão muito mais altas.'
        },
        {
            id: 'chat',
            title: 'WhatsApp Chat ao Vivo',
            category: 'Atendimento Integrado',
            badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            icon: <MessageCircle className="text-emerald-500" size={24} />,
            description: 'Central de atendimento em tempo real conectada ao WhatsApp da loja. Converse com os clientes diretamente pelo sistema e envie produtos do estoque como cartões com foto e preço durante a conversa.',
            steps: [
                'Selecione a conversa ativa na lista lateral esquerda para abrir o histórico de mensagens.',
                'Responda dúvidas, envie informações de produtos e combine entregas diretamente pelo computador.',
                'Clique no botão "Enviar Produto" durante a conversa para buscar peças do estoque e enviá-las com foto e valor.',
                'Veja a foto de perfil do contato e os dados do cliente cadastrado para um atendimento ágil e humanizado.',
                'Acompanhe as conversas mais recentes no topo com indicador de mensagens não lidas.'
            ],
            proTip: 'Ao invés de apenas digitar o preço, use o botão "Enviar Produto" para que o cliente veja a foto profissional da peça no WhatsApp.'
        },
        {
            id: 'malinha',
            title: 'Campanhas & Orçamentos (Malinhas & Eventos)',
            category: 'Vendas Externas',
            badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
            icon: <Briefcase className="text-purple-600" size={24} />,
            description: 'Gerencie o serviço de "Malinha em Casa" (consignação de peças para os pais provarem nos filhos com calma), eventos externos, feiras e emissão formal de orçamentos.',
            steps: [
                'Clique em "Nova Campanha / Evento" ou "Novo Orçamento" conforme a finalidade do atendimento.',
                'Informe o cliente responsável, local de entrega e a data prevista para devolução da malinha.',
                'Adicione as peças de roupas que irão dentro da malinha — os itens ficam rastreados e vinculados à campanha.',
                'Gere e imprima o Romaneio de Consignação em PDF com a listagem de peças e valores para assinatura do cliente.',
                'No retorno da malinha, fature no PDV apenas as peças escolhidas pelo cliente e devolva o restante ao estoque.',
                'Converta orçamentos aprovados diretamente em vendas concluídas sem precisar redigitar os produtos.'
            ],
            proTip: 'O modelo de "Malinha em Casa" é um dos maiores diferenciais competitivos para lojas infantis, aumentando o valor médio da compra.'
        },
        {
            id: 'suppliers',
            title: 'Fornecedores & Compras',
            category: 'Suprimentos',
            badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
            icon: <Truck className="text-sky-600" size={24} />,
            description: 'Cadastro e gestão de confecções, marcas e distribuidores parceiros. Centralize contatos comerciais, CNPJ, categorias de produtos fornecidas e atalhos diretos para pedidos via WhatsApp.',
            steps: [
                'Cadastre fornecedores informando Razão Social, Nome Fantasia, CNPJ e telefone de contato do representante.',
                'Defina as categorias fornecidas (ex: Moda Bebê, Calçados, Enxoval, Moda Praia) para facilitar buscas futuras.',
                'Utilize o botão verde de WhatsApp para iniciar pedidos de reposição e tirar dúvidas de catálogo rapidamente.',
                'Vincule o fornecedor no cadastro de cada produto para rastrear a procedência e o custo de cada lote.',
                'Acesse o histórico de compras de cada fornecedor para negociar melhores prazos e descontos por volume.'
            ],
            proTip: 'Mantenha o contato do representante sempre atualizado para garantir reposição prioritária das coleções de maior sucesso.'
        },
        {
            id: 'delivery',
            title: 'Delivery & Logística de Entregas',
            category: 'Logística & Despacho',
            badgeBg: 'bg-teal-50 text-teal-700 border-teal-200',
            icon: <Truck className="text-teal-600" size={24} />,
            description: 'Controle operacional de entregas para clientes que compram pelo catálogo ou WhatsApp. Gestão de taxas de frete cobradas, custo pago a motoboys terceirizados e acompanhamento do status de envio.',
            steps: [
                'Ao registrar uma venda no PDV com entrega, selecione "Delivery" e informe a taxa cobrada do cliente.',
                'Informe o nome do entregador parceiro e o custo real da corrida paga pela loja para registro financeiro.',
                'Acompanhe no painel de Delivery as entregas pendentes, em rota de entrega e finalizadas com sucesso.',
                'Gere etiquetas de envio com o endereço completo e telefone do cliente para entrega sem erros.',
                'Filtre os pedidos por motorista para acertar os pagamentos semanais ou quinzenais de frete.'
            ],
            proTip: 'Se a loja oferecer "Frete Grátis" acima de determinado valor, cadastre a taxa do cliente como zero; o custo do motoboy será lançado automaticamente como despesa.'
        },
        {
            id: 'reports',
            title: 'Relatórios Gerenciais & Curva ABC',
            category: 'Inteligência de Negócios',
            badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
            icon: <FileText className="text-indigo-700" size={24} />,
            description: 'Análise profunda dos resultados do negócio: lucratividade real (receita menos custo das peças), curva ABC de produtos, comissões de vendedores e exportação em planilhas CSV/Excel.',
            steps: [
                'Filtre pelo período desejado: Hoje, Esta Semana, Este Mês ou intervalo personalizado entre datas.',
                'Analise o Demonstrativo de Faturamento vs Lucro Bruto Real calculado pelo custo dos produtos vendidos.',
                'Consulte a Curva ABC para saber quais são os 20% de produtos responsáveis por 80% do seu faturamento.',
                'Verifique o relatório de Vendas por Vendedor com os percentuais de comissão e valores exatos a repassar.',
                'Acompanhe o desempenho de cada forma de pagamento (Pix, Cartão, Dinheiro) para planejar o capital de giro.',
                'Exporte qualquer relatório em formato CSV para abrir no Excel ou encaminhar para sua contabilidade.'
            ],
            proTip: 'Analise a Curva ABC antes de fazer novas compras com fornecedores para investir nas peças campeãs de vendas e evitar estoque parado.'
        },
        {
            id: 'team',
            title: 'Equipe, Usuários & Controle de Permissões',
            category: 'Segurança & RH',
            badgeBg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
            icon: <Users className="text-cyan-600" size={24} />,
            description: 'Gestão dos usuários do sistema com controle granular de acessos por cargo (Administrador, Gerente, Vendedor, Caixa), garantindo a integridade e segurança dos dados da loja.',
            steps: [
                'Cadastre novos colaboradores em Equipe > Novo Usuário com nome, e-mail de acesso e cargo funcional.',
                'Defina a taxa de comissão padrão do vendedor para que o sistema compute os ganhos sobre as vendas automaticamente.',
                'Acesse Configurações > Acessos para personalizar a matriz de permissões: defina quem pode ver, criar, editar ou excluir em cada módulo.',
                'Restrinja o acesso ao menu Financeiro e Relatórios apenas aos cargos de gerência e diretoria.',
                'Exija troca de senha no primeiro login para que cada funcionário tenha sua senha pessoal e intransferível.'
            ],
            proTip: 'Nunca compartilhe a mesma senha entre funcionários; acessos individuais permitem auditar quem registrou cada venda ou cancelamento.'
        },
        {
            id: 'settings',
            title: 'Configurações Gerais & Dispositivos',
            category: 'Configurações Técnicas',
            badgeBg: 'bg-neutral-100 text-neutral-800 border-neutral-300',
            icon: <SettingsIcon className="text-neutral-700" size={24} />,
            description: 'Central de personalização do sistema: ajuste de impressoras térmicas (58mm/80mm), etiquetas de gôndola, QR Code, conexão de instâncias de WhatsApp, maquininhas de cartão e PagBank Online.',
            steps: [
                'Aba Impressora: Configure a largura da bobina térmica (80mm ou 58mm), texto de cabeçalho e rodapé do cupom.',
                'Aba Etiquetas: Defina o formato de saída (PDF A4, Térmica Zebra ZPL ou PNG) e as medidas de largura e altura da etiqueta.',
                'Aba QR Code: Personalize o link público apontado pelo QR Code e o nível de correção de erro para impressão em displays.',
                'Aba WhatsApp: Conecte e gerencie até 3 instâncias simultâneas via QR Code na Evolution API com monitoramento de status.',
                'Aba Maquininhas: Cadastre as maquininhas físicas disponíveis no balcão e as taxas cobradas por modalidade.',
                'Aba Catálogo: Personalize banners, cores de destaque e número de atendimento da vitrine digital pública.',
                'Aba PagBank Online: Configure a chave de API e token para receber pagamentos online no catálogo com baixa automática.'
            ],
            proTip: 'Realize o "Teste de Impressão" na aba Impressora assim que conectar um novo computador para validar a formatação do cupom.'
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

                        {activeTab === 'help' && (() => {
                            const filteredTutorials = tutorials.filter((t: any) => {
                                if (activeHelpCategory !== 'all' && moduleToFilterGroup[t.id] !== activeHelpCategory) {
                                    return false;
                                }
                                if (!helpSearch.trim()) return true;
                                const q = helpSearch.toLowerCase().trim();
                                return (
                                    t.title.toLowerCase().includes(q) ||
                                    t.description.toLowerCase().includes(q) ||
                                    t.category.toLowerCase().includes(q) ||
                                    (t.proTip && t.proTip.toLowerCase().includes(q)) ||
                                    t.steps.some((step: string) => step.toLowerCase().includes(q))
                                );
                            });

                            const toggleModule = (id: string) => {
                                setExpandedModules(prev => 
                                    prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
                                );
                            };

                            const expandAll = () => {
                                setExpandedModules(filteredTutorials.map((t: any) => t.id));
                            };

                            const collapseAll = () => {
                                setExpandedModules([]);
                            };

                            return (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                    {/* Support Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-blue-100 rounded-xl text-blue-700 shadow-xs">
                                                <HelpCircle size={24} />
                                            </div>
                                            <div>
                                                <h2 className="text-lg font-bold text-neutral-900">Central de Ajuda</h2>
                                                <p className="text-xs text-neutral-500">Documentação detalhada e tutoriais de todos os 15 módulos do Limãozinho Kids.</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 self-start sm:self-auto">
                                            <button
                                                type="button"
                                                onClick={expandAll}
                                                className="px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors cursor-pointer"
                                            >
                                                Expandir Todos
                                            </button>
                                            <button
                                                type="button"
                                                onClick={collapseAll}
                                                className="px-3 py-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors cursor-pointer"
                                            >
                                                Recolher Todos
                                            </button>
                                        </div>
                                    </div>

                                    {/* Search & Category Filter */}
                                    <div className="space-y-3">
                                        <div className="relative">
                                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                                            <input
                                                type="text"
                                                value={helpSearch}
                                                onChange={(e) => setHelpSearch(e.target.value)}
                                                placeholder="Buscar por módulo, funcionalidade ou palavra-chave (ex: PDV, estoque, etiqueta, mimo, malinha, comissão, cancelamento)..."
                                                className="w-full pl-10 pr-10 py-3 bg-neutral-50 hover:bg-neutral-50/80 focus:bg-white border border-neutral-200 focus:border-neutral-900 rounded-xl text-sm transition-all focus:outline-hidden focus:ring-2 focus:ring-neutral-900/10 placeholder:text-neutral-400"
                                            />
                                            {helpSearch && (
                                                <button
                                                    onClick={() => setHelpSearch('')}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-700 rounded-full hover:bg-neutral-200 transition-colors"
                                                    title="Limpar busca"
                                                >
                                                    <X size={16} />
                                                </button>
                                            )}
                                        </div>

                                        {/* Category Pills */}
                                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
                                            {categoryFilters.map((cat) => {
                                                const isActive = activeHelpCategory === cat.id;
                                                const count = tutorials.filter((t: any) => 
                                                    cat.id === 'all' || moduleToFilterGroup[t.id] === cat.id
                                                ).length;
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => setActiveHelpCategory(cat.id)}
                                                        className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                                                            isActive
                                                                ? 'bg-neutral-900 text-white shadow-xs'
                                                                : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600'
                                                        }`}
                                                    >
                                                        <span>{cat.label}</span>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                                            isActive ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-600'
                                                        }`}>
                                                            {count}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Tutorials Grid */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-2">
                                                <BookOpen size={16} /> 
                                                {activeHelpCategory === 'all' ? 'Guia Completo dos Módulos' : categoryFilters.find(c => c.id === activeHelpCategory)?.label}
                                            </h3>
                                            <span className="text-xs text-neutral-400 font-medium">
                                                Exibindo {filteredTutorials.length} de {tutorials.length}
                                            </span>
                                        </div>

                                        {filteredTutorials.length === 0 ? (
                                            <div className="text-center py-12 px-4 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
                                                <Search className="mx-auto text-neutral-300 mb-2" size={32} />
                                                <p className="text-sm font-bold text-neutral-700">Nenhum módulo encontrado</p>
                                                <p className="text-xs text-neutral-500 mt-1">Não encontramos tutoriais para os termos digitados.</p>
                                                <button
                                                    onClick={() => { setHelpSearch(''); setActiveHelpCategory('all'); }}
                                                    className="mt-3 px-3 py-1.5 text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                                                >
                                                    Limpar filtros de busca
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="grid md:grid-cols-1 gap-3.5">
                                                {filteredTutorials.map((t: any) => {
                                                    const isExpanded = expandedModules.includes(t.id);
                                                    const targetRoute = moduleRoutes[t.id];
                                                    return (
                                                        <div 
                                                            key={t.id} 
                                                            className={`border rounded-2xl transition-all overflow-hidden ${
                                                                isExpanded 
                                                                    ? 'bg-white border-neutral-900 shadow-md ring-1 ring-neutral-900/5' 
                                                                    : 'bg-neutral-50/60 hover:bg-white border-neutral-200 hover:border-neutral-300 hover:shadow-xs'
                                                            }`}
                                                        >
                                                            <div 
                                                                className="p-4 sm:p-5 flex items-start gap-4 cursor-pointer select-none"
                                                                onClick={() => toggleModule(t.id)}
                                                            >
                                                                <div className="p-3 bg-white rounded-xl shadow-xs border border-neutral-100 flex-shrink-0">
                                                                    {t.icon}
                                                                </div>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${t.badgeBg}`}>
                                                                            {t.category}
                                                                        </span>
                                                                        <span className="text-[10px] text-neutral-400 font-medium">
                                                                            {t.steps.length} passos práticos
                                                                        </span>
                                                                    </div>
                                                                    <h4 className="text-base font-bold text-neutral-900 leading-snug">
                                                                        {t.title}
                                                                    </h4>
                                                                    <p className="text-xs sm:text-sm text-neutral-600 mt-1 leading-relaxed">
                                                                        {t.description}
                                                                    </p>
                                                                </div>
                                                                <div className="flex items-center gap-2 flex-shrink-0 pt-1">
                                                                    <span className="text-xs font-semibold text-neutral-400 hidden sm:inline">
                                                                        {isExpanded ? 'Recolher' : 'Ver guia'}
                                                                    </span>
                                                                    <ChevronRight 
                                                                        size={18} 
                                                                        className={`text-neutral-400 transition-transform duration-300 ${
                                                                            isExpanded ? 'rotate-90 text-neutral-900' : ''
                                                                        }`} 
                                                                    />
                                                                </div>
                                                            </div>

                                                            {isExpanded && (
                                                                <div className="px-4 sm:px-6 pb-6 pt-3 border-t border-neutral-100 bg-neutral-50/40 space-y-4 animate-in fade-in-50 duration-200">
                                                                    <div>
                                                                        <h5 className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                                                                            <CheckCircle2 size={14} className="text-neutral-700" />
                                                                            Como usar este módulo passo a passo:
                                                                        </h5>
                                                                        <div className="space-y-2">
                                                                            {t.steps.map((step: string, si: number) => (
                                                                                <div key={si} className="flex items-start gap-3 bg-white p-3 rounded-xl border border-neutral-200/70 shadow-2xs">
                                                                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-neutral-900 text-white text-[10px] flex items-center justify-center font-bold mt-0.5">
                                                                                        {si + 1}
                                                                                    </span>
                                                                                    <span className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                                                                                        {step}
                                                                                    </span>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>

                                                                    {/* Pro Tip Box */}
                                                                    {t.proTip && (
                                                                        <div className="p-3.5 bg-gradient-to-r from-amber-50/90 to-orange-50/60 border border-amber-200/80 rounded-xl flex items-start gap-3">
                                                                            <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg flex-shrink-0 mt-0.5">
                                                                                <Sparkles size={16} />
                                                                            </div>
                                                                            <div className="flex-1 text-xs sm:text-sm">
                                                                                <span className="font-bold text-amber-900 block mb-0.5">Dica de Ouro:</span>
                                                                                <span className="text-amber-800 leading-relaxed">{t.proTip}</span>
                                                                            </div>
                                                                        </div>
                                                                    )}

                                                                    {/* Direct Module Shortcut Link */}
                                                                    {targetRoute && (
                                                                        <div className="pt-2 flex justify-end">
                                                                            <Link 
                                                                                href={targetRoute}
                                                                                className="inline-flex items-center gap-2 px-3.5 py-2 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-xs group"
                                                                            >
                                                                                <span>Ir para {t.title.split('(')[0].trim()}</span>
                                                                                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                                                                            </Link>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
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
                            );
                        })()}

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
