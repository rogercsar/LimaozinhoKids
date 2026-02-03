'use client';
import { X } from 'lucide-react';
import { SupplierForm } from './SupplierForm';

interface SupplierModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: (supplier: any) => void;
}

export function SupplierModal({ isOpen, onClose, onSuccess }: SupplierModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b border-neutral-100">
                    <h2 className="text-xl font-bold text-neutral-900">Novo Fornecedor</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6">
                    <SupplierForm
                        onSuccess={(data) => {
                            if (onSuccess) onSuccess(data);
                            onClose();
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
