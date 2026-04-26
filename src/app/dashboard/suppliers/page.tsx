'use client';
import { useState } from 'react';
import { Truck, Plus, Phone, Mail, MessageCircle, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function SuppliersPage() {
    const [suppliers] = useState([
        { id: '1', name: 'Confecções ABC', cnpj: '12.345.678/0001-90', contact: 'Roberto', phone: '11977776666', email: 'vendas@abc.com.br' },
        { id: '2', name: 'Tecidos XYZ', cnpj: '98.765.432/0001-10', contact: 'Ana', phone: '11955554444', email: 'contato@xyz.com.br' },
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
                        <div className="space-y-1.5 text-sm text-neutral-600">
                            <p className="flex items-center gap-1.5"><Building2 size={14} className="text-neutral-400 shrink-0" /> <strong className="font-medium">CNPJ:</strong> {s.cnpj}</p>
                            <p className="flex items-center gap-1.5 font-medium text-neutral-900 mt-2">{s.contact}</p>
                            {s.phone && <p className="text-xs text-neutral-500">{s.phone}</p>}
                            {s.email && <p className="text-xs text-neutral-500">{s.email}</p>}
                        </div>

                        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-neutral-100">
                            <a href={`tel:${s.phone}`} className="flex items-center justify-center gap-1.5 py-2 bg-neutral-100 text-neutral-700 rounded-lg text-xs font-bold hover:bg-neutral-200 transition-colors">
                                <Phone size={14} /> Ligar
                            </a>
                            <a href={`https://wa.me/55${s.phone?.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 py-2 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200 transition-colors">
                                <MessageCircle size={14} /> WhatsApp
                            </a>
                            <a href={`mailto:${s.email || ''}`} className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors ${s.email ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-neutral-50 text-neutral-400 cursor-not-allowed'}`} onClick={(e) => !s.email && e.preventDefault()}>
                                <Mail size={14} /> E-mail
                            </a>
                        </div>
                        
                        <div className="mt-3 flex justify-between items-center">
                            <button className="text-xs font-bold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-md transition-colors">Editar</button>
                            <button className="text-xs font-bold text-blue-600 hover:underline">Ver Detalhes</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
