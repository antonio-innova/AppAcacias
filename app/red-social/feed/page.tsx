'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Post {
    id: string;
    autor: {
        nombres?: string;
        apellidos?: string;
        full_name?: string | null;
        rol?: string;
        role?: string | null;
    };
    titulo: string;
    contenido: string;
    imagen_url: string;
    fecha_creacion: string;
    likes_count: number;
    comentarios_count: number;
    user_liked: boolean;
}

export default function FeedPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchPosts();
        }
    }, [authLoading, profile]);

    const fetchPosts = async () => {
        try {
            setLoading(true);

            // Obtener posts
            const { data: postsData, error: postsError } = await supabase
                .from('posts')
                .select(`
                    *,
                    autor:profiles!posts_autor_id_fkey(full_name, role)
                `)
                .order('fecha_creacion', { ascending: false });

            if (postsError) throw postsError;

            // Para cada post, obtener likes y comentarios
            const postsConStats = await Promise.all(
                postsData.map(async (post: any) => {
                    const autorSeguro = post.autor
                        ? {
                            ...post.autor,
                            rol: post.autor.role ?? post.autor.rol ?? 'sin-rol',
                            nombres: post.autor.nombres || (post.autor.full_name ? post.autor.full_name.split(' ')[0] : ''),
                            apellidos: post.autor.apellidos || (post.autor.full_name ? post.autor.full_name.split(' ').slice(1).join(' ') : '')
                        }
                        : { nombres: 'Usuario', apellidos: 'desconocido', rol: 'sin-rol' };

                    // Contar likes
                    const { count: likesCount } = await supabase
                        .from('likes_posts')
                        .select('*', { count: 'exact', head: true })
                        .eq('post_id', post.id);

                    // Contar comentarios
                    const { count: comentariosCount } = await supabase
                        .from('comentarios_posts')
                        .select('*', { count: 'exact', head: true })
                        .eq('post_id', post.id);

                    // Verificar si el usuario dio like
                    const { data: userLike } = await supabase
                        .from('likes_posts')
                        .select('id')
                        .eq('post_id', post.id)
                        .eq('usuario_id', user?.id)
                        .single();

                    return {
                        ...post,
                        autor: autorSeguro,
                        likes_count: likesCount || 0,
                        comentarios_count: comentariosCount || 0,
                        user_liked: !!userLike
                    };
                })
            );

            setPosts(postsConStats);

        } catch (error: any) {
            console.error('Error fetching posts:', error);
            setToast({ message: 'Error al cargar publicaciones', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const toggleLike = async (postId: string, currentlyLiked: boolean) => {
        try {
            if (currentlyLiked) {
                // Quitar like
                await supabase
                    .from('likes_posts')
                    .delete()
                    .eq('post_id', postId)
                    .eq('usuario_id', user?.id);
            } else {
                // Dar like
                await supabase
                    .from('likes_posts')
                    .insert({
                        post_id: postId,
                        usuario_id: user?.id
                    });
            }

            // Actualizar el estado local
            setPosts(posts.map(post =>
                post.id === postId
                    ? {
                        ...post,
                        user_liked: !currentlyLiked,
                        likes_count: currentlyLiked ? post.likes_count - 1 : post.likes_count + 1
                    }
                    : post
            ));

        } catch (error: any) {
            console.error('Error toggling like:', error);
            setToast({ message: 'Error al dar like', type: 'error' });
        }
    };

    const isProfessorOrAdmin = profile?.role === 'admin' || profile?.role === 'docente' || profile?.role === 'coordinador' || profile?.role === 'red_social';



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-red-500 text-white px-6 py-4 sticky top-0 z-10">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                            <span className="text-red-500 font-bold text-lg">🏫</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">
                                Red Las Acacias
                            </h1>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {isProfessorOrAdmin && (
                            <Link href="/red-social/crear">
                                <button className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                            </Link>
                        )}
                        <button
                            onClick={() => router.back()}
                            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-4">
                {posts.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">📱</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            Sin publicaciones
                        </h3>
                        <p className="text-gray-600 mb-6">
                            No hay publicaciones disponibles en este momento
                        </p>
                        {isProfessorOrAdmin && (
                            <Link href="/red-social/crear">
                                <button className="bg-red-500 hover:bg-red-600 text-white font-bold px-8 py-3 rounded-xl transition-colors">
                                    Crear Publicación
                                </button>
                            </Link>
                        )}
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {posts.map((post) => (
                            <Card key={post.id} className="overflow-hidden">
                                {/* Header del post */}
                                <div className="p-4 flex items-center justify-between border-b">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                            <span className="text-red-500 font-bold text-lg">
                                                {post.autor.rol === 'admin' ? '🏫' :
                                                    (post.autor.nombres?.charAt(0) || post.autor.full_name?.charAt(0) || 'U')}
                                            </span>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-neutral-900">
                                                {post.autor.rol === 'admin' ? 'Colegio Las Acacias' :
                                                    `${post.autor.nombres || ''} ${post.autor.apellidos || ''}`.trim()}
                                            </h3>
                                            <p className="text-xs text-gray-500">
                                                {new Date(post.fecha_creacion).toLocaleDateString('es-ES', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Contenido del post */}
                                <div className="p-4">
                                    {post.titulo && (
                                        <h4 className="font-bold text-lg text-neutral-900 mb-2">
                                            {post.titulo}
                                        </h4>
                                    )}
                                    <p className="text-gray-700 whitespace-pre-wrap">
                                        {post.contenido}
                                    </p>
                                </div>

                                {/* Imagen del post */}
                                {post.imagen_url && (
                                    <div className="w-full">
                                        <img
                                            src={post.imagen_url}
                                            alt={post.titulo || 'Imagen del post'}
                                            className="w-full object-cover"
                                            style={{ maxHeight: '400px' }}
                                        />
                                    </div>
                                )}

                                {/* Acciones del post */}
                                <div className="p-4 border-t flex items-center gap-6">
                                    <button
                                        onClick={() => toggleLike(post.id, post.user_liked)}
                                        className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors"
                                    >
                                        {post.user_liked ? (
                                            <svg className="w-6 h-6 text-red-500 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                            </svg>
                                        ) : (
                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                            </svg>
                                        )}
                                        <span className="font-semibold">{post.likes_count}</span>
                                    </button>

                                    <button
                                        onClick={() => router.push(`/red-social/feed/${post.id}`)}
                                        className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors"
                                    >
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                        <span className="font-semibold">{post.comentarios_count}</span>
                                    </button>

                                    <button className="flex items-center gap-2 text-gray-600 hover:text-green-500 transition-colors ml-auto">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                        </svg>
                                    </button>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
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

