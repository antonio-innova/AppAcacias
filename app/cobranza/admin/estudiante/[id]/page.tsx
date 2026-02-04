'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { IconCheckCircle, IconClock, IconXCircle, IconCalendar, IconPlus } from '@/components/ui/icons';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Deuda {
    id: string;
    descripcion: string;
    monto: number;
    tipo: string;
    fecha_vencimiento: string;
    estado: string;
    created_at: string;
}

interface Estudiante {
    id: string;
    full_name: string;
    email: string;
}

export default function DetalleEstudianteDeudaPage() {
    const router = useRouter();
    const params = useParams();
    const estudianteId = params?.id as string;
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [estudiante, setEstudiante] = useState<Estudiante | null>(null);
    const [deudas, setDeudas] = useState<Deuda[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile && estudianteId) {
            fetchData();
        }
    }, [authLoading, profile, estudianteId]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Obtener estudiante
            const { data: estudianteData, error: estudianteError } = await supabase
                .from('profiles')
                .select('id, full_name, email')
                .eq('id', estudianteId)
                .maybeSingle();

            if (estudianteError) throw estudianteError;
            setEstudiante(estudianteData);

            // Obtener deudas
            const { data: deudasData, error: deudasError } = await supabase
                .from('deudas')
                .select('*')
                .eq('estudiante_id', estudianteId)
                .order('created_at', { ascending: false });

            if (deudasError) throw deudasError;
            setDeudas(deudasData || []);

        } catch (error: any) {
            console.error('Error fetching data:', error);
            setToast({ message: 'Error al cargar información', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-red-100 text-red-700',
            'pagado': 'bg-green-100 text-green-700',
            'vencido': 'bg-gray-100 text-gray-700',
            'verificando': 'bg-yellow-100 text-yellow-700'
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

    // Calcular totales
    const totalPendiente = deudas
        .filter(d => d.estado === 'pendiente' || d.estado === 'vencido')
        .reduce((sum, d) => sum + Number(d.monto), 0);

    const totalPagado = deudas
        .filter(d => d.estado === 'pagado')
        .reduce((sum, d) => sum + Number(d.monto), 0);

    

    if (!estudiante) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Estudiante no encontrado</p>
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
                            {estudiante.full_name}
                        </h1>
                        <p className="text-sm text-gray-600">{estudiante.email}</p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Resumen */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <Card className="p-6 bg-gradient-to-br from-red-50 to-orange-50">
                        <p className="text-sm text-gray-600 mb-1">Total Pendiente</p>
                        <p className="text-4xl font-bold text-red-700">${totalPendiente.toFixed(2)}</p>
                        <p className="text-sm text-gray-600 mt-2">
                            {deudas.filter(d => d.estado === 'pendiente' || d.estado === 'vencido').length} deudas
                        </p>
                    </Card>
                    <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100">
                        <p className="text-sm text-gray-600 mb-1">Total Pagado</p>
                        <p className="text-4xl font-bold text-green-700">${totalPagado.toFixed(2)}</p>
                        <p className="text-sm text-gray-600 mt-2">
                            {deudas.filter(d => d.estado === 'pagado').length} pagos
                        </p>
                    </Card>
                </div>

                {/* Acciones */}
                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => router.push('/cobranza/admin/nueva-deuda')}
                        className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2"
                    >
                        <IconPlus className="w-5 h-5" />
                        Añadir Deuda
                    </button>
                </div>

                {/* Lista de deudas */}
                <h3 className="font-bold text-lg mb-4 text-gray-800">Historial de Deudas</h3>
                
                {deudas.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="flex justify-center mb-4">
                            <IconCheckCircle className="w-16 h-16 text-green-600" />
                        </div>
                        <p className="text-gray-500">No hay deudas registradas</p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {deudas.map((deuda) => (
                            <Card key={deuda.id} className="p-6">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                deuda.estado === 'pagado' ? 'bg-green-100 text-green-600' :
                                                deuda.estado === 'verificando' ? 'bg-yellow-100 text-yellow-600' :
                                                'bg-red-100 text-red-600'
                                            }`}>
                                                {deuda.estado === 'pagado' ? <IconCheckCircle className="w-6 h-6" /> :
                                                    deuda.estado === 'verificando' ? <IconClock className="w-6 h-6" /> : <IconXCircle className="w-6 h-6" />}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900">
                                                    {getTipoLabel(deuda.tipo)}
                                                </h4>
                                                <p className="text-sm text-gray-600">{deuda.descripcion}</p>
                                            </div>
                                        </div>
                                        <div className="ml-13 space-y-1 text-sm text-gray-600">
                                            {deuda.fecha_vencimiento && (
                                                <p className="flex items-center gap-2">
                                                    <IconCalendar className="w-4 h-4 flex-shrink-0" />
                                                    Vencimiento: {new Date(deuda.fecha_vencimiento).toLocaleDateString('es-ES', {
                                                        day: '2-digit',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })}
                                                </p>
                                            )}
                                            <p className="flex items-center gap-2">
                                                <IconCalendar className="w-4 h-4 flex-shrink-0" />
                                                Creada: {new Date(deuda.created_at).toLocaleDateString('es-ES', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-neutral-900 mb-2">
                                            ${deuda.monto.toFixed(2)}
                                        </p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEstadoColor(deuda.estado)}`}>
                                            {deuda.estado.toUpperCase()}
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

