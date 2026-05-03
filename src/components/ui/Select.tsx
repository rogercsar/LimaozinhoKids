'use client';

import { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Plus, Search } from 'lucide-react';

interface Option {
    id: string;
    name: string;
}

interface SelectProps {
    label?: string;
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    onAddNew?: () => void;
    placeholder: string;
    icon?: React.ReactNode;
    valueType?: 'name' | 'id';
    className?: string;
}

export default function Select({ 
    label, 
    options, 
    value, 
    onChange, 
    onAddNew, 
    placeholder, 
    icon, 
    valueType = 'name',
    className = ''
}: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const filteredOptions = options.filter(opt => 
        opt.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => valueType === 'id' ? opt.id === value : opt.name === value);

    return (
        <div className={`relative ${className}`} ref={containerRef}>
            {label && (
                <label className="block text-xs font-bold text-neutral-400 uppercase tracking-widest mb-2 px-1">
                    {label}
                </label>
            )}
            
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    flex items-center gap-3 p-3 bg-white border rounded-xl cursor-pointer transition-all duration-200
                    ${isOpen ? 'border-neutral-900 ring-4 ring-neutral-900/5 shadow-sm' : 'border-neutral-200 hover:border-neutral-300'}
                `}
            >
                {icon && <div className="text-neutral-400">{icon}</div>}
                <div className="flex-1 truncate">
                    {selectedOption ? (
                        <span className="text-sm font-bold text-neutral-900">{selectedOption.name}</span>
                    ) : (
                        <span className="text-sm text-neutral-400">{placeholder}</span>
                    )}
                </div>
                <ChevronDown size={18} className={`text-neutral-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
                <div className="absolute z-[100] w-full mt-2 bg-white border border-neutral-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-2 border-b border-neutral-100 bg-neutral-50">
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <input
                                autoFocus
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Buscar..."
                                className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-neutral-900 transition-all"
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>

                    <div className="max-h-60 overflow-y-auto p-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => {
                                        onChange(valueType === 'id' ? opt.id : opt.name);
                                        setIsOpen(false);
                                        setSearchTerm('');
                                    }}
                                    className={`
                                        w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                                        ${(valueType === 'id' ? value === opt.id : value === opt.name) ? 'bg-neutral-900 text-white shadow-md' : 'text-neutral-600 hover:bg-neutral-100'}
                                    `}
                                >
                                    {opt.name}
                                    {(valueType === 'id' ? value === opt.id : value === opt.name) && <Check size={16} />}
                                </button>
                            ))
                        ) : (
                            <div className="p-4 text-center">
                                <p className="text-sm text-neutral-400 mb-3">Nenhuma opção encontrada</p>
                            </div>
                        )}
                    </div>

                    {onAddNew && (
                        <div className="p-2 border-t border-neutral-100 bg-neutral-50">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onAddNew();
                                    setIsOpen(false);
                                }}
                                className="w-full flex items-center justify-center gap-2 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-bold rounded-xl transition-all"
                            >
                                <Plus size={14} />
                                Cadastrar Novo
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
