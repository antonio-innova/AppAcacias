'use client';

import React, { Suspense, lazy } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { SmartLoadingSpinner, PageLoadingSpinner } from '@/components/ui/SmartLoadingSpinner';
import { usePerformanceOptimizer } from '@/lib/performanceOptimizer';

// Componente de ejemplo para lazy loading
const HeavyComponent = lazy(() => Promise.resolve({
    default: () => (
        <div className="mt-12 p-8 bg-white rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas del Sistema</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">98%</div>
                    <div className="text-sm text-green-700">Disponibilidad</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">1.2s</div>
                    <div className="text-sm text-blue-700">Tiempo de Carga</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">500+</div>
                    <div className="text-sm text-purple-700">Usuarios Activos</div>
                </div>
            </div>
        </div>
    )
}));

export default function OptimizedHomePage() {
    const { connectionStatus } = usePerformanceOptimizer();
    
    const modules = [
        { 
            title: 'Autenticación', 
            href: '/login', 
            desc: 'Login y Registro de Nuevo Alumno', 
            icon: '🔐',
            priority: 'high' // Carga prioritaria
        },
        { 
            title: 'Cafetín', 
            href: '/cafetin', 
            desc: 'Menú y Pedidos', 
            icon: '🍔',
            priority: 'medium'
        },
        { 
            title: 'Pagos', 
            href: '/pagos', 
            desc: 'Registro de Pagos y Cobranza', 
            icon: '💰',
            priority: 'medium'
        },
        { 
            title: 'Académico', 
            href: '/academico', 
            desc: 'Notas y Asistencia', 
            icon: '📚',
            priority: 'high'
        },
        { 
            title: 'Admin', 
            href: '/admin/users', 
            desc: 'Gestión de Usuarios', 
            icon: '⚙️',
            priority: 'low'
        },
        { 
            title: 'Social', 
            href: '/red-social', 
            desc: 'Noticias y Comunidad', 
            icon: '📢',
            priority: 'low'
        },
    ];

    // Separar módulos por prioridad para carga progresiva
    const highPriorityModules = modules.filter(m => m.priority === 'high');
    const mediumPriorityModules = modules.filter(m => m.priority === 'medium');
    const lowPriorityModules = modules.filter(m => m.priority === 'low');

    const ModuleCard = ({ mod }: { mod: typeof modules[0] }) => (
        <Link key={mod.href} href={mod.href} className="block group">
            <Card className="h-full transition-all duration-200 transform group-hover:-translate-y-1 group-hover:shadow-lg group-active:scale-95">
                <div className="flex flex-col items-center text-center p-6">
                    <div className="text-4xl mb-4 transition-transform group-hover:scale-110">
                        {mod.icon}
                    </div>
                    <h2 className="text-xl font-semibold mb-2 text-neutral-900 group-hover:text-primary-mustard transition-colors">
                        {mod.title}
                    </h2>
                    <p className="text-neutral-700 text-sm leading-relaxed">{mod.desc}</p>
                </div>
            </Card>
        </Link>
    );

    return (
        <main className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-gray-50 to-gray-100">
            <div className="max-w-6xl mx-auto">
                {/* Header con indicador de conexión */}
                <div className="text-center mb-12">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <h1 className="text-4xl md:text-5xl font-bold text-primary-mustard">Las Acacias</h1>
                        <div className={`w-3 h-3 rounded-full ${
                            connectionStatus === 'online' ? 'bg-green-500' :
                            connectionStatus === 'slow' ? 'bg-yellow-500 animate-pulse' :
                            'bg-red-500 animate-ping'
                        }`} title={`Conexión: ${connectionStatus}`}></div>
                    </div>
                    <p className="text-xl text-neutral-700 max-w-2xl mx-auto">
                        Plataforma de Gestión Escolar Integral
                    </p>
                    
                    {/* Indicador de estado de conexión */}
                    {connectionStatus !== 'online' && (
                        <div className={`mt-4 px-4 py-2 rounded-lg text-sm ${
                            connectionStatus === 'slow' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                        }`}>
                            {connectionStatus === 'slow' ? 
                                '🐌 Conexión lenta - Algunas funciones pueden tardar más' :
                                '📡 Sin conexión - Funcionalidad limitada'
                            }
                        </div>
                    )}
                </div>

                {/* Módulos de alta prioridad - Carga inmediata */}
                <div className="mb-8">
                    <h2 className="text-lg font-semibold text-gray-700 mb-4">Acceso Rápido</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {highPriorityModules.map((mod) => (
                            <ModuleCard key={mod.href} mod={mod} />
                        ))}
                    </div>
                </div>

                {/* Módulos de prioridad media - Carga con Suspense */}
                <Suspense fallback={
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {mediumPriorityModules.map((_, index) => (
                            <div key={index} className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
                        ))}
                    </div>
                }>
                    <div className="mb-8">
                        <h2 className="text-lg font-semibold text-gray-700 mb-4">Servicios</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {mediumPriorityModules.map((mod) => (
                                <ModuleCard key={mod.href} mod={mod} />
                            ))}
                        </div>
                    </div>
                </Suspense>

                {/* Módulos de baja prioridad - Carga diferida */}
                <Suspense fallback={
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                        {lowPriorityModules.map((_, index) => (
                            <div key={index} className="h-32 bg-gray-200 rounded-lg animate-pulse"></div>
                        ))}
                    </div>
                }>
                    <div className="mb-8">
                        <h2 className="text-lg font-semibold text-gray-700 mb-4">Administración</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {lowPriorityModules.map((mod) => (
                                <ModuleCard key={mod.href} mod={mod} />
                            ))}
                        </div>
                    </div>
                </Suspense>

                {/* Componente pesado con lazy loading */}
                <Suspense fallback={
                    <div className="mt-12 p-8 bg-white rounded-lg shadow-sm">
                        <div className="animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                            <div className="space-y-2">
                                <div className="h-3 bg-gray-200 rounded"></div>
                                <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                            </div>
                        </div>
                    </div>
                }>
                    <HeavyComponent />
                </Suspense>

                {/* Footer */}
                <footer className="mt-16 text-center">
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <p className="text-sm text-gray-500 mb-2">
                            &copy; {new Date().getFullYear()} Las Acacias. Todos los derechos reservados.
                        </p>
                        <div className="flex justify-center gap-4 text-xs text-gray-400">
                            <span>Versión 2.0</span>
                            <span>•</span>
                            <span>Optimizado para móvil</span>
                            <span>•</span>
                            <span className={connectionStatus === 'online' ? 'text-green-600' : 'text-red-600'}>
                                {connectionStatus === 'online' ? 'En línea' : 'Fuera de línea'}
                            </span>
                        </div>
                    </div>
                </footer>
            </div>
        </main>
    );
}
