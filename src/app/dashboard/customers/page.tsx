'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, UserPlus, Phone, MapPin, Mail, MessageCircle } from 'lucide-react';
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
            { id: '1', name: 'Maria Silva', phone: '11999999999', email: 'maria@example.com', whatsapp: true, address: 'Rua A, 123' },
            { id: '2', name: 'João Souza', phone: '11888888888', email: 'joao@example.com', whatsapp: true, address: 'Av B, 456' },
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
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col">
                                                {c.phone && <span className="text-sm font-medium text-neutral-900">{c.phone}</span>}
                                                {c.email && <span className="text-xs text-neutral-500">{c.email}</span>}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {c.phone && (
                                                    <a href={`tel:${c.phone}`} title="Ligar" className="p-1.5 bg-neutral-100 text-neutral-600 rounded-md hover:bg-neutral-200 transition-colors">
                                                        <Phone size={14} />
                                                    </a>
                                                )}
                                                {c.whatsapp && c.phone && (
                                                    <a href={`https://wa.me/55${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" title="WhatsApp" className="p-1.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors">
                                                        <MessageCircle size={14} />
                                                    </a>
                                                )}
                                                {c.email && (
                                                    <a href={`mailto:${c.email}`} title="Email" className="p-1.5 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors">
                                                        <Mail size={14} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{c.address}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-lg transition-colors">Editar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {customers.map(c => (
                        <div key={c.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-neutral-900">{c.name}</h3>
                                    {c.email && <p className="text-xs text-neutral-500 mt-0.5">{c.email}</p>}
                                    {c.phone && <p className="text-sm font-medium text-neutral-700 mt-1">{c.phone}</p>}
                                </div>
                                <button className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-lg font-medium text-xs transition-colors">Editar</button>
                            </div>
                            
                            {c.address && (
                                <div className="text-xs text-neutral-600 flex items-center gap-1.5 bg-neutral-50 p-2 rounded-lg">
                                    <MapPin size={14} className="shrink-0" /> <span className="truncate">{c.address}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-3 gap-2 pt-2">
                                <a href={`tel:${c.phone}`} className="flex items-center justify-center gap-1.5 py-2 bg-neutral-100 text-neutral-700 rounded-lg text-xs font-bold hover:bg-neutral-200 transition-colors">
                                    <Phone size={14} /> Ligar
                                </a>
                                <a href={`https://wa.me/55${c.phone?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 py-2 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200 transition-colors">
                                    <MessageCircle size={14} /> WhatsApp
                                </a>
                                <a href={`mailto:${c.email || ''}`} className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors ${c.email ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-neutral-50 text-neutral-400 cursor-not-allowed'}`} onClick={(e) => !c.email && e.preventDefault()}>
                                    <Mail size={14} /> E-mail
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
