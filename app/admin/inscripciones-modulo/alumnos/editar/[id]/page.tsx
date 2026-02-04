'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Alumno {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    fecha_nacimiento: string;
    grado: string;
    seccion: string;
    nombre_representante: string;
    telefono_representante: string;
    email_representante: string;
    direccion: string;
    status: string;
    observaciones: string;
}

export default function EditarAlumnoPage() {
    const router = useRouter();
    const params = useParams();
    const alumnoId = params?.id as string;
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [alumno, setAlumno] = useState<Alumno | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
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
        status: 'inscrito',
        observaciones: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile && alumnoId) {
            fetchAlumno();
        }
    }, [authLoading, profile, alumnoId]);

    const fetchAlumno = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('alumnos')
                .select('*')
                .eq('id', alumnoId)
                .maybeSingle();

            if (error) throw error;
            
            if (data) {
                setAlumno(data);
                setFormData({
                    nombres: data.nombres || '',
                    apellidos: data.apellidos || '',
                    cedula: data.cedula || '',
                    fecha_nacimiento: data.fecha_nacimiento || '',
                    grado: data.grado || '1er',
                    seccion: data.seccion || 'A',
                    nombre_representante: data.nombre_representante || '',
                    telefono_representante: data.telefono_representante || '',
                    email_representante: data.email_representante || '',
                    direccion: data.direccion || '',
                    status: data.status || 'inscrito',
                    observaciones: data.observaciones || ''
                });
            }

        } catch (error: any) {
            console.error('Error fetching alumno:', error);
            setToast({ message: 'Error al cargar alumno', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setSaving(true);

            const { error } = await supabase
                .from('alumnos')
                .update({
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
                    status: formData.status,
                    observaciones: formData.observaciones || null
                })
                .eq('id', alumnoId);

            if (error) throw error;

            setToast({ message: 'Alumno actualizado exitosamente', type: 'success' });
            
            setTimeout(() => {
                router.push('/admin/inscripciones-modulo/alumnos');
            }, 1500);

        } catch (error: any) {
            console.error('Error updating alumno:', error);
            setToast({ message: error.message || 'Error al actualizar alumno', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: { [key: string]: string } = {
            'activo': 'bg-green-100 text-green-700',
            'inscrito': 'bg-blue-100 text-blue-700',
            'retirado': 'bg-red-100 text-red-700',
            'pendiente': 'bg-yellow-100 text-yellow-700'
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    if (!alumnoId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">ID de alumno no válido</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 text-red-500 hover:text-red-600"
                    >
                        Volver
                    </button>
                </Card>
            </div>
        );
    }

    

    if (!alumno) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Alumno no encontrado</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 text-red-500 hover:text-red-600"
                    >
                        Volver
                    </button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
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
                                Editar Datos Alumno
                            </h1>
                        </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(formData.status)}`}>
                        {formData.status.toUpperCase()}
                    </span>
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
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Cédula *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.cedula}
                                        onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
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
                            
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Grado
                                    </label>
                                    <select
                                        value={formData.grado}
                                        onChange={(e) => setFormData({ ...formData, grado: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    >
                                        {['1er', '2do', '3er', '4to', '5to', '6to'].map(g => (
                                            <option key={g} value={g}>{g} Grado</option>
                                        ))}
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
                                        {['A', 'B', 'C'].map(s => (
                                            <option key={s} value={s}>Sección {s}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Estado
                                    </label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                    >
                                        <option value="inscrito">Inscrito</option>
                                        <option value="activo">Activo</option>
                                        <option value="retirado">Retirado</option>
                                        <option value="pendiente">Pendiente</option>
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
                                        Nombre
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.nombre_representante}
                                        onChange={(e) => setFormData({ ...formData, nombre_representante: e.target.value })}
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
                                disabled={saving}
                                className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                            >
                                {saving ? 'Guardando...' : 'Guardar Cambios'}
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

