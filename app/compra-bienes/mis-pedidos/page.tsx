'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pedido {
    id: string;
    total: number;
    status: string;
    items: Array<{ item_id: string; quantity: number; price: number; nombre?: string }>;
    created_at: string;
}

export default function MisPedidosBienesPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth();
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && user) {
            fetchPedidos();
            subscribeToChanges();
        }
    }, [authLoading, user]);

    const subscribeToChanges = () => {
        if (!user) return;

        const channel = supabase
            .channel('bienes_pedidos_changes')
            .on('postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bienes_pedidos',
                    filter: `user_id=eq.${user.id}`
                },
                () => {
                    fetchPedidos();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    };

    const fetchPedidos = async () => {
        try {
            setLoading(true);

            const { data: pedidosRaw, error } = await supabase
                .from('bienes_pedidos')
                .select('*')
                .eq('user_id', user?.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            // Resolver nombres de productos
            const itemIds = Array.from(new Set(
                (pedidosRaw || []).flatMap((p: any) => p.items.map((i: any) => i.item_id))
            ));

            const { data: productos } = await supabase
                .from('bienes_items')
                .select('id, nombre')
                .in('id', itemIds);

            const productosMap = new Map(productos?.map((p: any) => [p.id, p.nombre]) || []);

            const pedidosMapped = (pedidosRaw || []).map((p: any) => ({
                ...p,
                items: p.items.map((item: any) => ({
                    ...item,
                    nombre: productosMap.get(item.item_id) || 'Producto desconocido'
                }))
            }));

            setPedidos(pedidosMapped);

        } catch (error: any) {
            console.error('Error fetching pedidos:', error);
            setToast({ message: 'Error al cargar pedidos', type: 'error' });
        } finally {
            setLoading(false);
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



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Compra de Bienes</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Mis Pedidos
                        </h1>
                    </div>
                    <button
                        onClick={() => router.push('/compra-bienes')}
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
                            <LottieAnimation path="/shopping-cart.json" className="w-24 h-24 sm:w-28 sm:h-28 min-h-[96px]" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">No tienes pedidos</h3>
                        <p className="text-gray-600 mb-6">Realiza tu primera compra</p>
                        <button
                            onClick={() => router.push('/compra-bienes')}
                            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
                        >
                            Ver Productos
                        </button>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pedidos.map(pedido => (
                            <Card
                                key={pedido.id}
                                className="p-6 hover:shadow-xl transition-shadow cursor-pointer"
                                onClick={() => router.push(`/compra-bienes/pedido/${pedido.id}`)}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">
                                            Pedido #{pedido.id.slice(0, 8).toUpperCase()}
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
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-purple-600">
                                            ${pedido.total.toFixed(2)}
                                        </p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${getEstadoColor(pedido.status)}`}>
                                            {pedido.status.toUpperCase()}
                                        </span>
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <p className="text-sm font-semibold text-gray-700 mb-2">Productos:</p>
                                    <div className="space-y-1">
                                        {pedido.items.slice(0, 3).map((item, idx) => (
                                            <p key={idx} className="text-sm text-gray-600">
                                                {item.quantity}x {item.nombre}
                                            </p>
                                        ))}
                                        {pedido.items.length > 3 && (
                                            <p className="text-sm text-gray-500 italic">
                                                +{pedido.items.length - 3} más...
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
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

