'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Producto {
    id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    imagen: string;
    disponible: boolean;
    talla: string;
    color: string;
    categoria: string;
}

export default function CompraBienesPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [categoriaFiltro, setCategoriaFiltro] = useState('todas');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [carrito, setCarrito] = useState<Array<{ producto: Producto; cantidad: number; talla?: string; color?: string }>>([]);

    useEffect(() => {
        if (!authLoading) {
            fetchProductos();
            cargarCarritoLocal();
        }
    }, [authLoading]);

    const cargarCarritoLocal = () => {
        const carritoGuardado = localStorage.getItem('carrito_bienes');
        if (carritoGuardado) {
            try {
                setCarrito(JSON.parse(carritoGuardado));
            } catch (error) {
                console.error('Error parsing carrito:', error);
            }
        }
    };

    const fetchProductos = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('bienes_items')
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

    const agregarAlCarrito = (producto: Producto) => {
        const nuevoCarrito = [...carrito];
        const index = nuevoCarrito.findIndex(item => item.producto.id === producto.id);

        if (index >= 0) {
            nuevoCarrito[index].cantidad += 1;
        } else {
            nuevoCarrito.push({ producto, cantidad: 1 });
        }

        setCarrito(nuevoCarrito);
        localStorage.setItem('carrito_bienes', JSON.stringify(nuevoCarrito));
        setToast({ message: 'Producto agregado al carrito', type: 'success' });
    };

    const productosFiltrados = productos.filter(p => {
        const matchBusqueda = p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                            p.descripcion?.toLowerCase().includes(busqueda.toLowerCase());
        const matchCategoria = categoriaFiltro === 'todas' || p.categoria === categoriaFiltro;
        return matchBusqueda && matchCategoria;
    });

    const categorias = ['todas', ...Array.from(new Set(productos.map(p => p.categoria).filter(Boolean)))];
    const cantidadEnCarrito = carrito.reduce((sum, item) => sum + item.cantidad, 0);

    

    return (
        <div className="min-h-screen bg-gray-50 pb-32">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4 sticky top-16 z-10">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Tienda Escolar</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Compra de Bienes
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Barra de búsqueda y filtros */}
                <div className="mb-6 space-y-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Buscar productos..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {categorias.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setCategoriaFiltro(cat)}
                                className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                                    categoriaFiltro === cat
                                        ? 'bg-primary text-white'
                                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                }`}
                            >
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid de productos */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {productosFiltrados.map(producto => (
                        <Card key={producto.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                            {producto.imagen && (
                                <div className="h-48 bg-gray-200 overflow-hidden">
                                    <img
                                        src={producto.imagen}
                                        alt={producto.nombre}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}
                            <div className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg text-gray-900">{producto.nombre}</h3>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                                        ${producto.precio.toFixed(2)}
                                    </span>
                                </div>
                                {producto.descripcion && (
                                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{producto.descripcion}</p>
                                )}
                                <div className="flex gap-2 mb-3">
                                    {producto.talla && (
                                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                            Talla: {producto.talla}
                                        </span>
                                    )}
                                    {producto.color && (
                                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                            {producto.color}
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={() => agregarAlCarrito(producto)}
                                    disabled={!user}
                                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                                >
                                    {user ? '🛒 Agregar al Carrito' : 'Inicia sesión para comprar'}
                                </button>
                            </div>
                        </Card>
                    ))}
                </div>

                {productosFiltrados.length === 0 && (
                    <Card className="p-12 text-center">
                        <p className="text-gray-500">No se encontraron productos</p>
                    </Card>
                )}
            </div>

            {/* Botón flotante de carrito */}
            {user && cantidadEnCarrito > 0 && (
                <div className="fixed bottom-6 right-6 z-20">
                    <button
                        onClick={() => router.push('/compra-bienes/carrito')}
                        className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-4 shadow-2xl flex items-center gap-3 transition-all hover:scale-105"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="font-bold">{cantidadEnCarrito}</span>
                    </button>
                </div>
            )}

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
}

