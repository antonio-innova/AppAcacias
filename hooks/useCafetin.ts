import { useState, useEffect } from 'react';
import { supabase } from '@/lib/cachedSupabaseClient';

export type Product = {
    id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    imagen_url: string;
    disponible: boolean;
};

export type CartItem = Product & { quantity: number };

export const useCafetin = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
        loadCart();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/cafetin/products');
            if (res.ok) {
                const data = await res.json();
                setProducts(data);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadCart = () => {
        const saved = localStorage.getItem('cafetin_cart');
        if (saved) setCart(JSON.parse(saved));
    };

    const saveCart = (newCart: CartItem[]) => {
        setCart(newCart);
        localStorage.setItem('cafetin_cart', JSON.stringify(newCart));
    };

    const addToCart = (product: Product) => {
        const existing = cart.find((item) => item.id === product.id);
        let newCart;
        if (existing) {
            newCart = cart.map((item) =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            );
        } else {
            newCart = [...cart, { ...product, quantity: 1 }];
        }
        saveCart(newCart);
    };

    const removeFromCart = (productId: string) => {
        const newCart = cart.filter((item) => item.id !== productId);
        saveCart(newCart);
    };

    const clearCart = () => {
        setCart([]);
        localStorage.removeItem('cafetin_cart');
    };

    const total = cart.reduce((sum, item) => sum + item.precio * item.quantity, 0);

    return {
        products,
        cart,
        loading,
        addToCart,
        removeFromCart,
        clearCart,
        total,
    };
};
