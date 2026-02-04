'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/cachedSupabaseClient';

export default function InscripcionesModuloPage() {
    const router = useRouter();
    const { profile, loading: authLoading } = useRequireAuth();
    const [stats, setStats] = useState({
        totalAlumnos: 0,
        inscripcionesPendientes: 0,
        citasHoy: 0,
        alumnosPresentes: 0,
    });

    useEffect(() => {
        if (!authLoading && profile?.role !== 'admin') {
            router.push('/');
        } else if (!authLoading) {
            fetchStats();
        }
    }, [authLoading, profile, router]);

    const fetchStats = async () => {
        try {
            // Total alumnos
            const { count: alumnosCount } = await supabase
                .from('users')
                .select('*', { count: 'exact', head: true })
                .eq('role', 'alumno');

            // Inscripciones pendientes
            const { count: pendientesCount } = await supabase
                .from('inscripciones_nuevas')
                .select('*', { count: 'exact', head: true })
                .is('aprobada', null);

            // Citas de hoy
            const today = new Date().toISOString().split('T')[0];
            const { count: citasCount } = await supabase
                .from('inscripciones_nuevas')
                .select('*', { count: 'exact', head: true })
                .eq('fecha_cita', today);

            setStats({
                totalAlumnos: alumnosCount || 0,
                inscripcionesPendientes: pendientesCount || 0,
                citasHoy: citasCount || 0,
                alumnosPresentes: 0, // Se calculará con el módulo de asistencia
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const modules = [
        {
            id: 'alumnos',
            title: 'Gestión de Alumnos',
            description: 'Crear, editar y administrar alumnos del instituto',
            icon: '👥',
            color: 'bg-blue-500',
            colorHover: 'hover:bg-blue-600',
            route: '/admin/inscripciones-modulo/alumnos',
            stat: `${stats.totalAlumnos} alumnos`,
        },
        {
            id: 'solicitudes',
            title: 'Solicitudes de Inscripción',
            description: 'Revisar y aprobar nuevas inscripciones',
            icon: '📝',
            color: 'bg-purple-500',
            colorHover: 'hover:bg-purple-600',
            route: '/admin/inscripciones',
            stat: `${stats.inscripcionesPendientes} pendientes`,
        },
        {
            id: 'citas',
            title: 'Citas Agendadas',
            description: 'Tutorías, reuniones, consultas académicas y entrevistas',
            icon: '📅',
            color: 'bg-green-500',
            colorHover: 'hover:bg-green-600',
            route: '/admin/inscripciones-modulo/citas',
            stat: `${stats.citasHoy} hoy`,
        },
        {
            id: 'asistencia',
            title: 'Entradas y Salidas',
            description: 'Control de asistencia y registro de acceso',
            icon: '🚪',
            color: 'bg-yellow-500',
            colorHover: 'hover:bg-yellow-600',
            route: '/admin/inscripciones-modulo/asistencia',
            stat: `${stats.alumnosPresentes} presentes`,
        },
        {
            id: 'comunicados',
            title: 'Comunicados',
            description: 'Enviar notificaciones y mensajes a alumnos/representantes',
            icon: '📢',
            color: 'bg-red-500',
            colorHover: 'hover:bg-red-600',
            route: '/admin/inscripciones-modulo/comunicados',
            stat: 'Sistema de mensajería',
        },
        {
            id: 'reportes',
            title: 'Reportes',
            description: 'Estadísticas y reportes del módulo de inscripciones',
            icon: '📊',
            color: 'bg-indigo-500',
            colorHover: 'hover:bg-indigo-600',
            route: '/admin/inscripciones-modulo/reportes',
            stat: 'Ver reportes',
        },
    ];

    

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.push('/admin')}
                        className="text-primary hover:text-primary-dark flex items-center gap-2 mb-4 transition-colors"
                    >
                        <span>←</span> Volver al Panel de Admin
                    </button>
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                        🎓 Módulo de Inscripciones
                    </h1>
                    <p className="text-neutral-700 text-lg">
                        Centro de gestión integral de alumnos e inscripciones
                    </p>
                </div>

                {/* Info Card */}
                <Card className="p-6 mb-8 bg-gradient-to-r from-primary to-primary-dark text-white">
                    <div className="flex items-start gap-4">
                        <div className="text-4xl">🎯</div>
                        <div>
                            <h2 className="text-xl font-bold mb-2">Sistema Completo de Gestión</h2>
                            <p className="text-white text-opacity-90">
                                Administra alumnos, procesa inscripciones, gestiona citas, controla asistencia y envía comunicados desde un solo lugar.
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Quick Stats */}
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <Card className="p-6 bg-blue-50 border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-700 mb-1">Total Alumnos</p>
                                <p className="text-3xl font-bold text-blue-900">{stats.totalAlumnos}</p>
                            </div>
                            <div className="text-4xl">👥</div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-purple-50 border-purple-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-purple-700 mb-1">Solicitudes Pendientes</p>
                                <p className="text-3xl font-bold text-purple-900">{stats.inscripcionesPendientes}</p>
                            </div>
                            <div className="text-4xl">📝</div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-green-50 border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-700 mb-1">Citas Hoy</p>
                                <p className="text-3xl font-bold text-green-900">{stats.citasHoy}</p>
                            </div>
                            <div className="text-4xl">📅</div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-yellow-50 border-yellow-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-700 mb-1">Presentes Hoy</p>
                                <p className="text-3xl font-bold text-yellow-900">{stats.alumnosPresentes}</p>
                            </div>
                            <div className="text-4xl">✅</div>
                        </div>
                    </Card>
                </div>

                {/* Módulos */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {modules.map((module) => (
                        <Link key={module.id} href={module.route}>
                            <Card className="p-6 cursor-pointer transition-all hover:shadow-xl hover:scale-[1.02] group h-full">
                                <div className="flex flex-col h-full">
                                    {/* Icon */}
                                    <div className={`w-16 h-16 ${module.color} ${module.colorHover} rounded-2xl flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform mb-4`}>
                                        {module.icon}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-neutral-900 mb-2 flex items-center justify-between">
                                            {module.title}
                                            <svg 
                                                className="w-6 h-6 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" 
                                                fill="none" 
                                                viewBox="0 0 24 24" 
                                                stroke="currentColor"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </h3>
                                        <p className="text-gray-600 text-sm mb-4">
                                            {module.description}
                                        </p>
                                    </div>

                                    {/* Stat */}
                                    <div className="pt-4 border-t">
                                        <p className="text-sm font-semibold text-primary">
                                            {module.stat}
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* Help Card */}
                <Card className="p-6 mt-8 bg-blue-50 border-blue-200">
                    <div className="flex items-start gap-4">
                        <div className="text-3xl">💡</div>
                        <div>
                            <h3 className="font-bold text-blue-900 mb-2">Guía Rápida</h3>
                            <ul className="text-sm text-blue-800 space-y-2">
                                <li>• <strong>Gestión de Alumnos:</strong> CRUD completo, buscar, filtrar y editar información de estudiantes</li>
                                <li>• <strong>Solicitudes:</strong> Aprobar o rechazar nuevas inscripciones con toda la documentación</li>
                                <li>• <strong>Citas:</strong> Ver calendario con tutorías, reuniones, consultas y entrevistas</li>
                                <li>• <strong>Asistencia:</strong> Registrar entradas y salidas, control de acceso en tiempo real</li>
                                <li>• <strong>Comunicados:</strong> Enviar mensajes masivos o individuales a alumnos y representantes</li>
                                <li>• <strong>Reportes:</strong> Estadísticas y análisis del módulo de inscripciones</li>
                            </ul>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}


