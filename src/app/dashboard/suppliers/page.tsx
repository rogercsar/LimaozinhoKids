'use client';
import { useState } from 'react';
import { Truck, Plus } from 'lucide-react';
import Link from 'next/link';

export default function SuppliersPage() {
    const [suppliers] = useState([
        { id: '1', name: 'Confecções ABC', cnpj: '12.345.678/0001-90', contact: 'Roberto (11) 97777-6666' },
        { id: '2', name: 'Tecidos XYZ', cnpj: '98.765.432/0001-10', contact: 'Ana (11) 95555-4444' },
    ]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Fornecedores</h1>
                    <p className="text-neutral-500">Gestão de parceiros e compras.</p>
                </div>
                <Link
                    href="/dashboard/suppliers/new"
                    className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800"
                >
                    <Plus size={20} />
                    Novo Fornecedor
                </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {suppliers.map(s => (
                    <div key={s.id} className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-neutral-100 rounded-lg">
                                <Truck className="w-5 h-5 text-neutral-700" />
                            </div>
                            <h3 className="font-bold text-neutral-900">{s.name}</h3>
                        </div>
                        <div className="space-y-2 text-sm text-neutral-600">
                            <p><strong>CNPJ:</strong> {s.cnpj}</p>
                            <p><strong>Contato:</strong> {s.contact}</p>
                        </div>
                        <div className="mt-4 pt-4 border-t border-neutral-100 flex justify-end">
                            <button className="text-sm font-medium text-neutral-900 hover:underline">Ver Detalhes</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
