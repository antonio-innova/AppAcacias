'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface InscripcionCompleta {
    id: string;
    user_id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    email: string;
    telefono: string;
    direccion: string;
    fecha_nacimiento: string;
    grado_actual: string;
    promedio_procedencia: number | null;
    escuela_procedencia: string | null;
    repitio_grado: boolean;
    relacion_tutor: string;
    nombre_tutor: string;
    apellido_tutor: string;
    cedula_tutor: string;
    telefono_tutor: string;
    email_tutor: string | null;
    direccion_tutor: string;
    ocupacion_tutor: string | null;
    fecha_cita: string | null;
    hora_cita: string | null;
    status: string;
    fecha_inscripcion: string;
    // Documentos
    partida_nacimiento_url: string | null;
    cedula_estudiante_url: string | null;
    foto_estudiante_url: string | null;
    cedula_representante_url: string | null;
}

export default function DetalleInscripcionPage() {
    const router = useRouter();
    const params = useParams();
    const inscripcionId = params?.id as string | undefined;
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    
    const [inscripcion, setInscripcion] = useState<InscripcionCompleta | null>(null);
    const [loading, setLoading] = useState(true);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [creatingPassword, setCreatingPassword] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile && inscripcionId) {
            fetchInscripcion();
        } else if (!authLoading && !inscripcionId) {
            setToast({ message: 'ID de inscripción no válido', type: 'error' });
            router.push('/admin/inscripciones');
        }
    }, [authLoading, profile, inscripcionId, router]);

    const fetchInscripcion = async () => {
        if (!inscripcionId) {
            setToast({ message: 'ID de inscripción no válido', type: 'error' });
            router.push('/admin/inscripciones');
            return;
        }

        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('inscripciones_completas')
                .select('*')
                .eq('id', inscripcionId)
                .single();

            if (error) throw error;
            setInscripcion(data);
        } catch (error: any) {
            console.error('Error fetching inscripcion:', error);
            setToast({ message: 'Error al cargar la inscripción', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePassword = async () => {
        if (!inscripcionId || !inscripcion) {
            setToast({ message: 'Datos de inscripción no válidos', type: 'error' });
            return;
        }

        if (!password || !confirmPassword) {
            setToast({ message: 'Por favor completa todos los campos', type: 'error' });
            return;
        }

        if (password !== confirmPassword) {
            setToast({ message: 'Las contraseñas no coinciden', type: 'error' });
            return;
        }

        if (password.length < 6) {
            setToast({ message: 'La contraseña debe tener al menos 6 caracteres', type: 'error' });
            return;
        }

        try {
            setCreatingPassword(true);

            // Llamar al endpoint API que usa el cliente de servicio
            const response = await fetch('/api/admin/crear-usuario-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: inscripcion.user_id,
                    password: password,
                    inscripcion_id: inscripcionId
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Error al crear usuario y contraseña');
            }

            setToast({ 
                message: data.message || 'Usuario y contraseña creados exitosamente. La inscripción ha sido aprobada.', 
                type: 'success' 
            });
            
            setShowPasswordForm(false);
            setPassword('');
            setConfirmPassword('');
            
            // Recargar los datos
            await fetchInscripcion();
            
        } catch (error: any) {
            console.error('Error creating password:', error);
            setToast({ message: error.message || 'Error al crear usuario y contraseña', type: 'error' });
        } finally {
            setCreatingPassword(false);
        }
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const formatTime = (timeString: string | null) => {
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

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-200 border-t-red-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 font-medium">Cargando datos...</p>
                </div>
            </div>
        );
    }

    if (!inscripcion) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">❌</div>
                    <p className="text-gray-700 text-xl font-semibold mb-2">Inscripción no encontrada</p>
                    <button
                        onClick={() => router.push('/admin/inscripciones')}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                        Volver
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-600 to-red-700 shadow-lg">
                <div className="max-w-7xl mx-auto px-6 py-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => router.push('/admin/inscripciones')}
                                className="p-2 bg-white/20 rounded-lg backdrop-blur-sm hover:bg-white/30 transition-colors"
                            >
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <div>
                                <h2 className="text-sm text-red-100 font-medium">Detalle de Inscripción</h2>
                                <h1 className="text-3xl font-bold text-white">
                                    {inscripcion.nombres} {inscripcion.apellidos}
                                </h1>
                            </div>
                        </div>
                        <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold shadow-sm ${getStatusBadge(inscripcion.status)}`}>
                            {inscripcion.status.toUpperCase()}
                        </span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
                {/* Botón para crear usuario y contraseña */}
                {inscripcion.status === 'pendiente' || inscripcion.status === 'en_revision' ? (
                    <Card className="p-6 bg-gradient-to-r from-green-50 to-white border-2 border-green-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-green-100 rounded-xl">
                                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                                        Crear Usuario y Contraseña
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        Una vez verificado que los datos son correctos, crea las credenciales de acceso para el estudiante
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowPasswordForm(!showPasswordForm)}
                                className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg hover:from-green-700 hover:to-green-800 transition-all duration-200"
                            >
                                {showPasswordForm ? 'Cancelar' : 'Crear Usuario'}
                            </button>
                        </div>

                        {showPasswordForm && (
                            <div className="mt-6 p-6 bg-white rounded-xl border border-gray-200">
                                <h4 className="text-md font-bold text-gray-900 mb-4">Formulario de Creación de Usuario</h4>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Contraseña
                                        </label>
                                        <Input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Mínimo 6 caracteres"
                                            className="w-full"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Confirmar Contraseña
                                        </label>
                                        <Input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Repite la contraseña"
                                            className="w-full"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <Button
                                            onClick={handleCreatePassword}
                                            disabled={creatingPassword}
                                            className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                                        >
                                            {creatingPassword ? 'Creando...' : 'Crear Usuario y Aprobar'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </Card>
                ) : (
                    <Card className="p-6 bg-gradient-to-r from-blue-50 to-white border-2 border-blue-200">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-100 rounded-xl">
                                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">
                                    Inscripción {inscripcion.status === 'aprobada' ? 'Aprobada' : 'Procesada'}
                                </h3>
                                <p className="text-sm text-gray-600">
                                    El usuario ya tiene credenciales de acceso creadas
                                </p>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Datos del Estudiante */}
                <Card className="p-8 shadow-xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        Datos del Estudiante
                    </h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Nombres</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.nombres}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Apellidos</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.apellidos}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Cédula</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.cedula}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.email}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Teléfono</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.telefono || 'N/A'}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Fecha de Nacimiento</label>
                            <p className="text-lg font-semibold text-gray-900">{formatDate(inscripcion.fecha_nacimiento)}</p>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-500 mb-1">Dirección</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.direccion || 'N/A'}</p>
                        </div>
                    </div>
                </Card>

                {/* Datos Académicos */}
                <Card className="p-8 shadow-xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        </div>
                        Datos Académicos
                    </h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Grado a Cursar</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.grado_actual}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Promedio de Procedencia</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.promedio_procedencia || 'N/A'}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Escuela de Procedencia</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.escuela_procedencia || 'N/A'}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">¿Repitió algún grado?</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.repitio_grado ? 'Sí' : 'No'}</p>
                        </div>
                    </div>
                </Card>

                {/* Datos del Representante */}
                <Card className="p-8 shadow-xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        Datos del Representante
                    </h2>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Relación</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.relacion_tutor}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Nombres</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.nombre_tutor}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Apellidos</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.apellido_tutor}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Cédula</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.cedula_tutor}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Teléfono</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.telefono_tutor}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.email_tutor || 'N/A'}</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Ocupación</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.ocupacion_tutor || 'N/A'}</p>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-500 mb-1">Dirección</label>
                            <p className="text-lg font-semibold text-gray-900">{inscripcion.direccion_tutor || 'N/A'}</p>
                        </div>
                    </div>
                </Card>

                {/* Cita Agendada */}
                {inscripcion.fecha_cita && (
                    <Card className="p-8 shadow-xl">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                            </div>
                            Cita Agendada
                        </h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Fecha</label>
                                <p className="text-lg font-semibold text-gray-900">{formatDate(inscripcion.fecha_cita)}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-1">Hora</label>
                                <p className="text-lg font-semibold text-gray-900">{formatTime(inscripcion.hora_cita)}</p>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Documentos */}
                <Card className="p-8 shadow-xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                        <div className="p-2 bg-orange-100 rounded-lg">
                            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        Documentos
                    </h2>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg">
                            <p className="text-sm font-medium text-gray-700 mb-2">Partida de Nacimiento</p>
                            {inscripcion.partida_nacimiento_url ? (
                                <img src={inscripcion.partida_nacimiento_url} alt="Partida de Nacimiento" className="w-full h-48 object-contain border rounded" />
                            ) : (
                                <p className="text-gray-500 text-sm">No disponible</p>
                            )}
                        </div>
                        <div className="p-4 border rounded-lg">
                            <p className="text-sm font-medium text-gray-700 mb-2">Foto tipo Carnet</p>
                            {inscripcion.foto_estudiante_url ? (
                                <img src={inscripcion.foto_estudiante_url} alt="Foto Estudiante" className="w-full h-48 object-contain border rounded" />
                            ) : (
                                <p className="text-gray-500 text-sm">No disponible</p>
                            )}
                        </div>
                        <div className="p-4 border rounded-lg">
                            <p className="text-sm font-medium text-gray-700 mb-2">Cédula del Estudiante</p>
                            {inscripcion.cedula_estudiante_url ? (
                                <img src={inscripcion.cedula_estudiante_url} alt="Cédula Estudiante" className="w-full h-48 object-contain border rounded" />
                            ) : (
                                <p className="text-gray-500 text-sm">No disponible</p>
                            )}
                        </div>
                        <div className="p-4 border rounded-lg">
                            <p className="text-sm font-medium text-gray-700 mb-2">Cédula del Representante</p>
                            {inscripcion.cedula_representante_url ? (
                                <img src={inscripcion.cedula_representante_url} alt="Cédula Representante" className="w-full h-48 object-contain border rounded" />
                            ) : (
                                <p className="text-gray-500 text-sm">No disponible</p>
                            )}
                        </div>
                    </div>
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

