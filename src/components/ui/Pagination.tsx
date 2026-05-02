'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    totalItems: number;
    itemsPerPage: number;
}

export function Pagination({ 
    currentPage, 
    totalPages, 
    onPageChange, 
    totalItems, 
    itemsPerPage 
}: PaginationProps) {
    if (totalPages <= 1) return null;

    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white border-t border-neutral-200 gap-4">
            <div className="text-sm text-neutral-500">
                Mostrando <span className="font-medium text-neutral-900">{startItem}</span> a <span className="font-medium text-neutral-900">{endItem}</span> de <span className="font-medium text-neutral-900">{totalItems}</span> resultados
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 rounded-md border border-neutral-300 text-neutral-500 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronLeft size={18} />
                </button>
                
                <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Lógica para mostrar apenas algumas páginas se houver muitas
                        if (
                            totalPages > 7 && 
                            page !== 1 && 
                            page !== totalPages && 
                            Math.abs(page - currentPage) > 1
                        ) {
                            if (page === 2 || page === totalPages - 1) return <span key={page} className="px-2">...</span>;
                            return null;
                        }

                        return (
                            <button
                                key={page}
                                onClick={() => onPageChange(page)}
                                className={`min-w-[32px] h-8 px-2 rounded-md text-sm font-medium transition-colors ${
                                    currentPage === page 
                                    ? 'bg-neutral-900 text-white' 
                                    : 'text-neutral-600 hover:bg-neutral-100'
                                }`}
                            >
                                {page}
                            </button>
                        );
                    })}
                </div>

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-md border border-neutral-300 text-neutral-500 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
}
