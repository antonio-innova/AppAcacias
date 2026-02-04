'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Autor {
    full_name?: string | null;
    nombres?: string;
    apellidos?: string;
    rol: string;
    role?: string | null;
}

interface Post {
    id: string;
    autor: Autor;
    titulo: string;
    contenido: string;
    imagen_url: string;
    fecha_creacion: string;
    likes_count: number;
    user_liked: boolean;
}

interface Comentario {
    id: string;
    usuario: Autor;
    contenido: string;
    fecha_creacion: string;
}

export default function PostDetailPage() {
    const router = useRouter();
    const params = useParams();
    const postId = params?.postId as string;
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [post, setPost] = useState<Post | null>(null);
    const [comentarios, setComentarios] = useState<Comentario[]>([]);
    const [nuevoComentario, setNuevoComentario] = useState('');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && user && postId) {
            fetchPost();
            fetchComentarios();
        }
    }, [authLoading, user, postId]);

    const fetchPost = async () => {
        try {
            setLoading(true);

            const { data: postData, error: postError } = await supabase
                .from('posts')
                .select(`
                    *,
                    autor:profiles!posts_autor_id_fkey(full_name, role)
                `)
                .eq('id', postId)
                .single();

            if (postError) throw postError;

            // Contar likes
            const { count: likesCount } = await supabase
                .from('likes_posts')
                .select('*', { count: 'exact', head: true })
                .eq('post_id', postId);

            // Verificar si el usuario dio like
            const { data: userLike } = await supabase
                .from('likes_posts')
                .select('id')
                .eq('post_id', postId)
                .eq('usuario_id', user?.id)
                .single();

            const autorSeguro: Autor = postData.autor
                ? {
                    ...postData.autor,
                    rol: (postData.autor as Autor).role ?? (postData.autor as Autor).rol ?? 'sin-rol'
                }
                : { full_name: 'Autor desconocido', rol: 'sin-rol', role: null };

            setPost({
                ...postData,
                autor: autorSeguro,
                likes_count: likesCount || 0,
                user_liked: !!userLike
            });

        } catch (error: any) {
            console.error('Error fetching post:', error);
            setToast({ message: 'Error al cargar publicación', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const fetchComentarios = async () => {
        try {
            const { data, error } = await supabase
                .from('comentarios_posts')
                .select(`
                    *,
                    usuario:profiles!comentarios_posts_usuario_id_fkey(full_name, role)
                `)
                .eq('post_id', postId)
                .order('fecha_creacion', { ascending: true });

            if (error) throw error;
            // Mapear role a rol para mantener consistencia
            setComentarios((data || []).map((comentario: any) => {
                const usuarioSeguro: Autor = comentario.usuario
                    ? {
                        ...comentario.usuario,
                        rol: (comentario.usuario as Autor).role ?? (comentario.usuario as Autor).rol ?? 'sin-rol'
                    }
                    : { full_name: 'Usuario desconocido', rol: 'sin-rol', role: null };

                return {
                    ...comentario,
                    usuario: usuarioSeguro
                };
            }));
        } catch (error: any) {
            console.error('Error fetching comentarios:', error);
        }
    };

    const toggleLike = async () => {
        if (!post) return;

        try {
            if (post.user_liked) {
                await supabase
                    .from('likes_posts')
                    .delete()
                    .eq('post_id', postId)
                    .eq('usuario_id', user?.id);
            } else {
                await supabase
                    .from('likes_posts')
                    .insert({
                        post_id: postId,
                        usuario_id: user?.id
                    });
            }

            setPost({
                ...post,
                user_liked: !post.user_liked,
                likes_count: post.user_liked ? post.likes_count - 1 : post.likes_count + 1
            });

        } catch (error: any) {
            console.error('Error toggling like:', error);
            setToast({ message: 'Error al dar like', type: 'error' });
        }
    };

    const handleAddComentario = async () => {
        if (!nuevoComentario.trim()) {
            setToast({ message: 'Escribe un comentario', type: 'error' });
            return;
        }

        try {
            const { error } = await supabase
                .from('comentarios_posts')
                .insert({
                    post_id: postId,
                    usuario_id: user?.id,
                    contenido: nuevoComentario.trim()
                });

            if (error) throw error;

            setToast({ message: 'Comentario agregado', type: 'success' });
            setNuevoComentario('');
            fetchComentarios();
        } catch (error: any) {
            console.error('Error adding comentario:', error);
            setToast({ message: 'Error al agregar comentario', type: 'error' });
        }
    };



    if (!post) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Publicación no encontrada</p>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 text-red-500 hover:text-red-600"
                    >
                        Volver
                    </button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            {/* Header */}
            <div className="bg-red-500 text-white px-6 py-4 sticky top-16 z-10">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => router.back()}
                            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <h1 className="text-xl font-bold">Publicación</h1>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-4">
                {/* Post Card */}
                <Card className="overflow-hidden mb-4">
                    {/* Header del post */}
                    <div className="p-4 flex items-center justify-between border-b">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                <span className="text-red-500 font-bold text-lg">🏫</span>
                            </div>
                            <div>
                                <h3 className="font-bold text-neutral-900">
                                    Colegio Las Acacias
                                </h3>
                                <p className="text-xs text-gray-500">
                                    {new Date(post.fecha_creacion).toLocaleDateString('es-ES', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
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
                                style={{ maxHeight: '500px' }}
                            />
                        </div>
                    )}

                    {/* Acciones del post */}
                    <div className="p-4 border-t flex items-center gap-6">
                        <button
                            onClick={toggleLike}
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

                        <div className="flex items-center gap-2 text-gray-600">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <span className="font-semibold">{comentarios.length}</span>
                        </div>
                    </div>
                </Card>

                {/* Comentarios */}
                <Card className="p-4">
                    <h3 className="font-bold text-lg mb-4 text-gray-800">
                        Comentarios ({comentarios.length})
                    </h3>

                    {/* Lista de comentarios */}
                    <div className="space-y-4 mb-4">
                        {comentarios.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">
                                No hay comentarios aún. ¡Sé el primero en comentar!
                            </p>
                        ) : (
                            comentarios.map((comentario) => {
                                const displayName = comentario.usuario.full_name
                                    || `${comentario.usuario.nombres || ''} ${comentario.usuario.apellidos || ''}`.trim()
                                    || 'Usuario';
                                const initial = comentario.usuario.full_name?.charAt(0)
                                    || comentario.usuario.nombres?.charAt(0)
                                    || 'U';

                                return (
                                    <div key={comentario.id} className="flex gap-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-orange-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                                            {initial}
                                        </div>
                                        <div className="flex-1 bg-gray-100 rounded-lg p-3">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="font-bold text-sm text-gray-800">
                                                    {displayName}
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(comentario.fecha_creacion).toLocaleDateString('es-ES', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                                {comentario.contenido}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Input para nuevo comentario */}
                    <div className="flex gap-3 pt-4 border-t">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                            {profile?.full_name?.charAt(0) || profile?.nombres?.charAt(0) || 'U'}
                        </div>
                        <div className="flex-1 flex gap-2">
                            <input
                                type="text"
                                value={nuevoComentario}
                                onChange={(e) => setNuevoComentario(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddComentario()}
                                placeholder="Escribe un comentario..."
                                className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-full focus:border-red-500 focus:outline-none"
                            />
                            <button
                                onClick={handleAddComentario}
                                className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </Card>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

