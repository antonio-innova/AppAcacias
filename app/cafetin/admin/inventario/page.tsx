'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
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
    categoria: string;
    disponible: boolean;
    imagen_url?: string | null;
}

export default function InventarioPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin' && profile.role !== 'personal') {
                router.push('/');
                return;
            }
            fetchProductos();
        }
    }, [authLoading, profile]);

    const fetchProductos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('cafetin_items')
                .select('*')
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

    const toggleDisponible = async (productoId: string, currentDisponible: boolean) => {
        try {
            const { error } = await supabase
                .from('cafetin_items')
                .update({ disponible: !currentDisponible })
                .eq('id', productoId);

            if (error) throw error;

            setToast({
                message: !currentDisponible ? 'Producto activado' : 'Producto desactivado',
                type: 'success'
            });

            fetchProductos();

        } catch (error: any) {
            console.error('Error toggling disponible:', error);
            setToast({ message: 'Error al actualizar producto', type: 'error' });
        }
    };

    const productosFiltrados = searchTerm === ''
        ? productos
        : productos.filter(p =>
            p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.categoria.toLowerCase().includes(searchTerm.toLowerCase())
        );

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">María/Carla</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Inventario
                        </h1>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Buscador */}
                <div className="relative mb-6">
                    <input
                        type="text"
                        placeholder="Buscar productos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-12 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-red-500 focus:outline-none text-lg"
                    />
                    <svg
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>

                {/* Botón Agregar */}
                <Link href="/cafetin/admin/producto/nuevo">
                    <button className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl mb-6 transition-colors flex items-center justify-center gap-2">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Agregar Nuevo Producto
                    </button>
                </Link>

                {/* Lista de Productos */}
                {productosFiltrados.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">📦</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No se encontraron productos
                        </h3>
                        <p className="text-gray-600">
                            {searchTerm ? 'Intenta con otro término de búsqueda' : 'Agrega tu primer producto'}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {productosFiltrados.map((producto) => (
                            <Card key={producto.id} className="p-5 hover:shadow-lg transition-all">
                                <div className="flex items-center gap-4">
                                    {/* Icono del producto */}
                                    <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex-shrink-0 flex items-center justify-center overflow-hidden">
                                        {producto.imagen_url ? (
                                            <img
                                                src={producto.imagen_url}
                                                alt={producto.nombre}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-3xl">
                                                {producto.categoria === 'bebidas' ? '🥤' :
                                                    producto.categoria === 'platos' ? '🍽️' :
                                                        producto.categoria === 'snacks' ? '🍪' :
                                                            producto.categoria === 'postres' ? '🍰' : '🍔'}
                                            </span>
                                        )}
                                    </div>

                                    {/* Info del producto */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-neutral-900 text-lg mb-1">
                                            {producto.nombre}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                                            {producto.descripcion}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="warning">
                                                {producto.categoria}
                                            </Badge>
                                            <Badge variant={producto.disponible ? 'success' : 'danger'}>
                                                {producto.disponible ? 'Disponible' : 'No disponible'}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Precio y acciones */}
                                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                        <p className="text-2xl font-bold text-neutral-900">
                                            ${producto.precio.toFixed(2)}
                                        </p>
                                        <div className="flex gap-2">
                                            <Link href={`/cafetin/admin/producto/editar/${producto.id}`}>
                                                <button className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg flex items-center justify-center transition-colors">
                                                    ✏️
                                                </button>
                                            </Link>
                                            <button
                                                onClick={() => toggleDisponible(producto.id, producto.disponible)}
                                                className={`w-10 h-10 ${producto.disponible
                                                    ? 'bg-red-500 hover:bg-red-600'
                                                    : 'bg-green-500 hover:bg-green-600'
                                                    } text-white rounded-lg flex items-center justify-center transition-colors`}
                                            >
                                                {producto.disponible ? '❌' : '✅'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Floating Action Button */}
                <Link href="/cafetin/admin/producto/nuevo">
                    <button className="fixed bottom-24 right-6 w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-2xl flex items-center justify-center text-3xl transition-transform hover:scale-110">
                        +
                    </button>
                </Link>
            </div>

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/admin')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs">Home</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/admin')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                        </svg>
                        <span className="text-xs">Pedidos</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/admin/inventario')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span className="text-xs font-semibold">Inventario</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/admin/historial')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs">Historial</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

