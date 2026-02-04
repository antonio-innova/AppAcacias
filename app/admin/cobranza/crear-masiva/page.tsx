'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

export default function CrearMasivaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        destinatarios: 'todos',
        grado: '',
        seccion: '',
        concepto: 'Mensualidad Marzo 2024',
        descripcion: '',
        monto: '',
        fecha_limite: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin') {
                router.push('/');
                return;
            }
        }
    }, [authLoading, profile]);

    const handleSubmit = async () => {
        // Validaciones
        if (!formData.concepto || !formData.monto || !formData.fecha_limite) {
            setToast({ message: 'Complete todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            setLoading(true);

            // Obtener alumnos según filtro
            let query = supabase
                .from('users')
                .select('id')
                .eq('role', 'alumno');

            if (formData.destinatarios === 'grado' && formData.grado) {
                query = query.eq('grado', formData.grado);
            }
            if (formData.destinatarios === 'seccion' && formData.seccion) {
                query = query.eq('seccion', formData.seccion);
            }

            const { data: alumnos, error: alumnosError } = await query;

            if (alumnosError) throw alumnosError;

            if (!alumnos || alumnos.length === 0) {
                setToast({ message: 'No se encontraron alumnos para los filtros seleccionados', type: 'error' });
                return;
            }

            // Crear deuda para cada alumno
            const deudasToInsert = alumnos.map((alumno: any) => ({
                alumno_id: alumno.id,
                concepto: formData.concepto,
                descripcion: formData.descripcion,
                monto: parseFloat(formData.monto),
                fecha_limite: formData.fecha_limite,
                mensualidad: formData.concepto,
                estado: 'pendiente',
                created_by: user?.id
            }));

            const { error: insertError } = await supabase
                .from('deudas')
                .insert(deudasToInsert);

            if (insertError) throw insertError;

            setToast({
                message: `${alumnos.length} deuda(s) creada(s) exitosamente`,
                type: 'success'
            });

            setTimeout(() => {
                router.push('/admin/cobranza');
            }, 2000);

        } catch (error: any) {
            console.error('Error al crear deudas masivas:', error);
            setToast({ message: 'Error al crear deudas masivas', type: 'error' });
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Alejandro Rojas</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Creación Masiva de Deuda
                        </h1>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-6">
                <Card className="p-6">
                    {/* Seleccionar Destinatarios */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Seleccionar Destinatarios
                        </label>
                        <select
                            value={formData.destinatarios}
                            onChange={(e) => setFormData({ ...formData, destinatarios: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        >
                            <option value="todos">Todos</option>
                            <option value="grado">Por Grado</option>
                            <option value="seccion">Por Sección</option>
                        </select>
                    </div>

                    {/* Filtro por Grado (condicional) */}
                    {formData.destinatarios === 'grado' && (
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                Seleccionar Grado
                            </label>
                            <select
                                value={formData.grado}
                                onChange={(e) => setFormData({ ...formData, grado: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            >
                                <option value="">Seleccione un grado</option>
                                <option value="1ro">1er Grado</option>
                                <option value="2do">2do Grado</option>
                                <option value="3ro">3er Grado</option>
                                <option value="4to">4to Grado</option>
                                <option value="5to">5to Grado</option>
                            </select>
                        </div>
                    )}

                    {/* Filtro por Sección (condicional) */}
                    {formData.destinatarios === 'seccion' && (
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                Seleccionar Sección
                            </label>
                            <select
                                value={formData.seccion}
                                onChange={(e) => setFormData({ ...formData, seccion: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            >
                                <option value="">Seleccione una sección</option>
                                <option value="A">Sección A</option>
                                <option value="B">Sección B</option>
                                <option value="C">Sección C</option>
                            </select>
                        </div>
                    )}

                    {/* Detalles de la Deuda */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Detalles de la Deuda
                        </label>
                        <select
                            value={formData.concepto}
                            onChange={(e) => setFormData({ ...formData, concepto: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        >
                            <option value="Mensualidad Marzo 2024">Mensualidad Marzo 2024</option>
                            <option value="Mensualidad Abril 2024">Mensualidad Abril 2024</option>
                            <option value="Mensualidad Mayo 2024">Mensualidad Mayo 2024</option>
                            <option value="Mensualidad Junio 2024">Mensualidad Junio 2024</option>
                            <option value="Mensualidad Julio 2024">Mensualidad Julio 2024</option>
                            <option value="Inscripción 2024-2025">Inscripción 2024-2025</option>
                        </select>
                    </div>

                    {/* Descripción */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Descripción de la Deuda (Opcional)
                        </label>
                        <textarea
                            placeholder="Ej: Estudiante mensualidad Marzo"
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none min-h-[100px]"
                        />
                    </div>

                    {/* Monto */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Monto de Pago
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">
                                $
                            </span>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.monto}
                                onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                                className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Vence el (fecha de pago) */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Vence el (fecha de pago)
                        </label>
                        <input
                            type="date"
                            value={formData.fecha_limite}
                            onChange={(e) => setFormData({ ...formData, fecha_limite: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        />
                    </div>

                    {/* Checkbox con label a la derecha */}
                    <div className="flex items-center gap-3 mb-6">
                        <input
                            type="checkbox"
                            id="enviarMasivamente"
                            className="w-5 h-5 text-red-500 border-2 border-gray-300 rounded focus:ring-red-500"
                        />
                        <label htmlFor="enviarMasivamente" className="text-sm text-gray-700 cursor-pointer">
                            Vencese el (fecha de pago)
                        </label>
                    </div>

                    {/* Botón */}
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full py-4 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 text-white font-bold rounded-2xl transition-colors"
                    >
                        {loading ? 'Creando...' : 'Crear Deudas Masivamente'}
                    </button>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

