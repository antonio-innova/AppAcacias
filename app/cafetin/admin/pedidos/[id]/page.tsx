'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface ItemPedido {
    id: string;
    item_id: string;
    quantity: number;
    price: number;
    nombre?: string;
    imagen_url?: string | null;
    subtotal?: number;
}

interface Pedido {
    id: string;
    user_id: string;
    total: number;
    status: string;
    metodo_pago?: string;
    referencia_pago?: string;
    banco?: string;
    created_at: string;
    alumno?: {
        full_name?: string | null;
    };
    items: ItemPedido[];
}

export default function DetallePedidoPage() {
    const router = useRouter();
    const params = useParams();
    const pedidoId = params?.id as string;
    const { user, profile, loading: authLoading } = useRequireAuth(['admin', 'personal_cafetin', 'coordinador']);
    const [pedido, setPedido] = useState<Pedido | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile && pedidoId) {
            fetchPedido();
        }
    }, [authLoading, profile, pedidoId]);

    const fetchPedido = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('cafetin_pedidos')
                .select(`
                    *,
                    alumno:profiles!cafetin_pedidos_user_id_fkey(full_name)
                `)
                .eq('id', pedidoId)
                .single();

            if (error) throw error;

            const pedidoRaw = data as any;
            const itemIds = Array.from(new Set((pedidoRaw.items || []).map((i: any) => i.item_id).filter(Boolean)));
            let productosMap: Record<string, { nombre: string; imagen_url?: string | null }> = {};
            if (itemIds.length > 0) {
                const { data: productos } = await supabase
                    .from('cafetin_items')
                    .select('id, nombre, imagen_url')
                    .in('id', itemIds);
                productosMap = Object.fromEntries(
                    (productos || []).map((p: any) => [p.id, { nombre: p.nombre, imagen_url: p.imagen_url }])
                );
            }

            const mapped: Pedido = {
                id: pedidoRaw.id,
                user_id: pedidoRaw.user_id,
                total: Number(pedidoRaw.total) || 0,
                status: pedidoRaw.status || 'pendiente',
                metodo_pago: pedidoRaw.metodo_pago,
                referencia_pago: pedidoRaw.referencia_pago,
                banco: pedidoRaw.banco,
                created_at: pedidoRaw.created_at,
                alumno: pedidoRaw.alumno || undefined,
                items: (pedidoRaw.items || []).map((i: any, idx: number) => ({
                    id: `${pedidoRaw.id}-${idx}`,
                    item_id: i.item_id,
                    quantity: i.quantity ?? i.cantidad ?? 0,
                    price: i.price ?? i.precio ?? 0,
                    nombre: productosMap[i.item_id]?.nombre || 'Producto',
                    imagen_url: productosMap[i.item_id]?.imagen_url || null,
                    subtotal: (i.price ?? i.precio ?? 0) * (i.quantity ?? i.cantidad ?? 0)
                }))
            };

            setPedido(mapped);

        } catch (error: any) {
            console.error('Error fetching pedido:', error);
            setToast({ message: 'Error al cargar pedido', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const cambiarEstado = async (nuevoEstado: string) => {
        try {
            setUpdating(true);
            const { error } = await supabase
                .from('cafetin_pedidos')
                .update({ status: nuevoEstado })
                .eq('id', pedidoId);

            if (error) throw error;

            setToast({ message: 'Estado actualizado', type: 'success' });
            // Optimista
            setPedido(prev => prev ? { ...prev, status: nuevoEstado } : prev);
            // Refetch para asegurar consistencia
            fetchPedido();

        } catch (error: any) {
            console.error('Error updating estado:', error);
            setToast({ message: `Error al actualizar estado: ${error?.message || ''}`, type: 'error' });
        } finally {
            setUpdating(false);
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-red-100 text-red-700 border-red-300',
            'preparando': 'bg-yellow-100 text-yellow-700 border-yellow-300',
            'listo': 'bg-green-100 text-green-700 border-green-300',
            'entregado': 'bg-blue-100 text-blue-700 border-blue-300',
            'cancelado': 'bg-gray-100 text-gray-700 border-gray-300'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700 border-gray-300';
    };



    if (!pedido) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Pedido no encontrado</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 text-red-500 hover:text-red-600"
                    >
                        Volver
                    </button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4 sticky top-16 z-10">
                <div className="max-w-4xl mx-auto">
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
                            <h2 className="text-sm text-gray-600 mb-1">Alejandro Pérez</h2>
                            <h1 className="text-2xl font-bold text-neutral-900">
                                Detalle del Pedido
                            </h1>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 space-y-4">
                {/* Monto Total Grande */}
                <Card className="p-8 text-center bg-gradient-to-br from-orange-50 to-red-50">
                    <p className="text-sm text-gray-600 mb-2">#{pedido.id.slice(0, 8).toUpperCase()}</p>
                    <div className={`inline-block px-6 py-2 rounded-full border-2 mb-4 ${getEstadoColor(pedido.status)}`}>
                        <span className="font-bold uppercase text-sm">
                            {pedido.status}
                        </span>
                    </div>
                    <div className="text-5xl font-bold text-neutral-900 mb-2">
                        ${pedido.total.toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-600">Monto Enviado</p>
                </Card>

                {/* Datos del Pago */}
                <Card className="p-6">
                    <h3 className="font-bold text-lg mb-4 text-gray-800">Datos del Pago</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Banco</span>
                            <span className="font-semibold">{pedido.banco || 'Banco Mercantil'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Referencia</span>
                            <span className="font-semibold font-mono">{pedido.referencia_pago || '0012345789'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Fecha</span>
                            <span className="font-semibold">
                                {new Date(pedido.created_at).toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Productos Solicitados */}
                <Card className="p-6">
                    <h3 className="font-bold text-lg mb-4 text-gray-800">Productos Solicitados</h3>
                    <div className="space-y-3">
                        {pedido.items?.map((item) => (
                            <div key={item.id} className="flex justify-between items-start pb-3 border-b last:border-0">
                                <div className="flex-1 flex items-start gap-3">
                                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center flex-shrink-0">
                                        {item.imagen_url ? (
                                            <img
                                                src={item.imagen_url}
                                                alt={item.nombre || 'Producto'}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-xl">🍔</span>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-gray-800">
                                            {item.nombre}
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            {item.quantity}x ${item.price.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                <span className="font-bold text-gray-800">
                                    ${(item.subtotal ?? item.price * item.quantity).toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Botones de acciones */}
                <div className="space-y-3">
                    <button
                        onClick={() => cambiarEstado('preparando')}
                        disabled={updating || pedido.status === 'preparando' || pedido.status === 'listo' || pedido.status === 'entregado' || pedido.status === 'cancelado'}
                        className={`w-full py-4 rounded-xl font-bold transition-colors shadow-lg ${updating || pedido.status === 'preparando' || pedido.status === 'listo' || pedido.status === 'entregado' || pedido.status === 'cancelado'
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                            }`}
                    >
                        🍳 Marcar como En Preparación
                    </button>

                    <button
                        onClick={() => cambiarEstado('listo')}
                        disabled={updating || pedido.status === 'listo' || pedido.status === 'entregado' || pedido.status === 'cancelado'}
                        className={`w-full py-4 rounded-xl font-bold transition-colors shadow-lg ${updating || pedido.status === 'listo' || pedido.status === 'entregado' || pedido.status === 'cancelado'
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : 'bg-green-500 hover:bg-green-600 text-white'
                            }`}
                    >
                        ✅ Marcar como Listo
                    </button>
                </div>

                {pedido.status === 'entregado' && (
                    <Card className="p-6 bg-gradient-to-r from-green-50 to-green-100 border-green-300">
                        <div className="text-center">
                            <div className="text-4xl mb-2">✅</div>
                            <p className="font-bold text-green-700">Pedido Completado</p>
                        </div>
                    </Card>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

