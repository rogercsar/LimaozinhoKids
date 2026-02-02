'use client';
import { useState, useEffect } from 'react';
import { Phone, Car, DollarSign } from 'lucide-react';

export interface DeliveryFormData {
    customer: string;
    address: string;
    items: string;
    driverName: string;
    driverPhone: string;
    driverPlate: string;
    deliveryFee: number;
}

interface DeliveryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: DeliveryFormData, addToTotal: boolean) => void;
    initialData?: Partial<DeliveryFormData>;
    isEditing?: boolean;
}

export function DeliveryFormModal({ isOpen, onClose, onSubmit, initialData, isEditing = false }: DeliveryFormModalProps) {
    const [formData, setFormData] = useState<DeliveryFormData>({
        customer: '',
        address: '',
        items: '',
        driverName: '',
        driverPhone: '',
        driverPlate: '',
        deliveryFee: 0
    });

    const [addToTotal, setAddToTotal] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(prev => ({ ...prev, ...initialData }));
        } else {
            // Reset form when opening fresh
            setFormData({
                customer: '',
                address: '',
                items: '',
                driverName: '',
                driverPhone: '',
                driverPlate: '',
                deliveryFee: 0
            });
            setAddToTotal(false);
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData, addToTotal);
        if (!isEditing) {
            setFormData({
                customer: '',
                address: '',
                items: '',
                driverName: '',
                driverPhone: '',
                driverPlate: '',
                deliveryFee: 0
            });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white p-8 rounded-xl border border-neutral-200 shadow-2xl w-full max-w-2xl animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-2xl text-neutral-900">{isEditing ? 'Editar Entrega' : 'Nova Entrega'}</h3>
                    <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600">
                        <span className="text-2xl font-light">×</span>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-6">

                    <div className="space-y-4">
                        <h4 className="font-medium text-neutral-900 border-b pb-2">Informações do Pedido</h4>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-neutral-700">Cliente</label>
                                <input
                                    required
                                    placeholder="Nome do Cliente"
                                    className="w-full p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                    value={formData.customer}
                                    onChange={e => setFormData({ ...formData, customer: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-neutral-700">Itens</label>
                                <input
                                    required
                                    placeholder="Ex: 2x Camisas"
                                    className="w-full p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                    value={formData.items}
                                    onChange={e => setFormData({ ...formData, items: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1 md:col-span-2">
                                <label className="text-sm font-medium text-neutral-700">Endereço</label>
                                <input
                                    required
                                    placeholder="Endereço Completo"
                                    className="w-full p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="font-medium text-neutral-900 border-b pb-2">Informações do Entregador & Taxas</h4>
                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-neutral-700">Entregador</label>
                                <input
                                    placeholder="Nome"
                                    className="w-full p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                    value={formData.driverName}
                                    onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-neutral-700">Telefone</label>
                                <input
                                    placeholder="(00) 00000-0000"
                                    className="w-full p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                    value={formData.driverPhone}
                                    onChange={e => setFormData({ ...formData, driverPhone: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-neutral-700">Placa</label>
                                <input
                                    placeholder="ABC-1234"
                                    className="w-full p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                    value={formData.driverPlate}
                                    onChange={e => setFormData({ ...formData, driverPlate: e.target.value })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-neutral-700">Valor da Entrega (R$)</label>
                                <div className="relative">
                                    <DollarSign size={16} className="absolute left-3 top-3 text-neutral-400" />
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        step="0.01"
                                        className="w-full pl-9 p-2.5 border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-900 focus:border-transparent outline-none transition-all"
                                        value={formData.deliveryFee || ''}
                                        onChange={e => setFormData({ ...formData, deliveryFee: parseFloat(e.target.value) || 0 })}
                                    />
                                </div>
                            </div>
                            {!isEditing && (
                                <div className="space-y-1 md:col-span-2 flex items-center pt-6">
                                    <label className="flex items-center gap-2 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            className="w-5 h-5 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                                            checked={addToTotal}
                                            onChange={e => setAddToTotal(e.target.checked)}
                                        />
                                        <span className="text-sm font-medium text-neutral-700">Adicionar valor da entrega ao total (Cobrar do cliente)</span>
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onClick={onClose} className="px-6 py-2.5 text-neutral-600 hover:bg-neutral-100 rounded-lg font-medium transition-colors">Cancelar</button>
                        <button type="submit" className="px-6 py-2.5 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 font-medium shadow-lg shadow-neutral-900/20 transition-all hover:scale-[1.02]">
                            {isEditing ? 'Salvar Alterações' : 'Salvar Entrega'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
