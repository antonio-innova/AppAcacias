'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { useRequireAuth } from '@/hooks/useAuth';

export default function AdminDashboardPage() {
    const router = useRouter();
    const { profile, loading } = useRequireAuth();

    useEffect(() => {
        if (!loading && profile?.role !== 'admin') {
            router.push('/');
        }
    }, [loading, profile, router]);

    const modules = [
        {
            id: 'personal',
            title: 'Gestión de Personal',
            description: 'Crear, editar y eliminar usuarios. Asignar roles y permisos.',
            icon: '👥',
            color: 'bg-blue-500',
            colorHover: 'hover:bg-blue-600',
            route: '/admin/personal',
        },
        {
            id: 'renovaciones',
            title: 'Renovaciones Pendientes',
            description: 'Aprobar o rechazar renovaciones de matrícula de alumnos.',
            icon: '📋',
            color: 'bg-green-500',
            colorHover: 'hover:bg-green-600',
            route: '/admin/renovaciones',
        },
        {
            id: 'inscripciones',
            title: 'Nuevas Inscripciones',
            description: 'Revisar y aprobar solicitudes de nuevos alumnos.',
            icon: '📝',
            color: 'bg-purple-500',
            colorHover: 'hover:bg-purple-600',
            route: '/admin/inscripciones',
        },
        {
            id: 'configuracion',
            title: 'Configuración',
            description: 'Ajustes del sistema, períodos académicos y parámetros.',
            icon: '⚙️',
            color: 'bg-gray-500',
            colorHover: 'hover:bg-gray-600',
            route: '/admin/configuracion',
        },
    ];

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
                        ⚙️ Panel de Administración
                    </h1>
                    <p className="text-neutral-700 text-lg">
                        Bienvenido, <strong>{profile?.nombres || 'Admin'}</strong>. Gestiona todos los aspectos del sistema.
                    </p>
                </div>

                {/* Info Card */}
                <Card className="p-6 mb-8 bg-gradient-to-r from-primary to-primary-dark text-white">
                    <div className="flex items-start gap-4">
                        <div className="text-4xl">🎯</div>
                        <div>
                            <h2 className="text-xl font-bold mb-2">Control Total del Sistema</h2>
                            <p className="text-white text-opacity-90">
                                Desde este panel puedes administrar usuarios, revisar solicitudes, configurar el sistema y mucho más.
                            </p>
                        </div>
                    </div>
                </Card>

                {/* Módulos de Administración */}
                <div className="grid md:grid-cols-2 gap-6">
                    {modules.map((module) => (
                        <Link key={module.id} href={module.route}>
                            <Card className="p-6 cursor-pointer transition-all hover:shadow-xl hover:scale-[1.02] group h-full">
                                <div className="flex items-start gap-4">
                                    {/* Icon */}
                                    <div className={`w-16 h-16 ${module.color} ${module.colorHover} rounded-2xl flex items-center justify-center text-3xl shadow-lg group-hover:scale-110 transition-transform`}>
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
                                        <p className="text-gray-600 text-sm">
                                            {module.description}
                                        </p>
                                    </div>
                                </div>
                            </Card>
                        </Link>
                    ))}
                </div>

                {/* Quick Stats */}
                <div className="mt-8 grid md:grid-cols-3 gap-6">
                    <Card className="p-6 bg-blue-50 border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-700 mb-1">Usuarios Activos</p>
                                <p className="text-3xl font-bold text-blue-900">-</p>
                            </div>
                            <div className="text-4xl">👥</div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-yellow-50 border-yellow-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-yellow-700 mb-1">Pendientes</p>
                                <p className="text-3xl font-bold text-yellow-900">-</p>
                            </div>
                            <div className="text-4xl">⏳</div>
                        </div>
                    </Card>

                    <Card className="p-6 bg-green-50 border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-700 mb-1">Aprobados Hoy</p>
                                <p className="text-3xl font-bold text-green-900">-</p>
                            </div>
                            <div className="text-4xl">✅</div>
                        </div>
                    </Card>
                </div>

                {/* Help Card */}
                <Card className="p-6 mt-8 bg-purple-50 border-purple-200">
                    <div className="flex items-start gap-4">
                        <div className="text-3xl">💡</div>
                        <div>
                            <h3 className="font-bold text-purple-900 mb-2">Ayuda Rápida</h3>
                            <ul className="text-sm text-purple-800 space-y-2">
                                <li>• <strong>Gestión de Personal:</strong> Administra todos los usuarios del sistema</li>
                                <li>• <strong>Renovaciones:</strong> Aprueba o rechaza renovaciones de matrícula</li>
                                <li>• <strong>Inscripciones:</strong> Procesa nuevas solicitudes de ingreso</li>
                                <li>• <strong>Configuración:</strong> Ajusta parámetros del sistema</li>
                            </ul>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
}

