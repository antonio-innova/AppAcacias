'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Usuario {
    id: string;
    nombres: string;
    apellidos: string;
    rol: string;
    email: string;
    avatar_url?: string | null;
}

export default function NuevaConversacionPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && user) {
            fetchUsuarios();
        }
    }, [authLoading, user]);

    const fetchUsuarios = async () => {
        try {
            setLoading(true);

            // Obtener desde profiles
            const { data: perfiles, error: perfilesError } = await supabase
                .from('profiles')
                .select('id, full_name, role, email, avatar_url')
                .neq('id', user?.id)
                .order('full_name', { ascending: true });

            if (perfilesError) throw perfilesError;

            const usuariosPerfil = (perfiles || []).map((u: any) => {
                const base = u.full_name || u.email || 'Usuario';
                const [nombre, ...resto] = base.split(' ');
                return {
                    id: u.id,
                    nombres: nombre || base,
                    apellidos: resto.join(' ').trim(),
                    rol: u.role || '',
                    email: u.email || '',
                    avatar_url: u.avatar_url
                };
            });

            setUsuarios(usuariosPerfil);

        } catch (error: any) {
            console.error('Error fetching usuarios:', error);
            setToast({ message: 'Error al cargar usuarios', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCrearConversacion = async (otroUsuarioId: string) => {
        try {
            if (!user?.id) {
                setToast({ message: 'No se pudo obtener el usuario actual', type: 'error' });
                return;
            }
            if (user.id === otroUsuarioId) {
                setToast({ message: 'No puedes chatear contigo mismo', type: 'error' });
                return;
            }

            // Ordenar los ids para cumplir la restricción (usuario1_id < usuario2_id) y evitar duplicados
            const [usuario1, usuario2] = [user.id, otroUsuarioId].sort();

            // Verificar si ya existe una conversación entre estos dos usuarios
            const { data: existingConv, error: checkError } = await supabase
                .from('conversaciones')
                .select('id')
                .eq('usuario1_id', usuario1)
                .eq('usuario2_id', usuario2)
                .maybeSingle();

            if (existingConv) {
                // Ya existe, redirigir a ella
                router.push(`/red-social/chat/${existingConv.id}`);
                return;
            }

            // Crear nueva conversación
            const { data: newConv, error: createError } = await supabase
                .from('conversaciones')
                .insert({
                    usuario1_id: usuario1,
                    usuario2_id: usuario2
                })
                .select()
                .single();

            if (createError) throw createError;

            setToast({ message: 'Conversación creada', type: 'success' });

            setTimeout(() => {
                router.push(`/red-social/chat/${newConv.id}`);
            }, 500);

        } catch (error: any) {
            console.error('Error creating conversation:', error);
            setToast({ message: 'Error al crear conversación', type: 'error' });
        }
    };

    const getRolIcon = (rol: string) => {
        const icons: { [key: string]: string } = {
            'admin': '👨‍💼',
            'docente': '👨‍🏫',
            'coordinador': '📋',
            'alumno': '🎓',
            'estudiante': '🎓',
            'personal': '👤',
            'representante': '👨‍👩‍👧',
            'padre': '👨‍👩‍👧'
        };
        return icons[rol] || '👤';
    };

    const getRolColor = (rol: string) => {
        const colors: { [key: string]: string } = {
            'admin': 'from-purple-400 to-purple-600',
            'docente': 'from-blue-400 to-blue-600',
            'coordinador': 'from-green-400 to-green-600',
            'alumno': 'from-yellow-400 to-yellow-600',
            'estudiante': 'from-yellow-400 to-yellow-600',
            'personal': 'from-gray-400 to-gray-600',
            'representante': 'from-pink-400 to-pink-600',
            'padre': 'from-pink-400 to-pink-600'
        };
        return colors[rol] || 'from-red-400 to-orange-500';
    };

    const usuariosFiltrados = searchTerm === ''
        ? usuarios
        : usuarios.filter(u =>
            `${u.nombres} ${u.apellidos}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.rol.toLowerCase().includes(searchTerm.toLowerCase())
        );



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-4 sticky top-16 z-10">
                <div className="max-w-3xl mx-auto flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h1 className="text-xl font-bold">Nueva Conversación</h1>
                        <p className="text-sm text-white/80">Selecciona un usuario para chatear</p>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-4">
                {/* Buscador */}
                <div className="relative mb-6">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o rol..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-12 py-4 bg-white border-2 border-gray-200 rounded-2xl focus:border-red-500 focus:outline-none text-lg"
                    />
                    <svg
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>

                {/* Lista de Usuarios */}
                {usuariosFiltrados.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">👥</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            {searchTerm ? 'No se encontraron usuarios' : 'Sin usuarios disponibles'}
                        </h3>
                        <p className="text-gray-600">
                            {searchTerm
                                ? 'Intenta con otro término de búsqueda'
                                : 'No hay usuarios para chatear en este momento'
                            }
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-2">
                        {usuariosFiltrados.map((usuario) => (
                            <Card
                                key={usuario.id}
                                onClick={() => handleCrearConversacion(usuario.id)}
                                className="p-4 hover:shadow-lg transition-all cursor-pointer hover:border-red-300"
                            >
                                <div className="flex items-center gap-4">
                                    {/* Avatar */}
                                    {usuario.avatar_url ? (
                                        <img
                                            src={usuario.avatar_url}
                                            alt={usuario.nombres}
                                            className="w-14 h-14 rounded-full object-cover flex-shrink-0"
                                        />
                                    ) : (
                                        <div className={`w-14 h-14 bg-gradient-to-br ${getRolColor(usuario.rol)} rounded-full flex items-center justify-center text-white text-2xl flex-shrink-0`}>
                                            {getRolIcon(usuario.rol)}
                                        </div>
                                    )}

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-neutral-900 mb-1">
                                            {usuario.nombres} {usuario.apellidos}
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm px-2 py-1 bg-gray-100 rounded-full text-gray-700 capitalize">
                                                {usuario.rol}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 truncate">{usuario.email}</p>
                                    </div>

                                    {/* Arrow */}
                                    <svg className="w-6 h-6 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

