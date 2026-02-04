'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Pedido {
    id: string;
    alumno: {
        nombres: string;
        apellidos: string;
    };
    total: number;
    estado: string;
    fecha_pedido: string;
    items: Array<{
        producto: {
            nombre: string;
        };
        cantidad: number;
    }>;
}

export default function CafetinAdminPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin' && profile.role !== 'personal') {
                router.push('/');
                return;
            }
            fetchPedidosActivos();
        }
    }, [authLoading, profile]);

    const fetchPedidosActivos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('pedidos_cafetin')
                .select(`
                    *,
                    alumno:users!pedidos_cafetin_alumno_id_fkey(nombres, apellidos),
                    items:items_pedido(
                        *,
                        producto:productos_cafetin(nombre)
                    )
                `)
                .in('estado', ['pendiente', 'preparando', 'listo'])
                .order('fecha_pedido', { ascending: true });

            if (error) throw error;

            setPedidos(data || []);

        } catch (error: any) {
            console.error('Error fetching pedidos:', error);
            setToast({ message: 'Error al cargar pedidos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoBadge = (estado: string) => {
        switch (estado) {
            case 'listo':
                return { text: 'Listo', color: 'bg-green-100 text-green-600' };
            case 'preparando':
                return { text: 'Preparando', color: 'bg-orange-100 text-orange-600' };
            case 'pendiente':
                return { text: 'Pendiente', color: 'bg-yellow-100 text-yellow-600' };
            default:
                return { text: estado, color: 'bg-gray-100 text-gray-600' };
        }
    };

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Hola, Carla</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Pedidos Activos
                        </h1>
                    </div>
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {pedidos.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            Sin pedidos activos
                        </h3>
                        <p className="text-gray-600">
                            No hay pedidos pendientes en este momento
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {pedidos.map((pedido) => {
                            const estadoInfo = getEstadoBadge(pedido.estado);
                            const primerItem = pedido.items[0];

                            return (
                                <Link key={pedido.id} href={`/cafetin/admin/pedido/${pedido.id}`}>
                                    <Card className="p-5 hover:shadow-lg transition-all cursor-pointer">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-neutral-900 text-lg">
                                                    Pedido #{pedido.id.substring(0, 8)}
                                                </h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${estadoInfo.color}`}>
                                                    {estadoInfo.text}
                                                </span>
                                            </div>
                                            <button className="w-10 h-10 bg-red-500 hover:bg-red-600 rounded-full text-white font-bold transition-colors">
                                                →
                                            </button>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <p className="text-sm text-gray-600 mb-1">
                                                    Cliente: {pedido.alumno.nombres} {pedido.alumno.apellidos}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {primerItem?.producto.nombre} x{primerItem?.cantidad}
                                                    {pedido.items.length > 1 && ` + ${pedido.items.length - 1} más`}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-bold text-neutral-900">
                                                    ${pedido.total.toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                )}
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
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                        </svg>
                        <span className="text-xs font-semibold">Pedidos</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/admin/inventario')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                        <span className="text-xs">Inventario</span>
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

