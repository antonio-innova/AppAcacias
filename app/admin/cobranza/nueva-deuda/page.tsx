'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Alumno {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
}

export default function NuevaDeudaPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [alumnos, setAlumnos] = useState<Alumno[]>([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        alumno_id: '',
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
            fetchAlumnos();
        }
    }, [authLoading, profile]);

    const fetchAlumnos = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('users')
                .select('id, nombres, apellidos, cedula')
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

    const handleSubmit = async () => {
        // Validaciones
        if (!formData.alumno_id || !formData.concepto || !formData.monto || !formData.fecha_limite) {
            setToast({ message: 'Complete todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            const { error } = await supabase
                .from('deudas')
                .insert({
                    alumno_id: formData.alumno_id,
                    concepto: formData.concepto,
                    descripcion: formData.descripcion,
                    monto: parseFloat(formData.monto),
                    fecha_limite: formData.fecha_limite,
                    mensualidad: formData.concepto,
                    estado: 'pendiente',
                    created_by: user?.id
                });

            if (error) throw error;

            setToast({ message: 'Deuda creada exitosamente', type: 'success' });

            setTimeout(() => {
                router.push('/admin/cobranza');
            }, 1500);

        } catch (error: any) {
            console.error('Error al crear deuda:', error);
            setToast({ message: 'Error al crear deuda', type: 'error' });
        }
    };

    const handleLimpiar = () => {
        setFormData({
            alumno_id: '',
            concepto: 'Mensualidad Marzo 2024',
            descripcion: '',
            monto: '',
            fecha_limite: ''
        });
    };

    

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Administrador</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Añadir Nueva Deuda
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
                    {/* Descripción */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Descripción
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
                            <option value="Mensualidad Agosto 2024">Mensualidad Agosto 2024</option>
                            <option value="Mensualidad Septiembre 2024">Mensualidad Septiembre 2024</option>
                            <option value="Mensualidad Octubre 2024">Mensualidad Octubre 2024</option>
                            <option value="Mensualidad Noviembre 2024">Mensualidad Noviembre 2024</option>
                            <option value="Mensualidad Diciembre 2024">Mensualidad Diciembre 2024</option>
                            <option value="Inscripción 2024-2025">Inscripción 2024-2025</option>
                            <option value="Actividad de Donante">Actividad de Donante</option>
                        </select>
                    </div>

                    {/* Seleccionar Alumno */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Seleccionar Alumno
                        </label>
                        <select
                            value={formData.alumno_id}
                            onChange={(e) => setFormData({ ...formData, alumno_id: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        >
                            <option value="">Seleccione un alumno</option>
                            {alumnos.map((alumno) => (
                                <option key={alumno.id} value={alumno.id}>
                                    {alumno.apellidos} {alumno.nombres} - {alumno.cedula}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Fecha Límite */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Fecha Límite de Pago
                        </label>
                        <input
                            type="date"
                            value={formData.fecha_limite}
                            onChange={(e) => setFormData({ ...formData, fecha_limite: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        />
                    </div>

                    {/* Monto */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Monto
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

                    {/* Detalles Adicionales */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Detalles de la Deuda (Opcional)
                        </label>
                        <textarea
                            placeholder="Descripción adicional de la deuda..."
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none min-h-[100px]"
                        />
                    </div>

                    {/* Botones */}
                    <div className="space-y-3">
                        <button
                            onClick={handleLimpiar}
                            className="w-full py-3 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors"
                        >
                            Limpiar
                        </button>
                        <button
                            onClick={handleSubmit}
                            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
                        >
                            Añadir Deuda
                        </button>
                    </div>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

