'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Producto {
    id: string;
    nombre: string;
    descripcion: string;
    precio: number;
    categoria: string;
    imagen_url?: string | null;
}

interface ItemCarrito {
    producto: Producto;
    cantidad: number;
}

export default function CarritoPage() {
    const { user, loading: authLoading } = useRequireAuth();
    const router = useRouter();
    const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
    const [showPagoModal, setShowPagoModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [pagoForm, setPagoForm] = useState({
        metodo_pago: 'pago_movil',
        banco: '',
        telefono: '',
        referencia: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        loadCarritoFromLocalStorage();
    }, []);

    const loadCarritoFromLocalStorage = () => {
        const carritoGuardado = localStorage.getItem('carrito_cafetin');
        if (carritoGuardado) {
            setCarrito(JSON.parse(carritoGuardado));
        }
    };

    const aumentarCantidad = (productoId: string) => {
        const nuevoCarrito = carrito.map(item =>
            item.producto.id === productoId
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
        );
        setCarrito(nuevoCarrito);
        localStorage.setItem('carrito_cafetin', JSON.stringify(nuevoCarrito));
    };

    const disminuirCantidad = (productoId: string) => {
        const item = carrito.find(i => i.producto.id === productoId);
        if (item && item.cantidad > 1) {
            const nuevoCarrito = carrito.map(i =>
                i.producto.id === productoId
                    ? { ...i, cantidad: i.cantidad - 1 }
                    : i
            );
            setCarrito(nuevoCarrito);
            localStorage.setItem('carrito_cafetin', JSON.stringify(nuevoCarrito));
        } else {
            const nuevoCarrito = carrito.filter(i => i.producto.id !== productoId);
            setCarrito(nuevoCarrito);
            localStorage.setItem('carrito_cafetin', JSON.stringify(nuevoCarrito));
        }
    };

    const handleProcederPago = () => {
        if (carrito.length === 0) {
            setToast({ message: 'El carrito está vacío', type: 'error' });
            return;
        }
        setShowPagoModal(true);
    };

    const handleSubmitPago = async () => {
        // Validaciones
        if (pagoForm.metodo_pago === 'pago_movil') {
            if (!pagoForm.banco || !pagoForm.telefono) {
                setToast({ message: 'Complete todos los campos', type: 'error' });
                return;
            }
        }

        try {
            const total = carrito.reduce((sum, item) => sum + (item.producto.precio * item.cantidad), 0);

            // Preparar items en formato JSON (la tabla cafetin_pedidos guarda items como jsonb)
            const itemsJson = carrito.map(item => ({
                item_id: item.producto.id,
                quantity: item.cantidad,
                price: item.producto.precio
            }));

            // Crear pedido en tabla real: cafetin_pedidos
            const { error: pedidoError } = await supabase
                .from('cafetin_pedidos')
                .insert({
                    user_id: user?.id,
                    total: total,
                    status: 'pendiente',
                    items: itemsJson
                });

            if (pedidoError) throw pedidoError;

            // Limpiar carrito
            setCarrito([]);
            localStorage.removeItem('carrito_cafetin');

            // Mostrar modal de éxito
            setShowPagoModal(false);
            setShowSuccessModal(true);

        } catch (error: any) {
            console.error('Error al crear pedido:', error);
            setToast({ message: 'Error al procesar el pedido', type: 'error' });
        }
    };

    const total = carrito.reduce((sum, item) => sum + (item.producto.precio * item.cantidad), 0);
    const subtotal = total;

    

    return (
        <div className="min-h-screen bg-gray-50 pb-32">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Cafetería</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Mi Carrito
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
                {carrito.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">🛒</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            Carrito vacío
                        </h3>
                        <p className="text-gray-600 mb-6">
                            Agrega productos del menú para empezar
                        </p>
                        <button
                            onClick={() => router.push('/cafetin')}
                            className="bg-red-500 hover:bg-red-600 text-white font-bold px-8 py-3 rounded-xl transition-colors"
                        >
                            Ver Menú
                        </button>
                    </Card>
                ) : (
                    <>
                        {/* Items del Carrito */}
                        <div className="space-y-3 mb-6">
                            {carrito.map((item) => (
                                <Card key={item.producto.id} className="p-5">
                                    <div className="flex items-start gap-4">
                                        {/* Imagen circular */}
                                        <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-200 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden">
                                            {item.producto.imagen_url ? (
                                                <img
                                                    src={item.producto.imagen_url}
                                                    alt={item.producto.nombre}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <span className="text-2xl">🍔</span>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-neutral-900 text-lg mb-1">
                                                {item.producto.nombre}
                                            </h3>
                                            <p className="text-sm text-gray-600 mb-3">
                                                ${item.producto.precio.toFixed(2)} c/u
                                            </p>

                                            {/* Controles */}
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => disminuirCantidad(item.producto.id)}
                                                    className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center justify-center text-xl font-bold transition-colors"
                                                >
                                                    -
                                                </button>
                                                <span className="text-lg font-bold text-neutral-900 min-w-[2rem] text-center">
                                                    {item.cantidad}
                                                </span>
                                                <button
                                                    onClick={() => aumentarCantidad(item.producto.id)}
                                                    className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center justify-center text-xl font-bold transition-colors"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        {/* Precio total del item */}
                                        <div className="text-right flex-shrink-0">
                                            <p className="text-2xl font-bold text-neutral-900">
                                                ${(item.producto.precio * item.cantidad).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        {/* Resumen */}
                        <Card className="p-6 mb-6">
                            <div className="space-y-3">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal:</span>
                                    <span className="font-semibold">${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="border-t pt-3 flex justify-between">
                                    <span className="text-xl font-bold text-neutral-900">Total:</span>
                                    <span className="text-3xl font-bold text-neutral-900">${total.toFixed(2)}</span>
                                </div>
                            </div>
                        </Card>

                        {/* Botón Proceder al Pago */}
                        <button
                            onClick={handleProcederPago}
                            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-2xl transition-colors"
                        >
                            Proceder al Pago
                        </button>
                    </>
                )}
            </div>

            {/* Modal: Registrar Pago */}
            {showPagoModal && (
                <Modal isOpen={true} onClose={() => setShowPagoModal(false)}>
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-neutral-900">
                                Registrar Pago Móvil
                            </h2>
                            <button
                                onClick={() => setShowPagoModal(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Banco */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                Nombre del Banco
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
                            </select>
                        </div>

                        {/* Teléfono */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                Teléfono Emisor
                            </label>
                            <input
                                type="tel"
                                placeholder="0414-1234567"
                                value={pagoForm.telefono}
                                onChange={(e) => setPagoForm({ ...pagoForm, telefono: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            />
                        </div>

                        {/* Fecha */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                Fecha de Pago
                            </label>
                            <input
                                type="date"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            />
                        </div>

                        {/* Referencia */}
                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-neutral-900 mb-2">
                                Número de Referencia (Opcional)
                            </label>
                            <input
                                type="text"
                                placeholder="Ingrese el número de referencia"
                                value={pagoForm.referencia}
                                onChange={(e) => setPagoForm({ ...pagoForm, referencia: e.target.value })}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            />
                        </div>

                        {/* Botones */}
                        <div className="space-y-3">
                            <button
                                onClick={() => setShowPagoModal(false)}
                                className="w-full py-3 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSubmitPago}
                                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
                            >
                                Pagar
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal: Pedido Enviado */}
            {showSuccessModal && (
                <Modal isOpen={true} onClose={() => setShowSuccessModal(false)}>
                    <div className="p-8 text-center">
                        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-12 h-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-3xl font-bold text-neutral-900 mb-4">
                            ¡Pedido Enviado!
                        </h2>
                        <p className="text-gray-600 mb-2">
                            Hemos recibido tu orden. Recuerda que cuando confirmes tu pago será entregada la compra.
                        </p>
                        <p className="text-sm text-gray-500 mb-8">
                            verifica tu correo electrónico para detalles adicionales
                        </p>
                        <button
                            onClick={() => {
                                setShowSuccessModal(false);
                                router.push('/cafetin/mis-pedidos');
                            }}
                            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-colors"
                        >
                            Seguir comprando
                        </button>
                    </div>
                </Modal>
            )}

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs">Home</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span className="text-xs">Cafetín</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/carrito')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z" />
                        </svg>
                        <span className="text-xs font-semibold">Carrito</span>
                    </button>
                    <button
                        onClick={() => router.push('/cafetin/mis-pedidos')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs">Pedidos</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

