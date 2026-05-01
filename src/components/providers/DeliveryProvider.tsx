import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface DeliveryItem {
    id: string;
    sale_id?: string;
    customer_id?: string;
    address: string;
    status: 'pending' | 'shipping' | 'delivered';
    notes?: string; // We'll use this for items
    created_at: string;
    driver_name?: string;
    driver_phone?: string;
    driver_plate?: string;
    departure_time?: string | null;
    delivered_at?: string | null;
    delivery_fee?: number;
    estimated_time?: string;
}

interface DeliveryContextType {
    deliveries: DeliveryItem[];
    loading: boolean;
    addDelivery: (delivery: Omit<DeliveryItem, 'id' | 'created_at' | 'status' | 'departure_time' | 'delivered_at'>) => Promise<any>;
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
                .select('*, customers(name)')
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

    const addDelivery = async (data: Omit<DeliveryItem, 'id' | 'created_at' | 'status' | 'departure_time' | 'delivered_at'>) => {
        try {
            const { data: newDelivery, error } = await supabase
                .from('deliveries')
                .insert([{
                    ...data,
                    status: 'pending'
                }])
                .select()
                .single();

            if (error) throw error;
            if (newDelivery) {
                setDeliveries(prev => [newDelivery, ...prev]);
                return newDelivery;
            }
        } catch (error) {
            console.error('Error adding delivery:', error);
            throw error;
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

        const updates: Partial<DeliveryItem> = { status: nextStatus };
        
        if (d.status === 'pending' && nextStatus === 'shipping') {
            updates.departure_time = new Date().toISOString();
        } else if (nextStatus === 'delivered') {
            updates.delivered_at = new Date().toISOString();
        }

        await updateDelivery(id, updates);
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
