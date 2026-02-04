'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

export default function NuevoPodcastPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [redirecting, setRedirecting] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        audio_url: ''
    });
    const [previewAudio, setPreviewAudio] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validar tamaño (máx 10MB para base64 de audio)
        if (file.size > 10 * 1024 * 1024) {
            setToast({ message: 'El audio es muy grande (máx 10MB)', type: 'error' });
            return;
        }

        // Validar tipo
        if (!file.type.startsWith('audio/')) {
            setToast({ message: 'Solo se permiten archivos de audio', type: 'error' });
            return;
        }

        setUploading(true);

        // Convertir a base64
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            setFormData({ ...formData, audio_url: base64String });
            setPreviewAudio(base64String);
            setUploading(false);
        };
        reader.onerror = () => {
            setToast({ message: 'Error al cargar el audio', type: 'error' });
            setUploading(false);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async () => {
        // Validaciones
        if (!user?.id) {
            setToast({ message: 'No se pudo obtener el usuario', type: 'error' });
            return;
        }
        if (!formData.nombre.trim() || !formData.audio_url) {
            setToast({ message: 'Complete los campos requeridos', type: 'error' });
            return;
        }

        try {
            setUploading(true);

            const { error } = await supabase
                .from('radio_podcasts')
                .insert({
                    autor_id: user?.id || null,
                    nombre: formData.nombre.trim(),
                    descripcion: formData.descripcion.trim() || null,
                    audio_url: formData.audio_url
                });

            if (error) throw error;

            setToast({ message: 'Podcast subido exitosamente', type: 'success' });

            setTimeout(() => {
                router.push('/red-social/radio');
            }, 1500);

        } catch (error: any) {
            console.error('Error al subir podcast:', error);
            setToast({ message: 'Error al subir podcast', type: 'error' });
        } finally {
            setUploading(false);
        }
    };

    const handleLimpiar = () => {
        setFormData({
            nombre: '',
            descripcion: '',
            audio_url: ''
        });
        setPreviewAudio(null);
    };

    React.useEffect(() => {
        if (authLoading) return;
        if (profile && profile.role !== 'admin' && profile.role !== 'docente' && profile.role !== 'coordinador' && profile.role !== 'red_social') {
            setRedirecting(true);
            router.replace('/red-social/radio');
        }
    }, [authLoading, profile, router]);

    if (authLoading || redirecting) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-6 sticky top-16 z-10">
                <div className="max-w-3xl mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => router.back()}
                                className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold">Nuevo Podcast</h1>
                                <p className="text-white/80 text-sm">Sube contenido de audio</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-6">
                <Card className="p-6">
                    {/* Título del Podcast */}
                    <div className="mb-6">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Nombre del Podcast *
                        </label>
                        <input
                            type="text"
                            placeholder="Ej: Entrevista con el director"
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
                            placeholder="Describe el contenido del podcast..."
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            rows={4}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                        />
                    </div>

                    {/* Subir Audio */}
                    <div className="mb-8">
                        <label className="block text-sm font-semibold text-neutral-900 mb-2">
                            Archivo de Audio *
                        </label>
                        <input
                            type="file"
                            accept="audio/*"
                            onChange={handleAudioUpload}
                            disabled={uploading}
                            className="hidden"
                            id="audio-upload"
                        />
                        <label
                            htmlFor="audio-upload"
                            className={`block border-2 border-dashed border-gray-300 rounded-xl p-8 text-center transition-colors cursor-pointer ${
                                uploading ? 'opacity-50 cursor-not-allowed' : 'hover:border-red-500'
                            }`}
                        >
                            {uploading ? (
                                <div className="flex flex-col items-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-red-500 mb-3"></div>
                                    <p className="text-gray-600">Procesando audio...</p>
                                </div>
                            ) : previewAudio ? (
                                <div className="relative">
                                    <div className="flex items-center justify-center gap-4 mb-4">
                                        <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center">
                                            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                            </svg>
                                        </div>
                                    </div>
                                    <audio controls className="w-full mb-4">
                                        <source src={previewAudio} />
                                        Tu navegador no soporta el elemento de audio.
                                    </audio>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setPreviewAudio(null);
                                            setFormData({ ...formData, audio_url: '' });
                                        }}
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Cambiar Audio
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <svg className="w-16 h-16 text-red-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                    </svg>
                                    <p className="text-gray-600 mb-1 font-semibold">Haz clic para seleccionar audio</p>
                                    <p className="text-sm text-gray-400">Formatos: MP3, WAV, M4A, OGG (máx 10MB)</p>
                                </>
                            )}
                        </label>
                    </div>

                    {/* Botones */}
                    <div className="space-y-3">
                        <button
                            onClick={handleLimpiar}
                            disabled={uploading}
                            className="w-full py-3 text-red-500 font-bold border-2 border-red-500 rounded-xl hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Limpiar
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={uploading || !formData.nombre.trim() || !formData.audio_url}
                            className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold rounded-xl transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {uploading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-white"></div>
                                    Subiendo...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                    </svg>
                                    Publicar Podcast
                                </>
                            )}
                        </button>
                    </div>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
