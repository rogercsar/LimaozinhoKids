'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, UserPlus, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function CustomersPage() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        // Mock fetch for now, replace with Supabase select
        setCustomers([
            { id: '1', name: 'Maria Silva', phone: '11999999999', whatsapp: true, address: 'Rua A, 123' },
            { id: '2', name: 'João Souza', phone: '11888888888', whatsapp: true, address: 'Av B, 456' },
        ]);
        setLoading(false);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Clientes</h1>
                    <p className="text-neutral-500">Gestão de relacionamento e histórico.</p>
                </div>
                <Link
                    href="/dashboard/customers/new"
                    className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800"
                >
                    <UserPlus size={20} />
                    Novo Cliente
                </Link>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 overflow-hidden">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Contato</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Endereço</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {customers.map(c => (
                                <tr key={c.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">{c.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500 flex items-center gap-2">
                                        <Phone size={14} /> {c.phone}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{c.address}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button className="text-blue-600 hover:text-blue-900">Editar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {customers.map(c => (
                        <div key={c.id} className="p-4 space-y-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-neutral-900">{c.name}</h3>
                                    <p className="text-sm text-neutral-500 flex items-center gap-1 mt-1">
                                        <Phone size={14} /> {c.phone}
                                    </p>
                                </div>
                                <button className="text-blue-600 font-medium text-sm">Editar</button>
                            </div>
                            <div className="text-sm text-neutral-600 flex items-center gap-1">
                                <MapPin size={14} /> {c.address}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
