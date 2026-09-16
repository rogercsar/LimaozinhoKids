'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Product {
    id: string;
    name: string;
    sale_price: number;
    image_url?: string;
}

interface CartContextType {
    cart: Product[];
    addToCart: (product: Product) => void;
    removeFromCart: (productId: string) => void;
    clearCart: () => void;
    cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<Product[]>([]);

    const addToCart = (product: Product) => {
        setCart(prev => [...prev, product]);
    };

    const removeFromCart = (productId: string) => {
        setCart(prev => {
            const index = prev.findIndex(p => p.id === productId);
            if (index > -1) {
                const newCart = [...prev];
                newCart.splice(index, 1);
                return newCart;
            }
            return prev;
        });
    };

    const clearCart = () => setCart([]);

    const cartTotal = cart.reduce((acc, item) => acc + item.sale_price, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, cartTotal }}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        return {
            cart: [],
            addToCart: () => {},
            removeFromCart: () => {},
            clearCart: () => {},
            cartTotal: 0
        };
    }
    return context;
}
