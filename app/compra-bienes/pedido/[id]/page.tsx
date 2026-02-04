'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pedido {
    id: string;
    user_id: string;
    total: number;
    status: string;
    items: Array<{ item_id: string; quantity: number; price: number; nombre?: string; talla?: string; color?: string }>;
    metodo_pago?: string;
    banco?: string;
    telefono_pago?: string;
    referencia_pago?: string;
    created_at: string;
}

export default function DetallePedidoBienesPage() {
    const router = useRouter();
    const params = useParams();
    const pedidoId = params?.id as string;
    const { user, loading: authLoading } = useRequireAuth();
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

            const { data: pedidoRaw, error } = await supabase
                .from('bienes_pedidos')
                .select('*')
                .eq('id', pedidoId)
                .eq('user_id', user?.id)
                .maybeSingle();

            if (error) throw error;
            if (!pedidoRaw) {
                setToast({ message: 'Pedido no encontrado', type: 'error' });
                return;
            }

            // Resolver nombres de productos
            const itemIds = pedidoRaw.items.map((i: any) => i.item_id);
            const { data: productos } = await supabase
                .from('bienes_items')
                .select('id, nombre')
                .in('id', itemIds);

            const productosMap = new Map(productos?.map((p: any) => [p.id, p.nombre]) || []);

            const mapped: Pedido = {
                ...pedidoRaw,
                items: pedidoRaw.items.map((item: any) => ({
                    ...item,
                    nombre: productosMap.get(item.item_id) || 'Producto desconocido'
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
                        className="mt-4 text-purple-500 hover:text-purple-600"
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
            <div className="bg-white border-b px-6 py-4">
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
                            <h2 className="text-sm text-gray-600 mb-1">Pedido #{pedido.id.slice(0, 8).toUpperCase()}</h2>
                            <h1 className="text-2xl font-bold text-neutral-900">
                                Detalle del Pedido
                            </h1>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 space-y-4">
                {/* Estado y Total */}
                <Card className="p-8 text-center bg-gradient-to-br from-purple-50 to-pink-50">
                    <div className="flex justify-center mb-4">
                        <LottieAnimation path="/compra.json" className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 min-h-[80px]" />
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-4 ${getEstadoColor(pedido.status)}`}>
                        {pedido.status.toUpperCase()}
                    </span>
                    <div className="text-5xl font-bold text-neutral-900 mb-2">
                        ${pedido.total.toFixed(2)}
                    </div>
                    <p className="text-sm text-gray-600">
                        {new Date(pedido.created_at).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'long',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </p>
                </Card>

                {/* Productos */}
                <Card className="p-6">
                    <h3 className="font-bold text-lg mb-4 text-gray-800">Productos</h3>
                    <div className="space-y-3">
                        {pedido.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-start pb-3 border-b last:border-0">
                                <div className="flex-1">
                                    <p className="font-semibold text-gray-800">{item.nombre}</p>
                                    <div className="flex gap-2 mt-1">
                                        {item.talla && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                Talla: {item.talla}
                                            </span>
                                        )}
                                        {item.color && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                {item.color}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 mt-1">
                                        {item.quantity}x ${item.price.toFixed(2)}
                                    </p>
                                </div>
                                <span className="font-bold text-gray-800">
                                    ${(item.price * item.quantity).toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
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

