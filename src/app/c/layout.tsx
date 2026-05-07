'use client';
import { CartProvider } from '@/components/providers/CartProvider';

function CustomCatalogLayoutContent({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <main className="w-full flex-1">
                {children}
            </main>
        </div>
    );
}

export default function CustomCatalogLayout({ children }: { children: React.ReactNode }) {
    return (
        <CartProvider>
            <CustomCatalogLayoutContent>{children}</CustomCatalogLayoutContent>
        </CartProvider>
    );
}
