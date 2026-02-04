'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pedido {
    id: string;
    total: number;
    status: 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'cancelado' | string;
    created_at: string;
    items: Array<{
        item_id: string;
        quantity: number;
        price: number;
        nombre?: string;
    }>;
}

export default function MisPedidosPage() {
    const { user, profile, loading: authLoading } = useRequireAuth();
    const router = useRouter();
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPedidos();
            subscribePedidos();
        }
    }, [authLoading, profile]);

    const fetchPedidos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('cafetin_pedidos')
                .select('*')
                .eq('user_id', user?.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const pedidosRaw = (data || []) as any[];
            const itemIds = Array.from(
                new Set(
                    pedidosRaw.flatMap(p => (p.items || []).map((i: any) => i.item_id))
                )
            ).filter(Boolean);

            let productosMap: Record<string, string> = {};
            if (itemIds.length > 0) {
                const { data: productos } = await supabase
                    .from('cafetin_items')
                    .select('id, nombre')
                    .in('id', itemIds);
                productosMap = Object.fromEntries((productos || []).map((p: any) => [p.id, p.nombre]));
            }

            const pedidosNorm: Pedido[] = pedidosRaw.map((p: any) => ({
                id: p.id,
                total: Number(p.total) || 0,
                status: p.status || 'pendiente',
                created_at: p.created_at,
                items: (p.items || []).map((i: any) => ({
                    item_id: i.item_id,
                    quantity: i.quantity ?? i.cantidad ?? 0,
                    price: i.price ?? i.precio ?? 0,
                    nombre: productosMap[i.item_id] || 'Producto'
                }))
            }));

            setPedidos(pedidosNorm);

        } catch (error: any) {
            console.error('Error fetching pedidos:', error);
            setToast({ message: 'Error al cargar pedidos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const subscribePedidos = () => {
        if (!user?.id) return;

        supabase
            .channel(`cafetin_pedidos:user:${user.id}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'cafetin_pedidos',
                    filter: `user_id=eq.${user.id}`
                },
                (payload: any) => {
                    // Refrescar al recibir cambios (insert/update/delete)
                    fetchPedidos();
                }
            )
            .subscribe();
    };

    const getEstadoBadge = (estado: string) => {
        switch (estado) {
            case 'entregado':
                return { text: 'Entregado', variant: 'success' as const, color: 'bg-green-100 text-green-600' };
            case 'listo':
                return { text: 'Listo', variant: 'success' as const, color: 'bg-blue-100 text-blue-600' };
            case 'preparando':
                return { text: 'Preparando', variant: 'warning' as const, color: 'bg-orange-100 text-orange-600' };
            case 'pendiente':
                return { text: 'Pendiente', variant: 'warning' as const, color: 'bg-yellow-100 text-yellow-600' };
            case 'cancelado':
                return { text: 'Cancelado', variant: 'danger' as const, color: 'bg-red-100 text-red-600' };
            default:
                return { text: estado, variant: 'default' as const, color: 'bg-gray-100 text-gray-600' };
        }
    };



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">{profile?.nombres} {profile?.apellidos}</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Mis Pedidos
                        </h1>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {pedidos.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="flex justify-center mb-4">
                            <LottieAnimation path="/exclamation.json" className="w-24 h-24 sm:w-28 sm:h-28 min-h-[96px]" />
                        </div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            Sin pedidos aún
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Haz tu primer pedido en el menú del cafetín
                        </p>
                        <button
                            onClick={() => router.push('/cafetin')}
                            className="bg-red-500 hover:bg-red-600 text-white font-bold px-8 py-3 rounded-xl transition-colors"
                        >
                            Ver Menú
                        </button>
                    </Card>
                ) : (
                    <div className="space-y-6">
                        {pedidos.map((pedido) => {
                            const estadoInfo = getEstadoBadge(pedido.status);
                            const primerItem = pedido.items[0];
                            const masItems = pedido.items.length - 1;

                            return (
                                <Link key={pedido.id} href={`/cafetin/pedido/${pedido.id}`} className="block">
                                    <Card className="p-5 hover:shadow-lg transition-all cursor-pointer">
                                        <div className="flex items-start gap-4">
                                            {/* Icon de estado */}
                                            <div className={`w-12 h-12 ${estadoInfo.color} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                                                {pedido.status === 'entregado' && <span className="text-2xl">✓</span>}
                                                {pedido.status === 'listo' && <span className="text-2xl">✓</span>}
                                                {pedido.status === 'preparando' && <span className="text-2xl">🍳</span>}
                                                {pedido.status === 'pendiente' && <span className="text-2xl">⏱</span>}
                                                {pedido.status === 'cancelado' && <span className="text-2xl">✗</span>}
                                            </div>

                                            {/* Info del pedido */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-bold text-neutral-900 text-lg mb-1">
                                                    Pedido #{pedido.id.substring(0, 8)}
                                                </h3>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {primerItem?.nombre}
                                                    {masItems > 0 && ` + ${masItems} más`}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(pedido.created_at).toLocaleDateString('es-ES', {
                                                        day: '2-digit',
                                                        month: 'long',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>

                                            {/* Estado y Total - apilados en mobile */}
                                            <div className="flex flex-col items-end justify-center gap-2 flex-shrink-0">
                                                <Badge variant={estadoInfo.variant}>
                                                    {estadoInfo.text}
                                                </Badge>
                                                <p className="text-xl sm:text-2xl font-bold text-neutral-900">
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
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span className="text-xs">Cafetín</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/carrito')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-xs">Carrito</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/mis-pedidos')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm4 18H6V4h7v5h5v11z" />
                        </svg>
                        <span className="text-xs font-semibold">Pedidos</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

