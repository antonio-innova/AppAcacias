'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Estudiante {
    id: string;
    full_name: string;
    email: string;
}

interface TipoCita {
    id: string;
    nombre: string;
    descripcion: string;
    duracion_minutos: number;
}

export default function NuevaCitaPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth(['admin']);
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [tiposCita, setTiposCita] = useState<TipoCita[]>([]);
    const [loading, setLoading] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [formData, setFormData] = useState({
        estudiante_id: '',
        tipo_cita_id: '',
        fecha: new Date().toISOString().split('T')[0],
        hora_inicio: '',
        hora_fin: '',
        motivo: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading) {
            fetchEstudiantes();
            fetchTiposCita();
        }
    }, [authLoading]);

    const fetchEstudiantes = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('id, full_name, email')
                .order('full_name', { ascending: true });

            if (error) throw error;
            setEstudiantes(data || []);
        } catch (error: any) {
            console.error('Error fetching estudiantes:', error);
        }
    };

    const fetchTiposCita = async () => {
        try {
            const { data, error } = await supabase
                .from('tipos_cita')
                .select('*')
                .eq('activo', true)
                .order('nombre', { ascending: true });

            if (error) {
                // Si no hay tipos de cita creados, usar valores por defecto
                setTiposCita([
                    { id: 'tutoria', nombre: 'Tutoría', descripcion: 'Tutoría estudiantil', duracion_minutos: 30 },
                    { id: 'reunion', nombre: 'Reunión', descripcion: 'Reunión con personal', duracion_minutos: 45 },
                    { id: 'entrevista', nombre: 'Entrevista', descripcion: 'Entrevista de admisión', duracion_minutos: 60 },
                    { id: 'consulta_academica', nombre: 'Consulta Académica', descripcion: 'Consulta sobre materias', duracion_minutos: 30 }
                ]);
            } else {
                setTiposCita(data || []);
            }
        } catch (error: any) {
            console.error('Error fetching tipos cita:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.estudiante_id || !formData.fecha || !formData.hora_inicio || !formData.hora_fin) {
            setToast({ message: 'Completa todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            setLoading(true);

            const { error } = await supabase
                .from('citas')
                .insert({
                    estudiante_id: formData.estudiante_id,
                    representante_id: formData.estudiante_id, // Por ahora el mismo
                    tipo_cita_id: formData.tipo_cita_id || null,
                    fecha: formData.fecha,
                    hora_inicio: formData.hora_inicio,
                    hora_fin: formData.hora_fin,
                    motivo: formData.motivo,
                    estado: 'pendiente'
                });

            if (error) throw error;

            setToast({ message: 'Cita programada exitosamente', type: 'success' });
            
            setTimeout(() => {
                router.push('/admin/inscripciones');
            }, 1500);

        } catch (error: any) {
            console.error('Error creating cita:', error);
            setToast({ message: 'Error al programar cita', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const estudiantesFiltrados = estudiantes.filter(e =>
        e.full_name?.toLowerCase().includes(busqueda.toLowerCase()) ||
        e.email?.toLowerCase().includes(busqueda.toLowerCase())
    );

    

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
                        <h2 className="text-sm text-gray-600 mb-1">Inscripciones</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Programar Nueva Cita
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6">
                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Seleccionar Estudiante */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Estudiante *
                            </label>
                            <input
                                type="text"
                                placeholder="Buscar estudiante..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 mb-3"
                            />
                            <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-xl">
                                {estudiantesFiltrados.slice(0, 10).map((estudiante) => (
                                    <div
                                        key={estudiante.id}
                                        onClick={() => {
                                            setFormData({ ...formData, estudiante_id: estudiante.id });
                                            setBusqueda(estudiante.full_name || estudiante.email);
                                        }}
                                        className={`p-3 cursor-pointer hover:bg-gray-50 border-b last:border-0 ${
                                            formData.estudiante_id === estudiante.id ? 'bg-red-50' : ''
                                        }`}
                                    >
                                        <p className="font-semibold text-gray-900">{estudiante.full_name}</p>
                                        <p className="text-sm text-gray-600">{estudiante.email}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tipo de Cita */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Tipo de Cita
                            </label>
                            <select
                                value={formData.tipo_cita_id}
                                onChange={(e) => setFormData({ ...formData, tipo_cita_id: e.target.value })}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                            >
                                <option value="">Seleccionar tipo...</option>
                                {tiposCita.map(tipo => (
                                    <option key={tipo.id} value={tipo.id}>
                                        {tipo.nombre} ({tipo.duracion_minutos} min)
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Fecha y Hora */}
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Fecha *
                                </label>
                                <input
                                    type="date"
                                    value={formData.fecha}
                                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Hora Inicio *
                                </label>
                                <input
                                    type="time"
                                    value={formData.hora_inicio}
                                    onChange={(e) => setFormData({ ...formData, hora_inicio: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Hora Fin *
                                </label>
                                <input
                                    type="time"
                                    value={formData.hora_fin}
                                    onChange={(e) => setFormData({ ...formData, hora_fin: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Motivo */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Motivo de la Cita
                            </label>
                            <textarea
                                value={formData.motivo}
                                onChange={(e) => setFormData({ ...formData, motivo: e.target.value })}
                                placeholder="Describe el propósito de la reunión..."
                                rows={3}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                            />
                        </div>

                        {/* Botones */}
                        <div className="flex gap-4 pt-4">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="flex-1 py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Guardando...' : 'Programar Cita'}
                            </button>
                        </div>
                    </form>
                </Card>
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

