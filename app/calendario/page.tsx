'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Recordatorio {
    id: string;
    titulo: string;
    descripcion: string | null;
    fecha: string;
    usuario_id: string;
    categoria: string;
    created_at: string;
}

export default function CalendarioPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
    const [recordatoriosDia, setRecordatoriosDia] = useState<Recordatorio[]>([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showRecordatorios, setShowRecordatorios] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    
    // Form state
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [categoria, setCategoria] = useState('personal');

    useEffect(() => {
        if (user?.id) {
            fetchRecordatorios();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id]);

    const fetchRecordatorios = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('recordatorios_calendario')
                .select('*')
                .eq('usuario_id', user?.id)
                .order('fecha', { ascending: true });

            if (error) throw error;
            setRecordatorios(data || []);
        } catch (error: any) {
            console.error('Error fetching recordatorios:', error);
            setToast({ message: 'Error al cargar recordatorios', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getDaysInMonth = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        return { daysInMonth, startingDayOfWeek };
    };

    const getRecordatoriosForDate = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        return recordatorios.filter(r => r.fecha === dateStr);
    };

    const handleDateClick = (day: number) => {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        setSelectedDate(date);
        const recs = getRecordatoriosForDate(date);
        setRecordatoriosDia(recs);
        setShowRecordatorios(true);
    };

    const handleAddRecordatorio = async () => {
        if (!selectedDate || !titulo.trim()) {
            setToast({ message: 'Complete todos los campos', type: 'error' });
            return;
        }

        try {
            const dateStr = selectedDate.toISOString().split('T')[0];
            const { error } = await supabase
                .from('recordatorios_calendario')
                .insert({
                    titulo: titulo.trim(),
                    descripcion: descripcion.trim() || null,
                    fecha: dateStr,
                    usuario_id: user?.id,
                    categoria: categoria
                });

            if (error) throw error;

            setToast({ message: 'Recordatorio creado exitosamente', type: 'success' });
            setTitulo('');
            setDescripcion('');
            setCategoria('personal');
            setShowModal(false);
            fetchRecordatorios();
        } catch (error: any) {
            console.error('Error creating recordatorio:', error);
            setToast({ message: 'Error al crear recordatorio', type: 'error' });
        }
    };

    const handleDeleteRecordatorio = async (id: string) => {
        try {
            const { error } = await supabase
                .from('recordatorios_calendario')
                .delete()
                .eq('id', id);

            if (error) throw error;

            setToast({ message: 'Recordatorio eliminado', type: 'success' });
            fetchRecordatorios();
            if (selectedDate) {
                const recs = recordatorios.filter(r => r.id !== id && r.fecha === selectedDate.toISOString().split('T')[0]);
                setRecordatoriosDia(recs);
            }
        } catch (error: any) {
            console.error('Error deleting recordatorio:', error);
            setToast({ message: 'Error al eliminar recordatorio', type: 'error' });
        }
    };

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    const displayName =
        (profile as any)?.nombres && (profile as any)?.apellidos
            ? `${(profile as any).nombres} ${(profile as any).apellidos}`
            : (profile as any)?.full_name ?? user?.email ?? 'Estudiante';

    const displayId = (profile as any)?.cedula ?? '';

    const eventosDelDia = selectedDate ? getRecorditoriosForSelectedDay() : [];

    function getRecorditoriosForSelectedDay() {
        if (!selectedDate) return [];
        return getRecordatoriosForDate(selectedDate);
    }

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-2 bg-gray-50">
            {/* Contenedor principal del calendario (más grande) */}
            <div className="w-full max-w-lg bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col relative">
                {/* Navegación de mes (sin header de usuario, ya lo maneja el layout general) */}
                <div className="px-8 pt-8 pb-4">
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={previousMonth}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                            aria-label="Mes anterior"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <div className="text-center">
                            <p className="text-xs text-gray-400 tracking-wide">Calendario</p>
                            <p className="text-base font-semibold text-gray-900">
                                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={nextMonth}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                            aria-label="Mes siguiente"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Calendario */}
                <div className="px-6 pb-6">
                    <Card className="p-6 border-0 shadow-none bg-transparent">
                        {/* Encabezado días */}
                        <div className="grid grid-cols-7 gap-2 mb-2">
                            {dayNames.map(day => (
                                <div
                                    key={day}
                                    className="text-center font-medium text-xs text-gray-400"
                                >
                                    {day.charAt(0)}
                                </div>
                            ))}
                        </div>

                        {/* Días del mes */}
                        <div className="grid grid-cols-7 gap-1.5">
                            {Array.from({ length: startingDayOfWeek }).map((_, index) => (
                                <div key={`empty-${index}`} className="aspect-square" />
                            ))}
                            {Array.from({ length: daysInMonth }).map((_, index) => {
                                const day = index + 1;
                                const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                                const recsForDay = getRecordatoriosForDate(date);
                                const isToday = new Date().toDateString() === date.toDateString();
                                const isSelected = selectedDate?.toDateString() === date.toDateString();

                                return (
                                    <button
                                        key={day}
                                        type="button"
                                        onClick={() => handleDateClick(day)}
                                        className={`aspect-square rounded-2xl text-xs flex flex-col items-center justify-center relative transition-all
                                            ${isSelected ? 'bg-red-500 text-white font-semibold shadow-md' : ''}
                                            ${!isSelected && isToday ? 'border border-red-400 text-red-600 font-semibold' : ''}
                                            ${!isSelected && !isToday ? 'text-gray-700' : ''}
                                        `}
                                    >
                                        <span>{day}</span>
                                        {recsForDay.length > 0 && (
                                            <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-red-500" />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                {/* Eventos del día */}
                <div className="flex-1 px-4 pb-16">
                    <h3 className="px-2 text-sm font-semibold text-gray-900 mb-2">
                        Eventos del día
                    </h3>

                    {eventosDelDia.length === 0 ? (
                        <div className="px-2 py-6 text-center text-xs text-gray-400">
                            No hay recordatorios para este día
                        </div>
                    ) : (
                        <div className="space-y-3 px-1">
                            {eventosDelDia.map(rec => (
                                <div
                                    key={rec.id}
                                    className="flex items-center justify-between px-3 py-3 rounded-2xl bg-gray-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-red-50 flex items-center justify-center">
                                            <span className="text-xl text-red-500">📝</span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">
                                                {rec.titulo}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {rec.categoria === 'examen'
                                                    ? 'Examen'
                                                    : rec.categoria === 'entrega'
                                                    ? 'Entrega'
                                                    : 'Recordatorio'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-semibold text-gray-900">
                                            Todo el día
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Botón flotante agregar */}
                <button
                    type="button"
                    onClick={() => {
                        if (!selectedDate) {
                            setToast({ message: 'Selecciona una fecha primero', type: 'error' });
                            return;
                        }
                        setShowModal(true);
                    }}
                    className="absolute right-8 bottom-8 w-14 h-14 rounded-full bg-red-500 text-white text-3xl flex items-center justify-center shadow-xl active:scale-95 transition-transform"
                    aria-label="Agregar recordatorio"
                >
                    +
                </button>
            </div>

            {/* Modal para agregar recordatorio */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <Card className="w-full max-w-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Nuevo Recordatorio</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
                                <input
                                    type="text"
                                    value={selectedDate?.toLocaleDateString('es-ES', { 
                                        weekday: 'long', 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric' 
                                    })}
                                    disabled
                                    className="w-full px-4 py-2 border rounded-lg bg-gray-100"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
                                <input
                                    type="text"
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                    placeholder="Ej: Reunión de padres"
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                                <textarea
                                    value={descripcion}
                                    onChange={(e) => setDescripcion(e.target.value)}
                                    placeholder="Detalles adicionales (opcional)"
                                    rows={3}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                                <select
                                    value={categoria}
                                    onChange={(e) => setCategoria(e.target.value)}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="personal">Personal</option>
                                    <option value="academico">Académico</option>
                                    <option value="evento">Evento</option>
                                    <option value="reunion">Reunión</option>
                                    <option value="examen">Examen</option>
                                    <option value="entrega">Entrega</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleAddRecordatorio}
                                    className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Modal para ver recordatorios del día */}
            {showRecordatorios && selectedDate && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <Card className="w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-800">
                                {selectedDate.toLocaleDateString('es-ES', { 
                                    weekday: 'long', 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric' 
                                })}
                            </h3>
                            <button onClick={() => setShowRecordatorios(false)} className="text-gray-500 hover:text-gray-700">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {recordatoriosDia.length === 0 ? (
                            <div className="text-center py-8">
                                <p className="text-gray-500 mb-4">Sin recordatorios este día</p>
                                <button
                                    onClick={() => {
                                        setShowRecordatorios(false);
                                        setShowModal(true);
                                    }}
                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                                >
                                    Agregar Recordatorio
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {recordatoriosDia.map(rec => (
                                    <div key={rec.id} className="p-4 bg-red-50 rounded-lg">
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-bold text-gray-800">{rec.titulo}</h4>
                                                <span className="text-xs px-2 py-1 bg-white rounded-full text-red-500">
                                                    {rec.categoria}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteRecordatorio(rec.id)}
                                                className="text-red-500 hover:text-red-700"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                        {rec.descripcion && (
                                            <p className="text-sm text-gray-600">{rec.descripcion}</p>
                                        )}
                                    </div>
                                ))}
                                <button
                                    onClick={() => {
                                        setShowRecordatorios(false);
                                        setShowModal(true);
                                    }}
                                    className="w-full px-4 py-2 border-2 border-dashed border-red-300 text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                                >
                                    ➕ Agregar Recordatorio
                                </button>
                            </div>
                        )}
                    </Card>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

