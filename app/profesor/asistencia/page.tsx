'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Alumno {
    id: string;
    nombres: string;
    apellidos: string;
    grado_actual: string;
    seccion_actual: string;
}

interface Asistencia {
    id: string;
    alumno_id: string;
    fecha: string;
    status: 'presente' | 'ausente' | 'tardanza' | 'justificado';
    observaciones: string;
}

interface Justificacion {
    id: string;
    asistencia_id: string;
    alumno: {
        nombres: string;
        apellidos: string;
    };
    motivo: string;
    detalles: string;
    documento_url: string;
    status: 'pendiente' | 'aprobada' | 'rechazada';
    fecha_justificacion: string;
}

export default function AsistenciaProfesorPage() {
    const router = useRouter();
    const { profile, loading: authLoading } = useRequireAuth();
    const [alumnos, setAlumnos] = useState<Alumno[]>([]);
    const [asistencias, setAsistencias] = useState<Record<string, string>>({});
    const [justificaciones, setJustificaciones] = useState<Justificacion[]>([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showJustificaciones, setShowJustificaciones] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile?.role !== 'profesor' && profile?.role !== 'admin') {
            router.push('/');
        } else if (!authLoading) {
            fetchAlumnos();
            fetchJustificaciones();
        }
    }, [authLoading, profile, router]);

    useEffect(() => {
        if (alumnos.length > 0) {
            fetchAsistenciaDelDia();
        }
    }, [selectedDate, alumnos]);

    const fetchAlumnos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('users')
                .select('id, nombres, apellidos, grado_actual, seccion_actual')
                .eq('role', 'alumno')
                .order('apellidos', { ascending: true });

            if (error) throw error;

            setAlumnos(data || []);

        } catch (error: any) {
            console.error('Error fetching alumnos:', error);
            setToast({ message: 'Error al cargar alumnos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const fetchAsistenciaDelDia = async () => {
        try {
            const { data, error } = await supabase
                .from('asistencia')
                .select('*')
                .eq('fecha', selectedDate);

            if (error) throw error;

            const asistenciaMap: Record<string, string> = {};
            data?.forEach((a: any) => {
                asistenciaMap[a.alumno_id] = a.status;
            });
            setAsistencias(asistenciaMap);

        } catch (error: any) {
            console.error('Error fetching asistencia:', error);
        }
    };

    const fetchJustificaciones = async () => {
        try {
            const { data, error } = await supabase
                .from('justificaciones')
                .select(`
                    *,
                    alumno:users!justificaciones_alumno_id_fkey(nombres, apellidos)
                `)
                .eq('status', 'pendiente')
                .order('fecha_justificacion', { ascending: false });

            if (error) throw error;

            setJustificaciones(data || []);

        } catch (error: any) {
            console.error('Error fetching justificaciones:', error);
        }
    };

    const handleAsistenciaChange = (alumnoId: string, status: string) => {
        setAsistencias(prev => ({ ...prev, [alumnoId]: status }));
    };

    const handleGuardarAsistencia = async () => {
        setSaving(true);
        try {
            const asistenciaData = Object.entries(asistencias).map(([alumnoId, status]) => ({
                alumno_id: alumnoId,
                fecha: selectedDate,
                status,
                profesor_id: profile?.id,
            }));

            const { error } = await supabase
                .from('asistencia')
                .upsert(asistenciaData, {
                    onConflict: 'alumno_id,fecha,materia_id',
                });

            if (error) throw error;

            setToast({ message: 'Asistencia guardada exitosamente', type: 'success' });

        } catch (error: any) {
            console.error('Error:', error);
            setToast({ message: 'Error al guardar asistencia', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handleRevisarJustificacion = async (id: string, aprobada: boolean, comentario: string = '') => {
        try {
            const { error } = await supabase
                .from('justificaciones')
                .update({
                    status: aprobada ? 'aprobada' : 'rechazada',
                    revisado_por: profile?.id,
                    fecha_revision: new Date().toISOString(),
                    comentario_revision: comentario,
                })
                .eq('id', id);

            if (error) throw error;

            // Si se aprueba, actualizar el status de asistencia
            if (aprobada) {
                const justificacion = justificaciones.find(j => j.id === id);
                if (justificacion) {
                    await supabase
                        .from('asistencia')
                        .update({ status: 'justificado' })
                        .eq('id', justificacion.asistencia_id);
                }
            }

            setToast({
                message: `Justificación ${aprobada ? 'aprobada' : 'rechazada'} exitosamente`,
                type: 'success'
            });
            fetchJustificaciones();

        } catch (error: any) {
            console.error('Error:', error);
            setToast({ message: 'Error al revisar justificación', type: 'error' });
        }
    };

    const getStatusInfo = (status: string) => {
        const statusMap = {
            presente: { label: 'Presente', color: 'bg-green-500', icon: '✅' },
            ausente: { label: 'Ausente', color: 'bg-red-500', icon: '❌' },
            tardanza: { label: 'Tardanza', color: 'bg-yellow-500', icon: '⏰' },
            justificado: { label: 'Justificado', color: 'bg-blue-500', icon: '📝' },
        };
        return statusMap[status as keyof typeof statusMap] || statusMap.presente;
    };



    const stats = {
        presentes: Object.values(asistencias).filter(s => s === 'presente').length,
        ausentes: Object.values(asistencias).filter(s => s === 'ausente').length,
        tardanzas: Object.values(asistencias).filter(s => s === 'tardanza').length,
        justificaciones: justificaciones.length,
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                        📋 Asistencia
                    </h1>
                    <p className="text-neutral-700 text-lg">
                        Registra la asistencia diaria y gestiona justificaciones
                    </p>
                </div>

                {/* Stats y Acciones */}
                <div className="grid md:grid-cols-5 gap-4 mb-8">
                    <Card className="p-4 bg-green-50 border-green-200">
                        <div className="text-center">
                            <p className="text-sm text-green-700 mb-1">Presentes</p>
                            <p className="text-4xl font-bold text-green-900">{stats.presentes}</p>
                        </div>
                    </Card>

                    <Card className="p-4 bg-red-50 border-red-200">
                        <div className="text-center">
                            <p className="text-sm text-red-700 mb-1">Ausentes</p>
                            <p className="text-4xl font-bold text-red-900">{stats.ausentes}</p>
                        </div>
                    </Card>

                    <Card className="p-4 bg-yellow-50 border-yellow-200">
                        <div className="text-center">
                            <p className="text-sm text-yellow-700 mb-1">Tardanzas</p>
                            <p className="text-4xl font-bold text-yellow-900">{stats.tardanzas}</p>
                        </div>
                    </Card>

                    <Card className="p-4 bg-blue-50 border-blue-200">
                        <div className="text-center">
                            <p className="text-sm text-blue-700 mb-1">Justificaciones</p>
                            <p className="text-4xl font-bold text-blue-900">{stats.justificaciones}</p>
                        </div>
                    </Card>

                    <Card className="p-4 flex items-center justify-center">
                        <Button
                            onClick={() => setShowJustificaciones(true)}
                            className="w-full bg-purple-600 hover:bg-purple-700"
                        >
                            📝 Ver Justificaciones
                        </Button>
                    </Card>
                </div>

                {/* Selector de Fecha */}
                <Card className="p-6 mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <label className="text-sm font-semibold text-neutral-900">
                                📅 Fecha:
                            </label>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                            />
                        </div>

                        <Button
                            onClick={handleGuardarAsistencia}
                            disabled={saving || Object.keys(asistencias).length === 0}
                            className="bg-primary hover:bg-primary-dark"
                        >
                            {saving ? '💾 Guardando...' : '💾 Guardar Asistencia'}
                        </Button>
                    </div>
                </Card>

                {/* Lista de Alumnos */}
                <div className="space-y-3">
                    {alumnos.map((alumno) => {
                        const status = asistencias[alumno.id] || 'presente';
                        const statusInfo = getStatusInfo(status);

                        return (
                            <Card key={alumno.id} className="p-4 hover:shadow-lg transition-shadow">
                                <div className="flex items-center justify-between">
                                    {/* Info del alumno */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl">
                                            🎓
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-neutral-900">
                                                {alumno.nombres} {alumno.apellidos}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {alumno.grado_actual} - {alumno.seccion_actual}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Selector de Status */}
                                    <div className="flex gap-2">
                                        {['presente', 'ausente', 'tardanza'].map((s) => {
                                            const info = getStatusInfo(s);
                                            return (
                                                <button
                                                    key={s}
                                                    onClick={() => handleAsistenciaChange(alumno.id, s)}
                                                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${status === s
                                                        ? `${info.color} text-white shadow-lg scale-105`
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {info.icon} {info.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>

                {/* Modal de Justificaciones */}
                {showJustificaciones && (
                    <Modal isOpen={true} onClose={() => setShowJustificaciones(false)}>
                        <div className="p-6 max-h-[80vh] overflow-y-auto">
                            <h2 className="text-2xl font-bold text-neutral-900 mb-6">
                                📝 Justificaciones Pendientes
                            </h2>

                            {justificaciones.length === 0 ? (
                                <div className="text-center py-12">
                                    <div className="text-6xl mb-4">✅</div>
                                    <p className="text-gray-600">No hay justificaciones pendientes</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {justificaciones.map((just) => (
                                        <Card key={just.id} className="p-6">
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h3 className="font-bold text-lg text-neutral-900">
                                                        {just.alumno.nombres} {just.alumno.apellidos}
                                                    </h3>
                                                    <p className="text-sm text-gray-600">
                                                        {new Date(just.fecha_justificacion).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <Badge variant="warning">Pendiente</Badge>
                                            </div>

                                            <div className="space-y-3 mb-4">
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-700">Motivo:</p>
                                                    <p className="text-sm text-gray-600">{just.motivo}</p>
                                                </div>

                                                {just.detalles && (
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-700">Detalles:</p>
                                                        <p className="text-sm text-gray-600">{just.detalles}</p>
                                                    </div>
                                                )}

                                                {just.documento_url && (
                                                    <a
                                                        href={just.documento_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
                                                    >
                                                        📎 Ver documento adjunto
                                                    </a>
                                                )}
                                            </div>

                                            <div className="flex gap-2">
                                                <Button
                                                    onClick={() => handleRevisarJustificacion(just.id, true, '')}
                                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                                    size="sm"
                                                >
                                                    ✅ Aprobar
                                                </Button>
                                                <Button
                                                    onClick={() => handleRevisarJustificacion(just.id, false, 'Rechazada por el profesor')}
                                                    className="flex-1 bg-red-600 hover:bg-red-700"
                                                    size="sm"
                                                >
                                                    ❌ Rechazar
                                                </Button>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Modal>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}


