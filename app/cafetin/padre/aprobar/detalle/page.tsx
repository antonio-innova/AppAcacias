'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface ItemPedido {
    id: string;
    producto: {
        nombre: string;
        precio: number;
    };
    cantidad: number;
    subtotal: number;
}

interface Pedido {
    id: string;
    estudiante: {
        nombres: string;
        apellidos: string;
    };
    fecha_pedido: string;
    total: number;
    metodo_pago: string;
    items: ItemPedido[];
}

export default function AprobarPedidoPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [pedido, setPedido] = useState<Pedido | null>(null);
    const [loading, setLoading] = useState(true);
    const [showPayModal, setShowPayModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [pagoForm, setPagoForm] = useState({
        banco: '',
        numero_telefono: '',
        fecha_pago: new Date().toISOString().split('T')[0],
        referencia: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            if (profile.role !== 'representante' && profile.role !== 'padre') {
                router.push('/');
                return;
            }
            fetchPedido();
        }
    }, [authLoading, profile]);

    const fetchPedido = async () => {
        try {
            setLoading(true);

            const { data: pedidoData, error: pedidoError } = await supabase
                .from('pedidos_cafetin')
                .select(`
                    id,
                    fecha_pedido,
                    total,
                    metodo_pago,
                    estudiante:users!pedidos_cafetin_estudiante_id_fkey(nombres, apellidos)
                `)
                .eq('id', params.id)
                .single();

            if (pedidoError) throw pedidoError;

            // Obtener items del pedido
            const { data: itemsData, error: itemsError } = await supabase
                .from('items_pedido')
                .select(`
                    id,
                    cantidad,
                    subtotal,
                    producto:productos_cafetin(nombre, precio)
                `)
                .eq('pedido_id', params.id);

            if (itemsError) throw itemsError;

            const items = (itemsData || []).map((item: any) => ({
                ...item,
                producto: Array.isArray(item.producto) ? item.producto[0] : item.producto
            }));

            const estudiante = Array.isArray(pedidoData.estudiante) ? pedidoData.estudiante[0] : pedidoData.estudiante;

            setPedido({
                ...pedidoData,
                estudiante: estudiante,
                items: items
            } as any);

        } catch (error: any) {
            console.error('Error fetching pedido:', error);
            setToast({ message: 'Error al cargar pedido', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleAprobar = () => {
        setShowPayModal(true);
    };

    const handleRechazar = async () => {
        if (!confirm('¿Estás seguro de rechazar este pedido?')) return;

        try {
            const { error } = await supabase
                .from('pedidos_cafetin')
                .update({
                    estado: 'cancelado',
                    aprobado_por_padre: false
                })
                .eq('id', params.id);

            if (error) throw error;

            setToast({ message: 'Pedido rechazado', type: 'success' });

            setTimeout(() => {
                router.push('/cafetin/padre/pedidos');
            }, 1500);

        } catch (error: any) {
            console.error('Error al rechazar pedido:', error);
            setToast({ message: 'Error al rechazar pedido', type: 'error' });
        }
    };

    const handleSubmitPago = async () => {
        // Validaciones
        if (!pagoForm.banco || !pagoForm.numero_telefono) {
            setToast({ message: 'Complete todos los campos requeridos', type: 'error' });
            return;
        }

        try {
            // Actualizar pedido
            const { error: updateError } = await supabase
                .from('pedidos_cafetin')
                .update({
                    estado: 'pendiente',
                    aprobado_por_padre: true,
                    banco_pago: pagoForm.banco,
                    telefono_pago: pagoForm.numero_telefono,
                    fecha_pago: pagoForm.fecha_pago,
                    referencia_pago: pagoForm.referencia
                })
                .eq('id', params.id);

            if (updateError) throw updateError;

            // Mostrar modal de éxito
            setShowPayModal(false);
            setShowSuccessModal(true);

        } catch (error: any) {
            console.error('Error al aprobar pedido:', error);
            setToast({ message: 'Error al aprobar pedido', type: 'error' });
        }
    };

    

    if (!pedido) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <div className="text-6xl mb-4">❌</div>
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">
                        Pedido no encontrado
                    </h3>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-8">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Aprobar Pedido</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Revisión de Pedido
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
                {/* Total */}
                <Card className="p-8 mb-6 text-center bg-gradient-to-r from-red-500 to-orange-500 text-white">
                    <p className="text-lg mb-2">Total a Pagar</p>
                    <p className="text-6xl font-bold">
                        ${pedido.total.toFixed(2)}
                    </p>
                </Card>

                {/* Información del Estudiante */}
                <Card className="p-6 mb-6">
                    <h3 className="font-bold text-neutral-900 mb-4 flex items-center gap-2">
                        <span className="text-xl">👤</span>
                        Información del Estudiante
                    </h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Nombre:</span>
                            <span className="font-semibold text-neutral-900">
                                {pedido.estudiante.nombres} {pedido.estudiante.apellidos}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Fecha del pedido:</span>
                            <span className="font-semibold text-neutral-900">
                                {new Date(pedido.fecha_pedido).toLocaleDateString('es-ES', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Items del Pedido */}
                <Card className="p-6 mb-6">
                    <h3 className="font-bold text-neutral-900 mb-4 flex items-center gap-2">
                        <span className="text-xl">🍽️</span>
                        Productos Solicitados
                    </h3>
                    <div className="space-y-3">
                        {pedido.items.map((item) => (
                            <div key={item.id} className="flex items-center justify-between py-3 border-b last:border-0">
                                <div className="flex items-center gap-3 flex-1">
                                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                        <span className="text-xl">🍔</span>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-neutral-900">
                                            {item.producto.nombre}
                                        </h4>
                                        <p className="text-sm text-gray-600">
                                            ${item.producto.precio.toFixed(2)} × {item.cantidad}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-lg font-bold text-neutral-900">
                                    ${item.subtotal.toFixed(2)}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Total */}
                    <div className="mt-4 pt-4 border-t-2 flex items-center justify-between">
                        <span className="text-lg font-bold text-neutral-900">Total:</span>
                        <span className="text-2xl font-bold text-red-500">
                            ${pedido.total.toFixed(2)}
                        </span>
                    </div>
                </Card>

                {/* Advertencia */}
                <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 mb-6">
                    <div className="flex items-start gap-3">
                        <span className="text-2xl">ℹ️</span>
                        <div className="text-sm text-blue-800">
                            <p className="font-semibold mb-1">Importante</p>
                            <p>Al aprobar este pedido, deberás registrar el pago móvil correspondiente. El pedido será enviado al cafetín para su preparación una vez aprobado.</p>
                        </div>
                    </div>
                </div>

                {/* Botones */}
                <div className="space-y-3">
                    <button
                        onClick={handleRechazar}
                        className="w-full py-4 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors"
                    >
                        Rechazar Pedido
                    </button>
                    <button
                        onClick={handleAprobar}
                        className="w-full py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition-colors"
                    >
                        Aprobar y Proceder al Pago
                    </button>
                </div>
            </div>

            {/* Modal: Registrar Pago */}
            {showPayModal && (
                <Modal isOpen={true} onClose={() => setShowPayModal(false)}>
                    <div className="p-6">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-neutral-900">
                                Registrar Pago Móvil
                            </h2>
                            <button
                                onClick={() => setShowPayModal(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Monto */}
                        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6 text-center">
                            <p className="text-sm text-gray-600 mb-1">Monto a Pagar</p>
                            <p className="text-4xl font-bold text-red-600">
                                ${pedido.total.toFixed(2)}
                            </p>
                        </div>

                        {/* Formulario */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Banco de Origen *
                                </label>
                                <select
                                    value={pagoForm.banco}
                                    onChange={(e) => setPagoForm({ ...pagoForm, banco: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                                >
                                    <option value="">Seleccione un banco</option>
                                    <option value="Banco de Venezuela">Banco de Venezuela</option>
                                    <option value="Banesco">Banesco</option>
                                    <option value="Mercantil">Mercantil</option>
                                    <option value="Provincial">Provincial</option>
                                    <option value="Banco Nacional">Banco Nacional</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Número de Teléfono *
                                </label>
                                <input
                                    type="tel"
                                    placeholder="0414-1234567"
                                    value={pagoForm.numero_telefono}
                                    onChange={(e) => setPagoForm({ ...pagoForm, numero_telefono: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Fecha del Pago
                                </label>
                                <input
                                    type="date"
                                    value={pagoForm.fecha_pago}
                                    onChange={(e) => setPagoForm({ ...pagoForm, fecha_pago: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                    Número de Referencia (Opcional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="123456789"
                                    value={pagoForm.referencia}
                                    onChange={(e) => setPagoForm({ ...pagoForm, referencia: e.target.value })}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Botones */}
                        <div className="mt-8 space-y-3">
                            <button
                                onClick={() => setShowPayModal(false)}
                                className="w-full py-3 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSubmitPago}
                                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
                            >
                                Confirmar Pago
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal: Pedido Enviado */}
            {showSuccessModal && (
                <Modal isOpen={true} onClose={() => { }}>
                    <div className="p-8 text-center">
                        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-neutral-900 mb-4">
                            ¡Pedido Enviado!
                        </h2>
                        <p className="text-gray-600 mb-8">
                            El pedido ha sido aprobado y enviado al cafetín. Puedes seguir el estado del pedido en la sección "Mis Pedidos".
                        </p>
                        <button
                            onClick={() => router.push('/cafetin/padre/pedidos')}
                            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition-colors"
                        >
                            Ver Mis Pedidos
                        </button>
                    </div>
                </Modal>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

