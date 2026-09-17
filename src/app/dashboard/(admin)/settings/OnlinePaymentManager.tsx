'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    CreditCard, Save, RefreshCw, CheckCircle2, 
    ShieldCheck, Key, Mail, Smartphone, HelpCircle, ExternalLink, AlertTriangle 
} from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function OnlinePaymentManager({ isEditing }: { isEditing: boolean }) {
    const { showSuccess, showError, showWarning } = useFeedback();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeGuide, setActiveGuide] = useState(false);

    const [settings, setSettings] = useState({
        id: '',
        provider: 'pagbank',
        account_email: '',
        api_token: '',
        sandbox: false,
        accept_pix: true,
        accept_credit_card: true,
        accept_debit_card: true,
        installments_max: 12,
        installments_free: 1,
        is_active: true
    });

    useEffect(() => {
        fetchPaymentSettings();
    }, []);

    async function fetchPaymentSettings() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('payment_settings')
                .select('*')
                .limit(1)
                .maybeSingle();

            if (data) {
                setSettings({
                    ...data,
                    accept_pix: data.accept_pix ?? true,
                    accept_credit_card: data.accept_credit_card ?? true,
                    accept_debit_card: data.accept_debit_card ?? true,
                    installments_max: data.installments_max || 12,
                    installments_free: data.installments_free || 1,
                    sandbox: data.sandbox ?? false,
                    is_active: data.is_active ?? true
                });
            }
        } catch (error: any) {
            console.error('Erro ao buscar configurações de pagamento:', error);
        } finally {
            setLoading(false);
        }
    }

    const handleSave = async () => {
        try {
            setSaving(true);
            const payload = {
                provider: 'pagbank',
                account_email: settings.account_email?.trim() || null,
                api_token: settings.api_token?.trim() || null,
                sandbox: settings.sandbox,
                accept_pix: settings.accept_pix,
                accept_credit_card: settings.accept_credit_card,
                accept_debit_card: settings.accept_debit_card,
                installments_max: Number(settings.installments_max) || 12,
                installments_free: Number(settings.installments_free) || 1,
                is_active: settings.is_active,
                updated_at: new Date().toISOString()
            };

            let error;
            if (settings.id) {
                const { error: updateError } = await supabase
                    .from('payment_settings')
                    .update(payload)
                    .eq('id', settings.id);
                error = updateError;
            } else {
                const { data: insertData, error: insertError } = await supabase
                    .from('payment_settings')
                    .insert([payload])
                    .select()
                    .single();
                if (insertData) setSettings(prev => ({ ...prev, id: insertData.id }));
                error = insertError;
            }

            if (error) throw error;
            showSuccess('Configurações de Pagamento Online PagBank salvas com sucesso!', 'PagBank Configurado');
        } catch (error: any) {
            showError('Erro ao salvar configurações de pagamento: ' + error.message, 'Erro ao Salvar');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12">
                <RefreshCw className="animate-spin text-neutral-400 mb-4" size={32} />
                <p className="text-sm font-medium text-neutral-500">Carregando configurações de pagamento online...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-100">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#00A868] text-white rounded-2xl shadow-lg shadow-emerald-200">
                        <CreditCard size={22} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-xl font-black text-neutral-900 uppercase tracking-tight">Checkout Online PagBank</h2>
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full uppercase">Oficial</span>
                        </div>
                        <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                            Receba pagamentos com Pix, Cartão de Crédito e Débito via PagBank
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => setActiveGuide(!activeGuide)}
                    className="flex items-center gap-2 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-bold transition-all shrink-0"
                >
                    <HelpCircle size={16} />
                    {activeGuide ? 'Fechar Passo a Passo' : 'Como Configurar Juntos'}
                </button>
            </div>

            {/* Passo a Passo Interativo para Configurar Juntos */}
            {activeGuide && (
                <div className="p-6 bg-gradient-to-br from-emerald-50 via-teal-50 to-white rounded-3xl border border-emerald-200/80 shadow-sm space-y-4 animate-in fade-in duration-300">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-emerald-950 uppercase tracking-wide flex items-center gap-2">
                            <ShieldCheck size={18} className="text-[#00A868]" /> 
                            Guia Rápido: Como Obter suas Credenciais no PagBank
                        </h3>
                        <a 
                            href="https://pagbank.uol.com.br/" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:underline"
                        >
                            Acessar Portal PagBank <ExternalLink size={12} />
                        </a>
                    </div>
                    
                    <div className="grid md:grid-cols-3 gap-4 pt-2">
                        <div className="bg-white/90 backdrop-blur p-4 rounded-2xl border border-emerald-100 space-y-2">
                            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">1</span>
                            <h4 className="text-xs font-black text-neutral-800">Crie ou Acesse sua Conta</h4>
                            <p className="text-xs text-neutral-600 leading-relaxed">
                                Acesse o site do PagBank como pessoa física ou jurídica (CNPJ da loja). Confirme seus dados cadastrais.
                            </p>
                        </div>
                        <div className="bg-white/90 backdrop-blur p-4 rounded-2xl border border-emerald-100 space-y-2">
                            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">2</span>
                            <h4 className="text-xs font-black text-neutral-800">Acesse 'Venda Online' / 'Integrações'</h4>
                            <p className="text-xs text-neutral-600 leading-relaxed">
                                No menu lateral, clique em <strong>Vendas Online</strong> &gt; <strong>Integrações</strong> &gt; <strong>Gerar Token</strong>.
                            </p>
                        </div>
                        <div className="bg-white/90 backdrop-blur p-4 rounded-2xl border border-emerald-100 space-y-2">
                            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center">3</span>
                            <h4 className="text-xs font-black text-neutral-800">Copie o Token e Cole Aqui</h4>
                            <p className="text-xs text-neutral-600 leading-relaxed">
                                Copie o token de 32 caracteres e o e-mail cadastrado na conta PagBank e salve logo abaixo.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Formulário de Configuração */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Credenciais da Conta */}
                <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
                        <Key size={18} className="text-[#00A868]" />
                        <h3 className="text-sm font-black text-neutral-900 uppercase tracking-wider">Conta & Chaves PagBank</h3>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-neutral-700 ml-1">E-mail da Conta PagBank</label>
                        <div className="relative">
                            <Mail size={16} className="absolute left-3.5 top-3.5 text-neutral-400" />
                            <input 
                                type="email"
                                disabled={!isEditing}
                                value={settings.account_email || ''}
                                onChange={(e) => setSettings({ ...settings, account_email: e.target.value })}
                                placeholder="exemplo@limaozinhokids.com.br"
                                className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#00A868] disabled:opacity-60"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-neutral-700 ml-1">Token de Acesso PagBank (Produção / Sandbox)</label>
                        <div className="relative">
                            <Key size={16} className="absolute left-3.5 top-3.5 text-neutral-400" />
                            <input 
                                type="password"
                                disabled={!isEditing}
                                value={settings.api_token || ''}
                                onChange={(e) => setSettings({ ...settings, api_token: e.target.value })}
                                placeholder="Cole seu Token gerado no PagBank"
                                className="w-full pl-10 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-2xl text-xs font-mono font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#00A868] disabled:opacity-60"
                            />
                        </div>
                        <p className="text-[10px] text-neutral-400">Nunca compartilhe este token publicamente. Ele é armazenado com criptografia.</p>
                    </div>

                    <div className="pt-2">
                        <label className="flex items-center gap-3 p-4 bg-neutral-50 rounded-2xl border border-neutral-200 cursor-pointer hover:bg-neutral-100 transition-colors">
                            <input 
                                type="checkbox"
                                disabled={!isEditing}
                                checked={settings.sandbox}
                                onChange={(e) => setSettings({ ...settings, sandbox: e.target.checked })}
                                className="w-5 h-5 rounded border-neutral-300 text-[#00A868] focus:ring-[#00A868]"
                            />
                            <div>
                                <p className="text-xs font-bold text-neutral-900">Modo de Testes (Sandbox)</p>
                                <p className="text-[10px] text-neutral-500">Marque apenas se estiver usando credenciais do ambiente de testes do PagBank.</p>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Formas de Pagamento Aceitas */}
                <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b border-neutral-100">
                        <CreditCard size={18} className="text-[#00A868]" />
                        <h3 className="text-sm font-black text-neutral-900 uppercase tracking-wider">Formas de Pagamento Aceitas</h3>
                    </div>

                    <div className="space-y-3">
                        <label className="flex items-center justify-between p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 cursor-pointer">
                            <div className="flex items-center gap-3">
                                <span className="text-xl">⚡</span>
                                <div>
                                    <p className="text-xs font-bold text-neutral-900">Pix Instantâneo (QR Code & Copia e Cola)</p>
                                    <p className="text-[10px] text-emerald-800">Aprovação imediata e menor taxa de intermediação</p>
                                </div>
                            </div>
                            <input 
                                type="checkbox"
                                disabled={!isEditing}
                                checked={settings.accept_pix}
                                onChange={(e) => setSettings({ ...settings, accept_pix: e.target.checked })}
                                className="w-5 h-5 rounded border-emerald-300 text-[#00A868] focus:ring-[#00A868]"
                            />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-neutral-50 rounded-2xl border border-neutral-200 cursor-pointer">
                            <div className="flex items-center gap-3">
                                <span className="text-xl">💳</span>
                                <div>
                                    <p className="text-xs font-bold text-neutral-900">Cartão de Crédito</p>
                                    <p className="text-[10px] text-neutral-500">Parcelamento em até 12x via PagBank</p>
                                </div>
                            </div>
                            <input 
                                type="checkbox"
                                disabled={!isEditing}
                                checked={settings.accept_credit_card}
                                onChange={(e) => setSettings({ ...settings, accept_credit_card: e.target.checked })}
                                className="w-5 h-5 rounded border-neutral-300 text-[#00A868] focus:ring-[#00A868]"
                            />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-neutral-50 rounded-2xl border border-neutral-200 cursor-pointer">
                            <div className="flex items-center gap-3">
                                <span className="text-xl">🏦</span>
                                <div>
                                    <p className="text-xs font-bold text-neutral-900">Cartão de Débito Virtual / Transferência</p>
                                    <p className="text-[10px] text-neutral-500">Débito automático e cartão de débito aceito</p>
                                </div>
                            </div>
                            <input 
                                type="checkbox"
                                disabled={!isEditing}
                                checked={settings.accept_debit_card}
                                onChange={(e) => setSettings({ ...settings, accept_debit_card: e.target.checked })}
                                className="w-5 h-5 rounded border-neutral-300 text-[#00A868] focus:ring-[#00A868]"
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-700 ml-1">Máximo de Parcelas</label>
                            <select 
                                disabled={!isEditing}
                                value={settings.installments_max}
                                onChange={(e) => setSettings({ ...settings, installments_max: Number(e.target.value) })}
                                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-60"
                            >
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => (
                                    <option key={n} value={n}>{n}x</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-neutral-700 ml-1">Status do Checkout</label>
                            <select 
                                disabled={!isEditing}
                                value={settings.is_active ? 'active' : 'inactive'}
                                onChange={(e) => setSettings({ ...settings, is_active: e.target.value === 'active' })}
                                className="w-full p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none disabled:opacity-60"
                            >
                                <option value="active">Ativo no Catálogo</option>
                                <option value="inactive">Desativado</option>
                            </select>
                        </div>
                    </div>

                    {/* Nota da Regra de Parcelamento */}
                    <div className="mt-3 p-3 bg-neutral-50 rounded-2xl border border-neutral-200/80 text-xs text-neutral-600 flex items-start gap-2.5">
                        <ShieldCheck size={18} className="text-[#00A868] shrink-0 mt-0.5" />
                        <div>
                            <span className="font-bold text-neutral-900 block">Política de Parcelamento Limãozinho Kids:</span>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-500">
                                • <strong>A partir de R$ 100,00:</strong> parcelamento em <strong>até 2x sem juros</strong> (taxas absorvidas pela loja).<br />
                                • <strong>Acima de 2x (3x a {settings.installments_max}x)</strong> ou compras abaixo de R$ 100: juros calculados pelo PagBank e repassados ao comprador.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Botão de Salvar */}
            {isEditing && (
                <div className="flex justify-end pt-4">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-[#00A868] text-white px-8 py-3.5 rounded-2xl hover:bg-[#008f58] shadow-lg shadow-emerald-200 font-black uppercase text-xs tracking-wider transition-all active:scale-95 disabled:opacity-50"
                    >
                        {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                        Salvar Configurações PagBank
                    </button>
                </div>
            )}
        </div>
    );
}
