'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Toast } from '@/components/ui/Toast';
import { LottieAnimation } from '@/components/ui/LottieAnimation';
import { useRequireAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabaseClient';

interface Alumno {
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    fecha_nacimiento: string;
    grado: string;
    seccion: string;
    status: string;
    created_at: string;
}

export default function GestionAlumnosPage() {
    const router = useRouter();
    const { user, profile, loading: authLoading } = useRequireAuth(['admin']);
    const [alumnos, setAlumnos] = useState<Alumno[]>([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [filtroGrado, setFiltroGrado] = useState('todos');
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        if (!authLoading && profile) {
            fetchAlumnos();
        }
    }, [authLoading, profile, filtroGrado]);

    const fetchAlumnos = async () => {
        try {
            setLoading(true);

            let query = supabase
                .from('alumnos')
                .select('*')
                .order('created_at', { ascending: false });

            if (filtroGrado !== 'todos') {
                query = query.eq('grado', filtroGrado);
            }

            const { data, error } = await query;

            if (error) throw error;
            setAlumnos(data || []);

        } catch (error: any) {
            console.error('Error fetching alumnos:', error);
            setToast({ message: 'Error al cargar alumnos', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        const colors: { [key: string]: string } = {
            'activo': 'bg-green-100 text-green-700',
            'inscrito': 'bg-blue-100 text-blue-700',
            'retirado': 'bg-red-100 text-red-700',
            'pendiente': 'bg-yellow-100 text-yellow-700'
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    const alumnosFiltrados = alumnos.filter(a =>
        (a.nombres + ' ' + a.apellidos).toLowerCase().includes(busqueda.toLowerCase()) ||
        a.cedula?.toLowerCase().includes(busqueda.toLowerCase())
    );

    const grados = ['todos', '1er', '2do', '3er', '4to', '5to', '6to'];

    

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b px-6 py-4">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-sm text-gray-600 mb-1">Administración</h2>
                    <h1 className="text-2xl font-bold text-neutral-900">
                        Gestión de Alumnos
                    </h1>
                </div>
            </div>

            <div className="max-w-7xl mx-auto p-6">
                {/* Búsqueda y filtros */}
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Buscar por nombre o cédula..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500"
                        />
                        <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <button
                        onClick={() => router.push('/admin/inscripciones-modulo/alumnos/nuevo')}
                        className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-colors"
                    >
                        + Nuevo Alumno
                    </button>
                </div>

                {/* Filtros por grado */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                    {grados.map(grado => (
                        <button
                            key={grado}
                            onClick={() => setFiltroGrado(grado)}
                            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                                filtroGrado === grado
                                    ? 'bg-red-600 text-white'
                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            {grado === 'todos' ? 'Todos' : `${grado} Grado`}
                        </button>
                    ))}
                </div>

                {/* Grid de alumnos */}
                {alumnosFiltrados.length === 0 ? (
                    <Card className="p-12 text-center flex flex-col items-center">
                        <LottieAnimation
                            path="/school.json"
                            className="w-32 h-32 sm:w-40 sm:h-40 mb-4"
                        />
                        <p className="text-gray-500">No se encontraron alumnos</p>
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {alumnosFiltrados.map((alumno) => (
                            <Card key={alumno.id} className="p-6 hover:shadow-xl transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                                            {(alumno.nombres?.charAt(0) || '')}{(alumno.apellidos?.charAt(0) || '')}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">
                                                {alumno.nombres} {alumno.apellidos}
                                            </h3>
                                            <p className="text-xs text-gray-500">{alumno.cedula}</p>
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(alumno.status)}`}>
                                        {alumno.status?.toUpperCase()}
                                    </span>
                                </div>

                                <div className="space-y-2 text-sm text-gray-600 mb-4">
                                    <p>📚 {alumno.grado} Grado - Sección {alumno.seccion}</p>
                                    <p>🎂 {new Date(alumno.fecha_nacimiento).toLocaleDateString('es-ES')}</p>
                                </div>

                                <button
                                    onClick={() => router.push(`/admin/inscripciones-modulo/alumnos/editar/${alumno.id}`)}
                                    className="w-full py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 font-semibold rounded-lg transition-colors"
                                >
                                    Ver Perfil
                                </button>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    );
}
