'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Calendar } from '@/components/ui/Calendar';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface InscripcionPendiente {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    email: string;
    telefono: string;
    grado_actual: string;
    fecha_inscripcion: string;
    status: string;
    nombre_tutor: string;
    apellido_tutor: string;
    telefono_tutor: string;
}

interface CitaAgendada {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    fecha_cita: string;
    hora_cita: string;
    nombre_tutor: string;
    apellido_tutor: string;
    telefono_tutor: string;
    status: string;
}

export default function GestionInscripcionesPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [inscripcionesPendientes, setInscripcionesPendientes] = useState<InscripcionPendiente[]>([]);
    const [citasAgendadas, setCitasAgendadas] = useState<CitaAgendada[]>([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchData();
        }
    }, [authLoading, profile]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // 1. Obtener inscripciones pendientes
            const { data: inscripciones, error: inscripcionesError } = await supabase
                .from('inscripciones_completas')
                .select('id, nombres, apellidos, cedula, email, telefono, grado_actual, fecha_inscripcion, status, nombre_tutor, apellido_tutor, telefono_tutor')
                .eq('status', 'pendiente')
                .order('fecha_inscripcion', { ascending: false });

            if (inscripcionesError) throw inscripcionesError;

            setInscripcionesPendientes(inscripciones || []);

            // 2. Obtener citas agendadas (inscripciones con fecha_cita)
            const { data: citas, error: citasError } = await supabase
                .from('inscripciones_completas')
                .select('id, nombres, apellidos, cedula, fecha_cita, hora_cita, nombre_tutor, apellido_tutor, telefono_tutor, status')
                .not('fecha_cita', 'is', null)
                .not('hora_cita', 'is', null)
                .order('fecha_cita', { ascending: true })
                .order('hora_cita', { ascending: true });

            if (citasError) throw citasError;

            setCitasAgendadas(citas || []);

        } catch (error: any) {
            console.error('Error fetching data:', error);
            setToast({ message: 'Error al cargar datos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const formatTime = (timeString: string) => {
        if (!timeString) return 'N/A';
        return timeString.substring(0, 5);
    };

    const getStatusBadge = (status: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-white shadow-sm',
            'en_revision': 'bg-gradient-to-r from-blue-400 to-blue-500 text-white shadow-sm',
            'aprobada': 'bg-gradient-to-r from-green-400 to-green-500 text-white shadow-sm',
            'rechazada': 'bg-gradient-to-r from-red-400 to-red-500 text-white shadow-sm'
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    // Obtener fechas con citas para el calendario
    const getFechasConCitas = () => {
        return citasAgendadas.map(cita => {
            // Si la fecha viene como string en formato YYYY-MM-DD, crear la fecha correctamente
            const fechaStr = cita.fecha_cita;
            if (typeof fechaStr === 'string') {
                // Si solo tiene la fecha sin hora, agregar hora local
                const [year, month, day] = fechaStr.split('T')[0].split('-');
                return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
            }
            return new Date(fechaStr);
        });
    };

    // Obtener citas del día seleccionado
    const getCitasDelDia = () => {
        // Formatear la fecha seleccionada como YYYY-MM-DD
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const dateStr = `${year}-${month}-${day}`;
        
        console.log('📅 Fecha seleccionada:', dateStr);
        console.log('📋 Citas disponibles:', citasAgendadas.map(c => ({ id: c.id, fecha: c.fecha_cita })));
        
        return citasAgendadas.filter(cita => {
            // Normalizar la fecha de la cita
            let citaDateStr = cita.fecha_cita;
            if (citaDateStr) {
                // Si viene como string, tomar solo la parte de la fecha
                if (typeof citaDateStr === 'string') {
                    citaDateStr = citaDateStr.split('T')[0];
                } else {
                    // Si es Date, convertir a string
                    const citaDate = new Date(citaDateStr);
                    const citaYear = citaDate.getFullYear();
                    const citaMonth = String(citaDate.getMonth() + 1).padStart(2, '0');
                    const citaDay = String(citaDate.getDate()).padStart(2, '0');
                    citaDateStr = `${citaYear}-${citaMonth}-${citaDay}`;
                }
            }
            
            const matches = citaDateStr === dateStr;
            if (matches) {
                console.log('✅ Cita encontrada:', cita.nombres, cita.fecha_cita);
            }
            return matches;
        });
    };

    const citasDelDia = getCitasDelDia();
    const fechasConCitas = getFechasConCitas();

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-200 border-t-red-600 mx-auto mb-4"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-8 w-8 bg-red-600 rounded-full animate-pulse"></div>
                        </div>
                    </div>
                    <p className="text-gray-600 font-medium mt-4">Cargando datos...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 pb-20">
            {/* Header con gradiente */}
            <div className="bg-gradient-to-r from-red-600 to-red-700 shadow-lg">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-sm text-red-100 font-medium">Administración</h2>
                            <h1 className="text-3xl font-bold text-white">
                                Gestión de Inscripciones
                            </h1>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
                {/* SECCIÓN 1: Inscripciones Pendientes */}
                <div className="relative">
                    <Card className="p-0 overflow-hidden shadow-xl border-0 bg-white">
                        {/* Header de la sección con gradiente */}
                        <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 px-8 py-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                            />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-1">
                                            Inscripciones Pendientes
                                        </h2>
                                        <p className="text-yellow-100 text-sm">
                                            {inscripcionesPendientes.length} inscripción(es) pendiente(s) de revisión
                                        </p>
                                    </div>
                                </div>
                                <div className="bg-white/20 backdrop-blur-sm w-16 h-16 rounded-full flex items-center justify-center">
                                    <span className="text-3xl font-bold text-white leading-none">{inscripcionesPendientes.length}</span>
                                </div>
                            </div>
                        </div>

                        {/* Contenido */}
                        <div className="p-8">
                            {inscripcionesPendientes.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6">
                                        <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-700 text-xl font-semibold mb-2">No hay inscripciones pendientes</p>
                                    <p className="text-gray-500">Todas las inscripciones han sido procesadas</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-50 border-b-2 border-gray-200">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Estudiante
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Cédula
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Grado
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Representante
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Teléfono
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Fecha
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Estado
                                                </th>
                                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                                                    Acciones
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {inscripcionesPendientes.map((inscripcion) => (
                                                <tr key={inscripcion.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                                                {inscripcion.nombres.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <div className="text-sm font-bold text-gray-900">
                                                                    {inscripcion.nombres} {inscripcion.apellidos}
                                                                </div>
                                                                <div className="text-sm text-gray-500">
                                                                    {inscripcion.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {inscripcion.cedula}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {inscripcion.grado_actual}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {inscripcion.nombre_tutor} {inscripcion.apellido_tutor}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {inscripcion.telefono_tutor || inscripcion.telefono || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {formatDate(inscripcion.fecha_inscripcion)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold shadow-sm ${getStatusBadge(inscripcion.status)}`}>
                                                            {inscripcion.status.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <button
                                                            onClick={() => router.push(`/admin/inscripciones/detalle/${inscripcion.id}`)}
                                                            className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg hover:from-red-700 hover:to-red-800 transition-all duration-200"
                                                        >
                                                            Ver Detalle
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* SECCIÓN 2: Calendario de Citas */}
                <div className="relative">
                    <Card className="p-0 overflow-hidden shadow-xl border-0 bg-white">
                        {/* Header de la sección con gradiente */}
                        <div className="bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 px-8 py-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                            />
                                        </svg>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-1">
                                            Calendario de Citas
                                        </h2>
                                        <p className="text-blue-100 text-sm">
                                            {citasAgendadas.length} cita(s) programada(s)
                                        </p>
                                    </div>
                                </div>
                                <div className="bg-white/20 backdrop-blur-sm w-16 h-16 rounded-full flex items-center justify-center">
                                    <span className="text-3xl font-bold text-white leading-none">{citasAgendadas.length}</span>
                                </div>
                            </div>
                        </div>

                        {/* Contenido: Calendario y Citas del Día */}
                        <div className="p-8">
                            <div className="grid lg:grid-cols-3 gap-6">
                                {/* Calendario */}
                                <div className="lg:col-span-2">
                                    <Calendar
                                        selectedDate={selectedDate}
                                        onDateSelect={(date) => {
                                            console.log('📅 Fecha seleccionada en calendario:', date);
                                            setSelectedDate(date);
                                        }}
                                        markedDates={fechasConCitas}
                                    />
                                </div>

                                {/* Citas del Día Seleccionado */}
                                <div>
                                    <Card className="p-6 bg-gradient-to-br from-blue-50 to-white">
                                        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                                            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                />
                                            </svg>
                                            Citas del Día
                                            <span className="text-sm font-normal text-gray-500">
                                                {selectedDate.toLocaleDateString('es-ES', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </span>
                                        </h3>

                                        {citasDelDia.length === 0 ? (
                                            <div className="text-center py-8 flex flex-col items-center">
                                                <LottieAnimation
                                                    path="/mailbox.json"
                                                    className="w-24 h-24 sm:w-28 sm:h-28 mb-4"
                                                />
                                                <p className="text-gray-600 text-sm">
                                                    No hay citas programadas este día
                                                </p>
                                                {citasAgendadas.length > 0 && (
                                                    <p className="text-gray-400 text-xs mt-2">
                                                        Total de citas: {citasAgendadas.length}
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {citasDelDia.map((cita) => (
                                                    <div
                                                        key={cita.id}
                                                        className="bg-white border border-blue-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                                                    >
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
                                                                    {cita.nombres.charAt(0).toUpperCase()}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-gray-900 text-sm">
                                                                        {cita.nombres} {cita.apellidos}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        {cita.cedula}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold shadow-sm ${getStatusBadge(cita.status)}`}>
                                                                {cita.status.toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div className="space-y-2 text-sm">
                                                            <div className="flex items-center gap-2 text-gray-700">
                                                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={2}
                                                                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                                                    />
                                                                </svg>
                                                                <span className="font-semibold">{formatTime(cita.hora_cita)}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-gray-700">
                                                                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={2}
                                                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                                    />
                                                                </svg>
                                                                <span>{cita.nombre_tutor} {cita.apellido_tutor}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-gray-700">
                                                                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        strokeWidth={2}
                                                                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                                                                    />
                                                                </svg>
                                                                <span>{cita.telefono_tutor || 'N/A'}</span>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => router.push(`/admin/inscripciones/detalle/${cita.id}`)}
                                                            className="mt-3 w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 text-sm"
                                                        >
                                                            Ver Detalle
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </Card>
                                </div>
                            </div>
                        </div>
                    </Card>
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
