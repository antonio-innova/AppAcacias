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

type TipoCita = 'tutoria' | 'reunion' | 'consulta_academica' | 'entrevista' | 'todas';

interface Cita {
    id: string;
    nombres: string;
    apellidos: string;
    email: string;
    grado: string;
    fecha_cita: string;
    hora_cita: string;
    tipo_cita: TipoCita;
    motivo: string;
    telefono: string;
    aprobada: boolean | null;
}

export default function CitasPage() {
    const router = useRouter();
    const { profile, loading: authLoading } = useRequireAuth();
    const [citas, setCitas] = useState<Cita[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [tipoFilter, setTipoFilter] = useState<TipoCita>('todas');
    const [selectedCita, setSelectedCita] = useState<Cita | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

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

            // Asignar tipo de cita aleatorio para demo (en producción vendría de la BD)
            const citasConTipo = (data || []).map((cita: any) => ({
                ...cita,
                tipo_cita: ['tutoria', 'reunion', 'consulta_academica', 'entrevista'][Math.floor(Math.random() * 4)] as TipoCita,
                motivo: 'Motivo de la cita...'
            }));

            setCitas(citasConTipo);

        } catch (error: any) {
            console.error('Error fetching citas:', error);
            setToast({ message: 'Error al cargar citas', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getCitasDelDia = () => {
        const dateStr = selectedDate.toISOString().split('T')[0];
        return citas.filter(cita => {
            const matchesFecha = cita.fecha_cita === dateStr;
            const matchesTipo = tipoFilter === 'todas' || cita.tipo_cita === tipoFilter;
            return matchesFecha && matchesTipo;
        });
    };

    const getFechasConCitas = () => {
        const citasFiltradas = tipoFilter === 'todas'
            ? citas
            : citas.filter(c => c.tipo_cita === tipoFilter);
        return citasFiltradas.map(cita => new Date(cita.fecha_cita + 'T00:00:00'));
    };

    const getTipoInfo = (tipo: TipoCita) => {
        const tipos = {
            tutoria: { label: 'Tutoría', icon: '📚', color: 'bg-blue-100 text-blue-800' },
            reunion: { label: 'Reunión', icon: '👥', color: 'bg-green-100 text-green-800' },
            consulta_academica: { label: 'Consulta Académica', icon: '🎓', color: 'bg-purple-100 text-purple-800' },
            entrevista: { label: 'Entrevista', icon: '💼', color: 'bg-yellow-100 text-yellow-800' },
            todas: { label: 'Todas', icon: '📋', color: 'bg-gray-100 text-gray-800' },
        };
        return tipos[tipo];
    };

    const citasDelDia = getCitasDelDia();
    const fechasConCitas = getFechasConCitas();

    const stats = {
        total: citas.length,
        tutorias: citas.filter(c => c.tipo_cita === 'tutoria').length,
        reuniones: citas.filter(c => c.tipo_cita === 'reunion').length,
        consultas: citas.filter(c => c.tipo_cita === 'consulta_academica').length,
        entrevistas: citas.filter(c => c.tipo_cita === 'entrevista').length,
    };



    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/admin/inscripciones-modulo')}
                        className="text-primary hover:text-primary-dark flex items-center gap-2 mb-4 transition-colors"
                    >
                        <span>←</span> Volver al Módulo de Inscripciones
                    </button>
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                        📅 Citas Agendadas
                    </h1>
                    <p className="text-neutral-700 text-lg">
                        Gestiona tutorías, reuniones, consultas académicas y entrevistas
                    </p>
                </div>

                {/* Stats por Tipo */}
                <div className="grid md:grid-cols-5 gap-4 mb-8">
                    <Card className="p-4 bg-gray-50 border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-700 mb-1">Total</p>
                                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
                            </div>
                            <div className="text-3xl">📋</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-blue-50 border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-700 mb-1">Tutorías</p>
                                <p className="text-3xl font-bold text-blue-900">{stats.tutorias}</p>
                            </div>
                            <div className="text-3xl">📚</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-green-50 border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-700 mb-1">Reuniones</p>
                                <p className="text-3xl font-bold text-green-900">{stats.reuniones}</p>
                            </div>
                            <div className="text-3xl">👥</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-purple-50 border-purple-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-purple-700 mb-1">Consultas</p>
                                <p className="text-3xl font-bold text-purple-900">{stats.consultas}</p>
                            </div>
                            <div className="text-3xl">🎓</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-yellow-50 border-yellow-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-700 mb-1">Entrevistas</p>
                                <p className="text-3xl font-bold text-yellow-900">{stats.entrevistas}</p>
                            </div>
                            <div className="text-3xl">💼</div>
                        </div>
                    </Card>
                </div>

                {/* Filtro por Tipo */}
                <Card className="p-4 mb-6">
                    <div className="flex flex-wrap gap-2">
                        {(['todas', 'tutoria', 'reunion', 'consulta_academica', 'entrevista'] as TipoCita[]).map((tipo) => {
                            const info = getTipoInfo(tipo);
                            return (
                                <button
                                    key={tipo}
                                    onClick={() => setTipoFilter(tipo)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${tipoFilter === tipo
                                        ? 'bg-primary text-white'
                                        : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    <span>{info.icon}</span>
                                    <span>{info.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </Card>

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
                                        month: 'short'
                                    })}
                                </span>
                            </h3>

                            {citasDelDia.length === 0 ? (
                                <div className="text-center py-8">
                                    <div className="text-6xl mb-4">📭</div>
                                    <p className="text-gray-600 text-sm">
                                        {tipoFilter !== 'todas'
                                            ? `No hay ${getTipoInfo(tipoFilter).label.toLowerCase()}s este día`
                                            : 'No hay citas programadas'
                                        }
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                                    {citasDelDia.map((cita) => {
                                        const tipoInfo = getTipoInfo(cita.tipo_cita);
                                        return (
                                            <div
                                                key={cita.id}
                                                className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
                                                onClick={() => {
                                                    setSelectedCita(cita);
                                                    setShowModal(true);
                                                }}
                                            >
                                                {/* Tipo y Hora */}
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className={`px-3 py-1 rounded-lg text-sm font-semibold flex items-center gap-2 ${tipoInfo.color}`}>
                                                        <span>{tipoInfo.icon}</span>
                                                        <span>{tipoInfo.label}</span>
                                                    </div>
                                                    <span className="text-lg font-bold text-primary">
                                                        {cita.hora_cita}
                                                    </span>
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
                                                            {cita.grado}
                                                        </p>
                                                    </div>
                                                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                    </svg>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </Card>
                    </div>
                </div>

                {/* Modal de Detalles */}
                {showModal && selectedCita && (
                    <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-neutral-900 mb-6 flex items-center gap-2">
                                {getTipoInfo(selectedCita.tipo_cita).icon} Detalles de {getTipoInfo(selectedCita.tipo_cita).label}
                            </h2>

                            <div className="space-y-4">
                                {/* Tipo */}
                                <div className={`px-4 py-3 rounded-lg ${getTipoInfo(selectedCita.tipo_cita).color}`}>
                                    <p className="font-bold text-lg">{getTipoInfo(selectedCita.tipo_cita).label}</p>
                                </div>

                                {/* Fecha y Hora */}
                                <Card className="p-4 bg-gradient-to-br from-primary to-primary-dark text-white">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm opacity-90">Fecha</p>
                                            <p className="text-xl font-bold">
                                                {new Date(selectedCita.fecha_cita + 'T00:00:00').toLocaleDateString('es-ES', {
                                                    weekday: 'long',
                                                    day: '2-digit',
                                                    month: 'long'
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
                                        <p><strong>Grado:</strong> {selectedCita.grado}</p>
                                    </div>
                                </Card>

                                {/* Motivo */}
                                <Card className="p-4 bg-yellow-50">
                                    <h3 className="font-bold mb-2">📝 Motivo</h3>
                                    <p className="text-sm text-gray-700">{selectedCita.motivo}</p>
                                </Card>
                            </div>
                        </div>
                    </Modal>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}


