'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Cita {
    id: string;
    fecha: string;
    hora_inicio: string;
    hora_fin: string;
    motivo: string;
    estado: string;
    observaciones: string;
    representante: {
        full_name: string;
        email: string;
    };
    estudiante: {
        full_name: string;
    };
}

export default function DetalleCitaPage() {
    const router = useRouter();
    const params = useParams();
    const citaId = params?.id as string;
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [cita, setCita] = useState<Cita | null>(null);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile && citaId) {
            fetchCita();
        }
    }, [authLoading, profile, citaId]);

    const fetchCita = async () => {
        try {
            setLoading(true);

            const { data: citaRaw, error } = await supabase
                .from('citas')
                .select('*')
                .eq('id', citaId)
                .maybeSingle();

            if (error) throw error;
            if (!citaRaw) {
                setToast({ message: 'Cita no encontrada', type: 'error' });
                return;
            }

            // Obtener representante
            const { data: representante } = await supabase
                .from('profiles')
                .select('full_name, email')
                .eq('id', citaRaw.representante_id)
                .maybeSingle();

            // Obtener estudiante
            const { data: estudiante } = await supabase
                .from('profiles')
                .select('full_name')
                .eq('id', citaRaw.estudiante_id)
                .maybeSingle();

            setCita({
                ...citaRaw,
                representante: representante || { full_name: 'Desconocido', email: '' },
                estudiante: estudiante || { full_name: 'Desconocido' }
            });

        } catch (error: any) {
            console.error('Error fetching cita:', error);
            setToast({ message: 'Error al cargar cita', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const cambiarEstado = async (nuevoEstado: string) => {
        try {
            const { error } = await supabase
                .from('citas')
                .update({ estado: nuevoEstado })
                .eq('id', citaId);

            if (error) throw error;

            setToast({ message: 'Estado actualizado', type: 'success' });
            fetchCita();

        } catch (error: any) {
            console.error('Error updating estado:', error);
            setToast({ message: 'Error al actualizar', type: 'error' });
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-yellow-100 text-yellow-700',
            'confirmada': 'bg-blue-100 text-blue-700',
            'completada': 'bg-green-100 text-green-700',
            'cancelada': 'bg-red-100 text-red-700'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700';
    };

    

    if (!cita) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Cita no encontrada</p>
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
                <div className="max-w-4xl mx-auto flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Cita</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Detalles de la Cita
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 space-y-6">
                {/* Información Principal */}
                <Card className="p-6">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="font-bold text-xl text-gray-900 mb-2">
                                {cita.representante.full_name}
                            </h3>
                            <p className="text-sm text-gray-600">{cita.representante.email}</p>
                        </div>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEstadoColor(cita.estado)}`}>
                            {cita.estado.toUpperCase()}
                        </span>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3 text-gray-700">
                            <span className="text-2xl">📅</span>
                            <div>
                                <p className="font-semibold">
                                    {new Date(cita.fecha).toLocaleDateString('es-ES', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </p>
                                <p className="text-sm text-gray-600">
                                    {cita.hora_inicio} - {cita.hora_fin}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 text-gray-700">
                            <span className="text-2xl">👨‍🎓</span>
                            <div>
                                <p className="font-semibold">Estudiante</p>
                                <p className="text-sm text-gray-600">{cita.estudiante.full_name}</p>
                            </div>
                        </div>

                        {cita.motivo && (
                            <div className="flex items-start gap-3 text-gray-700">
                                <span className="text-2xl">📝</span>
                                <div>
                                    <p className="font-semibold">Motivo</p>
                                    <p className="text-sm text-gray-600">{cita.motivo}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </Card>

                {/* Acciones */}
                {cita.estado !== 'completada' && cita.estado !== 'cancelada' && (
                    <div className="space-y-3">
                        {cita.estado === 'pendiente' && (
                            <button
                                onClick={() => cambiarEstado('confirmada')}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors"
                            >
                                ✅ Confirmar Cita
                            </button>
                        )}

                        {cita.estado === 'confirmada' && (
                            <button
                                onClick={() => cambiarEstado('completada')}
                                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-colors"
                            >
                                ✅ Marcar como Completada
                            </button>
                        )}

                        <button
                            onClick={() => cambiarEstado('cancelada')}
                            className="w-full py-3 border-2 border-red-500 text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors"
                        >
                            Cancelar Cita
                        </button>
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

