'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { IconClipboardList, IconCheckCircle, IconClock, IconXCircle, IconCircle, IconCalendar, IconBuildingOffice, IconDevicePhoneMobile } from '@/components/ui/icons';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pago {
    id: string;
    deuda_id: string;
    monto: number;
    metodo_pago: string;
    banco: string;
    fecha_pago: string;
    estado: string;
    deuda: {
        descripcion: string;
        tipo: string;
    };
}

export default function HistorialPagosPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth();
    const [pagos, setPagos] = useState<Pago[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('todos');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && user) {
            fetchPagos();
        }
    }, [authLoading, user, filtroEstado]);

    const fetchPagos = async () => {
        try {
            setLoading(true);

            // Obtener pagos del usuario
            let query = supabase
                .from('pagos')
                .select('*')
                .eq('usuario_id', user?.id)
                .order('fecha_pago', { ascending: false });

            if (filtroEstado !== 'todos') {
                query = query.eq('estado', filtroEstado);
            }

            const { data: pagosRaw, error } = await query;

            if (error) throw error;

            // Obtener detalles de las deudas
            const deudaIds = Array.from(new Set(
                (pagosRaw || []).map((p: any) => p.deuda_id)
            ));

            const { data: deudas } = await supabase
                .from('deudas')
                .select('id, descripcion, tipo')
                .in('id', deudaIds);

            const deudasMap = new Map(deudas?.map((d: any) => [d.id, d]) || []);

            const pagosMapped = (pagosRaw || []).map((p: any) => ({
                ...p,
                deuda: deudasMap.get(p.deuda_id) || { descripcion: 'Deuda desconocida', tipo: 'otro' }
            }));

            setPagos(pagosMapped);

        } catch (error: any) {
            console.error('Error fetching pagos:', error);
            setToast({ message: 'Error al cargar historial', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'verificando': 'bg-yellow-100 text-yellow-700',
            'pagado': 'bg-green-100 text-green-700',
            'rechazado': 'bg-red-100 text-red-700',
            'pendiente': 'bg-gray-100 text-gray-700'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700';
    };

    const getTipoLabel = (tipo: string) => {
        const labels: { [key: string]: string } = {
            'mensualidad': 'Mensualidad',
            'inscripcion': 'Inscripción',
            'actividad': 'Actividad',
            'otro': 'Otro'
        };
        return labels[tipo] || tipo;
    };



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Cobranza</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Historial de Pagos
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Filtros */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {['todos', 'verificando', 'pagado', 'rechazado'].map(estado => (
                        <button
                            key={estado}
                            onClick={() => setFiltroEstado(estado)}
                            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${filtroEstado === estado
                                    ? 'bg-red-600 text-white'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            {estado.charAt(0).toUpperCase() + estado.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Lista de pagos */}
                {pagos.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="flex justify-center mb-4">
                            <IconClipboardList className="w-16 h-16 text-gray-400" />
                        </div>
                        <p className="text-gray-500">
                            No hay pagos {filtroEstado !== 'todos' && `en estado "${filtroEstado}"`}
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pagos.map((pago) => (
                            <Card key={pago.id} className="p-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${pago.estado === 'pagado' ? 'bg-green-100 text-green-600' :
                                                    pago.estado === 'verificando' ? 'bg-yellow-100 text-yellow-600' :
                                                        pago.estado === 'rechazado' ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {pago.estado === 'pagado' ? <IconCheckCircle className="w-6 h-6" /> :
                                                    pago.estado === 'verificando' ? <IconClock className="w-6 h-6" /> :
                                                        pago.estado === 'rechazado' ? <IconXCircle className="w-6 h-6" /> : <IconCircle className="w-6 h-6" />}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900">
                                                    {getTipoLabel(pago.deuda.tipo)}
                                                </h3>
                                                <p className="text-sm text-gray-600">{pago.deuda.descripcion}</p>
                                            </div>
                                        </div>
                                        <div className="ml-13 space-y-1 text-sm text-gray-600">
                                            <p className="flex items-center gap-2">
                                                <IconCalendar className="w-4 h-4 flex-shrink-0" />
                                                {new Date(pago.fecha_pago).toLocaleDateString('es-ES', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <IconBuildingOffice className="w-4 h-4 flex-shrink-0" />
                                                {pago.banco}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <IconDevicePhoneMobile className="w-4 h-4 flex-shrink-0" />
                                                {pago.metodo_pago === 'pago_movil' ? 'Pago Móvil' : 'Transferencia'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-neutral-900 mb-2">
                                            ${pago.monto.toFixed(2)}
                                        </p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEstadoColor(pago.estado)}`}>
                                            {pago.estado.toUpperCase()}
                                        </span>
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
