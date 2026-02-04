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
    seleccionado: boolean;
}

export default function DeudaMasivaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [estudiantes, setEstudiantes] = useState<Estudiante[]>([]);
    const [loading, setLoading] = useState(false);
    const [busqueda, setBusqueda] = useState('');
    const [todosSeleccionados, setTodosSeleccionados] = useState(false);
    const [formData, setFormData] = useState({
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

            if (error) throw error;

            const soloAlumnos = (data || []).map((e: any) => ({
                id: e.id,
                full_name: e.full_name,
                email: e.email,
                seleccionado: false,
            }));

            setEstudiantes(soloAlumnos);
        } catch (error: any) {
            console.error('Error fetching estudiantes:', error);
            setToast({ message: 'Error al cargar estudiantes', type: 'error' });
        }
    };

    const toggleEstudiante = (id: string) => {
        setEstudiantes(estudiantes.map(e =>
            e.id === id ? { ...e, seleccionado: !e.seleccionado } : e
        ));
    };

    const toggleTodos = () => {
        const nuevoEstado = !todosSeleccionados;
        setTodosSeleccionados(nuevoEstado);
        setEstudiantes(estudiantes.map(e => ({ ...e, seleccionado: nuevoEstado })));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const seleccionados = estudiantes.filter(e => e.seleccionado);

        if (seleccionados.length === 0) {
            setToast({ message: 'Selecciona al menos un estudiante', type: 'error' });
            return;
        }

        if (!formData.descripcion || !formData.monto) {
            setToast({ message: 'Completa todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            setLoading(true);

            // Crear deudas para todos los estudiantes seleccionados
            const deudas = seleccionados.map(estudiante => ({
                estudiante_id: estudiante.id,
                descripcion: formData.descripcion,
                monto: parseFloat(formData.monto),
                tipo: formData.tipo,
                fecha_vencimiento: formData.fecha_vencimiento || null,
                estado: 'pendiente',
                created_by: user?.id
            }));

            const { error } = await supabase
                .from('deudas')
                .insert(deudas);

            if (error) throw error;

            setToast({
                message: `${seleccionados.length} deudas creadas exitosamente`,
                type: 'success'
            });

            setTimeout(() => {
                router.push('/cobranza/admin');
            }, 2000);

        } catch (error: any) {
            console.error('Error creating deudas:', error);
            setToast({ message: 'Error al crear deudas', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const estudiantesFiltrados = estudiantes.filter(e =>
        e.full_name.toLowerCase().includes(busqueda.toLowerCase()) ||
        e.email.toLowerCase().includes(busqueda.toLowerCase())
    );

    const cantidadSeleccionados = estudiantes.filter(e => e.seleccionado).length;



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
                            Creación Masiva de Deudas
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Datos de la Deuda */}
                    <Card className="p-6">
                        <h3 className="font-bold text-lg mb-4 text-gray-800">Detalles de la Deuda</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Descripción *
                                </label>
                                <input
                                    type="text"
                                    value={formData.descripcion}
                                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                    placeholder="Ej: Mensualidad Marzo 2024"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    required
                                />
                            </div>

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
                        </div>
                    </Card>

                    {/* Seleccionar Destinatarios */}
                    <Card className="p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg text-gray-800">
                                Seleccionar Destinatarios ({cantidadSeleccionados})
                            </h3>
                            <button
                                type="button"
                                onClick={toggleTodos}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
                            >
                                {todosSeleccionados ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                            </button>
                        </div>

                        <input
                            type="text"
                            placeholder="Buscar estudiante..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 mb-4"
                        />

                        <div className="max-h-96 overflow-y-auto border border-gray-300 rounded-xl">
                            {estudiantesFiltrados.map((estudiante) => (
                                <div
                                    key={estudiante.id}
                                    onClick={() => toggleEstudiante(estudiante.id)}
                                    className={`p-4 cursor-pointer hover:bg-gray-50 border-b last:border-0 flex items-center gap-3 ${estudiante.seleccionado ? 'bg-red-50' : ''
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={estudiante.seleccionado}
                                        onChange={() => { }}
                                        className="w-5 h-5 text-red-600"
                                    />
                                    <div className="flex-1">
                                        <p className="font-semibold text-gray-900">{estudiante.full_name}</p>
                                        <p className="text-sm text-gray-600">{estudiante.email}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    {/* Botones */}
                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="flex-1 py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading || cantidadSeleccionados === 0}
                            className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creando...' : `Crear ${cantidadSeleccionados} Deudas`}
                        </button>
                    </div>
                </form>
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

