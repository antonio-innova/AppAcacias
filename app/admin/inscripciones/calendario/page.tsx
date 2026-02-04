'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/Calendar';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface CitaInscripcion {
    id: string;
    nombres: string;
    apellidos: string;
    email: string;
    grado: string;
    seccion: string;
    fecha_cita: string;
    hora_cita: string;
    telefono: string;
    nombres_tutor: string;
    apellidos_tutor: string;
    telefono_tutor: string;
    aprobada: boolean | null;
}

export default function CalendarioInscripcionesPage() {
    const router = useRouter();
    const { profile, loading: authLoading } = useRequireAuth();
    const [citas, setCitas] = useState<CitaInscripcion[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedCita, setSelectedCita] = useState<CitaInscripcion | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [viewMode, setViewMode] = useState<'mes' | 'semana' | 'dia'>('mes');

    useEffect(() => {
        if (!authLoading && profile?.role !== 'admin') {
            router.push('/');
        } else if (!authLoading) {
            fetchCitas();
        }
    }, [authLoading, profile, router]);

    const fetchCitas = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('inscripciones_nuevas')
                .select('*')
                .not('fecha_cita', 'is', null)
                .order('fecha_cita', { ascending: true })
                .order('hora_cita', { ascending: true });

            if (error) throw error;

            setCitas(data || []);

        } catch (error: any) {
            console.error('Error fetching citas:', error);
            setToast({ message: 'Error al cargar citas', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getCitasDelDia = () => {
        const dateStr = selectedDate.toISOString().split('T')[0];
        return citas.filter(cita => cita.fecha_cita === dateStr);
    };

    const getFechasConCitas = () => {
        return citas.map(cita => new Date(cita.fecha_cita + 'T00:00:00'));
    };

    const citasDelDia = getCitasDelDia();
    const fechasConCitas = getFechasConCitas();

    const getStatusBadge = (aprobada: boolean | null) => {
        if (aprobada === true) {
            return <Badge variant="success">Aprobada</Badge>;
        } else if (aprobada === false) {
            return <Badge variant="danger">Rechazada</Badge>;
        } else {
            return <Badge variant="warning">Pendiente</Badge>;
        }
    };

    const getAppointmentIcon = (hora: string) => {
        const hour = parseInt(hora.split(':')[0]);
        if (hour < 12) return '🌅';
        if (hour < 18) return '☀️';
        return '🌙';
    };

    

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/admin/inscripciones')}
                        className="text-primary hover:text-primary-dark flex items-center gap-2 mb-4 transition-colors"
                    >
                        <span>←</span> Volver a Inscripciones
                    </button>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                                📅 Calendario de Citas
                            </h1>
                            <p className="text-neutral-700 text-lg">
                                Gestiona las citas agendadas para inscripciones
                            </p>
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => setViewMode('mes')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${viewMode === 'mes'
                                    ? 'bg-primary text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                Mes
                            </button>
                            <button
                                onClick={() => setViewMode('semana')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${viewMode === 'semana'
                                    ? 'bg-primary text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                Semana
                            </button>
                            <button
                                onClick={() => setViewMode('dia')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${viewMode === 'dia'
                                    ? 'bg-primary text-white'
                                    : 'bg-white text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                Día
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-4 gap-4 mb-8">
                    <Card className="p-4 bg-purple-50 border-purple-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-purple-700 mb-1">Total Citas</p>
                                <p className="text-3xl font-bold text-purple-900">{citas.length}</p>
                            </div>
                            <div className="text-3xl">📅</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-blue-50 border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-700 mb-1">Hoy</p>
                                <p className="text-3xl font-bold text-blue-900">
                                    {citas.filter(c => c.fecha_cita === new Date().toISOString().split('T')[0]).length}
                                </p>
                            </div>
                            <div className="text-3xl">📋</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-green-50 border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-700 mb-1">Día Seleccionado</p>
                                <p className="text-3xl font-bold text-green-900">{citasDelDia.length}</p>
                            </div>
                            <div className="text-3xl">✅</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-yellow-50 border-yellow-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-700 mb-1">Pendientes</p>
                                <p className="text-3xl font-bold text-yellow-900">
                                    {citas.filter(c => c.aprobada === null).length}
                                </p>
                            </div>
                            <div className="text-3xl">⏳</div>
                        </div>
                    </Card>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Calendario */}
                    <div className="lg:col-span-2">
                        <Calendar
                            selectedDate={selectedDate}
                            onDateSelect={setSelectedDate}
                            markedDates={fechasConCitas}
                        />
                    </div>

                    {/* Citas del Día */}
                    <div>
                        <Card className="p-6">
                            <h3 className="text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
                                📋 Citas del Día
                                <span className="text-sm font-normal text-gray-500">
                                    {selectedDate.toLocaleDateString('es-ES', {
                                        day: '2-digit',
                                        month: 'long',
                                        year: 'numeric'
                                    })}
                                </span>
                            </h3>

                            {citasDelDia.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="text-6xl mb-4">📭</div>
                                    <p className="text-gray-600">No hay citas programadas</p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                                    {citasDelDia.map((cita) => (
                                        <div
                                            key={cita.id}
                                            className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
                                            onClick={() => {
                                                setSelectedCita(cita);
                                                setShowModal(true);
                                            }}
                                        >
                                            {/* Hora */}
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="flex items-center gap-2 text-lg font-bold text-primary">
                                                    <span>{getAppointmentIcon(cita.hora_cita)}</span>
                                                    <span>{cita.hora_cita}</span>
                                                </div>
                                                {getStatusBadge(cita.aprobada)}
                                            </div>

                                            {/* Info */}
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-xl flex-shrink-0">
                                                    🎓
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-gray-900 truncate">
                                                        {cita.nombres} {cita.apellidos}
                                                    </p>
                                                    <p className="text-sm text-gray-600 truncate">
                                                        {cita.grado} - {cita.seccion}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                                        <span>📱</span>
                                                        {cita.telefono}
                                                    </p>
                                                </div>
                                                <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    </div>
                </div>

                {/* Modal de Detalles de Cita */}
                {showModal && selectedCita && (
                    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
                                📅 Detalles de la Cita
                            </h2>

                            <div className="space-y-4">
                                {/* Fecha y Hora */}
                                <Card className="p-4 bg-gradient-to-br from-primary to-primary-dark text-white">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm opacity-90">Fecha</p>
                                            <p className="text-xl font-bold">
                                                {new Date(selectedCita.fecha_cita + 'T00:00:00').toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm opacity-90">Hora</p>
                                            <p className="text-3xl font-bold">{selectedCita.hora_cita}</p>
                                        </div>
                                    </div>
                                </Card>

                                {/* Estudiante */}
                                <Card className="p-4 bg-blue-50">
                                    <h3 className="font-bold mb-3">🎓 Estudiante</h3>
                                    <div className="space-y-2 text-sm">
                                        <p><strong>Nombre:</strong> {selectedCita.nombres} {selectedCita.apellidos}</p>
                                        <p><strong>Email:</strong> {selectedCita.email}</p>
                                        <p><strong>Teléfono:</strong> {selectedCita.telefono}</p>
                                        <p><strong>Grado:</strong> {selectedCita.grado} - {selectedCita.seccion}</p>
                                    </div>
                                </Card>

                                {/* Representante */}
                                <Card className="p-4 bg-purple-50">
                                    <h3 className="font-bold mb-3">👨‍👩‍👧 Representante</h3>
                                    <div className="space-y-2 text-sm">
                                        <p><strong>Nombre:</strong> {selectedCita.nombres_tutor} {selectedCita.apellidos_tutor}</p>
                                        <p><strong>Teléfono:</strong> {selectedCita.telefono_tutor}</p>
                                    </div>
                                </Card>

                                {/* Estado */}
                                <div>
                                    <h3 className="font-bold mb-2">Estado de la Solicitud</h3>
                                    {getStatusBadge(selectedCita.aprobada)}
                                </div>

                                {/* Botón */}
                                <div className="pt-4 border-t">
                                    <Button
                                        onClick={() => router.push('/admin/inscripciones')}
                                        className="w-full bg-primary hover:bg-primary-dark"
                                    >
                                        Ver Solicitud Completa
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Modal>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

