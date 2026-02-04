'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { IconClipboardList, IconClock, IconCheckCircle, IconX } from '@/components/ui/icons';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Deuda {
    id: string;
    descripcion: string;
    monto: number;
    tipo: string;
    fecha_vencimiento: string;
    estado: string;
    created_at: string;
}

export default function CobranzaPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth();
    const [deudas, setDeudas] = useState<Deuda[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [showPagoModal, setShowPagoModal] = useState(false);
    const [deudaSeleccionada, setDeudaSeleccionada] = useState<Deuda | null>(null);
    const [pagoForm, setPagoForm] = useState({
        metodo_pago: 'pago_movil',
        banco: '',
        telefono: '',
        referencia: ''
    });
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    useEffect(() => {
        if (!authLoading && user) {
            fetchDeudas();
        }
    }, [authLoading, user]);

    const fetchDeudas = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('deudas')
                .select('*')
                .or(`estudiante_id.eq.${user?.id},representante_id.eq.${user?.id}`)
                .order('fecha_vencimiento', { ascending: true });

            if (error) throw error;
            setDeudas(data || []);

        } catch (error: any) {
            console.error('Error fetching deudas:', error);
            setToast({ message: 'Error al cargar deudas', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const abrirModalPago = (deuda: Deuda) => {
        setDeudaSeleccionada(deuda);
        setShowPagoModal(true);
        setPagoForm({
            metodo_pago: 'pago_movil',
            banco: '',
            telefono: '',
            referencia: ''
        });
    };

    const registrarPago = async () => {
        if (!pagoForm.banco || !pagoForm.telefono || !pagoForm.referencia) {
            setToast({ message: 'Completa todos los campos', type: 'error' });
            return;
        }

        if (!deudaSeleccionada) return;

        try {
            const { error } = await supabase
                .from('pagos')
                .insert({
                    deuda_id: deudaSeleccionada.id,
                    usuario_id: user?.id,
                    monto: deudaSeleccionada.monto,
                    metodo_pago: pagoForm.metodo_pago,
                    banco: pagoForm.banco,
                    numero_telefono: pagoForm.telefono,
                    numero_referencia: pagoForm.referencia,
                    estado: 'verificando'
                });

            if (error) throw error;

            setShowPagoModal(false);
            setShowSuccessModal(true);
            fetchDeudas();

        } catch (error: any) {
            console.error('Error registering payment:', error);
            setToast({ message: 'Error al registrar pago', type: 'error' });
        }
    };

    const getEstadoColor = (estado: string) => {
        const colors: { [key: string]: string } = {
            'pendiente': 'bg-red-100 text-red-700',
            'pagado': 'bg-green-100 text-green-700',
            'vencido': 'bg-gray-100 text-gray-700',
            'verificando': 'bg-yellow-100 text-yellow-700'
        };
        return colors[estado] || 'bg-gray-100 text-gray-700';
    };

    const getTipoLabel = (tipo: string) => {
        const labels: { [key: string]: string } = {
            'mensualidad': 'Mensualidad',
            'inscripcion': 'Inscripción',
            'actividad': 'Actividad',
            'otro': 'Otro'
        };
        return labels[tipo] || tipo;
    };

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Pagos</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Deudas del Estudiante
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-4 sm:p-6">
                {deudas.length === 0 ? (
                    <div className="flex justify-center w-full">
                        <Card className="p-8 sm:p-12 text-center w-full max-w-md">
                        <div className="flex justify-center mb-4">
                            <LottieAnimation path="/celebrate.json" className="w-24 h-24 sm:w-28 sm:h-28 min-h-[96px]" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Sin Deudas Pendientes</h3>
                        <p className="text-gray-600 mb-6">Estás al día con tus pagos</p>
                        <div className="flex justify-center">
                            <button
                                onClick={() => router.push('/cobranza/historial')}
                                className="inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-8 sm:py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors text-sm sm:text-base"
                            >
                                <IconClipboardList className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                                Ver Historial de Pagos
                            </button>
                        </div>
                        </Card>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {deudas.map((deuda, index) => (
                            <Card key={deuda.id} className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900 mb-1">
                                            {getTipoLabel(deuda.tipo)} {index + 1}
                                        </h3>
                                        <p className="text-sm text-gray-600">{deuda.descripcion}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Fecha de Pago: {new Date(deuda.fecha_vencimiento).toLocaleDateString('es-ES', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-neutral-900">
                                            ${deuda.monto.toFixed(2)}
                                        </p>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${getEstadoColor(deuda.estado)}`}>
                                            {deuda.estado.toUpperCase()}
                                        </span>
                                    </div>
                                </div>

                                {deuda.estado === 'pendiente' && (
                                    <button
                                        onClick={() => abrirModalPago(deuda)}
                                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
                                    >
                                        Pagar
                                    </button>
                                )}

                                {deuda.estado === 'verificando' && (
                                    <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4">
                                        <p className="text-sm text-yellow-800 text-center inline-flex items-center justify-center gap-2">
                                            <IconClock className="w-5 h-5 flex-shrink-0" />
                                            Pago en proceso de verificación
                                        </p>
                                    </div>
                                )}

                                {deuda.estado === 'pagado' && (
                                    <div className="bg-green-50 border border-green-300 rounded-xl p-4">
                                        <p className="text-sm text-green-800 text-center inline-flex items-center justify-center gap-2">
                                            <IconCheckCircle className="w-5 h-5 flex-shrink-0" />
                                            Pago Realizado
                                        </p>
                                    </div>
                                )}
                            </Card>
                        ))}
                    </div>
                )}

                {/* Botón Historial (cuando hay deudas) */}
                {deudas.length > 0 && (
                    <div className="flex justify-center w-full mt-6">
                        <Card className="p-4 flex justify-center w-full max-w-md">
                        <button
                            onClick={() => router.push('/cobranza/historial')}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-8 sm:py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors text-sm sm:text-base"
                        >
                            <IconClipboardList className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0" />
                            Ver Historial de Pagos
                        </button>
                        </Card>
                    </div>
                )}
            </div>

            {/* Modal de Pago */}
            {showPagoModal && deudaSeleccionada && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Registrar Pago</h2>
                            <button
                                onClick={() => setShowPagoModal(false)}
                                className="text-gray-600 hover:text-gray-900 p-1"
                            >
                                <IconX className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="bg-gradient-to-br from-red-50 to-orange-50 p-6 rounded-xl mb-6">
                            <p className="text-sm text-gray-600 mb-2">Monto a Pagar</p>
                            <p className="text-4xl font-bold text-neutral-900">
                                ${deudaSeleccionada.monto.toFixed(2)}
                            </p>
                            <p className="text-sm text-gray-600 mt-2">{deudaSeleccionada.descripcion}</p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Método de Pago
                                </label>
                                <select
                                    value={pagoForm.metodo_pago}
                                    onChange={(e) => setPagoForm({ ...pagoForm, metodo_pago: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                >
                                    <option value="pago_movil">Pago Móvil</option>
                                    <option value="transferencia">Transferencia Bancaria</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Banco de Origen
                                </label>
                                <input
                                    type="text"
                                    value={pagoForm.banco}
                                    onChange={(e) => setPagoForm({ ...pagoForm, banco: e.target.value })}
                                    placeholder="Ej: Banco Mercantil"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Número de Teléfono
                                </label>
                                <input
                                    type="tel"
                                    value={pagoForm.telefono}
                                    onChange={(e) => setPagoForm({ ...pagoForm, telefono: e.target.value })}
                                    placeholder="Ej: 04121234567"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Número de Referencia
                                </label>
                                <input
                                    type="text"
                                    value={pagoForm.referencia}
                                    onChange={(e) => setPagoForm({ ...pagoForm, referencia: e.target.value })}
                                    placeholder="Ej: 0012345678"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setShowPagoModal(false)}
                                    className="flex-1 py-3 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={registrarPago}
                                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
                                >
                                    Pagar
                                </button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {/* Modal de Éxito */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-md w-full p-8 text-center">
                        <div className="w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg className="w-12 h-12 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Pago Exitoso!</h2>
                        <p className="text-gray-600 mb-6">
                            Tu pago ha sido registrado y está en proceso de verificación. Te notificaremos cuando sea aprobado.
                        </p>
                        <button
                            onClick={() => {
                                setShowSuccessModal(false);
                                setDeudaSeleccionada(null);
                            }}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
                        >
                            Entendido
                        </button>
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
