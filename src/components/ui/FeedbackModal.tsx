'use client';

import React, { createContext, useContext, useState, useRef, useEffect, ReactNode, useCallback } from 'react';
import { 
    CheckCircle2, 
    AlertTriangle, 
    XCircle, 
    Info, 
    HelpCircle, 
    X 
} from 'lucide-react';

export type FeedbackType = 'success' | 'error' | 'warning' | 'info' | 'confirm' | 'prompt';
export type DialogVariant = 'default' | 'danger' | 'warning' | 'info' | 'success';

export interface FeedbackOptions {
    title?: string;
    message: string;
    type?: FeedbackType;
    variant?: DialogVariant;
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
    // Prompt fields
    defaultValue?: string;
    placeholder?: string;
    inputType?: string;
}

export interface ConfirmDialogOptions {
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: DialogVariant;
}

export interface PromptDialogOptions {
    title?: string;
    message: string;
    defaultValue?: string;
    placeholder?: string;
    confirmText?: string;
    cancelText?: string;
    inputType?: 'text' | 'email' | 'tel' | 'number';
}

export interface AlertDialogOptions {
    title?: string;
    message: string;
    type?: 'info' | 'error' | 'warning' | 'success';
    confirmText?: string;
}

export interface ToastItem {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    title?: string;
}

export interface FeedbackContextType {
    // Legacy callbacks
    showFeedback: (options: FeedbackOptions) => void;
    showSuccess: (message: string, title?: string) => void;
    showError: (message: string, title?: string) => void;
    showWarning: (message: string, title?: string) => void;
    showInfo: (message: string, title?: string) => void;
    showConfirm: (message: string, onConfirm: () => void, title?: string) => void;
    closeFeedback: () => void;

    // Modern Promise-based dialogs
    confirm: (options: string | ConfirmDialogOptions) => Promise<boolean>;
    prompt: (options: string | PromptDialogOptions) => Promise<string | null>;
    alert: (options: string | AlertDialogOptions) => Promise<void>;

    // Toast notifications
    toast: {
        success: (message: string, title?: string) => void;
        error: (message: string, title?: string) => void;
        warning: (message: string, title?: string) => void;
        info: (message: string, title?: string) => void;
    };
}

const FeedbackContext = createContext<FeedbackContextType | undefined>(undefined);

export function FeedbackProvider({ children }: { children: ReactNode }) {
    // Modal State
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState<FeedbackOptions>({
        title: '',
        message: '',
        type: 'info',
        variant: 'default',
    });
    const [promptValue, setPromptValue] = useState('');
    const promptInputRef = useRef<HTMLInputElement>(null);

    // Promise Resolvers
    const resolverRef = useRef<((val: any) => void) | null>(null);

    // Toasts State
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const addToast = useCallback((type: 'success' | 'error' | 'warning' | 'info', message: string, title?: string) => {
        const id = Math.random().toString(36).substring(2, 9);
        setToasts(prev => [...prev.slice(-4), { id, type, message, title }]);
        setTimeout(() => {
            removeToast(id);
        }, 4500);
    }, [removeToast]);

    const toast = {
        success: (message: string, title?: string) => addToast('success', message, title),
        error: (message: string, title?: string) => addToast('error', message, title),
        warning: (message: string, title?: string) => addToast('warning', message, title),
        info: (message: string, title?: string) => addToast('info', message, title),
    };

    // Autofocus on prompt modal
    useEffect(() => {
        if (isOpen && options.type === 'prompt' && promptInputRef.current) {
            setTimeout(() => {
                promptInputRef.current?.focus();
                promptInputRef.current?.select();
            }, 50);
        }
    }, [isOpen, options.type]);

    const showFeedback = (opts: FeedbackOptions) => {
        setOptions({
            type: opts.type || 'info',
            variant: opts.variant || (opts.type === 'error' ? 'danger' : 'default'),
            confirmText: opts.type === 'confirm' || opts.type === 'prompt' ? 'Confirmar' : 'Entendi',
            cancelText: 'Cancelar',
            ...opts,
        });
        if (opts.type === 'prompt') {
            setPromptValue(opts.defaultValue || '');
        }
        setIsOpen(true);
    };

    const showSuccess = (message: string, title = 'Sucesso') => {
        toast.success(message, title);
    };

    const showError = (message: string, title = 'Aviso do Sistema') => {
        showFeedback({ message, title, type: 'error', variant: 'danger' });
    };

    const showWarning = (message: string, title = 'Atenção') => {
        showFeedback({ message, title, type: 'warning', variant: 'warning' });
    };

    const showInfo = (message: string, title = 'Informação') => {
        showFeedback({ message, title, type: 'info' });
    };

    const showConfirm = (message: string, onConfirm: () => void, title = 'Confirmação') => {
        showFeedback({ message, title, type: 'confirm', onConfirm });
    };

    // Modern Promise-based confirm
    const confirm = (opts: string | ConfirmDialogOptions): Promise<boolean> => {
        return new Promise<boolean>((resolve) => {
            resolverRef.current = resolve;
            const config: ConfirmDialogOptions = typeof opts === 'string' ? { message: opts } : opts;
            setOptions({
                title: config.title || 'Confirmação',
                message: config.message,
                type: 'confirm',
                variant: config.variant || 'default',
                confirmText: config.confirmText || 'Confirmar',
                cancelText: config.cancelText || 'Cancelar',
            });
            setIsOpen(true);
        });
    };

    // Modern Promise-based prompt
    const prompt = (opts: string | PromptDialogOptions): Promise<string | null> => {
        return new Promise<string | null>((resolve) => {
            resolverRef.current = resolve;
            const config: PromptDialogOptions = typeof opts === 'string' ? { message: opts } : opts;
            setOptions({
                title: config.title || 'Solicitação',
                message: config.message,
                type: 'prompt',
                variant: 'default',
                confirmText: config.confirmText || 'Confirmar',
                cancelText: config.cancelText || 'Cancelar',
                defaultValue: config.defaultValue || '',
                placeholder: config.placeholder || '',
                inputType: config.inputType || 'text',
            });
            setPromptValue(config.defaultValue || '');
            setIsOpen(true);
        });
    };

    // Modern Promise-based alert
    const alert = (opts: string | AlertDialogOptions): Promise<void> => {
        return new Promise<void>((resolve) => {
            resolverRef.current = resolve;
            const config: AlertDialogOptions = typeof opts === 'string' ? { message: opts } : opts;
            const type = config.type || 'info';
            setOptions({
                title: config.title || (type === 'error' ? 'Atenção' : type === 'warning' ? 'Aviso' : 'Informação'),
                message: config.message,
                type: type === 'error' ? 'error' : type === 'warning' ? 'warning' : 'info',
                variant: type === 'error' ? 'danger' : type === 'warning' ? 'warning' : 'default',
                confirmText: config.confirmText || 'Entendi',
            });
            setIsOpen(true);
        });
    };

    const closeFeedback = () => {
        if (resolverRef.current) {
            if (options.type === 'confirm') resolverRef.current(false);
            else if (options.type === 'prompt') resolverRef.current(null);
            else resolverRef.current(undefined);
            resolverRef.current = null;
        }
        setIsOpen(false);
    };

    const handleConfirmAction = () => {
        const resolve = resolverRef.current;
        resolverRef.current = null;

        if (options.type === 'prompt') {
            if (resolve) resolve(promptValue);
        } else if (options.type === 'confirm') {
            if (options.onConfirm) options.onConfirm();
            if (resolve) resolve(true);
        } else {
            if (resolve) resolve(undefined);
        }

        setIsOpen(false);
    };

    const handleCancelAction = () => {
        const resolve = resolverRef.current;
        resolverRef.current = null;

        if (options.onCancel) options.onCancel();
        if (options.type === 'confirm' && resolve) resolve(false);
        if (options.type === 'prompt' && resolve) resolve(null);

        setIsOpen(false);
    };

    // Keyboard navigation (Enter / Escape)
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                handleCancelAction();
            } else if (e.key === 'Enter' && options.type === 'prompt') {
                e.preventDefault();
                handleConfirmAction();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, options.type, promptValue]);

    return (
        <FeedbackContext.Provider value={{ 
            showFeedback, 
            showSuccess, 
            showError, 
            showWarning, 
            showInfo, 
            showConfirm, 
            closeFeedback,
            confirm,
            prompt,
            alert,
            toast
        }}>
            {children}

            {/* TOASTS CONTAINER (Top-Right) */}
            <div className="fixed top-5 right-5 z-[99999] flex flex-col gap-2 pointer-events-none max-w-sm w-full">
                {toasts.map((t) => (
                    <div 
                        key={t.id} 
                        className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl shadow-xl border backdrop-blur-md transition-all duration-200 animate-in slide-in-from-top-4 fade-in ${
                            t.type === 'success' ? 'bg-white/95 border-emerald-200 text-neutral-800' :
                            t.type === 'error' ? 'bg-white/95 border-red-200 text-neutral-800' :
                            t.type === 'warning' ? 'bg-white/95 border-amber-200 text-neutral-800' :
                            'bg-white/95 border-neutral-200 text-neutral-800'
                        }`}
                    >
                        <div className="shrink-0 mt-0.5">
                            {t.type === 'success' && <CheckCircle2 size={20} className="text-emerald-500" />}
                            {t.type === 'error' && <XCircle size={20} className="text-red-500" />}
                            {t.type === 'warning' && <AlertTriangle size={20} className="text-amber-500" />}
                            {t.type === 'info' && <Info size={20} className="text-blue-500" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            {t.title && <h4 className="text-xs font-bold text-neutral-900 mb-0.5">{t.title}</h4>}
                            <p className="text-xs text-neutral-700 font-medium leading-relaxed break-words">{t.message}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => removeToast(t.id)}
                            className="text-neutral-400 hover:text-neutral-700 p-0.5 rounded transition-colors shrink-0"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>

            {/* MODAL DIALOG CONTAINER */}
            {isOpen && (
                <div className="fixed inset-0 z-[99990] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
                    <div 
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-neutral-200 transform animate-in zoom-in-95 duration-150 relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Botão fechar (X) */}
                        <button 
                            onClick={handleCancelAction}
                            className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                        >
                            <X size={18} />
                        </button>

                        <div className="p-6 space-y-4">
                            {/* Cabeçalho */}
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-2xl shrink-0 border ${
                                    options.variant === 'danger' || options.type === 'error' 
                                        ? 'bg-red-50 border-red-100 text-red-600' :
                                    options.variant === 'warning' || options.type === 'warning'
                                        ? 'bg-amber-50 border-amber-100 text-amber-600' :
                                    options.type === 'success'
                                        ? 'bg-emerald-50 border-emerald-100 text-emerald-600' :
                                        'bg-neutral-100 border-neutral-200/80 text-neutral-800'
                                }`}>
                                    {options.type === 'success' && <CheckCircle2 size={24} className="text-emerald-600" />}
                                    {options.type === 'error' && <XCircle size={24} className="text-red-600" />}
                                    {options.type === 'warning' && <AlertTriangle size={24} className="text-amber-500" />}
                                    {options.type === 'info' && <Info size={24} className="text-neutral-700" />}
                                    {options.type === 'confirm' && (
                                        options.variant === 'danger' 
                                            ? <AlertTriangle size={24} className="text-red-600" />
                                            : <HelpCircle size={24} className="text-neutral-800" />
                                    )}
                                    {options.type === 'prompt' && <HelpCircle size={24} className="text-neutral-800" />}
                                </div>

                                <div className="space-y-1.5 pt-0.5 pr-6 flex-1">
                                    <h3 className="text-base font-bold text-neutral-900 leading-tight">
                                        {options.title || (options.variant === 'danger' ? 'Atenção' : 'Aviso')}
                                    </h3>
                                    <p className="text-xs text-neutral-600 font-medium whitespace-pre-line leading-relaxed">
                                        {options.message}
                                    </p>
                                </div>
                            </div>

                            {/* Campo de input para PROMPT */}
                            {options.type === 'prompt' && (
                                <div className="pt-2">
                                    <input
                                        ref={promptInputRef}
                                        type={options.inputType || 'text'}
                                        value={promptValue}
                                        onChange={(e) => setPromptValue(e.target.value)}
                                        placeholder={options.placeholder || 'Digite aqui...'}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 transition-all"
                                    />
                                </div>
                            )}

                            {/* Botões de Ação */}
                            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
                                {(options.type === 'confirm' || options.type === 'prompt') && (
                                    <button
                                        type="button"
                                        onClick={handleCancelAction}
                                        className="px-4 py-2.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                                    >
                                        {options.cancelText || 'Cancelar'}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={handleConfirmAction}
                                    className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer ${
                                        options.variant === 'danger'
                                            ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-500/20'
                                            : 'bg-neutral-900 hover:bg-black text-white'
                                    }`}
                                >
                                    {options.confirmText || (options.type === 'confirm' ? 'Confirmar' : 'Entendi')}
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
