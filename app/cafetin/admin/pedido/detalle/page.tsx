'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
        cedula: string;
    };
    total: number;
    estado: string;
    fecha_pedido: string;
    metodo_pago: string;
    banco: string;
    referencia_pago: string;
    items: Array<{
        producto: {
            nombre: string;
        };
        cantidad: number;
        precio_unitario: number;
        subtotal: number;
    }>;
}

function DetallePedidoContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pedidoId = searchParams?.get('id') ?? null;
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [pedido, setPedido] = useState<Pedido | null>(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin' && profile.role !== 'personal') {
                router.push('/');
                return;
            }
            if (pedidoId) {
                fetchPedido(pedidoId);
            } else {
                setLoading(false);
            }
        }
    }, [authLoading, profile, pedidoId]);

    const fetchPedido = async (id: string) => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('pedidos_cafetin')
                .select(`
                    *,
                    alumno:users!pedidos_cafetin_alumno_id_fkey(nombres, apellidos, cedula),
                    items:items_pedido(
                        *,
                        producto:productos_cafetin(nombre)
                    )
                `)
                .eq('id', id)
                .single();

            if (error) throw error;

            setPedido(data);

        } catch (error: any) {
            console.error('Error fetching pedido:', error);
            setToast({ message: 'Error al cargar pedido', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const actualizarEstado = async (nuevoEstado: string) => {
        if (!pedidoId) return;
        try {
            const { error } = await supabase
                .from('pedidos_cafetin')
                .update({ estado: nuevoEstado })
                .eq('id', pedidoId);

            if (error) throw error;

            setToast({ message: 'Estado actualizado', type: 'success' });
            fetchPedido(pedidoId);

        } catch (error: any) {
            console.error('Error actualizando estado:', error);
            setToast({ message: 'Error al actualizar estado', type: 'error' });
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
            case 'entregado':
                return { text: 'Entregado', color: 'bg-blue-100 text-blue-600' };
            case 'cancelado':
                return { text: 'Cancelado', color: 'bg-red-100 text-red-600' };
            default:
                return { text: estado, color: 'bg-gray-100 text-gray-600' };
        }
    };

    

    if (!pedido) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-xl text-gray-600">Pedido no encontrado</p>
            </div>
        );
    }

    const estadoInfo = getEstadoBadge(pedido.estado);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">{pedido.alumno.nombres} {pedido.alumno.apellidos}</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Detalle de Pedido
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
                {/* Monto total grande */}
                <div className="text-center mb-6">
                    <p className="text-sm text-gray-600 mb-2">Total del pedido</p>
                    <div className="text-6xl font-bold text-green-600 mb-2">
                        ${pedido.total.toFixed(2)}
                    </div>
                    <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${estadoInfo.color}`}>
                        {estadoInfo.text}
                    </span>
                </div>

                {/* Información del Estudiante */}
                <Card className="p-6 mb-6">
                    <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase">
                        Información del Estudiante
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Nombre completo:</span>
                            <span className="font-semibold text-neutral-900">
                                {pedido.alumno.nombres} {pedido.alumno.apellidos}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Cédula:</span>
                            <span className="font-semibold text-neutral-900">
                                {pedido.alumno.cedula}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Fecha del pedido:</span>
                            <span className="font-semibold text-neutral-900">
                                {new Date(pedido.fecha_pedido).toLocaleString('es-ES', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Productos Solicitados */}
                <Card className="p-6 mb-6">
                    <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase">
                        Productos Solicitados
                    </h3>
                    <div className="space-y-3">
                        {pedido.items.map((item, index) => (
                            <div key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
                                <div className="flex-1">
                                    <p className="font-semibold text-neutral-900">
                                        {item.producto.nombre}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        ${item.precio_unitario.toFixed(2)} x {item.cantidad}
                                    </p>
                                </div>
                                <span className="font-bold text-neutral-900">
                                    ${item.subtotal.toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Información de Pago */}
                {pedido.metodo_pago && (
                    <Card className="p-6 mb-6">
                        <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase">
                            Información de Pago
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Método de pago:</span>
                                <span className="font-semibold text-neutral-900">
                                    {pedido.metodo_pago === 'pago_movil' ? 'Pago Móvil' : pedido.metodo_pago}
                                </span>
                            </div>
                            {pedido.banco && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Banco:</span>
                                    <span className="font-semibold text-neutral-900">
                                        {pedido.banco}
                                    </span>
                                </div>
                            )}
                            {pedido.referencia_pago && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Referencia:</span>
                                    <span className="font-semibold text-neutral-900">
                                        {pedido.referencia_pago}
                                    </span>
                                </div>
                            )}
                        </div>
                    </Card>
                )}

                {/* Actualizar Estado */}
                {pedido.estado !== 'entregado' && pedido.estado !== 'cancelado' && (
                    <Card className="p-6">
                        <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase">
                            Actualizar Estado
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            {pedido.estado === 'pendiente' && (
                                <button
                                    onClick={() => actualizarEstado('preparando')}
                                    className="py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors"
                                >
                                    Marcar Preparando
                                </button>
                            )}
                            {pedido.estado === 'preparando' && (
                                <button
                                    onClick={() => actualizarEstado('listo')}
                                    className="py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition-colors"
                                >
                                    Marcar Listo
                                </button>
                            )}
                            {pedido.estado === 'listo' && (
                                <button
                                    onClick={() => actualizarEstado('entregado')}
                                    className="py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-xl transition-colors"
                                >
                                    Marcar Entregado
                                </button>
                            )}
                            <button
                                onClick={() => actualizarEstado('cancelado')}
                                className="py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
                            >
                                Cancelar Pedido
                            </button>
                        </div>
                    </Card>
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

export default function DetallePedidoPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        }>
            <DetallePedidoContent />
        </Suspense>
    );
}

