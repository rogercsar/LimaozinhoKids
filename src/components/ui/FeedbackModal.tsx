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
            confirmText: opts.type === 'confirm' ? 'Confirmar' : 'OK',
            cancelText: 'Cancelar',
            ...opts,
        });
        setIsOpen(true);
    };

    const showSuccess = (message: string, title = 'Sucesso!') => {
        showFeedback({ message, title, type: 'success' });
    };

    const showError = (message: string, title = 'Ops! Algo deu errado') => {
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
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-neutral-100 transform animate-in zoom-in-95 duration-200">
                        {/* Header color bar according to type */}
                        <div className={`h-2 w-full ${
                            options.type === 'success' ? 'bg-green-500' :
                            options.type === 'error' ? 'bg-red-500' :
                            options.type === 'warning' ? 'bg-amber-500' :
                            options.type === 'confirm' ? 'bg-blue-600' : 'bg-neutral-900'
                        }`} />

                        <div className="p-6 text-center space-y-4">
                            {/* Icon Circle */}
                            <div className="flex justify-center">
                                {options.type === 'success' && (
                                    <div className="p-3.5 bg-green-100 text-green-600 rounded-2xl ring-8 ring-green-50">
                                        <CheckCircle2 size={36} />
                                    </div>
                                )}
                                {options.type === 'error' && (
                                    <div className="p-3.5 bg-red-100 text-red-600 rounded-2xl ring-8 ring-red-50">
                                        <XCircle size={36} />
                                    </div>
                                )}
                                {options.type === 'warning' && (
                                    <div className="p-3.5 bg-amber-100 text-amber-600 rounded-2xl ring-8 ring-amber-50">
                                        <AlertTriangle size={36} />
                                    </div>
                                )}
                                {options.type === 'info' && (
                                    <div className="p-3.5 bg-neutral-100 text-neutral-800 rounded-2xl ring-8 ring-neutral-50">
                                        <Info size={36} />
                                    </div>
                                )}
                                {options.type === 'confirm' && (
                                    <div className="p-3.5 bg-blue-100 text-blue-600 rounded-2xl ring-8 ring-blue-50">
                                        <HelpCircle size={36} />
                                    </div>
                                )}
                            </div>

                            {/* Title & Description */}
                            <div>
                                <h3 className="text-lg font-bold text-neutral-900">{options.title}</h3>
                                <p className="text-xs text-neutral-500 font-medium mt-1.5 whitespace-pre-line leading-relaxed">
                                    {options.message}
                                </p>
                            </div>

                            {/* Buttons */}
                            <div className="flex items-center justify-center gap-3 pt-2">
                                {options.type === 'confirm' && (
                                    <button
                                        type="button"
                                        onClick={handleCancelAction}
                                        className="flex-1 py-2.5 px-4 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold rounded-xl transition-all"
                                    >
                                        {options.cancelText || 'Cancelar'}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={handleConfirmAction}
                                    className={`flex-1 py-2.5 px-4 text-white text-xs font-bold rounded-xl transition-all shadow-md ${
                                        options.type === 'success' ? 'bg-green-600 hover:bg-green-700' :
                                        options.type === 'error' ? 'bg-red-600 hover:bg-red-700' :
                                        options.type === 'warning' ? 'bg-amber-600 hover:bg-amber-700' :
                                        options.type === 'confirm' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-neutral-900 hover:bg-black'
                                    }`}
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
