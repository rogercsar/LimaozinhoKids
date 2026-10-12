import { useState } from 'react';
import { 
    Landmark, 
    Plus, 
    ArrowRightLeft, 
    Wallet, 
    CreditCard, 
    Building, 
    PiggyBank, 
    MoreVertical, 
    Pencil, 
    Trash2, 
    CheckCircle2, 
    X, 
    Sparkles,
    AlertCircle
} from 'lucide-react';
import { useFinance, BankAccount } from '@/components/providers/FinanceProvider';
import { useFeedback } from '@/components/ui/FeedbackModal';
import { TransferModal } from './TransferModal';

const accountTypeLabels: Record<BankAccount['type'], { label: string; icon: any; color: string }> = {
    checking: { label: 'Conta Corrente', icon: Building, color: 'bg-blue-50 text-blue-700 border-blue-200' },
    cash: { label: 'Caixa Físico / Dinheiro', icon: Wallet, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    digital_wallet: { label: 'Carteira Digital / Gateway', icon: CreditCard, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    savings: { label: 'Poupança / Investimento', icon: PiggyBank, color: 'bg-amber-50 text-amber-700 border-amber-200' }
};

export function BankAccountsTab() {
    const { 
        bankAccounts, 
        getAccountBalance, 
        getTotalBalance, 
        addBankAccount, 
        updateBankAccount, 
        deleteBankAccount,
        missingTables
    } = useFinance();
    const { confirm, toast } = useFeedback();

    const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);

    // Form state for account modal
    const [formData, setFormData] = useState<{
        name: string;
        type: BankAccount['type'];
        bank_name: string;
        agency: string;
        account_number: string;
        initial_balance: string;
        color: string;
        is_active: boolean;
    }>({
        name: '',
        type: 'checking',
        bank_name: '',
        agency: '',
        account_number: '',
        initial_balance: '0',
        color: '#65B32E',
        is_active: true
    });

    const openCreateModal = () => {
        setEditingAccount(null);
        setFormData({
            name: '',
            type: 'checking',
            bank_name: '',
            agency: '',
            account_number: '',
            initial_balance: '0',
            color: '#65B32E',
            is_active: true
        });
        setIsAccountModalOpen(true);
    };

    const openEditModal = (account: BankAccount) => {
        setEditingAccount(account);
        setFormData({
            name: account.name,
            type: account.type,
            bank_name: account.bank_name || '',
            agency: account.agency || '',
            account_number: account.account_number || '',
            initial_balance: account.initial_balance?.toString() || '0',
            color: account.color || '#65B32E',
            is_active: account.is_active
        });
        setIsAccountModalOpen(true);
    };

    const handleDeleteAccount = async (account: BankAccount) => {
        const ok = await confirm({
            title: 'Excluir Conta Bancária',
            message: `Tem certeza que deseja excluir "${account.name}"? As transações vinculadas a esta conta permanecerão no histórico.`,
            confirmText: 'Excluir Conta',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (ok) {
            await deleteBankAccount(account.id);
        }
    };

    const handleSaveAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            toast.warning('Informe o nome da conta.');
            return;
        }

        const payload = {
            name: formData.name.trim(),
            type: formData.type,
            bank_name: formData.bank_name.trim() || undefined,
            agency: formData.agency.trim() || undefined,
            account_number: formData.account_number.trim() || undefined,
            initial_balance: Number(formData.initial_balance || 0),
            color: formData.color,
            is_active: formData.is_active
        };

        if (editingAccount) {
            await updateBankAccount(editingAccount.id, payload);
        } else {
            await addBankAccount(payload);
        }

        setIsAccountModalOpen(false);
    };

    // Calculate summaries
    const totalConsolidated = getTotalBalance();
    const cashTotal = bankAccounts
        .filter(a => a.type === 'cash')
        .reduce((sum, a) => sum + getAccountBalance(a.id), 0);
    const bankTotal = bankAccounts
        .filter(a => a.type !== 'cash')
        .reduce((sum, a) => sum + getAccountBalance(a.id), 0);

    return (
        <div className="space-y-6">
            {/* Missing Tables Notice */}
            {missingTables && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-800 text-xs">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
                    <div>
                        <p className="font-bold text-sm text-amber-900 mb-0.5">Tabela de contas ainda não criada no banco Supabase</p>
                        <p>
                            Execute a migration <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-amber-900">0019_financial_enhancements.sql</code> no SQL Editor do seu Supabase para ativar totalmente o módulo no banco em nuvem.
                        </p>
                    </div>
                </div>
            )}

            {/* Top Summaries & Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">Saldo Consolidado Geral</p>
                        <p className={`text-2xl font-black tracking-tight mt-1 ${totalConsolidated >= 0 ? 'text-neutral-900' : 'text-rose-600'}`}>
                            R$ {totalConsolidated.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <span className="text-[11px] text-neutral-400 mt-1 block">Soma de todas as contas ativas</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Landmark size={24} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">Bancos & Gateways</p>
                        <p className="text-2xl font-black tracking-tight text-neutral-900 mt-1">
                            R$ {bankTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <span className="text-[11px] text-neutral-400 mt-1 block">Contas correntes e digitais</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Building size={24} />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">Caixa Físico (Gaveta / Loja)</p>
                        <p className="text-2xl font-black tracking-tight text-neutral-900 mt-1">
                            R$ {cashTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <span className="text-[11px] text-neutral-400 mt-1 block">Dinheiro em espécie disponível</span>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Wallet size={24} />
                    </div>
                </div>
            </div>

            {/* Actions Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                <div>
                    <h2 className="text-lg font-black text-neutral-900 tracking-tight">Contas Bancárias & Caixas</h2>
                    <p className="text-xs text-neutral-500">Gerencie todas as carteiras, contas correntes e gavetas da sua loja</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsTransferModalOpen(true)}
                        disabled={bankAccounts.length < 2}
                        className="px-4 py-2.5 text-xs font-bold text-neutral-700 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-xl transition-all shadow-sm flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ArrowRightLeft size={16} className="text-blue-600" />
                        Transferir Saldo
                    </button>
                    <button
                        onClick={openCreateModal}
                        className="px-4 py-2.5 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-all shadow-sm flex items-center gap-2"
                    >
                        <Plus size={16} />
                        Nova Conta
                    </button>
                </div>
            </div>

            {/* Accounts Grid */}
            {bankAccounts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center shadow-sm">
                    <div className="w-16 h-16 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto mb-4">
                        <Landmark size={28} />
                    </div>
                    <h3 className="text-base font-bold text-neutral-900 mb-1">Nenhuma conta cadastrada</h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-6">
                        Cadastre contas como "Caixa da Loja", "Banco Inter", "Itaú" ou "PagBank" para controlar entradas, saídas e saldos exatos.
                    </p>
                    <button
                        onClick={openCreateModal}
                        className="px-4 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors inline-flex items-center gap-2"
                    >
                        <Plus size={16} /> Cadastrar Primeira Conta
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {bankAccounts.map((account) => {
                        const balance = getAccountBalance(account.id);
                        const typeInfo = accountTypeLabels[account.type] || accountTypeLabels.checking;
                        const TypeIcon = typeInfo.icon;

                        return (
                            <div 
                                key={account.id} 
                                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden group"
                            >
                                <div 
                                    className="absolute top-0 left-0 right-0 h-1.5"
                                    style={{ backgroundColor: account.color || '#65B32E' }}
                                />

                                <div>
                                    <div className="flex items-start justify-between gap-3 mb-3">
                                        <div className="flex items-center gap-3">
                                            <div 
                                                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shadow-sm"
                                                style={{ backgroundColor: account.color || '#65B32E' }}
                                            >
                                                <TypeIcon size={20} />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-black text-neutral-900 leading-tight">
                                                    {account.name}
                                                </h3>
                                                <p className="text-xs text-neutral-500">
                                                    {account.bank_name || typeInfo.label}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openEditModal(account)}
                                                className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                                                title="Editar conta"
                                            >
                                                <Pencil size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteAccount(account)}
                                                className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                title="Excluir conta"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Account Details if exists */}
                                    {(account.agency || account.account_number) && (
                                        <div className="bg-neutral-50 rounded-xl px-3 py-2 text-[11px] text-neutral-600 flex items-center gap-3 mb-4">
                                            {account.agency && <span>Ag: <b>{account.agency}</b></span>}
                                            {account.account_number && <span>CC: <b>{account.account_number}</b></span>}
                                        </div>
                                    )}

                                    {/* Type badge */}
                                    <div className="mb-4">
                                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${typeInfo.color}`}>
                                            <TypeIcon size={12} />
                                            {typeInfo.label}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-neutral-100 flex items-end justify-between">
                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Saldo Atual</p>
                                        <p className={`text-xl font-black tracking-tight ${balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                    <div className="text-right text-[11px] text-neutral-400">
                                        Saldo Inicial: R$ {Number(account.initial_balance || 0).toFixed(2)}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal de Criação / Edição de Conta */}
            {isAccountModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsAccountModalOpen(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/70">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
                                    <Landmark size={18} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-neutral-900 leading-tight">
                                        {editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária / Caixa'}
                                    </h3>
                                    <p className="text-xs text-neutral-500">Configure os dados da conta ou carteira</p>
                                </div>
                            </div>
                            <button onClick={() => setIsAccountModalOpen(false)} className="text-neutral-400 hover:text-neutral-600 p-1.5 rounded-lg hover:bg-neutral-100 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveAccount} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Nome da Conta *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ex: Caixa Gaveta, Banco Inter, Itaú Loja"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Tipo de Conta *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as BankAccount['type'] })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                    >
                                        <option value="checking">Conta Corrente</option>
                                        <option value="cash">Caixa Físico (Dinheiro)</option>
                                        <option value="digital_wallet">Carteira Digital</option>
                                        <option value="savings">Investimento / Poupança</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Instituição / Banco</label>
                                    <input
                                        type="text"
                                        placeholder="Ex: Inter, Itaú, PagBank"
                                        value={formData.bank_name}
                                        onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                    >
                                    </input>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Agência (Opcional)</label>
                                    <input
                                        type="text"
                                        placeholder="0001"
                                        value={formData.agency}
                                        onChange={(e) => setFormData({ ...formData, agency: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Nº Conta (Opcional)</label>
                                    <input
                                        type="text"
                                        placeholder="12345-6"
                                        value={formData.account_number}
                                        onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Saldo Inicial (R$)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.initial_balance}
                                        onChange={(e) => setFormData({ ...formData, initial_balance: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm font-semibold"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Cor do Cartão</label>
                                    <div className="flex items-center gap-2 h-10">
                                        <input
                                            type="color"
                                            value={formData.color}
                                            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                            className="w-10 h-10 rounded-xl border border-neutral-200 cursor-pointer p-0.5 bg-white"
                                        />
                                        <span className="text-xs font-mono text-neutral-600 uppercase">{formData.color}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-neutral-100 flex justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setIsAccountModalOpen(false)}
                                    className="px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors shadow-sm"
                                >
                                    {editingAccount ? 'Salvar Alterações' : 'Criar Conta'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Transferência */}
            <TransferModal
                isOpen={isTransferModalOpen}
                onClose={() => setIsTransferModalOpen(false)}
            />
        </div>
    );
}
