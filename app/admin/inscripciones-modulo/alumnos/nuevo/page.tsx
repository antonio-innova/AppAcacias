'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

export default function NuevoAlumnoPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth(['admin']);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        nombres: '',
        apellidos: '',
        cedula: '',
        fecha_nacimiento: '',
        grado: '1er',
        seccion: 'A',
        nombre_representante: '',
        telefono_representante: '',
        email_representante: '',
        direccion: '',
        observaciones: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.nombres || !formData.apellidos || !formData.cedula) {
            setToast({ message: 'Completa los campos requeridos', type: 'error' });
            return;
        }

        try {
            setLoading(true);

            const { error } = await supabase
                .from('alumnos')
                .insert({
                    nombres: formData.nombres,
                    apellidos: formData.apellidos,
                    cedula: formData.cedula,
                    fecha_nacimiento: formData.fecha_nacimiento || null,
                    grado: formData.grado,
                    seccion: formData.seccion,
                    nombre_representante: formData.nombre_representante || null,
                    telefono_representante: formData.telefono_representante || null,
                    email_representante: formData.email_representante || null,
                    direccion: formData.direccion || null,
                    observaciones: formData.observaciones || null,
                    status: 'inscrito'
                });

            if (error) throw error;

            setToast({ message: 'Alumno registrado exitosamente', type: 'success' });
            
            setTimeout(() => {
                router.push('/admin/inscripciones-modulo/alumnos');
            }, 1500);

        } catch (error: any) {
            console.error('Error creating alumno:', error);
            setToast({ message: error.message || 'Error al registrar alumno', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    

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
                        <h2 className="text-sm text-gray-600 mb-1">Gestión de Alumnos</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Crear Usuario Alumno
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto p-6">
                <Card className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Datos Personales */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos Personales</h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Nombres *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.nombres}
                                        onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                                        placeholder="Carlos José"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Apellidos *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.apellidos}
                                        onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                                        placeholder="González Rodríguez"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Cédula de Identidad *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.cedula}
                                        onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                                        placeholder="V-28.123.456"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Fecha de Nacimiento
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.fecha_nacimiento}
                                        onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Datos Académicos */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos Académicos</h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Grado
                                    </label>
                                    <select
                                        value={formData.grado}
                                        onChange={(e) => setFormData({ ...formData, grado: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    >
                                        <option value="1er">1er Grado</option>
                                        <option value="2do">2do Grado</option>
                                        <option value="3er">3er Grado</option>
                                        <option value="4to">4to Grado</option>
                                        <option value="5to">5to Grado</option>
                                        <option value="6to">6to Grado</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Sección
                                    </label>
                                    <select
                                        value={formData.seccion}
                                        onChange={(e) => setFormData({ ...formData, seccion: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    >
                                        <option value="A">Sección A</option>
                                        <option value="B">Sección B</option>
                                        <option value="C">Sección C</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Datos del Representante */}
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800">Datos del Representante</h3>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Nombre del Representante
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.nombre_representante}
                                        onChange={(e) => setFormData({ ...formData, nombre_representante: e.target.value })}
                                        placeholder="Carlos Pérez"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Teléfono
                                    </label>
                                    <input
                                        type="tel"
                                        value={formData.telefono_representante}
                                        onChange={(e) => setFormData({ ...formData, telefono_representante: e.target.value })}
                                        placeholder="04121234567"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email_representante}
                                        onChange={(e) => setFormData({ ...formData, email_representante: e.target.value })}
                                        placeholder="correo@ejemplo.com"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Dirección
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.direccion}
                                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                                        placeholder="Dirección completa"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Observaciones */}
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Observaciones
                            </label>
                            <textarea
                                value={formData.observaciones}
                                onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
                                rows={3}
                                placeholder="Notas adicionales..."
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
                                {loading ? 'Guardando...' : 'Guardar Cambios'}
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

