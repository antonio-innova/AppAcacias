'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';







export default function SocialPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [newPost, setNewPost] = useState('');
    const [loading, setLoading] = useState(true);
    const [posting, setPosting] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const { supabase } = await import('@/lib/supabaseClient');
            const { data, error } = await supabase
                .from('social_posts')
                .select('*, profiles:users(*)')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setPosts(data || []);
        } catch (error) {
            console.error(error);
            // Si falla la tabla social_posts, no mostrar error al usuario para no alarmar
        } finally {
            setLoading(false);
        }
    };

    const handlePost = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPost.trim()) return;

        setPosting(true);
        try {
            const { supabase } = await import('@/lib/supabaseClient');
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) throw new Error('No autenticado');

            const { error } = await supabase
                .from('social_posts')
                .insert({
                    contenido: newPost,
                    user_id: user.id
                });

            if (error) throw error;

            setNewPost('');
            fetchPosts();
            setToast({ message: 'Publicado con éxito', type: 'success' });
        } catch (error: any) {
            setToast({ message: error.message, type: 'error' });
        } finally {
            setPosting(false);
        }
    };

    return (
        <div className="min-h-screen bg-surface-muted p-4">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-bold text-primary-mustard mb-6">Comunidad Las Acacias</h1>

                {/* Create Post */}
                <Card className="mb-6">
                    <form onSubmit={handlePost} className="flex gap-4">
                        <Avatar fallback="Yo" />
                        <div className="flex-grow">
                            <Input
                                placeholder="¿Qué está pasando en la escuela?"
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                                className="mb-2"
                            />
                            <div className="flex justify-end">
                                <Button type="submit" size="sm" isLoading={posting}>Publicar</Button>
                            </div>
                        </div>
                    </form>
                </Card>

                {/* Feed */}
                <div className="space-y-4">
                    {posts.map((post) => (
                        <Card key={post.id}>
                            <div className="flex items-center gap-3 mb-3">
                                <Avatar src={post.profiles?.avatar_url} fallback={post.profiles?.full_name?.[0] || '?'} />
                                <div>
                                    <p className="font-semibold text-sm">{post.profiles?.full_name || 'Usuario'}</p>
                                    <p className="text-xs text-gray-500">{new Date(post.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <p className="text-neutral-900 mb-3">{post.contenido}</p>
                            {post.imagen_url && (
                                <img src={post.imagen_url} alt="Post content" className="rounded-lg w-full object-cover max-h-96 mb-3" />
                            )}
                            <div className="flex gap-4 text-sm text-gray-500">
                                <button className="hover:text-primary">❤️ {post.likes} Likes</button>
                                <button className="hover:text-primary">💬 Comentar</button>
                            </div>
                        </Card>
                    ))}
                    {posts.length === 0 && !loading && (
                        <p className="text-center text-gray-500">No hay publicaciones aún.</p>
                    )}
                </div>
            </div>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}
