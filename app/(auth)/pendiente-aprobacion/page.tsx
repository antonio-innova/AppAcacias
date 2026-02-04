'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/cachedSupabaseClient';

export default function PendienteAprobacionPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState<any>(null);

    useEffect(() => {
        checkApprovalStatus();
    }, []);

    const checkApprovalStatus = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            
            if (!user) {
                router.push('/login?type=alumno');
                return;
            }

            // Obtener datos del usuario
            const { data: profile } = await supabase
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();

            if (!profile) {
                router.push('/login?type=alumno');
                return;
            }

            setUserData(profile);

            // Si ya está aprobado, redirigir al dashboard
            if (profile.renovacion_aprobada === true) {
                router.push('/');
                return;
            }

            setLoading(false);
        } catch (error) {
            console.error('Error checking approval:', error);
            setLoading(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login?type=alumno');
    };

    const handleRefresh = () => {
        setLoading(true);
        checkApprovalStatus();
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-yellow-600 mx-auto mb-4"></div>
                    <p className="text-neutral-700">Verificando estado...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center p-4">
            <Card className="max-w-2xl w-full p-8">
                {/* Icon de espera */}
                <div className="text-center mb-8">
                    <div className="relative inline-block">
                        <div className="w-24 h-24 mx-auto mb-4 bg-yellow-100 rounded-full flex items-center justify-center animate-pulse">
                            <span className="text-5xl">⏳</span>
                        </div>
                        <div className="absolute top-0 right-0 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xl">⏰</span>
                        </div>
                    </div>
                    
                    <h1 className="text-3xl font-bold text-neutral-900 mb-2">
                        Renovación en Proceso
                    </h1>
                    <p className="text-lg text-neutral-700">
                        Tu solicitud está siendo revisada
                    </p>
                </div>

                {/* Información del usuario */}
                {userData && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 mb-6">
                        <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                            <span>👤</span> Datos de tu Solicitud
                        </h3>
                        <div className="space-y-2 text-sm">
                            <p><strong>Nombre:</strong> {userData.nombres} {userData.apellidos}</p>
                            <p><strong>Cédula:</strong> {userData.cedula}</p>
                            <p><strong>Grado Solicitado:</strong> {userData.grado_actual}</p>
                            <p><strong>Email:</strong> {userData.email}</p>
                        </div>
                    </div>
                )}

                {/* Estado actual */}
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6 mb-6">
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                            <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                                <span className="text-2xl">📋</span>
                            </div>
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-yellow-900 text-lg mb-2">
                                Estado: Pendiente de Aprobación
                            </h3>
                            <p className="text-yellow-800 text-sm mb-3">
                                Tu renovación de matrícula ha sido recibida exitosamente y está siendo procesada por nuestro equipo administrativo.
                            </p>
                            <div className="bg-yellow-100 rounded-lg p-3 space-y-2">
                                <p className="text-xs text-yellow-900">
                                    <strong>📅 Tiempo estimado:</strong> 24-48 horas hábiles
                                </p>
                                <p className="text-xs text-yellow-900">
                                    <strong>📧 Notificación:</strong> Te enviaremos un correo cuando sea aprobada
                                </p>
                                <p className="text-xs text-yellow-900">
                                    <strong>📱 Acceso:</strong> Podrás ingresar al sistema una vez aprobado
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Proceso de revisión */}
                <div className="bg-white border border-gray-200 rounded-xl p-5 mb-6">
                    <h3 className="font-bold text-neutral-900 mb-4">
                        🔍 Proceso de Revisión
                    </h3>
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                                ✓
                            </div>
                            <div>
                                <p className="font-semibold text-neutral-900">1. Solicitud Recibida</p>
                                <p className="text-sm text-gray-600">Tu renovación fue registrada exitosamente</p>
                            </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold animate-pulse">
                                ⏳
                            </div>
                            <div>
                                <p className="font-semibold text-neutral-900">2. Revisión en Proceso</p>
                                <p className="text-sm text-gray-600">Estamos verificando tus documentos y datos</p>
                            </div>
                        </div>
                        
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-white font-bold">
                                3
                            </div>
                            <div>
                                <p className="font-semibold text-gray-500">3. Aprobación Final</p>
                                <p className="text-sm text-gray-500">Recibirás confirmación por correo</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Información de contacto */}
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 mb-6">
                    <h3 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                        <span>💬</span> ¿Necesitas Ayuda?
                    </h3>
                    <p className="text-sm text-purple-800 mb-3">
                        Si tienes alguna pregunta sobre tu solicitud, puedes contactarnos:
                    </p>
                    <div className="space-y-2 text-sm">
                        <p className="text-purple-900">
                            <strong>📞 Teléfono:</strong> (0212) 123-4567
                        </p>
                        <p className="text-purple-900">
                            <strong>📧 Email:</strong> inscripciones@lasacacias.edu
                        </p>
                        <p className="text-purple-900">
                            <strong>🕐 Horario:</strong> Lunes a Viernes, 8:00 AM - 4:00 PM
                        </p>
                    </div>
                </div>

                {/* Botones de acción */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                        onClick={handleRefresh}
                        className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white"
                    >
                        🔄 Verificar Estado
                    </Button>
                    
                    <Button
                        onClick={handleSignOut}
                        variant="secondary"
                        className="flex-1"
                    >
                        🚪 Cerrar Sesión
                    </Button>
                </div>

                {/* Nota importante */}
                <div className="mt-6 text-center">
                    <p className="text-xs text-gray-600">
                        <strong>Nota:</strong> Esta página se actualizará automáticamente cuando tu renovación sea aprobada. 
                        También recibirás un correo de confirmación.
                    </p>
                </div>
            </Card>
        </div>
    );
}

