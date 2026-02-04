'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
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
    created_at: string;
}

export default function GestorInventarioBienesPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin', 'profesor']);
    const [productos, setProductos] = useState<Producto[]>([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchProductos();
        }
    }, [authLoading, profile]);

    const fetchProductos = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('bienes_items')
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

    const toggleDisponibilidad = async (id: string, disponible: boolean) => {
        try {
            const { error } = await supabase
                .from('bienes_items')
                .update({ disponible: !disponible })
                .eq('id', id);

            if (error) throw error;
            setToast({ message: 'Disponibilidad actualizada', type: 'success' });
            fetchProductos();
        } catch (error: any) {
            console.error('Error updating disponibilidad:', error);
            setToast({ message: 'Error al actualizar', type: 'error' });
        }
    };

    const productosFiltrados = productos.filter(p =>
        p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
        p.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
    );

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Gestor de Inventario - Bienes
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Búsqueda y Botón Nuevo */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Buscar productos..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <button
                        onClick={() => router.push('/compra-bienes/admin/producto/nuevo')}
                        className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
                    >
                        + Nuevo Producto
                    </button>
                </div>

                {/* Tabla de productos */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Producto</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Talla/Color</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Precio</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Categoría</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Estado</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {productosFiltrados.map((producto) => (
                                    <tr key={producto.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {producto.imagen && (
                                                    <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                                        <img
                                                            src={producto.imagen}
                                                            alt={producto.nombre}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-semibold text-gray-900">{producto.nombre}</p>
                                                    {producto.descripcion && (
                                                        <p className="text-xs text-gray-500 line-clamp-1">{producto.descripcion}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                {producto.talla && (
                                                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded block w-fit">
                                                        {producto.talla}
                                                    </span>
                                                )}
                                                {producto.color && (
                                                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded block w-fit">
                                                        {producto.color}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-purple-600">${producto.precio.toFixed(2)}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-700">{producto.categoria || '-'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${producto.disponible ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {producto.disponible ? 'Disponible' : 'No disponible'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => toggleDisponibilidad(producto.id, producto.disponible)}
                                                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                                                    producto.disponible
                                                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                                }`}
                                            >
                                                {producto.disponible ? 'Desactivar' : 'Activar'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {productosFiltrados.length === 0 && (
                        <div className="p-12 text-center text-gray-500 flex flex-col items-center gap-4">
                            <p
                                className="text-gray-600"
                                style={{ fontSize: '1.17rem', fontWeight: 600 }}
                            >
                                No se encontraron productos
                            </p>
                            <LottieAnimation
                                path="/empty-warning.json"
                                className="w-32 h-32 sm:w-40 sm:h-40"
                            />
                        </div>
                    )}
                </Card>
            </div>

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

