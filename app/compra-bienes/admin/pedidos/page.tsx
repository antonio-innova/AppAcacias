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
    user_id: string;
    user: { full_name: string };
    items: Array<{ item_id: string; quantity: number; price: number; nombre?: string }>;
    total: number;
    status: string;
    created_at: string;
}

export default function GestorPedidosBienesPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin', 'profesor']);
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('todos');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPedidos();
        }
    }, [authLoading, profile]);

    const fetchPedidos = async () => {
        try {
            setLoading(true);

            let query = supabase
                .from('bienes_pedidos')
                .select('*')
                .order('created_at', { ascending: false });

            if (filtroEstado !== 'todos') {
                query = query.eq('status', filtroEstado);
            }

            const { data: pedidosRaw, error } = await query;

            if (error) throw error;

            // Resolver nombres de usuarios
            const userIds = Array.from(new Set(
                (pedidosRaw || []).map((p: any) => p.user_id).filter(Boolean)
            ));

            const { data: usuarios } = await supabase
                .from('profiles')
                .select('id, full_name')
                .in('id', userIds);

            const usuariosMap = new Map(usuarios?.map((u: any) => [u.id, u.full_name]) || []);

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
                user: { full_name: usuariosMap.get(p.user_id) || 'Usuario desconocido' },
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

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPedidos();
        }
    }, [filtroEstado, authLoading, profile]);

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-red-100 text-red-700',
            'preparando': 'bg-yellow-100 text-yellow-700',
            'listo': 'bg-green-100 text-green-700',
            'entregado': 'bg-blue-100 text-blue-700',
            'cancelado': 'bg-gray-100 text-gray-700'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700';
    };



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Gestor de Pedidos - Bienes
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Filtros */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {['todos', 'pendiente', 'preparando', 'listo', 'entregado', 'cancelado'].map(estado => (
                        <button
                            key={estado}
                            onClick={() => setFiltroEstado(estado)}
                            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${filtroEstado === estado
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            {estado.charAt(0).toUpperCase() + estado.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Lista de pedidos */}
                <div className="space-y-4">
                    {pedidos.length === 0 ? (
                        <Card className="p-12 text-center flex flex-col items-center gap-4">
                            <LottieAnimation
                                path="/empty-warning.json"
                                className="w-28 h-28 sm:w-32 sm:h-32"
                            />
                            <p
                                className="text-gray-700"
                                style={{ fontSize: '1.6rem', fontWeight: 600 }}
                            >
                                No hay pedidos {filtroEstado !== 'todos' && `en estado "${filtroEstado}"`}
                            </p>
                        </Card>
                    ) : (
                        pedidos.map(pedido => (
                            <Card
                                key={pedido.id}
                                className="p-6 hover:shadow-xl transition-shadow cursor-pointer"
                                onClick={() => router.push(`/compra-bienes/admin/pedidos/${pedido.id}`)}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="text-sm text-gray-600 mb-1">
                                            Pedido #{pedido.id.slice(0, 8).toUpperCase()}
                                        </p>
                                        <p className="font-semibold text-gray-900">
                                            {pedido.user?.full_name || 'Usuario'}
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
                        ))
                    )}
                </div>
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

