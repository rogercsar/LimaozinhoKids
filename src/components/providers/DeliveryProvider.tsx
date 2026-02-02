'use client';
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export interface DeliveryItem {
    id: number;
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
    addDelivery: (delivery: Omit<DeliveryItem, 'id' | 'time' | 'status' | 'departureTime'>) => void;
    updateDelivery: (id: number, updates: Partial<DeliveryItem>) => void;
    updateStatus: (id: number) => void;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export function DeliveryProvider({ children }: { children: ReactNode }) {
    const [deliveries, setDeliveries] = useState<DeliveryItem[]>([
        { id: 1, customer: 'Maria Silva', address: 'Rua A, 123', status: 'pending', items: '2x Vestido', time: '14:00', deliveryFee: 10.00 },
        { id: 2, customer: 'João Souza', address: 'Av B, 456', status: 'shipping', items: '1x Camisa', time: '15:30', deliveryFee: 5.00 },
        { id: 3, customer: 'Ana Clara', address: 'Rua C, 789', status: 'delivered', items: '3x Acessório', time: '10:00' },
    ]);

    const addDelivery = (data: Omit<DeliveryItem, 'id' | 'time' | 'status' | 'departureTime'>) => {
        const newDelivery: DeliveryItem = {
            id: Date.now(),
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            status: 'pending',
            departureTime: null,
            ...data
        };
        setDeliveries(prev => [newDelivery, ...prev]);
    };

    const updateDelivery = (id: number, updates: Partial<DeliveryItem>) => {
        setDeliveries(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
    };

    const updateStatus = (id: number) => {
        setDeliveries(prev => prev.map(d => {
            if (d.id === id) {
                const nextStatus = d.status === 'pending' ? 'shipping' : 'delivered'; // Cycle: Pending -> Shipping -> Delivered -> Delivered

                // Set departure time if moving to shipping
                let departureTime = d.departureTime;
                if (d.status === 'pending' && nextStatus === 'shipping') {
                    departureTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
                }

                return {
                    ...d,
                    status: d.status === 'delivered' ? 'delivered' : nextStatus,
                    departureTime
                };
            }
            return d;
        }));
    };

    return (
        <DeliveryContext.Provider value={{ deliveries, addDelivery, updateStatus, updateDelivery }}>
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
