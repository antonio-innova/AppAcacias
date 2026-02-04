'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pedido {
    id: string;
    alumno_id: string;
    total: number;
    estado: string;
    fecha_pedido: string;
    alumno: {
        full_name: string;
    };
    items_pedido: Array<{
        cantidad: number;
        productos_cafetin: {
            nombre: string;
        };
    }>;
}

export default function HistorialPedidosPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin', 'personal_cafetin', 'coordinador']);
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPedidos();
        }
    }, [authLoading, profile]);

    const fetchPedidos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('pedidos_cafetin')
                .select(`
                    *,
                    alumno:profiles!pedidos_cafetin_alumno_id_fkey(full_name),
                    items_pedido(
                        cantidad,
                        productos_cafetin(nombre)
                    )
                `)
                .order('fecha_pedido', { ascending: false });

            if (error) throw error;

            setPedidos(data || []);

        } catch (error: any) {
            console.error('Error fetching pedidos:', error);
            setToast({ message: 'Error al cargar historial', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-red-100 text-red-700',
            'preparando': 'bg-yellow-100 text-yellow-700',
            'listo': 'bg-green-100 text-green-700',
            'entregado': 'bg-blue-100 text-blue-700',
            'cancelado': 'bg-gray-100 text-gray-500'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700';
    };

    let pedidosFiltrados = pedidos;
    
    if (searchTerm) {
        pedidosFiltrados = pedidosFiltrados.filter(p =>
            p.alumno?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.id.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    if (filtroEstado) {
        pedidosFiltrados = pedidosFiltrados.filter(p => p.estado === filtroEstado);
    }

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4 sticky top-16 z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.back()}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </button>
                            <div>
                                <h2 className="text-sm text-gray-600 mb-1">Hola, {profile?.full_name}</h2>
                                <h1 className="text-2xl font-bold text-neutral-900">
                                    Historial de Pedidos
                                </h1>
                            </div>
                        </div>
                        <button
                            onClick={() => setFiltroEstado(null)}
                            className="text-gray-600 hover:text-gray-900"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    </div>

                    {/* Buscador */}
                    <div className="relative mb-4">
                        <input
                            type="text"
                            placeholder="Buscar por estudiante..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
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
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Filtros de estado */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                        <button
                            onClick={() => setFiltroEstado(null)}
                            className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all text-sm ${!filtroEstado
                                ? 'bg-red-500 text-white'
                                : 'bg-white text-gray-700 border border-gray-200'
                                }`}
                        >
                            Todos
                        </button>
                        {['pendiente', 'preparando', 'listo', 'entregado', 'cancelado'].map((estado) => (
                            <button
                                key={estado}
                                onClick={() => setFiltroEstado(estado)}
                                className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap capitalize transition-all text-sm ${filtroEstado === estado
                                    ? 'bg-red-500 text-white'
                                    : 'bg-white text-gray-700 border border-gray-200'
                                    }`}
                            >
                                {estado}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {pedidosFiltrados.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">📋</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No hay pedidos en el historial
                        </h3>
                        <p className="text-gray-600">
                            {searchTerm || filtroEstado
                                ? 'Intenta con otros filtros'
                                : 'Los pedidos aparecerán aquí'}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {pedidosFiltrados.map((pedido) => (
                            <Card key={pedido.id} className="overflow-hidden hover:shadow-lg transition-all">
                                <Link href={`/cafetin/admin/pedidos/${pedido.id}`}>
                                    <div className="p-5 cursor-pointer">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h3 className="font-bold text-neutral-900">
                                                        {pedido.alumno?.full_name || 'Cliente'}
                                                    </h3>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEstadoColor(pedido.estado)}`}>
                                                        {pedido.estado?.charAt(0).toUpperCase() + pedido.estado?.slice(1) || 'Desconocido'}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(pedido.fecha_pedido).toLocaleDateString('es-ES', {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                            <span className="text-xl font-bold text-neutral-900">
                                                ${pedido.total.toFixed(2)}
                                            </span>
                                        </div>

                                        {/* Items */}
                                        <div className="space-y-1">
                                            {pedido.items_pedido?.slice(0, 2).map((item, index) => (
                                                <p key={index} className="text-sm text-gray-700">
                                                    • {item.cantidad}x {item.productos_cafetin?.nombre}
                                                </p>
                                            ))}
                                            {pedido.items_pedido?.length > 2 && (
                                                <p className="text-sm text-gray-500">
                                                    • +{pedido.items_pedido.length - 2} productos más
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/cafetin')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
                        </svg>
                        <span className="text-xs">Cafetín</span>
                    </button>
                    <button
                        onClick={() => router.push('/notas')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs">Notas</span>
                    </button>
                    <button
                        onClick={() => router.push('/red-social')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-xs">Red Social</span>
                    </button>
                    <button
                        onClick={() => router.push('/calendario')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-xs font-semibold">Historial</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
