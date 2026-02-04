'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { IconClipboardList, IconCheckCircle, IconClock, IconXCircle, IconCircle, IconCalendar } from '@/components/ui/icons';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pago {
    id: string;
    deuda_id: string;
    monto: number;
    estado: string;
    fecha_pago: string;
    deuda: {
        descripcion: string;
        tipo: string;
        estudiante_id: string;
    };
    estudiante: {
        full_name: string;
    };
}

export default function HistorialPagosAdminPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [pagos, setPagos] = useState<Pago[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtroEstado, setFiltroEstado] = useState('todos');
    const [busqueda, setBusqueda] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPagos();
        }
    }, [authLoading, profile, filtroEstado]);

    const fetchPagos = async () => {
        try {
            setLoading(true);

            let query = supabase
                .from('pagos')
                .select('*')
                .order('fecha_pago', { ascending: false });

            if (filtroEstado !== 'todos') {
                query = query.eq('estado', filtroEstado);
            }

            const { data: pagosRaw, error } = await query;

            if (error) throw error;

            // Obtener deudas
            const deudaIds = Array.from(new Set((pagosRaw || []).map((p: any) => p.deuda_id)));
            const { data: deudas } = await supabase
                .from('deudas')
                .select('id, descripcion, tipo, estudiante_id')
                .in('id', deudaIds);

            const deudasMap = new Map(deudas?.map((d: any) => [d.id, d]) || []);

            // Obtener estudiantes
            const estudianteIds = Array.from(new Set(deudas?.map((d: any) => d.estudiante_id) || []));
            const { data: estudiantes } = await supabase
                .from('profiles')
                .select('id, full_name')
                .in('id', estudianteIds);

            const estudiantesMap = new Map(estudiantes?.map((e: any) => [e.id, e.full_name]) || []);

            const pagosMapped = (pagosRaw || []).map((p: any) => {
                const deuda: any = deudasMap.get(p.deuda_id);
                return {
                    ...p,
                    deuda: deuda || { descripcion: '', tipo: '', estudiante_id: '' },
                    estudiante: { full_name: estudiantesMap.get(deuda?.estudiante_id || '') || 'Desconocido' }
                };
            });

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

    const pagosFiltrados = pagos.filter(p =>
        p.estudiante.full_name.toLowerCase().includes(busqueda.toLowerCase()) ||
        p.deuda.descripcion.toLowerCase().includes(busqueda.toLowerCase())
    );

    // Estadísticas
    const totalPagado = pagos
        .filter(p => p.estado === 'pagado')
        .reduce((sum, p) => sum + Number(p.monto), 0);

    const totalPendiente = pagos
        .filter(p => p.estado === 'verificando')
        .reduce((sum, p) => sum + Number(p.monto), 0);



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
                        <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Historial de Pagos
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Estadísticas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
                        <p className="text-sm text-gray-600 mb-1">Total Recaudado</p>
                        <p className="text-3xl font-bold text-green-700">${totalPagado.toFixed(2)}</p>
                    </Card>
                    <Card className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100">
                        <p className="text-sm text-gray-600 mb-1">En Verificación</p>
                        <p className="text-3xl font-bold text-yellow-700">${totalPendiente.toFixed(2)}</p>
                    </Card>
                    <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100">
                        <p className="text-sm text-gray-600 mb-1">Total Pagos</p>
                        <p className="text-3xl font-bold text-blue-700">{pagos.length}</p>
                    </Card>
                </div>

                {/* Búsqueda */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por estudiante o descripción..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                    />
                    <svg className="w-5 h-5 text-gray-400 absolute ml-4 mt-[-2rem]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>

                {/* Filtros */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {['todos', 'pagado', 'verificando', 'rechazado'].map(estado => (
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
                {pagosFiltrados.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="flex justify-center mb-4">
                            <IconClipboardList className="w-16 h-16 text-gray-400" />
                        </div>
                        <p className="text-gray-500">No se encontraron pagos</p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pagosFiltrados.map((pago) => (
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
                                                    {pago.estudiante.full_name}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    {getTipoLabel(pago.deuda.tipo)} - {pago.deuda.descripcion}
                                                </p>
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-600 ml-13 flex items-center gap-2">
                                            <IconCalendar className="w-4 h-4 flex-shrink-0" />
                                            {new Date(pago.fecha_pago).toLocaleDateString('es-ES', {
                                                day: '2-digit',
                                                month: 'long',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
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

