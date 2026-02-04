'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useOptimizedAuth } from '@/hooks/useOptimizedAuth';
import Image from 'next/image';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { supabase } from '@/lib/supabaseClient';

interface Recordatorio {
    id: string;
    titulo: string;
    descripcion: string | null;
    fecha: string; // YYYY-MM-DD
    usuario_id: string;
    categoria: string;
    created_at: string;
}

interface AgendaItem {
    id: string;
    dateLabel: string;
    title: string;
    subtitle?: string;
    icon: string;
}


function getIconByCategoria(categoria?: string | null) {
    const normalized = String(categoria || '').toLowerCase();
    if (normalized === 'examen') return '🧾';
    if (normalized === 'entrega') return '📦';
    if (normalized === 'reunion') return '👥';
    if (normalized === 'evento') return '📌';
    if (normalized === 'academico') return '📚';
    return '📝';
}

function formatAgendaDate(dateIso: string) {
    const parsed = new Date(`${dateIso}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateIso;
    return parsed.toLocaleDateString('es-ES', { weekday: 'short', day: '2-digit', month: 'short' });
}

function parseRecordatorioDate(value: string) {
    // Soporta 'YYYY-MM-DD' (DATE) y timestamps ISO
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (dateOnlyMatch) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]);
        const day = Number(dateOnlyMatch[3]);
        return new Date(year, month - 1, day);
    }

    return new Date(value);
}

function FocusAgenda({
    agenda,
    isLoading,
}: {
    agenda: AgendaItem[];
    isLoading: boolean;
}) {
    return (
        <div className="bg-white rounded-3xl shadow-lg p-6 md:p-8 mb-8 border border-gray-100 mt-12">
            <div className="text-center mb-6">
                <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Tu Agenda</h3>
                <p className="text-sm text-gray-500 mt-1">próximos:</p>
            </div>

            <div className="flex justify-center py-6 md:py-8">
                <LottieAnimation path="/calendar.json" className="w-32 h-32 md:w-40 md:h-40 min-h-[128px]" />
            </div>

            {isLoading ? (
                <div className="text-sm text-gray-500 py-6 text-center">Cargando agenda...</div>
            ) : agenda.length === 0 ? (
                <div className="text-sm text-gray-500 py-8 flex flex-col items-center text-center gap-4">
                    <p>No hay recordatorios próximos. Puedes crear uno en el calendario.</p>
                </div>
            ) : (
                <div className="relative pl-4 md:pl-8 border-l-2 border-dashed border-gray-200 space-y-6">
                    {agenda.map((item, index) => (
                    <div key={index} className="relative group">
                        {/* Timeline Dot */}
                        <div
                            className={`absolute -left-[calc(1rem+9px)] md:-left-[calc(2rem+9px)] w-4 h-4 rounded-full border-2 border-white shadow-sm bg-brand-blue`}
                        >
                        </div>

                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 -mt-2">
                            <span className="text-xs font-mono font-medium text-gray-400 min-w-[90px]">
                                {item.dateLabel}
                            </span>

                            <div className="flex-1 bg-gray-50 hover:bg-white border border-gray-100 hover:border-blue-100 p-4 rounded-xl transition-all shadow-sm hover:shadow-md cursor-pointer group-hover:scale-[1.01]">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{item.icon}</span>
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-sm md:text-base">{item.title}</h4>
                                            {item.subtitle && (
                                                <p className="text-xs text-blue-600 font-medium">{item.subtitle}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    ))}
                </div>
            )}

            <div className="mt-6 text-center">
                <Link
                    href="/calendario"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-xl transition-colors shadow-sm hover:shadow-md hover:opacity-90"
                    style={{ backgroundColor: '#daa80a', color: '#333' }}
                >
                    <span className="text-lg font-bold leading-none">+</span>
                    Ver calendario completo
                </Link>
            </div>
        </div>
    );
}

export default function Home() {
    const { profile, user } = useOptimizedAuth();
    const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
    const [isLoadingAgenda, setIsLoadingAgenda] = useState(false);
    const usuarioId = user?.id ?? profile?.id ?? null;

    // Obtener saludo según hora
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Buenos días';
        if (hour < 18) return 'Buenas tardes';
        return 'Buenas noches';
    };

    useEffect(() => {
        async function fetchProximosRecordatorios() {
            if (!usuarioId) {
                setRecordatorios([]);
                return;
            }

            try {
                setIsLoadingAgenda(true);

                const { data, error } = await supabase
                    .from('recordatorios_calendario')
                    .select('id, titulo, descripcion, fecha, usuario_id, categoria, created_at')
                    .eq('usuario_id', usuarioId)
                    .order('fecha', { ascending: true })
                    .limit(50);

                // En flujos esperados (sin permisos/sesión o errores transitorios),
                // preferimos fallar en silencio y mostrar agenda vacía.
                if (error) {
                    setRecordatorios([]);
                    return;
                }

                const all = ((data as Recordatorio[]) || []).filter((r) => Boolean(r?.fecha));
                const todayStart = new Date();
                todayStart.setHours(0, 0, 0, 0);

                const upcoming = all
                    .filter((r) => {
                        const d = parseRecordatorioDate(String(r.fecha));
                        if (Number.isNaN(d.getTime())) return false;
                        return d.getTime() >= todayStart.getTime();
                    })
                    .slice(0, 8);

                setRecordatorios(upcoming);
            } catch {
                setRecordatorios([]);
            } finally {
                setIsLoadingAgenda(false);
            }
        }

        fetchProximosRecordatorios();
    }, [usuarioId]);

    const agendaItems = useMemo(() => {
        return recordatorios.map<AgendaItem>((r) => ({
            id: r.id,
            dateLabel: formatAgendaDate(r.fecha),
            title: r.titulo,
            subtitle: r.categoria ? r.categoria.charAt(0).toUpperCase() + r.categoria.slice(1) : undefined,
            icon: getIconByCategoria(r.categoria),
        }));
    }, [recordatorios]);

    return (
        <main className="min-h-screen bg-surface-muted pb-24">
            {/* Hero Section / Welcome - Minimalist */}
            <div className="bg-brand-black text-white px-6 pt-16 pb-20 rounded-b-[3rem] relative overflow-hidden shadow-2xl">
                {/* Background Image */}
                <Image
                    src="/nuevaimagen.webp"
                    alt="Fondo Las Acacias"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-40 pointer-events-none"
                />
                {/* Abstract Shapes */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-yellow/10 rounded-full blur-2xl -ml-10 -mb-10"></div>
                <div className="max-w-4xl mx-auto relative z-10 text-center">
                    <p className="text-gray-400 font-medium text-sm mb-2 uppercase tracking-widest opacity-80">
                        {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">
                        {getGreeting()}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-yellow to-white">{profile?.nombres?.split(' ')[0] || 'Jesús'}</span>.
                    </h1>
                    <p className="text-gray-400 max-w-lg mx-auto text-sm md:text-base font-light">
                        Hoy tienes <strong className="text-white font-semibold">5 eventos</strong> programados y <strong className="text-white font-semibold">2 tareas</strong> pendientes.
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-4 md:px-6">

                {/* Agenda Focus */}
                <FocusAgenda agenda={agendaItems} isLoading={isLoadingAgenda} />

                <div className="mt-12 text-center pb-8 border-t border-gray-200 pt-8">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">
                        Las Acacias &copy; 2026
                    </p>
                </div>
            </div>
        </main>
    );
}
