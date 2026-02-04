'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { IconCheckCircle, IconX } from '@/components/ui/icons';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Pago {
    id: string;
    deuda_id: string;
    usuario_id: string;
    monto: number;
    metodo_pago: string;
    banco: string;
    numero_telefono: string;
    numero_referencia: string;
    fecha_pago: string;
    estado: string;
    deuda: {
        descripcion: string;
        estudiante_id: string;
    };
    estudiante: {
        full_name: string;
        email: string;
    };
}

export default function VerificarPagosPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [pagos, setPagos] = useState<Pago[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagoSeleccionado, setPagoSeleccionado] = useState<Pago | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [observaciones, setObservaciones] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPagos();
        }
    }, [authLoading, profile]);

    const fetchPagos = async () => {
        try {
            setLoading(true);

            // Obtener pagos pendientes de verificación
            const { data: pagosRaw, error } = await supabase
                .from('pagos')
                .select('*')
                .eq('estado', 'verificando')
                .order('fecha_pago', { ascending: true });

            if (error) throw error;

            // Obtener deudas relacionadas
            const deudaIds = Array.from(new Set((pagosRaw || []).map((p: any) => p.deuda_id)));
            const { data: deudas } = await supabase
                .from('deudas')
                .select('id, descripcion, estudiante_id')
                .in('id', deudaIds);

            const deudasMap = new Map(deudas?.map((d: any) => [d.id, d]) || []);

            // Obtener estudiantes
            const estudianteIds = Array.from(new Set(deudas?.map((d: any) => d.estudiante_id) || []));
            const { data: estudiantes } = await supabase
                .from('profiles')
                .select('id, full_name, email')
                .in('id', estudianteIds);

            const estudiantesMap = new Map(estudiantes?.map((e: any) => [e.id, e]) || []);

            const pagosMapped = (pagosRaw || []).map((p: any) => {
                const deuda: any = deudasMap.get(p.deuda_id);
                return {
                    ...p,
                    deuda: deuda || { descripcion: 'Deuda desconocida', estudiante_id: '' },
                    estudiante: estudiantesMap.get(deuda?.estudiante_id || '') || { full_name: 'Estudiante desconocido', email: '' }
                };
            });

            setPagos(pagosMapped);

        } catch (error: any) {
            console.error('Error fetching pagos:', error);
            setToast({ message: 'Error al cargar pagos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const abrirModal = (pago: Pago) => {
        setPagoSeleccionado(pago);
        setShowModal(true);
        setObservaciones('');
    };

    const verificarPago = async (aprobar: boolean) => {
        if (!pagoSeleccionado) return;

        try {
            const { error } = await supabase
                .from('pagos')
                .update({
                    estado: aprobar ? 'pagado' : 'rechazado',
                    verificado_por: user?.id,
                    fecha_verificacion: new Date().toISOString(),
                    observaciones: observaciones || null
                })
                .eq('id', pagoSeleccionado.id);

            if (error) throw error;

            // Si se aprueba, actualizar estado de la deuda
            if (aprobar) {
                await supabase
                    .from('deudas')
                    .update({ estado: 'pagado' })
                    .eq('id', pagoSeleccionado.deuda_id);
            }

            setToast({
                message: aprobar ? 'Pago aprobado exitosamente' : 'Pago rechazado',
                type: 'success'
            });

            setShowModal(false);
            setPagoSeleccionado(null);
            fetchPagos();

        } catch (error: any) {
            console.error('Error verifying payment:', error);
            setToast({ message: 'Error al procesar pago', type: 'error' });
        }
    };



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
                            Verificar Pagos
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {pagos.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="flex justify-center mb-4">
                            <IconCheckCircle className="w-16 h-16 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">No hay pagos pendientes</h3>
                        <p className="text-gray-600">Todos los pagos han sido verificados</p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {pagos.map((pago) => (
                            <Card key={pago.id} className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg text-gray-900 mb-1">
                                            {pago.estudiante.full_name}
                                        </h3>
                                        <p className="text-sm text-gray-600">{pago.estudiante.email}</p>
                                        <p className="text-sm text-gray-700 mt-2">{pago.deuda.descripcion}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-3xl font-bold text-yellow-600">
                                            ${pago.monto.toFixed(2)}
                                        </p>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 bg-yellow-100 text-yellow-700">
                                            VERIFICANDO
                                        </span>
                                    </div>
                                </div>

                                <div className="border-t pt-4 mb-4">
                                    <h4 className="font-semibold text-gray-700 mb-3">Detalles de la Transacción</h4>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-600">Método de Pago</p>
                                            <p className="font-semibold">
                                                {pago.metodo_pago === 'pago_movil' ? 'Pago Móvil' : 'Transferencia'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Banco</p>
                                            <p className="font-semibold">{pago.banco}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Teléfono</p>
                                            <p className="font-semibold">{pago.numero_telefono}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600">Referencia</p>
                                            <p className="font-semibold font-mono">{pago.numero_referencia}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-gray-600">Fecha de Pago</p>
                                            <p className="font-semibold">
                                                {new Date(pago.fecha_pago).toLocaleString('es-ES', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => abrirModal(pago)}
                                    className="w-full py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-xl transition-colors"
                                >
                                    Verificar Pago
                                </button>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal de Verificación */}
            {showModal && pagoSeleccionado && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-lg w-full p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Verificar Pago</h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-600 hover:text-gray-900 p-1"
                            >
                                <IconX className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-6 rounded-xl mb-6">
                            <p className="text-sm text-gray-600 mb-1">Estudiante</p>
                            <p className="font-bold text-lg text-gray-900 mb-3">
                                {pagoSeleccionado.estudiante.full_name}
                            </p>
                            <p className="text-sm text-gray-600 mb-1">Monto</p>
                            <p className="text-4xl font-bold text-neutral-900">
                                ${pagoSeleccionado.monto.toFixed(2)}
                            </p>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Observaciones (opcional)
                            </label>
                            <textarea
                                value={observaciones}
                                onChange={(e) => setObservaciones(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-yellow-500"
                                rows={3}
                                placeholder="Añade algún comentario sobre esta verificación..."
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => verificarPago(false)}
                                className="flex-1 py-4 border-2 border-red-500 text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors"
                            >
                                Rechazar
                            </button>
                            <button
                                onClick={() => verificarPago(true)}
                                className="flex-1 py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl transition-colors"
                            >
                                Aceptar
                            </button>
                        </div>
                    </Card>
                </div>
            )}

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

