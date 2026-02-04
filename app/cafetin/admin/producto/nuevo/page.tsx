'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

export default function NuevoProductoPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        imagen_url: ''
    });
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleImagenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData((prev) => ({ ...prev, imagen_url: (reader.result as string) || '' }));
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async () => {
        // Validaciones
        if (!formData.nombre || !formData.precio) {
            setToast({ message: 'Complete los campos requeridos', type: 'error' });
            return;
        }
        if (formData.imagen_url && !formData.imagen_url.startsWith('data:image/')) {
            setToast({ message: 'La foto debe ser Base64 (data:image/...)', type: 'error' });
            return;
        }

        try {
            const { error } = await supabase
                .from('cafetin_items')
                .insert({
                    nombre: formData.nombre,
                    descripcion: formData.descripcion,
                    precio: parseFloat(formData.precio),
                    disponible: true,
                    imagen_url: formData.imagen_url || null
                });

            if (error) throw error;

            setToast({ message: 'Producto creado exitosamente', type: 'success' });

            setTimeout(() => {
                router.push('/cafetin/admin/inventario');
            }, 1500);

        } catch (error: any) {
            console.error('Error al crear producto:', error);
            setToast({ message: 'Error al crear producto', type: 'error' });
        }
    };

    const handleLimpiar = () => {
        setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            imagen_url: ''
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-sm text-gray-600 mb-1">Administrador</h2>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            Agregar Nuevo Producto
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
                    {/* Nombre */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Nombre del Producto *
                        </label>
                        <input
                            type="text"
                            placeholder="Ej: Sandwich Especial"
                            value={formData.nombre}
                            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        />
                    </div>

                    {/* Descripción */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Descripción
                        </label>
                        <textarea
                            placeholder="Descripción del producto..."
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none min-h-[100px]"
                        />
                    </div>

                    {/* Precio (Costo) */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Costo *
                        </label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">
                                $
                            </span>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={formData.precio}
                                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                                className="w-full pl-8 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Imagen */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Foto del producto (opcional)
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImagenChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        />
                        <p className="mt-2 text-xs text-gray-500">
                            También puedes pegar el Base64 (formato: <span className="font-mono">data:image/...</span>).
                        </p>
                        <input
                            type="text"
                            placeholder="data:image/..."
                            value={formData.imagen_url}
                            onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                            className="mt-2 w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        />
                        {formData.imagen_url ? (
                            <div className="mt-4">
                                <div className="w-32 h-32 rounded-2xl overflow-hidden border border-gray-200 bg-gray-50">
                                    <img
                                        src={formData.imagen_url}
                                        alt="Vista previa"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        ) : null}
                    </div>

                    {/* Botones */}
                    <div className="space-y-3">
                        <button
                            onClick={handleLimpiar}
                            className="w-full py-3 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors"
                        >
                            Limpiar
                        </button>
                        <button
                            onClick={handleSubmit}
                            className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
                        >
                            Añadir Producto
                        </button>
                    </div>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

