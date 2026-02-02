'use client';
import { useState } from 'react';
import { Printer, FileText, QrCode, HelpCircle, Save } from 'lucide-react';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('printer');

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-neutral-900">Configurações</h1>
                <p className="text-neutral-500">Preferências de impressão e etiquetas.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-6">
                {/* Tabs */}
                <div className="w-full md:w-64 flex flex-col gap-1">
                    <button
                        onClick={() => setActiveTab('printer')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'printer' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <Printer size={18} /> Impressora
                    </button>
                    <button
                        onClick={() => setActiveTab('label')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'label' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <FileText size={18} /> Etiquetas
                    </button>
                    <button
                        onClick={() => setActiveTab('qrcode')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'qrcode' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <QrCode size={18} /> QR Code
                    </button>
                    <button
                        onClick={() => setActiveTab('help')}
                        className={`text-left px-4 py-3 rounded-md font-medium flex items-center gap-3 transition-colors ${activeTab === 'help' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                    >
                        <HelpCircle size={18} /> Ajuda
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 bg-white p-6 rounded-xl border border-neutral-200 shadow-sm min-h-[400px]">
                    {activeTab === 'printer' && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-bold">Configuração de Impressora</h2>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-neutral-700">Impressora Padrão</label>
                                <select className="w-full p-2 border border-neutral-300 rounded-md text-neutral-900">
                                    <option>Selecione uma impressora</option>
                                    <option>Zebra ZD220 (Simulada)</option>
                                    <option>Epson TM-T20 (Simulada)</option>
                                    <option>Microsoft Print to PDF</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-neutral-700">Margem de Impressão (mm)</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <input type="number" placeholder="Esquerda" className="p-2 border border-neutral-300 rounded-md" />
                                    <input type="number" placeholder="Topo" className="p-2 border border-neutral-300 rounded-md" />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'label' && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-bold">Formato de Etiquetas</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-2">Tipo de Saída</label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center gap-2">
                                            <input type="radio" name="output" defaultChecked className="text-neutral-900" />
                                            <span>PDF (A4)</span>
                                        </label>
                                        <label className="flex items-center gap-2">
                                            <input type="radio" name="output" className="text-neutral-900" />
                                            <span>ZPL (Térmica)</span>
                                        </label>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-neutral-700">Dimensões da Etiqueta (LxA mm)</label>
                                    <div className="flex gap-2 items-center">
                                        <input type="number" defaultValue={50} className="w-20 p-2 border border-neutral-300 rounded-md" />
                                        <span>x</span>
                                        <input type="number" defaultValue={30} className="w-20 p-2 border border-neutral-300 rounded-md" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'qrcode' && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-bold">Configuração de QR Code</h2>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-neutral-700">Conteúdo do QR Code</label>
                                <select className="w-full p-2 border border-neutral-300 rounded-md text-neutral-900">
                                    <option>Link para Catálogo Público (Recomendado)</option>
                                    <option>Código do Produto (SKU)</option>
                                    <option>JSON com Dados do Produto</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-neutral-700">Nível de Correção de Erro</label>
                                <select className="w-full p-2 border border-neutral-300 rounded-md text-neutral-900">
                                    <option value="L">Baixo (7%)</option>
                                    <option value="M" selected>Médio (15%)</option>
                                    <option value="Q">Quartil (25%)</option>
                                    <option value="H">Alto (30%)</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {activeTab === 'help' && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-bold">Ajuda e Suporte</h2>
                            <div className="prose text-sm text-neutral-600">
                                <p><strong>Versão do Sistema:</strong> 1.0.0 (Beta)</p>
                                <p>Para suporte técnico, entre em contato via WhatsApp: (11) 99999-9999</p>
                                <h3 className="font-bold mt-4">Atalhos de Teclado</h3>
                                <ul className="list-disc pl-5">
                                    <li><strong>F2:</strong> Nova Venda (PDV)</li>
                                    <li><strong>F4:</strong> Consultar Estoque</li>
                                    <li><strong>Esc:</strong> Fechar Modais</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    {activeTab !== 'help' && (
                        <div className="mt-8 pt-4 border-t border-neutral-100 flex justify-end">
                            <button className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800">
                                <Save size={18} />
                                Salvar Preferências
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
