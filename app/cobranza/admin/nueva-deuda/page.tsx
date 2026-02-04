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

export default function NuevaDeudaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [loading, setLoading] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [formData, setFormData] = useState({
        estudiante_id: '',
        descripcion: '',
        monto: '',
        tipo: 'mensualidad',
        fecha_vencimiento: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchEstudiantes();
        }
    }, [authLoading, profile]);

    const fetchEstudiantes = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('id, full_name, email')
                .in('role', ['estudiante', 'nuevo_alumno'])
                .order('full_name', { ascending: true });

            if (error) {
                console.error('Error Supabase perfiles alumnos:', error);
                throw error;
            }

            // Normalizar al tipo Estudiante (ignoramos role en el estado)
            const soloAlumnos = (data || []).map((p: any) => ({
                id: p.id,
                full_name: p.full_name,
                email: p.email,
            }));

            setEstudiantes(soloAlumnos);
        } catch (error: any) {
            console.error('Error fetching estudiantes:', error);
            setToast({ message: 'Error al cargar estudiantes', type: 'error' });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.estudiante_id || !formData.descripcion || !formData.monto) {
            setToast({ message: 'Completa todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            setLoading(true);

            const { error } = await supabase
                .from('deudas')
                .insert({
                    estudiante_id: formData.estudiante_id,
                    descripcion: formData.descripcion,
                    monto: parseFloat(formData.monto),
                    tipo: formData.tipo,
                    fecha_vencimiento: formData.fecha_vencimiento || null,
                    estado: 'pendiente',
                    created_by: user?.id
                });

            if (error) throw error;

            setToast({ message: 'Deuda creada exitosamente', type: 'success' });
            
            // Limpiar formulario
            setFormData({
                estudiante_id: '',
                descripcion: '',
                monto: '',
                tipo: 'mensualidad',
                fecha_vencimiento: ''
            });

            setTimeout(() => {
                router.push('/cobranza/admin');
            }, 1500);

        } catch (error: any) {
            console.error('Error creating deuda:', error);
            setToast({ message: 'Error al crear deuda', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const busq = (busqueda || '').toLowerCase();
    const estudiantesFiltrados = estudiantes.filter(e => {
        const nombre = (e.full_name || '').toLowerCase();
        const correo = (e.email || '').toLowerCase();
        return nombre.includes(busq) || correo.includes(busq);
    });

    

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
                        <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Añadir Nueva Deuda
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
                                placeholder="Buscar estudiante por nombre o email..."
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
                                            setBusqueda(estudiante.full_name);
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

                        {/* Descripción */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Descripción *
                            </label>
                            <input
                                type="text"
                                value={formData.descripcion}
                                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                placeholder="Ej: Mensualidad Febrero 2024"
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                required
                            />
                        </div>

                        {/* Tipo y Monto */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Tipo *
                                </label>
                                <select
                                    value={formData.tipo}
                                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                >
                                    <option value="mensualidad">Mensualidad</option>
                                    <option value="inscripcion">Inscripción</option>
                                    <option value="actividad">Actividad</option>
                                    <option value="otro">Otro</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Monto ($) *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={formData.monto}
                                    onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                                    placeholder="0.00"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    required
                                />
                            </div>
                        </div>

                        {/* Fecha de Vencimiento */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Fecha de Vencimiento
                            </label>
                            <input
                                type="date"
                                value={formData.fecha_vencimiento}
                                onChange={(e) => setFormData({ ...formData, fecha_vencimiento: e.target.value })}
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
                                {loading ? 'Guardando...' : 'Añadir Deuda'}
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

