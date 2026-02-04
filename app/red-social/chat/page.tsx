'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';
import { optimizedSupabase } from '@/lib/optimizedSupabaseClient';

interface Conversacion {
    id: string;
    participante: {
        id: string;
        nombres: string;
        apellidos: string;
        rol: string;
        email?: string;
        avatar_url?: string | null;
    };
    ultimo_mensaje: {
        contenido: string;
        fecha: string;
        leido: boolean;
    } | null;
    mensajes_no_leidos: number;
}

interface Usuario {
    id: string;
    nombres: string;
    apellidos: string;
    rol: string;
    email: string;
    avatar_url?: string | null;
}

export default function ChatPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Estados para el modal de contactos
    const [showContactsModal, setShowContactsModal] = useState(false);
    const [allUsers, setAllUsers] = useState<Usuario[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [contactSearchTerm, setContactSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState<string>('todos');

    useEffect(() => {
        if (!authLoading && profile) {
            fetchConversaciones();
        }
    }, [authLoading, profile]);

    useEffect(() => {
        if (showContactsModal && allUsers.length === 0) {
            fetchAllUsers();
        }
    }, [showContactsModal]);

    const fetchConversaciones = async () => {
        try {
            setLoading(true);

            // Obtener conversaciones donde el usuario participa
            const { data: conversacionesData, error: conversacionesError } = await supabase
                .from('conversaciones')
                .select(`
                    id,
                    usuario1_id,
                    usuario2_id,
                    updated_at
                `)
                .or(`usuario1_id.eq.${user?.id},usuario2_id.eq.${user?.id}`)
                // Ordenar por updated_at (columna existente)
                .order('updated_at', { ascending: false });

            if (conversacionesError) throw conversacionesError;

            // Para cada conversación, obtener info del otro participante y último mensaje
            const conversacionesConInfo = await Promise.all(
                (conversacionesData || []).map(async (conv: any) => {
                    // Determinar quién es el otro participante
                    const otroUsuarioId = conv.usuario1_id === user?.id ? conv.usuario2_id : conv.usuario1_id;

                    // Obtener info del otro usuario (usar profiles: full_name, role, email)
                    // Intentar profiles
                    const { data: otroUsuario } = await supabase
                        .from('profiles')
                        .select('id, full_name, role, email, avatar_url')
                        .eq('id', otroUsuarioId)
                        .maybeSingle();
                    let userInfo = otroUsuario;

                    // Obtener último mensaje
                    const { data: ultimoMensaje } = await supabase
                        .from('mensajes')
                        .select('contenido, fecha_envio, leido')
                        .eq('conversacion_id', conv.id)
                        .order('fecha_envio', { ascending: false })
                        .limit(1)
                        .maybeSingle();

                    // Contar mensajes no leídos
                    const { count: noLeidos } = await supabase
                        .from('mensajes')
                        .select('*', { count: 'exact', head: true })
                        .eq('conversacion_id', conv.id)
                        .neq('remitente_id', user?.id)
                        .eq('leido', false);

                    return {
                        id: conv.id,
                        participante: userInfo ? {
                            id: userInfo.id,
                            nombres: (userInfo.full_name || userInfo.email || 'Usuario').split(' ')[0],
                            apellidos: (userInfo.full_name || '').split(' ').slice(1).join(' '),
                            rol: userInfo.role || '',
                            email: userInfo.email,
                            avatar_url: userInfo.avatar_url
                        } : { id: '', nombres: 'Usuario', apellidos: 'Desconocido', rol: '', email: '', avatar_url: '' },
                        ultimo_mensaje: ultimoMensaje ? {
                            contenido: ultimoMensaje.contenido,
                            fecha: ultimoMensaje.fecha_envio,
                            leido: ultimoMensaje.leido
                        } : null,
                        mensajes_no_leidos: noLeidos || 0
                    };
                })
            );

            setConversaciones(conversacionesConInfo);

        } catch (error: any) {
            console.error('Error fetching conversaciones:', error);
            setToast({ message: 'Error al cargar conversaciones', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const fetchAllUsers = async () => {
        try {
            setUsersLoading(true);
            console.log('👥 [Chat] Cargando usuarios con sistema optimizado...');

            // Usar el cliente optimizado de Supabase
            const { data: perfiles, error: perfilesError, fromCache } = await optimizedSupabase.optimizedQuery<any>(
                'profiles',
                {
                    select: 'id, full_name, role, email, avatar_url',
                    filters: [
                        { column: 'id', operator: 'neq', value: user?.id }
                    ],
                    orderBy: { column: 'full_name', ascending: true },
                    limit: 500, // Límite razonable
                    useCache: true,
                    cacheTTL: 10 * 60 * 1000 // 10 minutos de caché
                }
            );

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

            setAllUsers(usuariosPerfil);
            console.log(`✅ [Chat] ${usuariosPerfil.length} usuarios cargados ${fromCache ? '(desde caché)' : '(desde BD)'}`);

        } catch (error: any) {
            console.error('❌ [Chat] Error fetching all users:', error);
            setToast({ message: 'Error al cargar usuarios', type: 'error' });
        } finally {
            setUsersLoading(false);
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
                // Ya existe, cerrar modal y redirigir
                setShowContactsModal(false);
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
            setShowContactsModal(false);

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

    // Filtros para conversaciones
    const conversacionesFiltradas = searchTerm === ''
        ? conversaciones
        : conversaciones.filter(c =>
            `${c.participante.nombres} ${c.participante.apellidos}`.toLowerCase().includes(searchTerm.toLowerCase())
        );

    // Filtros para contactos
    const usuariosFiltrados = allUsers.filter(user => {
        const matchesSearch = contactSearchTerm === '' ||
            `${user.nombres} ${user.apellidos}`.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
            user.rol.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(contactSearchTerm.toLowerCase());

        const matchesRole = selectedRole === 'todos' || user.rol === selectedRole;

        return matchesSearch && matchesRole;
    });

    // Obtener roles únicos para el filtro
    const rolesUnicos = ['todos', ...Array.from(new Set(allUsers.map(user => user.rol)))];

    const totalNoLeidos = conversaciones.reduce((sum, c) => sum + c.mensajes_no_leidos, 0);



    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-red-500 text-white px-6 py-4 sticky top-0 z-10">
                <div className="max-w-3xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                            <span className="text-red-500 font-bold text-lg">💬</span>
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">
                                Chat Institucional
                            </h1>
                            {totalNoLeidos > 0 && (
                                <p className="text-sm text-white/80">
                                    {totalNoLeidos} {totalNoLeidos === 1 ? 'mensaje nuevo' : 'mensajes nuevos'}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Botón Buscar Contactos */}
                        <button
                            onClick={() => setShowContactsModal(true)}
                            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                            title="Buscar contactos"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </button>
                        {/* Botón Nueva Conversación */}
                        <button
                            onClick={() => router.push('/red-social/chat/nuevo')}
                            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                            title="Nueva conversación"
                        >
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto p-4">
                {/* Buscador */}
                <div className="relative mb-6">
                    <input
                        type="text"
                        placeholder="Buscar conversación..."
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

                {/* Lista de Conversaciones */}
                {conversacionesFiltradas.length === 0 ? (
                    <Card className="p-12 text-center">
                        <div className="text-6xl mb-4">💬</div>
                        <h3 className="text-xl font-bold text-neutral-900 mb-2">
                            {searchTerm ? 'No se encontraron conversaciones' : 'Sin conversaciones'}
                        </h3>
                        <p className="text-gray-600">
                            {searchTerm
                                ? 'Intenta con otro término de búsqueda'
                                : 'Inicia una conversación desde el directorio de contactos'
                            }
                        </p>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {conversacionesFiltradas.map((conversacion) => (
                            <Link key={conversacion.id} href={`/red-social/chat/${conversacion.id}`} className="block">
                                <Card className={`p-5 hover:shadow-lg transition-all cursor-pointer ${conversacion.mensajes_no_leidos > 0 ? 'bg-red-50 border-red-200' : ''
                                    }`}>
                                    <div className="flex items-center gap-5">
                                        {/* Avatar */}
                                        <div className="relative flex-shrink-0">
                                            <div className="w-14 h-14 bg-gradient-to-br from-red-400 to-orange-500 rounded-full flex items-center justify-center text-white text-2xl">
                                                {getRolIcon(conversacion.participante.rol)}
                                            </div>
                                            {conversacion.mensajes_no_leidos > 0 && (
                                                <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                                    {conversacion.mensajes_no_leidos}
                                                </div>
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <h3 className={`font-bold text-neutral-900 ${conversacion.mensajes_no_leidos > 0 ? 'text-red-600' : ''
                                                    }`}>
                                                    {conversacion.participante.nombres} {conversacion.participante.apellidos}
                                                </h3>
                                                {conversacion.ultimo_mensaje && (
                                                    <span className="text-xs text-gray-500">
                                                        {new Date(conversacion.ultimo_mensaje.fecha).toLocaleDateString('es-ES', {
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-600 mb-1 capitalize">
                                                {conversacion.participante.rol}
                                            </p>
                                            {conversacion.ultimo_mensaje ? (
                                                <p className={`text-sm truncate ${conversacion.mensajes_no_leidos > 0
                                                        ? 'text-red-600 font-semibold'
                                                        : 'text-gray-500'
                                                    }`}>
                                                    {conversacion.ultimo_mensaje.contenido}
                                                </p>
                                            ) : (
                                                <p className="text-sm text-gray-400 italic">
                                                    Sin mensajes aún
                                                </p>
                                            )}
                                        </div>

                                        {/* Arrow */}
                                        <svg className="w-6 h-6 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </Card>
                            </Link>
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
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span className="text-xs">Red Social</span>
                    </button>
                    <button
                        onClick={() => router.push('/red-social/chat')}
                        className="flex flex-col items-center text-red-500"
                    >
                        <div className="relative">
                            <svg className="w-6 h-6 mb-1" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
                            </svg>
                            {totalNoLeidos > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                    {totalNoLeidos}
                                </span>
                            )}
                        </div>
                        <span className="text-xs font-semibold">Chat</span>
                    </button>
                    <button
                        onClick={() => router.push('/red-social/radio')}
                        className="flex flex-col items-center text-gray-400"
                    >
                        <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                        </svg>
                        <span className="text-xs">Radio</span>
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

            {/* Modal de Búsqueda de Contactos */}
            {showContactsModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
                        {/* Header del Modal */}
                        <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold">Buscar Contactos</h2>
                                    <p className="text-sm text-white/80">
                                        {usuariosFiltrados.length} de {allUsers.length} usuarios
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowContactsModal(false)}
                                    className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Filtros */}
                        <div className="p-6 border-b border-gray-200">
                            {/* Buscador */}
                            <div className="relative mb-4">
                                <input
                                    type="text"
                                    placeholder="Buscar por nombre, rol o email..."
                                    value={contactSearchTerm}
                                    onChange={(e) => setContactSearchTerm(e.target.value)}
                                    className="w-full px-12 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-red-500 focus:outline-none"
                                />
                                <svg
                                    className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>

                            {/* Filtro por Rol */}
                            <div className="flex flex-wrap gap-2">
                                {rolesUnicos.map((rol) => (
                                    <button
                                        key={rol}
                                        onClick={() => setSelectedRole(rol)}
                                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${selectedRole === rol
                                                ? 'bg-red-500 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {rol === 'todos' ? 'Todos' : rol.charAt(0).toUpperCase() + rol.slice(1)}
                                        {rol !== 'todos' && (
                                            <span className="ml-1 text-xs opacity-75">
                                                ({allUsers.filter(u => u.rol === rol).length})
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Lista de Usuarios */}
                        <div className="overflow-y-auto max-h-96">
                            {usersLoading ? (
                                <div className="p-12 text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
                                    <p className="text-gray-600">Cargando usuarios...</p>
                                </div>
                            ) : usuariosFiltrados.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="text-6xl mb-4">👥</div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">
                                        No se encontraron usuarios
                                    </h3>
                                    <p className="text-gray-600">
                                        Intenta con otros filtros o términos de búsqueda
                                    </p>
                                </div>
                            ) : (
                                <div className="p-4">
                                    <div className="space-y-2">
                                        {usuariosFiltrados.map((usuario) => (
                                            <div
                                                key={usuario.id}
                                                onClick={() => handleCrearConversacion(usuario.id)}
                                                className="p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors border border-gray-100 hover:border-red-200"
                                            >
                                                <div className="flex items-center gap-3">
                                                    {/* Avatar */}
                                                    {usuario.avatar_url ? (
                                                        <img
                                                            src={usuario.avatar_url}
                                                            alt={usuario.nombres}
                                                            className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                                                        />
                                                    ) : (
                                                        <div className={`w-12 h-12 bg-gradient-to-br ${getRolColor(usuario.rol)} rounded-full flex items-center justify-center text-white text-lg flex-shrink-0`}>
                                                            {getRolIcon(usuario.rol)}
                                                        </div>
                                                    )}

                                                    {/* Info */}
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-semibold text-gray-900">
                                                            {usuario.nombres} {usuario.apellidos}
                                                        </h4>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-700 capitalize">
                                                                {usuario.rol}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-gray-500 mt-1 truncate">
                                                            {usuario.email}
                                                        </p>
                                                    </div>

                                                    {/* Botón de Chat */}
                                                    <div className="flex-shrink-0">
                                                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                                            <svg className="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

