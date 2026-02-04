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
    estudiante: {
        nombres: string;
        apellidos: string;
    };
    fecha_pedido: string;
    estado: string;
    total: number;
    items_count: number;
    requiere_aprobacion: boolean;
}

export default function PedidosHijosPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [pedidos, setPedidos] = useState<Pedido[]>([]);
    const [loading, setLoading] = useState(true);
    const [estadoFilter, setEstadoFilter] = useState<string>('todos');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'representante' && profile.role !== 'padre') {
                router.push('/');
                return;
            }
            fetchPedidos();
        }
    }, [authLoading, profile]);

    const fetchPedidos = async () => {
        try {
            setLoading(true);

            // Obtener IDs de los hijos del representante
            const { data: hijos, error: hijosError } = await supabase
                .from('users')
                .select('id')
                .eq('representante_id', user?.id);

            if (hijosError) throw hijosError;

            if (!hijos || hijos.length === 0) {
                setPedidos([]);
                setLoading(false);
                return;
            }

            const hijosIds = hijos.map((h: any) => h.id);

            // Obtener pedidos de los hijos
            const { data: pedidosData, error: pedidosError } = await supabase
                .from('pedidos_cafetin')
                .select(`
                    id,
                    fecha_pedido,
                    estado,
                    total,
                    requiere_aprobacion_padre,
                    estudiante:users!pedidos_cafetin_estudiante_id_fkey(nombres, apellidos)
                `)
                .in('estudiante_id', hijosIds)
                .order('fecha_pedido', { ascending: false });

            if (pedidosError) throw pedidosError;

            // Contar items por pedido
            const pedidosConItems = await Promise.all(
                (pedidosData || []).map(async (pedido: any) => {
                    const { count } = await supabase
                        .from('items_pedido')
                        .select('*', { count: 'exact', head: true })
                        .eq('pedido_id', pedido.id);

                    const estudiante = Array.isArray(pedido.estudiante) ? pedido.estudiante[0] : pedido.estudiante;

                    return {
                        ...pedido,
                        items_count: count || 0,
                        requiere_aprobacion: pedido.requiere_aprobacion_padre,
                        estudiante: estudiante || { nombres: '', apellidos: '' }
                    };
                })
            );

            setPedidos(pedidosConItems);

        } catch (error: any) {
            console.error('Error fetching pedidos:', error);
            setToast({ message: 'Error al cargar pedidos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoBadge = (estado: string) => {
        const badges: { [key: string]: { variant: any; icon: string } } = {
            'pendiente_aprobacion': { variant: 'warning', icon: '⏳' },
            'pendiente': { variant: 'warning', icon: '⏱' },
            'preparando': { variant: 'info', icon: '🍳' },
            'listo': { variant: 'success', icon: '✓' },
            'entregado': { variant: 'default', icon: '✓' },
            'cancelado': { variant: 'danger', icon: '✗' }
        };
        return badges[estado] || { variant: 'default', icon: '•' };
    };

    const pedidosFiltrados = estadoFilter === 'todos'
        ? pedidos
        : pedidos.filter(p => p.estado === estadoFilter);

    const pedidosPendientesAprobacion = pedidos.filter(p => p.estado === 'pendiente_aprobacion').length;



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Cafetín</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Pedidos de mis Hijos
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
                {/* Alerta de pedidos pendientes */}
                {pedidosPendientesAprobacion > 0 && (
                    <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 mb-6">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">⚠️</span>
                            <div className="flex-1">
                                <h3 className="font-bold text-yellow-900 mb-1">
                                    {pedidosPendientesAprobacion} pedido(s) pendiente(s) de aprobación
                                </h3>
                                <p className="text-sm text-yellow-800">
                                    Tus hijos han solicitado pedidos que requieren tu aprobación
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filtros */}
                <div className="mb-6">
                    <p className="text-sm font-semibold text-gray-700 mb-3">FILTRAR POR ESTADO</p>
                    <div className="flex gap-3 overflow-x-auto pb-2">
                        {[
                            { value: 'todos', label: 'Todos', count: pedidos.length },
                            { value: 'pendiente_aprobacion', label: 'Pendientes', count: pedidos.filter(p => p.estado === 'pendiente_aprobacion').length },
                            { value: 'preparando', label: 'Preparando', count: pedidos.filter(p => p.estado === 'preparando').length },
                            { value: 'listo', label: 'Listos', count: pedidos.filter(p => p.estado === 'listo').length },
                            { value: 'entregado', label: 'Entregados', count: pedidos.filter(p => p.estado === 'entregado').length }
                        ].map((filtro) => (
                            <button
                                key={filtro.value}
                                onClick={() => setEstadoFilter(filtro.value)}
                                className={`px-6 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${estadoFilter === filtro.value
                                    ? 'bg-red-500 text-white'
                                    : 'bg-white text-gray-700 border-2 border-gray-200'
                                    }`}
                            >
                                {filtro.label} ({filtro.count})
                            </button>
                        ))}
                    </div>
                </div>

                {/* Lista de Pedidos */}
                {pedidosFiltrados.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">📦</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No hay pedidos
                        </h3>
                        <p className="text-gray-600">
                            {estadoFilter === 'todos'
                                ? 'Tus hijos no han realizado pedidos aún'
                                : `No hay pedidos en estado "${estadoFilter}"`
                            }
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pedidosFiltrados.map((pedido) => {
                            const estadoBadge = getEstadoBadge(pedido.estado);

                            return (
                                <Card key={pedido.id} className="p-5 hover:shadow-lg transition-all">
                                    <div className="flex items-center gap-4">
                                        {/* Icono del estado */}
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${pedido.estado === 'pendiente_aprobacion' ? 'bg-yellow-100' :
                                            pedido.estado === 'preparando' ? 'bg-orange-100' :
                                                pedido.estado === 'listo' ? 'bg-green-100' :
                                                    pedido.estado === 'entregado' ? 'bg-blue-100' :
                                                        'bg-gray-100'
                                            }`}>
                                            <span className="text-2xl">{estadoBadge.icon}</span>
                                        </div>

                                        {/* Info del pedido */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold text-neutral-900 text-lg">
                                                    {pedido.estudiante.nombres} {pedido.estudiante.apellidos}
                                                </h3>
                                                <Badge variant={estadoBadge.variant as any}>
                                                    {pedido.estado.replace('_', ' ')}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-2">
                                                {new Date(pedido.fecha_pedido).toLocaleDateString('es-ES', {
                                                    weekday: 'short',
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {pedido.items_count} {pedido.items_count === 1 ? 'producto' : 'productos'}
                                            </p>
                                        </div>

                                        {/* Total y acción */}
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-2xl font-bold text-neutral-900 mb-2">
                                                ${pedido.total.toFixed(2)}
                                            </p>
                                            {pedido.estado === 'pendiente_aprobacion' ? (
                                                <Link href={`/cafetin/padre/aprobar/${pedido.id}`}>
                                                    <button className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-6 py-2 rounded-lg transition-colors">
                                                        Revisar
                                                    </button>
                                                </Link>
                                            ) : (
                                                <Link href={`/cafetin/padre/detalle/${pedido.id}`}>
                                                    <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-6 py-2 rounded-lg transition-colors">
                                                        Ver
                                                    </button>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </Card>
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
                        onClick={() => router.push('/cafetin/padre/pedidos')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z" />
                        </svg>
                        <span className="text-xs font-semibold">Pedidos</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-xs">Pagos</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-xs">Perfil</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

