'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Podcast {
    id: string;
    nombre: string;
    descripcion: string | null;
    audio_url: string;
    updated_at?: string;
    fecha_creacion?: string;
    created_at?: string;
}

export default function RadioPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [podcasts, setPodcasts] = useState<Podcast[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPodcasts();
        }
    }, [authLoading, profile]);

    // Detener audio cuando se sale de la página (unmount)
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
                audioRef.current.src = '';
            }
        };
    }, []);

    const fetchPodcasts = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('radio_podcasts')
                .select('*')
                // La columna creada es updated_at; created_at no existe en esta tabla
                .order('updated_at', { ascending: false });

            if (error) throw error;

            setPodcasts(data || []);

        } catch (error: any) {
            console.error('Error fetching podcasts:', error);
            setToast({ message: 'Error al cargar podcasts', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const setupAudioListeners = () => {
        if (!audioRef.current) return;
        // actualizar tiempo
        audioRef.current.ontimeupdate = () => {
            if (!audioRef.current) return;
            setCurrentTime(audioRef.current.currentTime);
        };
        // cargar duración
        audioRef.current.onloadedmetadata = () => {
            if (!audioRef.current) return;
            setDuration(audioRef.current.duration || 0);
        };
        // fin de pista
        audioRef.current.onended = () => {
            setPlayingId(null);
            setCurrentTime(0);
        };
    };

    const handlePlay = (podcast: Podcast) => {
        // Si ya está reproduciendo este podcast, pausar
        if (playingId === podcast.id && audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
            setPlayingId(null);
            return;
        }

        // Crear o actualizar el elemento de audio
        if (!audioRef.current) {
            audioRef.current = new Audio();
        }

        audioRef.current.src = podcast.audio_url;
        setCurrentTime(0);
        setDuration(0);
        setupAudioListeners();
        audioRef.current.play()
            .then(() => {
                setPlayingId(podcast.id);
                // Incrementar reproducciones
                incrementarReproducciones(podcast.id);
            })
            .catch(error => {
                console.error('Error playing audio:', error);
                setToast({ message: 'Error al reproducir audio', type: 'error' });
            });

        // Listener para cuando termine
        setupAudioListeners();
    };

    const handleSeek = (value: number) => {
        if (!audioRef.current || duration === 0) return;
        const newTime = (value / 100) * duration;
        audioRef.current.currentTime = newTime;
        setCurrentTime(newTime);
    };

    const formatTime = (time: number) => {
        if (!time || Number.isNaN(time)) return '0:00';
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60)
            .toString()
            .padStart(2, '0');
        return `${minutes}:${seconds}`;
    };

    const incrementarReproducciones = async (podcastId: string) => {
        try {
            // Insertar reproducción
            await supabase
                .from('reproducciones_podcast')
                .insert({
                    podcast_id: podcastId,
                    usuario_id: user?.id
                });
        } catch (error) {
            console.error('Error incrementing plays:', error);
        }
    };

    const isProfessorOrAdmin = profile?.role === 'admin' || profile?.role === 'docente' || profile?.role === 'coordinador';

    const getDisplayDate = (podcast: Podcast) => {
        const fecha = podcast.updated_at || podcast.fecha_creacion || podcast.created_at;
        if (!fecha) return '';
        return new Date(fecha).toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-6 sticky top-16 z-10">
                <div className="max-w-5xl mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
                                <span className="text-4xl">🎙️</span>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold">Radio Las Acacias</h1>
                                <p className="text-white/80 text-sm">Podcasts y contenido escolar</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {isProfessorOrAdmin && (
                                <Link href="/red-social/radio/nuevo">
                                    <button className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                    </button>
                                </Link>
                            )}
                            <button
                                onClick={() => router.back()}
                                className="w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                            >
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto p-6">
                {podcasts.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">🎙️</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            Sin podcasts disponibles
                        </h3>
                        <p className="text-gray-600 mb-6">
                            No hay podcasts en la radio escolar en este momento
                        </p>
                        {isProfessorOrAdmin && (
                            <Link href="/red-social/radio/nuevo">
                                <button className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-bold px-8 py-3 rounded-xl transition-colors shadow-lg">
                                    ➕ Subir Primer Podcast
                                </button>
                            </Link>
                        )}
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {podcasts.map((podcast) => (
                            <Card key={podcast.id} className="p-5 hover:shadow-xl transition-all">
                                <div className="flex items-center gap-4">
                                    {/* Play button */}
                                    <button
                                        onClick={() => handlePlay(podcast)}
                                        className={`w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 transition-all shadow-lg ${
                                            playingId === podcast.id
                                                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                                                : 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600'
                                        }`}
                                    >
                                        {playingId === podcast.id ? (
                                            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                        )}
                                    </button>

                                    {/* Info del podcast */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-neutral-900 text-lg mb-1">
                                            {podcast.nombre}
                                        </h3>
                                        {podcast.descripcion && (
                                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                {podcast.descripcion}
                                            </p>
                                        )}
                                        <div className="flex items-center gap-3 text-xs text-gray-500">
                                            <span>📅 {getDisplayDate(podcast)}</span>
                                        </div>
                                        {playingId === podcast.id && (
                                            <div className="mt-3">
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={100}
                                                    step={0.1}
                                                    value={duration ? (currentTime / duration) * 100 : 0}
                                                    onChange={(e) => handleSeek(parseFloat(e.target.value))}
                                                    className="w-full accent-red-500"
                                                />
                                                <div className="flex justify-between text-xs text-gray-600 mt-1">
                                                    <span>{formatTime(currentTime)}</span>
                                                    <span>{formatTime(duration)}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Wave animation when playing */}
                                    {playingId === podcast.id && (
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4].map((i) => (
                                                <div
                                                    key={i}
                                                    className="w-1 bg-red-500 rounded-full animate-bounce"
                                                    style={{
                                                        height: `${Math.random() * 20 + 10}px`,
                                                        animationDelay: `${i * 0.1}s`,
                                                        animationDuration: '0.6s'
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {/* Floating Action Button (solo para admin/profesores) */}
                {isProfessorOrAdmin && podcasts.length > 0 && (
                    <Link href="/red-social/radio/nuevo">
                        <button className="fixed bottom-24 right-6 w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-full shadow-2xl flex items-center justify-center text-3xl transition-transform hover:scale-110">
                            +
                        </button>
                    </Link>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
