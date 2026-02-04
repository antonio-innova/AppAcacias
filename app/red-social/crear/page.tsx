'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

export default function CrearPostPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [formData, setFormData] = useState({
        titulo: '',
        contenido: '',
        imagen_url: ''
    });
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleSubmit = async () => {
        // Validaciones
        if (!formData.contenido) {
            setToast({ message: 'El contenido es requerido', type: 'error' });
            return;
        }

        try {
            const { error } = await supabase
                .from('posts')
                .insert({
                    autor_id: user?.id,
                    titulo: formData.titulo,
                    contenido: formData.contenido,
                    imagen_url: formData.imagen_url,
                    tipo: 'post'
                });

            if (error) throw error;

            setToast({ message: 'Publicación creada exitosamente', type: 'success' });

            setTimeout(() => {
                router.push('/red-social/feed');
            }, 1500);

        } catch (error: any) {
            console.error('Error al crear post:', error);
            setToast({ message: 'Error al crear publicación', type: 'error' });
        }
    };

    const handleLimpiar = () => {
        setFormData({
            titulo: '',
            contenido: '',
            imagen_url: ''
        });
        setPreviewImage(null);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validar tamaño (máx 5MB para base64)
        if (file.size > 5 * 1024 * 1024) {
            setToast({ message: 'La imagen es muy grande (máx 5MB)', type: 'error' });
            return;
        }

        // Validar tipo
        if (!file.type.startsWith('image/')) {
            setToast({ message: 'Solo se permiten imágenes', type: 'error' });
            return;
        }

        // Convertir a base64
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            setFormData({ ...formData, imagen_url: base64String });
            setPreviewImage(base64String);
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.back()}
                            className="text-gray-600 hover:text-gray-900"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <div>
                            <h2 className="text-sm text-gray-600 mb-1">Admin Las Acacias</h2>
                            <h1 className="text-2xl font-bold text-neutral-900">
                                Publicar Entrada
                            </h1>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-6">
                <Card className="p-6">
                    {/* Autor */}
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <span className="text-red-500 font-bold text-lg">🏫</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-neutral-900">
                                {profile?.role === 'admin' ? 'Colegio Las Acacias' :
                                    `${profile?.nombres} ${profile?.apellidos}`}
                            </h3>
                            <p className="text-sm text-gray-500">
                                Nueva Publicación
                            </p>
                        </div>
                    </div>

                    {/* Título */}
                    <div className="mb-4">
                        <input
                            type="text"
                            placeholder="Escribe el título del artículo..."
                            value={formData.titulo}
                            onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none text-lg font-semibold"
                        />
                    </div>

                    {/* Contenido */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Contenido
                        </label>
                        <textarea
                            placeholder="Escribe el contenido de la entrada aquí..."
                            value={formData.contenido}
                            onChange={(e) => setFormData({ ...formData, contenido: e.target.value })}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none min-h-[200px]"
                        />
                    </div>

                    {/* Subir Imágenes */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Subir Imagen
                        </label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            id="image-upload"
                        />
                        <label
                            htmlFor="image-upload"
                            className="block border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-red-500 transition-colors cursor-pointer"
                        >
                            {previewImage ? (
                                <div className="relative">
                                    <img src={previewImage} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setPreviewImage(null);
                                            setFormData({ ...formData, imagen_url: '' });
                                        }}
                                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                    <p className="text-gray-600 mb-1">Haz clic para seleccionar imagen</p>
                                    <p className="text-sm text-gray-400">Formatos: JPG, PNG (máx 5MB)</p>
                                </>
                            )}
                        </label>
                    </div>

                    {/* Botón Publicar */}
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                        Publicar ▶
                    </button>
                </Card>
            </div>

            {/* Bottom Navigation */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t py-3 px-6">
                <div className="max-w-7xl mx-auto flex justify-around">
                    <button
                        onClick={() => router.push('/red-social')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span className="text-xs">Inicio</span>
                    </button>
                    <button
                        onClick={() => router.push('/red-social/feed')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-xs font-semibold">Red Social</span>
                    </button>
                    <button
                        onClick={() => router.push('/calendario')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-xs">Calendario</span>
                    </button>
                    <button className="flex flex-col items-center text-gray-400">
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        <span className="text-xs">Historias</span>
                    </button>
                    <button
                        onClick={() => router.push('/perfil')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="text-xs">Perfil</span>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

