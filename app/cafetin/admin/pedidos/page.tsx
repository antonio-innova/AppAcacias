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
    user_id: string;
    total: number;
    status: string;
    created_at: string;
    alumno?: {
        full_name?: string | null;
    };
    items: Array<{
        item_id: string;
        quantity: number;
        price: number;
        nombre?: string;
    }>;
}

export default function GestorPedidosPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin', 'personal_cafetin', 'coordinador']);
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [filtroEstado, setFiltroEstado] = useState('Todos');
    const [loading, setLoading] = useState(true);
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
                .from('cafetin_pedidos')
                .select(`
                    *,
                    alumno:profiles!cafetin_pedidos_user_id_fkey(full_name)
                `)
                .in('status', ['pendiente', 'preparando', 'listo'])
                .order('created_at', { ascending: false });

            if (error) throw error;

            const pedidosRaw = (data || []) as any[];

            const itemIds = Array.from(new Set(pedidosRaw.flatMap(p => (p.items || []).map((i: any) => i.item_id)).filter(Boolean)));
            let productosMap: Record<string, string> = {};
            if (itemIds.length > 0) {
                const { data: productos } = await supabase
                    .from('cafetin_items')
                    .select('id, nombre')
                    .in('id', itemIds);
                productosMap = Object.fromEntries((productos || []).map((p: any) => [p.id, p.nombre]));
            }

            const mapped: Pedido[] = pedidosRaw.map((p: any) => ({
                id: p.id,
                user_id: p.user_id,
                total: Number(p.total) || 0,
                status: p.status || 'pendiente',
                created_at: p.created_at,
                alumno: p.alumno || undefined,
                items: (p.items || []).map((i: any) => ({
                    item_id: i.item_id,
                    quantity: i.quantity ?? i.cantidad ?? 0,
                    price: i.price ?? i.precio ?? 0,
                    nombre: productosMap[i.item_id] || 'Producto'
                }))
            }));

            setPedidos(mapped);

        } catch (error: any) {
            console.error('Error fetching pedidos:', error);
            setToast({ message: 'Error al cargar pedidos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-red-100 text-red-700',
            'preparando': 'bg-yellow-100 text-yellow-700',
            'listo': 'bg-green-100 text-green-700',
            'entregado': 'bg-gray-100 text-gray-700',
            'cancelado': 'bg-gray-100 text-gray-500'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700';
    };

    const pedidosFiltrados = filtroEstado === 'Todos'
        ? pedidos
        : pedidos.filter(p => p.status === filtroEstado.toLowerCase());



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4 sticky top-16 z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between">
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
                                    Pedidos Activos
                                </h1>
                            </div>
                        </div>
                        <button className="text-gray-600 hover:text-gray-900">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </button>
                    </div>

                    {/* Filtros */}
                    <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                        {['Todos', 'Pendiente', 'Preparando', 'Listo'].map((estado) => (
                            <button
                                key={estado}
                                onClick={() => setFiltroEstado(estado)}
                                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${filtroEstado === estado
                                    ? 'bg-red-500 text-white'
                                    : 'bg-white text-gray-700 border-2 border-gray-200'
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
                    <Card className="p-12 text-center flex flex-col items-center justify-center gap-3 min-h-[260px]">
                        <LottieAnimation
                            path="/basket-bag.json"
                            className="w-28 h-28 sm:w-32 sm:h-32 mb-4 mx-auto"
                        />
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No hay pedidos {filtroEstado !== 'Todos' && filtroEstado.toLowerCase()}
                        </h3>
                        <p className="text-gray-600">
                            Los pedidos aparecerán aquí cuando sean realizados
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pedidosFiltrados.map((pedido) => (
                            <Card key={pedido.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h3 className="font-bold text-neutral-900 text-lg mb-1">
                                                Pedido #{pedido.id.slice(0, 8).toUpperCase()}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {pedido.alumno?.full_name || 'Cliente'}
                                            </p>
                                        </div>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEstadoColor(pedido.status)}`}>
                                            {pedido.status.charAt(0).toUpperCase() + pedido.status.slice(1)}
                                        </span>
                                    </div>

                                    {/* Items del pedido */}
                                    <div className="mb-3">
                                        {pedido.items?.slice(0, 2).map((item, index) => (
                                            <p key={index} className="text-sm text-gray-700">
                                                {item.quantity}x {item.nombre || 'Producto'}
                                            </p>
                                        ))}
                                        {pedido.items?.length > 2 && (
                                            <p className="text-sm text-gray-500">
                                                +{pedido.items.length - 2} más...
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t">
                                        <span className="text-2xl font-bold text-neutral-900">
                                            ${pedido.total.toFixed(2)}
                                        </span>
                                        <Link href={`/cafetin/admin/pedidos/${pedido.id}`}>
                                            <button className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        </Link>
                                    </div>
                                </div>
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
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
                        </svg>
                        <span className="text-xs font-semibold">Cafetín</span>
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
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-xs">Calendario</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

