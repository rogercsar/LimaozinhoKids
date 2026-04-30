import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface DeliveryItem {
    id: string;
    customer: string;
    address: string;
    status: 'pending' | 'shipping' | 'delivered';
    items: string;
    time: string;
    driverName?: string;
    driverPhone?: string;
    driverPlate?: string;
    departureTime?: string | null;
    deliveryFee?: number;
}

interface DeliveryContextType {
    deliveries: DeliveryItem[];
    loading: boolean;
    addDelivery: (delivery: Omit<DeliveryItem, 'id' | 'time' | 'status' | 'departureTime'>) => Promise<void>;
    updateDelivery: (id: string, updates: Partial<DeliveryItem>) => Promise<void>;
    updateStatus: (id: string) => Promise<void>;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export function DeliveryProvider({ children }: { children: ReactNode }) {
    const [deliveries, setDeliveries] = useState<DeliveryItem[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDeliveries = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('deliveries')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            if (data) setDeliveries(data);
        } catch (error) {
            console.error('Error fetching deliveries:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeliveries();
    }, []);

    const addDelivery = async (data: Omit<DeliveryItem, 'id' | 'time' | 'status' | 'departureTime'>) => {
        try {
            const { data: newDelivery, error } = await supabase
                .from('deliveries')
                .insert([{
                    ...data,
                    status: 'pending',
                    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                }])
                .select()
                .single();

            if (error) throw error;
            if (newDelivery) setDeliveries(prev => [newDelivery, ...prev]);
        } catch (error) {
            console.error('Error adding delivery:', error);
        }
    };

    const updateDelivery = async (id: string, updates: Partial<DeliveryItem>) => {
        try {
            const { error } = await supabase
                .from('deliveries')
                .update(updates)
                .eq('id', id);

            if (error) throw error;
            setDeliveries(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
        } catch (error) {
            console.error('Error updating delivery:', error);
        }
    };

    const updateStatus = async (id: string) => {
        const d = deliveries.find(item => item.id === id);
        if (!d) return;

        const nextStatus = d.status === 'pending' ? 'shipping' : 'delivered';
        if (d.status === 'delivered') return;

        let departureTime = d.departureTime;
        if (d.status === 'pending' && nextStatus === 'shipping') {
            departureTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        }

        await updateDelivery(id, { status: nextStatus, departureTime });
    };

    return (
        <DeliveryContext.Provider value={{ deliveries, loading, addDelivery, updateStatus, updateDelivery }}>
            {children}
        </DeliveryContext.Provider>
    );
}


export function useDelivery() {
    const context = useContext(DeliveryContext);
    if (context === undefined) {
        throw new Error('useDelivery must be used within a DeliveryProvider');
    }
    return context;
}
