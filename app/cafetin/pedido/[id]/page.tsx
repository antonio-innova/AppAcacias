'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Item {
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
    created_at: string;
    items: Item[];
}

export default function PedidoDetallePage() {
    const params = useParams();
    const router = useRouter();
    const pedidoId = params?.id as string;
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [pedido, setPedido] = useState<Pedido | null>(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && user && pedidoId) {
            fetchPedido();
        }
    }, [authLoading, user, pedidoId]);

    const fetchPedido = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('cafetin_pedidos')
                .select('*')
                .eq('id', pedidoId)
                .maybeSingle();

            if (error) throw error;
            if (!data) {
                setToast({ message: 'Pedido no encontrado', type: 'error' });
                setLoading(false);
                return;
            }

            // Seguridad: solo dueño ve su pedido
            if (data.user_id !== user?.id) {
                setToast({ message: 'No tienes permiso para ver este pedido', type: 'error' });
                setLoading(false);
                return;
            }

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
                created_at: pedidoRaw.created_at,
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

    const getEstadoInfo = (estado: string) => {
        switch (estado) {
            case 'entregado':
                return { text: 'Entregado', pillClass: 'bg-green-500 text-white' };
            case 'listo':
                return { text: 'Listo para retirar', pillClass: 'bg-blue-500 text-white' };
            case 'preparando':
                return { text: 'En preparación', pillClass: 'bg-amber-500 text-white' };
            case 'pendiente':
                return { text: 'Pendiente', pillClass: 'bg-orange-500 text-white' };
            case 'cancelado':
                return { text: 'Cancelado', pillClass: 'bg-gray-500 text-white' };
            default:
                return { text: estado, pillClass: 'bg-gray-500 text-white' };
        }
    };



    if (!pedido) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Pedido no encontrado</p>
                    <button
                        onClick={() => router.push('/cafetin/mis-pedidos')}
                        className="mt-4 text-red-500 hover:text-red-600"
                    >
                        Volver
                    </button>
                </Card>
            </div>
        );
    }

    const estadoInfo = getEstadoInfo(pedido.status);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4 sticky top-16 z-10">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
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
                            <h2 className="text-sm text-gray-600 mb-1">Pedido #{pedido.id.slice(0, 8).toUpperCase()}</h2>
                            <h1 className="text-2xl font-bold text-neutral-900">
                                Detalle del Pedido
                            </h1>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-6 space-y-6">
                {/* Resumen del Pedido */}
                <Card className="bg-orange-50/80 shadow-md">
                    <div className="flex flex-row items-center justify-between gap-4 sm:gap-6">
                        {/* Contenido izquierdo */}
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg text-neutral-900 mb-3">Resumen del Pedido</h3>
                            <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-neutral-900 mb-3">
                                ${pedido.total.toFixed(2)}
                            </div>
                            <div className={`inline-block px-5 py-2 rounded-full ${estadoInfo.pillClass}`}>
                                <span className="font-bold uppercase text-sm tracking-wide">
                                    {estadoInfo.text}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600 mt-4">
                                {new Date(pedido.created_at).toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>
                        {/* Lottie derecha */}
                        <div className="flex-shrink-0">
                            <LottieAnimation path="/bag.json" className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 min-w-[80px] min-h-[80px]" />
                        </div>
                    </div>
                </Card>

                {/* Productos */}
                <Card className="bg-white shadow-md">
                    <h3 className="font-bold text-lg text-neutral-900 mb-4">Productos</h3>
                    <div className="space-y-4">
                        {pedido.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-start gap-4 py-3 border-b border-gray-100 last:border-0 last:pb-0">
                                <div className="flex-1 flex items-start gap-4 min-w-0">
                                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-amber-50 flex items-center justify-center flex-shrink-0">
                                        {item.imagen_url ? (
                                            <img
                                                src={item.imagen_url}
                                                alt={item.nombre || 'Producto'}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-2xl">🍦</span>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-semibold text-neutral-900">
                                            {item.nombre}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-0.5">
                                            {item.quantity}x ${item.price.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                                <span className="font-bold text-neutral-900 flex-shrink-0">
                                    ${(item.subtotal ?? item.price * item.quantity).toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}


