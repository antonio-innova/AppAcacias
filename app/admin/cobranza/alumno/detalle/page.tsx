'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Alumno {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    email: string;
}

interface Pago {
    id: string;
    deuda: {
        concepto: string;
        mensualidad: string;
    };
    monto: number;
    fecha_pago: string;
    estado_verificacion: 'pendiente' | 'aprobado' | 'rechazado';
    banco: string;
    referencia: string;
}

function DetalleAlumnoContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const alumnoId = searchParams?.get('id') ?? null;
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [alumno, setAlumno] = useState<Alumno | null>(null);
    const [pagos, setPagos] = useState<Pago[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'admin') {
                router.push('/');
                return;
            }
            if (alumnoId) {
                fetchData(alumnoId);
            } else {
                setLoading(false);
            }
        }
    }, [authLoading, profile, alumnoId]);

    const fetchData = async (id: string) => {
        try {
            setLoading(true);

            // Obtener datos del alumno
            const { data: alumnoData, error: alumnoError } = await supabase
                .from('users')
                .select('*')
                .eq('id', id)
                .single();

            if (alumnoError) throw alumnoError;
            setAlumno(alumnoData);

            // Obtener historial de pagos
            const { data: pagosData, error: pagosError } = await supabase
                .from('pagos')
                .select(`
                    *,
                    deuda:deudas(concepto, mensualidad)
                `)
                .eq('alumno_id', id)
                .order('fecha_pago', { ascending: false });

            if (pagosError) throw pagosError;
            setPagos(pagosData || []);

        } catch (error: any) {
            console.error('Error fetching data:', error);
            setToast({ message: 'Error al cargar datos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getEstadoBadge = (estado: string) => {
        switch (estado) {
            case 'aprobado':
                return '✓ Aprobado';
            case 'rechazado':
                return '✗ Rechazado';
            case 'pendiente':
                return '⏱ Pendiente';
            default:
                return 'Sin estado';
        }
    };

    

    if (!alumno) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-xl text-gray-600">Alumno no encontrado</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">{alumno.nombres} {alumno.apellidos}</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Detalle de Pago
                        </h1>
                    </div>
                    <button
                        onClick={() => router.back()}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Monto Grande */}
                <div className="text-center mb-6">
                    <p className="text-sm text-gray-600 mb-2">Pago de mensualidad efectuado</p>
                    <div className="text-6xl font-bold text-green-600 mb-2">
                        ${pagos.length > 0 ? pagos[0].monto.toFixed(2) : '0.00'}
                    </div>
                    <Badge variant="success">✓ Aprobado</Badge>
                </div>

                {/* Información del Estudiante */}
                <Card className="p-6 mb-6">
                    <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase">
                        Información del Estudiante
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Nombre completo:</span>
                            <span className="font-semibold text-neutral-900">
                                {alumno.nombres} {alumno.apellidos}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Representante:</span>
                            <span className="font-semibold text-neutral-900">Carlos Pérez</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Cédula:</span>
                            <span className="font-semibold text-neutral-900">{alumno.cedula}</span>
                        </div>
                    </div>
                </Card>

                {/* Historial de Pagos */}
                <div className="mb-6">
                    <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase">
                        Detalles de la Transacción
                    </h3>

                    {pagos.length === 0 ? (
                        <Card className="p-12 text-center">
                            <div className="text-6xl mb-4">📭</div>
                            <h3 className="text-xl font-bold text-neutral-900 mb-2">
                                Sin pagos registrados
                            </h3>
                            <p className="text-gray-600">
                                Este alumno aún no ha realizado pagos
                            </p>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {pagos.map((pago) => (
                                <Link key={pago.id} href={`/admin/cobranza/verificar/detalle?id=${pago.id}`}>
                                    <Card className="p-5 hover:shadow-lg transition-all cursor-pointer">
                                        <div className="flex items-center gap-3">
                                            {/* Icon */}
                                            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center flex-shrink-0">
                                                <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-bold text-neutral-900">
                                                        Ref: {pago.referencia || 'N/A'}
                                                    </h4>
                                                    <Badge variant={
                                                        pago.estado_verificacion === 'aprobado' ? 'success' :
                                                            pago.estado_verificacion === 'rechazado' ? 'danger' :
                                                                'warning'
                                                    }>
                                                        {getEstadoBadge(pago.estado_verificacion)}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    {new Date(pago.fecha_pago).toLocaleDateString('es-ES', {
                                                        day: '2-digit',
                                                        month: 'long',
                                                        year: 'numeric'
                                                    })} · {pago.deuda.mensualidad || pago.deuda.concepto}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {pago.banco}
                                                </p>
                                            </div>

                                            {/* Monto */}
                                            <div className="text-right flex-shrink-0">
                                                <p className="text-xl font-bold text-neutral-900">
                                                    ${pago.monto.toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Botón Compartir Recibo */}
                <button
                    onClick={() => setToast({ message: 'Funcionalidad próximamente', type: 'success' })}
                    className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                    Compartir Recibo
                </button>
            </div>

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/admin')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs">Home</span>
                    </button>
                    <button
                        onClick={() => router.push('/admin/cobranza')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                        </svg>
                        <span className="text-xs font-semibold">Cobranza</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                        <span className="text-xs">Informes</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-xs">Más</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default function DetalleAlumnoPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        }>
            <DetalleAlumnoContent />
        </Suspense>
    );
}

