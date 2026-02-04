'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

interface Producto {
    id: string;
    nombre: string;
    precio: number;
    imagen?: string;
    talla?: string;
    color?: string;
}

interface ItemCarrito {
    producto: Producto;
    cantidad: number;
}

export default function CarritoCompraBienesPage() {
    const router = useRouter();
    const { user, loading: authLoading } = useRequireAuth();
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
        if (!authLoading) {
            cargarCarrito();
        }
    }, [authLoading]);

    const cargarCarrito = () => {
        const carritoGuardado = localStorage.getItem('carrito_bienes');
        if (carritoGuardado) {
            try {
                setCarrito(JSON.parse(carritoGuardado));
            } catch (error) {
                console.error('Error parsing carrito:', error);
            }
        }
    };

    const actualizarCantidad = (productoId: string, delta: number) => {
        const nuevoCarrito = carrito.map(item => {
            if (item.producto.id === productoId) {
                const nuevaCantidad = Math.max(1, item.cantidad + delta);
                return { ...item, cantidad: nuevaCantidad };
            }
            return item;
        });
        setCarrito(nuevoCarrito);
        localStorage.setItem('carrito_bienes', JSON.stringify(nuevoCarrito));
    };

    const eliminarDelCarrito = (productoId: string) => {
        const nuevoCarrito = carrito.filter(item => item.producto.id !== productoId);
        setCarrito(nuevoCarrito);
        localStorage.setItem('carrito_bienes', JSON.stringify(nuevoCarrito));
        setToast({ message: 'Producto eliminado', type: 'success' });
    };

    const procesarPago = async () => {
        if (!pagoForm.banco || !pagoForm.telefono || !pagoForm.referencia) {
            setToast({ message: 'Completa todos los campos de pago', type: 'error' });
            return;
        }

        if (carrito.length === 0) {
            setToast({ message: 'El carrito está vacío', type: 'error' });
            return;
        }

        try {
            const total = carrito.reduce((sum, item) => sum + (item.producto.precio * item.cantidad), 0);

            // Crear pedido
            const { data: pedido, error: pedidoError } = await supabase
                .from('bienes_pedidos')
                .insert({
                    user_id: user?.id,
                    total: total,
                    status: 'pendiente',
                    items: carrito.map(item => ({
                        item_id: item.producto.id,
                        quantity: item.cantidad,
                        price: item.producto.precio,
                        talla: item.producto.talla,
                        color: item.producto.color
                    })),
                    metodo_pago: pagoForm.metodo_pago,
                    banco: pagoForm.banco,
                    telefono_pago: pagoForm.telefono,
                    referencia_pago: pagoForm.referencia,
                    aprobado_por_padre: false
                })
                .select()
                .single();

            if (pedidoError) throw pedidoError;

            // Limpiar carrito
            setCarrito([]);
            localStorage.removeItem('carrito_bienes');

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
                        <h2 className="text-sm text-gray-600 mb-1">Compra de Bienes</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Mi Carrito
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

            <div className="max-w-7xl mx-auto p-6">
                {carrito.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">🛒</div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Carrito Vacío</h3>
                        <p className="text-gray-600 mb-6">Agrega productos para comenzar</p>
                        <button
                            onClick={() => router.push('/compra-bienes')}
                            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition-colors"
                        >
                            Ver Productos
                        </button>
                    </Card>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Lista de productos */}
                        <div className="lg:col-span-2 space-y-4">
                            {carrito.map((item) => (
                                <Card key={item.producto.id} className="p-4">
                                    <div className="flex gap-4">
                                        {item.producto.imagen && (
                                            <div className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                                <img
                                                    src={item.producto.imagen}
                                                    alt={item.producto.nombre}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        )}
                                        <div className="flex-1">
                                            <h3 className="font-bold text-lg text-gray-900 mb-1">
                                                {item.producto.nombre}
                                            </h3>
                                            <div className="flex gap-2 mb-2">
                                                {item.producto.talla && (
                                                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                        Talla: {item.producto.talla}
                                                    </span>
                                                )}
                                                {item.producto.color && (
                                                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                                        {item.producto.color}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-purple-600 font-bold mb-3">
                                                ${item.producto.precio.toFixed(2)} c/u
                                            </p>
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => actualizarCantidad(item.producto.id, -1)}
                                                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold"
                                                    >
                                                        -
                                                    </button>
                                                    <span className="w-12 text-center font-bold">{item.cantidad}</span>
                                                    <button
                                                        onClick={() => actualizarCantidad(item.producto.id, 1)}
                                                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg font-bold"
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => eliminarDelCarrito(item.producto.id)}
                                                    className="text-red-500 hover:text-red-600 text-sm font-semibold"
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-xl text-gray-900">
                                                ${(item.producto.precio * item.cantidad).toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        {/* Resumen */}
                        <div>
                            <Card className="p-6 sticky top-24">
                                <h3 className="font-bold text-lg mb-4">Resumen del Pedido</h3>
                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span className="font-semibold">${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t pt-3 flex justify-between text-lg font-bold">
                                        <span>Total</span>
                                        <span className="text-purple-600">${total.toFixed(2)}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowPagoModal(true)}
                                    className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors shadow-lg"
                                >
                                    Proceder al Pago
                                </button>
                            </Card>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal de Pago */}
            {showPagoModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Datos de Pago</h2>
                            <button
                                onClick={() => setShowPagoModal(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Método de Pago
                                </label>
                                <select
                                    value={pagoForm.metodo_pago}
                                    onChange={(e) => setPagoForm({ ...pagoForm, metodo_pago: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="pago_movil">Pago Móvil</option>
                                    <option value="transferencia">Transferencia</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Banco
                                </label>
                                <input
                                    type="text"
                                    value={pagoForm.banco}
                                    onChange={(e) => setPagoForm({ ...pagoForm, banco: e.target.value })}
                                    placeholder="Ej: Banco Mercantil"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Teléfono
                                </label>
                                <input
                                    type="tel"
                                    value={pagoForm.telefono}
                                    onChange={(e) => setPagoForm({ ...pagoForm, telefono: e.target.value })}
                                    placeholder="Ej: 04121234567"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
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
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                                />
                            </div>

                            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
                                <p className="text-sm text-gray-700 mb-2">
                                    <strong>Total a pagar:</strong> ${total.toFixed(2)}
                                </p>
                                <p className="text-xs text-gray-600">
                                    Asegúrate de ingresar correctamente los datos de tu pago
                                </p>
                            </div>

                            <button
                                onClick={procesarPago}
                                className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors"
                            >
                                Confirmar Pedido
                            </button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Modal de Éxito */}
            {showSuccessModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-md w-full p-8 text-center">
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Pedido Realizado!</h2>
                        <p className="text-gray-600 mb-6">
                            Tu pedido ha sido registrado correctamente. Lo verás en "Mis Pedidos".
                        </p>
                        <div className="space-y-3">
                            <button
                                onClick={() => router.push('/compra-bienes/mis-pedidos')}
                                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors"
                            >
                                Ver Mis Pedidos
                            </button>
                            <button
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    router.push('/compra-bienes');
                                }}
                                className="w-full py-3 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold rounded-xl transition-colors"
                            >
                                Seguir Comprando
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

