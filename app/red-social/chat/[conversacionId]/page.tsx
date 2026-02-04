'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Mensaje {
    id: string;
    remitente_id: string;
    contenido: string;
    fecha_envio: string;
    leido: boolean;
}

interface Participante {
    id: string;
    nombres: string;
    apellidos: string;
    rol: string;
    email?: string;
    avatar_url?: string | null;
}

export default function ConversacionPage() {
    const router = useRouter();
    const params = useParams();
    const conversacionId = params?.conversacionId as string;
    const { user, profile, loading: authLoading } = useRequireAuth();
    const [mensajes, setMensajes] = useState<Mensaje[]>([]);
    const [nuevoMensaje, setNuevoMensaje] = useState('');
    const [participante, setParticipante] = useState<Participante | null>(null);
    const [remitentesInfo, setRemitentesInfo] = useState<Record<string, { nombres: string; apellidos: string }>>({});
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!authLoading && user && conversacionId) {
            fetchConversacion();
            fetchMensajes();
            subscribeToMensajes();
            marcarMensajesComoLeidos();
        }

        return () => {
            // Cleanup subscription
            supabase.channel(`mensajes:conversacion_id=eq.${conversacionId}`).unsubscribe();
        };
    }, [authLoading, user, conversacionId]);

    useEffect(() => {
        scrollToBottom();
    }, [mensajes]);

    // Cargar nombres de remitentes (por si algunos mensajes vienen con remitente distinto al participante)
    useEffect(() => {
        const cargarRemitentes = async () => {
            if (!mensajes.length) return;
            const ids = Array.from(
                new Set(
                    mensajes
                        .map((m) => (m.remitente_id || (m as any).emisor_id) as string)
                        .filter((id) => id && id !== user?.id && !remitentesInfo[id])
                )
            );
            if (!ids.length) return;

            const { data } = await supabase
                .from('profiles')
                .select('id, full_name, email')
                .in('id', ids);

            const mapa: Record<string, { nombres: string; apellidos: string }> = {};
            (data || []).forEach((u: any) => {
                const base = u.full_name?.trim() || u.email || 'Usuario';
                const [nombre, ...resto] = base.split(' ');
                mapa[u.id] = { nombres: nombre || base, apellidos: resto.join(' ').trim() };
            });
            if (Object.keys(mapa).length) {
                setRemitentesInfo((prev) => ({ ...prev, ...mapa }));
            }
        };
        cargarRemitentes();
    }, [mensajes, user?.id, remitentesInfo]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchConversacion = async () => {
        try {
            const { data: conv, error } = await supabase
                .from('conversaciones')
                .select('*')
                .eq('id', conversacionId)
                .single();

            if (error) throw error;

            // Determinar quién es el otro participante
            const otroUsuarioId = conv.usuario1_id === user?.id ? conv.usuario2_id : conv.usuario1_id;

            // Obtener info del otro usuario (usar profiles)
            // Primero profiles
            const { data: otroUsuario } = await supabase
                .from('profiles')
                .select('id, full_name, role, email, avatar_url')
                .eq('id', otroUsuarioId)
                .maybeSingle();

            let userInfo = otroUsuario;

            const fullName = userInfo?.full_name?.trim();
            const email = userInfo?.email || '';
            const nombrePorDefecto = fullName || email || 'Usuario';
            const [primerNombre, ...resto] = nombrePorDefecto.split(' ');
            const apellidos = resto.join(' ').trim();

            setParticipante({
                id: userInfo?.id || '',
                nombres: primerNombre || nombrePorDefecto,
                apellidos: apellidos,
                rol: userInfo?.role || '',
                email: email,
                avatar_url: userInfo?.avatar_url
            });

        } catch (error: any) {
            console.error('Error fetching conversacion:', error);
            setToast({ message: 'Error al cargar conversación', type: 'error' });
        }
    };

    const fetchMensajes = async () => {
        try {
            setLoading(true);

            const { data, error } = await supabase
                .from('mensajes')
                .select('*')
                .eq('conversacion_id', conversacionId)
                .order('fecha_envio', { ascending: true });

            if (error) throw error;
            setMensajes(data || []);

        } catch (error: any) {
            console.error('Error fetching mensajes:', error);
            setToast({ message: 'Error al cargar mensajes', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const subscribeToMensajes = () => {
        // Suscribirse a nuevos mensajes en tiempo real
        const channel = supabase
            .channel(`mensajes:conversacion_id=eq.${conversacionId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'mensajes',
                    filter: `conversacion_id=eq.${conversacionId}`
                },
                (payload: any) => {
                    const nuevoMensaje = payload.new as Mensaje;
                    setMensajes((prev) => [...prev, nuevoMensaje]);

                    // Si el mensaje no es del usuario actual, marcarlo como leído
                    if (nuevoMensaje.remitente_id !== user?.id) {
                        marcarMensajeComoLeido(nuevoMensaje.id);
                    }
                }
            )
            .subscribe();
    };

    const marcarMensajesComoLeidos = async () => {
        try {
            await supabase
                .from('mensajes')
                .update({ leido: true })
                .eq('conversacion_id', conversacionId)
                .neq('remitente_id', user?.id)
                .eq('leido', false);
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    };

    const marcarMensajeComoLeido = async (mensajeId: string) => {
        try {
            await supabase
                .from('mensajes')
                .update({ leido: true })
                .eq('id', mensajeId);
        } catch (error) {
            console.error('Error marking message as read:', error);
        }
    };

    const handleEnviarMensaje = async () => {
        if (!nuevoMensaje.trim() || !participante) return;

        try {
            // Insertar mensaje
            const { error: mensajeError } = await supabase
                .from('mensajes')
                .insert({
                    conversacion_id: conversacionId,
                    remitente_id: user?.id,
                    contenido: nuevoMensaje.trim(),
                    leido: false
                });

            if (mensajeError) throw mensajeError;

            // Refrescar lista por si el evento realtime tarda
            await fetchMensajes();

            setNuevoMensaje('');

        } catch (error: any) {
            console.error('Error sending message:', error);
            setToast({ message: 'Error al enviar mensaje', type: 'error' });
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



    if (!participante) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Card className="p-12 text-center">
                    <p className="text-gray-600">Conversación no encontrada</p>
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
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-4 sticky top-16 z-10">
                <div className="max-w-4xl mx-auto flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div className="flex items-center gap-3 flex-1">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-2xl">
                            {getRolIcon(participante.rol)}
                        </div>
                        <div>
                            <h1 className="text-lg font-bold">
                                {participante.nombres} {participante.apellidos}
                            </h1>
                            <p className="text-sm text-white/80 capitalize">{participante.rol}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mensajes */}
            <div className="flex-1 overflow-y-auto px-6 py-6 max-w-4xl mx-auto w-full">
                {mensajes.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-6xl mb-4">💬</div>
                        <p className="text-gray-500">Sin mensajes aún</p>
                        <p className="text-sm text-gray-400">Envía el primer mensaje para iniciar la conversación</p>
                    </div>
                ) : (
                    <div className="space-y-4 pb-6">
                        {mensajes.map((mensaje) => {
                            // compat: algunos registros usan remitente_id, otros emisor_id
                            const remitenteId = mensaje.remitente_id || (mensaje as any).emisor_id;
                            const esMio = remitenteId === user?.id;

                            let nombreRemitente = esMio
                                ? `${profile?.nombres || profile?.full_name || 'Yo'}`
                                : `${participante.nombres}${participante.apellidos ? ` ${participante.apellidos}` : ''}`;

                            // Si no es mío y no coincide con participante, buscar en cache por remitenteId
                            if (!esMio && remitenteId && remitenteId !== participante.id) {
                                const cache = remitentesInfo[remitenteId];
                                if (cache) {
                                    nombreRemitente = `${cache.nombres}${cache.apellidos ? ` ${cache.apellidos}` : ''}`;
                                }
                            }

                            return (
                                <div
                                    key={mensaje.id}
                                    className={`flex ${esMio ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex gap-2 max-w-[70%] ${esMio ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white ${esMio
                                            ? 'bg-gradient-to-br from-blue-400 to-purple-500'
                                            : 'bg-gradient-to-br from-red-400 to-orange-500'
                                            }`}>
                                            {esMio
                                                ? (profile?.nombres?.charAt(0) || 'U')
                                                : nombreRemitente.charAt(0) || 'U'
                                            }
                                        </div>
                                        <div>
                                            <div className={`text-xs mb-1 px-1 ${esMio ? 'text-right text-gray-500' : 'text-left text-gray-500'}`}>
                                                {nombreRemitente}
                                            </div>
                                            <div className={`rounded-2xl px-4 py-3 shadow-sm ${esMio
                                                ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                                                : 'bg-white text-gray-800'
                                                }`}>
                                                <p className="whitespace-pre-wrap break-words">{mensaje.contenido}</p>
                                            </div>
                                            <div className={`flex items-center gap-1 mt-1 px-2 text-xs text-gray-500 ${esMio ? 'justify-end' : 'justify-start'
                                                }`}>
                                                <span>
                                                    {new Date(mensaje.fecha_envio).toLocaleTimeString('es-ES', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                                {esMio && (
                                                    <span>
                                                        {mensaje.leido ? '✓✓' : '✓'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input de mensaje */}
            <div className="bg-white border-t px-6 py-4 sticky bottom-0">
                <div className="max-w-4xl mx-auto flex gap-3">
                    <input
                        type="text"
                        value={nuevoMensaje}
                        onChange={(e) => setNuevoMensaje(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleEnviarMensaje()}
                        placeholder="Escribe un mensaje..."
                        className="flex-1 px-6 py-3 border-2 border-gray-200 rounded-full focus:border-red-500 focus:outline-none"
                    />
                    <button
                        onClick={handleEnviarMensaje}
                        disabled={!nuevoMensaje.trim()}
                        className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center transition-colors shadow-lg"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                    </button>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

