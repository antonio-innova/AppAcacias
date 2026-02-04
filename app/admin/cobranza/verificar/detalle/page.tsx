'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Pago {
    id: string;
    alumno: {
        nombres: string;
        apellidos: string;
        cedula: string;
    };
    deuda: {
        concepto: string;
        mensualidad: string;
    };
    numero_telefono: string;
    banco: string;
    fecha_pago: string;
    referencia: string;
    monto: number;
    estado_verificacion: string;
    fecha_verificacion?: string;
}

function VerificarPagoContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const pagoId = searchParams?.get('id') ?? null;
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [pago, setPago] = useState<Pago | null>(null);
    const [loading, setLoading] = useState(true);
    const [notasAdmin, setNotasAdmin] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin') {
                router.push('/');
                return;
            }
            if (pagoId) {
                fetchPago(pagoId);
            } else {
                setLoading(false);
            }
        }
    }, [authLoading, profile, pagoId]);

    const fetchPago = async (id: string) => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('pagos')
                .select(`
                    *,
                    alumno:users!pagos_alumno_id_fkey(nombres, apellidos, cedula),
                    deuda:deudas(concepto, mensualidad)
                `)
                .eq('id', id)
                .single();

            if (error) throw error;

            setPago(data);
            setNotasAdmin(data.notas_admin || '');

        } catch (error: any) {
            console.error('Error fetching pago:', error);
            setToast({ message: 'Error al cargar pago', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleVerificar = async (estado: 'aprobado' | 'rechazado') => {
        if (!pago || !pagoId) return;

        try {
            const { error } = await supabase
                .from('pagos')
                .update({
                    estado_verificacion: estado,
                    fecha_verificacion: new Date().toISOString(),
                    verificado_por: user?.id,
                    notas_admin: notasAdmin
                })
                .eq('id', pagoId);

            if (error) throw error;

            setToast({
                message: `Pago ${estado === 'aprobado' ? 'aprobado' : 'rechazado'} exitosamente`,
                type: 'success'
            });

            setTimeout(() => {
                router.push('/admin/cobranza');
            }, 1500);

        } catch (error: any) {
            console.error('Error al verificar pago:', error);
            setToast({ message: 'Error al verificar pago', type: 'error' });
        }
    };

    

    if (!pago) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-xl text-gray-600">Pago no encontrado</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Administrador</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Verificar Pago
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
                    {/* Nombre de Teléfono */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Número de Teléfono
                        </label>
                        <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl">
                            <p className="text-neutral-900 font-medium">{pago.numero_telefono}</p>
                        </div>
                    </div>

                    {/* Banco */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Banco
                        </label>
                        <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl">
                            <p className="text-neutral-900 font-medium">Banco de Venezuela</p>
                        </div>
                    </div>

                    {/* Fecha de Pago */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Fecha de Pago
                        </label>
                        <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl">
                            <p className="text-neutral-900 font-medium">
                                {new Date(pago.fecha_pago).toLocaleDateString('es-ES', {
                                    day: '2-digit',
                                    month: 'long',
                                    year: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>

                    {/* Referencia */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Número de Referencia
                        </label>
                        <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl">
                            <p className="text-neutral-900 font-medium">{pago.referencia || 'Sin referencia'}</p>
                        </div>
                    </div>

                    {/* Alumno */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Alumno
                        </label>
                        <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl">
                            <p className="text-neutral-900 font-medium">
                                {pago.alumno.nombres} {pago.alumno.apellidos}
                            </p>
                            <p className="text-sm text-gray-600">Cédula: {pago.alumno.cedula}</p>
                        </div>
                    </div>

                    {/* Concepto */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Concepto
                        </label>
                        <div className="px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl">
                            <p className="text-neutral-900 font-medium">
                                {pago.deuda.mensualidad || pago.deuda.concepto}
                            </p>
                        </div>
                    </div>

                    {/* Monto */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Monto
                        </label>
                        <div className="px-4 py-3 bg-green-50 border-2 border-green-200 rounded-xl">
                            <p className="text-2xl font-bold text-green-600">
                                ${pago.monto.toFixed(2)}
                            </p>
                        </div>
                    </div>

                    {/* Notas del Administrador */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Notas del Administrador (Opcional)
                        </label>
                        <textarea
                            placeholder="Agregar observaciones sobre este pago..."
                            value={notasAdmin}
                            onChange={(e) => setNotasAdmin(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none min-h-[100px]"
                        />
                    </div>

                    {/* Botones */}
                    {pago.estado_verificacion === 'pendiente' ? (
                        <div className="space-y-3">
                            <button
                                onClick={() => handleVerificar('rechazado')}
                                className="w-full py-3 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors"
                            >
                                Rechazar
                            </button>
                            <button
                                onClick={() => handleVerificar('aprobado')}
                                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
                            >
                                Aceptar
                            </button>
                        </div>
                    ) : (
                        <div className={`p-6 rounded-2xl text-center ${pago.estado_verificacion === 'aprobado'
                            ? 'bg-green-50 border-2 border-green-200'
                            : 'bg-red-50 border-2 border-red-200'
                            }`}>
                            <p className={`text-xl font-bold ${pago.estado_verificacion === 'aprobado'
                                ? 'text-green-600'
                                : 'text-red-600'
                                }`}>
                                Pago ya {pago.estado_verificacion === 'aprobado' ? 'aprobado' : 'rechazado'}
                            </p>
                            {pago.fecha_verificacion && (
                                <p className="text-sm text-gray-600 mt-2">
                                    Verificado el {new Date(pago.fecha_verificacion).toLocaleDateString()}
                                </p>
                            )}
                        </div>
                    )}
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default function VerificarPagoPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        }>
            <VerificarPagoContent />
        </Suspense>
    );
}

