'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Producto {
    id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    categoria?: string;
    disponible: boolean;
    imagen_url: string;
}

interface ItemCarrito {
    producto: Producto;
    cantidad: number;
}

export default function CafetinPage() {
    const { user, profile, loading: authLoading } = useRequireAuth();
    const router = useRouter();
    const [productos, setProductos] = useState<Producto[]>([]);
    const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
    const [loading, setLoading] = useState(false);
    const [categoriaFilter, setCategoriaFilter] = useState('todos');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchProductos();
            loadCarritoFromLocalStorage();
        }
    }, [authLoading, profile]);

    useEffect(() => {
        // Guardar carrito en localStorage
        if (carrito.length > 0) {
            localStorage.setItem('carrito_cafetin', JSON.stringify(carrito));
        }
    }, [carrito]);

    const fetchProductos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('cafetin_items')
                .select('*')
                .eq('disponible', true)
                .order('nombre', { ascending: true });

            if (error) throw error;

            setProductos(data || []);

        } catch (error: any) {
            console.error('Error fetching productos:', error);
            setToast({ message: 'Error al cargar productos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const loadCarritoFromLocalStorage = () => {
        const carritoGuardado = localStorage.getItem('carrito_cafetin');
        if (carritoGuardado) {
            setCarrito(JSON.parse(carritoGuardado));
        }
    };

    const agregarAlCarrito = (producto: Producto) => {
        const itemExistente = carrito.find(item => item.producto.id === producto.id);

        if (itemExistente) {
            setCarrito(carrito.map(item =>
                item.producto.id === producto.id
                    ? { ...item, cantidad: item.cantidad + 1 }
                    : item
            ));
        } else {
            setCarrito([...carrito, { producto, cantidad: 1 }]);
        }

        setToast({ message: `${producto.nombre} agregado al carrito`, type: 'success' });
    };

    const aumentarCantidad = (productoId: string) => {
        setCarrito(carrito.map(item =>
            item.producto.id === productoId
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
        ));
    };

    const disminuirCantidad = (productoId: string) => {
        const item = carrito.find(i => i.producto.id === productoId);
        if (item && item.cantidad > 1) {
            setCarrito(carrito.map(i =>
                i.producto.id === productoId
                    ? { ...i, cantidad: i.cantidad - 1 }
                    : i
            ));
        } else {
            setCarrito(carrito.filter(i => i.producto.id !== productoId));
        }
    };

    const getCantidadEnCarrito = (productoId: string) => {
        const item = carrito.find(i => i.producto.id === productoId);
        return item ? item.cantidad : 0;
    };

    const totalCarrito = carrito.reduce((sum, item) => sum + (item.producto.precio * item.cantidad), 0);
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);

    const categorias = ['todos', ...Array.from(new Set(productos.map(p => p.categoria || 'general')))];

    const productosFiltrados = categoriaFilter === 'todos'
        ? productos
        : productos.filter(p => (p.categoria || 'general') === categoriaFilter);

    

    return (
        <div className="min-h-screen bg-gray-50 pb-32">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-sm text-gray-600 mb-1">Cafetín</h2>
                            <h1 className="text-2xl font-bold text-neutral-900">
                                Menú
                            </h1>
                        </div>
                        <button
                            onClick={() => router.push('/cafetin/mis-pedidos')}
                            className="text-gray-600 hover:text-gray-900"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </button>
                    </div>

                    {/* Buscador */}
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Buscar un producto"
                            className="w-full px-12 py-3 bg-gray-100 border-0 rounded-xl focus:ring-2 focus:ring-red-500 focus:outline-none"
                        />
                        <svg
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Filtro de Categorías (si existen) */}
                {categorias.length > 1 && (
                    <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
                        {categorias.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setCategoriaFilter(cat)}
                                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${categoriaFilter === cat
                                    ? 'bg-red-500 text-white'
                                    : 'bg-white text-gray-700 border-2 border-gray-200'
                                    }`}
                            >
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </button>
                        ))}
                    </div>
                )}

                {/* Lista de Productos */}
                <div className="space-y-4">
                    {productosFiltrados.map((producto) => {
                        const cantidadEnCarrito = getCantidadEnCarrito(producto.id);

                        return (
                            <Card key={producto.id} className="overflow-hidden">
                                <div className="flex items-center gap-4 p-4">
                                    {/* Imagen del producto */}
                                    <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                                        {producto.imagen_url ? (
                                            <img
                                                src={producto.imagen_url}
                                                alt={producto.nombre}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-4xl">🍔</span>
                                        )}
                                    </div>

                                    {/* Info del producto */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-neutral-900 text-lg mb-1">
                                            {producto.nombre}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                            {producto.descripcion}
                                        </p>
                                        <Badge variant="warning">
                                            {producto.categoria || 'Producto'}
                                        </Badge>
                                    </div>
                                </div>

                                {/* Footer con precio y botones */}
                                <div className="px-4 pb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {cantidadEnCarrito > 0 ? (
                                            <>
                                                <button
                                                    onClick={() => disminuirCantidad(producto.id)}
                                                    className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center justify-center text-xl font-bold transition-colors"
                                                >
                                                    -
                                                </button>
                                                <span className="text-lg font-bold text-neutral-900 min-w-[2rem] text-center">
                                                    {cantidadEnCarrito}
                                                </span>
                                                <button
                                                    onClick={() => aumentarCantidad(producto.id)}
                                                    className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center justify-center text-xl font-bold transition-colors"
                                                >
                                                    +
                                                </button>
                                            </>
                                        ) : (
                                            <div className="w-20"></div>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl font-bold text-neutral-900">
                                            ${producto.precio.toFixed(2)}
                                        </span>
                                        {cantidadEnCarrito === 0 && (
                                            <button
                                                onClick={() => agregarAlCarrito(producto)}
                                                className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-2 rounded-lg transition-colors"
                                            >
                                                Pedir
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>

                {productosFiltrados.length === 0 && (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No hay productos disponibles
                        </h3>
                        <p className="text-gray-600">
                            Intenta con otra categoría
                        </p>
                    </Card>
                )}
            </div>

            {/* Botón flotante del carrito */}
            {totalItems > 0 && (
                <button
                    onClick={() => router.push('/cafetin/carrito')}
                    className="fixed bottom-24 right-6 w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110"
                >
                    <div className="relative">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="absolute -top-2 -right-2 bg-yellow-400 text-neutral-900 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                            {totalItems}
                        </span>
                    </div>
                </button>
            )}

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs">Home</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
                        </svg>
                        <span className="text-xs font-semibold">Cafetín</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/carrito')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <div className="relative">
                            <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            {totalItems > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                    {totalItems}
                                </span>
                            )}
                        </div>
                        <span className="text-xs">Carrito</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/mis-pedidos')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs">Pedidos</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
