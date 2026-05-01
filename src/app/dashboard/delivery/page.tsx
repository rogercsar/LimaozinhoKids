'use client';
import { useState } from 'react';
import { Truck, CheckCircle, Clock, MapPin, Phone, Car, Pencil } from 'lucide-react';
import { useDelivery } from '@/components/providers/DeliveryProvider';
import { DeliveryFormModal, DeliveryFormData } from '@/components/delivery/DeliveryFormModal';

export default function DeliveryPage() {
    const { deliveries, addDelivery, updateStatus, updateDelivery } = useDelivery();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [initialFormData, setInitialFormData] = useState<Partial<DeliveryFormData>>();

    const handleCreateClick = () => {
        setEditingId(null);
        setInitialFormData(undefined);
        setIsFormOpen(true);
    };

    const handleEditClick = (delivery: any) => {
        setEditingId(delivery.id);
        setInitialFormData({
            customer: (delivery.customers as any)?.name || 'Cliente',
            address: delivery.address,
            items: delivery.notes || '',
            driverName: delivery.driver_name || '',
            driverPhone: delivery.driver_phone || '',
            driverPlate: delivery.driver_plate || '',
            deliveryFee: delivery.delivery_fee || 0
        });
        setIsFormOpen(true);
    };

    const handleSubmit = (data: DeliveryFormData, addToTotal: boolean) => {
        const mappedData: any = {
            address: data.address,
            notes: data.items,
            driver_name: data.driverName,
            driver_phone: data.driverPhone,
            driver_plate: data.driverPlate,
            delivery_fee: data.deliveryFee,
        };

        if (editingId) {
            updateDelivery(editingId, mappedData);
        } else {
            // Se for criar avulso, não temos o customer_id fácil aqui, então o nome vai pro notes temporariamente
            if (data.customer && !mappedData.notes?.includes(data.customer)) {
                 mappedData.notes = `Cliente: ${data.customer} | ` + mappedData.notes;
            }
            addDelivery(mappedData);
        }
        setIsFormOpen(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Delivery</h1>
                    <p className="text-neutral-500">Gestão de entregas e pedidos online.</p>
                </div>
                <button
                    onClick={handleCreateClick}
                    className="bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 flex items-center gap-2"
                >
                    <div className="w-5 h-5 flex items-center justify-center font-bold text-lg">+</div>
                    Nova Entrega
                </button>
            </div>

            <DeliveryFormModal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSubmit={handleSubmit}
                initialData={initialFormData}
                isEditing={!!editingId}
            />

            <div className="grid gap-4">
                {deliveries.map(d => (
                    <div key={d.id} className="bg-white p-5 rounded-xl border border-neutral-200 flex flex-col gap-4 shadow-sm hover:shadow-md transition-all">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-full mt-1 ${d.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                    d.status === 'shipping' ? 'bg-blue-100 text-blue-700' :
                                        'bg-green-100 text-green-700'
                                    }`}>
                                    <Truck size={24} />
                                </div>
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-lg text-neutral-900">{(d as any).customers?.name || 'Cliente'}</h3>
                                        <span className={`text-xs px-2 py-0.5 rounded-full uppercase tracking-wide font-bold ${d.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' :
                                            d.status === 'shipping' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                                                'bg-green-50 text-green-700 border border-green-200'
                                            }`}>
                                            {d.status === 'pending' ? 'Pendente' : d.status === 'shipping' ? 'Em Rota' : 'Entregue'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-neutral-500 flex items-center gap-1.5">
                                        <MapPin size={14} className="text-neutral-400" /> {d.address}
                                    </p>
                                    <p className="text-sm text-neutral-600 bg-neutral-50 inline-block px-2 py-1 rounded border border-neutral-100">
                                        📦 {d.notes}
                                    </p>
                                    {d.delivery_fee ? (
                                        <p className="text-xs text-blue-600 font-medium">
                                            + R$ {d.delivery_fee.toFixed(2)} Taxa
                                        </p>
                                    ) : null}
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                                <button
                                    onClick={() => handleEditClick(d)}
                                    className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
                                    title="Editar Entrega"
                                >
                                    <Pencil size={18} />
                                </button>
                                <div className="flex items-start gap-8 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
                                    <div className="space-y-1">
                                        <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Entregador</p>
                                        <div className="text-sm font-medium text-neutral-800">
                                            {d.driver_name || 'Não atribuído'}
                                        </div>
                                        {d.driver_phone && (
                                            <div className="text-xs text-neutral-500 flex items-center gap-1">
                                                <Phone size={10} /> {d.driver_phone}
                                            </div>
                                        )}
                                    </div>
                                    {(d.driver_plate) && (
                                        <div className="space-y-1">
                                            <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Veículo</p>
                                            <div className="text-sm font-medium text-neutral-800 flex items-center gap-1">
                                                <Car size={14} /> {d.driver_plate}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 mt-2">
                            <div className="flex gap-6 text-xs text-neutral-500">
                                <div className="flex items-center gap-1.5">
                                    <Clock size={14} className="text-neutral-400" />
                                    <span>Criado: <strong>{new Date(d.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</strong></span>
                                </div>
                                {d.departure_time && (
                                    <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                                        <Truck size={14} />
                                        <span>Saiu às: <strong>{new Date(d.departure_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</strong></span>
                                    </div>
                                )}
                                {d.delivered_at && (
                                    <div className="flex items-center gap-1.5 text-green-600 bg-green-50 px-2 py-0.5 rounded">
                                        <CheckCircle size={14} />
                                        <span>Entregue às: <strong>{new Date(d.delivered_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</strong></span>
                                    </div>
                                )}
                            </div>

                            {d.status !== 'delivered' && (
                                <button
                                    onClick={() => updateStatus(d.id)}
                                    className={`px-5 py-2 rounded-lg text-sm font-medium text-white shadow-sm transition-all hover:scale-105 active:scale-95 ${d.status === 'pending'
                                            ? 'bg-neutral-900 hover:bg-neutral-800'
                                            : 'bg-green-600 hover:bg-green-700'
                                        }`}
                                >
                                    {d.status === 'pending' ? 'Iniciar Entrega' : 'Confirmar Entrega'}
                                </button>
                            )}
                            {d.status === 'delivered' && (
                                <div className="text-green-600 flex items-center gap-1.5 text-sm font-medium px-4 py-2 bg-green-50 rounded-full border border-green-100">
                                    <CheckCircle size={16} /> Entregue com sucesso
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
