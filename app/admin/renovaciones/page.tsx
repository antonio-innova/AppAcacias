'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Renovacion {
    id: string;
    user_id: string;
    nombres_completos: string;
    cedula: string;
    grado: string;
    seccion: string;
    anio_escolar: string;
    monto_pago: number;
    metodo_pago: string;
    banco: string;
    referencia_pago: string;
    fecha_pago: string;
    comprobante_pago_url: string;
    created_at: string;
    user_email?: string;
    aprobada?: boolean | null;
}

export default function RenovacionesPage() {
    const router = useRouter();
    const { profile, loading: authLoading } = useRequireAuth();
    const [renovaciones, setRenovaciones] = useState<Renovacion[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRenovacion, setSelectedRenovacion] = useState<Renovacion | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [filter, setFilter] = useState<'todas' | 'pendientes' | 'aprobadas' | 'rechazadas'>('pendientes');

    useEffect(() => {
        if (!authLoading && profile?.role !== 'admin') {
            router.push('/');
        } else if (!authLoading) {
            fetchRenovaciones();
        }
    }, [authLoading, profile, router]);

    const fetchRenovaciones = async () => {
        try {
            setLoading(true);

            // Obtener renovaciones con datos del usuario
            const { data: renovacionesData, error: renovacionesError } = await supabase
                .from('renovaciones_matricula')
                .select('*')
                .order('created_at', { ascending: false });

            if (renovacionesError) throw renovacionesError;

            // Obtener información de usuarios
            const userIds = renovacionesData?.map((r: any) => r.user_id) || [];
            const { data: usersData, error: usersError } = await supabase
                .from('users')
                .select('id, email, renovacion_aprobada')
                .in('id', userIds);

            if (usersError) throw usersError;

            // Combinar datos
            const renovacionesConUsuario = renovacionesData?.map((renovacion: any) => {
                const user = usersData?.find((u: any) => u.id === renovacion.user_id);
                return {
                    ...renovacion,
                    user_email: user?.email,
                    aprobada: user?.renovacion_aprobada
                };
            }) || [];

            setRenovaciones(renovacionesConUsuario as any);

        } catch (error: any) {
            console.error('Error fetching renovaciones:', error);
            setToast({ message: 'Error al cargar renovaciones', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleAprobar = async (renovacion: Renovacion) => {
        if (!confirm(`¿Aprobar la renovación de ${renovacion.nombres_completos}?`)) return;

        setProcessing(true);
        try {
            const { error } = await supabase
                .from('users')
                .update({
                    renovacion_aprobada: true,
                    updated_at: new Date().toISOString()
                })
                .eq('id', renovacion.user_id);

            if (error) throw error;

            setToast({ message: 'Renovación aprobada exitosamente', type: 'success' });
            fetchRenovaciones();
            setShowModal(false);

        } catch (error: any) {
            console.error('Error:', error);
            setToast({ message: 'Error al aprobar renovación', type: 'error' });
        } finally {
            setProcessing(false);
        }
    };

    const handleRechazar = async (renovacion: Renovacion) => {
        if (!confirm(`¿Rechazar la renovación de ${renovacion.nombres_completos}?`)) return;

        setProcessing(true);
        try {
            const { error } = await supabase
                .from('users')
                .update({
                    renovacion_aprobada: false,
                    updated_at: new Date().toISOString()
                })
                .eq('id', renovacion.user_id);

            if (error) throw error;

            setToast({ message: 'Renovación rechazada', type: 'success' });
            fetchRenovaciones();
            setShowModal(false);

        } catch (error: any) {
            console.error('Error:', error);
            setToast({ message: 'Error al rechazar renovación', type: 'error' });
        } finally {
            setProcessing(false);
        }
    };

    const getStatusBadge = (aprobada: boolean | null) => {
        if (aprobada === true) {
            return <Badge variant="success">✅ Aprobada</Badge>;
        } else if (aprobada === false) {
            return <Badge variant="danger">❌ Rechazada</Badge>;
        } else {
            return <Badge variant="warning">⏳ Pendiente</Badge>;
        }
    };

    const filteredRenovaciones = renovaciones.filter(r => {
        if (filter === 'pendientes') return r.aprobada === null;
        if (filter === 'aprobadas') return r.aprobada === true;
        if (filter === 'rechazadas') return r.aprobada === false;
        return true;
    });



    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-primary hover:text-primary-dark flex items-center gap-2 mb-4 transition-colors"
                    >
                        <span>←</span> Volver al Panel de Admin
                    </button>
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                        📋 Renovaciones de Matrícula
                    </h1>
                    <p className="text-neutral-700 text-lg">
                        Aprueba o rechaza las solicitudes de renovación de matrícula
                    </p>
                </div>

                {/* Stats */}
                <div className="grid md:grid-cols-4 gap-4 mb-8">
                    <Card className="p-4 bg-blue-50 border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-700 mb-1">Total</p>
                                <p className="text-3xl font-bold text-blue-900">{renovaciones.length}</p>
                            </div>
                            <div className="text-3xl">📋</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-yellow-50 border-yellow-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-700 mb-1">Pendientes</p>
                                <p className="text-3xl font-bold text-yellow-900">
                                    {renovaciones.filter(r => r.aprobada === null).length}
                                </p>
                            </div>
                            <div className="text-3xl">⏳</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-green-50 border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-700 mb-1">Aprobadas</p>
                                <p className="text-3xl font-bold text-green-900">
                                    {renovaciones.filter(r => r.aprobada === true).length}
                                </p>
                            </div>
                            <div className="text-3xl">✅</div>
                        </div>
                    </Card>

                    <Card className="p-4 bg-red-50 border-red-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-red-700 mb-1">Rechazadas</p>
                                <p className="text-3xl font-bold text-red-900">
                                    {renovaciones.filter(r => r.aprobada === false).length}
                                </p>
                            </div>
                            <div className="text-3xl">❌</div>
                        </div>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="p-4 mb-6">
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setFilter('todas')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'todas'
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Todas ({renovaciones.length})
                        </button>
                        <button
                            onClick={() => setFilter('pendientes')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'pendientes'
                                ? 'bg-yellow-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Pendientes ({renovaciones.filter(r => r.aprobada === null).length})
                        </button>
                        <button
                            onClick={() => setFilter('aprobadas')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'aprobadas'
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Aprobadas ({renovaciones.filter(r => r.aprobada === true).length})
                        </button>
                        <button
                            onClick={() => setFilter('rechazadas')}
                            className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'rechazadas'
                                ? 'bg-red-500 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            Rechazadas ({renovaciones.filter(r => r.aprobada === false).length})
                        </button>
                    </div>
                </Card>

                {/* Lista de Renovaciones */}
                {filteredRenovaciones.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">📭</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            No hay renovaciones {filter !== 'todas' && filter}
                        </h3>
                        <p className="text-gray-600">
                            Las solicitudes aparecerán aquí cuando los alumnos renueven su matrícula
                        </p>
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredRenovaciones.map((renovacion) => (
                            <Card key={renovacion.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
                                {/* Header con Avatar y Estado */}
                                <div className="relative bg-gradient-to-br from-blue-500 to-blue-700 p-6 text-white">
                                    <div className="absolute top-4 right-4">
                                        {renovacion.aprobada === true && (
                                            <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                                                ✅ Aprobada
                                            </div>
                                        )}
                                        {renovacion.aprobada === false && (
                                            <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                                                ❌ Rechazada
                                            </div>
                                        )}
                                        {renovacion.aprobada === null && (
                                            <div className="bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                                                ⏳ Pendiente
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col items-center text-center">
                                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-4xl mb-3 shadow-lg">
                                            🎓
                                        </div>
                                        <h3 className="text-lg font-bold mb-1">
                                            {renovacion.nombres_completos}
                                        </h3>
                                        <p className="text-sm opacity-90 text-white">
                                            {renovacion.grado} - {renovacion.seccion}
                                        </p>
                                    </div>
                                </div>

                                {/* Información Principal */}
                                <div className="p-6 space-y-4">
                                    {/* Datos Personales */}
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-gray-500">📧</span>
                                            <span className="text-gray-700 truncate">{renovacion.user_email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-gray-500">🆔</span>
                                            <span className="text-gray-700">{renovacion.cedula}</span>
                                        </div>
                                    </div>

                                    {/* Información Académica */}
                                    <div className="border-t pt-3">
                                        <div className="bg-blue-50 rounded-lg p-3 mb-2">
                                            <p className="text-xs text-blue-700 mb-1">Año Escolar</p>
                                            <p className="text-sm font-bold text-blue-900">{renovacion.anio_escolar}</p>
                                        </div>
                                    </div>

                                    {/* Datos de Pago */}
                                    <div className="border-t pt-3">
                                        <p className="text-xs text-gray-500 mb-2">💰 Datos de Pago</p>
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center bg-green-50 rounded-lg p-2">
                                                <span className="text-xs text-green-700">Monto</span>
                                                <span className="text-lg font-bold text-green-900">${renovacion.monto_pago}</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="bg-gray-50 rounded-lg p-2">
                                                    <p className="text-xs text-gray-600">Método</p>
                                                    <p className="text-sm font-semibold text-gray-900 truncate">{renovacion.metodo_pago}</p>
                                                </div>
                                                <div className="bg-gray-50 rounded-lg p-2">
                                                    <p className="text-xs text-gray-600">Banco</p>
                                                    <p className="text-sm font-semibold text-gray-900 truncate">{renovacion.banco}</p>
                                                </div>
                                            </div>
                                            <div className="bg-gray-50 rounded-lg p-2">
                                                <p className="text-xs text-gray-600">Referencia</p>
                                                <p className="text-sm font-semibold text-gray-900 font-mono">{renovacion.referencia_pago}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Comprobante */}
                                    {renovacion.comprobante_pago_url && (
                                        <div className="border-t pt-3">
                                            <a
                                                href={renovacion.comprobante_pago_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-center gap-2 bg-blue-100 text-blue-700 rounded-lg p-2 text-sm font-medium hover:bg-blue-200 transition-colors"
                                            >
                                                📄 Ver Comprobante
                                            </a>
                                        </div>
                                    )}

                                    {/* Fecha de Solicitud */}
                                    <div className="text-xs text-gray-400 text-center pt-2 border-t">
                                        Solicitado el {new Date(renovacion.created_at).toLocaleDateString('es-ES', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric'
                                        })}
                                    </div>
                                </div>

                                {/* Botones de Acción */}
                                <div className="p-4 bg-gray-50 border-t space-y-2">
                                    <Button
                                        onClick={() => {
                                            setSelectedRenovacion(renovacion);
                                            setShowModal(true);
                                        }}
                                        variant="secondary"
                                        className="w-full"
                                        size="sm"
                                    >
                                        👁️ Ver Detalles Completos
                                    </Button>
                                    {renovacion.aprobada === null && (
                                        <div className="flex gap-2">
                                            <Button
                                                onClick={() => handleAprobar(renovacion)}
                                                className="flex-1 bg-green-600 hover:bg-green-700"
                                                size="sm"
                                                disabled={processing}
                                            >
                                                ✅ Aprobar
                                            </Button>
                                            <Button
                                                onClick={() => handleRechazar(renovacion)}
                                                className="flex-1 bg-red-600 hover:bg-red-700"
                                                size="sm"
                                                disabled={processing}
                                            >
                                                ❌ Rechazar
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Modal de Detalles */}
                {showModal && selectedRenovacion && (
                    <Modal isOpen={true} onClose={() => setShowModal(false)}>
                        <div className="p-6">
                            <h2 className="text-2xl font-bold text-neutral-900 mb-6">
                                📋 Detalles de Renovación
                            </h2>
                            <div className="space-y-6">
                                <div>
                                    <h3 className="font-bold text-lg mb-3">👤 Datos del Estudiante</h3>
                                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-600">Nombres Completos</p>
                                            <p className="font-semibold">{selectedRenovacion.nombres_completos}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Cédula</p>
                                            <p className="font-semibold">{selectedRenovacion.cedula}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Email</p>
                                            <p className="font-semibold">{selectedRenovacion.user_email}</p>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg mb-3">📚 Selección Académica</h3>
                                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-600">Grado</p>
                                            <p className="font-semibold">{selectedRenovacion.grado}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Sección</p>
                                            <p className="font-semibold">{selectedRenovacion.seccion}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Año Escolar</p>
                                            <p className="font-semibold">{selectedRenovacion.anio_escolar}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Datos de Pago */}
                                <div>
                                    <h3 className="font-bold text-lg mb-3">💰 Datos de Pago</h3>
                                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-600">Monto</p>
                                            <p className="font-semibold text-green-700 text-lg">${selectedRenovacion.monto_pago}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Método</p>
                                            <p className="font-semibold">{selectedRenovacion.metodo_pago}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Banco</p>
                                            <p className="font-semibold">{selectedRenovacion.banco}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Referencia</p>
                                            <p className="font-semibold">{selectedRenovacion.referencia_pago}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Fecha de Pago</p>
                                            <p className="font-semibold">{new Date(selectedRenovacion.fecha_pago).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Estado */}
                                <div>
                                    <h3 className="font-bold text-lg mb-3">📊 Estado</h3>
                                    {getStatusBadge(selectedRenovacion.aprobada ?? null)}
                                </div>

                                {/* Acciones */}
                                {selectedRenovacion.aprobada === null && (
                                    <div className="flex gap-3 pt-4 border-t">
                                        <Button
                                            onClick={() => handleAprobar(selectedRenovacion)}
                                            className="flex-1 bg-green-600 hover:bg-green-700"
                                            disabled={processing}
                                        >
                                            ✅ Aprobar Renovación
                                        </Button>
                                        <Button
                                            onClick={() => handleRechazar(selectedRenovacion)}
                                            className="flex-1 bg-red-600 hover:bg-red-700"
                                            disabled={processing}
                                        >
                                            ❌ Rechazar Renovación
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Modal>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
