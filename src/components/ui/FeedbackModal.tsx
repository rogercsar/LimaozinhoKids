'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, HelpCircle, X } from 'lucide-react';

export type FeedbackType = 'success' | 'error' | 'warning' | 'info' | 'confirm';

interface FeedbackOptions {
    title?: string;
    message: string;
    type?: FeedbackType;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

interface FeedbackContextType {
    showFeedback: (options: FeedbackOptions) => void;
    showSuccess: (message: string, title?: string) => void;
    showError: (message: string, title?: string) => void;
    showWarning: (message: string, title?: string) => void;
    showInfo: (message: string, title?: string) => void;
    showConfirm: (message: string, onConfirm: () => void, title?: string) => void;
    closeFeedback: () => void;
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export function FeedbackProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState<FeedbackOptions>({
        title: '',
        message: '',
        type: 'info',
    });

    const showFeedback = (opts: FeedbackOptions) => {
        setOptions({
            type: 'info',
            confirmText: opts.type === 'confirm' ? 'Confirmar' : 'Entendi',
            cancelText: 'Cancelar',
            ...opts,
        });
        setIsOpen(true);
    };

    const showSuccess = (message: string, title = 'Sucesso') => {
        showFeedback({ message, title, type: 'success' });
    };

    const showError = (message: string, title = 'Aviso do Sistema') => {
        showFeedback({ message, title, type: 'error' });
    };

    const showWarning = (message: string, title = 'Atenção') => {
        showFeedback({ message, title, type: 'warning' });
    };

    const showInfo = (message: string, title = 'Informação') => {
        showFeedback({ message, title, type: 'info' });
    };

    const showConfirm = (message: string, onConfirm: () => void, title = 'Confirmação') => {
        showFeedback({ message, title, type: 'confirm', onConfirm });
    };

    const closeFeedback = () => {
        setIsOpen(false);
    };

    const handleConfirmAction = () => {
        if (options.onConfirm) {
            options.onConfirm();
        }
        closeFeedback();
    };

    const handleCancelAction = () => {
        if (options.onCancel) {
            options.onCancel();
        }
        closeFeedback();
    };

    return (
        <FeedbackContext.Provider value={{ showFeedback, showSuccess, showError, showWarning, showInfo, showConfirm, closeFeedback }}>
            {children}

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-neutral-200/80 transform animate-in zoom-in-95 duration-150 relative">
                        
                        {/* Fechar no canto superior */}
                        <button 
                            onClick={closeFeedback}
                            className="absolute top-4 right-4 p-1 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                        >
                            <X size={18} />
                        </button>

                        <div className="p-6 space-y-5">
                            {/* Cabeçalho com Ícone Discreto */}
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-neutral-100 rounded-xl text-neutral-900 shrink-0 border border-neutral-200/60">
                                    {options.type === 'success' && <CheckCircle2 size={24} className="text-[#25D366]" />}
                                    {options.type === 'error' && <XCircle size={24} className="text-red-600" />}
                                    {options.type === 'warning' && <AlertTriangle size={24} className="text-amber-500" />}
                                    {options.type === 'info' && <Info size={24} className="text-neutral-700" />}
                                    {options.type === 'confirm' && <HelpCircle size={24} className="text-neutral-800" />}
                                </div>

                                <div className="space-y-1 pt-0.5 pr-6">
                                    <h3 className="text-base font-bold text-neutral-900">{options.title}</h3>
                                    <p className="text-xs text-neutral-600 font-medium whitespace-pre-line leading-relaxed">
                                        {options.message}
                                    </p>
                                </div>
                            </div>

                            {/* Botões alinhados com a identidade visual neutra/escura da plataforma */}
                            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-neutral-100">
                                {options.type === 'confirm' && (
                                    <button
                                        type="button"
                                        onClick={handleCancelAction}
                                        className="px-4 py-2.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-bold rounded-xl transition-all"
                                    >
                                        {options.cancelText || 'Cancelar'}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={handleConfirmAction}
                                    className="px-5 py-2.5 bg-neutral-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                                >
                                    {options.confirmText || 'Entendi'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </FeedbackContext.Provider>
    );
}

export function useFeedback() {
    const context = useContext(FeedbackContext);
    if (!context) {
        throw new Error('useFeedback deve ser utilizado dentro de um FeedbackProvider');
    }
    return context;
}
